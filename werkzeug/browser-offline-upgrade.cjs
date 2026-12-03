"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || (process.env.CODEX_NODE_PACKAGES ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright"));

const root = path.resolve(__dirname, "..");
const previousCommit = "7cfcf66cb6ed08ed9949a60b9db53635ec881903";
const mime = {".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".mjs":"text/javascript", ".json":"application/json", ".webp":"image/webp"};

function prepare(tmp) {
  const prior = path.join(tmp, "previous"), next = path.join(tmp, "candidate");
  fs.mkdirSync(prior); fs.mkdirSync(next);
  const archive = path.join(tmp, "previous.tar");
  execFileSync("git", ["archive","--format=tar","--output="+archive,previousCommit,"gratis-lernen",
    "expedition.js","werkzeug/build-offline.cjs","werkzeug/gratis-files.js"], {cwd:root});
  execFileSync("tar", ["-xf",archive,"-C",prior]);
  const first = require(path.join(prior,"werkzeug/build-offline.cjs")).build(prior);
  const builder = require("./build-offline.cjs");
  const extra = new Set(builder.additionalAssets.map(p=>p.slice(3)));
  for (const name of require("./gratis-files.js").filter(p=>p.startsWith("gratis-lernen/") || extra.has(p))) {
    fs.mkdirSync(path.dirname(path.join(next,name)), {recursive:true});
    fs.copyFileSync(path.join(root,name), path.join(next,name));
  }
  const second = builder.build(next);
  assert.notEqual(first.id,second.id);
  return {prior,next,first,second};
}

// Exercise the browser's update algorithm with the exact script URL that the
// old application registered. No new registration, query or update button is used.
async function update(page) {
  return page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    const candidate = new Promise((resolve,reject) => {
      const timer = setTimeout(()=>reject(Error("The old registration found no updated worker")),30000);
      reg.addEventListener("updatefound", () => {clearTimeout(timer); resolve(reg.installing);}, {once:true});
    });
    await reg.update();
    const sw = await candidate;
    return new Promise((resolve,reject) => {
      const timer = setTimeout(()=>reject(Error("The worker never finished installing")),30000);
      function report() {
        if (sw.state === "installed" || sw.state === "redundant") {
          clearTimeout(timer);
          sw.removeEventListener("statechange",report);
          resolve(sw.state);
        }
      }
      sw.addEventListener("statechange",report);
      report();
    });
  });
}

async function check(browser, fixture, domain) {
  const home = domain ? "/" : "/lernstudio/gratis-lernen/";
  const prefix = domain ? "/" : "/lernstudio/";
  const assetBase = prefix+"gratis-lernen/";
  const {prior,next,first,second} = fixture;
  let served = prior, corrupt = false, workerQueries = [];
  const server = http.createServer((req,res) => {
    const url = new URL(req.url,"http://127.0.0.1");
    let file = url.pathname.slice(prefix.length);
    if (!url.pathname.startsWith(prefix) || file.split("/").includes("..")) return res.writeHead(404).end();
    if (url.pathname === home) file = "gratis-lernen/index.html";
    if (url.pathname === home+"offline-worker.js") {
      file = "gratis-lernen/offline-worker.js";
      workerQueries.push({served, edition:url.searchParams.get("edition")});
    }
    const source = path.join(served,file);
    if (!fs.statSync(source,{throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
    let data = fs.readFileSync(source);
    if (domain && url.pathname === home) data = Buffer.from(data.toString().replace(/(\b(?:src|href)=")\.\//g,'$1./gratis-lernen/'));
    if (corrupt && file === "gratis-lernen/ui.mjs") data = Buffer.concat([data, Buffer.from(" ")]);
    res.writeHead(200, {"Content-Type": mime[path.extname(file)] || "text/plain", "Cache-Control":"no-cache"}).end(data);
  });
  const context = await browser.newContext({locale:"en",reducedMotion:"reduce"});
  try {
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const origin = "http://127.0.0.1:"+server.address().port;
    const profileURL = origin+assetBase+"profile.mjs";
    let page = await context.newPage();
    await page.goto(origin+home+"?lang=en#profile");
    const settings = page.locator("details.profile-secondary").filter({hasText:/Profile and data|Notebook & data/});
    await settings.locator("summary").first().click();
    await page.getByRole("button",{name:"Save learning pack"}).click();
    await page.getByText("The verified pack is available on this device.").waitFor();
    await page.getByRole("link",{name:"Open the saved edition"}).click();
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    const scriptURL = await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL);
    assert.equal(new URL(scriptURL).searchParams.get("edition"),first.id);

    async function readProfile(seed) {
      return page.evaluate(async ({profileURL,seed}) => {
        const {createProfile} = await import(profileURL);
        const p = createProfile({lessonRequirements:[{id:"lesson",required:["reading-mark"]}]});
        try {
          if (seed) {
            p.setIdentity({alias:"Offline Test"});
            p.complete("reading-mark");
            p.setNote("lesson","Offline notebook sample");
          }
          const backup = JSON.parse(p.exportProgress());
          // Storage enumeration order may change when a fresh document opens.
          backup.notebook.records.sort(([a],[b])=>a.localeCompare(b,"en"));
          return backup;
        } finally { p.dispose(); }
      }, {profileURL,seed});
    }
    const original = await readProfile(true);
    const storedProfile = () => page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)
      .filter(([key])=>key.startsWith("gratis-lernen:"))));
    const originalStorage = await storedProfile();
    assert(Object.keys(originalStorage).length >= 3);
    assert.equal(original.identity.alias,"Offline Test");
    assert(original.completed.includes("reading-mark"));
    assert(original.notebook.records.some(([key,val])=>key==="note|lesson" && val==="Offline notebook sample"));
    const scope = origin+home;
    const cachePrefix = "gratis-lernen:edition:v1:"+encodeURIComponent(scope)+":";
    const oldCache = cachePrefix+first.id, newCache = cachePrefix+second.id;
    const keep = [cachePrefix+"private-draft", "unrelated-app-cache",
      "gratis-lernen:edition:v1:"+encodeURIComponent(origin+"/sibling/")+":"+first.id];
    await page.evaluate(async keys=>{
      for (const key of keys) await (await caches.open(key)).put("/sample",new Response(key));
    },keep);

    served=next; corrupt=true;
    assert.equal(await update(page),"redundant");
    assert.deepEqual((await page.evaluate(()=>caches.keys())).sort(),[oldCache,...keep].sort());
    assert.deepEqual(await readProfile(false),original);
    corrupt=false;
    assert.equal(await update(page),"installed");
    assert.deepEqual((await page.evaluate(()=>caches.keys())).sort(),[oldCache,newCache,...keep].sort());
    const waiting = await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting.scriptURL);
    assert.equal(waiting,scriptURL);
    assert(workerQueries.some(e=>e.served===next && e.edition===first.id));
    const courseURL = origin+assetBase+"quest-room.mjs";
    const expected = fs.readFileSync(path.join(next,"gratis-lernen/quest-room.mjs"),"utf8");

    await page.close();
    page=await context.newPage(); await context.setOffline(true);
    await page.goto(origin+home+"?lang=en#course/bash");
    await page.locator(".quest-room").waitFor();
    assert.equal(await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL),scriptURL);
    assert.equal(await page.evaluate(url=>fetch(url).then(r=>r.text()),courseURL),expected);
    assert.deepEqual(await readProfile(false),original);
    assert.deepEqual(await storedProfile(),originalStorage);
    assert.deepEqual((await page.evaluate(()=>caches.keys())).sort(),[newCache,...keep].sort());
    const survivors = await page.evaluate(keys=>Promise.all(keys.map(async key=>{
      const cache = await caches.open(key);
      return (await cache.match("/sample")).text();
    })),keep);
    assert.deepEqual(survivors,keep);
    console.log(JSON.stringify({layout:domain?"domain":"pages",previousCommit,previousEdition:first.id,
      currentEdition:second.id,oldRegistrationURL:true,corruptionRejected:true,guestProfileAndNotebookPreserved:true,
      previousEditionRemoved:true,unrelatedCachesPreserved:keep.length}));
  } finally {
    await context.close();
    if (server.listening) await new Promise(resolve=>server.close(resolve));
  }
}

(async()=>{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"lernstudio-offline-upgrade-"));
  try {
    const fixture=prepare(tmp);
    const browser=await chromium.launch({executablePath:process.env.LERNSTUDIO_CHROME || undefined});
    try { await check(browser,fixture,true); await check(browser,fixture,false); }
    finally { await browser.close(); }
  } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
})().catch(err=>{console.error(err);process.exitCode=1;});
