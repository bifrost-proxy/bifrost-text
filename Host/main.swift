import AppKit

let app=NSApplication.shared
let bundle=Bundle.main.resourceURL!
let args=CommandLine.arguments
let snapshot=args.firstIndex(of:"--snapshot").flatMap { $0+1 < args.count ? args[$0+1] : nil }
let headless=args.contains("--snapshot-only")
let openRoutingTest = headless && args.contains("--verify-open-routing")
app.setActivationPolicy(headless && !openRoutingTest ? .accessory : .regular)
// Exercise the interactive navigation path without displaying a window or
// allowing the smoke test to fall back to the user's workspace.
let startupTest = headless && args.contains("--verify-normal-startup")
if startupTest || openRoutingTest {
    guard let i = args.firstIndex(of: "--workspace"), i + 1 < args.count,
          !args[i + 1].isEmpty, snapshot == nil else {
        previewFail("Startup test requires an isolated workspace and no snapshot path")
    }
}
let preview=PreviewApplication(bundle,snapshot,headless && !startupTest,hideWindow:startupTest)
if startupTest { StartupEvidence.verify(preview) }
app.delegate=preview
if openRoutingTest, args.contains("--verify-cold-delegate"),
   let index = args.firstIndex(of:"--workspace") {
    let workspace = URL(fileURLWithPath:args[index+1],isDirectory:true)
    preview.application(app,open:[workspace.appendingPathComponent("cold.md")])
}
app.run()
