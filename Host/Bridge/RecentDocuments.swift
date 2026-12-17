import Foundation

/// App-local Recent items. The WebView cannot submit a path to this store.
final class RecentDocuments {
    struct Entry: Codable, Equatable {
        let id: UUID
        let filename: String
        let parent: String
        let bookmark: Data
        // Used only for equality on a trusted native rename; never as a grant.
        let lastPath: String?
    }
    private(set) var entries: [Entry] = []
    private let storage: URL
    private let maximum = 24

    init(workspace: URL) {
        storage=workspace.appendingPathComponent("recent-v1.plist")
        guard let r=try? storage.resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey,.fileSizeKey]),
              r.isRegularFile==true,r.isSymbolicLink != true,(r.fileSize ?? Int.max) <= 512_000,
              let data = try? Data(contentsOf:storage),
              let decoded=try? PropertyListDecoder().decode([Entry].self,from:data) else { return }
        entries=Array(decoded.prefix(maximum))
    }

    func resolve(_ id:UUID) -> URL? {
        guard let entry=entries.first(where:{$0.id==id}) else { return nil }
        return resolve(entry)
    }

    private func resolve(_ entry:Entry) -> URL? {
        var stale=false
        guard let url=try? URL(resolvingBookmarkData:entry.bookmark,options:[.withoutUI,.withoutMounting],relativeTo:nil,bookmarkDataIsStale:&stale),
              !stale,url.isFileURL,
              let r=try? url.resourceValues(forKeys:[.isRegularFileKey,.isSymbolicLinkKey]),
              r.isRegularFile == true,r.isSymbolicLink != true else { return nil }
        return url
    }

    private func identityPath(_ url:URL) -> String {
        // Resolve only the parent: a successful rename already removed the
        // old leaf. Finder, Rust and file URLs can spell the parent differently.
        url.deletingLastPathComponent().resolvingSymlinksInPath()
            .appendingPathComponent(url.lastPathComponent, isDirectory:false).standardizedFileURL.path
    }

    func record(_ url:URL, replacing old:URL?=nil) {
        let current=url.standardizedFileURL
        guard let data=try? current.bookmarkData(options:[.minimalBookmark]),data.count<=20_000 else {return}
        let path=identityPath(current)
        let oldPath=old.map(identityPath)
        entries.removeAll { entry in
            if let previous=entry.lastPath, previous==path || previous==oldPath {return true}
            guard let previous=resolve(entry).map(identityPath) else {return false}
            return previous==path || previous==oldPath
        }
        let parent=current.deletingLastPathComponent().pathComponents
            .filter{$0 != "/"}.suffix(2).joined(separator:"/")
        entries.insert(Entry(id:UUID(),filename:current.lastPathComponent,parent:parent,bookmark:data,lastPath:path),at:0)
        entries=Array(entries.prefix(maximum))
        persist()
    }

    func remove(_ id:UUID) { entries.removeAll{$0.id==id}; persist() }
    func clear() { entries.removeAll(); persist() }
    private func persist() {
        guard let data=try? PropertyListEncoder().encode(entries),data.count<=512_000 else {return}
        do {
            try data.write(to:storage,options:.atomic)
            try FileManager.default.setAttributes([.posixPermissions:0o600],ofItemAtPath:storage.path)
        } catch { NSLog("Unable to persist app-local recent documents") }
    }
}
