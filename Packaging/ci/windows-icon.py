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
    large, small = wintypes.HICON(), wintypes.HICON()
    try:
        if extract(str(exe.resolve(strict=True)), 0, ctypes.byref(large), ctypes.byref(small), 1) != 1 or not large or not small:
            raise SystemExit("Windows executable is missing its Bdoc icon")
        print("Verified Windows Bdoc icon (large and small)")
    finally:
        for icon in (large, small):
            if icon:
                user.DestroyIcon(icon)


if __name__ == "__main__":
    check(Path(sys.argv[1]))
