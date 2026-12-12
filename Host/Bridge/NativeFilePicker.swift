import AppKit
import UniformTypeIdentifiers

/// Picker UI only; approved file contents never flow through this class.
final class NativeFilePicker {
    private var presenting = false
    private let types = ["md","markdown","mdx","mdown","mkd","qmd","txt"].compactMap { UTType(filenameExtension: $0) }

    func chooseOpen(_ completion: @escaping ([URL]) -> Void) {
        guard !presenting else { completion([]); return }
        presenting = true
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = true
        panel.resolvesAliases = false
        panel.allowedContentTypes = types
        panel.begin { response in
            self.presenting = false
            completion(response == .OK ? panel.urls : [])
        }
    }

    func chooseFolder(_ completion: @escaping (URL?) -> Void) {
        guard !presenting else { completion(nil); return }
        presenting = true
        let panel = NSOpenPanel()
        panel.canChooseFiles = false
        panel.canChooseDirectories = true
        panel.allowsMultipleSelection = false
        panel.resolvesAliases = false
        panel.begin { response in
            self.presenting = false
            completion(response == .OK ? panel.url : nil)
        }
    }

    func chooseSave(_ completion: @escaping (URL?) -> Void) {
        guard !presenting else { completion(nil); return }
        presenting = true
        let panel = NSSavePanel()
        panel.allowedContentTypes = types
        panel.allowsOtherFileTypes = false
        panel.nameFieldStringValue = "未命名.md"
        panel.begin { response in
            self.presenting = false
            completion(response == .OK ? panel.url : nil)
        }
    }
}
