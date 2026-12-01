import hashlib
import io
import json
import unittest
from unittest.mock import patch

import pi_release_status as api


class TestRelease(unittest.TestCase):
    def setUp(self):
        self.body=b"<!doctype html><title>Lehrgang</title>"
        self.commit="bc"*20
        self.marker={"schema":api.MARKER_SCHEMA,"repository":api.REPOSITORY,"layout":"domain","sourceCommit":self.commit,
                     "sourceState":"COMMIT","editionSha256":"a"*64,"indexSha256":hashlib.sha256(self.body).hexdigest(),
                     "fileCount":27}

    def observe(self, expected=None):
        def read(path,limit):
            self.assertIn(path,(api.MARKER,"/"))
            return self.body if path=="/" else json.dumps(self.marker).encode()
        return api.release_status(expected,read)

    def test_hash_and_commit_checks(self):
        self.assertEqual(self.observe(self.commit)["status"],"MATCHED_PUBLIC_INDEX")
        self.assertEqual(self.observe("ff"*20)["status"],"COMMIT_MISMATCH")
        self.marker["sourceState"]="BASE_WITH_LOCAL_CHANGES"
        self.assertEqual(self.observe(self.commit)["status"],"UNCOMMITTED_SOURCE")
        self.assertEqual(self.observe()["status"],"MATCHED_PUBLIC_INDEX")
        self.body+=b" changed"
        self.assertEqual(self.observe()["status"],"INDEX_DIGEST_MISMATCH")

    def test_untrusted_or_unavailable_marker(self):
        for field,bad in (("schema","other"),("repository","other"),("layout","pages"),("indexSha256","<html>"),
                          ("sourceCommit",[]),("fileCount",False),("sourceState","NEW")):
            with self.subTest(field=field),patch.dict(self.marker,{field:bad}):
                self.assertEqual(self.observe()["status"],"INVALID_MARKER")
        def unavailable(*_):
            raise api.StatusFailure("MARKER_HTTP",404)
        self.assertEqual(api.release_status(fetch=unavailable)["httpStatus"],404)
        self.assertEqual(api.release_status(fetch=lambda *_:b"X"*16385)["status"],"BODY_LIMIT")
        self.assertEqual(api.release_status(fetch=lambda *_:b"{")["status"],"INVALID_MARKER")

    def test_mcp_accepts_one_fixed_read_and_sanitizes_errors(self):
        calls=[]
        def observe(expected):
            calls.append(expected)
            return self.observe(expected)
        server=api.StdioServer(observe)
        def request(method,params=None):
            return server.dispatch({"jsonrpc":"2.0","id":13,"method":method,"params":params or {}})
        self.assertIn("error",request("tools/list"))
        self.assertEqual(request("initialize",{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"tester","version":"1"}})["result"]["protocolVersion"],"2025-11-25")
        server.dispatch({"jsonrpc":"2.0","method":"notifications/initialized"})
        listing=request("tools/list")["result"]["tools"]
        self.assertEqual([tool["name"] for tool in listing],[api.TOOL])
        for bad in ({"url":"https://other.invalid"},{"expectedCommit":"abc"},{"expectedCommit":None}):
            self.assertEqual(request("tools/call",{"name":api.TOOL,"arguments":bad})["error"]["code"],-32602)
        self.assertFalse(calls)
        reply=request("tools/call",{"name":api.TOOL,"arguments":{"expectedCommit":self.commit}})
        self.assertFalse(reply["result"]["isError"])
        self.assertEqual(calls,[self.commit])

    def test_framing_keeps_following_request(self):
        stream=io.BytesIO(b"x"*20000+b"\n{bad\n"+b'{"jsonrpc":"2.0","method":"ping","id":6}\n')
        output=io.StringIO()
        api.stdio(stream,output)
        frames=[json.loads(line) for line in output.getvalue().splitlines()]
        self.assertEqual([r.get("error",{}).get("code") for r in frames],[-32600,-32700,None])
        self.assertEqual(frames[2]["id"],6)


if __name__=="__main__":
    unittest.main()

