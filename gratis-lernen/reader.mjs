import { literalOutputs } from "./reading-outputs.mjs";
import { replacementFor } from "./catalog/index.mjs";
import { mountPlot } from "./plot-desk.mjs";
import { makeReadingTask, mountReadingLab } from "./reading-lab.mjs";
import { mountPythonDesk } from "./python-desk.mjs";
import { makePracticeDialog } from "./lesson-practice.mjs";
import { readingPractice } from "./catalog/praxis-lesen.mjs";
import { readingQuizKey, readReadingAttempt } from "./workbench-records.mjs";
import { mountCopy, word } from "./campus-tools.mjs";
import { arabicText, arabicTextByLesson, arabicEditions, completeArabicLessons } from "./arabic-archive.mjs";

const rows={
  theory:["Lesefassung","Reading edition","نسخة للقراءة","Версия для чтения"],
  adapted:["Defensive Lernfassung","Defensive learning edition","نسخة تعليمية دفاعية","Урок по защите"],
  arEdition:["Arabische Lernfassung","Arabic learning edition","صياغة تعليمية عربية","Арабская учебная версия"],
  partial:["Deutsch für Abschnitte ohne Übersetzung.","Untranslated passages appear in German.","تظهر المقاطع التي لم تُترجم بالألمانية.","Фрагменты без перевода показаны на немецком."],
  origin:["Deutsches Original lesen","Read German original","قراءة الأصل الألماني","Читать немецкий оригинал"],
  edition:["Lernfassung lesen","Read learning edition","قراءة النسخة التعليمية","Читать учебную версию"],
  complete:["Lektion abschließen","Complete lesson","إكمال الدرس","Завершить урок"],
  done:["Lektion abgeschlossen","Lesson complete","اكتمل الدرس","Урок пройден"],
  lock:["Löse die offenen Aufgaben in dieser Lektion.","Finish the remaining tasks in this lesson.","أكمل المهام المتبقية في هذا الدرس.","Выполни оставшиеся задания этого урока."],
  pending:["Lektion wird geladen …","Loading lesson …","جارٍ تحميل الدرس …","Загружаем урок …"],
  fail:["Die Lektion konnte nicht geladen werden.","The lesson could not be loaded.","تعذّر تحميل الدرس.","Не удалось загрузить урок."],
  retry:["Erneut versuchen","Try again","إعادة المحاولة","Повторить"],
  code:["Codebeispiel","Code example","مثال برمجي","Пример кода"],
  step:["Schritt","Step","الخطوة","Шаг"],
  previous:["Zurück","Back","السابق","Назад"],
  next:["Weiter","Continue","التالي","Далее"],
  openTask:["Offene Aufgabe ansehen","Go to open task","انتقل إلى المهمة المفتوحة","К невыполненному заданию"],
  observed:["Beobachten","Observe","لاحظ","Наблюдай"],
  explore:["Ausprobieren","Explore","جرّب","Исследуй"],
  decide:["Entscheiden","Decide","قرّر","Решай"],
  example:["Beispiel","Example","مثال","Пример"],
  note:["Festhalten","Record","دوّن","Запиши"],
  readComplete:["Leseweg beenden","Finish reading","إنهاء القراءة","Завершить чтение"],
  readDone:["Leseweg gelesen","Reading finished","اكتملت القراءة","Чтение завершено"],
};
const packs=new Map();
async function load(track){
  if(!packs.has(track)){
    const loading=fetch(new URL("./reading/"+encodeURIComponent(track)+".json",import.meta.url),{credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>{
      if(!r.ok)throw Error("LOAD");return r.json();
    }).catch(e=>{packs.delete(track);throw e;});
    packs.set(track,loading);
  }
  return packs.get(track);
}
export function translatedPart(term, lang, id) {
  return {de:term[0],en:term[1],ru:term[2],ar:arabicTextByLesson[id]?.[term[0]] ?? arabicText[term[0]]}[lang];
}

// Preview the same edition and wording that open in the classroom.
export async function readingPreview(entry, lang) {
  const adaptation = replacementFor(entry.id);
  if (adaptation) return {text:adaptation.questions[0].prompt[lang],lang,caption:"sampleQuestion"};
  const edition = lang === "ar" && arabicEditions[entry.id];
  if (edition) {
    const question = edition.sections.find(section => section.question)?.question;
    return question ? {text:question,lang,caption:"sampleQuestion"} : {text:edition.intro,lang,caption:"samplePassage"};
  }
  const pack = await load(entry.track);
  const blocks = literalOutputs(entry.id,pack.entries[entry.id] || [],pack.words,lang);
  const question = blocks.find(block => block.question)?.question;
  const parts = question || blocks.find(block => block.check?.length)?.check[0] || blocks.find(block => block.text?.length)?.text;
  if (!parts) return null;
  // Use one complete language for the excerpt when a translation is partial.
  const language = parts.some(p => typeof p === "number" && !translatedPart(pack.words[p],lang,entry.id)) ? "de" : lang;
  const text = parts.map(p => typeof p === "number" ? translatedPart(pack.words[p],language,entry.id) : p.code ?? p.literal ?? p).join(" ").trim();
  return {lang:language,text,caption:question ? "sampleQuestion" : "samplePassage"};
}
// The reader and the station notebook use identical blocks, answer keys and source indices.
export async function readingEdition(entry, {lang, original = false, arabic = lang === "ar", local = value => value[lang], readTrack = load}) {
  const replacement = replacementFor(entry.id);
  const ar = arabic && !original && arabicEditions[entry.id];
  let blocks, words = [];
  if(replacement){
    const r=replacement;
    blocks=[{text:[{literal:local(r.intro)}]},...r.questions.map(q=>({question:[{literal:local(q.prompt)}],choices:q.choices.map(c=>[{literal:local(c)}]),correct:q.correct,explanation:[{literal:local(q.explanation)}]}))];
  }else if(ar){
    blocks=[{text:[{literal:ar.intro}]},...ar.sections.map(x=>x.text?{text:[{literal:x.text}]}:{question:[{literal:x.question}],choices:x.choices.map(c=>[{literal:c}]),correct:x.correct,explanation:[{literal:x.explanation}],quizSlot:x.quizSlot})];
    if(entry.track==="matheanfassen"){
      const plots=(await readTrack(entry.track)).entries[entry.id].filter(b=>b.plot);
      blocks.push(...plots);
    }
  }else{
    const data=await readTrack(entry.track);
    words=data.words;
    blocks=data.entries[entry.id+(original?"/portal":"")];
    if(!blocks?.length) throw Error("ENTRY");
    if(!original)blocks=literalOutputs(entry.id,blocks,words,lang);
  }
  if(entry.id==="py-0-1" && !original){
    // The pinned reading source mentions a remote Python runtime that this
    // edition does not load. The local exercise below states its exact scope.
    blocks=blocks.filter(block=>!block.text?.some(part=>typeof part==="number" &&
      words[part]?.[0]?.includes("Beim allerersten Python-Start")));
    const sample=blocks.findIndex(block=>typeof block.sample==="string" && block.sample.includes("print"));
    const position=sample>=0?sample+1:Math.min(2,blocks.length);
    blocks=[...blocks.slice(0,position),{pythonPractice:true},...blocks.slice(position)];
  }
  return {blocks, words, editionId:original?"portal":ar?"arabic":"standard"};
}

export function readLesson(container,entry,variant,{el,button,link,t,local,lang,profile,focus,projection}){
  const L=key=>rows[key][["de","en","ar","ru"].indexOf(lang)];
  const replacement=replacementFor(entry.id);
  const original=(variant==="portal"||variant==="portal-frei")&&entry.variant;
  const browse=variant==="frei"||variant==="portal-frei";
  const root=el("article",{class:"reader"});container.append(root);
  let de=false, generation=0, stepIndex=0;
  async function display(){
    const current=++generation;
    root.replaceChildren(el("p",{role:"status"},L("pending")));
    let blocks, words, editionId;
    try{
      ({blocks, words, editionId} = await readingEdition(entry, {lang:de?"de":lang, original, arabic:!de && lang==="ar", local}));
    }catch{
      if(root.isConnected)root.replaceChildren(el("p",{role:"alert"},L("fail")),button(L("retry"),display));
      return;
    }
    if(!root.isConnected||current!==generation)return;
    const ar=editionId==="arabic";
    const quizKey=index=>readingQuizKey(entry.id,editionId,blocks[index],index);
    const flavour=replacement?L("adapted"):ar?L("arEdition"):original?t("original"):L("theory");
    const parts=(values,wrap="span")=>{
      const node=el(wrap,de?{lang:"de",dir:"ltr"}:{dir:"auto"});
      values.forEach((v,i)=>{
        if(v==="\n"){node.append(el("br",{}));return;}
        if(i>0&&values[i-1]!=="\n")node.append(" ");
        if(typeof v==="object"){node.append(v.code!==undefined?el("code",{dir:"ltr"},v.code):v.literal);return;}
        const term=words[v];if(!term)return;
        const locale=de?"de":lang;
        const value=translatedPart(term,locale,entry.id);
        node.append(el("span",value?{}:{lang:"de",dir:"auto"},value||term[0]));
      });
      return node;
    };
    const skill=entry.id==="matheanfassen-1-2"?"parabola-v1":null;
    const passed=new Set();
    const pages=projection ? projection.pages(blocks,words) : blocks.map((block,sourceIndex)=>({block,sourceIndex}));
    const required=pages.flatMap(({block:b},i)=>b.question||b.pythonPractice||b.plot?.challenge||b.plot?.transfer?[i]:[]);
    const readingOnly=required.length===0;
    const steps=[];
    let jumpOpen;
    let updateNavigation=()=>{};
    let activeContext=()=>({task:local(entry.title),attempt:""});
    const contexts=new Map();
    const lessonKey="read/"+entry.id;
    function done(){
      const state=profile.snapshot();
      if(skill)return state.skills.includes(skill);
      // Earlier editions could finish this reading before the local exercise existed.
      // Keep that receipt, but report the new practice as complete only after its own attempt.
      return Boolean(state.credentials[lessonKey]) && (entry.id!=="py-0-1" ||
        profile.getAttempt("python/py-0-1-v1")?.passed===true);
    }
    const msg=el("p",{class:"subtle",role:"status"});
    let issuing=false;
    const finish=button(L(readingOnly?"readComplete":"complete"),async()=>{
      if(browse||issuing||!required.every(i=>passed.has(i)))return;
      issuing=true;finish.disabled=true;
      try{
        if(skill)await profile.earnSkillOnce(skill);
        if(!root.isConnected)return;
        profile.complete(entry.id);issuing=false;refresh();msg.textContent=L(readingOnly?"readDone":"done");
      }catch{
        issuing=false;refresh();msg.textContent=word(["Abschluss erneut versuchen.","Try completing the lesson again.","حاول إنهاء الدرس مرة أخرى.","Попробуйте завершить урок ещё раз."],lang);
      }
    },"button violet");
    function refresh(){
      const ready=required.every(i=>passed.has(i)), earned=done();
      finish.disabled=issuing||earned||!ready;finish.textContent=earned?L(readingOnly?"readDone":"done"):L(readingOnly?"readComplete":"complete");
      msg.textContent=earned||ready?"":L("lock");
      if(jumpOpen)jumpOpen.hidden=browse || stepIndex!==steps.length-1||ready||earned;
      updateNavigation();
    }
    refresh();
    const h=el("h1",{tabindex:"-1",lang:de?"de":lang,dir:"auto"},de?entry.title.de:local(entry.title));
    root.classList.add("lesson-flow");
    root.classList.remove("reading-lab-active");
    root.replaceChildren(link("← "+t("library"),"#atlas/library","back"),el("p",{class:"eyeline dark"},local(entry.trackTitle)+" · "+flavour),h);
    const route="#read/"+encodeURIComponent(entry.id);
    const tools=el("nav",{class:"read-freedom"},
      link(browse?word(["Mit Übungen","Practise","مع التمارين","С упражнениями"],lang):
        word(["Frei lesen","Read freely","قراءة حرة","Свободное чтение"],lang),
        route+(browse?(original?"/portal":""):(original?"/portal-frei":"/frei")),"reading-mode"),
      link(word(["Wissensatlas","Discovery atlas","أطلس المعرفة","Атлас знаний"],lang),"#wissen","reading-mode"));
    if(browse)tools.append(el("small",{},word(["Alle Abschnitte frei wählbar · ohne Wertung","Choose any section · no scoring","اختر أي قسم دون تقييم","Любой раздел без оценки"],lang)));
    root.append(tools);
    if(!replacement&&lang!=="de"){
      const bar=el("div",{class:"edition-switch"});
      if(!ar&&!de&&!(lang==="ar"&&!original&&Array.from(completeArabicLessons).includes(entry.id)))bar.append(el("span",{},L("partial")));
      bar.append(button(de?L("edition"):L("origin"),()=>{de=!de;display();},"tab"));root.append(bar);
    }
    const savedChecks=new Set(profile.snapshot().checklist[lessonKey]?.checks||[]);
    const marker=i=>"read-view-v1-"+editionId+"-"+entry.revision+"-"+i;
    const known=new Set([0]);
    let frontier=0;
    if(projection && !browse){
      while(frontier+1<pages.length && profile.readingPageVisited(lessonKey,marker(frontier+1)))known.add(++frontier);
    }
    const stage=el("div",{class:"lesson-stage"});
    root.append(stage);
    const stepName=block=>L(block.plot||block.pythonPractice?"explore":block.question?"decide":block.sample?"example":block.check?"note":"observed");
    function actionContext(step,node,getter){
      contexts.set(step,getter);
      node.addEventListener("focusin",()=>{activeContext=getter;});
      node.addEventListener("pointerdown",()=>{activeContext=getter;});
    }
    for(const [blockIndex,{block,sourceIndex}] of pages.entries()){
      const step=el("section",{class:"lesson-step",tabindex:"-1","data-step":String(blockIndex)});
      step.dataset.sourceBlock=String(sourceIndex);
      step.append(el("p",{class:"lesson-step-kind"},stepName(block)));
      steps.push(step);stage.append(step);
      if(block.text)step.append(parts(block.text,"p"));
      else if(browse && block.question){
        step.append(parts(block.question,"h2"),el("details",{class:"read-solution"},
          el("summary",{},word(["Lösung entdecken","Reveal reasoning","اكتشف الحل","Посмотреть решение"],lang)),
          parts(block.choices[block.correct],"strong"),parts(block.explanation??[],"p")));
      }
      else if(block.pythonPractice){
        const key="python/py-0-1-v1", saved=profile.getAttempt(key);
        if(saved)known.add(blockIndex);
        if(saved?.passed)passed.add(blockIndex);
        const slot=el("div",{class:"python-slot"});step.append(slot);
        mountPythonDesk(slot,{lang,initialSource:saved?.source,initialPassed:saved?.passed,onStatus:status=>{
          if(browse)return;
          try {
            profile.saveAttempt(key,{source:status.source,passed:status.passed});
            if(status.passed)passed.add(blockIndex);else passed.delete(blockIndex);
          } catch {
            passed.delete(blockIndex);
            slot.querySelector(".python-desk-feedback").textContent=word([
              "Der Versuch konnte nicht gespeichert werden. Bitte erneut ausführen.",
              "The attempt could not be saved. Please run it again.",
              "تعذّر حفظ المحاولة. شغّلها مرة أخرى.",
              "Не удалось сохранить попытку. Запусти её ещё раз."
            ],lang);
          }
          refresh();
        }});
        actionContext(step,slot,()=>({task:local(entry.title),attempt:slot.querySelector(".python-desk-editor")?.value||""}));
      }
      else if(block.plot){
        const slot=el("section",{class:"plot-slot"});
        step.append(slot);
        const key="plot/"+entry.id+"-"+block.plot.id+"-v1";
        if(profile.getAttempt(key))known.add(blockIndex);
        let temporary;
        const get=mountPlot(slot,block.plot,{lang,read:()=>browse?temporary:profile.getAttempt(key),
          write:value=>browse?(temporary=value):profile.saveAttempt(key,value),
          onStatus:ok=>{if(ok)passed.add(blockIndex);else passed.delete(blockIndex);refresh();}});
        actionContext(step,slot,get);
      }
      else if(block.sample)step.append(el("div",{class:"sample"},el("small",{},L("code")),el("pre",{dir:"ltr"},el("code",{},block.sample))));
      else if(block.check){
        const list=el("div",{class:"checklist"});
        block.check.forEach((field,index)=>{
          const itemId=editionId+"-"+sourceIndex+"-"+index;
          const check=el("input",{type:"checkbox"});
          check.checked=savedChecks.has(itemId);
          if(check.checked)known.add(blockIndex);
          if(!browse)check.addEventListener("change",()=>profile.setItemChecked(lessonKey,itemId,check.checked));
          list.append(el("label",{},check,parts(field)));
        });
        step.append(list);
      }
      else if(block.question){
        const group=el("div",{class:"reader-quiz"}), feedback=el("div",{"aria-live":"polite"}), buttons=[];
        const key=quizKey(sourceIndex);
        const saved=readReadingAttempt(profile,key);
        if(saved)known.add(blockIndex);
        const attempt=saved||{wrong:[],answer:null};
        const answered=()=>attempt.answer===block.correct;
        const getter=()=>({task:parts(block.question).textContent,attempt:[...attempt.wrong,...(answered()?[attempt.answer]:[])]
          .filter(i=>block.choices[i]).map(i=>parts(block.choices[i]).textContent).join(" · ")});
        actionContext(step,group,getter);
        group.append(parts(block.question,"h2"));
        function paint(){
          buttons.forEach((b,i)=>{b.disabled=answered()||attempt.wrong.includes(i);b.classList.toggle("right",answered()&&i===block.correct);});
          if(answered()){passed.add(blockIndex);feedback.replaceChildren(el("strong",{},t("right")),parts(block.explanation||[],"p"));}
          else if(attempt.wrong.length)feedback.textContent=t("wrong");
          refresh();
        }
        block.choices.forEach((a,i)=>{
          const b=button(parts(a),()=>{
            if(answered()||attempt.wrong.includes(i))return;
            if(i===block.correct)attempt.answer=i;else attempt.wrong.push(i);
            profile.saveAttempt(key,attempt);paint();
          },"choice");
          buttons.push(b);group.append(b);
        });
        group.append(feedback);step.append(group);paint();
      }
    }
    const counter=el("span",{class:"lesson-step-count",role:"status"});
    const previous=button(L("previous"),()=>showStep(stepIndex-1),"button simple");
    const next=button(L("next"),()=>{
      if(!canAdvance())return;
      const index=stepIndex+1;
      if(projection && !browse && index===frontier+1){
        profile.readingPageVisited(lessonKey,marker(index),true);
        frontier=index;known.add(index);
      }
      showStep(index);
    },"button violet");
    jumpOpen=button(L("openTask"),()=>showStep(required.find(i=>!passed.has(i))??0),"button simple");
    const nav=el("nav",{class:"lesson-step-nav","aria-label":L("step")},previous,counter,next,finish,jumpOpen);
    root.append(nav,msg);
    const practice = device => readingPractice(entry,lang,device,replacement,blocks);
    let labContext, transferControl, transferHome;
    const guide = practice();
    if (guide && !browse) {
      const {opener,dialog} = makePracticeDialog(el,lang,local(entry.title),practice);
      transferControl=opener;
      transferHome=el("div",{class:"practice-context"},el("p",{},guide.why),opener);
      root.append(transferHome,dialog);
    }
    const selectStation=projection?.navigation({el,nav,counter,steps,go:showStep,lang});
    function canVisit(i){return browse||!projection||done()||known.has(i);}
    function canAdvance(){
      if(stepIndex+1>=steps.length)return false;
      if(browse||!projection||done())return true;
      if(required.includes(stepIndex)&&!passed.has(stepIndex))return false;
      if(canVisit(stepIndex+1))return true;
      return stepIndex===frontier && required.every(i=>i>stepIndex||passed.has(i));
    }
    updateNavigation=()=>{
      selectStation?.(stepIndex,steps.flatMap((_,i)=>canVisit(i)?[i]:[]));
      next.disabled=!canAdvance();
      const locked=Boolean(projection) && required.includes(stepIndex) && !passed.has(stepIndex) && !done();
      msg.hidden=browse || stepIndex!==steps.length-1 && !locked;
    };
    function showStep(index,moveFocus=true){
      const target=Math.max(0,Math.min(index,steps.length-1));
      if(!Number.isInteger(target)||!canVisit(target))return;
      stepIndex=target;
      steps.forEach((step,i)=>{step.hidden=i!==stepIndex;});
      const active=steps[stepIndex];
      activeContext=contexts.get(active)??(()=>({task:active.children[1]?.textContent||local(entry.title),attempt:""}));
      counter.textContent=L("step")+" "+(stepIndex+1)+" / "+steps.length;
      previous.disabled=stepIndex===0;
      next.hidden=stepIndex===steps.length-1;
      finish.hidden=browse || stepIndex!==steps.length-1;
      jumpOpen.hidden=browse || stepIndex!==steps.length-1||required.every(i=>passed.has(i))||done();
      updateNavigation();
      stage.scrollTop=0;
      if(moveFocus)steps[stepIndex]?.focus({preventScroll:true});
    }
    refresh();showStep(projection?frontier:stepIndex,false);
    if (projection && !browse) {
      const labLang = de ? "de" : lang;
      const taskForRound=round=>makeReadingTask(entry,blocks,values=>parts(values).textContent,labLang,round);
      const firstTask=taskForRound(0);
      if (firstTask) {
        if(firstTask.model?.shared)tools.append(el("small",{},word([
          "Diese Übung kommt in mehreren Kapiteln vor. „Frei lesen“ führt direkt zum Thema.",
          "This exercise appears in several chapters. Choose “Read freely” to explore the topic directly.",
          "يظهر هذا التمرين في فصول متعددة. اختر «قراءة حرة» لاستكشاف الموضوع مباشرة.",
          "Это упражнение встречается в нескольких главах. «Свободное чтение» открывает саму тему."
        ],lang)));
        let lab,round=0;
        const showSource=()=>{
          if (transferHome) transferHome.append(transferControl);
          lab.restore();
          root.classList.remove("reading-lab-active");
          showStep(stepIndex);
        };
        const enableLab=()=>{lab.enter();root.classList.add("reading-lab-active");lab.heading.focus({preventScroll:true});};
        function practicePlot(i) {
          if (!round) return steps[pages.findIndex(item=>item.sourceIndex===i && item.block.plot)].querySelector(".plot-slot");
          // A second investigation may change any controls without changing the saved plot or score.
          const slot=el("section",{class:"plot-slot"});
          let attempt;
          mountPlot(slot,blocks[i].plot,{lang:labLang,read:()=>attempt,write:value=>{attempt=value;},onStatus:()=>{}});
          return slot;
        }
        function rehearse(){
          lab.restore();
          lab.section.remove();
          round++;
          lab=mountRound(taskForRound(round));
          enableLab();
        }
        const mountRound=task=>mountReadingLab(root,task,labLang,{
          el,profile,leave:showSource,practice:guide,transferControl,rehearse,round,
          plotTarget:practicePlot,
          quizKey,
          accepted:(sourceIndex,index)=>{
            const pageIndex=pages.findIndex(item=>item.sourceIndex===sourceIndex && item.block.question);
            steps[pageIndex]?.querySelectorAll(".reader-quiz .choice")[index]?.click();
          }
        });
        lab=mountRound(firstTask);
        labContext=()=>{
          const moment=lab.section.querySelector(".reading-lab-moment:not([hidden])");
          const values=[...moment.querySelectorAll("textarea,input,[data-picked=true],.reading-lab-model-output,.reading-lab-evidence")]
            .filter(node=>!node.closest("[hidden]")).map(node=>node.matches("input[type=range]") ?
              node.getAttribute("aria-label")+" "+node.value : node.value ?? node.textContent);
          const code=moment.querySelector("pre code")?.textContent;
          return {task:lab.heading.textContent+(code?"\n"+code:""),attempt:values.filter(Boolean).join(" · ")};
        };
        const reopen=button(lab.again,rehearse,"reading-lab-reopen");
        stage.before(reopen);
        if (!frontier && !done() && !stepIndex) {lab.enter();root.classList.add("reading-lab-active");}
        else if (transferHome) transferHome.append(transferControl);
      }
    }
    mountCopy(root,{lang,goal:local(entry.title),getContext:()=>
      root.classList.contains("reading-lab-active") && labContext ? labContext() : activeContext()});
    if(focus)h.focus({preventScroll:true});
  }
  display();
}

