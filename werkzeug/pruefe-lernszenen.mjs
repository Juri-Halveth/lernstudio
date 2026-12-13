// Local acceptance run. The server serves the project allowlist on loopback only.
// node werkzeug/pruefe-lernszenen.mjs <directory-for-receipts>
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {execFileSync, spawn} from "node:child_process";
import {once} from "node:events";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {observationCues} from "../gratis-lernen/observation-cues.mjs";
import {COURSE_STAGES, checkCourseAnswer} from "../gratis-lernen/catalog/course.mjs";
import {QUEST_TRACK_IDS, checkQuestStep, getQuestCampaign} from "../gratis-lernen/catalog/quests.mjs";
import {computer} from "../gratis-lernen/catalog/quest-computer.mjs";
import {fusion} from "../gratis-lernen/catalog/quest-fusion.mjs";
import {bash} from "../gratis-lernen/catalog/quest-bash.mjs";
import {library, lessons, revisions, replacementFor, earlierIds} from "../gratis-lernen/catalog/index.mjs";
import {languages} from "../gratis-lernen/copy.mjs";
import {arrival} from "../gratis-lernen/arrival.mjs";
import {practical} from "../gratis-lernen/practical.mjs";
import {createProfile} from "../gratis-lernen/profile.mjs";
import {gameExperiment} from "../gratis-lernen/game-experiment.mjs";

const root = fileURLToPath(new URL("../",import.meta.url));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const require = createRequire(import.meta.url);
const cli = process.argv.slice(2);
if (cli.length !== 1) throw Error("Ein Ausgabeverzeichnis angeben.");
const destination = path.resolve(cli[0]);
const games = [...lessons, arrival, ...practical];

function testStorage() {
  const values = new Map();
  return {
    get length(){return values.size;}, key:index=>[...values.keys()][index] ?? null,
    getItem:key=>values.get(key) ?? null, setItem:(key,value)=>values.set(key,String(value)),
    removeItem:key=>values.delete(key)
  };
}

function checkCourses() {
  const courses = new Map();
  const tracks = new Map([computer, fusion, bash].map(track=>[track.id,track]));
  for (const lang of languages) {
    for (const track of QUEST_TRACK_IDS) {
      const storage = testStorage();
      const profile = createProfile({storage});
      const originalSteps = tracks.get(track).stages.flatMap(stage=>stage.steps);
      const steps = getQuestCampaign(track,lang).stages.flatMap(stage=>stage.steps);
      for (const [index,step] of steps.entries()) {
        const original = originalSteps[index];
        assert.equal(step.id,original.id);
        const answer = ["typing","terminal"].includes(step.kind) && Array.isArray(original.answer) ? original.answer[0] : original.answer;
        const fail = checkQuestStep(step,null);
        const ok = checkQuestStep(step,answer);
        const before = profile.questProgress(track).answers.length;
        assert(!profile.recordQuestStep(track,step.id,null,lang));
        assert.equal(profile.questProgress(track).answers.length,before);
        assert.equal(fail.ok,false);
        assert.equal(ok.ok,true);
        assert(fail.feedback?.trim() && ok.feedback?.trim() && ok.feedback !== fail.feedback);
        assert(profile.recordQuestStep(track,step.id,answer,lang));
        assert.equal(profile.questProgress(track).answers.at(-1)?.stepId,step.id);
        const key = track + "/" + step.id;
        const row = courses.get(key) ?? {route:"#course/"+track,id:step.id,kind:step.kind,languages:{}};
        row.languages[lang] = {instruction:step.instruction, feedbackCorrect:ok.feedback,feedbackRetry:fail.feedback,positive:true,negative:true};
        courses.set(key,row);
      }
      profile.dispose();
      const reopened = createProfile({storage});
      assert.deepEqual(reopened.questProgress(track).answers.map(item=>item.stepId),steps.map(item=>item.id));
      reopened.dispose();
    }
    const storage = testStorage();
    const profile = createProfile({storage});
    const items = COURSE_STAGES.flatMap(stage=>stage.lessons);
    for (const step of items) {
      const answer = step.transfer.expected;
      assert.equal(checkCourseAnswer(step.id,""),false);
      assert.equal(checkCourseAnswer(step.id,answer),true);
      const before = profile.coursePractice();
      assert.throws(()=>profile.mergeCoursePractice({...before,answers:[...before.answers,{lessonId:step.id,answer:""}]}));
      assert.equal(profile.coursePractice().answers.length,before.answers.length);
      profile.mergeCoursePractice({...before,answers:[...before.answers,{lessonId:step.id,answer}]});
      assert.equal(profile.coursePractice().answers.at(-1).lessonId,step.id);
      const key = "beobachtung/"+step.id;
      const row = courses.get(key) ?? {route:"#course/beobachtung",id:step.id,kind:step.operationKind,languages:{}};
      const cues=observationCues(step.id,lang);
      const sentences=new Intl.Segmenter(lang,{granularity:"sentence"});
      for (const text of [cues.explore,step.prediction[lang],cues.insight,cues.transfer]) {
        assert(text.trim() && Array.from(sentences.segment(text)).length<=2,step.id+" "+lang+" checkpoint copy");
      }
      row.languages[lang] = {instruction:cues.transfer, feedbackRetry:step.transfer.hint[lang],
        answer, explanation:cues.solution, example:{instruction:cues.explore, insight:cues.insight},positive:true,negative:true};
      assert.notEqual(cues.solution,cues.insight);
      assert(row.languages[lang].instruction && row.languages[lang].feedbackRetry && row.languages[lang].explanation);
      courses.set(key,row);
    }
    profile.dispose();
    const reopened = createProfile({storage});
    assert.deepEqual(reopened.coursePractice().answers.map(item=>item.lessonId),items.map(item=>item.id));
    reopened.dispose();
  }
  return [...courses.values()];
}

function checkGameMaterial() {
  return games.map(game=>{
    const ids = game.questions.map(question=>question.id);
    assert.equal(new Set(ids).size,ids.length);
    return {id:game.id,route:"#play/"+game.id,questions:ids.length,questionIds:ids,
      languages:Object.fromEntries(languages.map(lang=>{
        const material = game.questions.map(q=>{
          if(game.workshop) {
            const texts=[game.intro,game.task,game.insight,q.prompt,q.hint,q.explanation].map(t=>t[lang]);
            assert(texts.every(t=>t?.trim()) && Number.isInteger(q.answer));
            return [...texts,q.answer];
          }
          const options = q.choices.map(choice=>choice[lang]);
          assert(q.prompt[lang]?.trim() && q.explanation[lang]?.trim() && Number.isInteger(q.correct));
          assert(options[q.correct]?.trim() && options.length>=2 && options.every(option=>option?.trim()));
          const experiment=gameExperiment(game.id,q,lang);
          assert(experiment.instruction.trim() && Number.isInteger(experiment.max) && experiment.max>0,q.id);
          const first=experiment.sample(0),last=experiment.sample(experiment.max);
          assert.notDeepEqual(first,last,q.id+" variable has no visible effect");
          return [q.prompt[lang],options,q.correct,q.explanation[lang],experiment.instruction,first,last];
        });
        return [lang,{materialSHA256:sha(JSON.stringify(material)),checkedQuestions:material.length}];
      }))};
  });
}

async function sourceBinding() {
  const git = args=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
  const files = git(["ls-files","--cached","--others","--exclude-standard","--","gratis-lernen","werkzeug/pruefe-lernszenen.mjs"])
    .split(/\r?\n/).filter(file=>file.endsWith(".mjs")&&!file.endsWith(".test.mjs")||/^gratis-lernen\/reading\/.+\.json$/.test(file));
  const sources = {};
  for (const file of [...new Set(files)].sort()) sources[file] = sha(await readFile(path.join(root,file)));
  return {baseCommit:git(["rev-parse","HEAD"]),revisions,files:sources};
}

// This function runs inside a temporary Chromium context on our local origin.
// Each reader receives a fresh browser store and the same renderer and profile
// implementation as #read/<id>. Clicks and input events are programmatic.
async function checkReaders({lang,variant,base}) {
  const bundle = name=>import(new URL(name,base));
  const [{library,replacementFor},{mountQuestReader},{createProfile},{label},{workbenchRecords}] = await Promise.all(
    ["catalog/index.mjs","quest-reader.mjs","profile.mjs","copy.mjs","workbench-records.mjs"].map(bundle));
  const host = document.createElement("main");
  document.body.append(host);
  const el = (tag,attrs={},...children)=>{
    const node = document.createElement(tag);
    for(const [name,value] of Object.entries(attrs)) {
      if(value == null) continue;
      if(name==="click") node.addEventListener("click",value);
      else node.setAttribute(name,value);
    }
    for(const child of children.flat(Infinity)) if(child!=null) node.append(child);
    return node;
  };
  const button = (text,fn,cls="button")=>el("button",{type:"button",class:cls,click:fn},text);
  const link = (text,href,cls)=>el("a",{href,class:cls},text);
  const input = (field,value)=>{
    field.value=value;
    field.dispatchEvent(new Event("input",{bubbles:true}));
  };
  const guard = (condition,description)=>{if(!condition)throw Error(description);};
  const frame = ()=>new Promise(resolve=>setTimeout(resolve,0));
  const sources = new Map();
  async function sourceBlocks(entry) {
    const adaptation = replacementFor(entry.id);
    if(adaptation) return [{},...adaptation.questions];
    if(!sources.has(entry.track)) {
      const response = await fetch(new URL("reading/"+entry.track+".json",base));
      if(!response.ok)throw Error("Reading file unavailable");
      sources.set(entry.track,(await response.json()).entries);
    }
    const primary=sources.get(entry.track)[entry.id];
    let blocks=sources.get(entry.track)[entry.id+(variant==="portal"?"/portal":"")];
    if(lang==="ar" && !variant) {
      const {arabicEditions}=await bundle("arabic-archive.mjs");
      if(arabicEditions[entry.id]) {
        blocks=[{},...arabicEditions[entry.id].sections];
        if(entry.track==="matheanfassen")blocks.push(...primary.filter(block=>block.plot));
      }
    }
    if(entry.id==="py-0-1" && !variant) {
      const at=blocks.findIndex(block=>block.sample?.includes("print"));
      const offset=at>=0?at+1:Math.min(2,blocks.length);
      blocks=[...blocks.slice(0,offset),{pythonPractice:true},...blocks.slice(offset)];
    }
    return blocks;
  }
  function expectedOutput(line) {
    const argument=line.trim().match(/^(?:print|console\.log)\(\s*(.*?)\s*\)\s*;?$/)?.[1];
    if (!argument) throw Error("Unknown output exercise");
    if (argument[0]==="'" || argument[0]==='"') return argument.slice(1,-1);
    const expression=argument.match(/^(-?\d+)\s*([*+-])\s*(-?\d+)$/);
    if (!expression) {guard(/^\d+$/.test(argument),"Non-literal output");return argument;}
    const [,a,operator,b]=expression;
    return String(operator==="+"?Number(a)+Number(b):operator==="-"?Number(a)-Number(b):Number(a)*Number(b));
  }
  const rows = [];
  for(const entry of library.filter(item=>!variant || item.variant)) {
    localStorage.clear();
    sessionStorage.clear();
    const settings = {workbench:workbenchRecords,lessonRequirements:[{id:"read/"+entry.id,required:[entry.id]}]};
    let profile = createProfile(settings);
    const row = {id:entry.id,lang,variant:variant || "standard"};
    const done = ()=>profile.snapshot().credentials["read/"+entry.id] != null;
    try {
      mountQuestReader(host,entry,variant,{el,button,link,t:key=>label(key,lang),
        local:value=>typeof value==="string"?value:value[lang]??value.de,lang,profile,focus:false});
      for(let polls=0;!host.querySelector(".lesson-stage,[role=alert]") && polls<2000;polls++)await frame();
      const lab = host.querySelector(".reading-lab");
      guard(lab && lab.dataset.lesson===entry.id,"Workshop absent / could not load edition");
      row.kind=lab.dataset.kind;row.sourceIndex=Number(lab.dataset.sourceIndex);
      row.open=Boolean(host.querySelector(".reading-lab-active"));guard(row.open,"Workshop not on initial surface");
      guard(lab.dataset.checkpoint==="0","Reader must open at the first checkpoint");
      row.opening=lab.querySelector("h2").textContent;
      const study=lab.querySelector(".chapter-study");
      if(study){
        const view=()=>study.querySelector(".chapter-scene").innerHTML+" "+study.querySelector("output").textContent;
        const before=view();
        const control=study.querySelector("button,input");
        if(control.type==="range")input(control,control.value===control.max?control.min:control.max);
        else control.click();
        guard(view()!==before && !done(),"Chapter experiment inert or awarded unearned credit");
        if(control.type==="range"){
          for(let n=Number(control.min);n<=Number(control.max)+1e-8 && !study.querySelector(".chapter-finding");n+=Number(control.step)){
            input(control,+n.toFixed(5));
          }
        }
        guard(study.querySelector(".chapter-finding")?.textContent.trim() && !done(),"Missing observation or premature credit");
        row.chapterStudy=study.dataset.study;
      }
      for(let intro=0;lab.dataset.checkpoint==="0" && intro<32;intro++) lab.querySelector(".reading-lab-start").click();
      guard(lab.dataset.checkpoint==="1","Original interaction not opened");
      row.prompt=lab.querySelector("h2").textContent;
      guard(row.prompt.trim(),"Empty task");
      row.germanFallbackSpans=lang==="de"?0:host.querySelectorAll(".lesson-stage [lang=de]").length;
      const status = lab.querySelector(".reading-lab-feedback");
      const action = lab.querySelector("button.violet");
      const checkStatus = expected=>{
        guard(status.dataset.result===expected && status.textContent.trim(),"Feedback missing: "+expected);
        return status.textContent;
      };
      guard(!done(),"Previously awarded on empty browser");
      let attemptKey, expectedAttempt;
      if(row.kind==="model") {
        const {readingModel}=await bundle("reading-models.mjs");
        const model=readingModel(entry,lang);
        row.model=model.key;
        const controls=[...lab.querySelectorAll("input[type=text][data-parameter]")];
        guard(controls.length===model.parameters.length,"Missing typed model parameter");
        const from=lab.querySelector(".reading-lab-model-output").textContent;
        const check=lab.querySelector(".reading-lab-check");
        const candidates=[{}];
        for(const param of model.parameters) {
          const earlier=candidates.splice(0);
          for(const values of earlier) for(let value=param.min;value<=param.max;value+=param.step)
            candidates.push({...values,[param.id]:value});
        }
        for(const correct of [false,true]) {
          const values=candidates.find(v=>model.evaluate(v).correct===correct);
          guard(values,"Model has no matching control");
          for(const control of controls)input(control,values[control.dataset.parameter]);
          check.click();
          row.feedback=checkStatus(correct?"correct":"retry");
          guard(lab.querySelector(".reading-lab-model-output").textContent.includes(model.evaluate(values).display),"Wrong modeled output");
        }
        row.effect=from!==lab.querySelector(".reading-lab-model-output").textContent?"computed-output":"same-final-readout";
        row.negativeControl="retry";row.attemptPersisted=false;
      } else if(row.kind==="decision") {
        const original = (await sourceBlocks(entry))[row.sourceIndex];
        const right=original?.correct;
        const buttons=[...lab.querySelectorAll("[data-answer]")];
        guard(Number.isInteger(right) && buttons.length>=2 && buttons[right],"Missing source answer");
        const wrong=(right+1)%buttons.length;
        const selectAnswer=i=>{
          const pick=lab.querySelectorAll(".reading-response-preview")[i];
          pick?.click();
          guard(!buttons[i].hidden,"An answer must be visible to submit it");
          buttons[i].click();
        };
        selectAnswer(wrong);
        checkStatus("retry");
        guard(!done(),"Wrong choice awarded completion");
        selectAnswer(right);row.feedback=checkStatus("correct");
        const edition=variant==="portal"?"portal":lang==="ar" && !replacementFor(entry.id) &&
          (await bundle("arabic-archive.mjs")).arabicEditions[entry.id]?"arabic":"standard";
        const key="quiz/"+entry.id+"-"+(original.quizSlot??row.sourceIndex)+(edition==="standard"?"":"-"+edition)+"-v1";
        const record = profile.getAttempt(key);
        guard(record?.answer===right && record.wrong.includes(wrong),"Both attempts missing from original reader");
        attemptKey=key;expectedAttempt=record;
        row.negativeControl="retry";
      } else if(row.kind==="output") {
        const text=lab.querySelector("input");
        input(text,"definitely not this output");
        action.click();checkStatus("retry");
        input(text,expectedOutput(lab.querySelector("pre code").textContent));
        action.click();row.feedback=checkStatus("correct");
        row.negativeControl="retry";row.attemptPersisted=false;
      } else if(row.kind==="plot") {
        const slider=lab.querySelector('input[type="range"]'),formula=lab.querySelector(".plot-formula input");
        const plot=lab.querySelector("svg"),before=plot?.outerHTML;
        if(slider)input(slider,slider.value===slider.max?slider.min:slider.max);
        else if(formula)input(formula,formula.value==="2*x"?"3*x":"2*x");
        else lab.querySelector(".plot-navigation button").click();
        guard(before!==plot?.outerHTML,"Graph did not change");
        row.effect="svg-changed";row.feedback=checkStatus("observed");
        const spec=(await sourceBlocks(entry))[row.sourceIndex]?.plot;
        guard(spec,"Plot source missing");
        attemptKey="plot/"+entry.id+"-"+spec.id+"-v1";expectedAttempt=profile.getAttempt(attemptKey);
        guard(expectedAttempt,"No plot state written");
      } else if(row.kind==="markup") {
        input(lab.querySelector("input"),"Luna 42");
        guard(lab.querySelector(".reading-lab-moment:not([hidden]) .reading-lab-preview").textContent==="Luna 42","Missing preview change");
        row.effect="rendered-text";row.feedback=checkStatus("observed");row.attemptPersisted=false;
      } else if(row.kind==="fieldwork") {
        guard(action.disabled,"Empty forecast accepted");
        input(lab.querySelector("textarea"),"A");action.click();
        const compare=lab.querySelector("button.violet");
        guard(compare.disabled,"Empty observation accepted");
        input(lab.querySelectorAll("textarea")[1],"B");compare.click();
        row.feedback=checkStatus("recorded");row.effect="self-report";row.attemptPersisted=false;
      } else throw Error("Unhandled exercise "+row.kind);
      lab.querySelector(".reading-lab-result-button").click();
      guard(lab.dataset.checkpoint==="2","Experiment result unreachable");
      lab.querySelector(".reading-lab-apply").click();
      guard(lab.dataset.checkpoint==="3","Transfer unreachable");
      lab.querySelector(".reading-lab-to-source").click();
      guard(!host.querySelector(".reading-lab-active"),"Original lesson unavailable after workshop");
      const nav=host.querySelector(".lesson-step-nav");
      const [,next,finish]=nav.querySelectorAll(":scope > button");
      guard(finish && next,"Reader navigation missing");
      row.existingAssessmentGates=host.querySelectorAll(".lesson-step :is(.reader-quiz,.python-slot,.plot-slot)").length;
      row.gradingFeedback=status.dataset.result;
      const pages=host.querySelectorAll(".lesson-step");
      for (let i=0;i<pages.length;i++) {
        const step=host.querySelector(".lesson-step:not([hidden])");
        guard(step?.dataset.step===String(i),"Source navigation skipped step "+i);
        const quiz=step.querySelector(".reader-quiz");
        if (quiz) for(const choice of quiz.querySelectorAll("button.choice:not(:disabled)")) {
          choice.click();
          if(quiz.querySelector(".right")) break;
        }
        const python=step.querySelector(".python-slot");
        if(python && (next.disabled || !finish.hidden && finish.disabled)) {
          input(python.querySelector("textarea"),'print("Hallo Welt")');
          python.querySelector(".python-desk-run").click();
        }
        const graph=step.querySelector(".plot-slot");
        if(graph && (next.disabled || !finish.hidden && finish.disabled)) {
          const spec=(await sourceBlocks(entry))[Number(step.dataset.sourceBlock)]?.plot;
          guard(spec,"No matching plot spec");
          if(spec.challenge || spec.transfer==="parabola-stretch-sign") {
            const target=spec.challenge?.target ?? {a:-1.5};
            for(const [name,value] of Object.entries(target))input(graph.querySelector('[data-param="'+name+'"]'),value);
            if(spec.transfer) {
              input(graph.querySelector("[data-transfer-answer=y]"),"-13.5");
              const shape=graph.querySelector("[data-transfer-answer=shape]");
              shape.value="down-narrow";shape.dispatchEvent(new Event("change",{bubbles:true}));
            }
            graph.querySelector(".plot-feedback")?.previousElementSibling?.click();
          }
        }
        if(!next.hidden && !next.disabled) {next.click();continue;}
        if(!finish.hidden && !finish.disabled) {
          finish.click();
          for(let polls=0;!done() && polls<100;polls++)await frame();
        }
        else if(!done()) row.unexercisedGate=step.querySelector(".python-slot")?"python":
          step.querySelector(".plot-slot")?"plot":"unclassified";
        break;
      }
      row.completion=done();
      profile.dispose(); profile=createProfile(settings);
      row.reopenedCompletion=done();
      if(!attemptKey) {
        host.replaceChildren();
        mountQuestReader(host,entry,variant,{el,button,link,t:key=>label(key,lang),
          local:value=>typeof value==="string"?value:value[lang]??value.de,lang,profile,focus:false});
        for(let polls=0;!host.querySelector(".reading-lab") && polls<2000;polls++)await frame();
        const restored=host.querySelector(".reading-lab");
        guard(restored?.dataset.kind===row.kind,"Restored lab missing or changed type");
        row.attemptPersisted=Boolean(restored.querySelector(".reading-lab-feedback").dataset.result);
      }
      if(attemptKey) {
        const recovered=profile.getAttempt(attemptKey);
        row.attemptPersisted=Boolean(recovered && expectedAttempt) && (row.kind==="plot" || JSON.stringify(recovered)===JSON.stringify(expectedAttempt));
        guard(row.attemptPersisted,"Workshop attempt failed reopen");
      }
      guard(row.completion===row.reopenedCompletion,"Completed mark failed storage round-trip");
      guard(row.completion || ["python","plot"].includes(row.unexercisedGate),"No final receipt or recognized remaining assessment");
    } catch (error) {row.error=String(error.message);}
    finally {profile.dispose();host.replaceChildren();}
    rows.push(row);
  }
  host.remove();
  return rows;
}

async function checkGameRoutes({lang,base}) {
  const bundle = name=>import(new URL(name,base));
  const [{lessons},{arrival},{practical},{createProfile}]=await Promise.all(
    ["catalog/index.mjs","arrival.mjs","practical.mjs","profile.mjs"].map(bundle));
  const entries=[...lessons,arrival,...practical], rows=[];
  const {workshopRequirements}=await bundle("workshop-models.mjs");
  const actions={"area":[[0,5]],"binary":[0,1,3],"percent":[[0,25]],"interval":[[0,14],[1,12]],"rotation":[0,0,0,0],"distance":[2,3],"arrays":[1,3],"time":[[0,3]],"sets":[0,3,4],"paths":[0,0,0],"bytes":[1],"query":[[0,5]],"joker":[0,1,2]};
  const frame=()=>new Promise(resolve=>setTimeout(resolve,0));
  for(const entry of entries) {
    const row={id:entry.id,lang};
    try {
      const was=document.querySelector(".game-shell");
      location.hash="#play/"+entry.id;
      for(let polls=0;(!document.querySelector(".game-shell") || was===document.querySelector(".game-shell")) && polls<600;polls++)await frame();
      const shell=document.querySelector(".game-shell");
      if(shell.querySelector(".choices") || shell.querySelector(".game-experiment")) throw Error("Future actions visible upon arrival");
      const setup=shell.querySelector(".game-scene-facts")?.textContent || "";
      shell.querySelector(".game-start").click();
      if(!shell.querySelector(".game-answer").disabled)throw Error("Answer already available before experimenting");
      const workbench=shell.querySelector(".game-experiment,.math-bench");
      const output=workbench.querySelector("output");
      const initial=output.textContent;
      const slide=(control,value)=>{
        control.value=value;
        control.dispatchEvent(new Event("input",{bubbles:true}));
      };
      if(entry.workshop){
        if(setup!==entry.intro[lang])throw Error("Missing experiment setup");
        for(const step of actions[entry.id]){
          if(Array.isArray(step))slide(workbench.querySelectorAll("input")[step[0]],step[1]);
          else workbench.querySelectorAll(".bench-controls button")[step].click();
        }
      } else {
        const qid=shell.querySelector(".game-checkpoints").dataset.question;
        const {gameExperiment}=await import(new URL("game-experiment.mjs",base));
        const {target,max}=gameExperiment(entry.id,{id:qid},lang);
        const control=workbench.querySelector('input[type="range"]');
        const scene=workbench.querySelector(".case-picture");
        const before=scene.innerHTML;
        if(qid==="arrival-signal-order" || qid==="optics-3")workbench.querySelector('[data-sample="1"]').click();
        if(control)slide(control,target??max);
        else workbench.querySelector('[data-sample="'+(target??max)+'"]').click();
        if(scene.innerHTML===before)throw Error("Diagram did not change");
      }
      if(entry.workshop && workbench.querySelector(".bench-insight").textContent!==entry.insight[lang])throw Error("Missing experiment explanation");
      row.interaction=initial!==output.textContent;
      if(!row.interaction||shell.querySelector(".game-answer").disabled)throw Error("Experiment failed");
      shell.querySelector(".game-answer").click();
      const heading=shell?.querySelector("h1")?.textContent;
      const q=entry.questions.find(question=>question.id===shell.querySelector(".game-checkpoints").dataset.question);
      if(q && [entry.workshop?"":setup,heading].filter(Boolean).join(" ").replace(/\s+/gu," ")!==q.prompt[lang].trim().replace(/\s+/gu," "))throw Error("Setup and question lost part of the task");
      if(!q)throw Error("Game question did not match routed edition");
      row.question=q.id;
      function submit(correct){
        if(entry.workshop){
          const form=shell.querySelector(".bench-transfer");
          form.querySelector("input").value=String(q.answer+(correct?0:1));
          form.requestSubmit();
        } else {
          const choices=shell.querySelectorAll(".choices button.choice");
          choices[correct?q.correct:(q.correct+1)%choices.length].click();
        }
      }
      submit(false);
      if(!shell.querySelector(".choices .wrong,.bench-transfer [aria-invalid=true]")||!shell.querySelector(".feedback").textContent.trim()) throw Error("Missing retry response");
      const settings={lessonRequirements:[entry.workshop?workshopRequirements(entry):{id:"game/"+entry.id,required:entry.questions.map(question=>question.id)}]};
      const before=createProfile(settings);
      if(before.snapshot().completed.includes(q.id))throw Error("Marked after wrong answer");
      before.dispose();
      submit(true);
      const reopened=createProfile(settings);
      row.reopenedMark=reopened.snapshot().completed.includes(q.id);
      reopened.dispose();
      if(!row.reopenedMark || shell.querySelector(".game-checkpoints").dataset.checkpoint!=="3" ||
         [...shell.querySelectorAll(".feedback p")].map(p=>p.textContent).join(" ").replace(/\s+/gu," ")!==q.explanation[lang].trim().replace(/\s+/gu," ")) throw Error("Correct answer did not explain and persist");
    } catch(error) {row.error=String(error.message);}
    rows.push(row);
  }
  return rows;
}

async function checkAdditionalRoutes({base,lang}) {
  const bundle=name=>import(new URL(name,base));
  const [{createProfile},{workbenchRecords},{chapterPosition}]=await Promise.all(
    ["profile.mjs","workbench-records.mjs","course-chapter.mjs"].map(bundle));
  const results=[], frame=()=>new Promise(resolve=>setTimeout(resolve,0));
  const main=document.querySelector("#content");
  async function visit(route,selector) {
    location.hash=route;
    for(let i=0;i<1200;i++) {
      if(main.querySelector(selector))return;
      await frame();
    }
    throw Error("Missing "+selector);
  }
  async function test(route,run) {
    const row={route,lang}; results.push(row);
    try {await run(row);} catch(e){row.error=e.message;}
  }
  const control=id=>main.querySelector('[data-control="'+id+'"]');
  function set(node,value,kind) {node.value=value;node.dispatchEvent(new Event(kind,{bubbles:true}));}
  const field=(id,value)=>set(control(id),value,control(id).tagName==="SELECT"?"change":"input");
  async function readProfile(test) {
    const profile=createProfile({workbench:workbenchRecords});
    try {return test(profile);} finally {profile.dispose();}
  }
  await test("#read/einstieg-0-1",async row=>{
    await visit(row.route,'.reading-lab[data-lesson="einstieg-0-1"]');
    const lab=main.querySelector(".reading-lab");
    if (!main.querySelector(".reading-lab-active") || lab.lang!==lang) throw Error("Localized workshop missing on normal reader route");
    row.kind=lab.dataset.kind;
    lab.querySelector(".reading-lab-continue").click();
    if (main.querySelector(".reading-lab-active") || !main.querySelector(".lesson-stage")) throw Error("Original source unavailable via normal reader route");
    row.effect="normal route opened localized exercise and original lesson";
  });
  await test("#course/chapter",async row=>{
    await visit(row.route,".starter-room .starter-advance");
    const panel=main.querySelector(".starter-room");
    const answers=["printf 'Hallo!\\n'","5","3 2 5","3 2 1","4 2 8"];
    for(const [index,answer] of answers.entries()){
      if(panel.dataset.checkpoint!=="0")throw Error("Starting scene missing");
      panel.querySelector(".starter-advance").click();
      const manipulations=[1,2,2,5,2][index];
      for(let i=0;i<manipulations;i++)panel.querySelector(".starter-advance").click();
      panel.querySelector(".starter-advance").click();
      const form=main.querySelector(".course-panel form"),input=form.querySelector("input");
      input.value="?";form.requestSubmit();
      if(!form.querySelector("[role=status]").textContent)throw Error("No correction on erroneous answer");
      input.value=answer;form.requestSubmit();
      if(panel.dataset.checkpoint!=="3")throw Error("Missing checked result");
      panel.querySelector(".starter-advance").click();
    }
    row.restored=await readProfile(p=>p.legacyArchive().map(raw=>chapterPosition(JSON.parse(raw))).includes(5));
    if(!row.restored)throw Error("No five-station bookmark");
    row.effect="5 checked responses, local bookmark";
  });
  await test("#course/files",async row=>{
    await visit(row.route,'.course-panel input[type="file"]');
    const picker=main.querySelector("input[type=file]"),status=main.querySelector(".course-status");
    const rejected=new DataTransfer();
    rejected.items.add(new File(["{broken"],"probe.json",{type:"application/json"}));
    picker.files=rejected.files;
    picker.dispatchEvent(new Event("change",{bubbles:true}));
    for(let i=0;i<200 && !status.textContent;i++)await frame();
    if(!status.textContent)throw Error("Unreadable file received no feedback");
    row.effect="invalid file rejected";row.grading="data exchange, no additional lesson";
  });
  for (const [id,tool,first] of [["botany-lab","botany","[data-control=outer]"],["passage","passage","[data-control=before]"],["fragenbudget","questions",".lab-bench fieldset input"]]) {
    await test("#lab/"+id,async row=>{
      await visit(row.route,".lab-open");main.querySelector(".lab-open").click();
      if(!main.querySelector(first))throw Error("Workbench missing after opening lab");
      if(tool==="questions") {
        main.querySelector(".lab-bench input[type=checkbox]").click();
        main.querySelector(".lab-bench button").click();
        if(!main.querySelector(".lab-bench output").textContent.includes("/16"))throw Error("Missing computed score");
      } else {
        for(let stage=0;stage<2;stage++) {
          if(stage)control("transfer").click();
          if(tool==="botany") {
            control(stage?"inner":"outer").click();
            control("zoom").click();
            field("mark-0",stage?17:13);field("mark-1",stage?27:19);
            field("answer",stage?"80":"75");
            field("layer",stage?"cell":"tissue");field("invariant","object");
          } else {
            field("before","open");field("inquiry",stage?"height":"width");field("after",stage?"blocked":"fits");
          }
          control("check").click();
        }
      }
      const restored=await readProfile(p=>p.getAttempt("lab/"+tool+"-v1"));
      if(tool==="questions") {
        if(!restored?.tested)throw Error("No persisted question-budget result");
      } else {
        const {passedBotanyAttempt,passedPassageAttempt}=await bundle("science-desk.mjs");
        if(!(tool==="botany"?passedBotanyAttempt:passedPassageAttempt)(restored))throw Error("Unsolved local lab after opening saved result");
      }
      row.restored=true;row.effect=tool;
    });
  }
  for (const [id,contentPath] of [["parents","/eltern/"],["recipes","/big-bang/"],["wallet-lab","/ath/"]]) {
    await test("#workshop/"+id,async row=>{
      await visit(row.route,".workshop-source");
      const shell=main.querySelector(".lab-checkpoints"), stage=shell.querySelector(".workshop-checkpoint");
      if(shell.dataset.checkpoint!=="0" || main.querySelector("iframe"))throw Error("Workshop must start with the instrument");
      stage.querySelector("button").click();
      if(id==="recipes") {
        const input=stage.querySelector("input"), form=stage.querySelector("form");
        input.value="wrong";form.requestSubmit();
        if(stage.querySelector(".workshop-predict"))throw Error("Wrong command accepted");
        input.value="pwd";form.requestSubmit();
      } else {
        const buttons=stage.querySelectorAll(".workshop-actions button");
        if(id==="parents"){
          buttons[1].click();
          if(stage.querySelector(".workshop-predict"))throw Error("Text folder counted as a photo");
        }
        buttons[0].click();
      }
      if(shell.dataset.checkpoint!=="1" || !stage.querySelector("output").textContent.trim())throw Error("Missing observation");
      stage.querySelector(".workshop-predict").click();
      const answers=stage.querySelectorAll(".workshop-actions button");
      const correct=id==="parents"?0:1;
      answers[1-correct].click();
      if(shell.dataset.checkpoint!=="2" || !stage.querySelector('[role="status"]').textContent.trim())throw Error("Wrong reading accepted");
      answers[correct].click();
      if(shell.dataset.checkpoint!=="3")throw Error("Result did not open the final checkpoint");
      stage.querySelector(".workshop-source").click();
      if(!main.querySelector('iframe[src$="'+contentPath+'"]'))throw Error("Wrong workshop source");
      const view=main.querySelector(".workshop-window");
      for(let polls=0;polls<1200 && (!view.contentDocument?.body?.textContent.trim() || !view.contentDocument?.documentElement?.lang);polls++) await frame();
      const doc=view.contentDocument;
      if(!doc?.documentElement.lang || !doc.body.textContent.trim())throw Error("Existing local workshop did not load");
      row.effect="four entry checkpoints completed, original workshop loaded";
      row.innerLanguage=doc.documentElement.lang;
      row.grading="inner assignments not traversed";
    });
  }
  return results;
}

async function browserRun() {
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
  const server=spawn(process.execPath,["werkzeug/serve.js"],{cwd:root,windowsHide:true,stdio:["ignore","pipe","inherit"]});
  let browser;
  try {
    const [log]=await once(server.stdout,"data");
    const base=String(log).match(/http:\/\/127\.0\.0\.1:\d+/)[0]+"/gratis-lernen/";
    const origin=new URL(base).origin;
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,args:["--enable-unsafe-swiftshader"]});
    const rows=await Promise.all(languages.map(async lang=>{
      const context=await browser.newContext({reducedMotion:"reduce",serviceWorkers:"block"});
      await context.route("**/*",route=>{
        const url=new URL(route.request().url());
        if(url.origin!==origin) return route.abort();
        if(url.pathname==="/pruefstand")return route.fulfill({contentType:"text/html",body:"<!doctype html><meta charset=utf-8>"});
        return route.continue();
      });
      try {
        const page=await context.newPage();
        const errors = new Set();
        page.on("pageerror",error=>{
          if (!errors.has(error.message) && errors.size<8) console.error(lang, String(error.stack||error).slice(0,600));
          errors.add(error.message);
        });
        await page.goto(origin+"/pruefstand");
        const read=[];
        for(const variant of ["","portal"])read.push(...await page.evaluate(checkReaders,{base,lang,variant}));
        await page.goto(base+"?lang="+lang+"#atlas/game");
        await page.waitForSelector("#content h1");
        const games=await page.evaluate(checkGameRoutes,{base,lang});
        const additional=await page.evaluate(checkAdditionalRoutes,{base,lang});
        return {lang,read,games,additional,pageErrors:[...errors]};
      } finally {await context.close();}
    }));
    return {engine:"Chromium "+browser.version(),rows};
  } finally {await browser?.close();server.kill();}
}

function totals(rows,key) {
  const counts={};
  for (const row of rows) counts[row[key]??"unknown"]=(counts[row[key]??"unknown"]??0)+1;
  return counts;
}

async function main() {
  const start = new Date().toISOString();
  const sources = await sourceBinding();
  const courseSteps = checkCourses();
  const gameMaterial = checkGameMaterial();
  const {engine,rows}=await browserRun();
  const readings=rows.flatMap(row=>row.read), gameChecks=rows.flatMap(row=>row.games);
  const primary=readings.filter(row=>row.variant==="standard");
  const visibleStarts=Object.fromEntries(languages.map(lang=>{
    const active=primary.filter(row=>row.lang===lang && !earlierIds.has(row.id));
    const titles=active.map(row=>row.opening?.replace(/\s+/gu," ").trim());
    const chapterStudies=active.filter(row=>row.chapterStudy).length;
    return [lang,{readers:active.length,chapterStudies,distinctPrompts:new Set(titles.filter(Boolean)).size}];
  }));
  const variants=library.filter(entry=>entry.variant).length;
  assert.equal(primary.length,library.length*languages.length);
  assert.equal(readings.length-primary.length,variants*languages.length);
  assert.equal(gameChecks.length,games.length*languages.length);
  const replacementGroups={};
  for (const entry of library) {
    const group=replacementFor(entry.id)?.canonicalId;
    if(group) (replacementGroups[group]??=[]).push(entry.id);
  }
  const changedDuring=JSON.stringify(sources)!==JSON.stringify(await sourceBinding());
  const additional=rows.flatMap(row=>row.additional);
  const errors=[...readings,...gameChecks,...additional].filter(row=>row.error);
  const summary={
    visibleStarts,
    readingIDs:library.length,portalVariations:variants,primaryLanguageRuns:primary.length,
    replacementIDs:Object.values(replacementGroups).flat().length,replacementGroups:Object.keys(replacementGroups).length,
    primaryKindsByLanguage:Object.fromEntries(languages.map(lang=>[lang,totals(primary.filter(row=>row.lang===lang),"kind")])),
    readerCompletionsReopened:readings.filter(row=>row.reopenedCompletion).length,
    remainingCoursework:totals(readings.filter(row=>row.unexercisedGate),"unexercisedGate"),
    mixedPrimaryEditions:Object.fromEntries(languages.map(lang=>[lang,primary.filter(row=>row.lang===lang&&row.germanFallbackSpans>0).length])),
    distinctModelFamilies:[...new Set(primary.filter(row=>row.model).map(row=>row.model))].length,
    gameIDs:gameMaterial.length,gameQuestions:gameMaterial.reduce((sum,row)=>sum+row.questions,0),
    distinctGameQuestionIds:new Set(gameMaterial.flatMap(row=>row.questionIds)).size,gamePathsTested:gameChecks.length,
    gamePathsWithChangedWorkbench:gameChecks.filter(row=>row.interaction).length,
    coursePaths:1+QUEST_TRACK_IDS.length,courseSteps:courseSteps.length,courseStepLanguageChecks:courseSteps.length*languages.length,
    completedAdditionalRoutes:additional.filter(row=>!row.error).length,
    browserErrors:rows.flatMap(row=>row.pageErrors),
    functionalErrors:errors.length,sourceChangedDuringRun:changedDuring
  };
  const report={startUTC:start,endUTC:new Date().toISOString(),engine,summary,sources,replacementGroups,courseSteps,gameMaterial,gameChecks,additional,readings};
  await mkdir(destination,{recursive:true});
  await writeFile(path.join(destination,"Lernkatalog-Pruefstand.json"),JSON.stringify(report,null,2)+"\n");
  const table=Object.entries(summary.primaryKindsByLanguage).map(([lang,kinds])=>
    "| "+[lang,...["decision","model","markup","output","fieldwork","plot"].map(key=>kinds[key]??0),summary.mixedPrimaryEditions[lang]].join(" | ")+" |").join("\n");
  const markdown=[
    "# Lernkatalog im lokalen Browser", "",
    "Prüfzeit "+start+" bis "+report.endUTC+". Browser "+engine+". Basis-Commit `"+sources.baseCommit+"`. Die SHA-256-Werte der tatsächlich herangezogenen Arbeitskopie stehen im JSON-Beleg.", "",
    "## Ergebnisse", "",
    "- "+primary.length+" Prüfungen der "+library.length+" Lese-IDs in vier Oberflächensprachen. "+(readings.length-primary.length)+" weitere Durchläufe öffnen die "+variants+" früheren Portalfassungen. In "+summary.readerCompletionsReopened+" von "+readings.length+" Fällen war der Abschluss über einen neu geöffneten Zugriff auf denselben Browserspeicher lesbar.",
    "- "+summary.replacementIDs+" Lese-IDs verwenden "+summary.replacementGroups+" gemeinsame defensive Ersatzinhalte. "+summary.primaryKindsByLanguage.de.model+" deutsche Leseeinstiege verwenden "+summary.distinctModelFamilies+" unterschiedliche Rechenmodelle. Beide Gruppen enthalten Wiederverwendung.",
    "- "+summary.coursePaths+" geführte Kurswege enthalten "+summary.courseSteps+" Aufgaben. "+summary.courseStepLanguageChecks+" positive und ebenso viele negative Eingaben wurden mit der Kursprüfung und Profilspeicherung verarbeitet. Die Reihenfolge blieb beim Wiederöffnen erhalten.",
    "- "+summary.gameIDs+" Spielangebote mit "+summary.distinctGameQuestionIds+" unterschiedlichen Fragen-IDs. Die Materialprüfung erfasst Aufgabenwortlaut, Lösung und Erklärung in vier Sprachen. Bei Auswahlfragen prüft sie zusätzlich die beiden Randzustände des Experiments. Bei "+summary.gamePathsWithChangedWorkbench+" von "+gameChecks.length+" routenbezogenen Browserläufen änderte sich die Anzeige nach Bedienung des Experiments. Pro Route und Sprache wurden eine falsche und eine richtige Antwort an der ersten Frage bedient und die gespeicherte Marke in einem frisch geöffneten Profil geprüft.",
    "- Die zusätzlichen Browserpfade umfassen den regulären Einstieg in eine Leselektion, drei Labore, fünf Stationen des alten Bash-Kapitels, den Dateiaustausch und drei eingebettete Werkstätten. Je Sprache öffnet ein ungültiges Austauschpaket den Fehlerpfad. Die Messübungen und der Fragenbudgetversuch wurden bedient und wieder eingelesen. Im alten Bash-Kapitel bleibt die letzte Station als Lesezeichen erhalten.", "",
    "## Art der Handlung pro regulärer Lese-ID", "",
    "| Sprache | Quellenfrage | Berechnung | HTML-Vorschau | Ausgabe vorhersagen | Eigenbeobachtung | Diagramm | Deutscher Text in der Leseausgabe |",
    "|---|---:|---:|---:|---:|---:|---:|---:|",table,"",
    "Die letzte Spalte zählt Lese-IDs mit mindestens einem im Quelltext als Deutsch ausgezeichneten Abschnitt beim Öffnen einer anderen Sprache. Vollständige Übersetzungen dieser Quelltexte bleiben offen.", "",
    "## Reichweite und offene Arbeit", "",
    "- Die Leseprobe montiert denselben Reader und dasselbe lokale Profil wie der Unterricht in isolierten Chromium-Kontexten. Sie bedient DOM-Kontrollen programmatisch, vergleicht Rückmeldungen, geht durch den Quellunterricht und öffnet das Profil erneut. Die Spielprobe verwendet die normalen Hash-Routen. Die vier geführten Kurse wurden an Prüffunktion und Fortschrittsschnittstelle mit einem wieder eingelesenen In-Memory-Speicher geprüft. Das ist keine neue vollständige manuelle oder visuelle Spielrunde.",
    "- Ein gespeicherter Leseabschluss ist ein lokaler Beleg für den absolvierten Ablauf. Quellenquiz und Rechenziel prüfen Antworten, HTML und Graphen zeigen eine Veränderung, Eigenbeobachtungen stellen die eigenen Eingaben gegenüber. Das JSON unterscheidet den Leseabschluss vom wiederhergestellten Zustand der Eingabe in der Werkstatt.",
    "- Ein Übungstyp und eine themenspezifische Szene können in vielen Lektionen vorkommen. Für Rechenmodelle wurde die positive und negative Browserreaktion mit Modellwerten aus dem gebundenen Code abgeglichen. Der Prüfer misst weder einen unabhängigen fachlichen Ertrag noch Verständnis bei Lernenden.",
    "- Die drei eingebetteten Altwerkstätten wurden als erreichbare lokale Dokumente geprüft. Deren eigene Aufgabenfolgen und Sprachfassungen haben einen eigenen Umfang. "+(summary.remainingCoursework.python??0)+" Python- und "+(summary.remainingCoursework.plot??0)+" Diagrammabschlüsse wurden in diesem Lauf wegen eines noch offenen Quellschritts nicht erteilt.",
    "- Gemeldete Funktionsfehler "+errors.length+", Browserfehler "+summary.browserErrors.length+". Die gebundenen Quelldateien "+(changedDuring?"änderten sich während des Laufs.":"blieben über den Prüflauf bytegleich."),""
  ].join("\n");
  await writeFile(path.join(destination,"Lernkatalog-Pruefstand.md"),markdown);
  console.log(JSON.stringify(summary,null,2));
  for(const [lang,rows] of Object.entries(visibleStarts)){
    assert.equal(rows.distinctPrompts,rows.readers,"Repeated or missing opening in "+lang);
  }
  if(errors.length)console.error(errors.slice(0,8).map(({id,lang,variant,error})=>({id,lang,variant,error})));
  if(changedDuring || errors.length || summary.browserErrors.length || summary.gamePathsWithChangedWorkbench!==gameChecks.length)process.exitCode=1;
}
await main();
