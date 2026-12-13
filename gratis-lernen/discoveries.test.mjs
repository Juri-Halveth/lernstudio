import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { earlierIds, earlierStations, lessons, library } from "./catalog/index.mjs";
import { discoveries, topics, topicForWorkshop } from "./catalog/discoveries.mjs";
import { drawing, initialState, instruments, lightLoss, orbit, turnAt, point, sampleGaps, series } from "./discovery-models.mjs";
import { mountDiscovery, showArchive } from "./discoveries.mjs";
import { readingEdition } from "./reader.mjs";
import { readingModel } from "./reading-models.mjs";
import { chapterExperiment } from "./catalog/chapter-experiments.mjs";

const langs=["de","en","ar","ru"];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, a+" ≠ "+b);
function page(){
  const dom=new JSDOM("<!doctype html><main></main>",{url:"https://example.test/",pretendToBeVisual:true});
  const doc=dom.window.document,errors=[];
  dom.window.addEventListener("error",event=>errors.push(event.message));
  const el=(name,attrs,...children)=>{
    const node=doc.createElement(name);
    for(const [attr,value] of Object.entries(attrs)){
      if(attr==="click")node.addEventListener("click",value);
      else if(value!=null)node.setAttribute(attr,value);
    }
    node.append(...children.flat().filter(c=>c!=null));
    return node;
  };
  return {doc,errors,host:doc.querySelector("main"),el,library,
    button:(label,click,cls)=>el("button",{click,class:cls},label),
    link:(label,href,cls)=>el("a",{href,class:cls},label)};
}

test("Projection, harmonics and samples have independent reference values",()=>{
  assert.deepEqual(point(0),[1,0]);
  assert.deepEqual(point(90),[0,1]);
  assert.deepEqual(point(270),[0,-1]);
  assert.deepEqual(point(360),point(0));
  close(point(30)[1],.5);
  close(point(150)[0],-Math.sqrt(3)/2);
  for(let a=0;a<=360;a++){
    const [x,y]=point(a);
    close(x*x+y*y,1);
    close(y,point(180-a)[1]);
  }
  close(series(.25,1),4/Math.PI);
  close(series(.25,3),4/Math.PI*(1-1/3+1/5));
  close(series(.5,12),0);
  assert.equal(sampleGaps(8).filter(Boolean).length,0);
  // sin(iπ − iπ/10) matches sin(iπ/10) at odd i and at the two zero crossings.
  assert.deepEqual(sampleGaps(20).flatMap((gap,i)=>gap?[i]:[]),[2,4,6,8,12,14,16,18]);
});

test("Transit uses the area ratio only at full overlap, including continuous contact limits",()=>{
  close(lightLoss(.1,0),.01);
  close(lightLoss(.2,0),.04);
  for(let k=5;k<=30;k++){
    const r=k/100;
    close(lightLoss(r,1-r),r*r);
    close(lightLoss(r,1+r),0);
    // The common chord passes through the planet’s center at this distance.
    const d=Math.sqrt(1-r*r);
    close(lightLoss(r,d),(Math.asin(r)-d*r)/Math.PI+r*r/2);
    let last=r*r;
    for(let i=0;i<=150;i++){
      const loss=lightLoss(r,i/100);
      assert.ok(loss>=-1e-9 && loss<=last+1e-9);
      last=loss;
    }
  }
});

test("The model readouts distinguish changes, counterexamples and limiting cases",()=>{
  const {doc}=page();
  function values(id,changes){
    const state={...initialState(id),...changes};
    return instruments[id].draw(drawing(doc,id),state,"de").map(x=>x[1]);
  }
  assert.deepEqual(values("rad",{angle:360,r:2}),["2 m","12.57 m","12.57 m"]);
  assert.deepEqual(values("messung",{count:10}),["22 °C","2 °C"]);
  assert.deepEqual(values("messung",{count:10,correct:true}),["20 °C","0 °C"]);
  assert.deepEqual(values("bindung",{angle:180}),["0 μ"]);
  assert.deepEqual(values("bindung",{angle:120}),["1 μ"]);
  assert.deepEqual(values("leben",{a:20,b:10}),["20 %","10 %","2 %"]);
  assert.deepEqual(values("viertel",{voters:40}),[25,25,"50 %"]);
  assert.deepEqual(values("viertel",{voters:90}),[45,55,"45 %"]);
  for(let mask=0;mask<8;mask++){
    const flags=[1,2,4].map(bit=>Boolean(mask&bit));
    const [round,stripe,dot]=flags;
    assert.deepEqual(values("spuren",{round,stripe,dot}),[8/(2**flags.filter(Boolean).length)+" / 8"]);
  }
  for(const x of [1,2,8,9]){
    const [a,b]=values("lernen",{x});
    assert.equal(a,b);
  }
  for(const x of [4,5,6])assert.deepEqual(values("lernen",{x}),[1,0]);
  assert.deepEqual(values("denken",{width:4,reverse:true}),["R","Gegenbeispiel"]);
  assert.deepEqual(values("denken",{width:3,reverse:true}),["Q, R","Kein Gegenbeispiel"]);
  doc.defaultView.close();
});

test("Every discovery is reachable, has a model and offers another question and a free reading",()=>{
  const ids=new Set(discoveries.map(t=>t.id));
  assert.equal(ids.size,12);
  assert.equal(discoveries.length,ids.size);
  assert.deepEqual(new Set(Object.keys(instruments)),ids);
  for(const start of ids){
    const seen=new Set([start]);
    for(const id of seen)for(const next of topics.get(id).next){
      assert.ok(next!==id && topics.has(next));
      seen.add(next);
    }
    assert.deepEqual(seen,ids);
  }
  const prior=lessons.filter(l=>l.workshop).map(l=>l.id);
  assert.equal(prior.length,13);
  for(const id of prior)assert.ok(ids.has(topicForWorkshop[id]));
  for(const lang of langs){
    const ui=page(), {host,doc}=ui;
    const find=s=>host.querySelector(s);
    for(const t of discoveries){
      const entry=library.find(l=>l.id===t.read);
      assert.ok(entry && !earlierIds.has(entry.id));
      for(const field of ["world","title","tryIt","idea","depth"])assert.ok(t[field][lang].trim());
      const dispose=mountDiscovery(host,{...ui,lang,id:t.id});
      assert.ok(doc.title.startsWith(t.title[lang]));
      assert.ok(find("h1").textContent.trim());
      assert.equal(find("dialog").open,false);
      assert.equal(find(".idea-bench").querySelectorAll("a,aside,textarea,p,details,select,.idea-readings,.idea-formula").length,0);
      assert.equal(find(".idea-why").hidden,true);
      assert.equal(find(".idea-next").hidden,true);
      assert.equal(find(".idea-run:not([hidden])"),null);
      assert.equal([...host.querySelectorAll(".idea-controls > *")].filter(e=>!e.hidden).length,t.id==="kreis"?0:1);
      assert.equal(find("svg").getAttribute("aria-label"),t.title[lang]);
      assert.equal(find(".idea-reading").hash,entry.url+"/frei");
      assert.equal(find(".idea-source a").protocol,"https:");
      const before=find(".idea-readings").textContent;
      find(".idea-menu").click();
      assert.equal(find("dialog").open,true);
      find(".idea-nav .idea-item:nth-of-type(2)").click();
      assert.equal(find(".idea-values").hidden,false);
      find(".idea-save").click();
      find(".idea-close").click();
      assert.equal(find("dialog").open,false);
      assert.ok(find(".idea-compare").textContent);
      for(const input of host.querySelectorAll(".idea-controls input,.idea-precision input")){
        assert.ok(input.getAttribute("aria-label"));
        for(const v of [input.min,input.max]){
          input.value=v;
          input.dispatchEvent(new doc.defaultView.Event("input"));
          assert.doesNotMatch(find(".idea-bench").innerHTML,/NaN|undefined|Infinity/);
          assert.doesNotMatch(find(".idea-readings").textContent,/NaN|undefined|Infinity/);
        }
      }
      for(const button of host.querySelectorAll(".idea-switch")){
        const from=button.getAttribute("aria-pressed");
        button.click();
        assert.notEqual(button.getAttribute("aria-pressed"),from);
      }
      if(t.id==="kreis")assert.ok(find(".idea-turn").textContent);
      find(".idea-why").click();
      assert.equal(find(".idea-guide").hidden,false);
      find(".idea-depth").click();
      assert.equal(find(".idea-guide").hidden,true);
      assert.equal(find(".idea-formula").parentElement.hidden,false);
      find(".idea-menu-back").click();
      find(".idea-reset").click();
      assert.equal(find(".idea-readings").textContent,before);
      assert.equal(find(".idea-compare").textContent,"");
      assert.equal(!!find(".idea-run"),!!instruments[t.id].play);
      find(".idea-run:not([hidden])")?.click();
      dispose();
      assert.equal(doc.body.classList.contains("in-discovery"),false);
      host.replaceChildren();
    }
    assert.equal(doc.defaultView.localStorage.length,0);
    assert.deepEqual(ui.errors,[]);
    doc.defaultView.close();
  }
});

test("The circle responds to a tap or turn before any plot is visible",()=>{
  const {cx,cy,r}=orbit;
  assert.equal(turnAt(cx+r,cy,0,false),0);
  assert.equal(turnAt(cx+r/2,cy-r/2,0,false),45);
  assert.equal(turnAt(cx,cy-r,0,false),90);
  assert.equal(turnAt(cx,cy,47,false),47);
  assert.equal(turnAt(cx-r,cy,90,true),180);
  assert.equal(turnAt(cx,cy+r,180,true),270);
  assert.equal(turnAt(cx+r,cy,270,true),360);
  assert.equal(turnAt(cx+r,cy,0,true),0);
  for(const lang of langs){
    const ui=page(),{host,doc}=ui;
    const find=s=>host.querySelector(s);
    const header=doc.createElement("header"),footer=doc.createElement("footer");
    header.className="masthead";
    doc.body.prepend(header);doc.body.append(footer);
    const dispose=mountDiscovery(host,{...ui,lang});
    assert.equal(find(".idea-site header"),header);
    const handle=find('[role="slider"]');
    const press=key=>handle.dispatchEvent(new doc.defaultView.KeyboardEvent("keydown",{key}));
    assert.equal(handle.getAttribute("aria-valuenow"),"0");
    assert.equal(find("polyline"),null);
    press("PageUp");press("PageUp");
    assert.equal(handle.getAttribute("aria-valuenow"),"30");
    assert.ok(find(".idea-target"));
    press("End");
    assert.equal(handle.getAttribute("aria-valuenow"),"90");
    assert.equal(find("polyline"),null);
    assert.equal(find(".idea-next").hidden,false);
    find(".idea-next").click();
    const end=()=>find("polyline").getAttribute("points").split(" ").at(-1).split(",").map(Number);
    assert.deepEqual(end(),[orbit.start+orbit.width/4,cy-r]);
    press("End");
    assert.deepEqual(end(),[orbit.start+orbit.width,cy]);
    assert.equal(handle.getAttribute("aria-valuenow"),"360");
    find(".idea-next").click();
    assert.equal(find("polyline"),null);
    find(".idea-menu").click();
    dispose();
    assert.equal(doc.body.firstElementChild,header);
    assert.equal(doc.body.lastElementChild,footer);
    assert.deepEqual(ui.errors,[]);
    doc.defaultView.close();
  }
});

test("Only identical replacements leave the main globe. Historical IDs and editions remain usable",async()=>{
  assert.equal(library.length,733);
  assert.equal(earlierIds.size,67);
  assert.equal(library.filter(item=>item.variant).length,19);
  assert.equal(library.filter(item=>readingModel(item,"de")?.shared).length,37);
  const ui=page();
  showArchive(ui.host,{...ui,groups:earlierStations,lang:"de"});
  const links=new Set([...ui.host.querySelectorAll("a")].map(a=>a.hash));
  for(const [main,...others] of earlierStations){
    assert.ok(!earlierIds.has(main.id));
    for(const entry of others){
      assert.ok(earlierIds.has(entry.id) && links.has(entry.url+"/frei"));
      assert.ok(links.has("#atlas/station/"+encodeURIComponent("read/"+entry.id)));
      for(const lang of langs)assert.deepEqual(await readingEdition(entry,{lang}),await readingEdition(main,{lang}));
    }
  }
  ui.doc.defaultView.close();
});

test("Chapter-specific paper observations have a distinct first action and follow-up",()=>{
  for(const lang of langs){
    const activities=library.map(l=>chapterExperiment(l.id,lang)).filter(Boolean);
    assert.equal(activities.length,24);
    for(const i of [0,1])assert.equal(new Set(activities.map(a=>a.steps[i])).size,activities.length);
    assert.ok(activities.every(a=>a.why.length && a.steps.every(s=>s.trim()!=="")));
  }
});

test("Code results preserve spaces, punctuation and the original program in translated pages",async()=>{
  const readTrack=async t=>JSON.parse(await readFile(new URL("./reading/"+t+".json",import.meta.url),"utf8"));
  for(const lang of langs){
    const load=id=>readingEdition(library.find(l=>l.id===id),{lang,readTrack});
    const {blocks}=await load("py-0-4");
    const q=blocks.find(b=>b.question);
    assert.ok(q.choices.some(c=>c[0].code==="Hallo Jarvis"));
    assert.equal(q.choices[q.correct][0].code,"HalloJarvis");
    const js=(await load("js-5-4")).blocks.filter(b=>b.question).at(-1);
    assert.equal(js.choices[js.correct][0].code,"Jarvis zahlt 10 Euro.");
  }
});
