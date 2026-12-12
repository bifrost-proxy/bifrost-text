import AppKit
import WebKit

final class EditorWindow: NSWindow {
    private var mouseDownEvent: NSEvent?
    private var dragAnchor: NSPoint?

    init(editor: WKWebView) {
        super.init(contentRect: editor.frame,
                   styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
                   backing: .buffered, defer: false)
        title = "Bdoc"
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

final class PreviewApplication: NSObject, NSApplicationDelegate, WKNavigationDelegate, NSWindowDelegate {
    private lazy var menus = DesktopMenu(installGlobally: !snapshotOnly) { [weak self] in self?.sendMenu($0,$1) }
    private enum CloseAction { case closeWindow, quit }
    private var closePending: CloseAction?
    private var bridge: NativeBridge?
    private var recent: RecentDocuments?
    private var saveRecent = false
    private var catalogReady = false
    private var approvedOpenQueue: [URL] = []
    private var fullscreenTarget: Bool?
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
        if snapshotOnly, #available(macOS 14.0, *) { cfg.preferences.inactiveSchedulingPolicy = .none }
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
        self.bridge=bridge
        if snapshotOnly, args.contains("--verify-recent-seed"), let path=explicitWorkspace {
            approvedOpenQueue = ["甲目录","乙目录"].map {
                path.appendingPathComponent($0).appendingPathComponent("同名.md")
            }
        }
        if let workspace { recent=RecentDocuments(workspace:workspace) }
        bridge.recentChanged = { [weak self] enabled in
            guard let self else {return}
            self.saveRecent=enabled
            self.menus.updateRecent(enabled ? self.recent?.entries ?? []:[])
        }
        bridge.openedFile = { [weak self] url,old in self?.noteRecent(url,replacing:old) }
        bridge.desktopClose = { [weak self] confirmed in self?.finishClose(confirmed) }
        bridge.desktopThemeList = { [weak self] value in self?.menus.updateCustomThemes(value) }
        bridge.desktopMenu = { [weak self] channel, value in
            guard let self else { return false }
            if channel == "menu:data" {
                self.catalogReady=self.menus.accept(value)
                if self.catalogReady { self.drainOpenQueue() }
                return self.catalogReady
            }
            if let update=value as? [String:Any] {
                if channel == "menu:update" { self.menus.update(update); return true }
                if channel == "window:set" { self.setEditorWindow(update); return true }
            }
            return false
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
                self.window.delegate = self
                _ = self.menus
                if !self.snapshotOnly {
                    self.window.makeKeyAndOrderFront(nil)
                    NSApp.activate(ignoringOtherApps:true)
                }
                self.web.load(URLRequest(url:OfflinePolicy.entry))
            }
        }
    }
    private func noteRecent(_ url:URL,replacing old:URL?=nil) {
        guard saveRecent else {return}
        recent?.record(url,replacing:old)
        menus.updateRecent(recent?.entries ?? [])
    }
    func application(_ application:NSApplication,open urls:[URL]) {
        guard !snapshotOnly else {return}
        approvedOpenQueue.append(contentsOf:urls.prefix(max(0,24-approvedOpenQueue.count)))
        drainOpenQueue()
    }
    private func drainOpenQueue() {
        guard catalogReady,let bridge,!approvedOpenQueue.isEmpty else {return}
        let list=approvedOpenQueue
        approvedOpenQueue.removeAll()
        let files=list.compactMap { url -> String? in
            guard let id=try? bridge.grant(url,mayCreate:false) else {return nil}
            noteRecent(URL(fileURLWithPath:id));return id
        }
        if !files.isEmpty {
            web?.callAsyncJavaScript("return window.__inkoraNativeEvent?.('app:open-paths', {files})",
                                    arguments:["files":files],in:nil,in:.page) { _ in }
        }
    }
    private func sendMenu(_ command: String, _ argument: String?) {
        if command=="desktop.recent",let argument,let id=UUID(uuidString:argument) {
            if let url=recent?.resolve(id) { approvedOpenQueue.append(url);drainOpenQueue() }
            else { recent?.remove(id);menus.updateRecent(recent?.entries ?? []) }
            return
        }
        if command=="file.clearRecent" {recent?.clear();menus.updateRecent([])}
        web?.callAsyncJavaScript("return window.__inkoraNativeMenu?.(command, arg)",
                                arguments:["command":command,"arg":argument as Any? ?? NSNull()],
                                in:nil,in:.page) { _ in }
    }
    private func setEditorWindow(_ values: [String:Any]) {
        guard let window, let web else { return }
        if let title=values["title"] as? String, title.count <= 1024 { window.title=title }
        if let edited=values["edited"] as? Bool { window.isDocumentEdited=edited }
        if let zoom=values["zoom"] as? Double, (0.5...2.5).contains(zoom) { web.pageZoom=zoom }
        if let top=values["alwaysOnTop"] as? Bool { window.level=top ? .floating:.normal }
        if let fullscreen=values["fullscreen"] as? Bool, !snapshotOnly,
           fullscreenTarget == nil, fullscreen != window.styleMask.contains(.fullScreen) {
            fullscreenTarget=fullscreen
            window.toggleFullScreen(nil)
        }
    }
    private func relayFullscreen(_ value: Bool) {
        fullscreenTarget=nil
        web?.callAsyncJavaScript("return window.__inkoraNativeEvent?.('window:fullscreen', state)",
                                arguments:["state":value],in:nil,in:.page) { _ in }
    }
    func windowDidEnterFullScreen(_ notification: Notification) { relayFullscreen(true) }
    func windowDidExitFullScreen(_ notification: Notification) { relayFullscreen(false) }
    func windowDidFailToEnterFullScreen(_ window: NSWindow) { relayFullscreen(false) }
    func windowDidFailToExitFullScreen(_ window: NSWindow) { relayFullscreen(true) }
    private func requestClose(_ intent:CloseAction) {
        closePending=intent
        web?.callAsyncJavaScript("return window.__inkoraNativeEvent?.('app:request-close') === true",arguments:[:],in:nil,in:.page) { [weak self] result in
            guard case .success(let value)=result, (value as? Bool)==true else { self?.finishClose(false); return }
        }
    }
    private func finishClose(_ confirmed:Bool) {
        guard let choice=closePending else { return }
        closePending=nil
        switch choice {
        case .closeWindow: if confirmed { window.close() }
        case .quit: NSApp.reply(toApplicationShouldTerminate:confirmed)
        }
    }
    func windowShouldClose(_ sender:NSWindow) -> Bool {
        if snapshotOnly { return true }
        if closePending == nil { requestClose(.closeWindow) }
        return false
    }
    func applicationShouldTerminate(_ sender:NSApplication) -> NSApplication.TerminateReply {
        if snapshotOnly || window?.isVisible != true { return .terminateNow }
        guard closePending == nil else { return .terminateCancel }
        requestClose(.quit)
        return .terminateLater
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication) -> Bool { true }
    func webView(_ w:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        decisionHandler(OfflinePolicy.allowsNavigation(action) ? .allow : .cancel)
    }
    func webView(_ w:WKWebView,didFailProvisionalNavigation:WKNavigation!,withError error:Error) { previewFail(String(describing:error)) }
    func webView(_ w: WKWebView, didFinish navigation: WKNavigation!) {
        if snapshotOnly && (CommandLine.arguments.contains("--verify-recent-seed") || CommandLine.arguments.contains("--verify-recent-open")) {
            RecentEvidence.verify(web,menu:menus.menu,reopen:CommandLine.arguments.contains("--verify-recent-open"))
            return
        }
        if snapshotOnly && CommandLine.arguments.contains("--verify-desktop-menu") {
            DesktopMenuEvidence.verify(web, window:window, menu:menus.menu)
            return
        }
        RuntimeEvidence.verify(web, snapshotPath: snapshotPath, exitAfterSnapshot: snapshotOnly)
    }
}
