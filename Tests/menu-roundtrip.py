'''Test AppKit actions against the packaged WebKit editor without using the user's desktop or data.'''
from pathlib import Path
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='bdoc-menu-fixture-') as folder:
    themes = Path(folder) / 'themes'
    themes.mkdir()
    (themes / 'synthetic-dark.css').write_text('/* bdoc-theme: dark */\n:root { --bdoc-test: ready; }', encoding='utf-8')
    result = subprocess.run(
        [str(binary), '--snapshot-only', '--verify-desktop-menu', '--workspace', folder],
        capture_output=True, text=True, timeout=45,
    )
    if result.returncode or 'MAC_NATIVE_MENU_OK' not in result.stdout:
        sys.exit(result.stdout + result.stderr)
    print(result.stdout.strip())
