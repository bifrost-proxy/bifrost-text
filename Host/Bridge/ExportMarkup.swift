import Foundation
import CryptoKit

enum ExportMarkup {
    // Only the reviewed, self-contained slideshow controller may run on reopening
    // a deck. Never grant a script hash computed from the incoming document.
    static let controllerHash = "MvUx3vx39j8ynSSImbrYAsmYAUtJLFSQ98Z8Uy3qqIM="
    static func secure(_ document: String, slidesAllowed: Bool) throws -> String {
        let start = #"^<!doctype html>\n<html lang="(?:zh-CN|en)"(?: data-theme="[a-zA-Z0-9_-]+" data-kind="(?:dark|light)")?>\n<head>"#
        guard let head = document.range(of:start, options:.regularExpression),
              document.range(of: #"<(?:iframe|object|embed|base|meta\s+[^>]*http-equiv)\b"#, options: [.regularExpression,.caseInsensitive]) == nil
        else { throw DocumentExport.Failure.html }
        var scriptPolicy = "'none'"
        if document.range(of: "<script", options: .caseInsensitive) != nil {
            guard slidesAllowed, let start = document.range(of: "<script>")?.upperBound,
                  let end = document.range(of: "</script>", range: start..<document.endIndex)?.lowerBound,
                  SHA256.hash(data:Data(document[start..<end].utf8)).withUnsafeBytes({ Data($0).base64EncodedString() }) == controllerHash
            else { throw DocumentExport.Failure.html }
            scriptPolicy = "'sha256-" + controllerHash + "'"
        }
        let csp = "default-src 'none'; base-uri 'none'; form-action 'none'; script-src " + scriptPolicy +
            "; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'none'; object-src 'none'"
        var markup = document
        markup.insert(contentsOf: "\n<meta http-equiv=\"Content-Security-Policy\" content=\"\(csp)\">", at: head.upperBound)
        return markup.replacingOccurrences(of: "<meta name=\"generator\" content=\"Inkora\">", with: "<meta name=\"generator\" content=\"Bdoc\">")
    }

    // Lift the KaTeX portion of the packaged, pinned stylesheet, embedding
    // its local fonts. Do not expose an arbitrary asset reader to the editor.
    static func mathCSS() throws -> String {
        guard let assets = Bundle.main.resourceURL?.appendingPathComponent("Web/assets") else { throw DocumentExport.Failure.render }
        let css = try String(contentsOf:assets.appendingPathComponent("index-CAHpGxz8.css"), encoding:.utf8)
        guard let name = css.range(of:"KaTeX_AMS"),
              let begin = css.range(of:"@font-face",options:.backwards,range:css.startIndex..<name.lowerBound),
              let end = css.range(of:#"katexEqnNo mmlEqnNo;?\s*}"#,options:.regularExpression)
        else { throw DocumentExport.Failure.render }
        var styles = String(css[begin.lowerBound..<end.upperBound])
        let fonts = try NSRegularExpression(pattern:#"src:\s*url\(\./(KaTeX_[A-Za-z0-9_-]+\.woff2)\)[^;}]+"#)
        let matches = fonts.matches(in:styles,range:NSRange(styles.startIndex...,in:styles))
        guard !matches.isEmpty else { throw DocumentExport.Failure.render }
        for match in matches.reversed() {
            guard let span = Range(match.range,in:styles), let file = Range(match.range(at:1),in:styles) else { throw DocumentExport.Failure.render }
            let bytes = try Data(contentsOf:assets.appendingPathComponent(String(styles[file])))
            styles.replaceSubrange(span,with:"src:url(data:font/woff2;base64," + bytes.base64EncodedString() + ") format('woff2')")
        }
        // One of the smaller WOFF2 faces already ships inline.
        return styles.replacingOccurrences(of: #",\s*url\(\./KaTeX_[^;}]*"#, with:"", options:.regularExpression)
    }
}
