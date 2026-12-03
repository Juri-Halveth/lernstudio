import hashlib
import json
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch
import zipfile

import prune_domain_editions as prune


legacy = runpy.run_path(str(Path(__file__).with_name("test-gratis-release.py")))


class Fixture(legacy["Fixture"]):
    def rename(self, old, new):
        if old not in self.dirs:
            return super().rename(old, new)
        if new in self.dirs:
            raise FileExistsError(new)
        self.dirs = {new + name[len(old):] if name == old or name.startswith(old + "/") else name
                     for name in self.dirs}
        self.files = {new + name[len(old):] if name.startswith(old + "/") else name: data
                      for name, data in self.files.items()}

    def public(self, path, host, limit=None, canonical_entry=False):
        if path.startswith("halveth-release-proof-"):
            return self.files[path]
        self.checked_entries.append((host, path))
        _, active = prune.DEPLOY["parse_config"](self.files[".htaccess"])
        return self.files[f"{prune.STORE}/{active}/{path or 'index.html'}"]


class Maintenance(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.ftp = Fixture()
        self.ftp.dirs.add(prune.STORE)
        self.catalog = []
        self.files = {}
        self.base = b"# existing host policy\n"
        for sequence in range(1, 4):
            folder = self.folder / str(sequence)
            folder.mkdir()
            commit = str(sequence) * 40
            files = {"index.html": commit.encode(), "gratis-lernen/index.html": b"app",
                     "gratis-lernen/.htaccess": b"AddType text/javascript .mjs\n"}
            files[prune.MARKER] = prune.DEPLOY["PACKER"]["release_marker"](
                files, {"sourceCommit": commit, "sourceState": "COMMIT"}, "domain")
            archive = folder / "gratis-lernen.de.zip"
            with zipfile.ZipFile(archive, "w") as bundle:
                for name, data in files.items():
                    entry = zipfile.ZipInfo(name)
                    entry.external_attr = 0o100644 << 16
                    bundle.writestr(entry, data)
            revision = hashlib.sha256(archive.read_bytes()).hexdigest()
            self.catalog.append(dict(run=sequence, revision=revision, commit=commit,
                                     published=str(sequence), expires="2099-01-01", artifact=sequence))
            self.files[revision] = files
            prefix = f"{prune.STORE}/{revision}"
            self.ftp.dirs.update([prefix, prefix + "/gratis-lernen"])
            self.ftp.files.update({prefix + "/" + key: value for key, value in files.items()})
            self.ftp.files[prefix + "/.htaccess"] = prune.RULE
        self.active = self.catalog[-1]["revision"]
        self.old = f"{prune.STORE}/{self.catalog[0]['revision']}"
        self.previous = f"{prune.STORE}/{self.catalog[1]['revision']}"
        self.ftp.files[".htaccess"] = prune.DEPLOY["config"](self.active, self.base, self.files[self.active])
        self.ftp.files["learner-profile.json"] = b"private fixture"
        self.ftp.dirs.add(prune.STORE + "/backups")

    def maintain(self, apply=True):
        (self.folder / "catalog.json").write_text(json.dumps(self.catalog))
        with patch.dict(prune.DEPLOY, public=self.ftp.public), patch.dict(prune.DEPLOY["bind"].__globals__, public=self.ftp.public):
            prune.maintain(self.ftp, self.folder, apply, "3" * 40, hashlib.sha256(self.base).hexdigest())

    def test_plan_and_repeated_apply(self):
        before = self.ftp.files.copy()
        self.maintain(False)
        self.assertEqual(self.ftp.files, before)
        self.assertEqual(self.ftp.events, [])
        self.maintain()
        self.maintain()
        self.assertNotIn(self.old, self.ftp.dirs)
        self.assertEqual(self.ftp.files, {p: d for p, d in before.items() if not p.startswith(self.old + "/")})
        self.assertIn(self.previous, self.ftp.dirs)
        self.assertIn(prune.STORE + "/backups", self.ftp.dirs)
        self.assertEqual(set(self.ftp.checked_entries), {(h, p) for h in prune.DEPLOY["DOMAINS"] for p in ("", prune.MARKER)})

    def test_extra_file_and_original_tree_preserved(self):
        self.ftp.files[self.old + "/backup.sql"] = b"must stay"
        before = self.ftp.files.copy()
        self.maintain()
        self.assertEqual(before, self.ftp.files)

    def test_unavailable_or_different_fallback(self):
        self.ftp.files[self.previous + "/index.html"] = b"changed"
        before = self.ftp.files.copy()
        self.maintain()
        self.assertEqual(before, self.ftp.files)

    def test_nonregular_member_and_existing_retirement_slot(self):
        listing = self.ftp.mlsd
        def linked(folder, facts):
            for name, metadata in listing(folder, facts):
                if folder == self.old and name == "gratis-lernen":
                    metadata = {"type": "OS.unix=slink"}
                yield name, metadata
        before = self.ftp.files.copy()
        with patch.object(self.ftp, "mlsd", side_effect=linked):
            self.maintain()
        self.assertEqual(before, self.ftp.files)
        self.ftp.dirs.add(self.old + ".retiring")
        with self.assertRaisesRegex(ValueError, "already occupied"):
            self.maintain()
        self.assertIn(self.old + ".retiring", self.ftp.dirs)
        self.assertEqual(before, self.ftp.files)

    def test_change_during_rename_restores_tree_before_deletion(self):
        rename = self.ftp.rename
        def change(old, new):
            rename(old, new)
            if old == self.old:
                self.ftp.files[new + "/unrelated.txt"] = b"leave in place"
        before = self.ftp.files.copy()
        with patch.object(self.ftp, "rename", side_effect=change), self.assertRaises(prune.DifferentTree):
            self.maintain()
        self.assertEqual(self.ftp.files, {**before, self.old + "/unrelated.txt": b"leave in place"})

    def test_missing_recovery_zip_and_unbound_main(self):
        self.catalog.pop(0)
        before = self.ftp.files.copy()
        self.maintain()
        self.assertEqual(before, self.ftp.files)
        self.catalog.pop()
        with self.assertRaisesRegex(ValueError, "Active release"):
            self.maintain()
        self.assertEqual(before, self.ftp.files)

    def test_active_config_marker_and_existing_lock(self):
        baseline = self.ftp.files[".htaccess"]
        self.ftp.files[".htaccess"] = baseline.replace(b"RewriteEngine On", b"RewriteEngine Off")
        with self.assertRaisesRegex(ValueError, "configuration"):
            self.maintain()
        self.ftp.files[".htaccess"] = baseline
        self.ftp.dirs.add(prune.STORE + "/release-lock")
        with self.assertRaises(FileExistsError):
            self.maintain()
        self.assertIn(prune.STORE + "/release-lock", self.ftp.dirs)

    def test_changed_artifact_and_live_site_stay_closed(self):
        archive = self.folder / "1/gratis-lernen.de.zip"
        archive.write_bytes(archive.read_bytes() + b"trailing bytes")
        with self.assertRaisesRegex(ValueError, "digest changed"):
            self.maintain()
        with patch.object(self.ftp, "public", return_value=b"other site"), self.assertRaisesRegex(ValueError, "Live domain"):
            self.maintain()
        self.assertIn(self.old, self.ftp.dirs)

    def test_reconstruct_failed_retirement(self):
        original = self.ftp.delete
        def fail(name):
            if name.endswith("/gratis-lernen/index.html"):
                raise OSError("fixture interruption")
            original(name)
        before = self.ftp.files.copy()
        with patch.object(self.ftp, "delete", side_effect=fail), self.assertRaises(OSError):
            self.maintain()
        self.assertEqual(before, self.ftp.files)
        self.assertIn(self.old, self.ftp.dirs)
        self.assertNotIn(self.old + ".retiring", self.ftp.dirs)


if __name__ == "__main__":
    unittest.main()
