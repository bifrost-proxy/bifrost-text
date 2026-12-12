import AppKit

// Build the AppKit menu from the same local catalog the window uses. An item
// requires an explicit host capability before it can be enabled.
final class DesktopMenu: NSObject {
    private struct Catalog: Decodable {
        struct Command: Decodable { let id: String; let label: String; let key: String?; let check: Bool }
        struct Theme: Decodable { let id: String; let name: String; let zh: String; let kind: String }
        struct Node: Decodable {
            let command: String?
            let label: String?
            let role: String?
            let dynamic: String?
            let items: [Node]
            private enum CodingKeys: String, CodingKey { case label, role, dynamic, items }
            init(from decoder: Decoder) throws {
                if let id = try? decoder.singleValueContainer().decode(String.self) {
                    (command, label, role, dynamic, items) = (id,nil,nil,nil,[])
                } else {
                    let v = try decoder.container(keyedBy: CodingKeys.self)
                    (command,label,role,dynamic,items) = (nil,try v.decodeIfPresent(String.self,forKey:.label),try v.decodeIfPresent(String.self,forKey:.role),try v.decodeIfPresent(String.self,forKey:.dynamic),try v.decodeIfPresent([Node].self,forKey:.items) ?? [])
                }
            }
        }
        let commands: [Command]; let template: [Node]; let themes: [Theme]; let codeThemes: [Theme]; let zh: [String:String]
    }
    private static let local: Set<String> = [
        "app.preferences","help.about","help.shortcuts","help.quickStart","help.markdownRef",
        "file.new","file.newWindow","file.newFromTemplate","file.open","file.openFolder","file.quickOpen","file.reopenClosed",
        "file.clearRecent","file.rename","file.reveal","file.copyPath","file.import","file.save","file.saveAs","file.saveAll","file.properties","file.history","file.closeTab",
        "edit.undo","edit.redo","edit.copyMarkdown","edit.copyHtml","edit.copyPlain","edit.copyRich","edit.pastePlain","link.copy","edit.selectWord","edit.selectLine","edit.selectScope","edit.selectBlock",
        "file.print","export.image","export.pdf","export.html","export.htmlPlain","export.text","export.slides","export.again",
        "edit.addCaretAbove","edit.addCaretBelow","edit.deleteWord","edit.deleteLine","edit.deleteScope","edit.deleteBlock",
        "edit.moveUp","edit.moveDown","edit.jumpTop","edit.jumpSelection","edit.jumpBottom","edit.find","edit.findNext","edit.findPrev",
        "edit.replace","edit.findInFolder","edit.lineEnding.lf","edit.lineEnding.crlf","edit.pangu","edit.spellcheck",
        "view.sidebar","view.outline","view.fileTree","view.commandPalette","view.source","view.split","view.focus","view.typewriter",
        "view.readonly","view.zen","view.foldCode","view.unfoldCode","view.mindmap","view.presentation","view.wordCount",
        "view.toolbar","view.statusBar","view.outlineRail","view.verticalTabs","view.headingNumbering","view.fullscreen",
        "theme.openFolder","view.alwaysOnTop","view.actualSize","view.zoomIn","view.zoomOut","view.nextTab","view.prevTab"
    ]
    private let dispatch: (String,String?) -> Void
    private var recent: [RecentDocuments.Entry] = []
    private var catalog: Catalog?
    private var installed: [Catalog.Theme] = []
    private var items: [String:[NSMenuItem]] = [:]
    private var state: [String:Any] = [:]
    private let bar = NSMenu(title:"Bdoc")
    private let installGlobally: Bool
    init(installGlobally: Bool, dispatch: @escaping (String,String?)->Void) {
        self.installGlobally=installGlobally
        self.dispatch=dispatch
        super.init()
        rebuild(nil)
    }
    var menu: NSMenu { bar }
    func activate() {
        NSApp.mainMenu=bar
        NSApp.windowsMenu=bar.items.first(where:{$0.identifier?.rawValue=="window"})?.submenu
        NSApp.helpMenu=bar.items.first(where:{$0.identifier?.rawValue=="help"})?.submenu
    }

    @discardableResult func accept(_ value: Any) -> Bool {
        guard JSONSerialization.isValidJSONObject(value),
              let bytes=try? JSONSerialization.data(withJSONObject:value),bytes.count<300_000,
              let parsed=try? JSONDecoder().decode(Catalog.self,from:bytes),
              parsed.commands.count<=500,parsed.template.count<=16,
              Set(parsed.commands.map(\.id)).count==parsed.commands.count,
              parsed.themes.count<=80,parsed.codeThemes.count<=80 else { return false }
        catalog=parsed
        rebuild(parsed)
        return true
    }
    func updateRecent(_ entries:[RecentDocuments.Entry]) {
        guard recent != entries else {return}
        recent=entries
        rebuild(catalog)
    }
    func updateCustomThemes(_ value: Any) {
        guard let rows=value as? [[String:Any]] else { return }
        let next=rows.prefix(32).compactMap { row -> Catalog.Theme? in
            guard let id=row["id"] as? String, id.range(of:"^custom-[a-f0-9]{16}$",options:.regularExpression) != nil,
                  let name=row["name"] as? String, let kind=row["kind"] as? String else { return nil }
            return Catalog.Theme(id:id,name:name,zh:name,kind:kind)
        }
        guard next.map(\.id) != installed.map(\.id) else { return }
        installed=next
        rebuild(catalog)
    }
    func update(_ update: [String:Any]) {
        state=update
        for (key, entries) in items {
            let checked: Bool
            if key.hasPrefix("theme.set:") { checked=(state["theme"] as? String)==String(key.dropFirst(10)) }
            else if key.hasPrefix("codeTheme.set:") { checked=(state["codeTheme"] as? String)==String(key.dropFirst(14)) }
            else { checked=(state["checks"] as? [String:Bool])?[key] ?? false }
            for item in entries { item.state=checked ? .on:.off }
        }
    }

    private func rebuild(_ catalog: Catalog?) {
        let translation=catalog?.zh ?? [:]
        let entries=Dictionary(uniqueKeysWithValues:(catalog?.commands ?? []).map{($0.id,$0)})
        func tr(_ title:String)->String { (translation[title] ?? title).replacingOccurrences(of:"Inkora",with:"Bdoc") }
        bar.removeAllItems()
        items.removeAll()
        func submenu(_ title:String,_ into:NSMenu)->NSMenu {
            let item=NSMenuItem(title:title,action:nil,keyEquivalent:"")
            let menu=NSMenu(title:title); menu.autoenablesItems=false
            item.submenu=menu; into.addItem(item); return menu
        }
        func role(_ title:String,_ action:Selector,_ key:String,_ target:AnyObject?=nil)->NSMenuItem {
            let item=NSMenuItem(title:tr(title),action:action,keyEquivalent:key)
            item.target=target
            return item
        }
        func add(_ nodes:[Catalog.Node],_ menu:NSMenu,depth:Int=0) {
            guard depth<6 else { return }
            for node in nodes.prefix(150) {
                if let id=node.command {
                    if id=="-" { menu.addItem(.separator()) }
                    else if let cmd=entries[id] { menu.addItem(make(id,tr(cmd.label),cmd.key)) }
                } else if let roleName=node.role {
                    let known:[String:(String,String,String)]=[
                        "cut":("Cut","cut:","x"),"copy":("Copy","copy:","c"),"paste":("Paste","paste:","v"),"selectAll":("Select All","selectAll:","a"),
                        "minimize":("Minimize","performMiniaturize:","m"),"zoom":("Zoom","performZoom:",""),"front":("Bring All to Front","arrangeInFront:","")
                    ]
                    if let r=known[roleName] { menu.addItem(role(r.0,NSSelectorFromString(r.1),r.2,roleName=="front" ? NSApp:nil)) }
                } else if let title=node.label {
                    let sub=submenu(tr(title),menu)
                    if node.dynamic=="recent" {
                        if recent.isEmpty {
                            let empty=NSMenuItem(title:tr("No Recent Files"),action:nil,keyEquivalent:"")
                            empty.isEnabled=false; sub.addItem(empty)
                        } else {
                            for entry in recent {
                                sub.addItem(make("desktop.recent",entry.filename+" ("+entry.parent+")",nil,arg:entry.id.uuidString))
                            }
                            sub.addItem(.separator())
                            sub.addItem(make("file.clearRecent",tr("Clear Recent Files"),nil))
                        }
                    } else if node.dynamic=="themes" || node.dynamic=="codeThemes" {
                        let isPage=node.dynamic=="themes"
                        for theme in (isPage ? (catalog?.themes ?? []) + installed : catalog?.codeThemes ?? []) {
                            guard theme.id.range(of:"^[A-Za-z0-9_-]{0,60}$",options:.regularExpression) != nil else { continue }
                            sub.addItem(make(isPage ? "theme.set":"codeTheme.set",theme.zh,nil,arg:theme.id))
                        }
                    } else { add(node.items,sub,depth:depth+1) }
                }
            }
        }
        let app=submenu("Bdoc",bar)
        app.addItem(make("help.about","关于 Bdoc",nil))
        app.addItem(make("app.preferences","偏好设置…","CmdOrCtrl+,"))
        if let update=entries["app.checkUpdates"] { app.addItem(make(update.id,tr(update.label),nil)) }
        app.addItem(.separator())
        app.addItem(role("隐藏 Bdoc",#selector(NSApplication.hide(_:)),"h",NSApp))
        let hideOthers=role("隐藏其他应用",#selector(NSApplication.hideOtherApplications(_:)),"h",NSApp)
        hideOthers.keyEquivalentModifierMask=[.command,.option];app.addItem(hideOthers)
        app.addItem(role("显示全部",#selector(NSApplication.unhideAllApplications(_:)),"",NSApp))
        app.addItem(.separator())
        app.addItem(role("退出 Bdoc",#selector(NSApplication.terminate(_:)),"q",NSApp))
        if let catalog {
            for node in catalog.template {
                if let title=node.label {
                    let sub=submenu(tr(title),bar)
                    add(node.items,sub)
                    if let role=node.role, role=="window" || role=="help" {
                        bar.items.last?.identifier=NSUserInterfaceItemIdentifier(role)
                    }
                }
            }
        } else {
            let file=submenu("文件",bar)
            for (id,label,key) in [("file.open","打开…","CmdOrCtrl+O"),("file.openFolder","打开文件夹…","CmdOrCtrl+Shift+O"),("file.save","保存","CmdOrCtrl+S"),("file.saveAs","另存为…","CmdOrCtrl+Shift+S")] {
                file.addItem(make(id,label,key))
            }
        }
        update(state)
        if NSApp.mainMenu === bar || (installGlobally && NSApp.mainMenu==nil) { activate() }
    }
    private func make(_ id:String,_ title:String,_ key:String?,arg:String?=nil)->NSMenuItem {
        // Do not expose shell/network/update/export operations until the native
        // API actually implements them and the corresponding behavior is tested.
        let enabled = id=="desktop.recent" || Self.local.contains(id) || id=="theme.set" || id=="codeTheme.set"
            || id.hasPrefix("para.") || id.hasPrefix("fmt.") || id.hasPrefix("table.")
        let item=NSMenuItem(title:title,action:enabled ? #selector(run(_:)):nil,keyEquivalent:"")
        item.isEnabled=enabled
        item.target=self
        item.representedObject=arg.map{[id,$0]} ?? [id]
        if enabled, let key, let parsed=Self.shortcut(key) {
            item.keyEquivalent=parsed.0;item.keyEquivalentModifierMask=parsed.1
        }
        items[arg.map{id+":"+$0} ?? id,default:[]].append(item)
        return item
    }
    @objc private func run(_ sender:NSMenuItem) {
        guard sender.isEnabled,let values=sender.representedObject as? [String],let id=values.first else { return }
        dispatch(id,values.count==2 ? values[1]:nil)
    }
    static func shortcut(_ specification:String)->(String,NSEvent.ModifierFlags)?{
        let parts=specification.components(separatedBy:"+")
        guard let tail=parts.last,!tail.isEmpty else {return nil}
        var flags:NSEvent.ModifierFlags=[]
        for prefix in parts.dropLast() {
            switch prefix {
            case "CmdOrCtrl","Cmd","Meta":flags.insert(.command)
            case "Alt","Option":flags.insert(.option)
            case "Ctrl","Control":flags.insert(.control)
            case "Shift":flags.insert(.shift)
            default:return nil
            }
        }
        let special:[String:Int]=["Tab":9,"Up":NSUpArrowFunctionKey,"Down":NSDownArrowFunctionKey,"Left":NSLeftArrowFunctionKey,"Right":NSRightArrowFunctionKey]
        if let n=special[tail],let c=UnicodeScalar(n){return(String(c),flags)}
        if tail.hasPrefix("F"),let n=Int(tail.dropFirst()),(1...20).contains(n),let c=UnicodeScalar(NSF1FunctionKey+n-1){return(String(c),flags)}
        guard tail.count==1 else{return nil}
        return(tail.lowercased(),flags)
    }
}
