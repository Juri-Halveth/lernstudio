import {test} from "node:test";
import assert from "node:assert/strict";
import {JSDOM} from "jsdom";
import {gateVerdict, mountScienceDesk, normalizeScienceAttempt, passedBotanyAttempt,
  passedPassageAttempt, projectDivision, scienceAttemptSummary, specimens, specimenWidth, unprojectDivision} from "./science-desk.mjs";

test("scale and specimen use the same transform at both zoom settings and any viewport width",()=>{
  for (const [i,s] of specimens.entries()) {
    for (const zoom of [1,1.5]) for (const viewport of [320,480,1000]) {
      const px = v=>projectDivision(v,zoom)*viewport/480;
      const span = px(s.edges[1])-px(s.edges[0]);
      const bar = px(s.barDivisions)-px(0);
      assert.ok(Math.abs(span/bar*s.barUm-[75,80][i]) < 1e-8);
      assert.equal(specimenWidth(s,...s.edges),[75,80][i]);
      assert.equal(unprojectDivision(projectDivision(s.edges[0],zoom),zoom),s.edges[0]);
    }
  }
});

test("incomplete gate data may permit a decision or leave competing outcomes",()=>{
  const base={bodyW:12,bodyH:8,gap:10,extra:null,height:10};
  assert.equal(gateVerdict(base),"open");
  assert.equal(gateVerdict({...base,extra:0}),"blocked");
  assert.equal(gateVerdict({...base,extra:2}),"fits");
  assert.equal(gateVerdict({...base,height:7}),"blocked");
  assert.equal(gateVerdict({...base,gap:12}),"fits");
  assert.equal(gateVerdict({...base,gap:12,height:null}),"open");
});

test("complete both onion samples and make a targeted independent measurement on each",()=>{
  const state=normalizeScienceAttempt("botany",null);
  for(const [i,s] of specimens.entries()) Object.assign(state.samples[i],{
    site:s.site, layer:s.layer, invariant:"object", marks:[...s.edges], checked:true,zoomed:true,answer:i ? "٨٠" : "75"});
  assert.ok(passedBotanyAttempt(state));
  const first=state.samples[0];
  for (const [key,value] of [["checked",false],["marks",[0,6]],["marks",[13,20]],["zoomed",false],["answer","∞"],["invariant","drawing"],["layer","cell"]]) {
    const saved=first[key];first[key]=value;assert.equal(passedBotanyAttempt(state),false,key);first[key]=saved;
  }
  state.samples[1].answer="75";assert.equal(passedBotanyAttempt(state),false);
  state.samples[1]={...state.samples[0]};assert.equal(passedBotanyAttempt(state),false);
});

test("each gate needs the informative question and both uncertainty and the measured verdict",()=>{
  const state={v:1,page:1,cases:[
    {before:"open",inquiry:"width",after:"fits",checked:true},
    {before:"open",inquiry:"height",after:"blocked",checked:true}]};
  assert.ok(passedPassageAttempt(state));
  for (const [i,key,value] of [[0,"before","blocked"],[0,"inquiry","colour"],[1,"inquiry","width"],[1,"after","open"],[0,"checked",false]]) {
    const copy=structuredClone(state);copy.cases[i][key]=value;assert.equal(passedPassageAttempt(copy),false);
  }
  assert.equal(passedPassageAttempt(null),false);
});

test("the notebook shows recorded marks and the learner's value, including an incorrect attempt",()=>{
  assert.deepEqual(scienceAttemptSummary("botany",null),[]);
  const record=normalizeScienceAttempt("botany",null);
  Object.assign(record.samples[1],{marks:[16,26],site:"inner",answer:"95"});
  const lines=scienceAttemptSummary("botany",record,"en");
  assert.equal(lines.length,1);assert.match(lines[0],/Specimen B/);assert.match(lines[0],/Ⅰ 16 \/ Ⅱ 26/);
  assert.match(lines[0],/95 µm/);assert.doesNotMatch(lines[0],/80 µm/);
});

test("restore canonical work, reject invalid values, display original gate data separately",()=>{
  const state=normalizeScienceAttempt("botany",{v:1,page:123,samples:[{marks:[-1,2.2],zoom:20,site:"abc",answer:"abcd",extra:"unused"}]});
  assert.deepEqual(state,normalizeScienceAttempt("botany",null));
  const {window}=new JSDOM("<main></main>");
  try {
    const main=window.document.querySelector("main");let ctx,attempt;
    const unmount=mountScienceDesk(main,{id:"passage",lang:"en",read:()=>null,write:x=>attempt=x,onStatus:x=>ctx=x});
    const control=name=>main.querySelector('[data-control="'+name+'"]');
    function change(name,value) {const c=control(name);c.value=value;c.dispatchEvent(new window.Event("change"));}
    assert.ok(control("inquiry").disabled);assert.ok(control("after").disabled);
    assert.ok(!ctx.attempt.includes("12 cm"));
    change("before","open");change("inquiry","colour");assert.match(ctx.attempt,/green/);
    change("inquiry","width");assert.match(ctx.attempt,/10 cm \+ 2 cm = 12 cm/);
    assert.match(ctx.task,/Usable total widening at 5 N · unknown/);
    change("after","fits");control("check").click();
    assert.equal(ctx.passed,false);
    control("transfer").click();change("before","open");change("inquiry","height");change("after","blocked");control("check").click();
    assert.equal(ctx.passed,true);unmount();assert.equal(main.children.length,0);
    mountScienceDesk(main,{id:"passage",lang:"ar",read:()=>attempt,onStatus:x=>ctx=x});
    assert.equal(main.firstChild.dir,"rtl");assert.equal(control("after").value,"blocked");assert.equal(ctx.passed,true);
  } finally {window.close();}
});
