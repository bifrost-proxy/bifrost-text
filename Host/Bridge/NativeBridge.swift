import AppKit
import Foundation
import WebKit

/// Owns one Rust session. The WebKit callback and all core accesses are on the UI thread.
final class NativeBridge: NSObject, WKScriptMessageHandlerWithReply {
    private let exports = DocumentExport()
    private let picker = NativeFilePicker()
    private let themeWorkspace: URL?
    private var localFiles: Set<String> = []
    var openedFile: ((URL,URL?) -> Void)?
    var readLocalFile: ((String) -> Void)?
    var recentChanged: ((Bool) -> Void)?
    private lazy var pasteboard: NSPasteboard = CommandLine.arguments.contains("--snapshot-only")
        ? NSPasteboard.withUniqueName() : .general
    // Only supplied by the extracted-package test, never by renderer input.
    var importFixture: (input: URL, output: URL, reopen: Bool)?
    var diagnosticSaveDestination: URL?
    var diagnosticSlowBoot = false
    var openPathsReady: (() -> Void)?
    var diagnosticThemeFolderOpener: ((URL) -> Bool)?
    var desktopNewWindow: (([URL]) -> Bool)?
    var desktopClose: ((Bool) -> Void)?
    var desktopThemeList: ((Any) -> Void)?
    var desktopMenu: ((String, Any) -> Bool)?
    private let handle: UnsafeMutableRawPointer
    private let restoreChildDrafts: Bool
    private static let limit = 8 * 1024 * 1024

    init?(fixture: URL, workspace: URL?, themeWorkspace: URL? = nil,
          settings: [String:Any]? = nil, restoreChildDrafts: Bool = false) {
        guard let fixtureData = try? Data(contentsOf: fixture),
              var input = (try? JSONSerialization.jsonObject(with: fixtureData)) as? [String: Any] else { return nil }
        if let workspace { input["workspace"] = workspace.path }
        let profile = (themeWorkspace ?? workspace)?.resolvingSymlinksInPath()
        if let profile { input["themeWorkspace"] = profile.path }
        if let settings, var defaults=input["defaults"] as? [String:Any] {
            var inherited=settings
            if var general=inherited["general"] as? [String:Any] { general["onLaunch"]="new"; inherited["general"]=general }
            defaults["settings"]=inherited
            input["defaults"]=defaults
        }
        guard let data = try? JSONSerialization.data(withJSONObject: input), data.count <= Self.limit,
              let core = data.withUnsafeBytes({ bytes in
                  inkora_core_new(bytes.bindMemory(to: UInt8.self).baseAddress, bytes.count)
              }) else { return nil }
        self.handle = core
        self.restoreChildDrafts = restoreChildDrafts
        self.themeWorkspace = profile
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
        localFiles.insert(id)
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

    private func coreValue(_ raw: Data) -> Any? {
        guard let ptr=raw.withUnsafeBytes({inkora_core_call(handle,$0.bindMemory(to:UInt8.self).baseAddress,$0.count)}) else {return nil}
        defer { inkora_response_free(ptr) }
        return ((try? JSONSerialization.jsonObject(with:Data(String(cString:ptr).utf8))) as? [String:Any])?["value"]
    }
    func currentSettings() -> [String:Any]? {
        coreValue(Data(#"{"channel":"settings:get","args":[]}"#.utf8)) as? [String:Any]
    }
    func hasChildDrafts() -> Bool {
        guard let general = currentSettings()?["general"] as? [String:Any],
              general["recoverDrafts"] as? Bool == true,
              let drafts = coreValue(Data(#"{"channel":"draft:list","args":[]}"#.utf8)) as? [[String:Any]] else {
            return false
        }
        // The renderer can always recover an unsaved, pathless tab. A local
        // file grant is process-scoped and must never be revived at launch.
        let session = (coreValue(Data(#"{"channel":"state:get","args":[]}"#.utf8)) as? [String:Any])?["session"] as? [String:Any]
        let savedTabs = (session?["tabs"] as? [[String:Any]] ?? []).compactMap { $0["path"] as? String }
        return drafts.contains { draft in
            guard let body = draft["content"] as? String,
                  !body.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else { return false }
            if draft["path"] is NSNull { return true }
            return (draft["path"] as? String).map { savedTabs.contains($0) } ?? false
        }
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
            if let args = request["args"] as? [Any],
               exports.handle(channel, args:args, window:message.webView?.window, reply:{ value,error in
                   if let error { replyHandler(nil,error) }
                   else { self.respond(value ?? NSNull(),replyHandler) }
               }) { return }
            switch channel {
            case "app:open-paths-ready":
                guard let args = request["args"] as? [Any], args.isEmpty else {
                    replyHandler(nil,"无效的文档事件握手"); return
                }
                openPathsReady?()
                respond(NSNull(),replyHandler)
                return
            case "window:new":
                guard let args=request["args"] as? [[String:Any]], args.count==1,
                      args[0].keys.allSatisfy({$0=="files"}) else { replyHandler(nil,"无效的新窗口参数"); return }
                let files: [String]
                if let raw=args[0]["files"] {
                    guard let names=raw as? [String],names.count<=8,names.allSatisfy({localFiles.contains($0)}) else {
                        replyHandler(nil,"新窗口只能打开已授权的本地文件");return
                    }
                    files=names
                } else { files=[] }
                guard desktopNewWindow?(files.map{URL(fileURLWithPath:$0)})==true else { replyHandler(nil,"无法打开新的 Bdoc 窗口");return }
                respond(NSNull(),replyHandler)
                return
            case "clipboard:write":
                guard let args=request["args"] as? [[String:Any]],args.count==1,
                      let text=args[0]["text"] as? String,text.utf8.count<=4_194_304 else {
                    replyHandler(nil,"剪贴板文字无效或过大");return
                }
                let item=NSPasteboardItem()
                guard item.setString(text,forType:.string) else {replyHandler(nil,"无法编码剪贴板文字");return}
                if let html=args[0]["html"] {
                    guard let html=html as? String,html.utf8.count<=4_194_304,item.setString(html,forType:.html) else {
                        replyHandler(nil,"剪贴板 HTML 无效或过大");return
                    }
                }
                pasteboard.clearContents()
                guard pasteboard.writeObjects([item]) else {replyHandler(nil,"无法写入剪贴板");return}
                respond(NSNull(),replyHandler)
                return
            case "clipboard:readText":
                guard (request["args"] as? [Any])?.isEmpty==true else {replyHandler(nil,"无效的剪贴板参数");return}
                let text=pasteboard.string(forType:.string) ?? ""
                guard text.utf8.count<=4_194_304 else {replyHandler(nil,"剪贴板文字过大");return}
                respond(text,replyHandler);return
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
                guard let workspace = themeWorkspace,
                      !CommandLine.arguments.contains("--snapshot-only") || diagnosticThemeFolderOpener != nil else {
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
                      (diagnosticThemeFolderOpener?(directory) ?? NSWorkspace.shared.open(directory)) else {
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
            case "shell:reveal":
                guard let args=request["args"] as? [String],args.count==1,let id=args.first,
                      localFiles.contains(id),!CommandLine.arguments.contains("--snapshot-only"),
                      let values=try? URL(fileURLWithPath:id).resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey]),
                      values.isRegularFile==true,values.isSymbolicLink != true else {
                    replyHandler(nil,"仅可显示已授权的本地文件"); return
                }
                NSWorkspace.shared.activateFileViewerSelecting([URL(fileURLWithPath:id)])
                respond(NSNull(),replyHandler);return
            case "dialog:openFiles" where importFixture != nil:
                guard let fixture = importFixture,
                      let args = request["args"] as? [Any], args.count <= 1,
                      (((args.first as? [String:Any])?["import"] as? Bool) == true) != fixture.reopen else {
                    replyHandler(nil,"Unexpected synthetic Open / Import request"); return
                }
                do {
                    respond([try grant(fixture.reopen ? fixture.output : fixture.input, mayCreate:false)],replyHandler)
                } catch { replyHandler(nil,error.localizedDescription) }
                return
            case "dialog:openFiles" where !CommandLine.arguments.contains("--snapshot-only"):
                picker.chooseOpen { urls in
                    do {
                        let approved=try urls.map { try self.grant($0, mayCreate:false) }
                        for id in approved { self.openedFile?(URL(fileURLWithPath:id),nil) }
                        self.respond(approved,replyHandler)
                    }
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
            case "dialog:save" where diagnosticSaveDestination != nil || importFixture?.reopen == false:
                guard let destination = diagnosticSaveDestination ?? importFixture?.output else { return }
                do { respond(try grant(destination, mayCreate:true),replyHandler) }
                catch { replyHandler(nil,error.localizedDescription) }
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
        if let request=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any],
           let decoded=(try? JSONSerialization.jsonObject(with:Data(response.utf8))) as? [String:Any],
           decoded["ok"] as? Bool==true {
            let channel=request["channel"] as? String
            let args=request["args"] as? [Any] ?? []
            switch channel {
            case "themes:list": if let list=decoded["value"] { desktopThemeList?(list) }
            case "fs:rename":
                if let old=args.first as? String,localFiles.contains(old),let new=decoded["value"] as? String {
                    localFiles.remove(old);localFiles.insert(new)
                    openedFile?(URL(fileURLWithPath:new),URL(fileURLWithPath:old))
                }
            case "fs:read":
                if let id=args.first as? String,localFiles.contains(id) { readLocalFile?(id) }
            case "fs:write":
                if let id=args.first as? String,localFiles.contains(id) {openedFile?(URL(fileURLWithPath:id),nil)}
            case "window:init":
                if var boot = decoded["value"] as? [String:Any],
                   var settings = boot["settings"] as? [String:Any],
                   var general = settings["general"] as? [String:Any] {
                    if let flag = general["saveRecent"] as? Bool { recentChanged?(flag) }
                    if restoreChildDrafts {
                        guard args.isEmpty, var initial = boot["init"] as? [String:Any] else {
                            replyHandler(nil,"无法恢复此编辑窗口"); return
                        }
                        // Override launch mode for only this response. Do not
                        // change saved preferences or grant any file paths.
                        general["onLaunch"] = "restore"
                        settings["general"] = general
                        boot["settings"] = settings
                        initial["files"] = [String]()
                        boot["init"] = initial
                        respond(boot,replyHandler)
                        return
                    }
                }
            case "settings:set","settings:replace":
                if let s=decoded["value"] as? [String:Any],let g=s["general"] as? [String:Any],
                   let flag=g["saveRecent"] as? Bool { recentChanged?(flag) }
            default: break
            }
        }
        if diagnosticSlowBoot,
           let request = (try? JSONSerialization.jsonObject(with:data)) as? [String:Any],
           request["channel"] as? String == "window:init" {
            DispatchQueue.main.asyncAfter(deadline:.now()+4.8) { replyHandler(response,nil) }
        } else {
            replyHandler(response,nil)
        }
    }
}
