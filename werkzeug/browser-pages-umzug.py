"""Exercise the Pages profile transfer between isolated loopback origins.

Requires Playwright Chromium and the browser build of the ethers test dependency
from contracts/package-lock.json. No real wallet or account is used.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


class Static(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript"}
    def do_GET(self):
        path = self.path.partition("?")[0]
        if self.server.canonical and path == "/":
            page = (Path(self.directory)/"gratis-lernen/index.html").read_text(encoding="utf-8")
            html = re.sub(r'(\b(?:src|href)=")\./(?!\.)', r'\1./gratis-lernen/', page).encode()
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.send_header("Content-Length",str(len(html)))
            self.end_headers()
            self.wfile.write(html)
        elif not self.server.canonical and self.path.startswith("/lernstudio/"):
            self.path = self.path.removeprefix("/lernstudio")
            super().do_GET()
        elif self.server.canonical:
            super().do_GET()
        else:
            self.send_error(404)

    def log_message(self, *args):
        pass


def profile(page):
    page.evaluate("location.hash='profile'")
    panel = page.locator(".profile-panel")
    panel.wait_for()
    return panel


def set_alias(page, value):
    card = profile(page).locator(".profile-card")
    card.get_by_label("Display name").fill(value)
    card.get_by_role("button", name="Save", exact=True).click()


def learn(page):
    page.evaluate("location.hash='home'")
    link = page.locator("a[href^='#room/']").first
    link.wait_for()
    route = link.get_attribute("href").replace("#room/", "#play/", 1)
    page.evaluate("(hash) => location.hash=hash", route)
    choices = page.locator(".choices button")
    choices.first.wait_for()
    for i in range(choices.count()):
        choices.nth(i).click()
        if page.locator(".choices .right").count():
            return
    raise AssertionError("The original question never accepted an answer")


def run(project, ethers, browser_path):
    handler = partial(Static, directory=project)
    servers = [ThreadingHTTPServer(("127.0.0.1", 0), handler) for _ in range(2)]
    for idx, server in enumerate(servers):
        server.canonical = idx == 1
        Thread(target=server.serve_forever, daemon=True).start()
    old, new = [f"http://127.0.0.1:{server.server_port}" for server in servers]
    script = ethers.read_text(encoding="utf-8") + """
    ;(() => {
      const fixture = new ethers.Wallet(ethers.id("public testing fixture, never fund this account"));
      const events=new Map();window.walletMethods=[];
      window.ethereum={
        on(k,f){const list=events.get(k)||new Set();list.add(f);events.set(k,list);},
        removeListener(k,f){events.get(k)?.delete(f);},
        async request({method,params}){
          window.walletMethods.push(method);
          if(method==='eth_requestAccounts')return [fixture.address];
          if(method==='eth_chainId')return '0x1';
          if(method==='personal_sign')return fixture.signMessage(ethers.getBytes(params[0]));
          throw Error('Unexpected wallet method');
        }
      };
    })();
    """
    storage_view = "()=>JSON.stringify(Object.entries(localStorage).sort())"
    opts = {"executable_path":str(browser_path)} if browser_path else {}
    try:
        with sync_playwright() as pw, TemporaryDirectory() as work:
            browser = pw.chromium.launch(**opts)
            context = browser.new_context(accept_downloads=True)
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith((old+"/",new+"/")) else route.abort())
            context.add_init_script(script=script)
            source = context.new_page()
            source.set_default_timeout(10000)
            source.goto(old+"/lernstudio/gratis-lernen/?lang=en#profile")
            set_alias(source, "Pages Guest")
            learn(source)
            profile(source).get_by_role("button",name="Sign in with wallet").click()
            source.get_by_role("button",name="Switch to guest",exact=True).wait_for()
            set_alias(source,"Pages Wallet")
            learn(source)
            assert source.evaluate("walletMethods") == ["eth_requestAccounts","eth_chainId","personal_sign"]
            source.evaluate("localStorage.setItem('ls_session','TEST OUTSIDE SCOPE')")
            before = source.evaluate(storage_view)
            rescue = context.new_page()
            rescue.goto(old+"/lernstudio/gratis-lernen/umzug.html?lang=en")
            assert rescue.evaluate("walletMethods")==[]
            rescue.locator("#guest").click()
            assert "Pages Guest" in rescue.locator("#status").inner_text()
            with rescue.expect_download() as downloaded:
                rescue.locator("#plain").click()
            plain = Path(work)/"guest.json"
            downloaded.value.save_as(plain)
            guest = json.loads(plain.read_text())
            assert guest["identity"]["alias"]=="Pages Guest" and len(guest["completed"])==1
            rescue.locator("#wallet").click()
            rescue.wait_for_function("document.querySelector('#status').textContent.includes('Pages Wallet')")
            rescue.locator("#pass").fill("fixture migration phrase")
            with rescue.expect_download() as downloaded:
                rescue.locator("#locked").click()
            cipher = Path(work)/"wallet.json"
            downloaded.value.save_as(cipher)
            assert "Pages Wallet" not in cipher.read_text()
            assert rescue.evaluate(storage_view)==before
            assert rescue.evaluate("walletMethods")==["eth_requestAccounts","eth_chainId","personal_sign"]
            target = context.new_page()
            target.goto(new+"/?lang=en#profile")
            assert "Pages Guest" not in target.locator(".profile-panel h1").inner_text()
            target.locator(".profile-panel input[type=file]:not(.profile-card input)").set_input_files(plain)
            target.get_by_role("heading",name="Pages Guest",exact=True).wait_for()
            assert target.locator(".score strong").inner_text()=="1"
            target.get_by_role("button",name="Sign in with wallet").click()
            target.get_by_role("button",name="Switch to guest",exact=True).wait_for()
            card=target.locator(".profile-card")
            card.get_by_text("Encrypted backup",exact=True).click()
            card.locator("input[type=password]").fill("fixture migration phrase")
            card.locator("input[type=file]").nth(1).set_input_files(cipher)
            target.wait_for_function("document.querySelector('.profile-card input[type=text]').value==='Pages Wallet'")
            target.reload()
            target.get_by_role("heading",name="Pages Guest",exact=True).wait_for()
            target.get_by_role("button",name="Sign in with wallet").click()
            target.get_by_role("heading",name="Pages Wallet",exact=True).wait_for()
            assert target.locator(".score strong").inner_text()=="1"
            assert source.evaluate(storage_view)==before
            assert target.evaluate("localStorage.getItem('ls_session')") is None
            browser.close()
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser",type=Path)
    parser.add_argument("--ethers",type=Path,default=Path(__file__).resolve().parents[1]/"contracts/node_modules/ethers/dist/ethers.umd.min.js")
    args=parser.parse_args()
    run(Path(__file__).resolve().parents[1],args.ethers,args.browser)
    print("Two local origins: game, guest, wallet signature, rescue download, encrypted restore, reload and original-storage comparison passed.")
