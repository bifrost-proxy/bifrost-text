"""Prepare a new app copy; never edit the recovered distribution."""
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import sys
from search_context import apply as patch_search


def checked_web_inputs(base):
    """Use only pinned bytes from the checkout for both previews and releases."""
    manifest = json.loads((base / 'manifest.json').read_text(encoding='utf-8'))
    expected = {'dist': {}, 'readable': {}}
    seen = set()
    for asset in manifest:
        name = asset['name'].removeprefix('/')
        path = PurePosixPath(name)
        if (not name or name != path.as_posix() or path.is_absolute() or '..' in path.parts
                or '\\' in name or ':' in name or name.casefold() in seen
                or path.suffix not in ('.html', '.js', '.css', '.woff', '.woff2', '.ttf')):
            raise SystemExit(f'Invalid or duplicate CI Web asset: {name!r}')
        seen.add(name.casefold())
        expected['dist'][name] = asset['sha256']
        if path.suffix in ('.html', '.js', '.css'):
            expected['readable'][name] = asset.get('readable_sha256')
    for folder, hashes in expected.items():
        source = base / folder
        if source.is_symlink() or not source.is_dir():
            raise SystemExit(f'Expected real CI Web directory: {folder}')
        found = set()
        for path in source.rglob('*'):
            if path.is_symlink() or (not path.is_file() and not path.is_dir()):
                raise SystemExit(f'Unexpected CI Web entry: {path.name}')
            if path.is_file():
                name = path.relative_to(source).as_posix()
                if hashes.get(name) != hashlib.sha256(path.read_bytes()).hexdigest():
                    raise SystemExit(f'Unreviewed or changed CI Web asset: {folder}/{name}')
                found.add(name)
        if found != set(hashes):
            raise SystemExit(f'Missing CI Web assets in {folder}')
    return manifest


root = Path(__file__).resolve().parents[1]
web = Path(sys.argv[1])
base = root / 'WebAssets'
if base.is_symlink() or (base / 'manifest.json').is_symlink():
    raise SystemExit('Web assets cannot use symlinked roots or manifests')
for required in ('dist/index.html', 'manifest.json', 'readable/index.html'):
    if not (base / required).is_file():
        raise SystemExit(f'Missing Web input: {required}')
manifest = checked_web_inputs(base)
if os.environ.get('BIFROST_TEXT_CI_ASSETS') == '1':
    # Ship the reviewed texts outside the Web root, before macOS ad-hoc signing.
    # The same Git text files can be checked out with CRLF on Windows.
    for source in (root / 'LICENSE', base / 'NOTICE'):
        if source.is_symlink() or not source.is_file() or not source.read_bytes().strip():
            raise SystemExit(f'Missing release license or notices: {source.name}')
        web.parent.mkdir(parents=True, exist_ok=True)
        (web.parent / source.name).write_bytes(source.read_bytes().replace(b'\r\n', b'\n'))
elif (base / 'licenses').is_dir():
    shutil.copytree(base / 'licenses', web.parent / 'licenses', dirs_exist_ok=True)
shutil.copytree(base / 'dist', web, dirs_exist_ok=True)
if os.environ.get('INKORA_READABLE_WEB', '1') == '1':
    # Overlay only text resources known to the original manifest.
    recovered = base / 'readable'
    for item in manifest:
        rel = Path(item['name'].lstrip('/'))
        if rel.suffix in ('.js', '.css', '.html'):
            shutil.copyfile(recovered / rel, web / rel)

    patch_search(web / 'assets' / 'index-Duzg9UqK.js')

bridge = web / 'bridge'
shutil.copytree(root / 'Bridge', bridge, dirs_exist_ok=True)
fixture = {
    'defaults': json.loads((root / 'Fixtures' / 'defaults.json').read_text()),
    'markdown': (root / 'Fixtures' / 'demo.md').read_text(),
}
(web.parent / 'fixture.json').write_text(json.dumps(fixture, ensure_ascii=True) + '\n')
entry = web / 'index.html'
body = entry.read_text()
# Product branding belongs to our staging layer, not the recovered asset tree.
body, titles = re.subn(r'<title\b[^>]*>[^<]*</title>', '<title>Bdoc</title>', body, count=1, flags=re.I)
if titles == 0:
    body, _ = re.subn(r'(<head\b[^>]*>)', r'\1<title>Bdoc</title>', body, count=1, flags=re.I)
pattern = r'(<script type="module" crossorigin src=")(\./assets/[A-Za-z0-9_.-]+\.js)("></script>)'
matches = list(re.finditer(pattern, body))
if len(matches) != 1:
    raise ValueError('Expected exactly one audited module entry')
relative = '.' + matches[0].group(2)
(bridge / 'startup.mjs').write_text(
    "import {createBridge} from './Adapter/TauriPreview.mjs';\n"
    "Object.defineProperty(window,'__TAURI_INTERNALS__',{value:createBridge()});\n"
    "await import(" + json.dumps(relative) + ");\n"
    "document.title = 'Bdoc';\n"
)
entry.write_text(re.sub(pattern, r'\g<1>./bridge/startup.mjs\g<3>', body, count=1))
