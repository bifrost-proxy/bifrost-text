# Windows offline preview

This is a **private diagnostic host**, not a Windows release. It requires
reviewed web assets in CI. The preview edits synthetic documents and
Markdown/text files explicitly granted by the native Open / Save As dialogs.
Folder browsing and search stay read-only. The native Recent submenu only
lists files from this session, not paths supplied by the renderer.

The Win32 menu is built from the local editor catalog. Unsupported commands
remain disabled. Renderer shortcuts are displayed as hints; they are not
registered again as system hotkeys. When the menu is active, the standard
Windows caption sits above the WebView to keep native hit targets accessible.

The export menu supports styled and unstyled HTML, self-contained slides,
UTF-8 plain text, and Export Again in the same window. It asks for a separate
save location, rejects changed destinations, and can show the result in
Explorer. The application does not auto-launch exported HTML. PDF and
Print are not implemented by this Windows host.

## Verify

From the project root, run one of these commands:

    python3 Desktop/Windows/verify.py
    python3 Desktop/Windows/verify.py --windows-check
    python Desktop/Windows/verify.py --native

All modes need Python 3.9+, recent Node.js (22 or later recommended), and
stable Rust (tested with 1.98). They stage a fresh web tree, run JS tests,
and connect the JS adapter to the real Rust dispatcher over stdio. The
portable tests do **not** start WebView2. The second command additionally
requires the x86_64-pc-windows-msvc Rust target and checks the Windows code;
it does not link or run an executable.

Use the third command on an interactive x64 Windows machine with a current
Evergreen WebView2 Runtime, Visual Studio C++ Build Tools, Windows SDK, and
the x86_64-pc-windows-msvc Rust toolchain. It builds a temporary ZIP, extracts
it into a path containing spaces and Chinese characters, and runs the extracted
executable three times with isolated diagnostic data. The first run edits a
real rich-text editor paragraph and issues the save command. The second
process verifies the rendered structure and saved Markdown, both against
Fixtures/editor-roundtrip.expected.json. A third run exercises the recovered
folder tree, search UI, and opening the intended one of two same-name nested
Markdown files. It uses generated LF and CRLF bytes and verifies read-only
behavior plus exact preservation on disk. The diagnostic uses a synthetic
folder provider in place of a real picker; manually verify picking a local
folder, navigating to a different folder, and canceling the selection.
The smoke commands for Save, Open Folder and Find in Folder traverse the
installed menu via WM_COMMAND. Real pointer/keyboard navigation, clipboard
roles, close/cancel, DPI changes, and the system file dialogs still need a
manual Windows pass.
A failed report, premature close,
or timeout fails the test. The command records package SHA-256, architecture,
and GITHUB_SHA when available. No release ZIP is retained. The compiled private
binary under target/x86_64-pc-windows-msvc/release contains staged assets;
do not publish the binary, target tree, or local Web inputs.

In CI set BIFROST_TEXT_CI_ASSETS=1. An absent license, notice, or reviewed
web tree must fail staging; the local recovery directory is not a CI input.
The CI-mode diagnostic ZIP contains bifrost-text.exe, LICENSE, and NOTICE
at archive root.

## Boundaries

- WebView2 loads a bundled, exact-path resource map via Wry. The renderer has
  no general-purpose file protocol. Only the first exact entry navigation
  and IPC from that document are accepted. The CSP denies fetch, frames,
  form submissions and remote resources. Permission requests, downloads,
  popups and dropped files are denied. This is not a network audit of the
  WebView2 runtime itself.
- Manual launch uses LOCALAPPDATA/BifrostText/offline-preview. Diagnostics
  use a random temporary workspace and never opt into a user's live profile.
  Save before closing: native unsaved-changes handling is not implemented.
- Folder authorization exists only in memory and only as a directory
  handle, returned from a native picker or the isolated smoke path. The
  renderer may request the native picker but cannot pass a filesystem path.
  The Windows backend supports ordinary folders on local fixed drives,
  subject to read/list access and Windows handle support. UNC, mapped drives,
  substituted roots, reparse points, cloud placeholders, and hard-linked files
  are not permitted. Search and editing of synthetic previews remain separate.
- Do not wire this preview to a release workflow. The real Windows picker,
  packaged WebView2 runtime, canceled and stale in-flight search behavior,
  and editing/saving/reopening files from a selected folder are not certified.
  At minimum, a future release gate must verify search, open the intended hit,
  edit, save, quit, restart, and verify both exact original LF/CRLF byte
  conventions in the resulting files. Record candidate SHA, runner
  architecture and tested ZIP digest.
