from pathlib import Path
import plistlib
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='bdoc-recent-') as profile:
    root = Path(profile)
    for name, note in [('甲目录', '仅甲所有'), ('乙目录', '仅乙所有')]:
        directory = root / name / "project"
        directory.mkdir(parents=True)
        (directory / '同名.md').write_text('# ' + note + '\n', encoding='utf-8')
    for mode, count in [('seed', 2), ('open', 2), ('renamed', 0)]:
        run = subprocess.run([str(binary), '--snapshot-only', '--workspace', profile, '--verify-recent-' + mode],
                             capture_output=True, text=True, timeout=32)
        if run.returncode or ('RECENT_NATIVE_OK mode=' + mode) not in run.stdout:
            sys.exit(run.stdout + run.stderr)
        data = plistlib.loads((root / 'recent-v1.plist').read_bytes())
        assert len(data) == count, data
        print(run.stdout.strip())
    assert (root / '甲目录' / 'project' / '同名.md').read_text() == '# 仅甲所有\n'
    assert not (root / '乙目录' / 'project' / '同名.md').exists()
    assert (root / '乙目录' / 'project' / '改名 乙.md').read_text() == '# 仅乙所有\n'
