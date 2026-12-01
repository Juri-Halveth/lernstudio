"""Verify public ALL-INKL files against the source-checked archive before a move."""
import hashlib
import re
import runpy
import sys
from pathlib import Path

from pi_release_status import MARKER, StatusFailure, read_public


def verify(files, fetch=read_public):
    """Fetch only local paths, with the archived byte length as each response limit."""
    routes = {MARKER: MARKER.lstrip("/"), "/": "index.html", "/index.htm": "index.html"}
    for name in sorted(files):
        if name == "gratis-lernen/.htaccess":
            continue
        if not all(re.fullmatch(r"[a-zA-Z0-9_-][a-zA-Z0-9._-]*", part) for part in name.split("/")):
            raise ValueError(f"Invalid public archive path: {name!r}")
        path = "/" + name
        routes[path] = name
        if path.endswith("/index.html"):
            routes[path[:-len("index.html")]] = name

    for path, name in routes.items():
        expected = files[name]
        try:
            observed = fetch(path, len(expected))
        except StatusFailure as reason:
            raise ValueError(f"Live check failed for {path}: {reason.http_status or reason.status}") from reason
        if observed != expected:
            raise ValueError(f"Live bytes differ from the source-checked archive: {path}")
    return len(routes)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Expected the GitHub Actions release archive and the main commit.")
    archive = Path(sys.argv[1])
    with archive.open("rb") as stream:
        sha = hashlib.file_digest(stream, "sha256").hexdigest()
    ops = runpy.run_path(str(Path(__file__).with_name("deploy-gratis-lernen.py")))
    files = ops["archive_files"](archive, sha, sys.argv[2])
    print(f"{verify(files)} public file and index routes match the release archive.")
