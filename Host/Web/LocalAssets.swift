import Foundation
import WebKit

final class LocalAssets: NSObject, WKURLSchemeHandler {
    let root: URL
    init(_ root: URL) { self.root = root }
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, OfflinePolicy.isLocal(url) else {
            task.didFailWithError(URLError(.unsupportedURL)); return
        }
        let path = url.path == "/" ? "/index.html" : url.path
        guard path == "/index.html" || OfflinePolicy.isResourcePath(path) else {
            task.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let file = root.appendingPathComponent(String(path.dropFirst()))
        guard var data = try? Data(contentsOf: file) else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
        let mime: [String:String] = ["html":"text/html; charset=utf-8", "js":"text/javascript; charset=utf-8", "css":"text/css; charset=utf-8", "woff":"font/woff", "woff2":"font/woff2", "ttf":"font/ttf", "mjs":"text/javascript; charset=utf-8"]
        var headers = ["Content-Type": mime[file.pathExtension] ?? "application/octet-stream", "Access-Control-Allow-Origin":"*", "X-Content-Type-Options":"nosniff", "Cache-Control":"no-store"]
        if path == "/index.html" {
            headers["Content-Security-Policy"] = OfflinePolicy.csp
            if let html = String(data:data,encoding:.utf8) {
                data = Data(html.replacingOccurrences(of:"<head>",with:"<head><meta http-equiv=\"Content-Security-Policy\" content=\"\(OfflinePolicy.csp)\">").utf8)
            }
        }
        guard let resp = HTTPURLResponse(url:url,statusCode:200,httpVersion:"HTTP/1.1",headerFields:headers) else {
            task.didFailWithError(URLError(.badServerResponse)); return
        }
        task.didReceive(resp); task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
