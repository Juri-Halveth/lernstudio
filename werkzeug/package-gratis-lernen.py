"""Package the verified public learning edition for the gratis-lernen.de document root."""
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import urljoin, urlsplit
import zipfile

ROOT = Path(__file__).resolve().parents[1]
MARKER = "gratis-lernen/release.json"
OFFLINE = "gratis-lernen/offline-edition.json"


def release_marker(files, source, layout):
    rows = [[name, hashlib.sha256(files[name]).hexdigest(), len(files[name])] for name in sorted(files)]
    inventory = json.dumps(rows, separators=(",", ":"), ensure_ascii=True).encode()
    value = {"schema": "halveth.learning-release.v1", "repository": "Juri-Halveth/lernstudio",
             "layout": layout, **source, "indexSha256": hashlib.sha256(files["index.html"]).hexdigest(),
             "editionSha256": hashlib.sha256(inventory).hexdigest(), "fileCount": len(files)}
    return (json.dumps(value, indent=2) + "\n").encode()


def source_state():
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()
    commit = git("rev-parse", "HEAD")
    if not re.fullmatch(r"[a-f0-9]{40}", commit) or os.getenv("GITHUB_SHA", commit) != commit:
        raise ValueError("The Git checkout does not match the declared source commit")
    dirty = git("status", "--porcelain", "--untracked-files=normal")
    return {"sourceCommit": commit, "sourceState": "BASE_WITH_LOCAL_CHANGES" if dirty else "COMMIT"}

class LinkedAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        attribute = {"a": "href", "link": "href", "script": "src", "img": "src"}.get(tag)
        if attribute and (url := dict(attrs).get(attribute)):
            self.urls.append(url)


def verify_local_links(files):
    for name, content in files.items():
        if name.endswith(".html"):
            parser = LinkedAssets()
            parser.feed(content.decode("utf-8"))
            links = parser.urls
        elif name.endswith(".mjs"):
            links = re.findall(r"""\b(?:from\s+|import\s*\(\s*|import\s+)['"](\.[^'"]+)['"]""",
                               content.decode("utf-8"))
        else:
            continue
        for link in links:
            if link.startswith("#") or urlsplit(link).scheme or link.startswith("//"):
                continue
            target = urlsplit(urljoin("https://gratis-lernen.de/" + name, link)).path.lstrip("/")
            if not target or target.endswith("/"):
                target += "index.html"
            if target not in files:
                raise ValueError(f"Domain package is missing {target} linked from {name}")


def check_offline(files, offline_bytes):
    offline = json.loads(offline_bytes)
    entries = [[name.removeprefix("gratis-lernen/"), hashlib.sha256(files[name]).hexdigest(), len(files[name])]
               for name in sorted(files) if name.startswith("gratis-lernen/") and name != "gratis-lernen/offline-worker.js"]
    entries.insert(0, ["../expedition.js", hashlib.sha256(files["expedition.js"]).hexdigest(), len(files["expedition.js"])])
    if (offline.get("schema") != "gratis-lernen/offline/v1" or offline.get("assets") != entries
            or offline.get("id") != hashlib.sha256(json.dumps(entries, separators=(",", ":")).encode()).hexdigest()):
        raise ValueError("The offline index is stale or does not bind exactly the learning assets")


def build(output):
    allowed = json.loads(subprocess.check_output(
        ["node", "-e", "process.stdout.write(JSON.stringify(require('./werkzeug/gratis-files')))"],
        cwd=ROOT, text=True))
    if len(allowed) != len(set(allowed)):
        raise ValueError("Duplicate domain file in release list")
    files = {}
    for name in allowed:
        if not re.fullmatch(r"[a-zA-Z0-9._-]+(?:/[a-zA-Z0-9._-]+)*", name) or set(name.split("/")) & {".", ".."}:
            raise ValueError(f"Invalid release name: {name}")
        source = (ROOT / name).read_bytes()
        if source != (ROOT / "dist" / name).read_bytes():
            raise ValueError(f"Stale public build for {name}; run npm run build")
        files[name] = source

    offline_bytes = (ROOT / "dist" / OFFLINE).read_bytes()
    check_offline(files, offline_bytes)
    files[OFFLINE] = offline_bytes
    revision = source_state()
    for folder in ("website", "dist"):
        root = ROOT / folder
        if any((root / name).read_bytes() != content for name, content in files.items()):
            raise ValueError(f"{folder} differs from the verified learning edition")
        (root / MARKER).write_bytes(release_marker({**files, "index.html": (root / "index.html").read_bytes()}, revision, "pages"))

    # Keep hash-only navigation at the domain root. Modules use import.meta.url
    # for their own data; ../ath and ../big-bang resolve in both URL layouts.
    page = files["gratis-lernen/index.html"].decode("utf-8")
    files["index.html"] = re.sub(r'(\b(?:src|href)=")\./(?!\.)', r'\1./gratis-lernen/', page).encode()
    files["gratis-lernen/.htaccess"] = b"AddType text/javascript .mjs\n"
    files["offline-worker.js"] = files["gratis-lernen/offline-worker.js"]
    files[MARKER] = release_marker(files, revision, "domain")
    verify_local_links(files)
    output.parent.mkdir(exist_ok=True, parents=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as handle:
        temp = Path(handle.name)
    try:
        with zipfile.ZipFile(temp, "w") as archive:
            for name in sorted(files):
                entry = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, files[name], compress_type=zipfile.ZIP_DEFLATED)
        with zipfile.ZipFile(temp) as archive:
            if archive.testzip() or set(archive.namelist()) != set(files):
                raise ValueError("Domain ZIP failed readback")
        digest = hashlib.file_digest
        with temp.open("rb") as stream:
            result = digest(stream, "sha256").hexdigest()
        if output.exists():
            with output.open("rb") as stream:
                if digest(stream, "sha256").hexdigest() != result:
                    raise FileExistsError(f"Different ZIP already exists; choose a fresh destination: {output}")
        else:
            os.link(temp, output)
        print(f"{output}: {len(files)} domain files · SHA-256 {result}")
    finally:
        temp.unlink(missing_ok=True)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        raise SystemExit("Usage: python werkzeug/package-gratis-lernen.py [new-output.zip]")
    build(Path(sys.argv[1]) if len(sys.argv) == 2 else ROOT / "artifacts" / "gratis-lernen.de.zip")
