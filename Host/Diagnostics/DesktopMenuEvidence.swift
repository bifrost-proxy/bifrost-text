import AppKit
import WebKit

/// Kept in smaller actor-isolated checks to compile on the older Xcode CI image.
@MainActor final class DesktopMenuEvidence {
    struct Failure: Error { let detail: String }
    private let web:WKWebView
    private let window:NSWindow
    private let menu:NSMenu

    private init(_ web:WKWebView,_ window:NSWindow,_ menu:NSMenu) {
        self.web=web; self.window=window; self.menu=menu
    }
    static func verify(_ web:WKWebView,window:NSWindow,menu:NSMenu) {
        let evidence=DesktopMenuEvidence(web,window,menu)
        Task { @MainActor in
            do {
                try await evidence.run()
                print("MAC_NATIVE_MENU_OK groups=9 page-themes=14 code-options=16 switches=12 custom-css prefs shortcuts zoom window-level disabled-gaps")
                fflush(stdout)
                NSApp.terminate(nil)
            } catch { previewFail("Desktop menu evidence: \(error)") }
        }
    }
    static func verifyImport(_ web: WKWebView, window: NSWindow, menu: NSMenu, reopen: Bool) {
        let evidence = DesktopMenuEvidence(web,window,menu)
        Task { @MainActor in
            do {
                try await evidence.checkImport(reopen: reopen)
                print("MAC_IMPORT_OK reopen=\(reopen)")
                fflush(stdout)
                NSApp.terminate(nil)
            } catch { previewFail("Synthetic Import: \(error)") }
        }
    }
    private func checkImport(reopen: Bool) async throws {
        let command = reopen ? "file.open" : "file.import"
        try await until("Import / Open menu not ready") {
            self.menu.items.count == 9 && self.entry(command)?.isEnabled == true
        }
        try press(command)
        do {
            try await until("Chinese Markdown not editable") {
                try await self.js(#"document.querySelector('.pane.is-active .ProseMirror[contenteditable=true] h1')?.textContent === '中文导入' && document.querySelector('.pane.is-active .ProseMirror')?.textContent.includes('原始段落') === true"#)
            }
        } catch {
            let state = try? await web.callAsyncJavaScript("""
                const selector = s => document.querySelector(s)?.textContent ?? '';
                return JSON.stringify({tab: selector('.tab.is-active'), pane: selector('.pane.is-active h1'), toast: selector('.toasts')});
                """, arguments:[:], in:nil, contentWorld:.page)
            throw Failure(detail:"Synthetic Markdown not editable: \(state as? String ?? "no renderer state")")
        }
        if reopen {
            try require(try await js(#"document.querySelector('.pane.is-active .ProseMirror')?.textContent.includes('可编辑标记') === true"#),
                        "Save As content not reopened")
            return
        }
        let changed = try await web.callAsyncJavaScript("""
            const editor = document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]');
            const p = editor.querySelector('p');
            editor.focus();
            const range = document.createRange();
            range.selectNodeContents(p);
            range.collapse(false);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            return document.execCommand('insertText', false, '可编辑标记');
        """, arguments:[:], in:nil, contentWorld:.page)
        try require(changed as? Bool == true, "Could not edit imported Markdown")
        try await until("Editor did not update") {
            try await self.js(#"document.querySelector('.pane.is-active .ProseMirror')?.textContent.includes('可编辑标记') === true"#)
        }
        try press("file.saveAs")
        try await until("Save As did not update the active tab") {
            try await self.js(#"document.querySelector('.tab.is-active')?.textContent.includes('中文 另存.md') === true"#)
        }
    }
    private func entry(_ id:String,_ arg:String?=nil,in group:NSMenu?=nil)->NSMenuItem? {
        let wanted=arg.map{[id,$0]} ?? [id]
        for item in (group ?? menu).items {
            if item.representedObject as? [String] == wanted {return item}
            if let child=item.submenu,let match=entry(id,arg,in:child) {return match}
        }
        return nil
    }
    private func require(_ condition:Bool,_ detail:String) throws {
        if !condition {throw Failure(detail:detail)}
    }
    private func until(_ detail:String,_ ready:() async throws -> Bool) async throws {
        for _ in 0..<120 {
            if try await ready(){return}
            try await Task.sleep(nanoseconds:30_000_000)
        }
        throw Failure(detail:detail)
    }
    private func js(_ script:String) async throws -> Bool {
        let value=try await web.callAsyncJavaScript("return ("+script+")",arguments:[:],in:nil,contentWorld:.page)
        return value as? Bool == true
    }
    private func press(_ id:String,_ arg:String?=nil) throws {
        guard let item=entry(id,arg),item.isEnabled,let action=item.action,
              NSApp.sendAction(action,to:item.target,from:item) else {
            throw Failure(detail:"Menu action unavailable: "+id)
        }
    }
    private func checkCatalog() async throws {
        try await until("Menu catalog did not arrive") { self.menu.items.count==9 && self.entry("theme.set","dusk") != nil }
        try require(entry("app.preferences")?.keyEquivalent==",","missing preference shortcut")
        try require(entry("app.preferences")?.keyEquivalentModifierMask == [.command],"wrong preference modifiers")
        try require(entry("edit.findInFolder")?.keyEquivalentModifierMask == [.command,.shift],"wrong folder search shortcut")
        for id in ["image.uploadAll","app.checkUpdates"] {
            try require(entry(id)?.isEnabled==false,"unimplemented entry should be disabled: "+id)
        }
    }
    private func customID() -> String? {
        for group in menu.items {
            for node in group.submenu?.items ?? [] {
                for leaf in node.submenu?.items ?? [] {
                    if let values=leaf.representedObject as? [String],values.count==2,values[1].hasPrefix("custom-") {return values[1]}
                }
            }
        }
        return nil
    }
    private func checkThemes() async throws {
        let pageThemes=["xuan","snow","mist","lilac","rouge","celadon","letter","mo","sea","rime","dusk","pine","lacquer","lamplight"]
        for id in pageThemes {
            try press("theme.set",id)
            try await until("Theme not applied: "+id) { try await self.js("document.documentElement.dataset.theme === '\(id)'") }
            try await until("Theme not checked: "+id) { self.entry("theme.set",id)?.state == .on }
        }
        guard let custom=customID() else {throw Failure(detail:"Custom CSS item did not arrive")}
        try press("theme.set",custom)
        try await until("Custom CSS never applied") {try await self.js("getComputedStyle(document.documentElement).getPropertyValue('--bdoc-test').trim() === 'ready'")}
        try await until("Custom menu not checked") {self.entry("theme.set",custom)?.state == .on}
        try press("theme.set","mo")
        try await until("Custom CSS did not clear") {try await self.js("!getComputedStyle(document.documentElement).getPropertyValue('--bdoc-test').trim()")}
        let codeThemes=["","cinnabar","github","xcode","one","vitesse","catppuccin","tokyo-night","rose-pine","kanagawa","everforest","gruvbox","solarized","nord","dracula","monokai"]
        for id in codeThemes {
            try press("codeTheme.set",id)
            try await until("Code theme not checked: "+id) {self.entry("codeTheme.set",id)?.state == .on}
        }
        try await until("Code palette not applied") {try await self.js("document.querySelector('#inkora-custom-theme')?.textContent.includes('--code-block-bg:#272822')")}
    }
    private func checkSwitches() async throws {
        try press("app.preferences")
        try await until("Preferences did not open") {try await self.js("!!document.querySelector('.prefs-modal')")}
        _ = try await web.callAsyncJavaScript("document.querySelector('.prefs-head button').click();return true",arguments:[:],in:nil,contentWorld:.page)
        for id in ["view.source","view.split","view.focus","view.typewriter","view.readonly","view.toolbar","view.statusBar","view.outlineRail","view.verticalTabs","view.headingNumbering","view.alwaysOnTop","edit.spellcheck"] {
            let before=entry(id)?.state
            try press(id)
            try await until("Switch/check not updated: "+id) {self.entry(id)?.state != before}
            try press(id)
            try await until("Switch/check not restored: "+id) {self.entry(id)?.state == before}
        }
        try press("view.zoomIn")
        try await until("AppKit zoom did not change") {abs(self.web.pageZoom - 1.1)<0.01}
        try press("view.actualSize")
        try await until("Reset zoom failed") {abs(self.web.pageZoom - 1)<0.01}
        let level=window.level
        try press("view.alwaysOnTop")
        try await until("Window level did not float") {self.window.level == .floating}
        try press("view.alwaysOnTop")
        try await until("Window level did not restore") {self.window.level == level}
    }
    private func checkClipboardAndHelp() async throws {
        try press("edit.copyMarkdown")
        try await until("Copy as Markdown never wrote to the isolated pasteboard") {
            let output=try await self.web.callAsyncJavaScript("""
                const invoke=(channel,args=[])=>window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
                const text=await invoke('clipboard:readText');
                return text.includes('Bdoc');
            """,arguments:[:],in:nil,contentWorld:.page)
            return output as? Bool == true
        }
        try press("help.quickStart")
        try await until("Quick Start content missing") {try await self.js("document.body.innerText.includes('快速上手')")}
        try press("help.shortcuts")
        try await until("Shortcuts did not open") {try await self.js("!!document.querySelector('.modal-backdrop')")}
    }
    private func run() async throws {
        try await checkCatalog()
        try await ExportEvidence.verify(web) {try self.press($0)}
        try await checkThemes()
        try await checkSwitches()
        try await checkClipboardAndHelp()
    }
}
