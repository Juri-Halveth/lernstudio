"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || (process.env.CODEX_NODE_PACKAGES ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright"));
const { build,additionalAssets } = require("./build-offline.cjs");
const { watchDepartures, flightCount } = require("./quest-journey-check.cjs");
const { checkProfileColors } = require("./browser-profile-colors.cjs");
const allowed = require("./gratis-files.js");
const project = path.resolve(__dirname, "..");
const mime = {".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".json":"application/json",".css":"text/css",".webp":"image/webp"};

async function check(browser, canonical) {
  const tmp = fs.mkdtempSync(path.join(require("node:os").tmpdir(),"gratis-learning-offline-"));
  const prefix = canonical ? "/" : "/lernstudio/";
  const base = prefix + "gratis-lernen/";
  const home = canonical ? "/" : base;
  const worker = home + "offline-worker.js";
  const published = allowed.filter(x => x.startsWith("gratis-lernen/") || additionalAssets.includes("../"+x));
  let blocked = false, poison = false, unauthorized = [], resourceReads = [];
  let onCorruptRead;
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
    if (poison && file === "gratis-lernen/ui.mjs") {
      body=Buffer.concat([body, Buffer.from(" ")]);
      res.once("finish",onCorruptRead);
    }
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
    await checkProfileColors(browser,address+home+"?lang=en#profile",canonical);
    context=await browser.newContext({locale:"en",reducedMotion:"reduce",viewport:{width:390,height:844}});
    let page=await context.newPage();
    await watchDepartures(page);
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const showSettings=async()=>{
      const settings=page.locator("details.profile-secondary").filter({hasText:/Profile and data|Notebook & data/});
      if (!await settings.evaluate(node=>node.open)) await settings.locator("summary").first().click();
    };
    await page.goto(address+home+"?lang=en#profile");
    await showSettings();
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
    for (const resource of additionalAssets) assert(keys.includes(prefix+resource.slice(3)));
    assert(!keys.some(k=>k.includes("profile.json")||k.includes("/accounts/")||k.includes("backup")));

    fs.appendFileSync(path.join(tmp,"gratis-lernen","atlas.css"),"\n/* local release test */\n");
    const second=build(tmp); assert.notEqual(first.id,second.id);
    await page.goto(offlineURL.replace("#home","#profile"));await showSettings();
    poison=true;
    // A browser can recheck the original registration URL while the user
    // requests the new edition. Both installers must reject the corrupt file.
    let corruptReads=0;
    let nativeRecheck;
    onCorruptRead=()=>{
      if (++corruptReads===1) nativeRecheck=page.evaluate(async()=>{
        const reg=await navigator.serviceWorker.getRegistration();
        function settle(worker){
          return new Promise((resolve,reject)=>{
            const timeout=setTimeout(()=>reject(Error("Update did not settle")),15000);
            function changed(){
              if (!["installed","activated","redundant"].includes(worker.state)) return;
              clearTimeout(timeout);
              worker.removeEventListener("statechange",changed);
              resolve(worker.state);
            }
            worker.addEventListener("statechange",changed);
            changed();
          });
        }
        if (reg.installing && await settle(reg.installing)!=="redundant") throw Error("First update accepted");
        const found=new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>reject(Error("No native update worker")),15000);
          reg.addEventListener("updatefound",()=>{
            clearTimeout(timeout);
            resolve(reg.installing);
          },{once:true});
        });
        const [candidate]=await Promise.all([found,reg.update()]);
        if (!candidate || await settle(candidate)!=="redundant") throw Error("Native update accepted");
      }).then(()=>null,error=>error);
    };
    await panel().getByRole("button",{name:"Check for an update"}).click();
    await panel().getByText(/could not be verified and saved/).waitFor();
    assert.ok(nativeRecheck,"The first check must reach the corrupt member");
    assert.ifError(await nativeRecheck);
    assert.ok(corruptReads>=2,"Both update checks must fetch the corrupt member");
    const retained=await page.evaluate(async()=>{
      const {active,installing,waiting}=await navigator.serviceWorker.getRegistration();
      return {id:new URL(active.scriptURL).searchParams.get("edition"),state:active.state,installing:!!installing,waiting:!!waiting};
    });
    assert.deepEqual(retained,{id:first.id,state:"activated",installing:false,waiting:false});
    assert.deepEqual(await page.evaluate(()=>caches.keys()),[firstName]);
    blocked=true;await context.setOffline(true);
    await page.reload();await showSettings();await panel().getByText("The verified pack is available on this device.").waitFor();
    for(const track of ["fusion","bash","computer","beobachtung"]){
      await page.goto(offlineURL.replace("#home","#course/"+track));
      const room=page.locator(".quest-room");
      await room.locator("button.quest-launch").waitFor();
      const world=room.locator(".quest-flight");
      assert.equal(await world.getAttribute("data-visible-targets"),"1");
      assert.equal(await room.locator("form").count(),0);
      assert((await world.boundingBox()).height >= 320);
      assert(keys.includes(base+"quest-flight-scene.mjs"));
      await room.locator("button.quest-launch").click();
      await page.locator('.quest-room[data-journey="landed"]').waitFor();
      assert.equal(await world.getAttribute("data-shot"),"classroom");
      if (track==="bash") {
        const flightsBefore = await flightCount(page);
        const route = await world.getAttribute("data-route");
        await room.locator("[data-lesson-object]").click();
        await room.locator(".quest-editor").fill("pwd");
        await room.locator(".quest-primary").click();
        await room.getByRole("button",{name:"/werkstatt",exact:true}).click();
        await room.locator(".quest-next-step").click();
        await page.locator('.quest-room[data-journey="landed"][data-lesson="bash-list"]').waitFor();
        assert.equal(await flightCount(page),flightsBefore);
        assert.equal(await world.getAttribute("data-route"),route);
      }
    }
    const downloads=await page.evaluate(async urls=>Promise.all(urls.map(async url=>{
      const response=await fetch(url);return [response.ok,(await response.text()).length];
    })),additionalAssets.slice(1).map(resource=>address+prefix+resource.slice(3)));
    assert(downloads.every(([ok,length])=>ok&&length>0));
    await page.goto(offlineURL.replace("#home","#course/bash"));
    await page.locator('.quest-room[data-journey="landed"][data-lesson="bash-list"]').waitFor();
    assert.equal(await page.locator("button.quest-launch").count(),0);
    await page.locator("[data-lesson-object]").click();
    await page.locator("details.quest-lesson-tools > summary").click();
    await page.locator('.quest-native summary').click();
    const checkDownload=async (locator,relative)=>{
      const saved=page.waitForEvent('download');
      await locator.click();
      const download=await saved;
      assert.equal(await download.failure(),null);
      assert.equal(download.suggestedFilename(),path.basename(relative));
      assert.deepEqual(fs.readFileSync(await download.path()),fs.readFileSync(path.join(tmp,relative)));
    };
    for (const name of ["werkstatt.sh","animation.sh"]) {
      await checkDownload(page.locator('.quest-native a[download="'+name+'"]'),"ath/quest/"+name);
    }
    await page.locator('.quest-native a').filter({hasText:"Open instructions"}).click();
    const guide=page.locator('.quest-native pre');
    await guide.waitFor();
    assert.equal(await guide.textContent(),fs.readFileSync(path.join(tmp,"ath/quest/README.md"),"utf8"));
    await page.goto(offlineURL.replace("#home","#course/files"));
    await checkDownload(page.locator('a[download="leviathan-klasse.sh"]'),"ath/kursanfang/leviathan-klasse.sh");
    await page.goto(offlineURL.replace("#home","#planet/orbit"));
    await page.locator(".p-hud").filter({hasText:"PREDICTED"}).waitFor();
    assert.match(await page.locator(".p-readout").innerText(),/CelesTrak/);
    await page.locator('.p-nav [href="#planet/radio"]').click();
    await page.locator('[data-field="rain"]').fill("50");
    assert.equal(await page.locator(".p-badge.p-warn").count(),1);
    await page.locator('.p-nav [href="#planet/net"]').click();
    await page.locator(".p-evidence button").first().click();
    await page.locator(".p-notes").filter({hasText:"EXPIRED"}).waitFor();
    await page.locator('[data-field="rain"]').evaluate(el=>{el.value="0";el.dispatchEvent(new Event("input"));});
    await page.locator(".p-evidence button").first().click();
    await page.locator(".p-notes").filter({hasText:"DELIVERED"}).waitFor();
    await page.goto(offlineURL.replace("#home","#lab/inventar"));
    await page.locator('[data-inventory="amount"]').fill("3");
    await page.locator('[data-inventory="submit"]').click();
    await page.locator('[data-inventory="prediction"]').fill("8");
    await page.locator('[data-inventory="decision"]').selectOption("true");
    await page.locator('[data-inventory="submit"]').click();
    assert.equal(await page.locator('[data-inventory="stock-b"]').textContent(),"8");
    for (const file of ["transfer.rs","Transfer.swift","Transfer.kt","Transfer.lean"]) {
      const relative = "gratis-lernen/inventar-quellen/" + file;
      const url = new URL(base + "inventar-quellen/" + file,address).href;
      const offlineBytes = await page.evaluate(async url => {
        const response = await fetch(url);
        if (!response.ok) throw Error("Course source unavailable offline");
        return Array.from(new Uint8Array(await response.arrayBuffer()));
      },url);
      assert.deepEqual(Buffer.from(offlineBytes),fs.readFileSync(path.join(tmp,relative)));
    }
    await page.goto(offlineURL.replace("#home","#room/binary"));await page.locator("canvas").first().waitFor({state:"attached"});
    await page.goto(offlineURL.replace("#home","#room/area"));
    await page.locator(".scenario-stage input").fill("5");
    assert.match(await page.locator(".solved .bench-read").innerText(),/25 m²/);
    await page.locator(".scenario-top button").first().click();
    assert.equal(new URL(page.url()).hash,"#atlas");
    await page.locator(".atlas-search-toggle").waitFor();
    assert.equal(await page.locator(".atlas-search-toggle").getAttribute("aria-expanded"),"false");
    assert.equal(await page.locator(".atlas-quick-search").isVisible(),false);
    await page.goto(offlineURL.replace("#home","#room/interval"));
    await page.locator(".scenario-stage input").first().fill("14");
    await page.locator(".scenario-stage input").last().fill("12");
    assert.match(await page.locator(".solved .bench-read").innerText(),/12 − 14 = -2/);
    await page.goto(offlineURL.replace("#home","#room/py-0-1"));
    assert.equal(await page.locator(".room-entrance").count(),1);
    await page.goto(offlineURL.replace("#home","#play/arrival"));await page.locator(".game-start").click();
    await page.locator('.game-adjust [data-sample="1"]').click();
    await page.locator(".game-adjust button").last().click();await page.locator(".game-answer").click();
    await page.locator(".choices button").first().waitFor();
    await page.goto(offlineURL.replace("#home","#atlas/library"));
    assert.match(await page.locator(".result-title").first().getAttribute("href"),/^#read\//);
    await page.goto(offlineURL.replace("#home","#read/py-0-1"));await page.locator(".reader h1").waitFor();
    await page.locator(".reading-lab:visible").waitFor();
    await page.locator(".reading-lab-continue").click();
    const stages=page.locator(".lesson-step");
    assert((await stages.count())>1);
    assert.equal(await page.locator(".lesson-step:visible").count(),1);
    await page.locator(".lesson-step-nav").getByRole("button",{name:"Continue"}).click();
    assert.match(await page.locator(".lesson-step-count").innerText(),/^Step 2 \/ /);
    assert.equal(await page.locator(".lesson-step:visible").count(),1);
    const pythonStep=await page.locator(".python-desk").evaluate(node=>Number(node.closest(".lesson-step").dataset.step));
    const visitPython=async()=>{
      const current=page.locator(".lesson-step:visible");
      for (let n=0;n<await stages.count();n++){
        if(Number(await current.getAttribute("data-step"))===pythonStep)return;
        const next=page.locator(".lesson-step-nav").getByRole("button",{name:"Continue"});
        if(await next.isDisabled()){
          // Use the answer printed in this English reading edition at its question gate.
          await current.getByRole("button",{name:/^He shows something on the screen$|^Shop$/}).click();
        }
        await next.click();
      }
      assert.fail("Python workbench was not reachable");
    };
    await visitPython();
    await page.locator(".python-desk-editor").fill('print("Hallo Welt")');
    await page.locator(".python-desk-run").click();
    assert.equal(await page.locator(".python-desk-output").innerText(),"Hallo Welt\n");
    await page.goto(offlineURL.replace("#home","#read/py-0-1"));
    await visitPython();
    assert.equal(await page.locator(".python-desk-editor").inputValue(),'print("Hallo Welt")');
    assert.equal(await page.locator(".python-desk-output").innerText(),"Hallo Welt\n");
    await page.setViewportSize({width:320,height:568});
    const size=await page.evaluate(()=>({height:document.documentElement.scrollHeight-window.innerHeight,width:document.documentElement.scrollWidth-window.innerWidth}));
    assert(size.height<=2 && size.width<=2,JSON.stringify(size));
    await page.setViewportSize({width:390,height:844});
    await page.goto(offlineURL.replace("#home","#profile"));
    await page.locator("details.profile-secondary").filter({hasText:/Profile and data|Notebook & data/}).locator("summary").first().click();
    await panel().waitFor();
    await page.waitForTimeout(500);
    assert.equal(await page.locator("details.profile-secondary").filter({hasText:/Profile and data|Notebook & data/}).evaluate(node=>node.open),true);
    await panel().getByRole("button",{name:"Check for an update"}).waitFor();
    await context.setOffline(false);blocked=false;poison=false;
    await panel().getByRole("button",{name:"Check for an update"}).click();
    await panel().getByText(/New edition saved/).waitFor();
    assert((await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL)).includes(first.id));
    await page.close();
    page=await context.newPage();
    await page.goto(address+home+"?lang=en#profile");await showSettings();await panel().waitFor();
    await page.waitForFunction(id=>navigator.serviceWorker.controller?.scriptURL.includes(id),second.id);
    const updated=await page.evaluate(()=>caches.keys());
    assert.equal(updated.length,1);assert(updated[0].endsWith(second.id));
    const walletPage=await context.newPage(),walletErrors=[];
    walletPage.on("pageerror",error=>walletErrors.push(error.message));
    await walletPage.addInitScript(()=>{
      const address="0x1111111111111111111111111111111111111111";
      window.__walletCalls=[];
      window.__discoveryRequests=0;
      window.addEventListener("eip6963:requestProvider",()=>window.__discoveryRequests++);
      window.ethereum={
        on(){},removeListener(){},
        async request({method}){
          window.__walletCalls.push(method);
          if(method==="eth_requestAccounts"){
            window.__selectedOptionConnectedWhenRequested=Boolean(window.__selectedOption?.isConnected);
            window.__userActivationWhenRequested=navigator.userActivation?.isActive ?? null;
            return [address];
          }
          if(method==="eth_chainId")return "0x1";
          if(method==="personal_sign"){
            await new Promise(resolve=>setTimeout(resolve,60));
            throw Object.assign(new Error("unsupported"),{code:-32601});
          }
          throw new Error("Unexpected wallet method: "+method);
        }
      };
    });
    await walletPage.setViewportSize({width:320,height:568});
    await walletPage.goto(address+home+"?lang=en#profile");
    assert.equal(await walletPage.locator(".profile-wallet-trigger").count(),1);
    assert.equal(await walletPage.locator(".profile-wallet-option").count(),0);
    assert.deepEqual(await walletPage.evaluate(()=>({requests:window.__discoveryRequests,calls:window.__walletCalls})),{requests:0,calls:[]});
    const openerBounds=await walletPage.locator(".profile-wallet-trigger").evaluate(node=>({bottom:node.getBoundingClientRect().bottom,height:innerHeight,scrollY}));
    assert(openerBounds.bottom<=openerBounds.height+2 && openerBounds.scrollY===0,JSON.stringify(openerBounds));
    await walletPage.locator(".profile-wallet-trigger").focus();
    await walletPage.keyboard.press("Enter");
    await walletPage.locator(".profile-wallet-option").first().waitFor();
    assert.equal(await walletPage.locator(".profile-wallet-trigger").getAttribute("aria-expanded"),"true");
    assert.equal(await walletPage.evaluate(()=>window.__discoveryRequests)>0,true);
    assert.deepEqual(await walletPage.evaluate(()=>window.__walletCalls),[]);
    const firstOption=await walletPage.locator(".profile-wallet-option").first().elementHandle();
    await walletPage.evaluate(()=>{
      window.__lateWalletCalls=[];
      const late={
        on(){},removeListener(){},
        async request({method}){
          window.__lateWalletCalls.push(method);
          if(method==="eth_requestAccounts"){
            window.__selectedOptionConnectedWhenRequested=Boolean(window.__selectedOption?.isConnected);
            window.__userActivationWhenRequested=navigator.userActivation?.isActive ?? null;
            return ["0x1111111111111111111111111111111111111111"];
          }
          if(method==="eth_chainId")return "0x1";
          if(method==="personal_sign"){
            await new Promise(resolve=>setTimeout(resolve,60));
            throw Object.assign(new Error("unsupported"),{code:-32601});
          }
          throw Error("Unexpected wallet method: "+method);
        }
      };
      const announceLate=()=>window.dispatchEvent(new CustomEvent("eip6963:announceProvider",{detail:{info:{name:"Second wallet"},provider:late}}));
      window.addEventListener("eip6963:requestProvider",announceLate);
      announceLate();
    });
    assert.equal(await walletPage.locator(".profile-wallet-option").count(),2);
    assert.equal(await firstOption.evaluate(node=>node.isConnected),true);
    await walletPage.locator(".profile-wallet-trigger").click();
    assert.equal(await walletPage.locator(".profile-wallet-option").count(),0);
    await walletPage.locator(".profile-wallet-trigger").click();
    await walletPage.locator(".profile-wallet-option").nth(1).waitFor();
    assert.equal(await walletPage.locator(".profile-wallet-option").count(),2);
    await walletPage.getByRole("button",{name:"Second wallet"}).evaluate(node=>window.__selectedOption=node);
    await walletPage.getByRole("button",{name:"Second wallet"}).click();
    await walletPage.locator(".profile-message").getByText(/Wallet request is pending/).waitFor();
    assert.equal(await walletPage.getByRole("button",{name:"Second wallet"}).isDisabled(),true);
    await walletPage.locator(".profile-message").getByText(/cannot sign the local sign-in message/).waitFor();
    assert.deepEqual(await walletPage.evaluate(()=>window.__walletCalls),[]);
    assert.deepEqual(await walletPage.evaluate(()=>window.__lateWalletCalls),["eth_requestAccounts","eth_chainId","personal_sign"]);
    assert.equal(await walletPage.evaluate(()=>window.__selectedOptionConnectedWhenRequested),true);
    assert.equal(await walletPage.evaluate(()=>window.__userActivationWhenRequested),true);
    assert.equal(await walletPage.locator(".profile-wallet-option").count(),2);
    const walletBounds=await walletPage.locator(".profile-message").evaluate(node=>({bottom:node.getBoundingClientRect().bottom,height:innerHeight,scrollY}));
    assert(walletBounds.bottom<=walletBounds.height+2 && walletBounds.scrollY===0,JSON.stringify(walletBounds));
    assert.deepEqual(walletErrors,[]);
    await walletPage.close();
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({layout:canonical?"domain":"pages",members:first.assets.length,planetOffline:true,bytes:first.assets.reduce((n,a)=>n+a[2],0),
      profileColorsChecked:6,savedPortraitAndPicture:true,
      freshConsent:true,offlineCourses:4,offlineNextLesson:"bash-list",offlineGame:true,offlineReader:true,offlineInventoryTransfer:true,offlineInventorySourceFiles:4,
      rejectedCorruption:true,corruptDownloads:corruptReads,laterEdition:true}));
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
