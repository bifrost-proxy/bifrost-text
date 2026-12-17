from pathlib import Path
import subprocess
import sys
import tempfile

app = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory(prefix='bdoc-multiwindow-') as profile:
    result = subprocess.run(
        [str(app / 'Contents/MacOS/InkoraPreview'), '--snapshot-only', '--verify-multi-window', '--workspace', profile],
        capture_output=True, text=True, timeout=35,
    )
    if result.returncode or not all(marker in result.stdout for marker in (
        'MAC_MULTI_WINDOW_OK', 'quit-roster-hidden-and-closed',
    )):
        sys.exit(result.stdout + result.stderr)
    print(result.stdout.strip())
