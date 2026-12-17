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
        if snapshotOnly, let profile,
           args.contains("--verify-child-draft-seed") || args.contains("--verify-child-draft-restore") {
            bridge.diagnosticThemeFolderOpener = { [weak self] url in
                self?.diagnosticOpenedThemeFolder = url
                return true
            }
            if coordinator == nil, args.contains("--verify-child-draft-seed") {
                approvedOpenQueue = [profile.appendingPathComponent("预置记录.md")]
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
              CommandLine.arguments.contains("--verify-child-draft-restore") else { return nil }
        let child=PreviewApplication(root,nil,snapshotOnly,hideWindow:hideWindow)
        child.coordinator=self
        child.windowID=id
        child.initialSettings=inherit
        child.approvedOpenQueue=files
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
        let args = CommandLine.arguments
        let checkingRecovery = snapshotOnly && args.contains("--verify-child-draft-restore")
        if !snapshotOnly || checkingRecovery { restoreChildWindows() }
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
