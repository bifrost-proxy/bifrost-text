import AppKit
import ApplicationServices
import Foundation

// This probe does not ask for permissions or change TCC settings. Send events
// only to the exact instance launched from the verified synthetic test package.
let trusted = AXIsProcessTrusted()
let canPost = CGPreflightPostEventAccess()
if CommandLine.arguments.contains("--preflight") || !trusted || !canPost {
    print("MAC_QUIT_PERMISSION_PROBE AXIsProcessTrusted=\(trusted) CGPreflightPostEventAccess=\(canPost)")
    exit(trusted && canPost ? 0 : 77)
}

struct ProbeError: Error, CustomStringConvertible {
    let description: String
    init(_ value: String) { description = value }
}
func until<T>(_ description: String,_ condition: () throws -> T?) throws -> T {
    let deadline = Date().addingTimeInterval(12)
    while Date() < deadline {
        if let result = try condition() { return result }
        Thread.sleep(forTimeInterval:0.08)
    }
    throw ProbeError(description)
}
func attr<T>(_ item: AXUIElement,_ name: String) -> T? {
    var result: CFTypeRef?
    return AXUIElementCopyAttributeValue(item,name as CFString,&result) == .success ? result as? T : nil
}
func children(_ item: AXUIElement,_ name: String) -> [AXUIElement] {
    attr(item,name) ?? []
}
func title(_ el:AXUIElement) -> String { attr(el,kAXTitleAttribute) ?? "" }

let appURL = URL(fileURLWithPath:CommandLine.arguments[1],isDirectory:true).resolvingSymlinksInPath()
guard let id = Bundle(url:appURL)?.bundleIdentifier else { throw ProbeError("Missing bundle identifier") }

func openDocument(_ url:URL, profile:URL? = nil) throws {
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath:"/usr/bin/open")
    var args = ["-a",appURL.path,url.path]
    if let profile { args += ["--args","--workspace",profile.path] }
    proc.arguments = args
    try proc.run()
    proc.waitUntilExit()
    if proc.terminationStatus != 0 { throw ProbeError("LaunchServices open failed: \(proc.terminationStatus)") }
}

final class Editor {
    let app:NSRunningApplication
    let ax:AXUIElement
    init(_ instance:NSRunningApplication) {
        app = instance
        ax = AXUIElementCreateApplication(instance.processIdentifier)
    }
    func windows() -> [AXUIElement] { children(ax,kAXWindowsAttribute) }

    func post(_ key:CGKeyCode,_ flags:CGEventFlags = [.maskCommand]) throws {
        guard !app.isTerminated, app.bundleURL?.resolvingSymlinksInPath().path == appURL.path,
              let down = CGEvent(keyboardEventSource:nil,virtualKey:key,keyDown:true),
              let up = CGEvent(keyboardEventSource:nil,virtualKey:key,keyDown:false) else {
            throw ProbeError("Not the isolated Bdoc process")
        }
        down.flags = flags
        up.flags = flags
        down.postToPid(app.processIdentifier)
        up.postToPid(app.processIdentifier)
    }

    func edit(_ expectedName:String,_ marker:String) throws {
        _ = try until("Document did not open in a visible window: \(expectedName)") {
            self.windows().first { title($0).contains(expectedName) }
        }
        let pb = NSPasteboard.general // Only contains synthetic text on this hosted VM.
        pb.clearContents()
        guard pb.setString(" " + marker,forType:.string) else { throw ProbeError("Could not prepare fixture text") }
        try post(125)  // Command-Down in the active document.
        try post(9)    // Command-V.
        _ = try until("Synthetic text did not dirty the active document: \(expectedName)") {
            self.windows().first {
                title($0).contains(expectedName) && title($0).contains("•")
            }
        }
        pb.clearContents()
    }

    func pressSheet(_ button: Choice, of filename: String) throws {
        let buttonElement:AXUIElement = try until("Missing real \(button) quit sheet for \(filename)") {
            for win in self.windows() where title(win).contains(filename) {
                let sheets = children(win,"AXSheets")
                for sheet in sheets {
                    let candidates = children(sheet,kAXChildrenAttribute)
                    if let item = candidates.first(where:{
                        let role: String? = attr($0,kAXRoleAttribute)
                        return role == kAXButtonRole && button.matches(title($0))
                    }) { return item }
                }
            }
            return nil
        }
        guard AXUIElementPerformAction(buttonElement,kAXPressAction as CFString) == .success else {
            throw ProbeError("Could not press native \(button) button")
        }
    }
}

enum Choice: String, CaseIterable {
    case save, discard, cancel
    func matches(_ raw: String) -> Bool {
        let title = raw.replacingOccurrences(of:"’",with:"'").lowercased()
        switch self {
        case .save: return ["保存","存储","儲存","save"].contains(title)
        case .discard: return ["不保存","不存储","不儲存","放弃","discard","don't save"].contains(title)
        case .cancel: return ["取消","cancel"].contains(title)
        }
    }
}

func withFixture(_ label:String, _ operation:(Editor,URL,URL) throws -> Void) throws {
    guard NSRunningApplication.runningApplications(withBundleIdentifier:id).isEmpty else {
        throw ProbeError("Another Bdoc instance is running")
    }
    let path = FileManager.default.temporaryDirectory
        .appendingPathComponent("bdoc-quit-\(label)-\(UUID())",isDirectory:true)
    let profile = path.appendingPathComponent("profile",isDirectory:true)
    try FileManager.default.createDirectory(at:profile,withIntermediateDirectories:true)
    let source = path.appendingPathComponent("primary.md")
    let other = path.appendingPathComponent("child.md")
    try "# Synthetic primary\n".write(to:source,atomically:true,encoding:.utf8)
    try "# Synthetic child\n".write(to:other,atomically:true,encoding:.utf8)
    defer { try? FileManager.default.removeItem(at:path) }
    try openDocument(source, profile:profile)
    let process = try until("Verified Bdoc did not launch") {
        NSRunningApplication.runningApplications(withBundleIdentifier:id).first {
            $0.bundleURL?.resolvingSymlinksInPath().path == appURL.path
        }
    }
    defer { if !process.isTerminated { _ = process.forceTerminate() } }
    try operation(Editor(process),source,other)
}

for choice in Choice.allCases {
    try withFixture(choice.rawValue) { editor, source, _ in
        let before = try Data(contentsOf:source)
        try editor.edit(source.lastPathComponent,"quit-primary-marker")
        try editor.post(12) // Synthetic Command-Q in the production app.
        try editor.pressSheet(choice,of:source.lastPathComponent)
        if choice == .cancel {
            _ = try until("Cancel must retain the dirty editor") {
                editor.windows().first {
                    title($0).contains(source.lastPathComponent) && title($0).contains("•") &&
                    children($0,"AXSheets").isEmpty
                }
            }
            guard try Data(contentsOf:source) == before else { throw ProbeError("Cancel changed the disk file") }
            try editor.post(12)
            try editor.pressSheet(.discard,of:source.lastPathComponent)
        }
        _ = try until("Expected application exit after \(choice)") { editor.app.isTerminated ? true : nil }
        if choice == .save {
            guard try String(contentsOf:source,encoding:.utf8).contains("quit-primary-marker") else { throw ProbeError("Save did not persist text") }
        } else {
            guard try Data(contentsOf:source) == before else { throw ProbeError("Discard or Cancel changed the disk file") }
        }
        print("MAC_PRODUCTION_QUIT_OK choice=\(choice)")
    }
}

try withFixture("child-cancel") { editor, source, child in
    let childBefore = try Data(contentsOf:child)
    try editor.edit(source.lastPathComponent,"quit-primary-marker")
    try editor.post(45,[.maskCommand,.maskShift]) // Command-Shift-N.
    _ = try until("New Window did not open a second editor") { editor.windows().count == 2 ? true : nil }
    try openDocument(child)
    try editor.edit(child.lastPathComponent,"quit-child-marker")
    try editor.post(12)
    try editor.pressSheet(.save,of:source.lastPathComponent)
    try editor.pressSheet(.cancel,of:child.lastPathComponent)
    _ = try until("Child Cancel must retain both windows and its dirty state") {
        let windows = editor.windows()
        return windows.count == 2 && windows.contains(where:{
            title($0).contains(child.lastPathComponent) && title($0).contains("•") &&
            children($0,"AXSheets").isEmpty
        }) ? true : nil
    }
    guard try String(contentsOf:source,encoding:.utf8).contains("quit-primary-marker"),
          try Data(contentsOf:child) == childBefore else { throw ProbeError("Save primary/Cancel child had unexpected file effects") }
    try editor.post(12)
    try editor.pressSheet(.discard,of:child.lastPathComponent)
    _ = try until("Could not close the isolated test application") { editor.app.isTerminated ? true : nil }
    print("MAC_PRODUCTION_QUIT_OK primary-save then child-cancel")
}
