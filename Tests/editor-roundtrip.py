"""Compare a candidate preview build to the formatted Inkora 0.3.2 editing baseline."""
import difflib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

if len(sys.argv) != 2:
    sys.exit('Usage: python3 Tests/editor-roundtrip.py "/path/to/preview.app"')
binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
expected = json.loads((Path(__file__).resolve().parents[1] /
                       'Fixtures/editor-roundtrip.expected.json').read_text())
prefix = 'EDITOR_ROUNDTRIP '

with tempfile.TemporaryDirectory(prefix='inkora-editor-compat-') as workspace:
    for stage, extra in [('edit-save', []), ('reopen', ['--verify-reopen'])]:
        process = subprocess.run(
            [str(binary), '--snapshot-only', '--verify-editor-roundtrip',
             '--workspace', workspace, *extra],
            text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=35)
        lines = [line[len(prefix):] for line in process.stdout.splitlines() if line.startswith(prefix)]
        if process.returncode or len(lines) != 1:
            sys.exit(f'{stage} failed:\n{process.stdout}')
        actual = json.loads(lines[0])
        if actual != expected:
            dump = lambda x: json.dumps(x, sort_keys=True, ensure_ascii=False, indent=2).splitlines()
            diff = '\n'.join(difflib.unified_diff(dump(expected), dump(actual), '0.3.2 baseline', stage))
            sys.exit(f'{stage}: saved Markdown or rendered structure changed\n{diff}')
        print(f'{stage}: persisted Markdown and rendered structure match')
