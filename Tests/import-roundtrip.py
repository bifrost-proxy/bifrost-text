"""Open the extracted app, with test-only paths in place of picker selections."""
from pathlib import Path
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve() / 'Contents/MacOS/InkoraPreview'
with tempfile.TemporaryDirectory(prefix='bdoc-import-') as profile:
    root = Path(profile)
    source = root / '中文 导入.md'
    output = root / '中文 另存.md'
    original = '# 中文导入\n\n**原始段落**\n'.encode()
    source.write_bytes(original)
    for mode in ('--verify-import', '--verify-import-reopen'):
        result = subprocess.run([str(binary), '--snapshot-only', mode, '--workspace', profile],
                                capture_output=True, text=True, timeout=35)
        if result.returncode or 'MAC_IMPORT_OK' not in result.stdout:
            sys.exit(result.stdout + result.stderr)
        saved = output.read_text(encoding='utf-8')
        if '# 中文导入' not in saved or '可编辑标记' not in saved or source.read_bytes() != original:
            sys.exit('Markdown bytes did not round trip safely')
        print(result.stdout.strip())
