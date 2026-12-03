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
WORKER = "gratis-lernen/offline-worker.js"


def worker_binding(offline_id):
    if not re.fullmatch(r"[a-f0-9]{64}", offline_id):
        raise ValueError("Invalid offline edition identity")
    return b'"use strict";\nself.LERNSTUDIO_OFFLINE_EDITION="' + offline_id.encode("ascii") + b'";\n'


def worker_source(published, offline_id):
    binding = worker_binding(offline_id)
    if not published.startswith(binding):
        raise ValueError("Offline worker is not bound to this edition.")
    return published[len(binding):]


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
        elif name.endswith(".css"):
            links = [match[1] for match in re.findall(r"""url\(\s*(["']?)([^"')\s]+)\1\s*\)""",
                                                       content.decode("utf-8"), flags=re.I)]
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


def offline_index(files):
    entries = [[name.removeprefix("gratis-lernen/"), hashlib.sha256(files[name]).hexdigest(), len(files[name])]
               for name in sorted(files) if name.startswith("gratis-lernen/") and name != "gratis-lernen/offline-worker.js"]
    linked = ("expedition.js", "ath/kursanfang/leviathan-klasse.sh",
              "ath/quest/README.md", "ath/quest/animation.sh", "ath/quest/werkstatt.sh")
    entries[:0] = [["../" + name, hashlib.sha256(files[name]).hexdigest(), len(files[name])] for name in linked]
    identity = hashlib.sha256(json.dumps(entries, separators=(",", ":")).encode()).hexdigest()
    return {"schema": "gratis-lernen/offline/v1", "id": identity, "assets": entries}


def check_offline(files, offline_bytes):
    if json.loads(offline_bytes) != offline_index(files):
        raise ValueError("The offline index is stale or does not bind exactly the learning assets")


def committed_edition(names, commit, root=ROOT):
    # Checkout filters can change line endings. Publish the exact Git blobs and
    # derive the cache identity from the same bytes the browser will receive.
    files = {name: subprocess.check_output(["git", "cat-file", "blob", f"{commit}:{name}"], cwd=root)
             for name in names}
    index = offline_index(files)
    files[WORKER] = worker_binding(index["id"]) + files[WORKER]
    encoded = (json.dumps(index, separators=(",", ":")) + "\n").encode()
    return files, encoded


def domain_entry(source, commit):
    """Give the online entry fresh asset URLs without changing offline source bytes."""
    if not re.fullmatch(r"[a-f0-9]{40}", commit):
        raise ValueError("Invalid source commit for domain asset URLs")
    return re.sub(rb'(\b(?:src|href)=")\./(?!\.)([^"?#]+)(")',
                  lambda match: match[1] + b"./gratis-lernen/" + match[2]
                  + b"?edition=" + commit.encode("ascii") + match[3], source)


def build(output):
    allowed = json.loads(subprocess.check_output(
        ["node", "-e", "process.stdout.write(JSON.stringify(require('./werkzeug/gratis-files')))"],
        cwd=ROOT, text=True))
    if len(allowed) != len(set(allowed)):
        raise ValueError("Duplicate domain file in release list")
    offline_bytes = (ROOT / "dist" / OFFLINE).read_bytes()
    files = {}
    for name in allowed:
        if not re.fullmatch(r"[a-zA-Z0-9._-]+(?:/[a-zA-Z0-9._-]+)*", name) or set(name.split("/")) & {".", ".."}:
            raise ValueError(f"Invalid release name: {name}")
        source = (ROOT / name).read_bytes()
        if name == WORKER:
            source = worker_binding(json.loads(offline_bytes)["id"]) + source
        if source != (ROOT / "dist" / name).read_bytes():
            raise ValueError(f"Stale public build for {name}; run npm run build")
        files[name] = source

    check_offline(files, offline_bytes)
    revision = source_state()
    if revision["sourceState"] == "COMMIT":
        files, offline_bytes = committed_edition(allowed, revision["sourceCommit"])
    files[OFFLINE] = offline_bytes
    # Keep hash-only navigation at the domain root. Modules use import.meta.url
    # for their own data; ../ath and ../big-bang resolve in both URL layouts.
    files["index.html"] = domain_entry(files["gratis-lernen/index.html"], revision["sourceCommit"])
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
