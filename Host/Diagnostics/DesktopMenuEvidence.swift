import AppKit
import WebKit

@MainActor enum DesktopMenuEvidence {
    struct Failure: Error { let detail: String }
    static func verify(_ web: WKWebView, window: NSWindow, menu: NSMenu) {
        Task { @MainActor in
            do {
                func entry(_ id:String,_ arg:String?=nil,_ group:NSMenu=menu)->NSMenuItem? {
                    for item in group.items {
                        if item.representedObject as? [String] == (arg.map{[id,$0]} ?? [id]) { return item }
                        if let child=item.submenu,let result=entry(id,arg,child) {return result}
                    }
                    return nil
                }
                func require(_ condition:Bool,_ detail:String) throws {
                    if !condition { throw Failure(detail:detail) }
                }
                func until(_ detail:String,_ ready:() async throws -> Bool) async throws {
                    for _ in 0..<120 {
                        if try await ready(){return}
                        try await Task.sleep(nanoseconds:30_000_000)
                    }
                    throw Failure(detail:detail)
                }
                func js(_ script:String) async throws -> Bool {
                    try await web.callAsyncJavaScript("return ("+script+")",arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                }
                @MainActor func press(_ id:String,_ arg:String?=nil) throws {
                    guard let item=entry(id,arg),item.isEnabled,let action=item.action,
                          NSApp.sendAction(action,to:item.target,from:item) else {
                        throw Failure(detail:"Menu action unavailable: "+id)
                    }
                }
                try await until("Menu catalog did not arrive") { menu.items.count==9 && entry("theme.set","dusk") != nil }
                try require(entry("app.preferences")?.keyEquivalent==",","missing preference shortcut")
                try require(entry("app.preferences")?.keyEquivalentModifierMask == [.command],"wrong preference modifiers")
                try require(entry("edit.findInFolder")?.keyEquivalentModifierMask == [.command,.shift],"wrong folder search shortcut")
                for id in ["image.uploadAll","app.checkUpdates"] {
                    try require(entry(id)?.isEnabled==false,"unimplemented entry should be disabled: "+id)
                }
                try await ExportEvidence.verify(web) { try press($0) }
                let pageThemes=["xuan","snow","mist","lilac","rouge","celadon","letter","mo","sea","rime","dusk","pine","lacquer","lamplight"]
                for id in pageThemes {
                    try press("theme.set",id)
                    try await until("Theme not applied: "+id) { try await js("document.documentElement.dataset.theme === '\(id)'") }
                    try await until("Theme not checked: "+id) { entry("theme.set",id)?.state == .on }
                }
                if let custom=menu.items.flatMap({ $0.submenu?.items ?? [] }).flatMap({ $0.submenu?.items ?? [] })
                    .compactMap({$0.representedObject as? [String]}).first(where:{$0.count==2 && $0[1].hasPrefix("custom-")}) {
                    try press("theme.set",custom[1])
                    try await until("Custom CSS never applied") { try await js("getComputedStyle(document.documentElement).getPropertyValue('--bdoc-test').trim() === 'ready'") }
                    try await until("Custom menu not checked") { entry("theme.set",custom[1])?.state == .on }
                    try press("theme.set","mo")
                    try await until("Custom CSS did not clear") { try await js("!getComputedStyle(document.documentElement).getPropertyValue('--bdoc-test').trim()") }
                } else { throw Failure(detail:"Custom CSS item did not arrive") }
                let codeThemes=["","cinnabar","github","xcode","one","vitesse","catppuccin","tokyo-night","rose-pine","kanagawa","everforest","gruvbox","solarized","nord","dracula","monokai"]
                for id in codeThemes {
                    try press("codeTheme.set",id)
                    try await until("Code theme not checked: "+id) { entry("codeTheme.set",id)?.state == .on }
                }
                try await until("Code palette not applied") { try await js("document.querySelector('#inkora-custom-theme')?.textContent.includes('--code-block-bg:#272822')") }
                try press("app.preferences")
                try await until("Preferences did not open") { try await js("!!document.querySelector('.prefs-modal')") }
                _ = try await web.callAsyncJavaScript("document.querySelector('.prefs-head button').click();return true",arguments:[:],in:nil,contentWorld:.page)
                for id in ["view.source","view.split","view.focus","view.typewriter","view.readonly","view.toolbar","view.statusBar","view.outlineRail","view.verticalTabs","view.headingNumbering","view.alwaysOnTop","edit.spellcheck"] {
                    let before=entry(id)?.state
                    try press(id)
                    try await until("Switch/check not updated: "+id) { entry(id)?.state != before }
                    try press(id)
                    try await until("Switch/check not restored: "+id) { entry(id)?.state == before }
                }
                try press("view.zoomIn")
                try await until("AppKit zoom did not change") { abs(web.pageZoom - 1.1)<0.01 }
                try press("view.actualSize")
                try await until("Reset zoom failed") { abs(web.pageZoom - 1)<0.01 }
                let level=window.level
                try press("view.alwaysOnTop")
                try await until("Window level did not float") { window.level == .floating }
                try press("view.alwaysOnTop")
                try await until("Window level did not restore") { window.level == level }
                try press("edit.copyMarkdown")
                try await until("Copy as Markdown never wrote to the isolated pasteboard") {
                    try await web.callAsyncJavaScript("""
                        const invoke=(channel,args=[])=>window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
                        const text=await invoke('clipboard:readText');
                        return text.includes('Bdoc');
                    """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                }
                try press("help.quickStart")
                try await until("Quick Start content missing") { try await js("document.body.innerText.includes('快速上手')") }
                try press("help.shortcuts")
                try await until("Shortcuts did not open") { try await js("!!document.querySelector('.modal-backdrop')") }
                print("MAC_NATIVE_MENU_OK groups=9 page-themes=14 code-options=16 switches=12 custom-css prefs shortcuts zoom window-level disabled-gaps")
                fflush(stdout)
                NSApp.terminate(nil)
            } catch { previewFail("Desktop menu evidence: \(error)") }
        }
    }
}
