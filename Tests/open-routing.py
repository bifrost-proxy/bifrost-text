"""Use the extracted app in an isolated macOS session, not the user's profile."""
from pathlib import Path
import subprocess
import sys
import tempfile

app = Path(sys.argv[1]).resolve()
binary = app / 'Contents/MacOS/InkoraPreview'


def verify(launch_services):
    with tempfile.TemporaryDirectory(prefix='bdoc-open-routing-') as profile:
        root = Path(profile)
        for name in ('cold', 'active', 'queued', 'survivor'):
            (root / f'{name}.md').write_text(f'# {name}\n\nSynthetic document only.\n', encoding='utf-8')
        (root / 'invalid.md').write_bytes(b'\xff\xfe\xff')
        args = ['--snapshot-only', '--verify-open-routing', '--workspace', profile]
        if launch_services:
            command = ['/usr/bin/open', '-n', '-W', '-a', str(app),
                       str(root / 'cold.md'), '--args', *args]
        else:
            command = [str(binary), *args, '--verify-cold-delegate']
        result = subprocess.run(command, capture_output=True, text=True, timeout=65)
        ok = root / 'open-routing.ok'
        if result.returncode or not ok.is_file():
            evidence = root / 'open-routing.error'
            detail = evidence.read_text(encoding='utf-8') if evidence.is_file() else ''
            sys.exit(f'Open Documents (LaunchServices={launch_services}) did not pass '
                     f'exit={result.returncode}: {result.stdout}\n{result.stderr}\n{detail}')
        print(ok.read_text(encoding='utf-8').strip(), f'cold-via-LaunchServices={launch_services}')


verify(False)
verify(True)
