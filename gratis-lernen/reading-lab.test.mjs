import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { makeReadingTask, mountReadingLab } from "./reading-lab.mjs";

function mount(t,task,options={}) {
  const dom=new JSDOM("<main></main>");
  t.after(()=>dom.window.close());
  const doc=dom.window.document;
  const el=(tag,attrs,...children)=>{
    const node=doc.createElement(tag);
    for(const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
    node.append(...children.flat());return node;
  };
  const host=doc.querySelector("main");
  mountReadingLab(host,task,"de",{el,...options});
  return {host, start:()=>host.querySelector(".reading-lab-start").click(),edit:(node,value)=>{
    node.value=value;node.dispatchEvent(new dom.window.Event("input",{bubbles:true}));
  }};
}

test("a break-even lesson uses its agreed quantities and clears a previous result when a value changes",t=>{
  const task=makeReadingTask({id:"mktg-9-3"},[{text:[0]}],()=>"","de");
  assert.equal(task.modelKey,"break-even");
  const {host,edit,start}=mount(t,task);start();
  const check=host.querySelector(".reading-lab-check");
  const status=host.querySelector("[role=status]");
  check.click();assert.equal(status.dataset.result,"retry");
  edit(host.querySelector("[data-parameter=price]"),"9");
  edit(host.querySelector("[data-parameter=units]"),"4");
  assert.equal(status.dataset.result,undefined);
  assert.match(host.querySelector(".reading-lab-model-output").textContent,/^0\s*€/);
  check.click();assert.equal(status.dataset.result,"correct");
  edit(host.querySelector("[data-parameter=units]"),"3");
  assert.equal(status.textContent,"");assert.equal(status.dataset.result,undefined);
});

test("typed model amounts preserve the drawing for valid inputs and block stale results until all amounts are valid",t=>{
  const task=makeReadingTask({id:"seo-6-4"},[{text:[0]}],()=>"","de");
  const {host,start,edit}=mount(t,task);start();
  const bench=host.querySelector(".reading-lab-moment:not([hidden])");
  const spend=bench.querySelector("[data-parameter=spend]");
  const revenue=bench.querySelector("[data-parameter=revenue]");
  const next=bench.querySelector(".reading-lab-result-button");
  const check=bench.querySelector(".reading-lab-check");
  const output=bench.querySelector(".reading-lab-model-output");
  assert.equal(spend.type,"text");
  assert.match(host.ownerDocument.getElementById(spend.getAttribute("aria-describedby")).textContent,/10 bis 50 in Schritten von 5/);
  edit(spend,"٢٠");edit(revenue,"۶۰");
  check.click();assert.equal(next.disabled,false);
  for (const invalid of ["","2e1","20,0","  ","15.0","9","19","55","٩٩"]) {
    edit(spend,invalid);
    assert.equal(spend.getAttribute("aria-invalid"),"true");
    assert.equal(next.disabled,true);assert.equal(check.disabled,true);
    assert.equal(output.textContent,"");assert.ok(bench.querySelector(".reading-lab-model-scene").hidden);
  }
  edit(revenue,"");edit(spend,"20");
  assert.ok(check.disabled);
  edit(revenue,"60");
  assert.equal(check.disabled,false);assert.equal(next.disabled,true);
  const keyboard=host.ownerDocument.defaultView.KeyboardEvent;
  revenue.dispatchEvent(new keyboard("keydown",{key:"Enter",bubbles:true,cancelable:true}));
  assert.equal(next.disabled,false);assert.equal(bench.querySelector(".reading-lab-model-scene").hidden,false);
});

test("the number line accepts negative steps in Arabic, Persian and ASCII notation",t=>{
  const task=makeReadingTask({id:"math-4-1"},[{text:[0]}],()=>"","de");
  const {host,start,edit}=mount(t,task);start();
  const move=host.querySelector("[data-parameter=move]");
  for(const raw of ["−٣","؜-۳","-3"]) {
    edit(move,raw);
    assert.equal(move.getAttribute("aria-invalid"),"false");
    assert.equal(host.querySelector(".reading-lab-model-output").textContent,task.model.evaluate({start:2,move:-3}).display);
  }
  edit(move,"-6");assert.equal(move.getAttribute("aria-invalid"),"true");
});

test("prediction is tied to a single literal source line; markup input remains literal text",t=>{
  const entry={id:"python-example",track:"python"};
  const source=[{sample:'print(other())\nprint(7 * 6)'}];
  const result=makeReadingTask(entry,source,()=>"","en");
  assert.equal(result.line,"print(7 * 6)");assert.equal(result.expected,"42");
  const markup=makeReadingTask({id:"markup-example",track:"html"},[{sample:"<p>Hello</p>"}],()=>"","en");
  const {host,edit,start}=mount(t,markup);start();
  edit(host.querySelector("input"),"<em>Example</em>");
  assert.equal(host.querySelector(".reading-lab-moment:not([hidden]) .reading-lab-preview p").textContent,"<em>Example</em>");
  assert.equal(host.querySelector(".reading-lab-preview em"),null);
});

test("a decision keeps the complete situation from the same edition",()=>{
  const text="Our new page is accessible in the browser.";
  const blocks=[{text:[text,"\n","Short"]},{question:["Where is it indexed?"],choices:[["local"],["unknown"]],correct:1}];
  const task=makeReadingTask({id:"seo-example",track:"seo"},blocks,parts=>parts.join(" "),"en");
  assert.equal(task.why,text);assert.equal(task.contextIndex,0);assert.equal(task.sourceIndex,1);
});

test("a rehearsal rotates to the next source question and leaves previously earned answers alone",t=>{
  const blocks=[
    {question:["Erster Fall?"],choices:[["Links"],["Rechts"]],correct:0},
    {question:["Zweiter Fall?"],choices:[["Oben"],["Unten"]],correct:1}
  ];
  const entry={id:"runde",track:"js"};
  const task=makeReadingTask(entry,blocks,list=>list.join(" "),"de",1);
  assert.equal(task.sourceIndex,1);assert.equal(task.prompt,"Zweiter Fall?");
  const noWrite=()=>assert.fail("Rehearsal must leave original attempts untouched");
  const {host,start}=mount(t,task,{round:1,profile:{getAttempt:noWrite},quizKey:noWrite,accepted:noWrite});
  start();
  const [correct,wrong]=host.querySelectorAll(".reading-lab-choice");
  assert.equal(correct.textContent,"Unten");assert.ok(!correct.disabled);
  wrong.click();assert.equal(host.querySelector("[role=status]").dataset.result,"retry");
  correct.click();assert.equal(host.querySelector("[role=status]").dataset.result,"correct");
});

test("after solving break-even, one price change is a new prediction with the learner's quantities",t=>{
  const task=makeReadingTask({id:"mktg-9-3"},[{text:[0]}],()=>"","de");
  const {host,start,edit}=mount(t,task);start();
  edit(host.querySelector("[data-parameter=price]"),"9");
  edit(host.querySelector("[data-parameter=units]"),"4");
  host.querySelector(".reading-lab-check").click();
  host.querySelector(".reading-lab-result-button").click();
  host.querySelector(".reading-lab-apply").click();
  const scene=host.querySelector(".reading-lab-moment:not([hidden])");
  assert.match(host.querySelector("h2").textContent,/9 auf 10/);
  assert.match(scene.querySelector(".reading-transfer-setup").textContent,/Verkaufte Hefte · 4/);
  const buttons=[...scene.querySelectorAll(".reading-lab-choice")];
  buttons.find(b=>/^0\s*€/.test(b.textContent)).click();
  assert.equal(scene.querySelectorAll(".reading-transfer-trace output").length,1);
  buttons.find(b=>/^4\s*€/.test(b.textContent)).click();
  assert.match(scene.querySelector(".reading-transfer-trace").textContent,/Vorher0\s*€Danach4\s*€/);
});

test("reopening an answered source question keeps the actual choice and does not write another attempt",t=>{
  let writes=0;
  const task={lesson:"example",kind:"decision",sourceIndex:2,prompt:"Result?",choices:["2","3"],correct:1,feedback:"3"};
  const {host}=mount(t,task,{profile:{getAttempt:()=>({wrong:[0],answer:1})},quizKey:i=>"test/"+i,accepted:()=>writes++});
  const buttons=[...host.querySelectorAll(".reading-lab-choice")];
  assert.ok(buttons.every(b=>b.disabled));
  assert.equal(host.querySelector("[data-picked=true]").textContent,"3");
  buttons[1].click();assert.equal(writes,0);
});

test("physical self-report requires both entries and records a comparison rather than awarding correctness",t=>{
  const task={lesson:"example",kind:"fieldwork",sourceIndex:0,prompt:"Vorhersagen",follow:"Beobachten"};
  const {host,edit,start}=mount(t,task);start();
  const first=host.querySelector(".reading-lab-moment:not([hidden]) button.violet");
  assert.ok(first.disabled);
  edit(host.querySelector("textarea"),"A");first.click();
  const second=host.querySelector(".reading-lab-moment:not([hidden]) button.violet");
  assert.ok(second.disabled);
  edit(host.querySelectorAll("textarea")[1],"B");second.click();
  assert.equal(host.querySelector("[role=status]").dataset.result,"recorded");
});

test("four moments require the experiment and preserve the entered output through transfer",t=>{
  let leaves=0;
  const {host,start,edit}=mount(t,{lesson:"print",kind:"output",sourceIndex:0,line:"print(6 * 7)",expected:"42",prompt:"Welche Zahl erscheint?"},{
    leave:()=>leaves++, practice:{steps:["Prüfe die Zeile in deinem eigenen Editor."]}
  });
  const scene=host.querySelector(".reading-lab");
  const visible=()=>scene.querySelectorAll(".reading-lab-moment:not([hidden])");
  const check=(index)=>{
    assert.equal(scene.dataset.checkpoint,String(index));assert.equal(visible().length,1);
    assert.equal(scene.querySelectorAll(".checkpoint-trail li").length,4);
    assert.equal(scene.querySelectorAll(".checkpoint-trail [aria-current=step]").length,1);
  };
  check(0);assert.equal(visible()[0].querySelector("input"),null);
  start();check(1);
  const input=visible()[0].querySelector("input"), next=visible()[0].querySelector(".reading-lab-result-button");
  edit(input,"7");visible()[0].querySelector("button.violet").click();next.click();check(1);
  edit(input,"42");visible()[0].querySelector("button.violet").click();assert.equal(next.disabled,false);
  edit(input,"4");assert.equal(next.disabled,true);
  edit(input,"42");visible()[0].querySelector("button.violet").click();next.click();check(2);
  assert.match(visible()[0].textContent,/print\(6 \* 7\).*42/);
  visible()[0].querySelector(".reading-lab-apply").click();check(3);
  assert.match(visible()[0].textContent,/eigenen Editor/);
  visible()[0].querySelector(".reading-lab-to-source").click();assert.equal(leaves,1);
});

test("a longer source question reveals its complete situation in up to two sentences at a time",t=>{
  const task={lesson:"example",kind:"decision",sourceIndex:1,
    prompt:"Eine Datei fehlt. Das Fenster ist offen. Eine zweite Datei ist noch da. Du willst sie behalten. Was tust du?",
    choices:["Speichern","Schließen"],correct:0,feedback:"Gesichert."};
  const {host,start}=mount(t,task,{profile:{getAttempt:()=>null},quizKey:()=>"",accepted:()=>{}});
  const shown=()=>host.querySelector("h2").textContent;
  assert.equal(shown(),"Eine Datei fehlt. Das Fenster ist offen.");
  start();assert.equal(shown(),"Eine zweite Datei ist noch da. Du willst sie behalten.");
  assert.equal(host.querySelector(".reading-lab").dataset.checkpoint,"0");
  start();assert.equal(shown(),"Was tust du?");
  assert.equal(host.querySelector(".reading-lab").dataset.checkpoint,"1");
});

test("each of the 108 chapter experiments changes its visible example in every language",async t=>{
  const {library,earlierIds}=await import("./catalog/index.mjs");
  const {openingScene,openingPrompt}=await import("./chapter-workshop.mjs");
  const dom=new JSDOM("<main></main>");
  t.after(()=>dom.window.close());
  function el(tag,attrs,...children){
    const node=dom.window.document.createElement(tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    node.append(...children.flat().filter(x=>x!=null));
    return node;
  }
  for(const lang of ["de","en","ar","ru"]){
    const prompts=new Set();
    for(const {id} of library){
      const prompt=openingPrompt(id,lang);
      if(!prompt)continue;
      assert(!earlierIds.has(id) && prompt.trim() && !prompts.has(prompt),id);
      prompts.add(prompt);
      const root=openingScene(el,id,lang);
      const control=root.querySelector("button,input");
      assert.equal(control.getAttribute("aria-label"),prompt);
      const sample=()=>root.querySelector(".chapter-scene").innerHTML+" "+root.querySelector("output").textContent;
      const before=sample();
      const change=value=>{
        if(control.type==="button")control.click();
        else {control.value=value;control.dispatchEvent(new dom.window.Event("input"));}
      };
      const original=control.value;
      change(control.max===original?control.min:control.max);
      assert.doesNotMatch(sample(),/NaN|undefined|Infinity/,id);
      assert.notEqual(sample(),before,id);
      if(control.type==="range"){
        for(let i=Number(control.min);i<=Number(control.max)+1e-8 && !root.querySelector(".chapter-finding");i+=Number(control.step)){
          change(+i.toFixed(5));
        }
      }
      assert(root.querySelector(".chapter-finding")?.textContent.trim(),id+" · "+lang);
      change(original);
      assert.equal(sample(),before,id);
      assert(!root.querySelector(".chapter-finding"),id);
      assert(!root.querySelector("script,iframe,[onclick]"));
    }
    assert.equal(prompts.size,108);
  }
  const percent=openingScene(el,"matheanfassen-3-quiz","de");
  percent.querySelector("button").click();
  assert.match(percent.querySelector("output").textContent,/120 × 0.8 = 96/);
});

test("quiz operands survive as inert text with unchanged answer positions",async()=>{
  const {readFile}=await import("node:fs/promises");
  const {literalOutputs}=await import("./reading-outputs.mjs");
  for(const track of ["html","python"]){
    const {entries,words}=JSON.parse(await readFile(new URL("./reading/"+track+".json",import.meta.url)));
    for(const lang of ["de","en","ar","ru"]){
      for(const [id,blocks] of Object.entries(entries).filter(([id])=>id.endsWith("-quiz"))){
        const copy=literalOutputs(id,blocks,words,lang);
        assert.deepEqual(copy.map(b=>[b.correct,b.choices?.length]),blocks.map(b=>[b.correct,b.choices?.length]));
        if(id==="html-0-quiz")assert.match(copy[0].question[0].literal,/<h1>/);
        if(id==="html-2-quiz")assert.match(copy[0].question[0].literal,/<div>.*<section>/);
        if(id==="html-6-quiz")assert.match(copy[3].question[0].literal,/<style>/);
        if(id==="py-8-quiz")assert.match(copy[3].question[0].literal,/<Hund object/);
      }
    }
  }
});

test("current chapter questions do not repeat verbatim in a second chapter or review",async()=>{
  const {readFile}=await import("node:fs/promises");
  const {library,earlierIds}=await import("./catalog/index.mjs");
  const {readingEdition,translatedPart}=await import("./reader.mjs");
  const packs=new Map();
  async function readTrack(track){
    if(!packs.has(track))packs.set(track,JSON.parse(await readFile(new URL("./reading/"+track+".json",import.meta.url))));
    return packs.get(track);
  }
  for(const lang of ["de","en","ar","ru"]){
    const first=new Map();
    for(const entry of library){
      if(earlierIds.has(entry.id))continue;
      const {blocks,words}=await readingEdition(entry,{lang,readTrack});
      for(const block of blocks){
        if(!block.question)continue;
        const text=block.question.map(p=>typeof p==="number"?
          translatedPart(words[p],lang,entry.id)||words[p][0] : p.code??p.literal??p)
          .join(" ").normalize("NFC").replace(/\s+/gu," ").trim();
        assert(text && !first.has(text),lang+" · "+entry.id+" / "+first.get(text));
        first.set(text,entry.id);
      }
    }
    assert(first.size>1200);
  }
});
