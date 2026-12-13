// Build inert reading data from the two version-bound curricula. No HTML, source callbacks or account state are exported.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { JSDOM } from "jsdom";
import { library, revisions, replacementFor } from "./catalog/index.mjs";
import { compileFormula } from "./plot-formula.mjs";
import { predictionAnswer } from "./prediction-answer.mjs";

const here=dirname(fileURLToPath(import.meta.url));
const portal=process.argv[2];
if(!portal) throw Error("Provide the original mein-lernportal checkout.");
const target=join(here,"reading");
mkdirSync(target,{recursive:true});
function pinned(root,revision,file){
  return execFileSync("git",["-C",resolve(root),"show",revision+":"+file],{encoding:"utf8",maxBuffer:80*1024*1024});
}
function load(root,revision){
  const sandbox={window:{}};
  vm.runInNewContext(pinned(root,revision,"curriculum.js"),sandbox,{timeout:10000});
  const all=sandbox.window.CURRICULUM.tracks.flatMap(track=>track.stages.flatMap(stage=>stage.lessons));
  return {lessons:new Map(all.map(l=>[l.id,l])),dict:JSON.parse(pinned(root,revision,"languages/catalog.json")).strings};
}
const studio=load(join(here,".."),revisions.studio);
const old=load(portal,revisions.portal);
const doc=new JSDOM("").window.document;
const tmp=doc.createElement("template");
const norm=x=>x.replace(/\s+/gu," ").trim();
const blocks=new Set(["P","PRE","DIV","LI","H1","H2","H3","H4","BR","TR","BLOCKQUOTE"]);
const skip=new Set(["SCRIPT","STYLE","IFRAME","FORM","IMG","SVG","OBJECT","EMBED","NOSCRIPT"]);
function extract(lesson,dict,words){
  const textId=new Map(words.map((w,i)=>[w[0],i]));
  function phrase(value){
    const key=norm(value);
    if(!key)return null;
    if(!textId.has(key)){
      const row=dict[value.trim()]??dict[key]??{};
      textId.set(key,words.length);
      words.push([key,row.en||null,row.ru||null]);
    }
    return textId.get(key);
  }
  function parts(html){
    if(typeof html!=="string"||!html.trim())return [];
    tmp.innerHTML=html;
    const out=[];
    const sep=()=>{if(out.at(-1)!=="\n")out.push("\n");};
    function scan(n){
      if(n.nodeType===3){
        const id=phrase(n.nodeValue);
        if(id!==null)out.push(id);
        return;
      }
      if(skip.has(n.nodeName))return;
      if(["CODE","PRE","KBD","SAMP"].includes(n.nodeName)){
        if(n.nodeName==="PRE")sep();
        out.push({code:n.textContent});
        if(n.nodeName==="PRE")sep();
        return;
      }
      if(blocks.has(n.nodeName))sep();
      for(const child of n.childNodes)scan(child);
      if(blocks.has(n.nodeName))sep();
    }
    scan(tmp.content);
    while(out[0]==="\n")out.shift();
    while(out.at(-1)==="\n")out.pop();
    return out;
  }
  const result=[];
  let plotIndex=0;
  function plot(beat){
    const {kind,html,...content}=beat;
    const allowed=["fn","fn2","label1","label2","params","view","table","editable","challenge"];
    if(Object.keys(content).some(key=>!allowed.includes(key)))throw Error("Unknown plot field: "+lesson.id);
    for(const fn of [content.fn,content.fn2].filter(Boolean)){
      compileFormula(fn,(content.params||[]).map(param=>param.name));
    }
    const id="plot-"+(++plotIndex);
    result.push({plot:{type:"function-plot-v1",id,lesson:lesson.id,...content}});
    if(lesson.id==="matheanfassen-1-2"){
      result.push({plot:{type:"function-plot-v1",id:id+"-transfer",lesson:lesson.id,
        fn:content.fn,params:content.params,view:{xmin:-4,xmax:4,ymin:-16,ymax:4},
        transfer:"parabola-stretch-sign"}});
    }
  }
  function paragraph(html){const runs=parts(html);if(runs.length)result.push({text:runs});}
  function quiz(q,a,correct,why,plain=false){
    if(!q||!Array.isArray(a)||!Number.isInteger(correct)||correct<0||correct>=a.length)return;
    const choices=a.map(x=>typeof x==="string"?[phrase(x)].filter(i=>i!==null):[]);
    if(choices.some(c=>!c.length))return;
    // Standalone quiz text can literally ask about <title> or <h1>.
    // Only the authored HTML in a teaching beat goes through the template.
    const runs=value=>plain && typeof value==="string" && /<[a-z!/][^>]*>/i.test(value)
      ? [phrase(value)] : parts(value);
    result.push({question:runs(q),choices,correct,explanation:runs(why)});
  }
  function code(s){if(typeof s==="string"&&s.trim())result.push({sample:s});}
  // The curricular beat order is authoritative. Theory and task fields can mirror those beats.
  for(const beat of lesson.beats||[]){
    paragraph(beat.html);
    if(beat.kind==="predict")quiz(beat.frage,beat.optionen,predictionAnswer(beat),beat.enthuellung);
    if(beat.kind==="check"&&Array.isArray(beat.items))result.push({check:beat.items.map(parts)});
    if(["live","do","dom","xray","verify"].includes(beat.kind))code(beat.start||beat.code);
    if(beat.kind==="terminal")paragraph(beat.intro);
    if(beat.kind==="ideaScene"){paragraph(beat.title);paragraph(beat.prompt);}
    if(beat.kind==="plot")plot(beat);
    if(beat.kind==="rechner")paragraph(beat.note);
    if(beat.hint)paragraph(beat.hint);
    if(beat.erklaerung)paragraph(beat.erklaerung);
  }
  if(!result.length)paragraph(lesson.theory);
  if(lesson.task){paragraph(lesson.task.prompt);code(lesson.task.starter);}
  for(const q of lesson.questions||[])quiz(q.q,q.options,q.answer,q.why,true);
  if(!result.length)throw Error("No lesson contents: "+lesson.id);
  return result;
}
const stats={tracks:0,lessons:0,variants:0,adaptations:0,quizzes:0};
for(const track of new Set(library.map(x=>x.track))){
  const words=[],entries={};
  for(const entry of library.filter(x=>x.track===track)){
    if(replacementFor(entry.id)){stats.adaptations++;continue;}
    const lesson=studio.lessons.get(entry.id);
    entries[entry.id]=extract(lesson,studio.dict,words);
    stats.quizzes+=entries[entry.id].filter(x=>x.question).length;
    stats.lessons++;
    if(entry.variant){
      entries[entry.id+"/portal"]=extract(old.lessons.get(entry.id),old.dict,words);
      stats.variants++;
    }
  }
  writeFileSync(join(target,track+".json"),JSON.stringify({track,words,entries})+"\n");
  stats.tracks++;
}
console.log(JSON.stringify(stats));

