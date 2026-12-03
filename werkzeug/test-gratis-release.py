"""Local release and rollback checks with an in-memory FTP/HTTPS host."""
import io
from email.message import Message
from pathlib import Path, PurePosixPath
import re
import runpy
import subprocess
import tempfile
import unittest
from unittest.mock import patch
from urllib.response import addinfourl

MOD = runpy.run_path(str(Path(__file__).with_name("deploy-gratis-lernen.py")))["deploy"].__globals__
REV = "a" * 64
MARKER = MOD["PACKER"]["MARKER"]
FILES = {"index.html":b"new",MARKER:b"release","gratis-lernen/index.html":b"game","gratis-lernen/ui.mjs":b"export {}",
         "gratis-lernen/atlas.css":b"body{}","gratis-lernen/wallet-directory.mjs":b"export {}",
         "offline-worker.js":b"worker","eltern/index.html":b"parent","gratis-lernen/.htaccess":b"AddType text/javascript .mjs\n"}


class Fixture:
    def __init__(self):
        self.files = {"index.html":b"original", "index.htm":b"legacy entry"}
        self.dirs = {"."}
        self.events = []
        self.bad_public = None
        self.checked_entries = []
        self.missing_policy = None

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

    def public(self,path,host="gratis-lernen.de",limit=None,*,canonical_entry=False):
        _,current=MOD["parse_config"](self.files.get(".htaccess"))
        if canonical_entry:
            self.checked_entries.append((host, path))
            if (host, path) == self.missing_policy:
                raise ValueError("Missing cache revalidation")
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
    def test_domain_checks_relative_deck_images_in_stylesheets(self):
        files = {"gratis-lernen/room.css": b'body{background:url("./cabin.webp")}'}
        with self.assertRaisesRegex(ValueError, "gratis-lernen/cabin.webp"):
            MOD["PACKER"]["verify_local_links"](files)
        files["gratis-lernen/cabin.webp"] = b"image fixture"
        MOD["PACKER"]["verify_local_links"](files)

    def test_domain_entry_versions_assets_without_changing_offline_source(self):
        source=b'<link href="./atlas.css"><script src="./ui.mjs"></script>'
        expected=(b'<link href="./gratis-lernen/atlas.css?edition='+b"a"*40
                  +b'"><script src="./gratis-lernen/ui.mjs?edition='+b"a"*40+b'"></script>')
        self.assertEqual(MOD["PACKER"]["domain_entry"](source,"a"*40), expected)
        self.assertEqual(source,b'<link href="./atlas.css"><script src="./ui.mjs"></script>')
        with self.assertRaisesRegex(ValueError,"source commit"):
            MOD["PACKER"]["domain_entry"](source,"bad")

    def test_exact_git_source_on_checkout_with_different_line_endings(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            def git(*args):
                return subprocess.check_output(["git",*args],cwd=root)
            git("init","-q")
            git("config","core.autocrlf","false")
            (root/".gitattributes").write_bytes(b"lesson.txt text eol=crlf\n")
            (root/"lesson.txt").write_bytes(b"course\r\n")
            git("add","--",".gitattributes","lesson.txt")
            git("-c","user.name=Local test","-c","user.email=test@example.invalid","commit","-qm","fixture")
            revision = git("rev-parse","HEAD").decode().strip()
            source = {"sourceState":"COMMIT","sourceCommit":revision}
            self.assertEqual(git("status","--porcelain").strip(), b"")
            files={"lesson.txt":b"course\n"}
            MOD["check_source"](files, list(files), source, root)
            for other in (b"course\r\n", b"course \n"):
                with self.assertRaisesRegex(ValueError,"Git source"):
                    MOD["check_source"]({"lesson.txt":other},list(files),source,root)

    def test_clean_windows_package_rebuilds_offline_hashes_from_git(self):
        packer = MOD["PACKER"]
        names = ["gratis-lernen/lesson.txt", packer["WORKER"], "expedition.js",
                 "ath/kursanfang/leviathan-klasse.sh", "ath/quest/README.md",
                 "ath/quest/animation.sh", "ath/quest/werkstatt.sh"]
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            subprocess.run(["git", "init", "-q"], cwd=root, check=True)
            (root / ".gitattributes").write_bytes(b"* text eol=crlf\n")
            for name in names:
                dest = root / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(b"course\r\n")
            subprocess.run(["git", "add", "."], cwd=root, check=True)
            subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                            "commit", "-qm", "test"], cwd=root, check=True)
            files, manifest = packer["committed_edition"](names, "HEAD", root)
            self.assertEqual((root / names[0]).read_bytes(), b"course\r\n")
            self.assertEqual(files[names[0]], b"course\n")
            self.assertEqual(packer["worker_source"](files[packer["WORKER"]],
                             packer["offline_index"](files)["id"]), b"course\n")
            packer["check_offline"](files, manifest)
            with self.assertRaisesRegex(ValueError, "offline index"):
                packer["check_offline"]({**files, names[0]: b"course\r\n"}, manifest)

    def test_worker_binding_matches_only_its_exact_offline_edition(self):
        packer = MOD["PACKER"]
        template = b'"use strict";\n// worker source\r\n'
        published = packer["worker_binding"](REV) + template
        self.assertEqual(packer["worker_source"](published, REV), template)
        for invalid in (template, b" " + published, packer["worker_binding"]("b" * 64) + template):
            with self.assertRaisesRegex(ValueError, "not bound"):
                packer["worker_source"](invalid, REV)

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
        self.assertCountEqual(ftp.checked_entries, [(host, path) for host in MOD["DOMAINS"]
                                                    for path in ("", "index.htm", "index.html",MARKER,
                                                                 "gratis-lernen/ui.mjs", "gratis-lernen/atlas.css",
                                                                 "gratis-lernen/wallet-directory.mjs")])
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

    def test_missing_policy_on_www_alias_restores_previous_edition(self):
        ftp = Fixture()
        self.route(ftp)
        previous = ftp.files[".htaccess"]
        ftp.missing_policy = ("www.gratis-lernen.de", "index.htm")
        with patch.dict(MOD, public=ftp.public), self.assertRaisesRegex(ValueError, "cache revalidation"):
            MOD["deploy"](ftp, FILES, "b" * 64, MOD["EMPTY_SHA"], "activate")
        self.assertEqual(ftp.files[".htaccess"], previous)
        self.assertEqual(ftp.public("index.htm"), b"new")

    def test_missing_module_cache_policy_restores_previous_edition(self):
        ftp=Fixture()
        self.route(ftp)
        previous=ftp.files[".htaccess"]
        ftp.missing_policy=("gratis-lernen.de", "gratis-lernen/ui.mjs")
        with patch.dict(MOD,public=ftp.public),self.assertRaisesRegex(ValueError,"cache revalidation"):
            MOD["deploy"](ftp,FILES,"b"*64,MOD["EMPTY_SHA"],"activate")
        self.assertEqual(ftp.files[".htaccess"],previous)

    def test_browser_url_requires_unqualified_revalidation_in_response(self):
        for path in ("", "gratis-lernen/ui.mjs"):
            url = "https://gratis-lernen.de/" + path
            for values, expected in (([], False), (["max-age=600"], False),
                                 (['no-cache="Set-Cookie"'], False),
                                 (["private", "No-Cache, no-transform"], True)):
                with self.subTest(path=path,values=values), patch("urllib.request.build_opener") as opener:
                    headers = Message()
                    if path.endswith(".mjs"):
                        headers.add_header("Content-Type", "text/javascript")
                    for value in values:
                        headers.add_header("Cache-Control", value)
                    opener.return_value.open.return_value = addinfourl(io.BytesIO(b"page"), headers, url, 200)
                    if expected:
                        self.assertEqual(MOD["public"](path, canonical_entry=True), b"page")
                    else:
                        with self.assertRaisesRegex(ValueError, "cache revalidation"):
                            MOD["public"](path, canonical_entry=True)
                    request = opener.return_value.open.call_args.args[0]
                    self.assertEqual(request.full_url, url)
                    self.assertIsNone(request.get_header("Cache-control"))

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
