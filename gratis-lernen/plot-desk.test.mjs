import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import vm from "node:vm";
import {JSDOM} from "jsdom";
import {revisions} from "./catalog/index.mjs";
import {mountPlot,passedParabolaOriginal,passedParabolaTransfer} from "./plot-desk.mjs";
import {compileFormula} from "./plot-formula.mjs";
import {createRequire} from "node:module";

const sourceRoot=fileURLToPath(new URL("../",import.meta.url));
const packed=JSON.parse(readFileSync(new URL("./reading/matheanfassen.json",import.meta.url)));
const originalCompiler=createRequire(import.meta.url)("../plotter.js").compile;
const first=packed.entries["matheanfassen-1-2"].flatMap(b=>b.plot?[b.plot]:[]);
const plots=Object.values(packed.entries).flat().filter(b=>b.plot).map(b=>b.plot);
function mount(spec,{lang="de",start=null}={}){
  const window=new JSDOM("<main></main>").window;
  const host=window.document.querySelector("main");
  let saved=start,passed;
  const context=mountPlot(host,spec,{lang,read:()=>saved,write:s=>saved=s,onStatus:s=>passed=s});
  const set=(selector,value,event="input")=>{
    const node=host.querySelector(selector);
    node.value=value;
    node.dispatchEvent(new window.Event(event,{bubbles:true}));
  };
  return {host,window,context,set,save:()=>saved,passed:()=>passed,click:()=>host.querySelector(".plot-feedback").previousElementSibling.click()};
}
test("every pinned plot retains source fields and evaluates at the original bounds, defaults and targets",()=>{
  const sandbox={window:{}};
  const source=execFileSync("git",["show",revisions.studio+":curriculum.js"],{cwd:sourceRoot,encoding:"utf8",maxBuffer:24e6});
  vm.runInNewContext(source,sandbox,{timeout:10000});
  const lessons=sandbox.window.CURRICULUM.tracks.flatMap(t=>t.stages.flatMap(g=>g.lessons));
  let count=0;
  for(const lesson of lessons){
    for(const beat of lesson.beats||[]){
      if(beat.kind!=="plot")continue;
      count++;
      const plot=packed.entries[lesson.id].find(b=>b.plot).plot;
      const {html,kind,...original}=beat;
      const {type,id,lesson:sourceId,...declared}=plot;
      assert.deepEqual(declared,JSON.parse(JSON.stringify(original)),lesson.id);
      assert.equal(sourceId,lesson.id);
      assert.equal(type,"function-plot-v1");
      assert.equal(id,"plot-1");
      const params=beat.params||[];
      for(const field of ["fn","fn2"].filter(k=>beat[k])){
        const current=compileFormula(beat[field],params.map(p=>p.name)), old=originalCompiler(beat[field]);
        for(const target of [...["value","min","max"].map(key=>Object.fromEntries(params.map(p=>[p.name,p[key]]))),beat.challenge?.target].filter(Boolean)){
          for(let index=0;index<=20;index++){
            const x=beat.view.xmin+index*(beat.view.xmax-beat.view.xmin)/20;
            const scope={...target,x};
            const y=current(scope),expected=old.eval(scope);
            assert.ok(Object.is(y,expected)||Math.abs(y-expected)<1e-8,lesson.id+" "+field);
          }
        }
      }
    }
  }
  assert.equal(count,25);
  assert.equal(plots.length,26);
});
test("formula grammar accepts arithmetic and rejects unknown names, property access and partial input",()=>{
  for(const [src,value] of [["2x",4],["2^-3",.125],["-2^2",-4],["2^3^2",512],["2sin(pi/2)",2],["(x+1)(x-1)",3]]){
    assert.equal(compileFormula(src)({x:2}),value,src);
  }
  for(const src of ["", "Math.sin(x)", "constructor(x)", "log;1", "x=>2", "x^","2.1.1","sin()","2".repeat(121)]){
    assert.throws(()=>compileFormula(src),RangeError,src);
  }
});
test("all plots render with ranges, a changing graph, table, bounded zoom and reset in every reader language",()=>{
  for(const lang of ["de","en","ar","ru"])for(const spec of plots){
    const p=mount(spec,{lang});
    assert.ok(p.host.querySelector(".plot-curve").getAttribute("d").length>0,spec.lesson);
    assert.ok(p.host.querySelector(".plot-table td"));
    const sliders=p.host.querySelectorAll("input[type=range]");
    assert.equal(sliders.length,(spec.params||[]).length);
    if(spec.fn2)assert.ok(p.host.querySelector(".plot-curve.second").getAttribute("d").length>0);
    if(spec.challenge){
      assert.equal(p.passed(),false);
      for(const [key,val] of Object.entries(spec.challenge.target))p.set("[data-param="+key+"]",val);
      assert.equal(p.passed(),true);
    }
    const graph=p.host.querySelector("svg"),before=graph.querySelector(".plot-curve").getAttribute("d");
    const [closer,farther,reset]=p.host.querySelectorAll(".plot-navigation button");
    closer.click();
    assert.equal(p.save().zoom,1);
    graph.dispatchEvent(new p.window.KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));
    assert.ok(p.save().pan.x>0);
    reset.click();
    assert.equal(p.save().zoom,0); assert.equal(p.save().pan.x,0);
    assert.equal(graph.querySelector(".plot-curve").getAttribute("d"),before);
    for(let i=0;i<5;i++)farther.click();
    assert.equal(farther.disabled,true);
    p.window.close();
  }
});
test("original challenge and independent transfer need separate evidence and persist when exploring afterwards",()=>{
  const original=mount(first[0]);
  assert.equal(original.passed(),false);
  original.set("[data-param=a]","2");
  assert.equal(passedParabolaOriginal(original.save().proof),true);
  original.set("[data-param=a]","-2");
  assert.equal(mount(first[0],{start:original.save()}).passed(),true);
  const learner=mount(first[1],{lang:"ar",start:original.save()});
  assert.equal(learner.passed(),false);
  assert.ok(!learner.host.querySelector(".plot-table").textContent.includes("−3"));
  learner.set("[data-param=a]","-1.5");
  learner.set("[data-transfer-answer=y]","-9");
  learner.set("[data-transfer-answer=shape]","down-narrow","change");learner.click();
  assert.equal(learner.passed(),false);
  learner.set("[data-transfer-answer=y]","−١٣٫٥");
  learner.set("[data-transfer-answer=shape]","down-wide","change");learner.click();
  assert.equal(learner.passed(),false);
  learner.set("[data-transfer-answer=shape]","down-narrow","change");learner.click();
  assert.equal(learner.passed(),true);
  assert.ok(passedParabolaTransfer(learner.save().proof));
  assert.ok(learner.context().attempt.includes("−١٣٫٥"));
  learner.set("[data-param=a]","3");
  const restored=mount(first[1],{start:learner.save(),lang:"ru"});
  assert.equal(restored.host.querySelector("input[type=range]").value,"3");
  assert.equal(restored.passed(),true);
  assert.equal(mount(first[1],{start:{...learner.save(),proof:{...learner.save().proof,shape:"up-wide"}}}).passed(),false);
});
test("editable functions update graph and table; a rejected formula never leaves stale values",()=>{
  const p=mount(plots.find(b=>b.editable));
  p.set(".plot-formula input","1/x");
  assert.ok(p.host.querySelector("table").textContent.includes("nicht definiert"));
  assert.ok(p.host.querySelector(".plot-curve").getAttribute("d").split("M").length>=3);
  assert.ok(!p.host.querySelector(".plot-root-dot"));
  p.set(".plot-formula input","random(x)");
  assert.equal(p.host.querySelector(".plot-formula input").getAttribute("aria-invalid"),"true");
  assert.equal(p.host.querySelector(".plot-curve").getAttribute("d"),"");
  assert.equal(mount(plots.find(b=>b.editable),{start:p.save()}).host.querySelector(".plot-formula input").value,"random(x)");
});
test("the optional prediction is made before the first move and earns no skill",()=>{
  const p=mount(first[0]);
  p.set("[data-prediction]","up-wide","change");
  p.host.querySelector(".plot-prediction button").click();
  assert.equal(p.passed(),false);assert.equal(p.save().prediction,"up-wide");
  const reopened=mount(first[0],{start:p.save()});
  assert.equal(reopened.host.querySelector("[data-prediction]").disabled,true);
  reopened.set("[data-param=a]","-2");
  assert.equal(reopened.passed(),false);
  assert.equal(reopened.save().predictionTested,true);
  assert.match(reopened.host.querySelector(".plot-prediction p").textContent,/Vergleiche/);
  reopened.set("[data-param=a]","2");
  assert.equal(reopened.passed(),true);
  const skipped=mount(first[0]);skipped.set("[data-param=a]","2");
  assert.equal(skipped.save().prediction,"skipped");
  assert.equal(skipped.host.querySelector(".plot-prediction").hidden,true);
});
test("learner feedback events distinguish actual graph and zoom changes from unchanged or invalid input",()=>{
  const edited=mount(plots.find(b=>b.editable));
  const events=[];
  edited.host.addEventListener("reading-plot-change",e=>events.push(e.detail.kind));
  const input=edited.host.querySelector(".plot-formula input");
  edited.set(".plot-formula input","("+input.value+")");
  assert.deepEqual(events,[]);
  edited.set(".plot-formula input","unknown(x)");
  assert.deepEqual(events,[]);
  edited.set(".plot-formula input","x+1");
  assert.deepEqual(events,["formula"]);
  edited.host.querySelectorAll(".plot-navigation button")[2].click();
  assert.deepEqual(events,["formula"]);
  edited.host.querySelector(".plot-navigation button").click();
  assert.deepEqual(events,["formula","zoom"]);

  const slider=mount(first[0]),params=[];
  slider.host.addEventListener("reading-plot-change",e=>params.push(e.detail));
  const name="[data-param=a]";
  slider.set(name,slider.host.querySelector(name).value);
  assert.deepEqual(params,[]);
  slider.set(name,"-2");
  assert.equal(params.length,1);
  assert.deepEqual(params[0],{kind:"parameter",parameter:"a"});
  edited.window.close();
  slider.window.close();
});
