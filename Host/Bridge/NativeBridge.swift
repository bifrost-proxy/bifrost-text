import AppKit
import Foundation
import WebKit

/// Owns one Rust session. The WebKit callback and all core accesses are on the UI thread.
final class NativeBridge: NSObject, WKScriptMessageHandlerWithReply {
    private let picker = NativeFilePicker()
    private let workspace: URL?
    var desktopClose: ((Bool) -> Void)?
    var desktopThemeList: ((Any) -> Void)?
    var desktopMenu: ((String, Any) -> Bool)?
    private let handle: UnsafeMutableRawPointer
    private static let limit = 8 * 1024 * 1024

    init?(fixture: URL, workspace: URL?) {
        guard let fixtureData = try? Data(contentsOf: fixture),
              var input = (try? JSONSerialization.jsonObject(with: fixtureData)) as? [String: Any] else { return nil }
        if let workspace { input["workspace"] = workspace.path }
        guard let data = try? JSONSerialization.data(withJSONObject: input), data.count <= Self.limit,
              let core = data.withUnsafeBytes({ bytes in
                  inkora_core_new(bytes.bindMemory(to: UInt8.self).baseAddress, bytes.count)
              }) else { return nil }
        self.handle = core
        self.workspace = workspace?.resolvingSymlinksInPath()
    }

    deinit { inkora_core_free(handle) }

    func grant(_ url: URL, mayCreate: Bool) throws -> String {
        guard url.isFileURL else { throw BridgeError.message("仅允许本地文件") }
        let path = Data(url.path.utf8)
        guard let output = path.withUnsafeBytes({ bytes in
            inkora_core_grant(handle, bytes.bindMemory(to: UInt8.self).baseAddress, bytes.count, 1, mayCreate ? 1 : 0)
        }) else { throw BridgeError.message("文件授权失败") }
        defer { inkora_response_free(output) }
        guard let response = (try? JSONSerialization.jsonObject(with: Data(String(cString: output).utf8))) as? [String: Any],
              response["ok"] as? Bool == true, let id = response["value"] as? String else {
            let response = (try? JSONSerialization.jsonObject(with: Data(String(cString: output).utf8))) as? [String: Any]
            throw BridgeError.message(response?["error"] as? String ?? "文件授权失败")
        }
        return id
    }

    func grantFolder(_ url: URL) throws -> String {
        guard url.isFileURL else { throw BridgeError.message("仅允许本地目录") }
        let path = Data(url.path.utf8)
        guard let output = path.withUnsafeBytes({ bytes in
            inkora_core_grant_folder(handle, bytes.bindMemory(to: UInt8.self).baseAddress, bytes.count)
        }) else { throw BridgeError.message("目录授权失败") }
        defer { inkora_response_free(output) }
        let response = try JSONSerialization.jsonObject(with: Data(String(cString: output).utf8)) as? [String: Any]
        guard response?["ok"] as? Bool == true, let id = response?["value"] as? String else {
            throw BridgeError.message(response?["error"] as? String ?? "目录授权失败")
        }
        return id
    }

    private enum BridgeError: LocalizedError {
        case message(String)
        var errorDescription: String? { if case .message(let text) = self { return text }; return nil }
    }

    private func respond(_ value: Any, _ reply: @escaping (Any?, String?) -> Void) {
        guard let data = try? JSONSerialization.data(withJSONObject: ["ok":true, "value":value]) else {
            reply(nil,"文件结果编码失败"); return
        }
        reply(String(decoding: data, as: UTF8.self),nil)
    }

    func userContentController(
        _ controller: WKUserContentController, didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard Thread.isMainThread, message.name == "inkoraCore", message.frameInfo.isMainFrame,
              let url = message.frameInfo.request.url, OfflinePolicy.isLocal(url), url.path == OfflinePolicy.entry.path,
              let incoming = message.body as? String else {
            replyHandler(nil, "预览桥仅接受本地顶层页面"); return
        }
        let data = Data(incoming.utf8)
        if data.count <= Self.limit,
           let request = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
           let channel = request["channel"] as? String {
            switch channel {
            case "window:close-confirmed", "window:close-cancelled":
                guard (request["args"] as? [Any])?.isEmpty == true else {
                    replyHandler(nil,"无效的关闭参数"); return
                }
                respond(NSNull(),replyHandler)
                desktopClose?(channel == "window:close-confirmed")
                return
            case "dialog:message":
                guard let args=request["args"] as? [[String:Any]], args.count==1,
                      let buttons=args[0]["buttons"] as? [String], buttons.count==3,
                      buttons.allSatisfy({ !$0.isEmpty && $0.count<=80 }),
                      let prompt=args[0]["message"] as? String, prompt.count<=512 else {
                    replyHandler(nil,"无效的本地对话框参数"); return
                }
                guard !CommandLine.arguments.contains("--snapshot-only"), let window=message.webView?.window, window.attachedSheet == nil else {
                    self.respond(2,replyHandler)
                    return
                }
                let alert=NSAlert()
                alert.messageText=prompt
                alert.informativeText=String((args[0]["detail"] as? String ?? "").prefix(1024))
                for title in buttons { alert.addButton(withTitle:title) }
                alert.buttons[2].keyEquivalent="\u{1b}"
                alert.beginSheetModal(for:window) { code in
                    let offset=code.rawValue-NSApplication.ModalResponse.alertFirstButtonReturn.rawValue
                    self.respond((0...2).contains(offset) ? offset:2,replyHandler)
                }
                return
            case "menu:data", "menu:update", "window:set":
                guard let args=request["args"] as? [Any], args.count == 1,
                      desktopMenu?(channel,args[0]) == true else {
                    replyHandler(nil,"无效的本地菜单或窗口参数")
                    return
                }
                respond(NSNull(),replyHandler)
                return
            case "shell:openPath" where (request["args"] as? [String]) == ["/preview/themes"]:
                guard let workspace, !CommandLine.arguments.contains("--snapshot-only") else {
                    replyHandler(nil, "当前测试模式不打开主题目录"); return
                }
                let directory=workspace.appendingPathComponent("themes",isDirectory:true)
                do {
                    try FileManager.default.createDirectory(at:directory,withIntermediateDirectories:false,attributes:[.posixPermissions:0o700])
                } catch let error as NSError {
                    guard error.domain==NSCocoaErrorDomain, error.code==NSFileWriteFileExistsError else {
                        replyHandler(nil,"无法创建主题目录"); return
                    }
                }
                guard let values=try? directory.resourceValues(forKeys:[.isDirectoryKey,.isSymbolicLinkKey]),
                      values.isDirectory==true,values.isSymbolicLink != true,
                      directory.resolvingSymlinksInPath().deletingLastPathComponent().path==workspace.path,
                      NSWorkspace.shared.open(directory) else {
                    replyHandler(nil,"主题目录不可用"); return
                }
                respond(NSNull(),replyHandler)
                return
            case "window:startDrag", "window:titlebarDoubleClick":
                guard let window = message.webView?.window as? EditorWindow else {
                    replyHandler(nil, "窗口不可用"); return
                }
                if channel == "window:startDrag" {
                    window.beginTitlebarDrag()
                } else {
                    window.doubleClickTitlebar()
                }
                respond(NSNull(), replyHandler)
                return
            case "dialog:openFiles" where !CommandLine.arguments.contains("--snapshot-only"):
                picker.chooseOpen { urls in
                    do { self.respond(try urls.map { try self.grant($0, mayCreate: false) }, replyHandler) }
                    catch { replyHandler(nil,error.localizedDescription) }
                }
                return
            case "dialog:openFolder" where CommandLine.arguments.contains("--snapshot-only"):
                self.respond(RuntimeEvidence.selectedFolder as Any? ?? NSNull(),replyHandler)
                return
            case "dialog:openFolder" where !CommandLine.arguments.contains("--snapshot-only"):
                picker.chooseFolder { url in
                    guard let url else { self.respond(NSNull(),replyHandler); return }
                    do { self.respond(try self.grantFolder(url),replyHandler) }
                    catch { replyHandler(nil,error.localizedDescription) }
                }
                return
            case "dialog:save" where !CommandLine.arguments.contains("--snapshot-only"):
                picker.chooseSave { url in
                    guard let url else { self.respond(NSNull(),replyHandler); return }
                    do { self.respond(try self.grant(url, mayCreate:true),replyHandler) }
                    catch { replyHandler(nil,error.localizedDescription) }
                }
                return
            default: break
            }
        }
        guard data.count <= Self.limit, let output = data.withUnsafeBytes({ bytes in
            inkora_core_call(handle, bytes.bindMemory(to: UInt8.self).baseAddress, bytes.count)
        }) else { replyHandler(nil, "内核无法处理此请求"); return }
        defer { inkora_response_free(output) }
        let response=String(cString:output)
        if let request=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any], request["channel"] as? String=="themes:list",
           let decoded=(try? JSONSerialization.jsonObject(with:Data(response.utf8))) as? [String:Any], let list=decoded["value"] {
            desktopThemeList?(list)
        }
        replyHandler(response, nil)
    }
}
