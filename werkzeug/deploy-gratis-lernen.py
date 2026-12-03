"""Verify and switch one static learning edition on its ALL-INKL webspace."""
import argparse
import ftplib
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import runpy
import secrets
import ssl
import subprocess
import sys
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PACKER = runpy.run_path(str(ROOT / "werkzeug/package-gratis-lernen.py"))
DOMAINS = ("gratis-lernen.de", "www.gratis-lernen.de")
ENTRY_PATHS = ("", "index.htm", "index.html")
STORE = "halveth-lernen-releases"
BEGIN = b"\n# BEGIN HALVETH GRATIS-LERNEN 1\n"
END = b"# END HALVETH GRATIS-LERNEN 1\n"
MAX_SIZE = 8 * 1024 * 1024
SHA = re.compile(r"[a-f0-9]{64}")
EMPTY_SHA = hashlib.sha256(b"").hexdigest()


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def check_source(files, names, source, root=ROOT):
    local_match = all((root / name).read_bytes() == files[name] for name in names)
    if source["sourceState"] == "BASE_WITH_LOCAL_CHANGES":
        if not local_match:
            raise ValueError("This local edition differs from the current worktree.")
        return
    revision = source["sourceCommit"]
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=root)
    if local_match and git("rev-parse","HEAD").decode().strip() == revision and not git("status","--porcelain").strip():
        return
    # A Windows checkout may legitimately use CRLF while the published GitHub
    # artifact contains LF. Compare the entire set to the named Git objects;
    # permitting per-file newline normalization would also admit mixed editions.
    for name in names:
        ref = revision + ":" + name
        if int(git("cat-file","-s",ref)) != len(files[name]) or git("cat-file","blob",ref) != files[name]:
            raise ValueError("Archive differs from its declared Git source: " + name)


def archive_files(path, expected, commit):
    if path.stat().st_size > 96 * 1024 * 1024 or not SHA.fullmatch(expected) or digest(path.read_bytes()) != expected:
        raise ValueError("Archive SHA-256 or size mismatch.")
    names = json.loads(subprocess.check_output(
        ["node", "-e", "process.stdout.write(JSON.stringify(require('./werkzeug/gratis-files')))"], cwd=ROOT, text=True))
    allowed = set(names) | {"index.html", "offline-worker.js", "gratis-lernen/.htaccess", PACKER["MARKER"], PACKER["OFFLINE"]}
    with zipfile.ZipFile(path) as archive:
        items = archive.infolist()
        if (len(items) != len(allowed) or {i.filename for i in items} != allowed
                or any(i.file_size > MAX_SIZE for i in items) or sum(i.file_size for i in items) > 96 * 1024 * 1024):
            raise ValueError("Archive does not match the edition allowlist.")
        files = {name: archive.read(name) for name in sorted(allowed)}
    PACKER["check_offline"]({n:files[n] for n in names}, files[PACKER["OFFLINE"]])
    if files["offline-worker.js"] != files["gratis-lernen/offline-worker.js"]:
        raise ValueError("Domain offline worker differs from the source.")
    marker = json.loads(files[PACKER["MARKER"]])
    entry = PACKER["domain_entry"](files["gratis-lernen/index.html"], marker["sourceCommit"])
    if files["index.html"] != entry or files["gratis-lernen/.htaccess"] != b"AddType text/javascript .mjs\n":
        raise ValueError("Unexpected domain entry or Apache configuration.")
    source = {"sourceCommit": marker["sourceCommit"], "sourceState": marker["sourceState"]}
    if not re.fullmatch(r"[a-f0-9]{40}", source["sourceCommit"]) or source["sourceState"] not in {"COMMIT", "BASE_WITH_LOCAL_CHANGES"}:
        raise ValueError("Unrecognized source identity.")
    if commit and source != {"sourceCommit": commit, "sourceState": "COMMIT"}:
        raise ValueError("Domain edition is not the selected clean commit.")
    worker = PACKER["WORKER"]
    binding = PACKER["worker_binding"](json.loads(files[PACKER["OFFLINE"]])["id"])
    if not files[worker].startswith(binding):
        raise ValueError("Offline worker is not bound to this edition.")
    check_source({**files, worker: files[worker][len(binding):]}, names, source)
    payload = {name: data for name, data in files.items() if name != PACKER["MARKER"]}
    if PACKER["release_marker"](payload, source, "domain") != files[PACKER["MARKER"]]:
        raise ValueError("Public release marker does not bind this archive.")
    return files


class PrivateFTP(ftplib.FTP_TLS):
    """Some ALL-INKL servers require TLS session reuse on passive data sockets."""
    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        try:
            return self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session), size
        except BaseException:
            conn.close()
            raise


def connect(cfg):
    if not re.fullmatch(r"[a-z0-9-]+\.kasserver\.com", cfg["host"]):
        raise ValueError("Invalid ALL-INKL FTPS hostname.")
    directory = cfg["directory"]
    if not re.fullmatch(r"/(?:[A-Za-z0-9._-]+/?)?", directory) and not re.fullmatch(r"/(?:[A-Za-z0-9._-]+/)+[A-Za-z0-9._-]+/?", directory):
        raise ValueError("Invalid domain folder.")
    if set(directory.split("/")) & {".", ".."} or not cfg["login"] or not cfg["password"] or any(c in cfg["login"]+cfg["password"] for c in "\r\n"):
        raise ValueError("Invalid FTPS profile.")
    context = ssl.create_default_context()
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    ftp = PrivateFTP(context=context, timeout=35)
    try:
        ftp.connect(cfg["host"], 21)
        ftp.login(cfg["login"], cfg["password"])
        ftp.prot_p()
        ftp.set_pasv(True)
        ftp.cwd(directory)
    except BaseException:
        ftp.close()
        raise
    return ftp


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def public(path, host=DOMAINS[0], limit=MAX_SIZE, *, canonical_entry=False):
    if host not in DOMAINS:
        raise ValueError("Unexpected HTTPS hostname.")
    url = f"https://{host}/{path}"
    headers = {"Accept-Encoding": "identity"}
    if not canonical_entry:
        url += "?edition-check=" + secrets.token_hex(12)
        headers["Cache-Control"] = "no-cache"
    request = urllib.request.Request(url, headers=headers)
    with urllib.request.build_opener(NoRedirect()).open(request, timeout=35) as response:
        data = response.read(limit + 1)
        if len(data) > limit or response.status != 200:
            raise ValueError("HTTPS verification failed.")
        if canonical_entry:
            directives = ",".join(response.headers.get_all("Cache-Control", [])).lower().split(",")
            if not any(directive.strip() == "no-cache" for directive in directives):
                raise ValueError(f"Missing cache revalidation on https://{host}/{path}")
        if path.endswith(".mjs") and response.headers.get_content_type() not in {"text/javascript","application/javascript"}:
            raise ValueError("Host returned an invalid JavaScript content type.")
        return data


def read(ftp, path):
    data = bytearray()
    def add(chunk):
        if len(data) + len(chunk) > MAX_SIZE:
            raise ValueError("Remote file exceeds the edition limit.")
        data.extend(chunk)
    ftp.retrbinary("RETR " + path, add)
    return bytes(data)


def kind(ftp, path):
    p = PurePosixPath(path)
    return next((facts.get("type") for name, facts in ftp.mlsd(str(p.parent), facts=["type"]) if name == p.name), None)


def existing(ftp, path):
    flag = kind(ftp, path)
    if flag is None:
        return None
    if flag != "file":
        raise ValueError("Release path is not a regular file.")
    return read(ftp, path)


def mkdir(ftp, path, known):
    if path in known or path == ".":
        return
    mkdir(ftp, str(PurePosixPath(path).parent), known)
    flag = kind(ftp, path)
    if flag is None:
        ftp.mkd(path)
    elif flag != "dir":
        raise ValueError("Release directory collides with an existing entry.")
    known.add(path)


def put(ftp, name, data, expected):
    # Temporary .ht* files are hidden by the Apache web server. RNTO commits
    # only a complete read-back; unsupported atomic replacement fails closed.
    tmp = str(PurePosixPath(name).parent / (".ht-halveth-" + secrets.token_hex(16)))
    if kind(ftp,tmp) is not None:
        raise ValueError("Temporary release slot already exists.")
    try:
        ftp.storbinary("STOR " + tmp, io.BytesIO(data))
        if read(ftp,tmp) != data or existing(ftp,name) != expected:
            raise ValueError("Concurrent change or incomplete upload.")
        ftp.rename(tmp,name)
    finally:
        if kind(ftp,tmp) == "file":
            ftp.delete(tmp)


def parse_config(data):
    blob = data or b""
    if BEGIN not in blob and END not in blob:
        return blob, None
    if blob.count(BEGIN) != 1 or blob.count(END) != 1 or not blob.endswith(END):
        raise ValueError("Ambiguous existing Apache configuration.")
    baseline, managed = blob.split(BEGIN,1)
    match = re.match(rb"# release ([0-9a-f]{64})\n", managed)
    if not match:
        raise ValueError("Unrecognized learning release reference.")
    return baseline, match[1].decode()


def config(revision, baseline, files):
    if not SHA.fullmatch(revision):
        raise ValueError("Invalid release identity.")
    prefix = f"{STORE}/{revision}"
    # Existing access controls/redirects execute first. Each new rule is
    # restricted to the two independently proved HTTPS virtual hosts.
    gate = "RewriteCond %{HTTPS} =on\nRewriteCond %{HTTP_HOST} ^(?:www\\.)?gratis-lernen\\.de(?::443)?$ [NC]\n"
    dirs = sorted({name.split("/")[0] for name in files if "/" in name})
    root_files = sorted(name for name in files if "/" not in name and name!="index.html")
    labels = "|".join(re.escape(n) for n in dirs)
    flat = "|".join(re.escape(n) for n in root_files)
    section = f"# release {revision}\nRewriteEngine On\n"
    # All public files have stable URLs, so every domain response must revalidate.
    # Merge preserves any stricter cache policy supplied by the existing host.
    section += (
        "<IfModule mod_headers.c>\n"
        'Header always merge Cache-Control "no-cache" '
        '"expr=%{HTTPS} == \'on\' && req(\'Host\') =~ m#^(?:www[.])?gratis-lernen[.]de(?::443)?$#i'
        '"\n'
        "</IfModule>\n"
    )
    section += gate + f"RewriteRule ^(?:index\\.html?)?$ {prefix}/index.html [END]\n"
    section += gate + f"RewriteRule ^({labels})/?$ {prefix}/$1/index.html [END]\n"
    section += gate + f"RewriteRule ^((?:{labels})/.+|{flat})$ {prefix}/$1 [END]\n"
    return baseline + BEGIN + section.encode() + END


def bind(ftp, config_before, baseline_hash, *, challenge):
    baseline, current = parse_config(config_before)
    if not SHA.fullmatch(baseline_hash) or digest(baseline) != baseline_hash:
        raise ValueError("Existing domain configuration differs from the approved baseline SHA-256.")
    target = f"{STORE}/{current}/index.html" if current else "index.html"
    entry = existing(ftp,target)
    if not entry or any(public("",host) != entry for host in DOMAINS):
        raise ValueError("Existing FTPS directory does not match the two live domain entries.")
    if challenge:
        name = "halveth-release-proof-" + secrets.token_hex(16) + ".txt"
        token = secrets.token_bytes(32).hex().encode()
        if kind(ftp,name) is not None:
            raise ValueError("Random proof path already exists.")
        try:
            ftp.storbinary("STOR "+name,io.BytesIO(token))
            if any(public(name,host,128) != token for host in DOMAINS):
                raise ValueError("The FTP directory is not the service root of both domains.")
        finally:
            if existing(ftp,name) == token:
                ftp.delete(name)
    return baseline, current


def stage(ftp, files, revision):
    prefix = f"{STORE}/{revision}"
    test_rule = b"RewriteEngine On\nRewriteRule ^freigabeprobe$ index.html [END]\n"
    known = set()
    for name, payload in {**files,".htaccess":test_rule}.items():
        target = prefix + "/" + name
        mkdir(ftp,str(PurePosixPath(target).parent),known)
        old = existing(ftp,target)
        if old is None:
            put(ftp,target,payload,None)
        elif old != payload:
            raise ValueError("An existing file at this immutable release differs: "+name)
    if public(prefix + "/freigabeprobe") != files["index.html"]:
        raise ValueError("The web host does not apply the required Apache rule.")
    for name, payload in files.items():
        if not name.endswith("/.htaccess") and public(prefix+"/"+name) != payload:
            raise ValueError("Staging HTTP readback differs: "+name)


def deploy(ftp, files, revision, baseline_hash, action):
    previous = existing(ftp,".htaccess")
    if action=="plan":
        baseline, _ = parse_config(previous)
        bind(ftp,previous,digest(baseline),challenge=False)
        print("Read-only verification passed. Existing baseline SHA-256:",digest(baseline))
        return
    baseline, current = bind(ftp,previous,baseline_hash,challenge=True)
    original_entry = read(ftp, f"{STORE}/{current}/index.html" if current else "index.html")
    mkdir(ftp,STORE,set())
    lock = STORE+"/release-lock"
    ftp.mkd(lock)
    try:
        if existing(ftp,".htaccess") != previous:
            raise ValueError("The current entry changed while acquiring the domain release lock.")
        stage(ftp,files,revision)
        if action=="stage":
            return
        live = config(revision,baseline,files)
        if previous != live:
            put(ftp,".htaccess",live,previous)
        try:
            checked = (*ENTRY_PATHS, PACKER["MARKER"], "gratis-lernen/ui.mjs",
                       "gratis-lernen/atlas.css", "gratis-lernen/wallet-directory.mjs",
                       "offline-worker.js", "eltern/index.html")
            revalidate = set(checked) - {"offline-worker.js", "eltern/index.html"}
            for path in checked:
                name = "index.html" if path in ("", "index.htm") else path
                for host in DOMAINS:
                    if public(path, host, canonical_entry=path in revalidate) != files[name]:
                        raise ValueError("Live readback differs after switching: /"+path)
        except Exception:
            if previous != live and existing(ftp,".htaccess")==live:
                if previous is None:
                    ftp.delete(".htaccess")
                else:
                    put(ftp,".htaccess",previous,live)
                if existing(ftp,".htaccess") != previous or any(public("",host) != original_entry for host in DOMAINS):
                    raise ValueError("Rollback could not be verified against the previous HTTPS entry.")
            raise
        print("Verified HTTPS entries, release marker and static modules. Previous edition:", current or "original")
    finally:
        ftp.rmd(lock)


def main(args, profile):
    files = archive_files(args.zip, args.sha256, args.commit)
    if args.action == "check":
        print("Verified",len(files),"archive entries and the source-bound release marker.")
        return
    with connect(profile()) as ftp:
        deploy(ftp, files, args.sha256, args.baseline, args.action)


def arguments():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("check","plan","stage","activate"))
    parser.add_argument("zip", type=Path)
    parser.add_argument("sha256")
    parser.add_argument("--commit")
    parser.add_argument("--baseline", default=EMPTY_SHA)
    return parser.parse_args()


if __name__=="__main__":
    def profile():
        if os.environ.get("GRATIS_FTPS_ACCOUNT_SCOPE") != "gratis-lernen.de-only":
            raise ValueError("The deployment requires a domain-scoped FTP account.")
        return {key:os.environ["GRATIS_FTPS_"+name] for key,name in
                {"host":"HOST","login":"LOGIN","password":"PASSWORD","directory":"DIRECTORY"}.items()}
    try:
        main(arguments(),profile)
    except Exception as exc:
        # Provider messages can contain account names or paths.
        print("Deployment stopped:",type(exc).__name__,file=sys.stderr)
        if isinstance(exc, ValueError):
            print(str(exc),file=sys.stderr)
        sys.exit(1)
