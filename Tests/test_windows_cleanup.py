"""Exercise WebView2 cleanup races without launching a desktop."""
import unittest
from pathlib import Path
from unittest.mock import patch

from Desktop.Windows import verify


def locked():
    error = PermissionError("WebView2 profile is busy")
    error.winerror = 32
    return error


class WindowsCleanup(unittest.TestCase):
    def setUp(self):
        def replace(module, name, **kwargs):
            mock = patch.object(module, name, **kwargs)
            self.addCleanup(mock.stop)
            return mock.start()

        replace(verify.tempfile, "mkdtemp", return_value="test-profile")
        self.rmtree = replace(verify.shutil, "rmtree")
        self.sleep = replace(verify.time, "sleep")

    def test_retries_busy_profile_without_rerunning_test(self):
        self.rmtree.side_effect = [locked(), None]
        with verify.verification_directory() as path:
            pass
        self.assertEqual(self.rmtree.call_count, 2)
        self.rmtree.assert_called_with(path)
        self.sleep.assert_called_once()

    def test_permanent_lock_fails(self):
        self.rmtree.side_effect = locked()
        with patch.object(verify.time, "monotonic", side_effect=[0, 16]):
            with self.assertRaises(PermissionError), verify.verification_directory():
                pass
        self.sleep.assert_not_called()

    def test_webview_removing_its_child_during_cleanup_retries(self):
        child = Path("test-profile/bifrost-text-smoke-123/webview/EBWebView/Default/Secure Preferences.tmp")
        error = FileNotFoundError(2, "WebView2 moved a preference file", str(child))
        error.winerror = 2
        self.rmtree.side_effect = [error, None]
        with verify.verification_directory() as path:
            pass
        self.assertEqual(self.rmtree.call_count, 2)
        self.rmtree.assert_called_with(path)
        self.sleep.assert_called_once()

    def test_missing_root_or_unrelated_child_fails_immediately(self):
        for name in ("test-profile", "test-profile/release.zip", "other/bifrost-text-smoke-a/webview/EBWebView/file"):
            with self.subTest(name=name):
                error = FileNotFoundError(2, "Unexpected missing path", name)
                error.winerror = 2
                self.rmtree.side_effect = error
                with self.assertRaises(FileNotFoundError), verify.verification_directory():
                    pass
                self.sleep.assert_not_called()

    def test_other_errors_fail_immediately(self):
        self.rmtree.side_effect = PermissionError("access denied")
        with self.assertRaises(PermissionError), verify.verification_directory():
            pass
        self.sleep.assert_not_called()
