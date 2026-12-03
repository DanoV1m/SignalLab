import unittest
from unittest.mock import Mock
from engine import launch_browser

class EngineTests(unittest.TestCase):
    def setUp(self):
        self.p = Mock()

    def test_default(self):
        self.assertIs(launch_browser(self.p, environ={}), self.p.chromium.launch.return_value)
        self.p.chromium.launch.assert_called_once_with()

    def test_chromium_override(self):
        launch_browser(self.p, environ={'CHROMIUM_PATH':'/custom/chrome','CHROMIUM':'/other'})
        self.p.chromium.launch.assert_called_once_with(executable_path='/custom/chrome')

    def test_legacy_override(self):
        launch_browser(self.p, environ={'CHROMIUM':'/other'})
        self.p.chromium.launch.assert_called_once_with(executable_path='/other')

    def test_explicit_chromium_uses_managed_binary_when_not_overridden(self):
        launch_browser(self.p, environ={'SIGNALLAB_BROWSER':'chromium'})
        self.p.chromium.launch.assert_called_once_with()

    def test_firefox_ignores_chromium_path(self):
        launch_browser(self.p, environ={'SIGNALLAB_BROWSER':'firefox','CHROMIUM_PATH':'/bad'})
        self.p.firefox.launch.assert_called_once_with()
        self.p.chromium.launch.assert_not_called()

    def test_webkit_ignores_chromium_path(self):
        launch_browser(self.p, environ={'SIGNALLAB_BROWSER':'webkit','CHROMIUM':'/bad'})
        self.p.webkit.launch.assert_called_once_with()

    def test_unknown_fails_closed(self):
        with self.assertRaises(ValueError):
            launch_browser(self.p, environ={'SIGNALLAB_BROWSER':'invalid'})
        self.assertEqual(self.p.mock_calls, [])

if __name__ == '__main__':
    unittest.main()
