import AppKit
import WebKit
import PDFKit

/// Never pass a caller-supplied export path into the diagnostic picker. All
/// writes, including Print's dry-run PDF, stay inside a disposable fixture.
enum ExportEvidence {
    static var directory: URL?
    static var printData: Data?
    static var imageFormat: String?

    @MainActor static func verify(_ web: WKWebView, press: (String) throws -> Void) async throws {
        typealias Failure = DesktopMenuEvidence.Failure
        guard CommandLine.arguments.contains("--snapshot-only"),
              CommandLine.arguments.contains("--verify-desktop-menu") else { throw Failure(detail:"Not in menu test mode") }
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
        try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:false,attributes:[.posixPermissions:0o700])
        directory = dir
        defer {
            directory = nil
            printData = nil
            imageFormat = nil
            try? FileManager.default.removeItem(at:dir)
        }
        func check(_ condition:Bool, _ name:String) throws {
            guard condition else { throw Failure(detail:"Export: " + name) }
        }
        func file(_ ext:String) -> URL { dir.appendingPathComponent("fixture." + ext) }
        func wait(_ name:String,_ ready:() -> Bool) async throws {
            for _ in 0..<200 {
                if ready() { return }
                try await Task.sleep(nanoseconds:40_000_000)
            }
            let state = try await web.evaluateJavaScript("document.body.innerText.slice(-350)")
            throw Failure(detail:"Export timeout: \(name) \(state ?? "")")
        }
        func text(_ id:String, _ ext:String) async throws -> String {
            let url = file(ext)
            if FileManager.default.fileExists(atPath:url.path) { try FileManager.default.removeItem(at:url) }
            try press("export."+id)
            try await wait(id) { FileManager.default.fileExists(atPath:url.path) }
            return try String(contentsOf:url,encoding:.utf8)
        }

        let result = try await web.callAsyncJavaScript("""
        const invoke = (channel,...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        try { await invoke('export:text','/export/not-granted/fixture.txt','no'); return false; } catch {}
        const css = await invoke('export:katexCss');
        return css.includes('.katex') && css.includes('data:font/woff2;base64,') && !css.includes('url(./KaTeX_');
        """,arguments:[:],in:nil,contentWorld:.page)
        try check(result as? Bool == true,"ungranted output or embedded math fonts")
        let html = try await text("html","html")
        try check(html.contains("Bdoc · 本地预览") && html.contains("<style>") && html.contains("Content-Security-Policy")
                  && html.contains("script-src 'none'") && html.contains("<table"),"styled HTML")
        let plain = try await text("htmlPlain","html")
        try check(!plain.contains("<style>") && plain.contains("<strong>Markdown 编辑器</strong>"),"unstyled HTML")
        let deck = try await text("slides","html")
        try check(deck.contains("script-src 'sha256-" + ExportMarkup.controllerHash) && deck.contains("<section class=\"slide\""),"slides")
        let txt = try await text("text","txt")
        try check(txt.contains("Markdown 编辑器") && !txt.contains("**Markdown") && !txt.contains("<strong>"),"plain text")
        let previous = try FileManager.default.attributesOfItem(atPath:file("txt").path)[.systemFileNumber] as? NSNumber
        try press("export.again")
        try await wait("Export again") {
            let current = try? FileManager.default.attributesOfItem(atPath:file("txt").path)[.systemFileNumber] as? NSNumber
            return current != nil && current != previous
        }
        let repeated = try String(contentsOf:file("txt"),encoding:.utf8)
        try check(repeated == txt,"export again content")
        try press("export.image")
        try await wait("PNG") { FileManager.default.fileExists(atPath:file("png").path) }
        guard let png=NSBitmapImageRep(data:try Data(contentsOf:file("png"))),png.pixelsWide>=960,png.pixelsHigh>=300 else {
            throw Failure(detail:"Export PNG unreadable or clipped")
        }
        var colors=Set<String>()
        for y in stride(from:0,to:png.pixelsHigh,by:max(1,png.pixelsHigh/110)) {
            for x in stride(from:0,to:png.pixelsWide,by:max(1,png.pixelsWide/100)) {
                if let color=png.colorAt(x:x,y:y),color.alphaComponent>0.1 {colors.insert(color.description)}
            }
        }
        try check(colors.count>5,"PNG has meaningful rendered pixels")
        imageFormat="jpg"
        try press("export.image")
        try await wait("JPEG") {FileManager.default.fileExists(atPath:file("jpg").path)}
        let jpegBytes=try Data(contentsOf:file("jpg"))
        try check(jpegBytes.starts(with:[0xff,0xd8,0xff]) && NSBitmapImageRep(data:jpegBytes)?.pixelsWide==png.pixelsWide,"JPEG format and dimensions")
        imageFormat=nil
        try press("export.pdf")
        try await wait("PDF") { FileManager.default.fileExists(atPath:file("pdf").path) }
        guard let pdf = PDFDocument(url:file("pdf")), let first = pdf.page(at:0) else { throw Failure(detail:"Export PDF unreadable") }
        try check(abs(first.bounds(for:.mediaBox).height-842) < 2 && pdf.string?.contains("Bdoc") == true,"PDF page or text")
        try press("file.print")
        try await wait("Print") { printData != nil }
        try check(printData.flatMap(PDFDocument.init(data:))?.string?.contains("Bdoc") == true,"print dry run")
        let extra = try await web.callAsyncJavaScript("""
        const invoke = (channel,...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        const dest = await invoke('dialog:save',{title:'Fixture',defaultPath:'fixture.pdf',filters:[{extensions:['pdf']}]});
        const source = '<!doctype html>\\n<html lang="zh-CN">\\n<head><meta charset="utf-8"></head><body><h1>测试</h1>' +
          '<p>Sample page paragraph</p>'.repeat(160) + '<p>LAST-MARKER</p></body></html>';
        await invoke('export:pdf',source,dest,{pageSize:'Letter',margin:15,landscape:true,title:'Bdoc',
          header:'${title} TEST',footer:'PAGE ${pageNo}/${totalPages}'});
        return true;
        """,arguments:[:],in:nil,contentWorld:.page)
        try check(extra as? Bool == true,"second export")
        guard let many = PDFDocument(url:file("pdf")), let start = many.page(at:0), let last = many.page(at:many.pageCount-1) else {
            throw Failure(detail:"Export multipage PDF unreadable")
        }
        try check(many.pageCount > 1 && abs(start.bounds(for:.mediaBox).width-792) < 2 &&
                  start.string?.contains("Bdoc TEST") == true && last.string?.contains("LAST-MARKER") == true &&
                  last.string?.contains("PAGE \(many.pageCount)/\(many.pageCount)") == true,
                  "pagination \(many.pageCount) \(start.bounds(for:.mediaBox)) \(String((last.string ?? "").suffix(90)))")
        let validate = try await web.callAsyncJavaScript("""
        const invoke = (channel,...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        return await invoke('dialog:save',{title:'Fixture',defaultPath:'fixture.txt',filters:[{extensions:['txt']}]});
        """,arguments:[:],in:nil,contentWorld:.page)
        guard let handle = validate as? String else { throw Failure(detail:"No export handle") }
        try "changed".write(to:file("txt"),atomically:true,encoding:.utf8)
        let refused = try await web.callAsyncJavaScript("""
        const invoke = (channel,...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        try { await invoke('export:text',handle,'must not replace'); return false; } catch { return true; }
        """,arguments:["handle":handle],in:nil,contentWorld:.page)
        let remaining = try String(contentsOf:file("txt"),encoding:.utf8)
        try check(refused as? Bool == true && remaining == "changed","changed destination")
        let script = "<!doctype html>\n<html lang=\"en\">\n<head></head><body><script>unexpected()</script></body></html>"
        try check((try? ExportMarkup.secure(script,slidesAllowed:true)) == nil,"unrecognized script accepted")
        print("MAC_EXPORT_OK HTML styled+plain slides TXT PNG JPEG PDF pages=\(many.pageCount) print-to-PDF math-fonts isolated-grant repeat changed-destination")
    }
}
