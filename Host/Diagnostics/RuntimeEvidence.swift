import AppKit
import WebKit

func previewFail(_ error: String) -> Never {
    FileHandle.standardError.write(Data(("PREVIEW_FAILED "+error+"\n").utf8))
    exit(1)
}

enum RuntimeEvidence {
    static var selectedFixture: String?
    static var selectedFolder: String?
    static func verify(_ web: WKWebView, snapshotPath: String?, exitAfterSnapshot: Bool, attempt: Int = 0) {
        // Never copy document text into process output or diagnostic errors.
        let probe = "Boolean(document.querySelector('[contenteditable=true]'))"
        web.evaluateJavaScript(probe) { result, _ in
            guard (result as? Bool) == true else {
                guard attempt < 35 else {
                    if exitAfterSnapshot { previewFail("Diagnostic editor did not become ready") }
                    // A requested screenshot must not take down a live editing session.
                    return
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.22) {
                    verify(web, snapshotPath: snapshotPath, exitAfterSnapshot: exitAfterSnapshot, attempt: attempt + 1)
                }
                return
            }
            print("PREVIEW_READY")
            fflush(stdout)
            if exitAfterSnapshot, let folder = selectedFolder {
                FolderEvidence.verify(web, folder: folder)
            } else if exitAfterSnapshot && CommandLine.arguments.contains("--verify-editor-roundtrip") {
                EditorRoundTrip.verify(web)
            } else if exitAfterSnapshot {
                verifyNativeContract(web) {
                    if let path = snapshotPath { capture(web, at: path, shouldExit: true) }
                    else { NSApp.terminate(nil) }
                }
            } else if let path = snapshotPath {
                capture(web, at: path, shouldExit: false)
            }
        }
    }

    private static func verifyNativeContract(_ web: WKWebView, done: @escaping () -> Void) {
        let reopen = CommandLine.arguments.contains("--verify-reopen") ? "true" : "false"
        let test = """
        const invoke = (channel, ...args) => window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
        if (fixture) {
          const accepted = await invoke('fs:read', fixture);
          if (accepted.content.trim() !== '# 磁盘合成样本' || accepted.lineEnding !== 'crlf') return false;
          await invoke('fs:write', fixture, '# 已写回 Rust\\n');
          const updated = await invoke('fs:read', fixture);
          if (updated.content.trim() !== '# 已写回 Rust' || updated.encoding !== 'utf-8-bom') return false;
        }
        const path = await invoke('dialog:save');
        if (\(reopen)) {
          const persisted = await invoke('fs:read', path);
          if (persisted.content !== '# Rust 接通检查') return false;
          const history = await invoke('history:list', path);
          const drafts = await invoke('draft:list');
          if (!history.length || !drafts.some(x => x.id === 'review-draft')) return false;
          if (await invoke('history:read', path, history[0].id) !== persisted.content) return false;
        }
        const a = await invoke('fs:write', path, '# Rust 接通检查');
        const read = await invoke('fs:read', path);
        await invoke('history:save', path, read.content);
        await invoke('draft:save',{id:'review-draft',path:null,title:'验证草稿',content:'合成草稿'});
        const blocked = [];
        for (const key of ['image:upload','update:install','shell:openExternal']) {
          try { await invoke(key); } catch { blocked.push(key); }
        }
        return read.content === '# Rust 接通检查' && read.mtime === a && blocked.length === 3;
        """
        web.callAsyncJavaScript(test, arguments: ["fixture": selectedFixture as Any? ?? NSNull()], in: nil, in: .page) { result in
            guard case .success(let value) = result, (value as? Bool) == true else {
                previewFail("WebKit to Rust contract failed: \(result)")
            }
            print("NATIVE_CONTRACT_OK synthetic read/write, history, draft and disabled capabilities; reopen=\(reopen)")
            fflush(stdout)
            done()
        }
    }

    private static func capture(_ web: WKWebView, at path: String, shouldExit: Bool) {
        let settings = WKSnapshotConfiguration()
        settings.rect = web.bounds
        web.takeSnapshot(with: settings) { image, error in
            guard let tiff = image?.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff),
                  let png = bitmap.representation(using: .png, properties: [:]) else {
                if shouldExit { previewFail("Snapshot failed: \(String(describing:error))") }
                return
            }
            do {
                try png.write(to: URL(fileURLWithPath: path), options: .atomic)
                print("SNAPSHOT_SAVED")
                fflush(stdout)
            } catch {
                if shouldExit { previewFail("Snapshot write failed: \(error)") }
                return
            }
            if shouldExit { NSApp.terminate(nil) }
        }
    }
}
