import AppKit
import WebKit

final class EditorWindow: NSWindow {
    private var mouseDownEvent: NSEvent?
    private var dragAnchor: NSPoint?

    init(editor: WKWebView) {
        super.init(contentRect: editor.frame,
                   styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
                   backing: .buffered, defer: false)
        title = "bifrost-text · Offline"
        titleVisibility = .hidden
        titlebarAppearsTransparent = true
        titlebarSeparatorStyle = .none
        tabbingMode = .disallowed
        // Let AppKit position its traffic lights alongside the editor's tab strip.
        toolbarStyle = .unifiedCompact
        toolbar = NSToolbar(identifier: "Editor")
        contentView = editor
    }

    // WebKit identifies draggable space asynchronously. AppKit needs the original press.
    override func sendEvent(_ event: NSEvent) {
        if event.type == .leftMouseDown {
            mouseDownEvent = event
            dragAnchor = nil
        } else if event.type == .leftMouseUp {
            mouseDownEvent = nil
            dragAnchor = nil
        } else if event.type == .leftMouseDragged, let anchor = dragAnchor {
            let point = convertPoint(toScreen: event.locationInWindow)
            setFrameOrigin(NSPoint(x: point.x - anchor.x, y: point.y - anchor.y))
            return
        }
        super.sendEvent(event)
    }

    func beginTitlebarDrag() {
        guard let event = mouseDownEvent, event.clickCount == 1,
              !styleMask.contains(.fullScreen) else { return }
        mouseDownEvent = nil
        if NSEvent.pressedMouseButtons & 1 != 0 {
            performDrag(with: event)
        } else {
            // Remote input can deliver a drag to the window without a global button press.
            dragAnchor = event.locationInWindow
        }
    }

    func doubleClickTitlebar() {
        guard !styleMask.contains(.fullScreen) else { return }
        switch UserDefaults.standard.string(forKey: "AppleActionOnDoubleClick") {
        case "Minimize": performMiniaturize(nil)
        case "None": break
        default: performZoom(nil)
        }
    }
}

final class PreviewApplication: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var scheme: LocalAssets!
    let snapshotPath: String?
    let snapshotOnly: Bool
    let root: URL
    init(_ root:URL,_ snapshot:String?,_ snapshotOnly:Bool) {
        self.root=root; snapshotPath=snapshot; self.snapshotOnly=snapshotOnly
    }
    func applicationDidFinishLaunching(_ notification: Notification) {
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = false
        let args = CommandLine.arguments
        let explicitWorkspace = args.firstIndex(of: "--workspace").flatMap { $0+1 < args.count ? URL(fileURLWithPath: args[$0+1], isDirectory: true) : nil }
        let isolatedWorkspace = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent("bifrost-text Review", isDirectory: true)
        let workspace = explicitWorkspace ?? (snapshotOnly ? nil : isolatedWorkspace)
        guard let bridge = NativeBridge(fixture: root.appendingPathComponent("fixture.json"), workspace: workspace) else {
            previewFail("Rust core could not load the synthetic fixture")
        }
        if snapshotOnly, let i = args.firstIndex(of:"--file-fixture"), i+1 < args.count {
            do {
                RuntimeEvidence.selectedFixture = try bridge.grant(URL(fileURLWithPath: args[i+1]), mayCreate:false)
            } catch { previewFail("Test fixture grant failed: \(error.localizedDescription)") }
        }
        if snapshotOnly, let i = args.firstIndex(of: "--folder-fixture"), i+1 < args.count {
            do { RuntimeEvidence.selectedFolder = try bridge.grantFolder(URL(fileURLWithPath: args[i+1])) }
            catch { previewFail("Test folder grant failed: \(error.localizedDescription)") }
        }
        cfg.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "inkoraCore")
        scheme = LocalAssets(root.appendingPathComponent("Web"))
        cfg.setURLSchemeHandler(scheme, forURLScheme: OfflinePolicy.scheme)
        OfflinePolicy.installBlocker(in: cfg) { error in
            DispatchQueue.main.async {
                if let error { previewFail(error) }
                self.web=WKWebView(frame:NSRect(x:0,y:0,width:1120,height:760),configuration:cfg)
                self.web.navigationDelegate=self
                self.window = EditorWindow(editor: self.web)
                self.window.center()
                if !self.snapshotOnly {
                    self.installMenu()
                    self.window.makeKeyAndOrderFront(nil)
                    NSApp.activate(ignoringOtherApps:true)
                }
                self.web.load(URLRequest(url:OfflinePolicy.entry))
            }
        }
    }
    private func installMenu() {
        let bar = NSMenu()
        let appItem = NSMenuItem()
        appItem.submenu = NSMenu(title: "bifrost-text")
        appItem.submenu?.addItem(withTitle:"退出 bifrost-text",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        bar.addItem(appItem)
        let file = NSMenuItem()
        file.submenu = NSMenu(title:"文件")
        for (title, action, key, modifiers) in [
            ("打开…", #selector(openFile), "o", NSEvent.ModifierFlags.command),
            ("打开文件夹…", #selector(openFolder), "o", [.command,.shift]),
            ("在文件夹中搜索", #selector(searchFolder), "f", [.command,.shift]),
            ("保存", #selector(saveFile), "s", .command),
            ("另存为…", #selector(saveFileAs), "S", [.command,.shift])
        ] {
            let item=NSMenuItem(title:title,action:action,keyEquivalent:key.lowercased())
            item.keyEquivalentModifierMask=modifiers
            item.target=self
            file.submenu?.addItem(item)
        }
        bar.addItem(file)
        NSApp.mainMenu=bar
    }
    @objc private func openFile(){ sendMenu("file.open") }
    @objc private func openFolder(){ sendMenu("file.openFolder") }
    @objc private func searchFolder(){ sendMenu("edit.findInFolder") }
    @objc private func saveFile(){ sendMenu("file.save") }
    @objc private func saveFileAs(){ sendMenu("file.saveAs") }
    private func sendMenu(_ command: String) {
        web?.callAsyncJavaScript("return window.__inkoraNativeMenu?.(command)", arguments:["command":command], in:nil, in:.page) { _ in }
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication) -> Bool { true }
    func webView(_ w:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        decisionHandler(OfflinePolicy.allowsNavigation(action) ? .allow : .cancel)
    }
    func webView(_ w:WKWebView,didFailProvisionalNavigation:WKNavigation!,withError error:Error) { previewFail(String(describing:error)) }
    func webView(_ w: WKWebView, didFinish navigation: WKNavigation!) {
        RuntimeEvidence.verify(web, snapshotPath: snapshotPath, exitAfterSnapshot: snapshotOnly)
    }
}
