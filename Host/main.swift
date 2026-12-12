import AppKit

let app=NSApplication.shared
let bundle=Bundle.main.resourceURL!
let args=CommandLine.arguments
let snapshot=args.firstIndex(of:"--snapshot").flatMap { $0+1 < args.count ? args[$0+1] : nil }
let headless=args.contains("--snapshot-only")
app.setActivationPolicy(headless ? .accessory : .regular)
let preview=PreviewApplication(bundle,snapshot,headless)
app.delegate=preview
app.run()
