import AppKit
import WebKit

/// Verify the actual restored editor *after* the old demo probe's deadline.
/// Only used by the explicit, hidden startup check with a temporary profile.
enum StartupEvidence {
    static func verify(_ host: PreviewApplication) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 11) {
            guard let web = host.web, host.window?.isVisible == false else {
                previewFail("Expected a hidden startup test window")
            }
            let check = """
            const editor = document.querySelector('.ProseMirror');
            if (!editor?.textContent.includes('restored-startup-marker')) return false;
            const read = await window.__TAURI_INTERNALS__.invoke('ipc', {
                channel: 'fs:read', args: ['/preview/示例.md']
            });
            return read.content.includes('restored-startup-marker');
            """
            web.callAsyncJavaScript(check, arguments: [:], in: nil, in: .page) { result in
                guard case .success(let value) = result, (value as? Bool) == true else {
                    previewFail("Restored editor or native bridge unavailable after startup")
                }
                print("RESTORED_STARTUP_OK")
                fflush(stdout)
                NSApp.terminate(nil)
            }
        }
    }
}
