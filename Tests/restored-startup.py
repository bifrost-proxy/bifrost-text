"""A saved non-demo document must not trigger the preview smoke-test timeout."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='bdoc-startup-') as folder:
    def run(mode):
        return subprocess.run(
            [str(binary), '--snapshot-only', mode, '--workspace', folder],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=35)
    # Seed a valid isolated workspace using the native editor and actual Rust store.
    seeded = run('--verify-editor-roundtrip')
    if seeded.returncode or 'EDITOR_ROUNDTRIP ' not in seeded.stdout:
        sys.exit('Could not seed the isolated workspace')
    state = Path(folder) / 'workspace-v1.json'
    data = json.loads(state.read_text())
    document = '/preview/示例.md'
    restored = '# 自己的标题\n\nrestored-startup-marker\n'
    data['documents']['files'][document]['text'] = restored
    state.write_text(json.dumps(data, ensure_ascii=False))
    result = run('--verify-normal-startup')
    if result.returncode or 'RESTORED_STARTUP_OK' not in result.stdout:
        sys.exit(f'Restored startup failed ({result.returncode}): {result.stdout}')
    if 'PREVIEW_READY' in result.stdout or 'restored-startup-marker' in result.stdout:
        sys.exit('Normal startup ran diagnostics or logged document text')
    if json.loads(state.read_text())['documents']['files'][document]['text'] != restored:
        sys.exit('Restored document unexpectedly changed')
    print('RESTORED_STARTUP_OK: non-demo text, native bridge, no document logging')
