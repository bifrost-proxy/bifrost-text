"""Crash and relaunch only the extracted app with a new synthetic profile."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time

app = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='bdoc-child-recovery-') as profile:
    root = Path(profile)
    test_log = root / 'seed.log'
    marker = '次窗口草稿'
    with test_log.open('w') as evidence:
        seed = subprocess.Popen(
            [str(app), '--snapshot-only', '--verify-child-draft-seed', '--workspace', profile],
            stdout=evidence, stderr=subprocess.STDOUT, text=True,
        )
        try:
            end = time.monotonic() + 35
            while 'MAC_CHILD_DRAFT_SEEDED' not in test_log.read_text(encoding='utf-8'):
                if seed.poll() is not None or time.monotonic() >= end:
                    sys.exit('Could not persist synthetic draft: ' + test_log.read_text(encoding='utf-8'))
                time.sleep(0.05)
            snapshots = sorted((root / 'windows').glob('*/workspace-v1.json'))
            matching = [path for path in snapshots if any(
                draft['path'] is None and marker in draft['content']
                for draft in json.loads(path.read_bytes())['recovery']['drafts'].values()
            )]
            if len(matching) != 1:
                sys.exit('Expected one persisted child draft before simulated crash')
            workspace_ids = sorted(path.name for path in (root / 'windows').iterdir())
            if len(workspace_ids) != 2:
                sys.exit('Expected one clean and one dirty child')
        finally:
            if seed.poll() is None:
                seed.kill()  # No graceful application shutdown or close handlers.
            seed.wait(timeout=10)
    for _ in range(2):
        result = subprocess.run(
            [str(app), '--snapshot-only', '--verify-child-draft-restore', '--workspace', profile],
            capture_output=True, text=True, timeout=35,
        )
        if result.returncode or 'MAC_CHILD_DRAFT_OK' not in result.stdout:
            sys.exit(result.stdout + result.stderr)
        if sorted(path.name for path in (root / 'windows').iterdir()) != workspace_ids:
            sys.exit('Repeated recovery allocated duplicate workspaces')
        print(result.stdout.strip())
