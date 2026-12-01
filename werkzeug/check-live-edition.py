"""Verify the domain against the independently built archive before retiring Pages."""
import hashlib
import sys
from pathlib import Path
import runpy

from pi_release_status import MARKER, read_public


def verify(files, fetch=read_public):
    for path, name, maximum in ((MARKER, MARKER.lstrip("/"), 16_384), ("/", "index.html", 524_288)):
        if fetch(path, maximum) != files[name]:
            raise ValueError("The live learning domain differs from the verified release archive.")


if __name__=="__main__":
    if len(sys.argv)!=3:
        raise SystemExit("Expected the GitHub Actions release archive and the main commit.")
    archive=Path(sys.argv[1])
    with archive.open("rb") as stream:
        sha=hashlib.file_digest(stream,"sha256").hexdigest()
    ops=runpy.run_path(str(Path(__file__).with_name("deploy-gratis-lernen.py")))
    files=ops["archive_files"](archive,sha,sys.argv[2])
    verify(files)
    print("Domain marker and root match the clean GitHub release archive.")
