# Bdoc

A desktop Markdown editor under development, with a Rust core and native hosts
for macOS (Apple Silicon, WebKit) and Windows (x64, WebView2).

## Build a local preview

The [Web UI snapshot](WebAssets/README.md) is included in the checkout.
On Apple Silicon with Xcode Command Line Tools, Python 3.9+ and Rust installed,
run the following from the repository root. Choose a fresh output path for
each build.

    ./build.sh "$PWD/build/Bdoc.app"
    open "$PWD/build/Bdoc.app"

For Windows, see the [WebView2 build and test instructions](Desktop/Windows/README.md).

## CI and releases

- macOS and Windows CI verify the Web snapshot, build native ZIPs and run
  editor and folder tests against the extracted applications. The
  `verified-packages` artifact contains both ZIPs, LICENSE, NOTICE and SHA256SUMS.txt.
- [Tag releases](.github/workflows/README.md) require both platforms to pass,
  a tag matching `VERSION` and a commit in main's history.
- Windows uses the system's Evergreen WebView2 Runtime. The Rust bindings and
  Microsoft SDK loader retain their respective terms. The loader is not
  committed here; the build resolves dependencies from their original sources.

The project's own source is [MIT licensed](LICENSE). The bundled Web UI
and third-party dependencies retain their respective terms.
