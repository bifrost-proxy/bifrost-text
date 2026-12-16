"""Check Web staging without executing the staged JavaScript."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


class CheckoutAssets(unittest.TestCase):
    def test_package_notices(self):
        with tempfile.TemporaryDirectory() as temp:
            resources = Path(temp)
            subprocess.run([sys.executable, str(ROOT / "Packaging/stage-web.py"),
                            str(resources / "Web")], check=True,
                           env=dict(os.environ, BIFROST_TEXT_CI_ASSETS="1"))
            for source in (ROOT / "LICENSE", ROOT / "WebAssets/NOTICE"):
                self.assertEqual((resources / source.name).read_bytes(),
                                 source.read_bytes().replace(b"\r\n", b"\n"))
            notice = (resources / "NOTICE").read_text(encoding="utf-8")
            for font in (ROOT / "WebAssets/licenses").glob("*-OFL.txt"):
                text = font.read_text(encoding="utf-8")
                self.assertIn("\n".join(line.rstrip() for line in text.splitlines()).strip(), notice)
            self.assertIn("WebView2LoaderStatic", notice)

    def test_preview_from_checkout(self):
        env = os.environ.copy()
        env.pop("BIFROST_TEXT_CI_ASSETS", None)
        env.pop("INKORA_READABLE_WEB", None)
        with tempfile.TemporaryDirectory() as temp:
            web = Path(temp) / "Web"
            subprocess.run([sys.executable, str(ROOT / "Packaging/stage-web.py"), str(web)],
                           env=env, check=True)
            self.assertIn("bridge/startup.mjs", (web / "index.html").read_text(encoding="utf-8"))
            bundle = (web / "assets/index-Duzg9UqK.js").read_text(encoding="utf-8")
            self.assertIn("function sameSearch(", bundle)
            self.assertTrue((web.parent / "licenses/KaTeX-Fonts-OFL.txt").is_file())


class WebStaging(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.base = self.root / "WebAssets"
        self.stage = self.root / "Packaging/stage-web.py"
        self.web = self.root / "resources/Web"
        self.stage.parent.mkdir()
        shutil.copyfile(ROOT / "Packaging/stage-web.py", self.stage)
        self.stage.with_name("search_context.py").write_text("def apply(path): assert path.is_file()\n")
        (self.root / "Bridge").mkdir()
        (self.root / "Fixtures").mkdir()
        (self.root / "Fixtures/defaults.json").write_text("{}")
        (self.root / "Fixtures/demo.md").write_text("# test")
        self.base.mkdir()
        (self.root / "LICENSE").write_bytes(b"synthetic license\r\n")
        (self.base / "NOTICE").write_bytes(b"synthetic notice\r\n")
        self.manifest = []
        for name, content in {
            "index.html": b'<head><title>Old label</title><script type="module" crossorigin src="./assets/index-Duzg9UqK.js"></script></head>',
            "assets/index-Duzg9UqK.js": b"/* synthetic */",
            "assets/sample.woff": b"test",
        }.items():
            item = {"name": "/" + name, "sha256": hashlib.sha256(content).hexdigest()}
            for folder in ("dist", "readable"):
                if folder == "readable":
                    if name.endswith(".woff"):
                        continue
                    content += b"\n"
                    item["readable_sha256"] = hashlib.sha256(content).hexdigest()
                p = self.base / folder / name
                p.parent.mkdir(exist_ok=True, parents=True)
                p.write_bytes(content)
            self.manifest.append(item)

    def run_stage(self):
        (self.base / "manifest.json").write_text(json.dumps(self.manifest))
        return subprocess.run([sys.executable, str(self.stage), str(self.web)],
                              env=dict(os.environ, BIFROST_TEXT_CI_ASSETS="1", INKORA_READABLE_WEB="1"),
                              capture_output=True, text=True)

    def test_verified_inputs_and_texts(self):
        result = self.run_stage()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.web.parent / "NOTICE").read_bytes(), b"synthetic notice\n")
        self.assertEqual((self.web.parent / "LICENSE").read_bytes(), b"synthetic license\n")
        self.assertEqual((self.web / "assets/index-Duzg9UqK.js").read_bytes(), b"/* synthetic */\n")
        self.assertIn("bridge/startup.mjs", (self.web / "index.html").read_text())
        self.assertIn("<title>Bdoc</title>", (self.web / "index.html").read_text())
        self.assertIn("document.title = 'Bdoc'", (self.web / "bridge/startup.mjs").read_text())

    def test_changed_text(self):
        (self.base / "readable/index.html").write_bytes(b"different")
        self.assertIn("Unreviewed or changed", self.run_stage().stderr)
        self.assertFalse(self.web.exists())

    def test_release_requires_notice(self):
        (self.base / "NOTICE").unlink()
        self.assertIn("Missing release license or notices: NOTICE", self.run_stage().stderr)
        self.assertFalse(self.web.exists())

    def test_extra_file(self):
        (self.base / "dist/test.log").touch()
        self.assertIn("Unreviewed or changed", self.run_stage().stderr)
        self.assertFalse(self.web.exists())

    def test_missing_font(self):
        (self.base / "dist/assets/sample.woff").rename(self.root / "elsewhere")
        self.assertIn("Missing CI Web assets", self.run_stage().stderr)

    def test_duplicate_entry(self):
        self.manifest.append(self.manifest[0])
        self.assertIn("Invalid or duplicate", self.run_stage().stderr)

    def test_missing_readable_hash(self):
        del self.manifest[0]["readable_sha256"]
        self.assertIn("Unreviewed or changed", self.run_stage().stderr)
