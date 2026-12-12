import AppKit
import WebKit

/// Runs only in the headless diagnostics harness, using the synthetic demo document.
enum EditorRoundTrip {
    static func verify(_ web: WKWebView) {
        guard CommandLine.arguments.contains("--workspace") else {
            previewFail("Editor round trip requires an explicit isolated workspace")
        }
        let script = """
        const mark = '（回归检查）';
        if (document.title !== 'Bdoc') throw Error('Unexpected app name: ' + document.title);
        const editor = document.querySelector('.ProseMirror[contenteditable="true"]');
        if (!editor) throw Error('Rich Markdown editor not mounted');
        const signature = () => {
          const text = sel => editor.querySelector(sel)?.textContent ?? null;
          return [text('h1'), text('strong'), text('blockquote'), text('table'),
            text('pre'), editor.querySelectorAll('li').length];
        };
        const before = signature();
        if (!before[0]?.includes('Bdoc · 本地预览') ||
            before[1] !== 'Markdown 编辑器' || !before[2]?.includes('先记录想法') ||
            !before[3]?.includes('独立工作区内保存') ||
            !before[4]?.includes('Hello, Bdoc!') || before[5] !== 3) {
          throw Error('Baseline structure not found: ' + JSON.stringify(before));
        }
        const read = () => window.__TAURI_INTERNALS__.invoke('ipc', {
          channel: 'fs:read', args: ['/preview/示例.md']
        });
        const initial = await read();
        if (reopen) {
          if (!editor.textContent.includes(mark) || !initial.content.includes(mark)) {
            throw Error('Second process did not reopen the edit');
          }
          return JSON.stringify({markdown: initial.content, rendered: before});
        }
        if (initial.content.includes(mark)) throw Error('Workspace must start clean');
        const paragraph = [...editor.children].find(n =>
          n.matches('p') && n.textContent.includes('合成文档'));
        if (!paragraph) throw Error('Paragraph to edit not found');
        editor.focus();
        const range = document.createRange();
        range.selectNodeContents(paragraph);
        range.collapse(false);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (!document.execCommand('insertText', false, mark)) throw Error('Editor input failed');
        await new Promise(resolve => setTimeout(resolve, 100));
        if (!paragraph.textContent.includes(mark)) throw Error('Editor input not reflected');
        if (!window.__inkoraNativeMenu('file.save')) throw Error('Save menu event not dispatched');
        for (let n = 0; n < 50; n++) {
          const saved = await read();
          if (saved.mtime > initial.mtime && saved.content.includes(mark)) {
            if (JSON.stringify(before) !== JSON.stringify(signature())) throw Error('Edit changed structure');
            return JSON.stringify({markdown: saved.content, rendered: before});
          }
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw Error('Editor save did not reach the Rust store');
        """
        let reopen = CommandLine.arguments.contains("--verify-reopen")
        web.callAsyncJavaScript(script, arguments: ["reopen": reopen], in: nil, in: .page) { result in
            guard case .success(let value) = result, let json = value as? String else {
                previewFail("Editor round trip failed: \(result)")
            }
            print("EDITOR_ROUNDTRIP \(json)")
            fflush(stdout)
            NSApp.terminate(nil)
        }
    }
}
