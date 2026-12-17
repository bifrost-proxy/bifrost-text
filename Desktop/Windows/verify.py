"""Validate a Windows preview; stage the exact checked ZIP only in reviewed-asset CI mode."""
import argparse
from contextlib import contextmanager
import hashlib
import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TARGET = "x86_64-pc-windows-msvc"


def run(*args, env=None, timeout=None):
    subprocess.run(args, cwd=HERE, check=True, env=env, timeout=timeout)


def is_disappearing_webview_entry(directory, error):
    # WebView2 replaces preference files atomically. Between scandir and
    # unlink, a descendant can disappear even after the editor process exits.
    if not isinstance(error, FileNotFoundError) or getattr(error, "winerror", None) not in (2, 3):
        return False
    filename = getattr(error, "filename", None)
    if not filename:
        return False
    try:
        parts = Path(filename).relative_to(directory).parts
    except ValueError:
        return False
    return (len(parts) >= 4 and parts[0].startswith("bifrost-text-smoke-")
            and parts[1:3] == ("webview", "EBWebView") and ".." not in parts)


@contextmanager
def verification_directory():
    directory = Path(tempfile.mkdtemp(prefix="bifrost-text-"))
    try:
        yield directory
    finally:
        # WebView2 subprocesses can still be writing profile logs after the
        # editor exits. Retry temporary locks and WebView2-only path races.
        deadline = time.monotonic() + 15
        while True:
            try:
                shutil.rmtree(directory)
                break
            except OSError as error:
                retryable = (getattr(error, "winerror", None) in (32, 145)
                             or is_disappearing_webview_entry(directory, error))
                if not retryable or time.monotonic() >= deadline:
                    raise
                time.sleep(0.25)


def smoke_extracted_zip(directory, env):
    """Launch the packaged binary, not the build-tree executable."""
    run("cargo", "build", "--locked", "--release", "--target", TARGET, env=env)
    executable = Path(env["CARGO_TARGET_DIR"]) / TARGET / "release" / "bifrost-text.exe"
    version = (ROOT / "VERSION").read_text(encoding="ascii").strip()
    bundle = directory / "private-smoke.zip"
    with zipfile.ZipFile(bundle, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.write(executable, executable.name)
        archive.writestr("VERSION", version + "\n")
        if env.get("BIFROST_TEXT_CI_ASSETS") == "1":
            for name in ("LICENSE", "NOTICE"):
                archive.write(directory / name, name)
    extracted = directory / "解压 测试"
    with zipfile.ZipFile(bundle) as archive:
        archive.extractall(extracted)
    run(sys.executable, ROOT / "Packaging/ci/windows-icon.py", extracted / executable.name, timeout=15)
    digest = hashlib.sha256(bundle.read_bytes()).hexdigest()
    print(f"candidate={env.get('GITHUB_SHA') or 'unrecorded-local-build'} "
          f"runner={platform.machine()} os={platform.system()} "
          f"os_build={platform.version()} package_sha256={digest}", flush=True)
    # Keep the synthetic workspace and browser profile under this test's
    # private temporary directory. Never fall back to the interactive profile.
    token = uuid.uuid4().hex
    child = {**env, "TMP": str(directory), "TEMP": str(directory)}
    actual = subprocess.run([extracted / executable.name, "--version"], cwd=extracted,
                            env=child, check=True, timeout=15, capture_output=True,
                            encoding="utf-8").stdout.strip()
    if actual != f"Bdoc {version}":
        raise RuntimeError(f"Extracted executable version {actual!r} != Bdoc {version}")
    for mode in ("--smoke-edit", "--smoke-reopen", "--smoke-folder"):
        if mode == "--smoke-folder":
            token = uuid.uuid4().hex
        subprocess.run([extracted / executable.name, mode, token], cwd=extracted,
                       env=child, check=True, timeout=75)
        print(f"{mode} passed", flush=True)
    import_token = uuid.uuid4().hex
    for mode in ("--smoke-import", "--smoke-import-reopen"):
        subprocess.run([extracted / executable.name, mode, import_token], cwd=extracted,
                       env=child, check=True, timeout=75)
        print(f"{mode} passed", flush=True)
    folder = directory / f"bifrost-text-smoke-{token}" / "中文 笔记"
    for rel, expected in {
        "one/notes.md": b"# first note\nfixture-token\n",
        "two/notes.md": b"# second note\r\nfixture-token\r\n",
    }.items():
        if (folder / rel).read_bytes() != expected:
            raise RuntimeError(f"Read-only smoke changed bytes in {rel}")
    return bundle


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument("--windows-check", action="store_true")
    mode.add_argument("--native", action="store_true")
    cli.add_argument("--output", type=Path)
    args = cli.parse_args()
    if args.output is not None and (not args.native or os.environ.get("BIFROST_TEXT_CI_ASSETS") != "1"):
        cli.error("--output requires --native with reviewed CI assets")
    if args.native and (sys.platform != "win32" or platform.machine().lower() not in {"amd64", "x86_64"}):
        cli.error("--native requires an x64 Windows runner")
    if os.environ.get("CI") and os.environ.get("BIFROST_TEXT_CI_ASSETS") != "1":
        cli.error("CI must use reviewed WebAssets")
    with verification_directory() as directory:
        web = directory / "Web"
        env = {
            **os.environ,
            "PYTHONUTF8": "1",
            "INKORA_READABLE_WEB": "1",
            "BIFROST_TEXT_WINDOWS_WEB": str(web),
            "CARGO_TARGET_DIR": str(HERE / "target"),
        }
        run(sys.executable, "-B", ROOT / "Packaging" / "stage-web.py", web, env=env)
        run("node", "--test", "tests/transport.test.mjs")
        run("node", "--check", "src/smoke.js")
        run("node", "--check", "src/folder_smoke.js")
        run("cargo", "test", "--locked", env=env)
        run("cargo", "test", "--locked", "--manifest-path", ROOT / "Core" / "Cargo.toml", env=env)
        if args.windows_check:
            run("cargo", "check", "--locked", "--all-targets", "--target", TARGET, env=env)
            run("cargo", "check", "--locked", "--tests", "--manifest-path", ROOT / "Core" / "Cargo.toml",
                "--target", TARGET, env=env)
        if args.native:
            verified_zip = smoke_extracted_zip(directory, env)
            if args.output is not None:
                args.output.mkdir(parents=True, exist_ok=True)
                destination = args.output / "bifrost-text-windows-x64.zip"
                with destination.open("xb") as out, verified_zip.open("rb") as original:
                    shutil.copyfileobj(original, out)
                print(f"Staged native-smoke-verified ZIP: {destination.name}")
        else:
            print("Portable checks only. No Windows desktop was launched.")


if __name__ == "__main__":
    main()
