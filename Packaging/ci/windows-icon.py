"""Verify the compiled Windows executable exposes an application icon."""
import ctypes
from ctypes import wintypes
from pathlib import Path
import sys


def check(exe):
    shell = ctypes.WinDLL("shell32", use_last_error=True)
    user = ctypes.WinDLL("user32", use_last_error=True)
    extract = shell.ExtractIconExW
    extract.argtypes = (wintypes.LPCWSTR, ctypes.c_int, ctypes.POINTER(wintypes.HICON),
                        ctypes.POINTER(wintypes.HICON), wintypes.UINT)
    extract.restype = wintypes.UINT
    user.DestroyIcon.argtypes = (wintypes.HICON,)
    user.DestroyIcon.restype = wintypes.BOOL
    path = str(exe.resolve(strict=True))
    large, small = wintypes.HICON(), wintypes.HICON()
    try:
        groups = extract(path, -1, None, None, 0)
        large_count = extract(path, 0, ctypes.byref(large), None, 1)
        small_count = extract(path, 0, None, ctypes.byref(small), 1)
        if not groups or not large or not small or large_count != 1 or small_count != 1:
            raise SystemExit(f"Windows Bdoc icon could not be decoded: groups={groups}, "
                             f"large={large_count}/{bool(large)}, small={small_count}/{bool(small)}")
        print("Verified Windows Bdoc icon (large and small)")
    finally:
        for icon in (large, small):
            if icon:
                user.DestroyIcon(icon)


if __name__ == "__main__":
    check(Path(sys.argv[1]))
