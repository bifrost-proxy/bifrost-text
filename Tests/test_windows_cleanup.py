"""Exercise WebView2 cleanup races without launching a desktop."""
import unittest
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

    def test_other_errors_fail_immediately(self):
        self.rmtree.side_effect = PermissionError("access denied")
        with self.assertRaises(PermissionError), verify.verification_directory():
            pass
        self.sleep.assert_not_called()
