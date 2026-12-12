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
python3 Tests/editor-roundtrip.py "$unpacked"
python3 Tests/folder-roundtrip.py "$unpacked"

python3 Tests/menu-roundtrip.py "$unpacked"

python3 Tests/recent-roundtrip.py "$unpacked"
python3 Tests/multi-window.py "$unpacked"
