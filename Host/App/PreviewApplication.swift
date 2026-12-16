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

final class PreviewApplication: NSObject, NSApplicationDelegate, WKNavigationDelegate, NSWindowDelegate, WKUIDelegate {
    private lazy var menus = DesktopMenu(installGlobally: !snapshotOnly) { [weak self] in self?.sendMenu($0,$1) }
    private enum CloseAction { case closeWindow, quit }
    private var closePending: CloseAction?
    private var bridge: NativeBridge?
    private var recent: RecentDocuments?
    private var saveRecent = false
    private var catalogReady = false
    private var approvedOpenQueue: [URL] = []
    private var hostWorkspace: URL?
    private weak var coordinator: PreviewApplication?
    private var windowID: UUID?
    private var children: [UUID:PreviewApplication] = [:]
    private var quitQueue: [PreviewApplication]?
    private var editorClosed = false
    private var initialSettings: [String:Any]?
    private var appRoot: PreviewApplication { coordinator ?? self }
    private var fullscreenTarget: Bool?
    var window: NSWindow!
    var web: WKWebView!
    var scheme: LocalAssets!
    let snapshotPath: String?
    let snapshotOnly: Bool
    private let hideWindow: Bool
    let root: URL
    init(_ root:URL,_ snapshot:String?,_ snapshotOnly:Bool, hideWindow: Bool = false) {
        self.hideWindow = snapshotOnly || hideWindow
        self.root=root; snapshotPath=snapshot; self.snapshotOnly=snapshotOnly
    }
    func applicationDidFinishLaunching(_ notification: Notification) {
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = false
        if hideWindow, #available(macOS 14.0, *) { cfg.preferences.inactiveSchedulingPolicy = .none }
        let args = CommandLine.arguments
        let explicitWorkspace = args.firstIndex(of: "--workspace").flatMap { $0+1 < args.count ? URL(fileURLWithPath: args[$0+1], isDirectory: true) : nil }
        let isolatedWorkspace = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent("bifrost-text Review", isDirectory: true)
        let workspace = hostWorkspace ?? explicitWorkspace ?? (snapshotOnly ? nil : isolatedWorkspace)
        hostWorkspace=workspace
        guard let bridge = NativeBridge(fixture: root.appendingPathComponent("fixture.json"), workspace: workspace, settings:initialSettings) else {
            previewFail("Rust core could not load the synthetic fixture")
        }
        if coordinator == nil, snapshotOnly, let i = args.firstIndex(of:"--file-fixture"), i+1 < args.count {
            do {
                RuntimeEvidence.selectedFixture = try bridge.grant(URL(fileURLWithPath: args[i+1]), mayCreate:false)
            } catch { previewFail("Test fixture grant failed: \(error.localizedDescription)") }
        }
        if coordinator == nil, snapshotOnly, let i = args.firstIndex(of: "--folder-fixture"), i+1 < args.count {
            do { RuntimeEvidence.selectedFolder = try bridge.grantFolder(URL(fileURLWithPath: args[i+1])) }
            catch { previewFail("Test folder grant failed: \(error.localizedDescription)") }
        }
        self.bridge=bridge
        if coordinator == nil, snapshotOnly, let path=explicitWorkspace,
           args.contains("--verify-import") || args.contains("--verify-import-reopen") {
            bridge.importFixture = (path.appendingPathComponent("中文 导入.md"),
                                    path.appendingPathComponent("中文 另存.md"),
                                    args.contains("--verify-import-reopen"))
        }
        if coordinator == nil, snapshotOnly, args.contains("--verify-recent-seed"), let path=explicitWorkspace {
            approvedOpenQueue = ["甲目录","乙目录"].map {
                path.appendingPathComponent($0).appendingPathComponent("project").appendingPathComponent("同名.md")
            }
        }
        if let coordinator { recent=coordinator.recent }
        else if let workspace { recent=RecentDocuments(workspace:workspace) }
        bridge.desktopNewWindow = { [weak self] files in
            guard let self else {return false}
            return self.appRoot.addWindow(inherit:self.bridge?.currentSettings(),files:files) != nil
        }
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
                self.web.uiDelegate=self
                self.window = EditorWindow(editor: self.web)
                self.window.center()
                self.window.delegate = self
                _ = self.menus
                if !self.hideWindow {
                    self.window.makeKeyAndOrderFront(nil)
                    if self.coordinator == nil { NSApp.activate(ignoringOtherApps:true) }
                }
                self.web.load(URLRequest(url:OfflinePolicy.entry))
            }
        }
    }
    @discardableResult private func addWindow(inherit:[String:Any]?,files:[URL]) -> PreviewApplication? {
        guard let hostWorkspace, quitQueue == nil, children.count<8,
              !snapshotOnly || CommandLine.arguments.contains("--verify-multi-window") else {return nil}
        let id=UUID()
        let child=PreviewApplication(root,nil,snapshotOnly,hideWindow:hideWindow)
        child.coordinator=self
        child.windowID=id
        child.initialSettings=inherit
        child.approvedOpenQueue=files
        child.hostWorkspace=hostWorkspace.appendingPathComponent("windows",isDirectory:true)
            .appendingPathComponent(id.uuidString,isDirectory:true)
        children[id]=child
        child.applicationDidFinishLaunching(Notification(name:NSApplication.didFinishLaunchingNotification))
        return child
    }
    func windowDidBecomeKey(_ notification:Notification) {
        if !snapshotOnly { menus.activate() }
    }
    func windowWillClose(_ notification:Notification) {
        editorClosed = true
        if let id=windowID,let coordinator {
            DispatchQueue.main.async { coordinator.children.removeValue(forKey:id) }
        }
    }
    func webViewDidClose(_ webView:WKWebView) { window?.performClose(nil) }

    private func noteRecent(_ url:URL,replacing old:URL?=nil) {
        guard saveRecent else {return}
        recent?.record(url,replacing:old)
        appRoot.refreshRecentMenus()
    }
    private func refreshRecentMenus() {
        for entry in [self]+Array(children.values) {
            entry.menus.updateRecent(entry.saveRecent ? recent?.entries ?? []:[])
        }
    }
    func application(_ application:NSApplication,open urls:[URL]) {
        guard !snapshotOnly else {return}
        let target=children.values.first(where:{$0.window === NSApp.keyWindow}) ?? self
        target.approvedOpenQueue.append(contentsOf:urls.prefix(max(0,24-target.approvedOpenQueue.count)))
        target.drainOpenQueue()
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
            else { recent?.remove(id);appRoot.refreshRecentMenus() }
            return
        }
        if command=="file.clearRecent" {recent?.clear();appRoot.refreshRecentMenus()}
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
        guard let web else { finishClose(false); return }
        if case .quit = intent, let window, window.isMiniaturized {
            window.deminiaturize(nil)
            window.makeKeyAndOrderFront(nil)
        }
        web.callAsyncJavaScript("return window.__inkoraNativeEvent?.('app:request-close') === true",arguments:[:],in:nil,in:.page) { [weak self] result in
            guard case .success(let value)=result, (value as? Bool)==true else { self?.finishClose(false); return }
        }
    }
    private func finishClose(_ confirmed:Bool) {
        guard let choice=closePending else { return }
        closePending=nil
        switch choice {
        case .closeWindow: if confirmed { window.close() }
        case .quit: appRoot.continueQuit(confirmed)
        }
    }
    func windowShouldClose(_ sender:NSWindow) -> Bool {
        if snapshotOnly { return true }
        if closePending == nil && appRoot.quitQueue == nil { requestClose(.closeWindow) }
        return false
    }
    private func continueQuit(_ confirmed:Bool) {
        guard let queue = quitQueue else { return }
        guard confirmed else {
            quitQueue = nil
            NSApp.reply(toApplicationShouldTerminate:false)
            return
        }
        if let next = queue.first {
            quitQueue = Array(queue.dropFirst())
            next.requestClose(.quit)
        } else {
            quitQueue = nil
            NSApp.reply(toApplicationShouldTerminate:true)
        }
    }
    private var liveEditorsForQuit: [PreviewApplication] {
        // A minimized or hidden editor is still open. Closed editors are not,
        // even if their controller is retained (notably the root controller).
        ([self] + Array(children.values)).filter { !$0.editorClosed }
    }
    func applicationShouldTerminate(_ sender:NSApplication) -> NSApplication.TerminateReply {
        if snapshotOnly { return .terminateNow }
        let active = liveEditorsForQuit
        guard quitQueue == nil, active.allSatisfy({ $0.closePending == nil }) else { return .terminateCancel }
        if active.isEmpty { return .terminateNow }
        quitQueue=active
        DispatchQueue.main.async { self.continueQuit(true) }
        return .terminateLater
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication) -> Bool { true }
    func webView(_ w:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        decisionHandler(OfflinePolicy.allowsNavigation(action) ? .allow : .cancel)
    }
    func webView(_ w:WKWebView,didFailProvisionalNavigation:WKNavigation!,withError error:Error) { previewFail(String(describing:error)) }
    func webView(_ w: WKWebView, didFinish navigation: WKNavigation!) {
        // A restored document need not resemble the demo, or even be editable.
        // Normal windows must never run fixture probes or exit on their deadlines.
        guard snapshotOnly || snapshotPath != nil else { return }
        if snapshotOnly && CommandLine.arguments.contains("--verify-multi-window") {
            if coordinator == nil { verifyMultipleWindows() }
            return
        }
        if snapshotOnly, let mode=RecentEvidence.Mode.allCases.first(where:{CommandLine.arguments.contains("--verify-recent-"+$0.rawValue)}) {
            RecentEvidence.verify(web,menu:menus.menu,mode:mode)
            return
        }
        if snapshotOnly && (CommandLine.arguments.contains("--verify-import") || CommandLine.arguments.contains("--verify-import-reopen")) {
            DesktopMenuEvidence.verifyImport(web, window:window, menu:menus.menu,
                                             reopen:CommandLine.arguments.contains("--verify-import-reopen"))
            return
        }
        if snapshotOnly && CommandLine.arguments.contains("--verify-desktop-menu") {
            DesktopMenuEvidence.verify(web, window:window, menu:menus.menu)
            return
        }
        RuntimeEvidence.verify(web, snapshotPath: snapshotPath, exitAfterSnapshot: snapshotOnly)
    }
}

extension PreviewApplication {
    @MainActor private func verifyMultipleWindows() {
        Task { @MainActor in
            do {
                func until(_ description:String,_ fn:() async throws->Bool) async throws {
                    for _ in 0..<180 {
                        if try await fn() {return}
                        try await Task.sleep(nanoseconds:30_000_000)
                    }
                    throw NSError(domain:description,code:1)
                }
                try await until("primary catalog") { self.catalogReady }
                func find(_ id:String,_ menu:NSMenu)->NSMenuItem? {
                    for item in menu.items {
                        if (item.representedObject as? [String])?.first==id {return item}
                        if let sub=item.submenu,let result=find(id,sub) {return result}
                    }
                    return nil
                }
                guard let item=find("file.newWindow",menus.menu),let action=item.action,
                      NSApp.sendAction(action,to:item.target,from:item) else {
                    throw NSError(domain:"New Window action",code:1)
                }
                try await until("second catalog") { self.children.count==1 && self.children.values.first?.catalogReady==true }
                guard let child=children.values.first,child.window !== window,child.web !== web,
                      child.hostWorkspace != hostWorkspace else { throw NSError(domain:"Shared window state",code:1) }
                guard let zoom=find("view.zoomIn",child.menus.menu),let action=zoom.action,
                      NSApp.sendAction(action,to:zoom.target,from:zoom) else { throw NSError(domain:"Child Zoom action",code:1) }
                try await until("zoom routed to wrong window") { abs(child.web.pageZoom-1.1)<0.01 && abs(self.web.pageZoom-1)<0.01 }
                guard !window.isVisible, !child.window.isVisible,
                      liveEditorsForQuit.count == 2, liveEditorsForQuit.contains(where: { $0 === child }) else {
                    throw NSError(domain:"Hidden live editor missing from Quit roster",code:1)
                }
                child.window.close()
                guard liveEditorsForQuit.count == 1, liveEditorsForQuit.first === self else {
                    throw NSError(domain:"Closed editor retained in Quit roster",code:1)
                }
                print("MAC_MULTI_WINDOW_OK editor-workspaces-isolated menu-routed-to-child quit-roster-hidden-and-closed")
                fflush(stdout);NSApp.terminate(nil)
            } catch { previewFail("Multi-window evidence: \(error)") }
        }
    }
}
