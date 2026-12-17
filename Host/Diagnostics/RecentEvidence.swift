import AppKit
import WebKit

@MainActor enum RecentEvidence {
    struct Failure: Error { let detail:String }
    enum Mode: String, CaseIterable { case seed, open, renamed }
    static func verify(_ web:WKWebView,menu:NSMenu,mode:Mode) {
        Task { @MainActor in
            do {
                func all(_ root:NSMenu)->[NSMenuItem] { root.items.flatMap { [$0] + ($0.submenu.map(all) ?? []) } }
                func read(_ text:String) async throws -> Bool {
                    try await web.callAsyncJavaScript(
                        "return !![...document.querySelectorAll('[contenteditable=true]')].find(el=>el.textContent.includes(needle))",
                        arguments:["needle":text],in:nil,contentWorld:.page
                    ) as? Bool == true
                }
                func wait(_ why:String,_ predicate:() async throws->Bool) async throws {
                    for _ in 0..<180 {
                        if try await predicate() {return}
                        try await Task.sleep(nanoseconds:30_000_000)
                    }
                    throw Failure(detail:why)
                }
                func recents()->[NSMenuItem] {
                    all(menu).filter { ($0.representedObject as? [String])?.first=="desktop.recent" }
                }
                try await wait("Expected two distinct Recent items") { recents().count==2 }
                if mode != .seed {
                    guard let selected=recents().first(where:{$0.title.contains("甲目录")}),let action=selected.action,
                          NSApp.sendAction(action,to:selected.target,from:selected) else {
                        throw Failure(detail:"Native Recent dispatch unavailable")
                    }
                    try await wait("Recent reopened the wrong file") {try await read("仅甲所有")}
                    guard let other=recents().first(where:{$0.title.contains("乙目录")}),let action=other.action,
                          NSApp.sendAction(action,to:other.target,from:other) else {
                        throw Failure(detail:"Second Recent entry unavailable")
                    }
                    try await wait("Second Recent entry opened wrong file") {try await read("仅乙所有")}
                    if mode == .open {
                        guard let rename=all(menu).first(where: {($0.representedObject as? [String])?.first=="file.rename"}),
                              let action=rename.action,NSApp.sendAction(action,to:rename.target,from:rename) else {
                            throw Failure(detail:"Rename menu action unavailable")
                        }
                        try await wait("Rename prompt did not open") {
                            try await web.callAsyncJavaScript("return !!document.querySelector('.modal input')",arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                        }
                        _ = try await web.callAsyncJavaScript("""
                            const input=document.querySelector('.modal input');
                            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,name);
                            input.dispatchEvent(new Event('input',{bubbles:true}));
                            return true;
                        """,arguments:["name":"改名 乙.md"],in:nil,contentWorld:.page)
                        _ = try await web.callAsyncJavaScript("""
                            const submit=[...document.querySelectorAll('.modal button')].find(x=>x.textContent.trim()==='重命名');
                            if(!submit)throw Error('Rename confirmation button missing');
                            submit.click();return true;
                        """,arguments:[:],in:nil,contentWorld:.page)
                        try await wait("Renamed item missing in Recent") {recents().contains(where:{$0.title.contains("改名 乙.md")})}
                        try await wait("Renaming changed the wrong document") {try await read("仅乙所有")}
                        let afterRename=recents().map(\.title)
                        guard afterRename.count==2 else {
                            throw Failure(detail:"Rename changed unrelated Recent items: "+afterRename.joined(separator:", "))
                        }
                    } else {
                        guard let clear=all(menu).first(where: {($0.representedObject as? [String])?.first=="file.clearRecent" && $0.parent?.submenu?.items.contains(where: {($0.representedObject as? [String])?.first=="desktop.recent"})==true}),
                              let action=clear.action,NSApp.sendAction(action,to:clear.target,from:clear) else {
                            throw Failure(detail:"Clear Recent unavailable")
                        }
                        try await wait("Recent did not clear") {recents().isEmpty}
                    }
                } else {
                    try await wait("Open queue did not reach the renderer") {try await read("仅乙所有")}
                }
                print("RECENT_NATIVE_OK mode=\(mode.rawValue)")
                fflush(stdout);NSApp.terminate(nil)
            } catch { previewFail("Recent evidence: \(error)") }
        }
    }
}
