"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { createHash } = require("node:crypto");
const { once } = require("node:events");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || (process.env.CODEX_NODE_PACKAGES
  ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright"));

const firstNode = '.uf-node[data-station-id="course/computer"]';
const labels = { station: firstNode + " .uf-node-title", forward: ".uf-next" };
const actions = { learn: ".station-journal-learn", note: ".station-note-open" };

async function camera(page) {
  return page.locator(".uf-stage").evaluate(stage => {
    const {travel, cameraX, cameraY} = stage.dataset;
    const values = [travel, cameraX, cameraY].map(Number);
    if (!values.every(Number.isFinite)) throw Error("Missing rendered camera position");
    return values;
  });
}

async function clearPoint(page) {
  return page.locator(".uf-stage").evaluate(stage => {
    const r = stage.getBoundingClientRect();
    for (const fx of [.48, .24, .73, .36]) for (const fy of [.60, .46, .71]) {
      const x = r.x + r.width * fx, y = r.y + r.height * fy;
      const hit = document.elementFromPoint(x,y);
      if (stage.contains(hit) && !hit.closest("button,a,select,input")) return {x,y};
    }
    throw Error("No uncovered part of the flight surface");
  });
}

async function touchDrag(page, origin, dx, dy) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[origin]});
    for (let i=1;i<=5;i++) await session.send("Input.dispatchTouchEvent", {
      type:"touchMove",touchPoints:[{x:origin.x+dx*i/5,y:origin.y+dy*i/5}]
    });
    await session.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
  } finally { await session.detach(); }
}

async function checkFlight(page, mobile) {
  const stage = page.locator(".uf-stage");
  const box = await stage.boundingBox(), viewport = page.viewportSize();
  assert.ok(box.width >= viewport.width-2 && box.height >= viewport.height*.8,"Viewport-sized flight space");
  const landmark = page.locator(firstNode);
  const spacing = await stage.evaluate(stage=>{
    const bounds=stage.getBoundingClientRect();
    const nodes=[...stage.querySelectorAll(".uf-node")].map(node=>node.getBoundingClientRect());
    if(nodes.length<2)throw Error("Expected distinct projected stations");
    let minimumGap=Infinity;
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i];
      if(a.left<bounds.left||a.right>bounds.right||a.top<bounds.top||a.bottom>bounds.bottom)throw Error("Off-screen station button");
      for(const b of nodes.slice(i+1)){
        minimumGap=Math.min(minimumGap,Math.hypot(Math.max(0,a.left-b.right,b.left-a.right),
          Math.max(0,a.top-b.bottom,b.top-a.bottom)));
      }
    }
    return {visible:nodes.length,minimumGap};
  });
  assert.ok(spacing.minimumGap>=4,"Projected stations need separate pointer targets");
  const centers = () => stage.locator(".uf-node").evaluateAll(nodes=>Object.fromEntries(nodes.map(node=>{
    const r=node.getBoundingClientRect();
    return [node.dataset.stationId,[r.x+r.width/2,r.y+r.height/2]];
  })));
  const initialCenters=await centers();
  const start = await camera(page), before = await landmark.boundingBox();
  const origin = await clearPoint(page);
  if (mobile) await touchDrag(page,origin,0,-28);
  else {
    await page.mouse.move(origin.x,origin.y);
    await page.mouse.wheel(0,40);
  }
  await page.waitForFunction(from => Math.abs(Number(document.querySelector(".uf-stage").dataset.travel)-from)>.1, start[0]);
  const after = await camera(page), moved = await landmark.boundingBox();
  const motions=Object.entries(await centers()).filter(([id])=>initialCenters[id])
    .map(([id,[x,y]])=>[x-initialCenters[id][0],y-initialCenters[id][1]]);
  const parallax=Math.max(...motions.flatMap(([dx,dy],i)=>motions.slice(i+1).map(([vx,vy])=>Math.hypot(dx-vx,dy-vy))));
  assert.ok(parallax>1,"Stations must move relative to one another in projection");
  assert.ok(Math.abs(after[0]-start[0])<7,"Small input leaves the camera between navigation steps");
  assert.ok(Math.hypot(moved.x-before.x,moved.y-before.y)>.75 || Math.abs(moved.width-before.width)>.5,
    "The same station changes its projected screen location or size");

  await page.waitForTimeout(550); // Past the previous 190 ms snap-back and 490 ms station flight.
  assert.deepEqual(await camera(page),after,"Camera retains intermediate depth after release");
  if (mobile) await touchDrag(page,await clearPoint(page),32,0);
  else {
    await stage.focus();
    await page.keyboard.down("ArrowRight");
    try {
      await page.waitForFunction(from=>Math.abs(Number(document.querySelector(".uf-stage").dataset.cameraX)-from)>.1,after[1]);
    } finally { await page.keyboard.up("ArrowRight"); }
  }
  const sideways = await camera(page);
  assert.ok(Math.abs(sideways[1]-after[1])>.1,"Lateral input changes view independently of depth");
  assert.equal(sideways[0],after[0]);
  assert.equal(await page.locator(".universe-station:visible").count(),0,"Travel does not open a station");
  const fullscreen = page.locator(".uf-fullscreen");
  await fullscreen.click();
  await page.waitForFunction(()=>Boolean(document.fullscreenElement));
  await fullscreen.click();
  await page.waitForFunction(()=>!document.fullscreenElement);
  return {start,depthAfterRelease:after,lateral:sideways,projectedShift:Math.hypot(moved.x-before.x,moved.y-before.y),parallax,spacing};
}

async function anchorGap(page) {
  return page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const target = document.querySelector(".uf-node[aria-expanded=true]").getBoundingClientRect();
    const menu = document.querySelector(".atlas-station-tools").getBoundingClientRect();
    if (menu.left < -1 || menu.right > innerWidth+1 || menu.top < -1 || menu.bottom > innerHeight+1) {
      throw Error("Station tools extend outside " + innerWidth + "×" + innerHeight + ": " +
        [menu.left,menu.top,menu.right,menu.bottom].map(Math.round).join(", ") + " (" + document.documentElement.lang + ")");
    }
    return Math.hypot(Math.max(0,menu.left-target.right,target.left-menu.right),
      Math.max(0,menu.top-target.bottom,target.top-menu.bottom));
  });
}

async function tabTo(page, control) {
  for (let i=0;i<100;i++) {
    await page.keyboard.press("Tab");
    if (await control.evaluate(el=>el===document.activeElement && el.matches(":focus-visible"))) return;
  }
  assert.fail("Cannot tab to " + control);
}

// Two screenshots preserve opacity, CSS filters, canvas layers and gradients.
// The inset color swatch supplies solid text color without glyph antialiasing.
async function measure(page, selectors, focused) {
  const {areas, ring} = await page.evaluate(({selectors, focused})=>{
    const areas = {};
    for (const [name,selector] of Object.entries(selectors)) {
      const el = document.querySelector(selector);
      const range = document.createRange();
      range.selectNodeContents(el);
      areas[name] = Array.from(range.getClientRects(),r=>r.toJSON());
    }
    const el = focused && document.querySelector(focused);
    const style = el && getComputedStyle(el), r = el?.getBoundingClientRect();
    const w = parseFloat(style?.outlineWidth), gap = parseFloat(style?.outlineOffset);
    return {areas, ring:el ? {x:r.x+r.width/2,y:r.y-gap-w/2,w,style:style.outlineStyle} : null};
  }, {selectors,focused});
  const all = Object.values(selectors).join(",");
  const hide = all + "{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}";
  const background = await page.screenshot({style:hide});
  const solid = await page.screenshot({style:hide + all + "{box-shadow:inset 0 0 0 100vmax currentColor!important}"});
  const unfocused = focused && await page.screenshot({style:hide + focused + "{outline:none!important}"});
  return page.evaluate(async ({bg, fg, noRing, areas,ring})=>{
    async function read(data) {
      const image = new Image();
      image.src = "data:image/png;base64,"+data;
      await image.decode();
      const c = document.createElement("canvas");
      c.width=image.width;c.height=image.height;
      const ctx=c.getContext("2d");ctx.drawImage(image,0,0);
      return ctx.getImageData(0,0,c.width,c.height);
    }
    const [bgFrame, fgFrame] = await Promise.all([read(bg),read(fg)]);
    function light(frame,x,y) {
      const i=4*(Math.floor(y)*frame.width+Math.floor(x));
      const linear=value=>{const c=value/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;};
      return .2126*linear(frame.data[i])+.7152*linear(frame.data[i+1])+.0722*linear(frame.data[i+2]);
    }
    function ratio(x,y,comparison=fgFrame){
      const a=light(bgFrame,x,y),b=light(comparison,x,y);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    }
    const result={};
    for (const [name,lines] of Object.entries(areas)){
      let minimum=Infinity, sampled=0;
      for(const r of lines){
        if(r.left<0||r.top<0||r.right>bgFrame.width||r.bottom>bgFrame.height)throw Error(name+" outside viewport");
        // Font metrics can extend beyond the element's line box. Sample the
        // middle band of each line, fully inside the solid-color swatch.
        const y0=Math.ceil(r.top+r.height*.33), y1=Math.floor(r.bottom-r.height*.33);
        for(let y=y0;y<y1;y++)for(let x=Math.ceil(r.left+1);x<Math.floor(r.right-1);x++){
          minimum=Math.min(minimum,ratio(x,y));sampled++;
        }
      }
      if (!sampled) throw Error("Empty " + name);
      result[name]={ratio:minimum,pixels:sampled};
    }
    if (ring) {
      if (ring.style==="none" || ring.w<1 || ring.y<0) throw Error("Focus outline missing");
      result.focusRing={ratio:ratio(ring.x,ring.y,await read(noRing))};
    }
    return result;
  },{bg:background.toString("base64"),fg:solid.toString("base64"),noRing:unfocused?.toString("base64"),areas,ring});
}

async function textZoom(page, atlas) {
  const results=[];
  await page.setViewportSize({width:320,height:850});
  for(const lang of ["de","en","ar","ru"]){
    const url=new URL(atlas);url.searchParams.set("lang",lang);
    await page.goto(url.href);
    await page.locator(firstNode).waitFor();
    await page.evaluate(()=>{ document.documentElement.style.fontSize="200%"; });
    await page.locator(firstNode).click();
    const note=page.locator(".station-journal-note");
    assert.equal(await note.count(),0);
    await page.locator(actions.note).click();
    await note.waitFor();
    const gap=await anchorGap(page);
    await note.scrollIntoViewIfNeeded();
    const row=await page.evaluate(()=>{
      const root=document.documentElement;
      const drawer=document.querySelector(".universe-station");
      const b=drawer.getBoundingClientRect();
      const overflowing=[...drawer.querySelectorAll("a,button,textarea")].filter(el=>{
        const r=el.getBoundingClientRect();
        return r.width>0 && (r.left < b.left-1 || r.right > b.right+1);
      }).map(el=>el.className);
      const viewport=document.querySelector(".atlas-station-tools").getBoundingClientRect();
      const editor=drawer.querySelector("textarea").getBoundingClientRect();
      return {lang:root.lang,dir:root.dir,font:getComputedStyle(root).fontSize,viewport:root.clientWidth,
        content:root.scrollWidth,overflowing,editorInView:editor.top>=viewport.top-1 && editor.bottom<=viewport.bottom+1};
    });
    assert.equal(row.lang,lang);
    assert.equal(row.dir,lang==="ar"?"rtl":"ltr");
    assert.equal(row.font,"32px");
    assert.equal(row.content,row.viewport);
    assert.deepEqual(row.overflowing,[]);
    assert.ok(row.editorInView,lang+" editor reachable inside scrollable station tools");
    assert.ok(gap<=30,lang+" editor separated from station by "+gap);
    results.push({...row,gap});
  }
  return results;
}

async function main() {
  const output=process.env.ATLAS_RECEIPT_DIR;
  if(output)await fs.mkdir(output,{recursive:true});
  let server,browser;
  try {
    let source=process.env.LERNANGEBOT_BASE_URL;
    if(!source){
      server=spawn(process.execPath,[require.resolve("./serve.js")],{windowsHide:true,stdio:["ignore","pipe","inherit"]});
      const [address]=await once(server.stdout,"data");
      source=new URL("/gratis-lernen/",address.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    }
    const atlas=new URL(source);atlas.searchParams.set("lang","de");atlas.hash="atlas";
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
    const cases=[],flight=[], minima={};
    let zoom,stylesheets;
    for(const theme of ["light","dark"])for(const width of [375,1280]){
      const context=await browser.newContext({locale:"de",colorScheme:theme,viewport:{width,height:850},deviceScaleFactor:1,
        hasTouch:width===375,reducedMotion:"reduce"});
      try {
        const page=await context.newPage();
        const files=["atlas.css","universe-flight.css","universe-station.css"];
        const responses=await Promise.all([...files.map(file=>page.waitForResponse(r=>r.url()===new URL(file,atlas).href)),page.goto(atlas.href)]);
        const digests={};
        for(const [index,file] of files.entries()){
          const css=responses[index];
          assert.ok(css.ok(),file);
          digests[file]=createHash("sha256").update(await css.body()).digest("hex");
        }
        if(stylesheets)assert.deepEqual(digests,stylesheets,"Stylesheet changed during browser checks");
        stylesheets=digests;
        await page.locator(firstNode).waitFor();
        await page.evaluate(()=>document.fonts.ready);
        flight.push({width,theme,...await checkFlight(page,width===375)});
        await page.goto(atlas.href);
        const first=page.locator(firstNode);
        await first.waitFor();
        for(const [scene,selectors,subject] of [["flight",labels,".uf-next"],["station",actions,actions.note]]){
          const stable=await camera(page);
          if(scene==="station"){
            await first.click();
            assert.ok(await anchorGap(page)<=30,"Tools open beside chosen node");
            assert.equal(await page.locator(".station-journal-note").count(),0);
            assert.deepEqual(await camera(page),stable);
          }
          for(const state of ["normal","hover","focus"]){
            const target=page.locator(subject);
            if(state==="hover")await target.hover();
            else await page.mouse.move(0,0);
            if(state==="focus")await tabTo(page,target);
            const values=await measure(page,selectors,state==="focus"?subject:null);
            cases.push({theme,width,scene,state,values});
            for(const [part,{ratio}] of Object.entries(values))minima[part]=Math.min(minima[part]??Infinity,ratio);
            if(output && state==="normal")await page.screenshot({path:path.join(output,scene+"-"+theme+"-"+width+".png")});
          }
          if(scene==="station"){
            await page.keyboard.press("Enter");
            await page.locator(".station-journal-note").waitFor();
            assert.deepEqual(await camera(page),stable);
            await page.locator(".station-journal-back").click();
            assert.deepEqual(await camera(page),stable);
          }
        }
        if(theme==="light" && width===375)zoom=await textZoom(page,atlas);
      } finally {await context.close();}
    }
    const report={browser:browser.version(),route:atlas.hash,stylesheets,flight,zoom,minima,cases};
    if(output)await fs.writeFile(path.join(output,"messung.json"),JSON.stringify(report,null,2)+"\n");
    console.log(JSON.stringify({cases:cases.length,minima,zoom,flight}));
    for(const [name,ratio] of Object.entries(minima))assert.ok(ratio>=(name==="focusRing"?3:4.5),name+" contrast "+ratio.toFixed(2));
  } finally {server?.kill();await browser?.close();}
}

main().catch(error=>{console.error(error);process.exitCode=1;});
