"""Verify durable file-backed drafts and a delayed Finder consumer using the extracted package."""
import json
from pathlib import Path
import plistlib
import subprocess
import sys
import tempfile
import time

app = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
original = '# 原始文件\n\n基线段落\n'.encode()
marker = '未保存文件内容'


def verify(moved):
    with tempfile.TemporaryDirectory(prefix='bdoc-file-draft-') as name:
        profile = Path(name)
        source = profile / '原文件.md'
        source.write_bytes(original)
        recent = profile / 'recent-v1.plist'
        common = [str(app), '--snapshot-only', '--workspace', name]
        log = profile / 'seed.log'
        with log.open('w', encoding='utf-8') as output:
            seed = subprocess.Popen(
                [*common, '--verify-file-draft-seed'], stdout=output, stderr=subprocess.STDOUT,
            )
            try:
                deadline = time.monotonic() + 45
                while 'MAC_FILE_DRAFT_SEEDED' not in log.read_text(encoding='utf-8'):
                    if seed.poll() is not None or time.monotonic() >= deadline:
                        sys.exit(f'Synthetic file edit did not persist: {log.read_text(encoding="utf-8")}')
                    time.sleep(0.05)
                snapshots = list((profile / 'windows').glob('*/workspace-v1.json'))
                assert len(snapshots) == 1
                data = json.loads(snapshots[0].read_bytes())
                drafts = list(data['recovery']['drafts'].values())
                assert len(drafts) == 1 and marker in drafts[0]['content'], drafts
                assert Path(drafts[0]['path']).resolve() == source.resolve(), drafts
                assert source.read_bytes() == original, 'The uncommitted edit changed the original'
                initial_recent = recent.read_bytes()
                assert [row['filename'] for row in plistlib.loads(initial_recent)] == [source.name]
            finally:
                if seed.poll() is None:
                    seed.kill()  # The exact isolated child process only.
                seed.wait(timeout=10)
        assert seed.returncode == -9, 'The seed did not survive to the intentional interruption'
        observer = source.rename(profile / '移动后的原文件.md') if moved else source
        output = profile / '恢复文件.md'
        for saving in (False, True):
            args = ['--verify-file-draft-save'] if saving else []
            result = subprocess.run([*common, '--verify-file-draft-restore', *args],
                                    capture_output=True, text=True, timeout=45)
            if result.returncode or 'MAC_FILE_DRAFT_OK' not in result.stdout:
                sys.exit(result.stdout + result.stderr)
            assert list((profile / 'windows').glob('*/workspace-v1.json')) == snapshots
            assert observer.read_bytes() == original and source.exists() != moved
            if saving:
                assert marker in output.read_text(encoding='utf-8')
                assert [row['filename'] for row in plistlib.loads(recent.read_bytes())] == [output.name, source.name]
            else:
                assert recent.read_bytes() == initial_recent and not output.exists()
            print(result.stdout.strip(), f'original-moved={moved} explicit-save-as={saving}')


for moved in (False, True):
    verify(moved)

with tempfile.TemporaryDirectory(prefix='bdoc-delayed-open-') as profile:
    (Path(profile) / '延时打开.md').write_text('# 延时打开\n', encoding='utf-8')
    result = subprocess.run([str(app), '--snapshot-only', '--workspace', profile, '--verify-delayed-file-open'],
                            capture_output=True, text=True, timeout=38)
    if result.returncode or 'MAC_DELAYED_OPEN_OK' not in result.stdout:
        sys.exit(result.stdout + result.stderr)
    print(result.stdout.strip())
