"""Verify isolated child restart, Recent policy and shared themes against the extracted app."""
import json
from pathlib import Path
import plistlib
import subprocess
import sys
import tempfile
import time

app = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
marker = '次窗口草稿'


def verify(recent_enabled):
    with tempfile.TemporaryDirectory(prefix='bdoc-child-recovery-') as profile:
        root = Path(profile)
        test_log = root / 'seed.log'
        recent_file = root / 'recent-v1.plist'
        themes = root / 'themes'
        themes.mkdir()
        (themes / 'synthetic-shared-dark.css').write_text(
            '/* bdoc-theme: dark */\n:root { --bdoc-child-theme: shared; }\n', encoding='utf-8')
        (root / '预置记录.md').write_text('# 原来的授权记录\n', encoding='utf-8')
        setting = [] if recent_enabled else ['--verify-child-recent-off']
        common = [str(app), '--snapshot-only', '--workspace', profile, *setting]
        with test_log.open('w', encoding='utf-8') as evidence:
            seed = subprocess.Popen(
                [*common, '--verify-child-draft-seed'],
                stdout=evidence, stderr=subprocess.STDOUT, text=True,
            )
            try:
                end = time.monotonic() + 45
                while 'MAC_CHILD_DRAFT_SEEDED' not in test_log.read_text(encoding='utf-8'):
                    if seed.poll() is not None or time.monotonic() >= end:
                        sys.exit(f'Could not persist synthetic draft (exit={seed.poll()}): '
                                 + test_log.read_text(encoding='utf-8'))
                    time.sleep(0.05)
                if 'MAC_CHILD_THEME_OK root and fresh child' not in test_log.read_text(encoding='utf-8'):
                    sys.exit('App profile theme did not reach both windows')
                snapshots = sorted((root / 'windows').glob('*/workspace-v1.json'))
                records = [json.loads(path.read_bytes()) for path in snapshots]
                matching = [data for data in records
                            if any(draft['path'] is None and marker in draft['content']
                                   for draft in data['recovery']['drafts'].values())]
                if len(matching) != 1 or matching[0]['session']['settings']['general']['saveRecent'] is not recent_enabled:
                    sys.exit('Expected one persisted child draft and its own Recent preference')
                workspace_ids = sorted(path.name for path in (root / 'windows').iterdir())
                if len(workspace_ids) != 2:
                    sys.exit('Expected one clean and one dirty child')
                before = recent_file.read_bytes()
                if [row['filename'] for row in plistlib.loads(before)] != ['预置记录.md']:
                    sys.exit('Invalid starting Recent history')
            finally:
                if seed.poll() is None:
                    seed.kill()  # No graceful shutdown or close handlers.
                seed.wait(timeout=10)
        for saving in (False, True):
            save_args = ['--verify-child-draft-save'] if saving else []
            result = subprocess.run(
                [*common, '--verify-child-draft-restore', *save_args],
                capture_output=True, text=True, timeout=45,
            )
            flag = str(recent_enabled).lower()
            if result.returncode or not all(marker in result.stdout for marker in (
                    'MAC_CHILD_DRAFT_OK', 'MAC_CHILD_THEME_OK restored window',
                    f'MAC_CHILD_RECENT_OK enabled={flag} saved={str(saving).lower()}')):
                sys.exit(result.stdout + result.stderr)
            if sorted(path.name for path in (root / 'windows').iterdir()) != workspace_ids:
                sys.exit('Repeated recovery allocated duplicate workspaces')
            after = recent_file.read_bytes()
            if saving and recent_enabled:
                if [row['filename'] for row in plistlib.loads(after)] != ['恢复另存.md', '预置记录.md']:
                    sys.exit('Enabled Recent failed to persist the newly authorized file')
            elif after != before:
                sys.exit('Unexpected edit to Recent history')
            if saving and marker not in (root / '恢复另存.md').read_text(encoding='utf-8'):
                sys.exit('Save As did not persist the restored draft')
            print(result.stdout.strip())


for recent_enabled in (True, False):
    verify(recent_enabled)
