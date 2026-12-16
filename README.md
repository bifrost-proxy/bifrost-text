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

- macOS and Windows CI verify the Web snapshot and run the locked Rust tests,
  JS bridge checks, release guard tests and native host builds. The default
  Windows compile check links synthetic assets and uploads no app.
- Package and UI smoke tests require a complete release notice and review. Both
  checks must pass before a matching version tag can publish a Release.
- Windows uses the system's Evergreen WebView2 Runtime. The Rust bindings and
  Microsoft SDK loader retain their respective terms. The loader is not
  committed here; the build resolves dependencies from their original sources.

The project's own source is [MIT licensed](LICENSE). The bundled Web UI
and third-party dependencies retain their respective terms.
