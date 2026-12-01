"""Local release and rollback checks with an in-memory FTP/HTTPS host."""
import io
from pathlib import Path, PurePosixPath
import re
import runpy
import subprocess
import tempfile
import unittest
from unittest.mock import patch

MOD = runpy.run_path(str(Path(__file__).with_name("deploy-gratis-lernen.py")))["deploy"].__globals__
REV = "a" * 64
MARKER = MOD["PACKER"]["MARKER"]
FILES = {"index.html":b"new",MARKER:b"release","gratis-lernen/index.html":b"game","gratis-lernen/ui.mjs":b"export {}",
         "offline-worker.js":b"worker","eltern/index.html":b"parent","gratis-lernen/.htaccess":b"AddType text/javascript .mjs\n"}


class Fixture:
    def __init__(self):
        self.files = {"index.html":b"original", "index.htm":b"legacy entry"}
        self.dirs = {"."}
        self.events = []
        self.bad_public = None

    def mlsd(self, folder, facts):
        for path, kind in [(p,"dir") for p in self.dirs if p!="."] + [(p,"file") for p in self.files]:
            p=PurePosixPath(path)
            if str(p.parent)==folder:
                yield p.name, {"type":kind}

    def mkd(self, name):
        self.events.append(("mkdir",name))
        if name in self.dirs:
            raise FileExistsError(name)
        self.dirs.add(name)

    def rmd(self,name):
        self.dirs.remove(name)

    def retrbinary(self, command, consume):
        consume(self.files[command.removeprefix("RETR ")])

    def storbinary(self,command,stream):
        name=command.removeprefix("STOR ")
        self.events.append(("upload",name))
        self.files[name]=stream.read()

    def rename(self, old, new):
        self.events.append(("rename",new))
        self.files[new] = self.files.pop(old)

    def delete(self,name):
        del self.files[name]

    def public(self,path,host="gratis-lernen.de",limit=None):
        _,current=MOD["parse_config"](self.files.get(".htaccess"))
        if current and path==self.bad_public:
            return b"mismatch"
        if current and path == "index.htm":
            # Use the deployed root rule, so an uncovered old alias serves the old file.
            entry_pattern = re.search(rb"RewriteRule (\S+) \S+/index\.html \[END\]", self.files[".htaccess"])[1]
            if re.fullmatch(entry_pattern, path.encode()):
                path = "index.html"
        if path=="" or path in FILES:
            path = (MOD["STORE"] + "/" + current + "/" if current else "") + (path or "index.html")
        if path.endswith("/freigabeprobe"):
            path = path.rsplit("/",1)[0]+"/index.html"
        return self.files[path]


class ReleaseTest(unittest.TestCase):
    def test_exact_git_source_on_checkout_with_different_line_endings(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            def git(*args):
                return subprocess.check_output(["git",*args],cwd=root)
            git("init","-q")
            git("config","core.autocrlf","false")
            (root/"lesson.txt").write_bytes(b"course\n")
            git("add","--","lesson.txt")
            git("-c","user.name=Local test","-c","user.email=test@example.invalid","commit","-qm","fixture")
            revision = git("rev-parse","HEAD").decode().strip()
            source = {"sourceState":"COMMIT","sourceCommit":revision}
            (root/"lesson.txt").write_bytes(b"course\r\n")
            files={"lesson.txt":b"course\n"}
            MOD["check_source"](files, list(files), source, root)
            for other in (b"course\r\n", b"course \n"):
                with self.assertRaisesRegex(ValueError,"Git source"):
                    MOD["check_source"]({"lesson.txt":other},list(files),source,root)

    def route(self,ftp,action="activate",baseline=None):
        with patch.dict(MOD,public=ftp.public):
            MOD["deploy"](ftp,FILES,REV,baseline or MOD["EMPTY_SHA"],action)

    def test_existing_rules_precede_edition_and_live_checks_succeed(self):
        ftp=Fixture()
        original=b"Options -Indexes\r\n"
        ftp.files[".htaccess"]=original
        self.route(ftp,baseline=MOD["digest"](original))
        baseline,revision=MOD["parse_config"](ftp.files[".htaccess"])
        self.assertEqual((baseline,revision),(original,REV))
        self.assertTrue(ftp.files[".htaccess"].startswith(original))
        self.assertEqual(ftp.files["index.html"],b"original")
        self.assertEqual(ftp.public(""),b"new")
        self.assertEqual(ftp.public("index.htm"),b"new")
        self.assertEqual(ftp.files["index.htm"],b"legacy entry")
        self.assertFalse(any("proof-" in x or ".ht-halveth-" in x for x in ftp.files))

    def test_failed_live_result_rolls_back_first_and_later_activation(self):
        for original in (None,b"Options -Indexes"):
            with self.subTest(original=original):
                ftp=Fixture()
                if original is not None: ftp.files[".htaccess"]=original
                ftp.bad_public=MARKER
                with self.assertRaisesRegex(ValueError,"Live readback"):
                    self.route(ftp,baseline=MOD["digest"](original or b""))
                self.assertEqual(ftp.files.get(".htaccess"),original)
                self.assertEqual(ftp.public(""),b"original")

    def test_read_only_plan_and_staging_do_not_switch_site(self):
        ftp=Fixture()
        self.route(ftp,"plan")
        self.assertFalse(ftp.events)
        self.route(ftp,"stage")
        self.assertNotIn(".htaccess",ftp.files)
        self.assertEqual(ftp.public(""),b"original")
        self.route(ftp)
        self.route(ftp)
        self.assertEqual(sum(event==("rename",".htaccess") for event in ftp.events),1)

    def test_unapproved_baseline_and_wrong_www_stop_before_writing(self):
        ftp=Fixture()
        ftp.files[".htaccess"]=b"Existing service policy"
        with self.assertRaisesRegex(ValueError,"approved baseline"):
            self.route(ftp)
        self.assertFalse(ftp.events)
        del ftp.files[".htaccess"]
        pub=ftp.public
        ftp.public=lambda path,host: b"other" if host.startswith("www.") else pub(path,host)
        with self.assertRaisesRegex(ValueError,"live domain"):
            self.route(ftp)
        self.assertFalse(ftp.events)

    def test_failed_domain_proof_removes_only_challenge(self):
        ftp=Fixture()
        pub=ftp.public
        ftp.public=lambda path,host,*args: b"different" if "proof-" in path else pub(path,host,*args)
        with self.assertRaisesRegex(ValueError,"root of both"):
            self.route(ftp)
        self.assertEqual(ftp.files,{"index.html":b"original", "index.htm":b"legacy entry"})
        self.assertEqual(ftp.dirs,{"."})


if __name__=="__main__":
    unittest.main()
