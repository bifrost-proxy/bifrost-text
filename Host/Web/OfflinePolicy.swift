import Foundation
import WebKit

enum OfflinePolicy {
    static let scheme = "inkora-preview"
    static let host = "local"
    static let entry = URL(string: "\(scheme)://\(host)/index.html")!
    static let csp = [
        "default-src 'none'", "script-src \(scheme):", "style-src \(scheme): 'unsafe-inline'",
        "font-src \(scheme): data:", "img-src \(scheme): data:", "connect-src 'none'",
        "frame-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
        "media-src 'none'", "worker-src 'none'"
    ].joined(separator: "; ")
    private static let blocked = ["http", "https", "ws", "wss", "ftp", "file"]

    static func isLocal(_ url: URL) -> Bool { url.scheme == scheme && url.host == host }

    static func isResourcePath(_ path: String) -> Bool {
        path.range(of: #"^/assets/[A-Za-z0-9_.-]+\.(js|css|woff2|woff|ttf)$"#, options: .regularExpression) != nil ||
        path.range(of: #"^/bridge/(Domain/|Session/|Adapter/)?[A-Za-z0-9-]+\.mjs$"#, options: .regularExpression) != nil
    }

    static func allowsNavigation(_ action: WKNavigationAction) -> Bool {
        guard action.targetFrame?.isMainFrame == true, let url = action.request.url else { return false }
        return isLocal(url) && url.path == entry.path
    }

    // Fail closed: the app does not create a WebView if this rule list cannot be installed.
    static func installBlocker(in configuration: WKWebViewConfiguration, completion: @escaping (String?) -> Void) {
        let rules = blocked.map { ["trigger": ["url-filter": "^\($0):"], "action": ["type":"block"]] }
        guard let encoded = try? JSONSerialization.data(withJSONObject: rules),
              let json = String(data: encoded, encoding: .utf8) else {
            completion("Invalid offline rules"); return
        }
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "inkora-offline-preview", encodedContentRuleList: json) { compiled, error in
            DispatchQueue.main.async {
                guard let compiled else { completion("Offline blocker did not compile: \(String(describing: error))"); return }
                configuration.userContentController.add(compiled)
                completion(nil)
            }
        }
    }
}
