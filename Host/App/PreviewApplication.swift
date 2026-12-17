import AppKit
import WebKit

final class EditorWindow: NSWindow {
    private var mouseDownEvent: NSEvent?
    private var dragAnchor: NSPoint?

    init(editor: WKWebView) {
        super.init(contentRect: editor.frame,
                   styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
                   backing: .buffered, defer: false)
        // This controller owns its NSWindow, including the closed primary
        // that remains the application delegate after children take over.
        isReleasedWhenClosed = false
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
    private var openConsumerReady = false
    private var diagnosticOpenDeliveries = 0
    private struct ApprovedOpen {
        let url: URL
        let reroute: Bool
    }
    private var approvedOpenQueue: [ApprovedOpen] = []
    private var openDelivery: UUID?
    private var openAttempts = 0
    private var recordOnRead: Set<String> = []
    private var rejectedOpenNames: [String] = []
    private var openErrorAlert: NSAlert?
    private weak var lastKeyEditor: PreviewApplication?
    private var deferredAppOpens: [URL] = []
    private var hostWorkspace: URL?
    private weak var coordinator: PreviewApplication?
    private var windowID: UUID?
    private var children: [UUID:PreviewApplication] = [:]
    private var quitQueue: [PreviewApplication]?
    private var editorClosed = false
    private var initialSettings: [String:Any]?
    private var lockedRestoreBridge: NativeBridge?
    private var attemptedChildRecovery = false
    private var diagnosticOpenedThemeFolder: URL?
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
        self.hideWindow = hideWindow || (snapshotOnly && !CommandLine.arguments.contains("--verify-open-routing"))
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
        let profile = coordinator?.hostWorkspace ?? workspace
        guard let bridge = lockedRestoreBridge ?? NativeBridge(fixture: root.appendingPathComponent("fixture.json"),
                                                               workspace: workspace, themeWorkspace: profile,
                                                               settings:initialSettings) else {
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
        lockedRestoreBridge = nil
        if snapshotOnly, let profile {
            if coordinator == nil, args.contains("--verify-delayed-file-open") {
                bridge.diagnosticSlowBoot = true
                enqueueOpen([profile.appendingPathComponent("延时打开.md")])
            }
            if coordinator != nil, args.contains("--verify-file-draft-save") {
                bridge.diagnosticSaveDestination = profile.appendingPathComponent("恢复文件.md")
            }
        }
        if snapshotOnly, let profile,
           args.contains("--verify-child-draft-seed") || args.contains("--verify-child-draft-restore") {
            bridge.diagnosticThemeFolderOpener = { [weak self] url in
                self?.diagnosticOpenedThemeFolder = url
                return true
            }
            if coordinator == nil, args.contains("--verify-child-draft-seed") {
                enqueueOpen([profile.appendingPathComponent("预置记录.md")])
            }
            if coordinator != nil, args.contains("--verify-child-draft-save") {
                bridge.diagnosticSaveDestination = profile.appendingPathComponent("恢复另存.md")
            }
        }
        if coordinator == nil, snapshotOnly, let path=explicitWorkspace,
           args.contains("--verify-import") || args.contains("--verify-import-reopen") {
            bridge.importFixture = (path.appendingPathComponent("中文 导入.md"),
                                    path.appendingPathComponent("中文 另存.md"),
                                    args.contains("--verify-import-reopen"))
        }
        if coordinator == nil, snapshotOnly, args.contains("--verify-recent-seed"), let path=explicitWorkspace {
            approvedOpenQueue += ["甲目录","乙目录"].map {
                ApprovedOpen(url:path.appendingPathComponent($0).appendingPathComponent("project").appendingPathComponent("同名.md"),
                             reroute:false)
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
        bridge.readLocalFile = { [weak self] path in
            guard let self, !self.editorClosed, self.recordOnRead.remove(path) != nil else { return }
            self.noteRecent(URL(fileURLWithPath:path))
        }
        bridge.desktopClose = { [weak self] confirmed in self?.finishClose(confirmed) }
        bridge.desktopThemeList = { [weak self] value in self?.menus.updateCustomThemes(value) }
        bridge.openPathsReady = { [weak self] in
            self?.openConsumerReady = true
            self?.drainOpenQueue()
        }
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
    private var windowDirectory: URL? {
        guard let workspace = hostWorkspace?.resolvingSymlinksInPath() else { return nil }
        let folder = workspace.appendingPathComponent("windows",isDirectory:true)
        guard folder.resolvingSymlinksInPath().path == folder.path else { return nil }
        return folder
    }
    @discardableResult private func addWindow(inherit:[String:Any]?,files:[URL],
                                              id:UUID = UUID(), recovered: (URL, NativeBridge)? = nil) -> PreviewApplication? {
        guard let windowDirectory, quitQueue == nil, children.count<8, children[id] == nil,
              !snapshotOnly || CommandLine.arguments.contains("--verify-multi-window") ||
              CommandLine.arguments.contains("--verify-child-draft-seed") ||
              CommandLine.arguments.contains("--verify-child-draft-restore") ||
              CommandLine.arguments.contains("--verify-open-routing") ||
              CommandLine.arguments.contains("--verify-file-draft-seed") ||
              CommandLine.arguments.contains("--verify-file-draft-restore") else { return nil }
        let child=PreviewApplication(root,nil,snapshotOnly,hideWindow:hideWindow)
        child.coordinator=self
        child.windowID=id
        child.initialSettings=inherit
        child.enqueueOpen(files)
        child.hostWorkspace=recovered?.0 ?? windowDirectory.appendingPathComponent(id.uuidString,isDirectory:true)
        child.lockedRestoreBridge=recovered?.1
        children[id]=child
        child.applicationDidFinishLaunching(Notification(name:NSApplication.didFinishLaunchingNotification))
        return child
    }
    private func restoreChildWindows() {
        guard coordinator == nil, !attemptedChildRecovery else { return }
        attemptedChildRecovery = true
        guard let general = bridge?.currentSettings()?["general"] as? [String:Any],
              general["onLaunch"] as? String == "restore",
              general["recoverDrafts"] as? Bool == true,
              let parent = windowDirectory else { return }
        let fs = FileManager.default
        let keys: Set<URLResourceKey> = [.isDirectoryKey,.isSymbolicLinkKey]
        guard let entries = try? fs.contentsOfDirectory(at:parent, includingPropertiesForKeys:Array(keys),
                                                        options:[.skipsHiddenFiles]) else { return }
        let candidates: [(UUID, URL, Date)] = entries.compactMap { url in
            guard let id = UUID(uuidString:url.lastPathComponent), id.uuidString == url.lastPathComponent,
                  let type = try? url.resourceValues(forKeys:keys),
                  type.isDirectory == true, type.isSymbolicLink != true,
                  url.resolvingSymlinksInPath().deletingLastPathComponent().path == parent.path else { return nil }
            let state = url.appendingPathComponent("workspace-v1.json")
            guard let values = try? state.resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey,.contentModificationDateKey]),
                  values.isRegularFile == true, values.isSymbolicLink != true,
                  let modified = values.contentModificationDate else { return nil }
            return (id,url,modified)
        }
        for (id,url,_) in candidates.sorted(by: { $0.2 > $1.2 }) {
            if children.count >= 8 { break }
            guard children[id] == nil,
                  let restored = NativeBridge(fixture:root.appendingPathComponent("fixture.json"), workspace:url,
                                              themeWorkspace:hostWorkspace, restoreChildDrafts:true),
                  restored.hasChildDrafts() else { continue }
            addWindow(inherit:nil,files:[],id:id,recovered:(url,restored))
        }
    }
    func windowDidBecomeKey(_ notification:Notification) {
        appRoot.lastKeyEditor = self
        if !snapshotOnly { menus.activate() }
    }
    func windowWillClose(_ notification:Notification) {
        editorClosed = true
        web?.configuration.userContentController.removeScriptMessageHandler(forName:"inkoraCore", contentWorld:.page)
        recordOnRead.removeAll()
        rejectedOpenNames.removeAll()
        // An already dispatched batch belongs to its original target until
        // WebKit answers; only its failed delivery may be routed again.
        let queued = openDelivery == nil ? takeOpenQueue() : []
        let root = appRoot
        if let id = windowID, let coordinator {
            DispatchQueue.main.async {
                coordinator.children.removeValue(forKey:id)
                root.routeApplicationOpens(queued.filter(\.reroute).map(\.url))
            }
        } else if !queued.isEmpty {
            DispatchQueue.main.async { root.routeApplicationOpens(queued.filter(\.reroute).map(\.url)) }
        }
    }
    func windowDidEndSheet(_ notification:Notification) {
        DispatchQueue.main.async { [weak self] in self?.presentRejectedOpens() }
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
        guard !snapshotOnly || CommandLine.arguments.contains("--verify-open-routing") else { return }
        routeApplicationOpens(urls)
    }

    private func routeApplicationOpens(_ urls: [URL]) {
        for url in urls where url.isFileURL && !deferredAppOpens.contains(url) {
            guard deferredAppOpens.count < 24 else { break }
            deferredAppOpens.append(url)
        }
        guard !deferredAppOpens.isEmpty, quitQueue == nil else { return }
        let editors = [self] + children.sorted { $0.key.uuidString < $1.key.uuidString }.map(\.value)
        let available = editors.filter { !$0.editorClosed && $0.closePending == nil }
        let target = (NSApp.keyWindow.flatMap { key in available.first { $0.window === key } })
            ?? available.first { $0 === lastKeyEditor }
            ?? available.first { $0.window?.isVisible == true }
            ?? available.first
        guard let target else { return }
        let queued = deferredAppOpens
        deferredAppOpens.removeAll()
        if !target.hideWindow, let window = target.window {
            if window.isMiniaturized { window.deminiaturize(nil) }
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps:true)
        }
        target.enqueueOpen(queued,reroute:true)
    }

    private func enqueueOpen(_ urls:[URL], reroute:Bool = false) {
        for url in urls where url.isFileURL && !approvedOpenQueue.contains(where:{ $0.url == url }) {
            guard approvedOpenQueue.count < 24 else { break }
            approvedOpenQueue.append(ApprovedOpen(url:url,reroute:reroute))
        }
        drainOpenQueue()
    }

    private func takeOpenQueue() -> [ApprovedOpen] {
        let pending = approvedOpenQueue
        approvedOpenQueue.removeAll()
        openAttempts = 0
        return pending
    }

    private func drainOpenQueue() {
        guard !editorClosed, closePending == nil, catalogReady, openConsumerReady, let bridge, let web,
              openDelivery == nil, !approvedOpenQueue.isEmpty else { return }
        let batch = takeOpenQueue()
        let attempt = UUID()
        openDelivery = attempt
        let deliveries = batch.compactMap { entry -> (ApprovedOpen,String)? in
            guard let id = try? bridge.grant(entry.url,mayCreate:false), id.utf16.count <= 4096 else {
                if rejectedOpenNames.count < 6 {
                    let name = entry.url.lastPathComponent.unicodeScalars.filter {
                        !CharacterSet.controlCharacters.contains($0) && !CharacterSet.newlines.contains($0)
                    }
                    let label = String(String.UnicodeScalarView(name)).prefix(100)
                    rejectedOpenNames.append(label.isEmpty ? "未命名文件" : String(label))
                }
                return nil
            }
            return (entry,id)
        }
        presentRejectedOpens()
        sendOpenBatch(deliveries, on:web, token:attempt)
    }

    private func presentRejectedOpens() {
        guard !hideWindow, !editorClosed, !rejectedOpenNames.isEmpty,
              let window, window.attachedSheet == nil, openErrorAlert == nil else { return }
        let names = rejectedOpenNames.joined(separator:"、")
        rejectedOpenNames.removeAll()
        let alert = NSAlert()
        alert.messageText = "无法打开文档"
        alert.informativeText = names + "\n请确认文件存在、可读，且是 UTF-8 编码的 Markdown 或文本。"
        alert.addButton(withTitle:"确定")
        openErrorAlert = alert
        alert.beginSheetModal(for:window) { [weak self] _ in
            self?.openErrorAlert = nil
        }
    }

    private func sendOpenBatch(_ deliveries:[(ApprovedOpen,String)], on web:WKWebView, token:UUID) {
        guard openDelivery == token else { return }
        if deliveries.isEmpty { openDelivery = nil; drainOpenQueue(); return }
        if editorClosed {
            openDelivery = nil
            let queued = deliveries.map { $0.0 } + takeOpenQueue()
            appRoot.routeApplicationOpens(queued.filter(\.reroute).map(\.url))
            return
        }
        openAttempts += 1
        var seen = Set<String>()
        let ids = deliveries.map { $0.1 }.filter { seen.insert($0).inserted }
        recordOnRead.formUnion(ids)
        web.callAsyncJavaScript("return window.__inkoraNativeEvent?.('app:open-paths', {files}) === true",
                                arguments:["files":ids],in:nil,in:.page) { [self] result in
            guard openDelivery == token else { return }
            switch result {
            case .success(let value) where value as? Bool == true:
                if snapshotOnly && CommandLine.arguments.contains("--verify-delayed-file-open") {
                    diagnosticOpenDeliveries += 1
                }
                openDelivery = nil
                openAttempts = 0
                if editorClosed { appRoot.routeApplicationOpens(takeOpenQueue().filter(\.reroute).map(\.url)) }
                else { drainOpenQueue() }
            case .success where !editorClosed && openAttempts < 50:
                // The bridge is callable but not yet listening. Reuse the
                // existing grants, without opening the file or recording it.
                DispatchQueue.main.asyncAfter(deadline:.now()+0.05) {
                    self.sendOpenBatch(deliveries,on:web,token:token)
                }
            default:
                // A WebKit error alone doesn't prove the renderer did not
                // receive the event. Only retry an explicit false receipt on
                // a living target; move trusted URLs from a closed one.
                recordOnRead.subtract(ids)
                openDelivery = nil
                openAttempts = 0
                if editorClosed {
                    let queued = deliveries.map { $0.0 } + takeOpenQueue()
                    appRoot.routeApplicationOpens(queued.filter(\.reroute).map(\.url))
                } else { drainOpenQueue() }
            }
        }
    }
    private func sendMenu(_ command: String, _ argument: String?) {
        if command=="desktop.recent",let argument,let id=UUID(uuidString:argument) {
            if let url=recent?.resolve(id) { enqueueOpen([url]) }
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
        case .closeWindow:
            if confirmed { window.close() }
            else { drainOpenQueue(); appRoot.routeApplicationOpens([]) }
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
            routeApplicationOpens([])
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
        let args = CommandLine.arguments
        let checkingRecovery = snapshotOnly && args.contains("--verify-child-draft-restore")
        let checkingFileRecovery = snapshotOnly && args.contains("--verify-file-draft-restore")
        if !snapshotOnly || checkingRecovery || checkingFileRecovery { restoreChildWindows() }
        if snapshotOnly && (checkingFileRecovery || args.contains("--verify-file-draft-seed")) {
            if coordinator == nil { verifyFileBackedChild(reopen:checkingFileRecovery) }
            return
        }
        if snapshotOnly && args.contains("--verify-delayed-file-open") {
            if coordinator == nil { verifyDelayedOpen() }
            return
        }
        if snapshotOnly && args.contains("--verify-open-routing") {
            if coordinator == nil { verifyOpenRouting() }
            return
        }
        if snapshotOnly && (checkingRecovery || args.contains("--verify-child-draft-seed")) {
            if coordinator == nil { verifyChildDraft(reopen: checkingRecovery) }
            return
        }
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
    @MainActor private func verifyOpenRouting() {
        Task { @MainActor in
            do {
                guard let profile = hostWorkspace else { throw NSError(domain:"No isolation profile",code:1) }
                let files = ["cold","active","queued","survivor","invalid"].map {
                    profile.appendingPathComponent($0 + ".md")
                }
                @MainActor func until(_ message: String,_ ready: @MainActor () async throws -> Bool) async throws {
                    for _ in 0..<160 {
                        if try await ready() { return }
                        try await Task.sleep(nanoseconds:50_000_000)
                    }
                    throw NSError(domain:message,code:1)
                }
                @MainActor func opened(_ target:PreviewApplication,_ name:String) async throws -> Bool {
                    try await target.web.callAsyncJavaScript("""
                        const tabs = [...document.querySelectorAll('.tab .tab-title')];
                        const active = document.querySelector('.pane.is-active .ProseMirror h1');
                        return active?.textContent === name && tabs.filter(t=>t.textContent===name+'.md').length===1;
                        """,arguments:["name":name],in:nil,contentWorld:.page) as? Bool == true
                }
                @MainActor func denied(_ target:PreviewApplication,_ url:URL) async throws -> Bool {
                    try await target.web.callAsyncJavaScript("""
                        try { await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'fs:read',args:[path]}); return false; }
                        catch { return true; }
                        """,arguments:["path":url.resolvingSymlinksInPath().path],in:nil,contentWorld:.page) as? Bool == true
                }
                try await until("Cold Open Documents event never reached the root") { try await opened(self,"cold") }
                let settings = bridge?.currentSettings()
                guard let child = addWindow(inherit:settings,files:[]) else {
                    throw NSError(domain:"Could not create an isolated child",code:1)
                }
                try await until("Child did not become key") {
                    child.catalogReady && NSApp.keyWindow === child.window
                }
                application(NSApp,open:[files[1],files[1]])
                try await until("Active child did not receive its file") { try await opened(child,"active") }
                if try await denied(self,files[1]) == false { throw NSError(domain:"Active file grant leaked to root",code:1) }

                // Hold the child at the same gate used by a newly created
                // renderer, then close it before delivering the trusted URL.
                child.catalogReady = false
                application(NSApp,open:[files[2]])
                guard child.approvedOpenQueue.map(\.url) == [files[2]], try await denied(child,files[2]) else {
                    throw NSError(domain:"Unready target obtained a file grant or lost its request",code:1)
                }
                child.window.close()
                try await until("Queued URL was lost when target closed before readiness") { try await opened(self,"queued") }

                guard let survivor = addWindow(inherit:settings,files:[]) else {
                    throw NSError(domain:"Could not create a surviving child",code:1)
                }
                try await until("Surviving child did not become key") {
                    survivor.catalogReady && NSApp.keyWindow === survivor.window
                }
                window.close()
                survivor.window.miniaturize(nil)
                try await until("Closed primary / minimized child did not leave no key window") {
                    self.editorClosed && survivor.window.isMiniaturized && NSApp.keyWindow == nil
                }
                application(NSApp,open:[files[3],files[3]])
                try await until("Surviving child did not become visible and open its file once") {
                    guard !survivor.window.isMiniaturized, survivor.window.isVisible,
                          NSApp.keyWindow === survivor.window else { return false }
                    return try await opened(survivor,"survivor")
                }

                print("MAC_OPEN_ROUTING_PROGRESS live child and no-key restoration verified")
                fflush(stdout)
                application(NSApp,open:[files[4]])
                print("MAC_OPEN_ROUTING_PROGRESS rejected file dispatched")
                fflush(stdout)
                guard survivor.openDelivery == nil, survivor.approvedOpenQueue.isEmpty,
                      try await denied(survivor,files[4]),
                      try await opened(survivor,"survivor") else {
                    throw NSError(domain:"Undecodable document was handed to the renderer",code:1)
                }
                print("MAC_OPEN_ROUTING_PROGRESS invalid grant rejected")
                fflush(stdout)
                try await until("The surviving editor did not show its own rejection") {
                    survivor.window.attachedSheet != nil
                }
                guard let alert = survivor.openErrorAlert, alert.window === survivor.window.attachedSheet,
                      alert.informativeText.contains("invalid.md"), !alert.informativeText.contains(profile.path) else {
                    throw NSError(domain:"Rejection was not a basename-only sheet owned by the selected editor",code:1)
                }
                print("MAC_OPEN_ROUTING_PROGRESS verified rejection sheet and its owner")
                fflush(stdout)
                // Defer dismissal until AppKit has finished presenting the
                // sheet rather than dismissing inside its attachment turn.
                try await Task.sleep(nanoseconds:350_000_000)
                alert.buttons.first?.performClick(nil)
                try await until("Rejection sheet did not dismiss") { survivor.window.attachedSheet == nil }
                let names = recent?.entries.map(\.filename) ?? []
                guard names.sorted() == ["active.md","cold.md","queued.md","survivor.md"] else {
                    throw NSError(domain:"Missing, duplicate, or history-only file: \(names)",code:1)
                }
                try "MAC_OPEN_ROUTING_OK cold active readiness closing minimized no-key exactly-once no-ghost\n"
                    .write(to:profile.appendingPathComponent("open-routing.ok"),atomically:true,encoding:.utf8)
                NSApp.terminate(nil)
            } catch {
                if let profile = hostWorkspace {
                    try? "\(error)\n".write(to:profile.appendingPathComponent("open-routing.error"),
                                             atomically:true,encoding:.utf8)
                }
                previewFail("Open routing evidence: \(error)")
            }
        }
    }

    @MainActor private func verifyFileBackedChild(reopen:Bool) {
        Task { @MainActor in
            do {
                guard let profile = hostWorkspace else { throw NSError(domain:"Isolated file fixture missing",code:1) }
                let source = profile.appendingPathComponent("原文件.md")
                @MainActor func until(_ reason:String,_ check:@MainActor () async throws -> Bool) async throws {
                    for _ in 0..<220 {
                        if try await check() { return }
                        try await Task.sleep(nanoseconds:50_000_000)
                    }
                    throw NSError(domain:reason,code:1)
                }
                try await until("Root editor not ready") { self.catalogReady && self.openConsumerReady }
                if !reopen && addWindow(inherit:bridge?.currentSettings(),files:[source]) == nil {
                    throw NSError(domain:"Could not open the selected fixture in a child",code:1)
                }
                try await until("File draft child missing or duplicated") {
                    self.children.count == 1 && self.children.values.first?.openConsumerReady == true
                }
                guard let child = children.values.first else { throw NSError(domain:"No fixture child",code:1) }
                if reopen {
                    try await until("Recovered file copy not uniquely editable") {
                        try await child.web.callAsyncJavaScript("""
                            const editor=document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]');
                            const matches=[...document.querySelectorAll('.tab .tab-title')].filter(e=>e.textContent.includes('恢复副本'));
                            return editor?.textContent.includes('未保存文件内容') === true && matches.length === 1 &&
                                matches[0].closest('.tab').classList.contains('is-dirty');
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    let denied = try await child.web.callAsyncJavaScript("""
                        const invoke=(channel,args)=>window.__TAURI_INTERNALS__.invoke('ipc',{channel,args});
                        const alias=path.startsWith('/private/var/') ? path.slice(8) :
                            (path.startsWith('/var/') ? '/private'+path : path);
                        for(const id of new Set([path,alias])) {
                            for(const [channel,args] of [['fs:read',[id]],['fs:write',[id,'Unexpected overwrite']]]) {
                                try {await invoke(channel,args); return false;} catch {}
                            }
                        }
                        return true;
                        """,arguments:["path":source.resolvingSymlinksInPath().path],in:nil,contentWorld:.page)
                    guard denied as? Bool == true else { throw NSError(domain:"Restored file was implicitly granted",code:1) }
                    if CommandLine.arguments.contains("--verify-file-draft-save") {
                        @MainActor func target(_ menu:NSMenu) -> NSMenuItem? {
                            for item in menu.items {
                                if item.representedObject as? [String] == ["file.saveAs"] { return item }
                                if let submenu=item.submenu, let found=target(submenu) { return found }
                            }
                            return nil
                        }
                        guard let item=target(child.menus.menu),item.isEnabled,let action=item.action,
                              NSApp.sendAction(action,to:item.target,from:item) else {
                            throw NSError(domain:"Save As unavailable for recovered copy",code:1)
                        }
                        try await until("Recovered file copy did not save to the new destination") {
                            try await child.web.callAsyncJavaScript("""
                                return document.querySelector('.tab.is-active')?.textContent.includes('恢复文件.md') === true;
                                """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                        }
                    }
                    print("MAC_FILE_DRAFT_OK recovered one detached copy")
                    fflush(stdout); NSApp.terminate(nil)
                } else {
                    try await until("Selected Markdown did not reach the child editor") {
                        try await child.web.callAsyncJavaScript("""
                            return document.querySelector('.pane.is-active .ProseMirror[contenteditable=true] h1')?.textContent === '原始文件';
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    let inserted = try await child.web.callAsyncJavaScript("""
                        const editor=document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]');
                        const range=document.createRange();
                        range.selectNodeContents(editor.querySelector('p'));
                        range.collapse(false);
                        editor.focus();
                        const selection=window.getSelection();
                        selection.removeAllRanges(); selection.addRange(range);
                        return document.execCommand('insertText',false,'未保存文件内容');
                        """,arguments:[:],in:nil,contentWorld:.page)
                    guard inserted as? Bool == true else { throw NSError(domain:"File-backed edit failed",code:1) }
                    try await until("Renderer never persisted its dirty file-backed edit") {
                        try await child.web.callAsyncJavaScript("""
                            const drafts=await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'draft:list',args:[]});
                            return drafts.filter(d=>d.content.includes('未保存文件内容')).length === 1;
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    print("MAC_FILE_DRAFT_SEEDED")
                    fflush(stdout) // The external test now checks disk and kills this process.
                }
            } catch { previewFail("File-backed draft evidence: \(error)") }
        }
    }

    @MainActor private func verifyDelayedOpen() {
        Task { @MainActor in
            do {
                @MainActor func until(_ reason:String,_ check:@MainActor () async throws -> Bool) async throws {
                    for _ in 0..<200 {
                        if try await check() { return }
                        try await Task.sleep(nanoseconds:50_000_000)
                    }
                    throw NSError(domain:reason,code:1)
                }
                try await until("The menu catalog did not arrive before the delayed renderer boot") { self.catalogReady }
                guard !openConsumerReady, approvedOpenQueue.count == 1, openDelivery == nil,
                      let url=approvedOpenQueue.first?.url else {
                    throw NSError(domain:"The transport drained before the delayed editor attached its consumer",code:1)
                }
                let refused = try await web.callAsyncJavaScript("""
                    return window.__inkoraNativeEvent('app:open-paths',{files:[path]}) === false;
                    """,arguments:["path":url.path],in:nil,contentWorld:.page)
                guard refused as? Bool == true else {
                    throw NSError(domain:"A generic Tauri listener falsely acknowledged Open Documents",code:1)
                }
                try await until("The delayed editor did not consume the approved document") {
                    try await self.web.callAsyncJavaScript("""
                        const editor=document.querySelector('.pane.is-active .ProseMirror h1');
                        return editor?.textContent === '延时打开' &&
                            [...document.querySelectorAll('.tab .tab-title')].filter(e=>e.textContent==='延时打开.md').length===1;
                        """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                }
                guard diagnosticOpenDeliveries == 1, approvedOpenQueue.isEmpty else {
                    throw NSError(domain:"Expected a single acknowledged delivery",code:1)
                }
                print("MAC_DELAYED_OPEN_OK catalog-before-consumer exactly-once")
                fflush(stdout); NSApp.terminate(nil)
            } catch { previewFail("Delayed open evidence: \(error)") }
        }
    }

    @MainActor private func verifyChildDraft(reopen: Bool) {
        Task { @MainActor in
            do {
                @MainActor func until(_ message: String,_ ready: @MainActor () async throws -> Bool) async throws {
                    for _ in 0..<220 {
                        if try await ready() { return }
                        try await Task.sleep(nanoseconds:50_000_000)
                    }
                    throw NSError(domain:message,code:1)
                }
                @MainActor func items(_ menu: NSMenu) -> [NSMenuItem] {
                    menu.items.flatMap { [$0] + ($0.submenu.map(items) ?? []) }
                }
                @MainActor func press(_ id: String,_ host: PreviewApplication, argument: String? = nil) throws {
                    let expected = argument.map { [id,$0] } ?? [id]
                    guard let item = items(host.menus.menu).first(where: {
                        $0.representedObject as? [String] == expected
                    }),item.isEnabled,let action=item.action,
                          NSApp.sendAction(action,to:item.target,from:item) else {
                        throw NSError(domain:"Could not dispatch "+id,code:1)
                    }
                }
                guard let profile = hostWorkspace?.resolvingSymlinksInPath() else {
                    throw NSError(domain:"Isolated test profile missing",code:1)
                }
                let args = CommandLine.arguments
                let savesRecent = !args.contains("--verify-child-recent-off")
                let saving = args.contains("--verify-child-draft-save")
                @MainActor func shownRecents(_ host: PreviewApplication) -> [String] {
                    items(host.menus.menu).filter {
                        ($0.representedObject as? [String])?.first == "desktop.recent"
                    }.map(\.title)
                }
                @MainActor func checkSharedTheme(_ host: PreviewApplication, at location: String) async throws {
                    @MainActor func themeID() -> String? {
                        items(host.menus.menu).compactMap { item in
                            (item.representedObject as? [String]).flatMap { parts in
                                parts.count == 2 && parts[0] == "theme.set" && parts[1].hasPrefix("custom-") ? parts[1] : nil
                            }
                        }.first
                    }
                    do {
                        try await until("Shared custom theme missing: "+location) { themeID() != nil }
                    } catch {
                        let names = try? await host.web.callAsyncJavaScript("""
                            const list=await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'themes:list',args:[]});
                            return list.map(t=>t.name).join(',');
                            """,arguments:[:],in:nil,contentWorld:.page)
                        let state = names as? String ?? "<theme list request failed>"
                        throw NSError(domain:"Missing native theme in \(location); Core themes: \(state)",code:1)
                    }
                    guard let id = themeID() else { throw NSError(domain:"Theme ID missing",code:1) }
                    try press("theme.openFolder",host)
                    try await until("Open Theme Folder did not route to the app profile") {
                        host.diagnosticOpenedThemeFolder?.path == profile.appendingPathComponent("themes").path
                    }
                    try press("theme.set",host,argument:"mo")
                    try await until("Built-in theme did not clear custom CSS") {
                        try await host.web.callAsyncJavaScript("""
                            return !getComputedStyle(document.documentElement).getPropertyValue('--bdoc-child-theme').trim();
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    try press("theme.set",host,argument:id)
                    try await until("Shared custom CSS not applied") {
                        try await host.web.callAsyncJavaScript("""
                            return getComputedStyle(document.documentElement).getPropertyValue('--bdoc-child-theme').trim() === 'shared';
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                }
                try await until("Root catalog") { self.catalogReady }
                if reopen {
                    try await until("Exactly one child with drafts should reopen") {
                        self.children.count == 1 && self.children.values.first?.catalogReady == true
                    }
                    guard let child = children.values.first else { throw NSError(domain:"No child",code:1) }
                    try await until("Child draft not rendered exactly once") {
                        try await child.web.callAsyncJavaScript("""
                            const drafts = await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'draft:list',args:[]});
                            return drafts.filter(d => d.content.includes('次窗口草稿')).length === 1 &&
                                   document.querySelectorAll('.tab.is-dirty').length === 1 &&
                                   document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]')?.textContent.includes('次窗口草稿') === true;
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    guard !((try await web.callAsyncJavaScript("""
                            return document.querySelector('.pane.is-active .ProseMirror')?.textContent.includes('次窗口草稿') === true;
                            """,arguments:[:],in:nil,contentWorld:.page)) as? Bool ?? true) else {
                        throw NSError(domain:"Draft leaked into root window",code:1)
                    }
                    // Observe the restored preference before any theme or
                    // preference action could repair an incorrectly initialized menu.
                    let before = shownRecents(child)
                    guard savesRecent ? (before.count == 1 && before[0].contains("预置记录.md")) : before.isEmpty else {
                        throw NSError(domain:"Restored Recent menu did not respect saved preference",code:1)
                    }
                    let denied = try await child.web.callAsyncJavaScript("""
                        try {
                            await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'fs:read',args:[path]});
                            return false;
                        } catch { return true; }
                        """,arguments:["path":profile.appendingPathComponent("预置记录.md").path],in:nil,contentWorld:.page)
                    guard denied as? Bool == true else { throw NSError(domain:"Restored window inherited a file grant",code:1) }
                    if saving {
                        try press("file.saveAs",child)
                        try await until("Recovered child Save As did not complete") {
                            try await child.web.callAsyncJavaScript("""
                                return document.querySelector('.tab.is-active')?.textContent.includes('恢复另存.md') === true;
                                """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                        }
                        let after = shownRecents(child)
                        guard savesRecent ? (after.count == 2 && after[0].contains("恢复另存.md")) : after.isEmpty else {
                            throw NSError(domain:"Actual Save As did not respect saved Recent preference",code:1)
                        }
                    }
                    print("MAC_CHILD_RECENT_OK enabled=\(savesRecent) saved=\(saving)")
                    try await checkSharedTheme(child,at:"recovered child")
                    print("MAC_CHILD_THEME_OK restored window")
                    print("MAC_CHILD_DRAFT_OK one child one persisted draft")
                    fflush(stdout); NSApp.terminate(nil)
                } else {
                    try await checkSharedTheme(self,at:"root")
                    try await until("Authorized Recent fixture was not recorded") {
                        shownRecents(self).contains { $0.contains("预置记录.md") }
                    }
                    try press("file.newWindow",self)
                    try await until("Child catalog") { self.children.count == 1 && self.children.values.first?.catalogReady == true }
                    guard let child = children.values.first else { throw NSError(domain:"No child",code:1) }
                    try await checkSharedTheme(child,at:"fresh child")
                    print("MAC_CHILD_THEME_OK root and fresh child")
                    if !savesRecent {
                        let disabled = try await child.web.callAsyncJavaScript("""
                            const s=await window.__TAURI_INTERNALS__.invoke('ipc',{
                                channel:'settings:set',args:[{general:{saveRecent:false}}]
                            });
                            return s.general.saveRecent === false;
                            """,arguments:[:],in:nil,contentWorld:.page)
                        guard disabled as? Bool == true else { throw NSError(domain:"Could not persist Recent=false",code:1) }
                    }
                    try press("file.new",child)
                    try await until("Empty unsaved tab") {
                        try await child.web.callAsyncJavaScript("""
                            const editor = document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]');
                            return !!editor && editor.textContent.trim() === '';
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    let inserted = try await child.web.callAsyncJavaScript("""
                        document.querySelector('.pane.is-active .ProseMirror[contenteditable=true]').focus();
                        return document.execCommand('insertText',false,'次窗口草稿');
                        """,arguments:[:],in:nil,contentWorld:.page)
                    guard inserted as? Bool == true else { throw NSError(domain:"Could not edit draft",code:1) }
                    try press("file.newWindow",self)
                    try await until("Second clean child catalog") {
                        self.children.count == 2 && self.children.values.allSatisfy { $0.catalogReady }
                    }
                    try await until("Renderer never saved draft") {
                        try await child.web.callAsyncJavaScript("""
                            const drafts = await window.__TAURI_INTERNALS__.invoke('ipc',{channel:'draft:list',args:[]});
                            return drafts.filter(d => d.path === null && d.content.includes('次窗口草稿')).length === 1;
                            """,arguments:[:],in:nil,contentWorld:.page) as? Bool == true
                    }
                    print("MAC_CHILD_DRAFT_SEEDED")
                    fflush(stdout)
                    // The Python harness kills only this isolated process after
                    // independently checking the child snapshot on disk.
                }
            } catch { previewFail("Child draft recovery: \(error)") }
        }
    }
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
