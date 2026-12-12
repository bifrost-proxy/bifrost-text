import AppKit
import WebKit

struct ExportPage {
    let size: NSSize
    let margin: CGFloat
    let header, footer, title: String
    init(_ values: [String:Any]?) throws {
        let sizes: [String:(CGFloat,CGFloat)] = [
            "A4":(595,842), "A3":(842,1191), "A5":(420,595),
            "Letter":(612,792), "Legal":(612,1008), "Tabloid":(792,1224)
        ]
        guard let values, let paper = sizes[values["pageSize"] as? String ?? "A4"],
              (0...50).contains(values["margin"] as? Double ?? 18) else { throw DocumentExport.Failure.invalid }
        let wide = values["landscape"] as? Bool == true
        size = wide ? NSSize(width:paper.1,height:paper.0) : NSSize(width:paper.0,height:paper.1)
        margin = CGFloat(values["margin"] as? Double ?? 18) * 72 / 25.4
        header = String((values["header"] as? String ?? "").prefix(512))
        footer = String((values["footer"] as? String ?? "").prefix(512))
        title = String((values["title"] as? String ?? "Bdoc").prefix(255))
    }
    func info() -> NSPrintInfo {
        let info = NSPrintInfo(dictionary:[:])
        info.paperSize = size
        info.orientation = size.width > size.height ? .landscape : .portrait
        info.topMargin = max(margin,header.isEmpty ? 0 : 24)
        info.bottomMargin = max(margin,footer.isEmpty ? 0 : 24)
        info.leftMargin = margin
        info.rightMargin = margin
        info.horizontalPagination = .fit
        info.verticalPagination = .automatic
        info.isVerticallyCentered = false
        return info
    }
    func finish(_ url: URL) throws -> Data {
        guard let source = CGPDFDocument(url as CFURL), source.numberOfPages > 0 else { throw DocumentExport.Failure.render }
        if header.isEmpty && footer.isEmpty { return try Data(contentsOf:url) }
        let output = NSMutableData()
        var box = NSRect(origin:.zero,size:size)
        guard let stream = CGDataConsumer(data:output), let context = CGContext(consumer:stream,mediaBox:&box,nil)
        else { throw DocumentExport.Failure.render }
        let date = DateFormatter.localizedString(from:Date(),dateStyle:.short,timeStyle:.none)
        for index in 1...source.numberOfPages {
            guard let page = source.page(at:index) else { throw DocumentExport.Failure.render }
            context.beginPDFPage(nil)
            context.drawPDFPage(page)
            NSGraphicsContext.saveGraphicsState()
            NSGraphicsContext.current = NSGraphicsContext(cgContext:context,flipped:false)
            for (format,y) in [(header,size.height-20),(footer,6)] where !format.isEmpty {
                let text = format.replacingOccurrences(of:"${today}",with:date)
                    .replacingOccurrences(of:"${pageNo}",with:String(index))
                    .replacingOccurrences(of:"${totalPages}",with:String(source.numberOfPages))
                    .replacingOccurrences(of:"${title}",with:title)
                let rect = NSRect(x:margin,y:y,width:size.width-2*margin,height:14)
                (text as NSString).draw(in:rect,withAttributes:[.font:NSFont.systemFont(ofSize:10),.foregroundColor:NSColor.black])
            }
            NSGraphicsContext.restoreGraphicsState()
            context.endPDFPage()
        }
        context.closePDF()
        return output as Data
    }
}

/// A separate, disposable, bridge-free web view. It cannot run document scripts,
/// load files, access the network, or change the editor. Native printing and PDF
/// export share WebKit's pagination, but only an explicit Print shows a panel.
final class ExportRenderer: NSObject, WKNavigationDelegate {
    private var view: WKWebView?
    private var page: ExportPage?
    private var temporary: URL?
    private var completion: ((Result<Data,Error>) -> Void)?
    private weak var window: NSWindow?
    private var panel = false
    private var started = false

    func start(_ html: String, window: NSWindow, page: ExportPage, showPanel: Bool,
               completion: @escaping (Result<Data,Error>) -> Void) {
        self.window = window
        self.page = page
        self.panel = showPanel
        self.completion = completion
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        config.defaultWebpagePreferences.allowsContentJavaScript = false
        if #available(macOS 14.0, *) { config.preferences.inactiveSchedulingPolicy = .none }
        OfflinePolicy.installBlocker(in:config) { [weak self] error in
            guard let self, self.completion != nil else { return }
            guard error == nil else { self.finish(.failure(DocumentExport.Failure.render)); return }
            let view = WKWebView(frame:NSRect(origin:.zero,size:page.size),configuration:config)
            self.view = view
            view.navigationDelegate = self
            view.loadHTMLString(html,baseURL:nil)
        }
        DispatchQueue.main.asyncAfter(deadline:.now()+30) { [weak self] in
            if self?.started == false { self?.finish(.failure(DocumentExport.Failure.render)) }
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.targetFrame?.isMainFrame == true && action.request.url?.absoluteString == "about:blank" ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { finish(.failure(error)) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { finish(.failure(error)) }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { finish(.failure(DocumentExport.Failure.render)) }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard !started else { return }
        guard let page, let window, window.attachedSheet == nil, NSPrintOperation.current == nil else {
            finish(.failure(DocumentExport.Failure.unavailable)); return
        }
        let info = page.info()
        if !panel {
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
            do {
                try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:false,attributes:[.posixPermissions:0o700])
            } catch { finish(.failure(error)); return }
            temporary = folder.appendingPathComponent("document.pdf")
            info.jobDisposition = .save
            info.dictionary()[NSPrintInfo.AttributeKey.jobSavingURL] = temporary!
        }
        let operation = webView.printOperation(with:info)
        operation.view?.frame = webView.bounds
        operation.showsPrintPanel = panel
        operation.showsProgressPanel = panel
        guard panel ? !CommandLine.arguments.contains("--snapshot-only") :
              (operation.printInfo.jobDisposition == .save &&
               operation.printInfo.dictionary()[NSPrintInfo.AttributeKey.jobSavingURL] as? URL == temporary)
        else { finish(.failure(DocumentExport.Failure.render)); return }
        started = true
        // Synchronous run() can deadlock WebKit's page-rendering callbacks.
        operation.runModal(for:window,delegate:self,didRun:#selector(didPrint(_:success:contextInfo:)),contextInfo:nil)
    }
    @objc private func didPrint(_ operation:NSPrintOperation,success:Bool,contextInfo:UnsafeMutableRawPointer?) {
        if panel { finish(.success(Data())); return } // cancellation is not an export failure
        guard success, let url = temporary, let page else { finish(.failure(DocumentExport.Failure.render)); return }
        finish(Result { try page.finish(url) })
    }
    private func finish(_ result: Result<Data,Error>) {
        let done = completion
        completion = nil
        view?.navigationDelegate = nil
        view = nil
        if let url = temporary {
            try? FileManager.default.removeItem(at:url)
            try? FileManager.default.removeItem(at:url.deletingLastPathComponent())
            temporary = nil
        }
        done?(result)
    }
}
