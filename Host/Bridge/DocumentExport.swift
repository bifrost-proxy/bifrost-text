import AppKit
import UniformTypeIdentifiers
import WebKit

/// Per-window export destinations. The web editor sees only an opaque handle;
/// neither the document path nor dialog defaults authorize any file access.
final class DocumentExport {
    enum Failure: LocalizedError {
        case invalid, unavailable, changed, render, html
        var errorDescription: String? {
            switch self {
            case .invalid: return "无效的导出参数或未授权的导出目标"
            case .unavailable: return "另一个导出操作尚未完成"
            case .changed: return "目标文件已更改，请重新选择导出位置"
            case .render: return "无法生成导出文档"
            case .html: return "无法安全导出此 HTML 内容"
            }
        }
    }
    private struct Destination {
        let url: URL
        let token: String
        let parent: String
        var stamp: String?
        var ext: String { url.pathExtension.lowercased() }

        init(_ url: URL, allowed: [String]) throws {
            guard url.isFileURL, allowed.contains(url.pathExtension.lowercased()) else { throw Failure.invalid }
            self.url = url
            token = "/export/" + UUID().uuidString + "/" + url.lastPathComponent
            parent = url.deletingLastPathComponent().resolvingSymlinksInPath().path
            stamp = try Self.fingerprint(url)
        }
        static func fingerprint(_ url: URL) throws -> String? {
            let attrs: [FileAttributeKey: Any]
            do { attrs = try FileManager.default.attributesOfItem(atPath: url.path) }
            catch CocoaError.fileReadNoSuchFile { return nil }
            catch CocoaError.fileNoSuchFile { return nil }
            guard attrs[.type] as? FileAttributeType == .typeRegular,
                  let inode = attrs[.systemFileNumber], let size = attrs[.size],
                  let date = attrs[.modificationDate] as? Date else { throw Failure.changed }
            return "\(inode):\(size):\(date.timeIntervalSince1970)"
        }
        func validate() throws {
            guard url.deletingLastPathComponent().resolvingSymlinksInPath().path == parent,
                  try Self.fingerprint(url) == stamp else { throw Failure.changed }
        }
        mutating func commit(_ data: Data) throws {
            try validate()
            if stamp == nil { try data.write(to: url, options: .withoutOverwriting) }
            else { try data.write(to: url, options: .atomic) }
            stamp = try Self.fingerprint(url)
        }
    }
    private var pending: Destination?
    private var last: Destination?
    private var choosing = false
    private var renderer: ExportRenderer?
    private let headless = CommandLine.arguments.contains("--snapshot-only")
    typealias Reply = (Any?,String?) -> Void

    func handle(_ channel: String, args: [Any], window: NSWindow?, reply: @escaping Reply) -> Bool {
        let options = args.first as? [String: Any]
        let path = args.first as? String ?? ""
        let saving = channel == "dialog:save" && options?["title"] != nil
        let opening = ["shell:reveal","shell:openPath"].contains(channel) && path.hasPrefix("/export/")
        guard saving || opening || ["export:text","export:pdf","export:print","export:katexCss"].contains(channel) else { return false }
        do {
            if opening {
                guard args.count == 1, let last, path == last.token else { throw Failure.invalid }
                try last.validate()
                if !headless {
                    if channel == "shell:reveal" { NSWorkspace.shared.activateFileViewerSelecting([last.url]) }
                    else if !NSWorkspace.shared.open(last.url) { throw Failure.render }
                }
                reply(NSNull(),nil)
            } else if channel == "export:katexCss" {
                guard args.isEmpty else { throw Failure.invalid }
                reply(try ExportMarkup.mathCSS(),nil)
            } else {
                guard !choosing, renderer == nil, let window, window.attachedSheet == nil else { throw Failure.unavailable }
                if saving {
                    guard args.count == 1, let filters = options?["filters"] as? [[String: Any]], filters.count == 1,
                          let exts = filters.first?["extensions"] as? [String], exts.count == 1, let ext = exts.first,
                          ["html","txt","pdf"].contains(ext), let name = options?["defaultPath"] as? String,
                          (name as NSString).pathExtension.lowercased() == ext else { throw Failure.invalid }
                    choose(window, name: (name as NSString).lastPathComponent, ext: ext, reply: reply)
                } else if channel == "export:text" {
                    guard args.count == 2, let text = args[1] as? String,
                          let dest = destination(path), ["html","txt"].contains(dest.ext) else { throw Failure.invalid }
                    let value = dest.ext == "html" ? try ExportMarkup.secure(text, slidesAllowed: true) : text
                    try write(Data(value.utf8), to: dest)
                    reply(NSNull(),nil)
                } else {
                    let printing = channel == "export:print"
                    let dest = (args.count == 3 ? args[1] as? String : nil).flatMap(destination)
                    guard let html = args.first as? String, printing ? args.count == 1 : dest?.ext == "pdf",
                          !headless || ExportEvidence.directory != nil else { throw Failure.invalid }
                    let page = try ExportPage(printing ? [:] : args[2] as? [String: Any])
                    let markup = try ExportMarkup.secure(html, slidesAllowed: false)
                    let job = ExportRenderer()
                    renderer = job
                    job.start(markup, window: window, page: page, showPanel: printing && !headless) { result in
                        self.renderer = nil
                        do {
                            let data = try result.get()
                            if let dest { try self.write(data, to: dest) }
                            else if self.headless { ExportEvidence.printData = data }
                            reply(NSNull(),nil)
                        } catch { reply(nil,error.localizedDescription) }
                    }
                }
            }
        } catch { reply(nil,error.localizedDescription) }
        return true
    }

    private func destination(_ token: String) -> Destination? {
        [pending,last].compactMap { $0 }.first { $0.token == token }
    }
    private func write(_ data: Data, to destination: Destination) throws {
        var dest = destination
        try dest.commit(data)
        if pending?.token == dest.token { pending = nil }
        last = dest
    }
    private func choose(_ window: NSWindow, name: String, ext: String, reply: @escaping Reply) {
        pending = nil
        let finish: (URL?) -> Void = { url in
            self.choosing = false
            guard let url else { reply(NSNull(),nil); return }
            do {
                let dest = try Destination(url, allowed: [ext])
                self.pending = dest
                reply(dest.token,nil)
            } catch { reply(nil,error.localizedDescription) }
        }
        if headless {
            finish(ExportEvidence.directory?.appendingPathComponent("fixture." + ext))
            return
        }
        guard let type = UTType(filenameExtension: ext) else { reply(nil,Failure.invalid.localizedDescription); return }
        let panel = NSSavePanel()
        panel.allowedContentTypes = [type]
        panel.allowsOtherFileTypes = false
        panel.nameFieldStringValue = name
        panel.title = "导出 " + ext.uppercased()
        choosing = true
        panel.beginSheetModal(for: window) { finish($0 == .OK ? panel.url : nil) }
    }
}
