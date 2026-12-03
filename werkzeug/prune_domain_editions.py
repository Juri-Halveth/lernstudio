"""Reclaim only exact, archived copies of previously published ALL-INKL editions."""
import argparse
from datetime import datetime, timedelta, timezone
import ftplib
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import runpy
import subprocess
import sys
import zipfile


DEPLOY = runpy.run_path(str(Path(__file__).with_name("deploy-gratis-lernen.py")))
REPO = "Juri-Halveth/lernstudio"
STORE = DEPLOY["STORE"]
MARKER = DEPLOY["PACKER"]["MARKER"]
RULE = b"RewriteEngine On\nRewriteRule ^freigabeprobe$ index.html [END]\n"
MAX_ARCHIVE = 96 * 1024 * 1024
MAX_MEMBER = DEPLOY["MAX_SIZE"]


def github(path):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/{path}"]))


def prepare(folder):
    """Fetch only the published workflow's own surviving recovery artifacts."""
    folder.mkdir(exist_ok=False)
    runs = github("actions/workflows/domain.yml/runs?branch=main&status=success&per_page=50")
    catalog = []
    for run in runs["workflow_runs"]:
        if (run["path"] != ".github/workflows/domain.yml" or run["head_branch"] != "main"
                or run["head_repository"]["full_name"] != REPO or run["run_attempt"] != 1
                or not re.fullmatch(r"[a-f0-9]{40}", run["head_sha"])):
            continue
        run_id = int(run["id"])
        jobs = github(f"actions/runs/{run_id}/jobs")["jobs"]
        published = [j for j in jobs if j["name"] == "domain" and j["conclusion"] == "success"]
        if len(published) != 1 or not any(j["name"] == "build" and j["conclusion"] == "success" for j in jobs):
            continue
        artifacts = github(f"actions/runs/{run_id}/artifacts")["artifacts"]
        archives = [a for a in artifacts if a["name"] == "gratis-lernen-de" and not a["expired"]]
        if len(archives) != 1:
            continue
        artifact = archives[0]
        if (not 0 < artifact["size_in_bytes"] <= MAX_ARCHIVE
                or datetime.fromisoformat(artifact["expires_at"].replace("Z", "+00:00"))
                < datetime.now(timezone.utc) + timedelta(days=7)):
            continue
        dest = folder / str(run_id)
        subprocess.run(["gh", "run", "download", str(run_id), "-R", REPO,
                        "--name", "gratis-lernen-de", "--dir", str(dest)], check=True)
        archive = dest / "gratis-lernen.de.zip"
        if not archive.is_file() or archive.is_symlink() or set(dest.iterdir()) != {archive}:
            raise ValueError("Unexpected recovery artifact layout")
        if archive.stat().st_size > MAX_ARCHIVE:
            raise ValueError("Recovery ZIP exceeds size limit")
        with archive.open("rb") as stream:
            revision = hashlib.file_digest(stream, "sha256").hexdigest()
        catalog.append(dict(run=run_id, commit=run["head_sha"], revision=revision,
                            artifact=artifact["id"], expires=artifact["expires_at"],
                            published=published[0]["completed_at"]))
    (folder / "catalog.json").write_text(json.dumps(catalog), encoding="utf-8")
    print(f"{len(catalog)} available published ZIPs from {len(runs['workflow_runs'])} successful workflow runs")


def recovery(folder, edition):
    archive = folder / str(int(edition["run"])) / "gratis-lernen.de.zip"
    if archive.stat().st_size > MAX_ARCHIVE:
        raise ValueError("Recovery ZIP exceeds size limit")
    with archive.open("rb") as stream:
        if hashlib.file_digest(stream, "sha256").hexdigest() != edition["revision"]:
            raise ValueError("Recovery ZIP digest changed")
    with zipfile.ZipFile(archive) as packed:
        entries = packed.infolist()
        if (not 1 <= len(entries) <= 512 or len({e.filename for e in entries}) != len(entries)
                or sum(e.file_size for e in entries) > MAX_ARCHIVE):
            raise ValueError("Unexpected recovery ZIP inventory")
        for entry in entries:
            name = entry.filename
            safe = all(re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9._-]*", part) for part in name.split("/"))
            if (not (safe or name == "gratis-lernen/.htaccess") or entry.file_size > MAX_MEMBER
                    or entry.external_attr >> 16 != 0o100644 or entry.flag_bits & 1):
                raise ValueError("Unexpected recovery ZIP member")
        files = {e.filename: packed.read(e) for e in entries}
    marker = files.pop(MARKER)
    source = {"sourceCommit": edition["commit"], "sourceState": "COMMIT"}
    if DEPLOY["PACKER"]["release_marker"](files, source, "domain") != marker:
        raise ValueError("Edition marker does not bind this published ZIP")
    files[MARKER] = marker
    return files


class DifferentTree(ValueError):
    pass


def expected_tree(files):
    tree = {"": {}}
    for path in files:
        parent = ""
        parts = path.split("/")
        for part in parts[:-1]:
            if tree[parent].setdefault(part, "dir") != "dir":
                raise ValueError("Conflicting ZIP paths")
            parent += part + "/"
            tree.setdefault(parent, {})
        if parts[-1] in tree[parent]:
            raise ValueError("Conflicting ZIP paths")
        tree[parent][parts[-1]] = "file"
    return tree


def verify_tree(ftp, prefix, files):
    tree = expected_tree(files)
    if DEPLOY["kind"](ftp, prefix) != "dir":
        raise DifferentTree("Edition is absent or not a directory")
    for directory, expected in tree.items():
        actual = {}
        for name, facts in ftp.mlsd((prefix + "/" + directory).rstrip("/"), facts=["type"]):
            kind = facts.get("type")
            if (name, kind) in ((".", "cdir"), ("..", "pdir")):
                continue
            if name in actual:
                raise DifferentTree("Ambiguous directory listing")
            actual[name] = kind
        if actual != expected:
            raise DifferentTree("Unknown, missing or nonregular member")
    for name, data in files.items():
        if DEPLOY["read"](ftp, prefix + "/" + name) != data:
            raise DifferentTree("Content differs from recovery ZIP")
    return tree


def live(ftp, active, files, baseline_hash):
    config = DEPLOY["existing"](ftp, ".htaccess")
    base, revision = DEPLOY["parse_config"](config)
    if (revision != active or DEPLOY["digest"](base) != baseline_hash or STORE.encode() in base
            or config != DEPLOY["config"](active, base, files)):
        raise ValueError("Live Apache configuration is not the expected active edition")
    for host in DEPLOY["DOMAINS"]:
        for route, key in (("", "index.html"), (MARKER, MARKER)):
            if DEPLOY["public"](route, host, canonical_entry=True) != files[key]:
                raise ValueError("Live domain and active recovery ZIP differ")
    if DEPLOY["existing"](ftp, f"{STORE}/{active}/{MARKER}") != files[MARKER]:
        raise ValueError("FTPS and HTTPS release markers differ")


def retire(ftp, prefix, files, tree):
    # Rename the verified directory before unlinking, so no partial edition is served.
    # A previous interrupted operation or any other occupant is preserved.
    slot = prefix + ".retiring"
    if DEPLOY["kind"](ftp, slot) is not None:
        raise ValueError("Retirement slot already occupied; retained")
    ftp.rename(prefix, slot)
    try:
        verify_tree(ftp, slot, files)
    except BaseException:
        if DEPLOY["kind"](ftp, prefix) is None:
            ftp.rename(slot, prefix)
        raise
    try:
        for name in sorted(files):
            ftp.delete(slot + "/" + name)
        for directory in sorted(tree, key=len, reverse=True):
            ftp.rmd((slot + "/" + directory).rstrip("/"))
    except BaseException:
        # Reconstruct only missing members from the exact ZIP. A concurrently
        # modified tree remains isolated and its unknown bytes are preserved.
        if DEPLOY["kind"](ftp, slot) == "dir" and DEPLOY["kind"](ftp, prefix) is None:
            known = set()
            for name, data in files.items():
                target = slot + "/" + name
                DEPLOY["mkdir"](ftp, str(PurePosixPath(target).parent), known)
                if DEPLOY["kind"](ftp, target) is None:
                    DEPLOY["put"](ftp, target, data, None)
            verify_tree(ftp, slot, files)
            ftp.rename(slot, prefix)
        raise


def maintain(ftp, folder, apply, head, baseline_hash):
    catalog = sorted(json.loads((folder / "catalog.json").read_text(encoding="utf-8")),
                     key=lambda e: e["published"], reverse=True)
    if DEPLOY["kind"](ftp, STORE) != "dir":
        raise ValueError("Managed release directory unavailable")
    config = DEPLOY["existing"](ftp, ".htaccess")
    _, active = DEPLOY["parse_config"](config)
    match = next((e for e in catalog if e["revision"] == active and e["commit"] == head), None)
    if not match:
        raise ValueError("Active release has no verified recovery artifact at the selected main commit")
    active_files = recovery(folder, match)
    live(ftp, active, active_files, baseline_hash)
    lock = f"{STORE}/release-lock"
    if apply:
        if DEPLOY["kind"](ftp, lock) is not None:
            raise FileExistsError("Release lock is in use")
        DEPLOY["bind"](ftp, config, baseline_hash, challenge=True)
        ftp.mkd(lock)
    try:
        if apply:
            live(ftp, active, active_files, baseline_hash)
        entries = list(ftp.mlsd(STORE, facts=["type"]))
        candidates = {name for name, facts in entries
                      if facts.get("type") == "dir" and re.fullmatch(r"[a-f0-9]{64}", name)}
        interrupted = sum(bool(re.fullmatch(r"[a-f0-9]{64}\.retiring", name)) for name, _ in entries)
        seen = {active}
        fallback = None
        removed = 0
        bytes_removed = 0
        for edition in catalog:
            revision = edition["revision"]
            if revision in seen or revision not in candidates or edition["published"] >= match["published"]:
                continue
            seen.add(revision)
            files = {**recovery(folder, edition), ".htaccess": RULE}
            prefix = f"{STORE}/{revision}"
            try:
                tree = verify_tree(ftp, prefix, files)
            except DifferentTree:
                print("Retained differing tree", revision, flush=True)
                continue
            if fallback is None:
                fallback = revision
                print("Retained verified rollback edition", fallback, flush=True)
                continue
            print("Eligible", revision, "recovery artifact", edition["artifact"],
                  "available until", edition["expires"], flush=True)
            if apply:
                live(ftp, active, active_files, baseline_hash)
                retire(ftp, prefix, files, tree)
                removed += 1
                size = sum(map(len, files.values()))
                bytes_removed += size
                print("Removed", revision, "static file bytes", size, flush=True)
        live(ftp, active, active_files, baseline_hash)
        print("Active", active, "rollback", fallback, "removed", removed, "static file bytes", bytes_removed,
              "unbound hash directories retained", len(candidates - seen), "interrupted slots retained", interrupted)
    finally:
        if apply:
            ftp.rmd(lock)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("prepare", "plan", "prune"))
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    if args.action == "prepare":
        prepare(args.folder)
        return
    if os.environ.get("GRATIS_FTPS_ACCOUNT_SCOPE") != "gratis-lernen.de-only":
        raise ValueError("Expected the dedicated domain account")
    profile = {k: os.environ["GRATIS_FTPS_" + k.upper()] for k in ("host", "directory", "login", "password")}
    with DEPLOY["connect"](profile) as ftp:
        maintain(ftp, args.folder, args.action == "prune", os.environ["GITHUB_SHA"], os.environ["APACHE_BASELINE_SHA256"])


if __name__ == "__main__":
    try:
        main()
    except ftplib.all_errors as exc:
        # Provider errors may include nonpublic paths or account identifiers.
        sys.exit("Maintenance stopped: " + type(exc).__name__)
