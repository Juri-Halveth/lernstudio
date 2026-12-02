"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require(process.env.CODEX_NODE_PACKAGES ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright");
const { build } = require("./build-offline.cjs");
const allowed = require("./gratis-files.js");
const project = path.resolve(__dirname, "..");
const mime = {".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".json":"application/json",".css":"text/css"};

async function check(browser, canonical) {
  const tmp = fs.mkdtempSync(path.join(require("node:os").tmpdir(),"gratis-learning-offline-"));
  const prefix = canonical ? "/" : "/lernstudio/";
  const base = prefix + "gratis-lernen/";
  const home = canonical ? "/" : base;
  const worker = home + "offline-worker.js";
  const published = allowed.filter(x => x.startsWith("gratis-lernen/") || x === "expedition.js");
  let blocked = false, poison = false, unauthorized = [], resourceReads = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url,"http://127.0.0.1"), rel = url.pathname.slice(prefix.length);
    if (blocked) return res.writeHead(503).end();
    let file = rel;
    if (url.pathname === home || url.pathname === home+"index.html") file="gratis-lernen/index.html";
    if (url.pathname === worker) file="gratis-lernen/offline-worker.js";
    if (!url.pathname.startsWith(prefix) || (!published.includes(file) && file!=="gratis-lernen/offline-edition.json")) {
      unauthorized.push(url.pathname); return res.writeHead(404).end();
    }
    let body=fs.readFileSync(path.join(tmp,file));
    if (canonical && url.pathname === "/") body=Buffer.from(body.toString().replace(/(\b(?:src|href)=")\.\/(?!\.)/g,'$1./gratis-lernen/'));
    if (poison && file === "gratis-lernen/ui.mjs") body=Buffer.concat([body, Buffer.from(" ")]);
    resourceReads.push(file);
    res.writeHead(200, {"Content-Type": mime[path.extname(file)] || "text/plain", "Cache-Control":"no-store"}).end(body);
  });
  let context;
  try {
    for (const file of published){
      fs.mkdirSync(path.dirname(path.join(tmp,file)),{recursive:true});
      fs.copyFileSync(path.join(project,file),path.join(tmp,file));
    }
    const first = build(tmp);
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const address="http://127.0.0.1:"+server.address().port;
    context=await browser.newContext({locale:"en",reducedMotion:"reduce"});
    let page=await context.newPage();
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(address+home+"?lang=en#home");
    const panel=()=>page.locator(".offline-panel");
    await panel().waitFor();
    assert.deepEqual(await page.evaluate(()=>navigator.serviceWorker.getRegistrations().then(rs=>rs.map(r=>r.scope))),[]);
    resourceReads=[];
    await panel().getByRole("button",{name:"Save learning pack"}).click();
    await panel().getByText("The verified pack is available on this device.").waitFor();
    assert(resourceReads.includes("gratis-lernen/reading/python.json"));
    assert(!unauthorized.some(url=>/account|wallet|progress|api/i.test(url)));
    await panel().getByRole("link").click();
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    const offlineURL=page.url(), firstName=await page.evaluate(()=>caches.keys().then(keys=>keys[0]));
    assert(firstName.endsWith(first.id));
    const keys=await page.evaluate(async key=>(await (await caches.open(key)).keys()).map(r=>new URL(r.url).pathname),firstName);
    assert.equal(keys.length,first.assets.length+1+(canonical?1:0));
    assert(keys.includes(prefix+"expedition.js"));
    assert(keys.includes(base+"reading/python.json"));
    assert(!keys.some(k=>k.includes("profile.json")||k.includes("/accounts/")||k.includes("backup")));

    fs.appendFileSync(path.join(tmp,"gratis-lernen","atlas.css"),"\n/* local release test */\n");
    const second=build(tmp); assert.notEqual(first.id,second.id);
    poison=true;
    await panel().getByRole("button",{name:"Check for an update"}).click();
    await panel().getByText(/could not be verified and saved/).waitFor();
    assert.deepEqual(await page.evaluate(()=>caches.keys()),[firstName]);
    blocked=true;await context.setOffline(true);
    await page.reload();await panel().getByText("The verified pack is available on this device.").waitFor();
    await page.goto(offlineURL.replace("#home","#room/binary"));await page.locator("canvas").first().waitFor({state:"attached"});
    await page.goto(offlineURL.replace("#home","#play/arrival"));await page.locator(".choices button").first().waitFor();
    await page.goto(offlineURL.replace("#home","#read/py-0-1"));await page.locator(".reader h1").waitFor();
    assert((await page.locator(".reader").innerText()).length>100);
    await page.goto(offlineURL.replace("#home","#profile"));
    await page.locator("details.profile-secondary").filter({has:panel()}).locator("summary").first().click();
    await panel().getByRole("button",{name:"Check for an update"}).waitFor();
    await context.setOffline(false);blocked=false;poison=false;
    await panel().getByRole("button",{name:"Check for an update"}).click();
    await panel().getByText(/New edition saved/).waitFor();
    assert((await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL)).includes(first.id));
    await page.close();
    page=await context.newPage();
    await page.goto(address+home+"?lang=en#home");await panel().waitFor();
    await page.waitForFunction(id=>navigator.serviceWorker.controller?.scriptURL.includes(id),second.id);
    const updated=await page.evaluate(()=>caches.keys());
    assert.equal(updated.length,1);assert(updated[0].endsWith(second.id));
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({layout:canonical?"domain":"pages",members:first.assets.length,bytes:first.assets.reduce((n,a)=>n+a[2],0),freshConsent:true,offlineGame:true,offlineReader:true,rejectedCorruption:true,laterEdition:true}));
  } finally {
    if(context)await context.close();
    if(server.listening)await new Promise(r=>server.close(r));
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.LERNSTUDIO_CHROME || undefined});
  try{await check(browser,false);await check(browser,true);}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
