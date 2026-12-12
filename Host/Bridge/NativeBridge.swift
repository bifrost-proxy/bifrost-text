import Foundation
import WebKit

/// Owns one Rust session. The WebKit callback and all core accesses are on the UI thread.
final class NativeBridge: NSObject, WKScriptMessageHandlerWithReply {
    private let picker = NativeFilePicker()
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
        replyHandler(String(cString: output), nil)
    }
}
