#!/bin/zsh
set -eu
d="$(cd "$(dirname "$0")" && pwd)"
cd "$d"
umask 077
app="${1:-$d/build/bifrost-text.app}"
if [[ -e "$app" ]]; then echo "Build destination already exists: $app" >&2; exit 2; fi
res="$app/Contents/Resources"
mkdir -p "$app/Contents/MacOS" "$res/Web"
cp Desktop/Branding/Bdoc.icns "$res/Bdoc.icns"
python3 Packaging/stage-web.py "$res/Web"
version="$(cat VERSION)"
if [[ "$version" != <->.<->.<-> ]]; then echo "Invalid VERSION" >&2; exit 2; fi
cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>com.bifrost-proxy.bifrost-text.preview</string>
<key>CFBundleExecutable</key><string>InkoraPreview</string>
<key>CFBundleName</key><string>Bdoc</string>
<key>CFBundleDisplayName</key><string>Bdoc</string>
<key>CFBundleIconFile</key><string>Bdoc.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>2</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>NSHighResolutionCapable</key><true/>
<key>CFBundleDocumentTypes</key><array><dict>
<key>CFBundleTypeName</key><string>Markdown document</string>
<key>CFBundleTypeRole</key><string>Editor</string>
<key>LSHandlerRank</key><string>Alternate</string>
<key>CFBundleTypeExtensions</key><array><string>md</string><string>markdown</string><string>mdx</string><string>txt</string></array>
</dict></array>
</dict></plist>
PLIST
cargo build --release --locked --manifest-path Core/Cargo.toml
swiftc -O -framework AppKit -framework WebKit -framework Security -framework SystemConfiguration \
  -import-objc-header Host/Bridge/InkoraCore.h \
  Host/main.swift Host/App/*.swift Host/Web/*.swift Host/Bridge/*.swift Host/Diagnostics/*.swift \
  Core/target/release/libinkora_preview_core.a -o "$app/Contents/MacOS/InkoraPreview"
codesign -s - --force "$app"
codesign --verify --strict "$app"
echo "$app"
