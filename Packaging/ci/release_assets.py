"""Verify both native ZIPs and write their SHA-256 manifest to stdout."""
import argparse
import hashlib
from pathlib import Path
import plistlib
import re
import stat
import struct
import unicodedata
import zipfile

ASSETS = ("bifrost-text-macos-arm64.zip", "bifrost-text-windows-x64.zip")
MAC_CONTENTS = "bifrost-text.app/Contents/"
MAC_EXE = MAC_CONTENTS + "MacOS/InkoraPreview"
WIN_EXE = "bifrost-text.exe"
MAC_BUNDLE_ID = "com.bifrost-proxy.bifrost-text.preview"


def check_members(archive):
    seen = set()
    for entry in archive.infolist():
        # ZipInfo may normalize a noncanonical archive member on Windows.
        # Validate the original spelling before applying path checks.
        if entry.orig_filename != entry.filename:
            raise ValueError(f"Invalid ZIP member spelling: {entry.orig_filename!r}")
        name = entry.filename.rstrip("/")
        parts = name.split("/")
        if (not name or "\\" in name or ":" in name or
                any(p in ("", "..", ".", "__MACOSX", ".DS_Store") or p.startswith("._")
                    for p in parts) or stat.S_ISLNK(entry.external_attr >> 16)):
            raise ValueError(f"Invalid ZIP member or metadata sidecar: {entry.filename!r}")
        key = unicodedata.normalize("NFC", name).casefold()
        if key in seen:
            raise ValueError(f"Duplicate ZIP entry: {entry.filename!r}")
        seen.add(key)


def check_mac(archive, version):
    plist = MAC_CONTENTS + "Info.plist"
    if MAC_EXE not in archive.namelist() or plist not in archive.namelist():
        raise ValueError("Missing macOS executable or Info.plist")
    with archive.open(MAC_EXE) as app:
        header = app.read(32)
    # The current macOS build is a thin, 64-bit arm64 MH_EXECUTE.
    if len(header) != 32 or struct.unpack_from("<II4xI", header) != (0xFEEDFACF, 0x0100000C, 2):
        raise ValueError("Expected an arm64 Mach-O executable")
    info = plistlib.loads(archive.read(plist))
    if (info.get("CFBundleExecutable") != MAC_EXE.split("/")[-1] or
            info.get("CFBundlePackageType") != "APPL" or
            info.get("CFBundleIdentifier") != MAC_BUNDLE_ID or
            info.get("CFBundleDisplayName") != "Bdoc" or
            info.get("CFBundleShortVersionString") != version):
        raise ValueError("macOS bundle metadata does not match executable and VERSION")


def check_windows(archive, version):
    if "VERSION" not in archive.namelist() or archive.read("VERSION") != (version + "\n").encode("ascii"):
        raise ValueError("Windows package VERSION does not match tag")
    if WIN_EXE not in archive.namelist():
        raise ValueError("Missing Windows executable")
    with archive.open(WIN_EXE) as app:
        dos = app.read(64)
        if len(dos) != 64 or dos[:2] != b"MZ":
            raise ValueError("Unexpected executable format for Windows")
        offset = struct.unpack_from("<I", dos, 60)[0]
        if not 64 <= offset <= min(1 << 20, archive.getinfo(WIN_EXE).file_size - 26):
            raise ValueError("Invalid Windows PE header offset")
        app.seek(offset)
        header = app.read(26)
    # PE signature, AMD64 machine, executable (not DLL), PE32+ optional header.
    signature, machine, flags, magic = struct.unpack("<4sH16xHH", header)
    if (signature != b"PE\0\0" or machine != 0x8664 or
            flags & 0x2002 != 0x0002 or magic != 0x20B):
        raise ValueError("Expected a Windows x64 PE32+ executable")


def manifest(root, tag, version_file):
    version = version_file.read_text(encoding="ascii").strip()
    if not re.fullmatch(r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)", version):
        raise ValueError("VERSION must be canonical MAJOR.MINOR.PATCH")
    if tag != f"v{version}":
        raise ValueError("Tag does not match VERSION")
    if {p.name for p in root.iterdir()} != set(ASSETS) or not all(
        (root / name).is_file() and not (root / name).is_symlink() for name in ASSETS
    ):
        raise ValueError("Release must consist of the two native ZIP files only")
    texts = {}
    for path in (version_file.parent / "LICENSE", version_file.parent / "WebAssets/NOTICE"):
        if path.is_symlink() or not path.is_file() or not path.read_bytes().strip():
            raise ValueError(f"Missing release text: {path.name}")
        texts[path.name] = path.read_bytes()
    result = []
    for name in ASSETS:
        path = root / name
        with zipfile.ZipFile(path) as archive:
            check_members(archive)
            if name == ASSETS[0]:
                check_mac(archive, version)
                prefix = MAC_CONTENTS + "Resources/"
            else:
                check_windows(archive, version)
                prefix = ""
            for filename, text in texts.items():
                member = prefix + filename
                if member not in archive.namelist() or archive.read(member) != text.replace(b"\r\n", b"\n"):
                    raise ValueError(f"{name}: missing or mismatched {filename}")
            if archive.testzip() is not None:
                raise ValueError(f"{name}: ZIP CRC validation failed")
        digest = hashlib.sha256()
        with path.open("rb") as f:
            for chunk in iter(lambda: f.read(1024 * 1024), b""):
                digest.update(chunk)
        result.append(f"{digest.hexdigest()}  {name}\n")
    for name, text in texts.items():
        result.append(f"{hashlib.sha256(text).hexdigest()}  {name}\n")
    return "".join(result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("tag")
    parser.add_argument("--version-file", type=Path, default=Path("VERSION"))
    args = parser.parse_args()
    print(manifest(args.root, args.tag, args.version_file), end="")
