#!/usr/bin/env bash
# Verify native source compilation with synthetic assets, never a release ZIP.
set -euo pipefail
cd "$(dirname "$0")/../.."
web="$(mktemp -d)"
trap 'rm -rf "$web"' EXIT
mkdir -p "$web/bridge/Adapter" "$web/assets"
printf '%s\n' '<!doctype html><title>Synthetic build fixture only</title><script type="module" src="./bridge/startup.mjs"></script><link rel="stylesheet" href="./assets/fixture.css">' > "$web/index.html"
printf '%s\n' '// Synthetic build fixture only.' > "$web/bridge/startup.mjs"
printf '%s\n' '/* Synthetic build fixture only. */' > "$web/assets/fixture.css"
cp Bridge/Adapter/*.mjs "$web/bridge/Adapter/"
BIFROST_TEXT_WINDOWS_WEB="$(cygpath -w "$web")"
export BIFROST_TEXT_WINDOWS_WEB
cargo test --locked --manifest-path Desktop/Windows/Cargo.toml --target x86_64-pc-windows-msvc
cargo build --release --locked --manifest-path Desktop/Windows/Cargo.toml --target x86_64-pc-windows-msvc
expected="Bdoc $(tr -d '\r\n' < VERSION)"
actual="$(Desktop/Windows/target/x86_64-pc-windows-msvc/release/bifrost-text.exe --version | tr -d '\r')"
test "$actual" = "$expected"
echo "Verified native executable version: $actual"
python Packaging/ci/windows-icon.py Desktop/Windows/target/x86_64-pc-windows-msvc/release/bifrost-text.exe
node --test Desktop/Windows/tests/transport.test.mjs
