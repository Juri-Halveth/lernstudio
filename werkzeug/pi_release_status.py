#!/usr/bin/env python3
"""Read the public Gratis Lernen release on demand, from a terminal or MCP stdio."""
import argparse
import hashlib
import http.client
import json
import re
import ssl
import sys
from datetime import datetime, timezone

DOMAIN = "gratis-lernen.de"
REPOSITORY = "Juri-Halveth/lernstudio"
MARKER = "/gratis-lernen/release.json"
MARKER_SCHEMA = "halveth.learning-release.v1"
TOOL = "gratis_lernen_release_status"
MAX_FRAME = 16384
SUPPORTED = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")
COMMIT = re.compile(r"[a-f0-9]{40}")
DIGEST = re.compile(r"[a-f0-9]{64}")


class StatusFailure(Exception):
    """Fixed status text, optionally including a public HTTP status."""
    def __init__(self, status, http_status=None):
        super().__init__(status)
        self.status = status
        self.http_status = http_status


def read_public(path, limit):
    """Read a path on the fixed public HTTPS host, without redirects or auth."""
    connection = http.client.HTTPSConnection(DOMAIN, timeout=7, context=ssl.create_default_context())
    try:
        connection.request("GET", path, headers={"Accept-Encoding": "identity", "Cache-Control":"no-cache",
                           "User-Agent":"Gratis-Lernen-Release/1.0"})
        response = connection.getresponse()
        if response.status != 200:
            raise StatusFailure("MARKER_HTTP" if path == MARKER else "INDEX_HTTP", response.status)
        if response.getheader("Content-Encoding","identity").strip().lower() not in ("identity",""):
            raise StatusFailure("UNSUPPORTED_CONTENT_ENCODING")
        body = response.read(limit+1)
        if len(body) > limit:
            raise StatusFailure("BODY_LIMIT")
        return body
    finally:
        connection.close()


def release_status(expected=None, fetch=read_public):
    result = {"observedUtc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "domain":DOMAIN, "markerPath":MARKER, "indexPath":"/"}
    try:
        if expected is not None and (not isinstance(expected,str) or not COMMIT.fullmatch(expected)):
            raise StatusFailure("INVALID_EXPECTED_COMMIT")
        marker_bytes = fetch(MARKER, 16384)
        if len(marker_bytes)>16384:
            raise StatusFailure("BODY_LIMIT")
        try:
            marker = json.loads(marker_bytes.decode("utf-8-sig"))
        except (UnicodeError, ValueError, RecursionError):
            raise StatusFailure("INVALID_MARKER")
        if not isinstance(marker,dict) or marker.get("schema")!=MARKER_SCHEMA or marker.get("repository")!=REPOSITORY or marker.get("layout")!="domain":
            raise StatusFailure("INVALID_MARKER")
        for field, regex in (("sourceCommit", COMMIT),("indexSha256",DIGEST),("editionSha256",DIGEST)):
            if not isinstance(marker.get(field), str) or not regex.fullmatch(marker[field]):
                raise StatusFailure("INVALID_MARKER")
        if marker.get("sourceState") not in ("COMMIT","BASE_WITH_LOCAL_CHANGES") or type(marker.get("fileCount")) is not int or marker["fileCount"] < 1:
            raise StatusFailure("INVALID_MARKER")
        body = fetch("/",524288)
        if len(body)>524288:
            raise StatusFailure("BODY_LIMIT")
        result.update(sourceCommit=marker["sourceCommit"],sourceState=marker["sourceState"],
                      markerIndexSha256=marker["indexSha256"],observedIndexSha256=hashlib.sha256(body).hexdigest(),
                      declaredEditionSha256=marker["editionSha256"],declaredFileCount=marker["fileCount"])
        if result["observedIndexSha256"] != marker["indexSha256"]:
            raise StatusFailure("INDEX_DIGEST_MISMATCH")
        if expected is not None:
            result["expectedCommit"] = expected
            if marker["sourceCommit"]!=expected:
                raise StatusFailure("COMMIT_MISMATCH")
            if marker["sourceState"]!="COMMIT":
                raise StatusFailure("UNCOMMITTED_SOURCE")
        result["status"] = "MATCHED_PUBLIC_INDEX"
    except StatusFailure as reason:
        result["status"] = reason.status
        if reason.http_status is not None:
            result["httpStatus"] = reason.http_status
    except (OSError, http.client.HTTPException):
        result["status"] = "HTTPS_UNAVAILABLE"
    return result


def error(id_, code, message):
    return {"jsonrpc":"2.0", "id":id_, "error":{"code":code,"message":message}}


class StdioServer:
    def __init__(self, observe=release_status):
        self.observe = observe
        self.phase = "new"

    def dispatch(self, frame):
        if not isinstance(frame,dict) or frame.get("jsonrpc")!="2.0" or not isinstance(frame.get("method"),str):
            return error(None,-32600,"Invalid request")
        method=frame["method"]
        if "id" not in frame:
            if method=="notifications/initialized" and self.phase=="negotiated":
                self.phase="ready"
            return None
        id_=frame["id"]
        if type(id_) not in (str,int):
            return error(None,-32600,"Invalid request id")
        params=frame.get("params",{})
        if not isinstance(params,dict):
            return error(id_,-32602,"Invalid params")
        if method=="ping":
            result={}
        elif self.phase=="new" and method=="initialize":
            if not isinstance(params.get("protocolVersion"),str) or not isinstance(params.get("capabilities"),dict) or not isinstance(params.get("clientInfo"),dict):
                return error(id_,-32602,"Invalid initialize params")
            preferred=params["protocolVersion"]
            result={"protocolVersion": preferred if preferred in SUPPORTED else SUPPORTED[0], "capabilities":{"tools":{}},
                    "serverInfo":{"name":"gratis-lernen-release","version":"1.0.0"}}
            self.phase="negotiated"
        elif self.phase!="ready":
            return error(id_,-32600,"Initialize the server first")
        elif method=="tools/list":
            result={"tools":[{"name":TOOL,"description":"Compare the public release marker and homepage bytes at gratis-lernen.de.",
                    "inputSchema":{"type":"object","properties":{"expectedCommit":{"type":"string","pattern":"^[a-f0-9]{40}$"}},"additionalProperties":False},
                    "annotations":{"readOnlyHint":True,"destructiveHint":False,"openWorldHint":True}}]}
        elif method=="tools/call" and params.get("name")==TOOL:
            arguments=params.get("arguments",{})
            if not isinstance(arguments,dict) or set(arguments)-{"expectedCommit"} or ("expectedCommit" in arguments and (not isinstance(arguments["expectedCommit"],str) or not COMMIT.fullmatch(arguments["expectedCommit"]))):
                return error(id_,-32602,"Invalid tool arguments")
            status=self.observe(arguments.get("expectedCommit"))
            result={"content":[{"type":"text","text":json.dumps(status,ensure_ascii=True)}],
                    "isError":status["status"]!="MATCHED_PUBLIC_INDEX"}
        elif method=="tools/call":
            return error(id_,-32602,"Unknown tool")
        else:
            return error(id_,-32601,"Method not found")
        return {"jsonrpc":"2.0","id":id_,"result":result}


def stdio(input_stream,output_stream):
    server=StdioServer()
    while True:
        line=input_stream.readline(MAX_FRAME+1)
        if not line:
            return
        if len(line)>MAX_FRAME:
            while line and not line.endswith(b"\n"):
                line=input_stream.readline(MAX_FRAME+1)
            reply=error(None,-32600,"Frame too large")
        else:
            try:
                reply=server.dispatch(json.loads(line.decode("utf-8")))
            except (UnicodeError,ValueError,RecursionError):
                reply=error(None,-32700,"Invalid JSON")
        if reply is not None:
            print(json.dumps(reply,ensure_ascii=True),file=output_stream,flush=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check",action="store_true",help="read public marker and homepage once")
    mode.add_argument("--mcp",action="store_true",help="serve one read-only tool over stdio")
    parser.add_argument("--expect-commit",help="require a particular clean, full Git commit in the marker")
    options=parser.parse_args()
    if options.mcp:
        if options.expect_commit: parser.error("--expect-commit applies to --check")
        stdio(sys.stdin.buffer,sys.stdout)
        return 0
    status=release_status(options.expect_commit)
    print(json.dumps(status,ensure_ascii=True))
    return 0 if status["status"]=="MATCHED_PUBLIC_INDEX" else 1


if __name__=="__main__":
    sys.exit(main())
