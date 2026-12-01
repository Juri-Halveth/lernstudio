"use strict";
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const {chromium}=require(process.env.CODEX_NODE_PACKAGES?path.join(process.env.CODEX_NODE_PACKAGES,"playwright"):"playwright");
const root=path.resolve(__dirname,".."),allowed=new Set(require("./gratis-files.js"));
const mime={".mjs":"text/javascript",".js":"text/javascript",".html":"text/html",".css":"text/css",".json":"application/json"};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,"http://127.0.0.1");
  let file=url.pathname.slice(1);
  if(file.endsWith("/"))file+="index.html";
  if(!allowed.has(file))return res.writeHead(404).end();
  res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  fs.createReadStream(path.join(root,file)).pipe(res);
});
const cases=[
  {lang:"de",width:1150,quiet:true,input:"keyboard",lesson:"binary"},
  {lang:"en",width:430,quiet:false,input:"tap",lesson:"arrival"},
  {lang:"ar",width:360,quiet:true,input:"tap",lesson:"binary"},
  {lang:"ru",width:900,quiet:false,input:"shortcut",lesson:"arrival"}
];
async function check(browser,address,c){
  const context=await browser.newContext({viewport:{width:c.width,height:860},hasTouch:c.input==="tap",reducedMotion:c.quiet?"reduce":"no-preference"});
  try{
    const page=await context.newPage(),errors=[];
    page.on("pageerror",err=>errors.push(err.message));
    const url=address+"/gratis-lernen/?lang="+c.lang+"#room/"+c.lesson;
    await page.goto(url);await page.locator(".room-release").click();
    const canvas=page.locator(".room-viewport canvas"),panel=page.locator(".signal-panel"),toggles=panel.locator(".signal-toggle");
    if(c.input==="keyboard"){
      await canvas.focus();
      for(let i=0;i<8;i++)await page.keyboard.press("w");
      await page.keyboard.press("e");
    }else if(c.input==="tap"){
      const box=await canvas.boundingBox();
      const focus=Math.min(box.width*.73,box.height*1.05);
      await page.touchscreen.tap(box.x+box.width*.5,box.y+box.height*.45-(2.19-1.6)*focus/(11.64-1.55));
    }else{
      await page.locator(".room-actions button").first().click();
      await page.locator(".room-actions button").nth(1).click();
    }
    await panel.waitFor();
    assert.equal(await page.locator("html").getAttribute("dir"),c.lang==="ar"?"rtl":"ltr");
    const verifyLayout=async()=>{
      const widths=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
      assert(widths[1]<=widths[0]+1,JSON.stringify(widths));
    };
    const send=panel.locator(".signal-submit button").nth(0),next=panel.locator(".signal-submit button").nth(1);
    async function activate(locator){
      if(c.input==="keyboard"){await locator.focus();await page.keyboard.press("Space");}
      else if(c.input==="tap")await locator.tap();
      else await locator.click();
    }
    await activate(send);
    assert.equal(await next.isVisible(),false);
    assert.equal(await panel.locator('.signal-fixture[data-active="true"]').count(),0);
    for(let i=0;i<3;i++){
      const bitChanges=[[0],[0,1],[0]][i];
      for(const index of bitChanges)await activate(toggles.nth(index));
      await activate(send);await next.waitFor();
      const output=[2,1,3][i];
      assert.equal(await panel.locator(".signal-fixture-"+output).getAttribute("data-active"),"true");
      assert.equal(await panel.locator('.signal-phases [data-done="true"]').count(),i+1);
      if(c.quiet&&output===2)assert.equal(await panel.locator(".signal-fixture-2 i").evaluate(el=>getComputedStyle(el).animationName),"none");
      await verifyLayout();
      if(i===0&&process.env.SIGNAL_STATION_SCREENSHOTS){
        const dir=process.env.SIGNAL_STATION_SCREENSHOTS;fs.mkdirSync(dir,{recursive:true});
        await panel.screenshot({path:path.join(dir,"schleusenstation-"+c.lang+".png")});
      }
      if(i===0&&c.input==="keyboard"){
        await page.keyboard.press("Escape");assert.equal(await panel.isVisible(),false);
        await page.keyboard.press("Enter");await panel.waitFor();assert.equal(await next.isVisible(),true);
      }
      await activate(next);
    }
    await page.waitForFunction(hash=>location.hash===hash,"#play/"+c.lesson);
    assert.equal(new URL(page.url()).hash,"#play/"+c.lesson);await page.locator(".choices button").first().waitFor();
    await page.reload();await page.locator(".choices button").first().waitFor();
    assert(await page.evaluate(()=>Object.keys(localStorage).some(key=>key.endsWith(":room-signal-route")&&localStorage.getItem(key)==="1")));
    await page.goto(url.replace("#room/"+c.lesson,"#room/py-0-1"));
    await page.locator(".room-release").click();await page.locator(".room-actions button").first().click();
    assert.equal(await page.locator(".room-actions button").nth(1).isVisible(),false);
    await page.locator(".room-actions button").nth(2).click();await page.locator(".reader h1").waitFor();
    assert.deepEqual(errors,[]);
    console.log(c.lang,c.width,c.input,"wrong output / 3 circuits / saved / original route / archive verified");
  }finally{await context.close();}
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.LERNSTUDIO_CHROME||undefined});
  try{for(const c of cases)await check(browser,"http://127.0.0.1:"+server.address().port,c);}
  finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
