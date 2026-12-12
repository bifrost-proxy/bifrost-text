"""Exercise the recovered folder UI in an offline WebKit shell with synthetic files."""
from pathlib import Path
import subprocess
import sys
import tempfile

if len(sys.argv) != 2:
    sys.exit('Usage: python3 Tests/folder-roundtrip.py "/path/to/preview.app"')
binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='inkora-folder-') as name:
    root = Path(name)
    (root/'notes').mkdir()
    (root/'same.md').write_text('# root copy\n\nfixture-token\n', encoding='utf-8')
    (root/'notes/same.md').write_text('# nested copy\n\nfixture-token\n', encoding='utf-8')
    r = subprocess.run([str(binary), '--snapshot-only','--folder-fixture',str(root)],
                       capture_output=True, text=True, timeout=25)
    print(r.stdout+r.stderr, end='')
    if r.returncode or 'FOLDER_BRIDGE_OK' not in r.stdout:
        sys.exit('The folder WebKit smoke test failed')
