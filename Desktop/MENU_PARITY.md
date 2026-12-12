# Desktop menu parity

Scope: the Inkora 0.3.2 renderer's local menu contract, not a screenshot-based guess. The original application was not run. Bdoc uses our own native adapter and no retrieved Web assets are added to the source branch.

## macOS

- The renderer advertises its catalog with `menu:data`; AppKit renders the same top-level groups and submenus plus the native Bdoc application menu. Native shortcuts dispatch through the same editor command channel as the window controls. `menu:update` synchronizes checked items after either entry point changes editor state.
- Preferences, source/split, focus, typewriter, read-only, toolbar, status bar, outline rail, vertical tabs, heading numbering, spell-check, zoom, always-on-top, offline help and the theme groups are connected. Fullscreen and zen connect to the native window bridge, but actual entering/exiting macOS Spaces still requires a visible-window test.
- A clean profile defaults to following the system. All 14 page themes and 15 code palettes plus “follow theme” are available. A user can put CSS in the app-owned theme folder. A filename ending in `-dark.css`, or a leading `/* bdoc-theme: dark */`, marks a dark palette; otherwise it is treated as light. Refresh via Preferences → Appearance → Reload. Reads are handle-relative, bounded to 64 KiB per stylesheet and 32 themes; links and junctions are not read. The offline WebView policy is unchanged. The test does not open Finder or modify system preferences.
- Native menu item count or a present label does not mean the operation is supported. New Window uses a separate WebKit host and document workspace; the menu follows the key window. Open Recent is stored app-locally and grants the selected file again through native code. Rename is same-folder only and cannot overwrite. Text import accepts granted UTF-8 Markdown/text. Clipboard text and HTML use AppKit; the smoke test uses an isolated pasteboard. Displayed but disabled items still include re-encoding, unsupported import formats, print/export until separately verified, image copying/upload/download, external links and feedback, DevTools and desktop update actions. Some editor actions depend on caret position; they need additional document fixtures before being marked fully verified. Current behavior shown in the window's embedded menus has not been certified item-for-item.
- The real-package gate runs `Tests/menu-roundtrip.py` against the extracted, ad-hoc signed Mac package. It dispatches actual NSMenu actions without displaying a new window on the user's desktop and asserts real WebKit/AppKit effects. It is not a physical-keypress or visible-desktop lifecycle test. The additional Recent test checks two same-named Unicode paths, a real restart, menu rename, and Clear; the multi-window test checks actual native dispatch and isolated UI zoom. It does not simulate an app quit with unsaved drafts in both windows.

## Windows

- The WebView2 host now handles trusted local window messages for window title, zoom, native fullscreen, and always-on-top. The shared Rust theme directory scanner is available on Windows; native Explorer opening and a native Windows menu bar are not implemented in this change.
- Cross-compilation is not Windows UI evidence. WebView2 runtime and actual Windows package tests still need a Windows machine with a reviewed asset bundle. Existing CI has an independent asset review gate; do not enable public artifacts as a workaround.

## Safety and release

- The preview still blocks arbitrary external paths, outbound WebView requests, external command execution, image upload and installation/update. No system policy, proxy, certificate, trust or user files are touched by the menu test.
- The menu parity change does not approve distributing the recovered original assets or releasing a build.
