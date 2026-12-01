import runpy
import unittest
from pathlib import Path

from pi_release_status import MARKER, StatusFailure

verify = runpy.run_path(str(Path(__file__).with_name("check-live-edition.py")))["verify"]


class EditionTests(unittest.TestCase):
    def setUp(self):
        self.files = {MARKER[1:]: b"marker", "index.html": b"home", "eltern/index.html": b"parents",
                      "gratis-lernen/ui.mjs": b"boot", "gratis-lernen/.htaccess": b"private config"}
        self.host = {"/" + name: data for name, data in self.files.items() if not name.endswith("/.htaccess")}
        self.host.update({"/": b"home", "/index.htm": b"home", "/eltern/": b"parents"})
        self.requested = []

    def fetch(self, path, limit):
        self.requested.append((path, limit))
        if path not in self.host:
            raise StatusFailure("HTTP", 404)
        return self.host[path]

    def test_all_files_and_index_aliases_use_their_own_bound(self):
        self.assertEqual(verify(self.files, self.fetch), len(self.host))
        self.assertCountEqual(self.requested, [(path, len(body)) for path, body in self.host.items()])

    def test_valid_marker_and_root_with_missing_javascript_block_move(self):
        del self.host["/gratis-lernen/ui.mjs"]
        with self.assertRaisesRegex(ValueError, r"/gratis-lernen/ui\.mjs: 404"):
            verify(self.files, self.fetch)
        self.assertEqual(self.requested[:2], [(MARKER, 6), ("/", 4)])

    def test_wrong_bytes_block_move_even_with_matching_length(self):
        self.host["/gratis-lernen/ui.mjs"] = b"oops"
        with self.assertRaisesRegex(ValueError, "Live bytes differ"):
            verify(self.files, self.fetch)

    def test_old_htm_gateway_blocks_move(self):
        self.host["/index.htm"] = b"old!"
        with self.assertRaisesRegex(ValueError, r"Live bytes differ.*index\.htm"):
            verify(self.files, self.fetch)

    def test_unsafe_archive_paths_rejected_before_fetching(self):
        for name in ("https://elsewhere.test", "//elsewhere.test", "ok/../other", "x%2fy", "a?b", ".env"):
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, "Invalid public archive path"):
                verify({**self.files, name: b""}, self.fetch)
        self.assertEqual(self.requested, [])


if __name__ == "__main__":
    unittest.main()
