# bifrost-text

A desktop Markdown editor under development, with a Rust core and native hosts
for macOS (Apple Silicon, WebKit) and Windows (x64, WebView2).

**This first public commit is a source and CI baseline, not an installable
release.** It contains the Rust core, native hosts, bridge code, and synthetic
test fixtures. It does not include the original Web UI assets, which still
need source and license review. A CI pass here does not establish editor UI
parity, native picker behavior, or package runtime verification.

- macOS and Windows CI run the locked Rust tests, JS bridge checks, release
  guard tests, and native host builds. Windows links against synthetic assets
  solely to check the build; no synthetic app is uploaded.
- Package and UI smoke tests require reviewed Web assets and notices. Those
  checks must both pass before a matching version tag can publish a Release.
  A tag without reviewed assets fails rather than publishing a partial release.
- Windows uses the system's Evergreen WebView2 Runtime. The Rust bindings and
  Microsoft SDK loader retain their respective terms. The loader is not
  committed here; the build resolves dependencies from their original sources.

The project's own source is [MIT licensed](LICENSE). Dependencies are
distributed under their own licenses.
