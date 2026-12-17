#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
out="$(mkdir -p "$1" && cd "$1" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
app="$work/bifrost-text.app"
INKORA_READABLE_WEB=1 ./build.sh "$app"
zip="$out/bifrost-text-macos-arm64.zip"
test ! -e "$zip"
ditto -c -k --norsrc --noextattr --noacl --keepParent "$app" "$zip"
ditto -x -k "$zip" "$work/unpacked"
unpacked="$work/unpacked/bifrost-text.app"
codesign --verify --strict "$unpacked"
lipo "$unpacked/Contents/MacOS/InkoraPreview" -verify_arch arm64
test "$(/usr/libexec/PlistBuddy -c 'Print CFBundleIconFile' "$unpacked/Contents/Info.plist")" = "Bdoc.icns"
cmp Desktop/Branding/Bdoc.icns "$unpacked/Contents/Resources/Bdoc.icns"
python3 Tests/editor-roundtrip.py "$unpacked"
python3 Tests/restored-startup.py "$unpacked"
python3 Tests/folder-roundtrip.py "$unpacked"

python3 Tests/menu-roundtrip.py "$unpacked"

python3 Tests/recent-roundtrip.py "$unpacked"
python3 Tests/multi-window.py "$unpacked"
python3 Tests/import-roundtrip.py "$unpacked"
python3 Tests/child-draft-recovery.py "$unpacked"
python3 Tests/file-draft-recovery.py "$unpacked"
python3 Tests/open-routing.py "$unpacked"
