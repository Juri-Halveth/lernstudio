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
    node.append(...children);return node;
  };
  const host=doc.querySelector("main");
  mountReadingLab(host,task,"de",{el,...options});
  return {host, edit:(node,value)=>{
    node.value=value;node.dispatchEvent(new dom.window.Event("input",{bubbles:true}));
  }};
}

test("a break-even lesson uses its agreed quantities and clears a previous result when a value changes",t=>{
  const task=makeReadingTask({id:"mktg-9-3"},[{text:[0]}],()=>"","de");
  assert.equal(task.modelKey,"break-even");
  const {host,edit}=mount(t,task);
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

test("prediction is tied to a single literal source line; markup input remains literal text",t=>{
  const entry={id:"python-example",track:"python"};
  const source=[{sample:'print(other())\nprint(7 * 6)'}];
  const result=makeReadingTask(entry,source,()=>"","en");
  assert.equal(result.line,"print(7 * 6)");assert.equal(result.expected,"42");
  const markup=makeReadingTask({id:"markup-example",track:"html"},[{sample:"<p>Hello</p>"}],()=>"","en");
  const {host,edit}=mount(t,markup);
  edit(host.querySelector("input"),"<em>Example</em>");
  assert.equal(host.querySelector(".reading-lab-preview p").textContent,"<em>Example</em>");
  assert.equal(host.querySelector(".reading-lab-preview em"),null);
});

test("a decision keeps the complete situation from the same edition",()=>{
  const text="Our new page is accessible in the browser.";
  const blocks=[{text:[text,"\n","Short"]},{question:["Where is it indexed?"],choices:[["local"],["unknown"]],correct:1}];
  const task=makeReadingTask({id:"seo-example",track:"seo"},blocks,parts=>parts.join(" "),"en");
  assert.equal(task.why,text);assert.equal(task.contextIndex,0);assert.equal(task.sourceIndex,1);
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
  const {host,edit}=mount(t,task);
  const first=host.querySelector(".button");
  assert.ok(first.disabled);
  edit(host.querySelector("textarea"),"A");first.click();
  const second=host.querySelector(".button");
  assert.ok(second.disabled);
  edit(host.querySelectorAll("textarea")[1],"B");second.click();
  assert.equal(host.querySelector("[role=status]").dataset.result,"recorded");
});
