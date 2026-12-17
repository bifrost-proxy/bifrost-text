"""Header fixtures exercise packaging checks, not native execution or UI tests."""
import hashlib
import importlib.util
from pathlib import Path
import plistlib
import stat
import struct
import tempfile
import unittest
import zipfile

module = Path(__file__).resolve().parents[1] / "Packaging/ci/release_assets.py"
spec = importlib.util.spec_from_file_location("release_assets", module)
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)


class ReleaseGuard(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "assets"
        self.root.mkdir()
        self.v = Path(temp.name) / "VERSION"
        self.v.write_text("0.1.0\n", encoding="ascii")
        (self.v.parent / "WebAssets").mkdir()
        self.texts = {"LICENSE": b"synthetic license", "NOTICE": b"synthetic notice"}
        self.license = self.v.parent / "LICENSE"
        self.notice = self.v.parent / "WebAssets/NOTICE"
        self.license.write_bytes(self.texts["LICENSE"])
        self.notice.write_bytes(self.texts["NOTICE"])
        self.mac()
        self.windows()

    def mac(self, arch=0x0100000C, version="0.1.0", kind=2, bundle_id=release.MAC_BUNDLE_ID):
        metadata = {
            "CFBundleExecutable": "InkoraPreview", "CFBundlePackageType": "APPL",
            "CFBundleShortVersionString": version, "CFBundleIdentifier": bundle_id,
            "CFBundleDisplayName": "Bdoc",
        }
        with zipfile.ZipFile(self.root / release.ASSETS[0], "w") as archive:
            for name, text in self.texts.items():
                archive.writestr(release.MAC_CONTENTS + "Resources/" + name, text)
            archive.writestr(release.MAC_EXE, struct.pack("<II4xI16x", 0xFEEDFACF, arch, kind))
            archive.writestr(release.MAC_CONTENTS + "Info.plist", plistlib.dumps(metadata))

    def windows(self, arch=0x8664, magic=0x20B, flags=2, offset=64, raw=None, version="0.1.0"):
        header = struct.pack("<2s58xI4sH16xHH", b"MZ", offset, b"PE\0\0", arch, flags, magic)
        with zipfile.ZipFile(self.root / release.ASSETS[1], "w", zipfile.ZIP_DEFLATED) as archive:
            for name, text in self.texts.items():
                archive.writestr(name, text)
            archive.writestr(release.WIN_EXE, header if raw is None else raw)
            if version is not None:
                archive.writestr("VERSION", version + "\n")

    def check(self, tag="v0.1.0"):
        return release.manifest(self.root, tag, self.v)

    def test_hashes_and_order(self):
        self.assertEqual(self.check(), "".join(
            f"{hashlib.sha256((self.root / name).read_bytes()).hexdigest()}  {name}\n"
            for name in release.ASSETS) + "".join(
            f"{hashlib.sha256(text).hexdigest()}  {name}\n" for name, text in self.texts.items()))

    def test_missing_release_text(self):
        self.license.rename(self.v.parent / "absent")
        with self.assertRaisesRegex(ValueError, "Missing release text: LICENSE"):
            self.check()

    def test_empty_notice(self):
        self.notice.write_bytes(b" \n")
        with self.assertRaisesRegex(ValueError, "Missing release text: NOTICE"):
            self.check()

    def test_windows_notice_differs(self):
        self.texts["NOTICE"] = b"previous release"
        self.windows()
        with self.assertRaisesRegex(ValueError, "mismatched NOTICE"):
            self.check()

    def test_mac_license_missing(self):
        del self.texts["LICENSE"]
        self.mac()
        with self.assertRaisesRegex(ValueError, "missing or mismatched LICENSE"):
            self.check()

    def test_missing_platform(self):
        for name in release.ASSETS:
            with self.subTest(name=name):
                path = self.root / name
                away = path.rename(self.root.parent / name)
                with self.assertRaisesRegex(ValueError, "two native"):
                    self.check()
                away.rename(path)

    def test_wrong_tag(self):
        with self.assertRaisesRegex(ValueError, "does not match"):
            self.check("v0.1.1")

    def test_noncanonical_version(self):
        self.v.write_text("0.01.0\n", encoding="ascii")
        with self.assertRaisesRegex(ValueError, "canonical"):
            self.check("v0.01.0")

    def test_extra_artifact(self):
        (self.root / "extra.log").touch()
        with self.assertRaisesRegex(ValueError, "two native"):
            self.check()

    def test_wrong_macos_bundle_version(self):
        self.mac(version="0.1.1")
        with self.assertRaisesRegex(ValueError, "metadata"):
            self.check()

    def test_wrong_macos_identity(self):
        self.mac(bundle_id="example.other")
        with self.assertRaisesRegex(ValueError, "metadata"):
            self.check()

    def test_wrong_windows_version(self):
        for version in ("0.1.1", None):
            with self.subTest(version=version):
                self.windows(version=version)
                with self.assertRaisesRegex(ValueError, "Windows package VERSION"):
                    self.check()

    def test_wrong_mac_architecture_or_type(self):
        for options in (dict(arch=0x01000007), dict(kind=6)):
            with self.subTest(options=options):
                self.mac(**options)
                with self.assertRaisesRegex(ValueError, "Mach-O"):
                    self.check()

    def test_wrong_windows_header(self):
        for options in (dict(arch=0xAA64), dict(magic=0x10B), dict(flags=0x2002),
                        dict(offset=63), dict(offset=300), dict(raw=b"MZ")):
            with self.subTest(options=options):
                self.windows(**options)
                with self.assertRaisesRegex(ValueError, "Windows"):
                    self.check()

    def test_unwanted_zip_entries(self):
        link = zipfile.ZipInfo("link")
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        backslash_name = zipfile.ZipInfo("a-b")
        # ZipInfo normalizes separators on the host during construction.
        # Keep the literal archive name identical on Windows and macOS.
        backslash_name.filename = "a" + chr(92) + "b"
        for entry in ("a/._file", "__MACOSX/file", "a/.DS_Store", "../x", "/x", backslash_name,
                      "BIFROST-TEXT.EXE", link):
            with self.subTest(entry=entry):
                self.windows()
                with zipfile.ZipFile(self.root / release.ASSETS[1], "a") as archive:
                    archive.writestr(entry, b"test")
                with self.assertRaisesRegex(ValueError, "ZIP"):
                    self.check()
