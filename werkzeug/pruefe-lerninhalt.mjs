// Offline editorial inventory. This tool never writes the catalog or changes a learner's state.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { deepStrictEqual, ok } from "node:assert";
import { earlierStations, library, lessons } from "../gratis-lernen/catalog/index.mjs";
import { readingEdition, translatedPart } from "../gratis-lernen/reader.mjs";
import { makeReadingTask } from "../gratis-lernen/reading-lab.mjs";
import { readingModel } from "../gratis-lernen/reading-models.mjs";
import { arrival } from "../gratis-lernen/arrival.mjs";
import { practical } from "../gratis-lernen/practical.mjs";
import { getQuestCampaign, QUEST_TRACK_IDS } from "../gratis-lernen/catalog/quests.mjs";
import { COURSE_STAGES } from "../gratis-lernen/catalog/course.mjs";
import { observationCues } from "../gratis-lernen/observation-cues.mjs";
import { labEntries } from "../gratis-lernen/campus-tools.mjs";

import { discoveries } from "../gratis-lernen/catalog/discoveries.mjs";
import { chapterExperiment } from "../gratis-lernen/catalog/chapter-experiments.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
const packs=new Map(), sources={}, langs=["de","en","ar","ru"];
async function readTrack(track){
  if (!packs.has(track)) {
    const file="gratis-lernen/reading/"+track+".json";
    const bytes=await readFile(join(root,file));
    sources[file]=sha(bytes);
    packs.set(track,JSON.parse(bytes));
  }
  return packs.get(track);
}
function group(rows,key){
  const map=new Map();
  for(const row of rows){
    const value=key(row);
    if(!value)continue;
    if(!map.has(value))map.set(value,[]);
    map.get(value).push(row.id);
  }
  return Object.fromEntries([...map].filter(([,ids])=>ids.length>1));
}
const normalized=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const words=text=>normalized(text).toLocaleLowerCase("de")
  .replace(/\d+([.,]\d+)?/gu," zahl ").match(/[\p{L}\p{N}]+/gu)??[];
const issues=[], readings=[], questions=[], play=[], paths=[];
function choice(id,lang,prompt,choices,correct,explanation){
  const check=(flag,label)=>{if(!flag)issues.push({id,lang,label});};
  check(prompt?.trim(),"empty-question");
  check(explanation?.trim(),"empty-reason");
  check(Number.isInteger(correct)&&correct>=0&&correct<choices.length,"key-outside-options");
  check(choices.every(x=>x.trim()),"empty-option");
  check(new Set(choices.map(normalized)).size===choices.length,"matching-options");
  if(lang==="de")questions.push({id,prompt,answer:choices[correct],explanation});
}
for(const entry of library){
  for(const original of entry.variant?[false,true]:[false]){
    const id=entry.id+(original?"/portal":"");
    const row={id,track:entry.track,title:entry.title.de,alias:entry.replacement??null,
      model:readingModel(entry,"de")?.key,language:{}};
    for(const lang of langs){
      const {blocks,words:dict}=await readingEdition(entry,{lang,original,readTrack});
      let fallback=0;
      const text=xs=>normalized((xs??[]).map(part=>{
        if(typeof part!=="number")return part.code??part.literal??part;
        const term=dict[part];
        ok(term?.[0],id+" word "+part);
        const t=translatedPart(term,lang,entry.id);
        if(!t)fallback++;
        return t||term[0];
      }).join(" "));
      const evidence=[];
      for(const [i,b] of blocks.entries()){
        if(b.question){
          const q=[text(b.question),b.choices.map(text),b.correct,text(b.explanation)];
          choice(id+"#"+i,lang,...q);
          evidence.push({question:q});
        }else if(b.text)evidence.push({text:text(b.text)});
        else if(b.check)evidence.push({check:b.check.map(text)});
        else evidence.push(b);
      }
      const missing=fallback;
      const task=makeReadingTask(entry,blocks,text,lang);
      ok(task?.prompt?.trim(),id+" "+lang+" task");
      row.language[lang]={digest:sha(JSON.stringify(evidence)),fallbackTokens:missing,entry:task.kind};
      if(lang!=="de")continue;
      row.prompt=task.prompt;
      row.evidenceType=task.scoring;
      row.blocks=blocks.length;
      row.questions=blocks.filter(b=>b.question).length;
      row.examples=blocks.filter(b=>b.sample||b.plot||b.pythonPractice).length;
      const reason=evidence.find(b=>b.question)?.question[3];
      row.exampleIdea=task.model?.explanation||task.feedback||reason||task.why||evidence.find(b=>b.text)?.text||task.prompt;
      row.signature=sha(JSON.stringify(evidence));
      row.review="source-only";
      row.furtherStep=task.follow;
      row.chapterExperiment=!original && !entry.replacement && Boolean(chapterExperiment(entry.id,lang));
      row.content=evidence.map(b=>b.text||(b.question?b.question[0]+" "+b.question[3]:b.sample??"")).join(" ");
    }
    readings.push(row);
  }
}
for(const l of [...lessons,arrival,...practical]){
  for (const q of l.questions) for (const lang of langs) {
    if(l.workshop)ok(q.explanation[lang]&&q.prompt[lang]&&l.insight[lang]&&Number.isInteger(q.answer));
    else choice("play/"+l.id+"/"+q.id,lang,q.prompt[lang],q.choices.map(c=>c[lang]),q.correct,q.explanation[lang]);
  }
  play.push({id:"play/"+l.id,title:l.title.de,prompt:l.task?.de??l.questions[0].prompt.de,
    exampleIdea:l.insight?.de??l.questions[0].explanation.de,questions:l.questions.length,
    evidenceType:l.workshop?"experiment + optional transfer":"case + keyed choice"});
}
for(const track of QUEST_TRACK_IDS){
  const steps=getQuestCampaign(track,"de").stages.flatMap(stage=>stage.steps);
  for(const step of steps)paths.push({id:track+"/"+step.id,title:step.title,prompt:step.instruction,exampleIdea:step.success,evidenceType:step.kind});
}
for(const step of COURSE_STAGES.flatMap(stage=>stage.lessons)){
  const cues=observationCues(step.id,"de");
  paths.push({id:"beobachtung/"+step.id,title:step.title.de,prompt:cues.transfer,exampleIdea:cues.solution,evidenceType:step.operationKind});
}
// Separate checks against independently worked cases. Do not execute code from lesson data.
const references={
  "machine-1-2#2":2**3, "machine-1-quiz#3":2**8,
  "py-0-3#1":3+4,"py-0-3#4":"3"+"4","py-0-3#5":10,"py-0-quiz#2":2*3,
  "py-1-1#1":"3.5","py-1-2#4":Number("7")+3,"py-1-4#4":(6/2).toFixed(1),
  "py-3-4#1":1+2+3,"py-3-4#4":0+3,"py-4-3#1":{Anna:12,Ben:9}.Anna,"py-4-4#1":12,
  "py-5-2#4":10-3,"py-5-3#1":(4+6)*2,"py-7-1#4":Math.sqrt(144).toFixed(1),
  "py-9-2#1":(2.5+12+2.5).toFixed(1),
  "js-0-3#1":7*8,"js-0-3#5":"5"+3,"js-0-quiz#2":7*8,
  "js-1-2#5":Number("20")+4,"js-1-4#4":5+3,"js-4-4#1":5**2,"js-4-quiz#4":10/2,
  "js-5-2#1":[99,20,30][0],"js-5-4#1":0+3,"js-7-5#4":["loeschen","text","loeschen"].filter(x=>x==="loeschen").length,
  "math-2-1#1":0+1,"math-4-1#1":6+4,"math-5-2#1":15,"math-6-2#1":2*37,
  "math-8-2#1":String(1-.3).replace(".",","),"math-8-quiz#1":1,
  "srv-2-quiz#1":4+2+1,"srv-5-6#1":403,"srv-7-quiz#3":"600",
  "matheanfassen-0-1#1":2*3+1,"matheanfassen-1-1#1":(-3)**2,
  "matheanfassen-3-1#1":.25*80,"matheanfassen-3-quiz#0":.3*200,
  "matheanfassen-4-3#2":Math.cos(0),"matheanfassen-4-quiz#3":1,
  "atelier-0-sprachen#3":"2"+"3",
  "play/lab-lucinet-script-lab/lab-lucinet-script-lab-01":Array.from("e\u0301").length,
  "play/lab-light-time-model/lab-light-time-model-01":.25+.75,
  "play/lab-1001-doors/lab-1001-doors-01":1000-0+1,
  "play/lab-fold-resolution-lab/lab-fold-resolution-lab-01":2**5,
  "play/lab-endeck-observer/lab-endeck-projection":new Set([1,2,3,4]).size,
  "play/lab-endeck-observer/lab-endeck-shrink":["A","B","C","D"].length,
  "play/lab-endeck-observer/lab-endeck-merge":new Set(["A","A","A","D"]).size,
  "play/lab-codec-001/lab-codec-001-01":0
};
const numeric=questions.filter(q=>/^-?\d+([.,]\d+)?$/.test(q.answer));
for(const [id,value] of Object.entries(references)){
  const q=questions.find(q=>q.id===id);
  if(!q||String(value)!==q.answer)issues.push({id,label:"key-disagrees-with-worked-case"});
  if(q)q.workedCase=String(value);
}
const primary=readings.filter(x=>!x.id.endsWith("/portal"));
const exact=group(primary,x=>x.signature);
const template=group([...primary,...play,...paths],x=>words(x.prompt).join(" "));
const reasons=group(questions,x=>normalized(x.explanation));
const repeatedPrompts=group(questions,x=>normalized(x.prompt));
const models=group(primary,x=>x.model);
const sameMeaningRisk=[...primary,...play,...paths];
const vectors=[],frequencies=new Map();
for(const row of sameMeaningRisk){
  const vector=new Map();
  for(const word of words([row.title,row.prompt,row.exampleIdea,row.content??""].join(" "))){
    if(word.length>2 && word!=="zahl")vector.set(word,(vector.get(word)||0)+1);
  }
  for(const word of vector.keys())frequencies.set(word,(frequencies.get(word)||0)+1);
  vectors.push(vector);
}
for(const vector of vectors){
  let square=0;
  for(const [word,n] of vector){
    const weight=(1+Math.log(n))*Math.log((1+vectors.length)/(1+frequencies.get(word)));
    vector.set(word,weight);square+=weight*weight;
  }
  for(const [word,weight] of vector)vector.set(word,weight/Math.sqrt(square||1));
}
const candidates=[];
let pairs=0;
for(const [i,a] of sameMeaningRisk.entries()){
  for(let j=0;j<i;j++){
    const b=sameMeaningRisk[j];
    pairs++;
    if(a.signature && a.signature===b.signature)continue;
    let score=0;
    for(const [word,weight] of vectors[i])score+=weight*(vectors[j].get(word)??0);
    for(const [one,other] of [[a,b],[b,a]])if(score>(one.similar?.score??0))one.similar={id:other.id,score};
    if(score>=0.58)candidates.push({first:a.id,second:b.id,score});
  }
}
candidates.sort((a,b)=>b.score-a.score);
// Content identity is required across all four editions for every archived ID.
const byId=new Map(readings.map(row=>[row.id,row]));
const redirects=new Map();
for(const [main,...aliases] of earlierStations){
  for(const entry of aliases){
    redirects.set(entry.id,main.id);
    for(const l of langs)deepStrictEqual(byId.get(main.id).language[l].digest,byId.get(entry.id).language[l].digest);
  }
}
const overlapNotes=new Map([
  ["machine-1-2|machine-1-quiz","Mit Bits zählen ist ein Lernziel. Das Quiz greift es als Wiederholung auf."],
  ["html-9-4|html-9-5","Die Kartenanordnung und das Verhalten des Seitenfußes sind verschiedene Teile der Seite."],
  ["proj-7-1|proj-7-2","Gesten in Daten abbilden und aus zwei Gesten den Gewinner ermitteln verlangen verschiedene Operationen."]
]);
for(const pair of candidates)pair.editorialNote=overlapNotes.get([pair.first,pair.second].sort().join("|"))??"Offen";
const shared=new Set(Object.values(template).flat());
const selfReports=primary.filter(r=>r.evidenceType==="self-report");
const portal=readings.filter(r=>r.id.endsWith("/portal"));
for(const row of portal)row.sameGermanEdition=row.signature===byId.get(row.id.split("/")[0]).signature;
for(const row of [...readings,...play,...paths]){
  delete row.content;
  const earlier=redirects.get(row.id);
  const review=/-quiz$/.test(row.id);
  const historic=row.id.endsWith("/portal");
  row.action=earlier?"archive":historic?"previous-edition":review?"revision":"retain";
  if(earlier)row.main=earlier;
  row.sharedPrompt=shared.has(row.id);
  row.review=earlier?"identical-body-four-languages":historic?"historical":
    row.chapterExperiment?"individual-paper-experiment":review?"revisit":
    row.model?"calculator-checked-separately":row.id.startsWith("beobachtung/")?"transfer-checked-separately":
    row.evidenceType==="experiment + optional transfer"?"workshop-checked-separately":"source-only";
  row.subjectReview="partial-or-open";
}
const additionalEntries=[...labEntries.map(l=>({id:"lab/"+l.id,title:l.title.de})),
  {id:"workshop/parents",title:"Computer im Alltag"},
  {id:"workshop/recipes",title:"Bash- und Git-Beispiele"},
  {id:"workshop/wallet-lab",title:"Buchungen und Signaturen"}];
const atlas=discoveries.map(t=>({id:"wissen/"+t.id,title:t.title.de,tryIt:t.tryIt.de,idea:t.idea.de,depth:t.depth.de,formula:t.formula,source:t.source,next:t.next,reading:t.read}));
deepStrictEqual(new Set(primary.map(row=>row.id)),new Set(library.map(row=>row.id)));
const activeIDs=new Set(primary.filter(row=>!redirects.has(row.id)).map(row=>row.id));
const currentQuestions=questions.filter(q=>activeIDs.has(q.id.split("#")[0]));
const summary={readings:primary.length,portal:readings.length-primary.length,games:play.length,
  activeReadingQuestionsDE:currentQuestions.length,
  repeatedActiveReadingQuestionsDE:Object.keys(group(currentQuestions,q=>normalized(q.prompt))).length,
  courseSteps:paths.length,questionRecordsDE:questions.length,langs,pairs,
  exactGroups:Object.keys(exact).length,extraFullCopies:Object.values(exact).reduce((n,g)=>n+g.length-1,0),
  modelGroups:Object.keys(models).length,templateGroups:Object.keys(template).length,
  repeatedQuestionGroups:Object.keys(repeatedPrompts).length,repeatedReasonGroups:Object.keys(reasons).length,
  lexicalCandidates:candidates.length,issues:issues.length,archive:redirects.size,
  previousEditionsWithSameGermanBody:portal.filter(row=>row.sameGermanEdition).length,
  numericKeysDE:numeric.length,numericKeysWithReference:numeric.filter(q=>q.workedCase!==undefined).length,
  selfReports:selfReports.length,distinctSelfReportPrompts:new Set(selfReports.map(r=>words(r.prompt).join(" "))).size,
  chapterExperiments:primary.filter(r=>r.chapterExperiment).length,
  additionalRoutes:additionalEntries.length,discoveryModels:atlas.length};
const data={summary,utc:new Date().toISOString(),base:git("rev-parse","HEAD"),sources,issues,
  scope:"Content and key checks. Lexical similarity flags possible overlap. Neither equivalence nor subject correctness nor learning outcomes follow automatically.",
  exact,models,template,repeatedPrompts,reasons,candidates,readings,play,paths,questions,
  additionalEntries,atlas,learnerOutcomes:"not measured",independentLessonCount:null};
if(process.argv[2]){
  const dir=resolve(process.argv[2]);await mkdir(dir,{recursive:true});
  await writeFile(join(dir,"Katalog.json"),JSON.stringify(data,null,2)+"\n");
}
console.log(summary);
if(issues.length){console.log(issues.slice(0,8));process.exitCode=1;}
