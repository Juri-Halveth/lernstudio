import { openingPrompt, openingScene } from "./chapter-workshop.mjs";
import { readingPractice } from "./catalog/praxis-lesen.mjs";
import { readReadingAttempt } from "./workbench-records.mjs";
import { readingModel, mountModelView, modelPrediction } from "./reading-models.mjs";
import { checkpointTrail, setCheckpoint, sentences } from "./lesson-checkpoints.mjs";
import { replacementFor } from "./catalog/index.mjs";

const copy = {
  sharedPractice:["Frühere Übung aus mehreren Kapiteln","Earlier exercise shared across chapters","تمرين سابق مشترك بين فصول","Общее упражнение из прежних глав"],
  practiceMore:["Frühere Übung öffnen","Open the earlier exercise","افتح التمرين السابق","Открыть прежнее упражнение"],
  setting:["Einstellung prüfen","Check these settings","تحقّق من الإعدادات","Проверить настройки"],
  allowedNumbers:["{min} bis {max} in Schritten von {step}","{min} to {max} in steps of {step}","من {min} إلى {max} بخطوة {step}","От {min} до {max} с шагом {step}"],
  enterNumber:["Gib eine ganze Zahl im angegebenen Bereich und Schritt ein.","Enter a whole number using the range and step shown.","أدخل عددًا صحيحًا ضمن النطاق وبالخطوة الموضّحة.","Введи целое число в указанном диапазоне с указанным шагом."],
  read:["Zur Lesefassung","Read the source","اقرأ النصّ","Открыть текст"],
  look:["Ansehen","Look","انظر","Осмотр"],
  act:["Versuchen","Try","جرّب","Попытка"],
  effect:["Beobachten","Observe","لاحظ","Результат"],
  transfer:["Anwenden","Apply","طبّق","Применение"],
  answer:["Antwort","Answer","إجابة","Ответ"],
  useAnswer:["Diese Antwort prüfen","Check this answer","تحقّق من هذه الإجابة","Проверить этот ответ"],
  decisionStart:["Antwort auswählen","Choose an answer","اختر إجابة","Выбрать ответ"],
  modelStart:["Modell bedienen","Adjust the model","اضبط النموذج","Настроить модель"],
  plotStart:["Graph untersuchen","Explore the graph","استكشف الرسم","Исследовать график"],
  outputStart:["Ausgabe vorhersagen","Predict the output","توقّع المخرجات","Предсказать вывод"],
  markupStart:["Text verändern","Edit the text","عدّل النص","Изменить текст"],
  fieldworkStart:["Versuch vorbereiten","Prepare the experiment","حضّر التجربة","Подготовить опыт"],
  seeEffect:["Ergebnis ansehen","View the result","شاهد النتيجة","Посмотреть результат"],
  apply:["Selbst anwenden","Apply it yourself","طبّق بنفسك","Применить на практике"],
  sourceNext:["Im Lerntext weiterarbeiten","Continue in the lesson text","تابع العمل في الدرس","Продолжить в тексте урока"],
  observedValue:["Dein Ergebnis","Your result","نتيجتك","Твой результат"],
  observeChart:["Beobachte, wie der Graph auf deine Eingabe reagiert.","Watch how the graph responds to your input.","لاحظ كيف يتغيّر الرسم عند إدخالك.","Посмотри, как график меняется при вводе."],
  observeCode:["Schau dir die folgende Zeile an.","Look at this line of code.","انظر إلى سطر الشفرة.","Посмотри на эту строку кода."],
  observeMarkup:["So sieht der Text im Browser aus.","This is how the text looks in the browser.","هكذا يظهر النص في المتصفّح.","Так текст выглядит в браузере."],
  continueBrief:["Weiter ansehen","Keep looking","تابع المشاهدة","Смотреть дальше"],
  onDevice:["Wähle dein Gerät und probiere es dort aus.","Choose your device and try it there.","اختر جهازك وجرّب عليه.","Выбери своё устройство и попробуй на нём."],
  sourceTask:["Prüfe deine Beobachtung am Beispiel im Lerntext.","Check your observation against the example in the lesson text.","قارن ملاحظتك بالمثال في نص الدرس.","Сверь наблюдение с примером в тексте урока."],
  again:["Übung wieder öffnen","Reopen the exercise","افتح التمرين مجددًا","Вернуться к упражнению"],
  rehearse:["Noch einmal üben","Practise again","تدرّب مرة أخرى","Потренироваться ещё раз"],
  nextCase:["Nächstes Rätsel aus dieser Lektion","Next puzzle from this lesson","اللغز التالي من هذا الدرس","Следующая задача из этого урока"],
  variation:["Ändere in Gedanken nur «{parameter}» von {from} auf {to}. Was zeigt «{output}» danach?", "Imagine changing only “{parameter}” from {from} to {to}. What will “{output}” show?", "تخيّل تغيير «{parameter}» وحده من {from} إلى {to}. ماذا سيعرض «{output}» بعد ذلك؟", "Мысленно измени только «{parameter}» с {from} на {to}. Что теперь покажет «{output}»?"],
  before:["Vorher","Before","قبل","До"],
  after:["Danach","After","بعد","После"],
  remaining:["Alle anderen Einstellungen bleiben gleich.","All the other settings stay the same.","تبقى الإعدادات الأخرى كما هي.","Все остальные настройки остаются прежними."],
  check:["Vorhersage prüfen","Check prediction","تحقّق من التوقّع","Проверить прогноз"],
  retry:["Prüfe deine Annahme noch einmal.","Reconsider your prediction.","راجع توقّعك مرة أخرى.","Проверь своё предположение ещё раз."],
  right:["Das stimmt.","That matches.","صحيح.","Верно."],
  run:["Ausgabe vorhersagen","Predict the output","توقّع المخرجات","Предскажи вывод"],
  line:["Was zeigt diese einzelne Zeile an?","What does this single line display?","ماذا يعرض هذا السطر وحده؟","Что выведет эта отдельная строка?"],
  fragment:["Ändere den Text zwischen den beiden Tags. Beobachte die Vorschau.","Edit the text between the two tags. Watch the preview.","عدّل النص بين الوسمين ولاحظ المعاينة.","Измени текст между тегами и посмотри на результат."],
  chart:["Lies bei x = 0 den y-Wert ab. Vergrößere den Ausschnitt um eine Stufe und lies ihn erneut ab.","Read the y-value at x = 0. Zoom in one step and read it again.","اقرأ قيمة y عند x = 0. كبّر العرض درجة واقرأ القيمة مجددًا.","Прочти значение y при x = 0. Приблизь график на шаг и прочти его снова."],
  chartFormula:["Gib zuerst x, dann x+1 in das Formelfeld ein. Vergleiche beide y-Werte bei x = 0.","Enter x, then x+1 in the formula field. Compare their y-values at x = 0.","أدخل x ثم x+1 في حقل الدالة. قارن قيمتي y عند x = 0.","Введи в поле формулы сначала x, затем x+1. Сравни значения y при x = 0."],
  chartParameter:["Bewege den Regler {p} um einen Schritt. Vergleiche f(1) vorher und nachher in der Wertetabelle.","Move the {p} slider one step. Compare f(1) in the table before and after.","حرّك منزلق {p} خطوة واحدة. قارن f(1) في جدول القيم قبل التغيير وبعده.","Сдвинь ползунок {p} на один шаг. Сравни f(1) в таблице до и после."],
  updated:["Vorschau aktualisiert.","Preview updated.","تم تحديث المعاينة.","Предпросмотр обновлён."],
  predict:["Meine Vorhersage","My prediction","توقّعي","Мой прогноз"],
  try:["Versuch starten","Start the experiment","ابدأ التجربة","Начать опыт"],
  observe:["Meine Beobachtung","My observation","ملاحظتي","Моё наблюдение"],
  compare:["Einträge vergleichen","Compare my entries","قارِن ما كتبت","Сравнить записи"],
  self:["Dein eigener Vergleich. Prüfe, wo Ergebnis und Erwartung auseinanderliegen.","Your own comparison. Look for differences between the outcome and your prediction.","هذه مقارنتك الخاصة. ابحث عن الفروق بين النتيجة وتوقّعك.","Это твоё сравнение. Посмотри, где результат отличается от прогноза."],
  edit:["Text bearbeiten","Edit text","عدّل النص","Редактировать текст"],
  expected:["Ausgabe dieser Zeile","Output from this line","ناتج هذا السطر","Вывод этой строки"]
};
const word = (key,lang) => copy[key][{de:0,en:1,ar:2,ru:3}[lang]];
let modelNumber = 0;

function parameterValue(raw, {min,max,step}) {
  const text=raw.trim().replace(/^[\u061c\u200e\u200f]+/u,"").replace(/^−/u,"-")
    .replace(/[٠-٩]/gu,c=>String(c.codePointAt(0)-0x660))
    .replace(/[۰-۹]/gu,c=>String(c.codePointAt(0)-0x6f0));
  if (!/^[+-]?\d+$/u.test(text)) return null;
  const value=Number(text);
  return Number.isSafeInteger(value) && value>=min && value<=max && (value-min)%step===0 ? value : null;
}

function literalOutput(line) {
  const match = /^(?:print|console\.log)\(\s*(.*?)\s*\)\s*;?$/.exec(line);
  if (!match) return;
  const literal = /^(["'])([^"'\\]{1,60})\1$/u.exec(match[1]);
  if (literal) return literal[2];
  const arithmetic = /^(-?\d{1,5})\s*([+*-])\s*(-?\d{1,5})$/.exec(match[1]);
  if (arithmetic) {
    const left = Number(arithmetic[1]);
    const op = arithmetic[2];
    const right = Number(arithmetic[3]);
    return String(op === "+" ? left+right : op === "-" ? left-right : left*right);
  }
  if (/^(?:0|[1-9]\d{0,6})$/.test(match[1])) return match[1];
}

// A short excerpt remains anchored to the source edition. Prefer the actual
// subject of a question over a generic welcome at the top of a long paragraph.
function brief(text,lang) { return sentences(text,lang).slice(0,2).join(" "); }

function precedingSituation(blocks,questionIndex,resolveText,lang) {
  const tokens=text=>text.toLocaleLowerCase(lang).match(/[\p{L}\p{N}]{4,}/gu) || [];
  const questionWords=new Set(tokens(resolveText(blocks[questionIndex].question)));
  let choice;
  for (let i=questionIndex-1;i>=0;i--) {
    const block=blocks[i];
    if (block.question) break;
    if (!block.text) continue;
    const lines=[[]];
    for (const token of block.text) {
      if (token==="\n") lines.push([]);
      else lines.at(-1).push(token);
    }
    for (const line of lines) for (const text of sentences(resolveText(line),lang)) {
      if (text.length<16 || text.length>245 || !/[.!?؟。…»”)]$/u.test(text)) continue;
      const score=[...new Set(tokens(text))].filter(w=>questionWords.has(w)).length;
      if (!choice || score>choice.score) choice={text,sourceIndex:i,score};
    }
  }
  return choice;
}

export function makeReadingTask(entry,blocks,resolveText,lang,round=0) {
  const spec = (sourceIndex, kind, scoring, fields) => ({lesson:entry.id,sourceIndex,kind,scoring,...fields});
  const model = readingModel(entry,lang);
  if (blocks.length && model) {
    return spec(0,"model","calculated",{sourceBinding:"catalog-topic",modelKey:model.key,model,prompt:model.prompt});
  }
  for (const [i,block] of blocks.entries()) {
    if (block.plot?.type === "function-plot-v1") {
      const {plot}=block;
      const parameter=plot.params?.[0]?.name;
      const change=parameter ? "parameter" : plot.editable ? "formula" : "zoom";
      const prompt=word(parameter ? "chartParameter" : plot.editable ? "chartFormula" : "chart",lang);
      return spec(i,"plot","observation",{plot,change,parameter,prompt:prompt.replace("{p}",parameter??"")});
    }
  }
  for (const [i,block] of blocks.entries()) {
    if (typeof block.sample !== "string") continue;
    if (["python","js"].includes(entry.track)) {
      for (const line of block.sample.split(/\r?\n/).map(x=>x.trim())) {
        const expected = literalOutput(line);
        if (expected !== undefined) return spec(i,"output","exact",{line,expected,prompt:word("line",lang)});
      }
    }
    if (entry.track === "html") {
      const match = /<(h[1-6]|p|strong|em|button|li)>([^<>&\r\n]{1,95})<\/\1>/i.exec(block.sample);
      if (match) return spec(i,"markup","observation",{tag:match[1].toLowerCase(),text:match[2],prompt:word("fragment",lang)});
    }
  }
  const questions=Array.from(blocks.entries()).filter(([,block])=>
    block.question && block.choices?.length>1 && Number.isInteger(block.correct) && block.choices[block.correct]);
  if (questions.length) {
    const [i,block]=questions[round%questions.length];
    const situation=precedingSituation(blocks,i,resolveText,lang);
    const why=situation?.text ?? readingPractice(entry,lang,"desktop",replacementFor(entry.id),blocks)?.why;
    return spec(i,"decision","source-key",{prompt:resolveText(block.question),choices:block.choices.map(resolveText),
      correct:block.correct,feedback:resolveText(block.explanation ?? []),why,contextIndex:situation?.sourceIndex,
      moreCases:questions.length>1});
  }
  const i = blocks.findIndex(b=>b.text?.length || b.check?.length || b.sample);
  if (i < 0) return;
  const guide = readingPractice(entry,lang,"desktop",replacementFor(entry.id),blocks);
  if (!guide?.steps?.length) return;
  return spec(i,"fieldwork","self-report",{prompt:guide.steps[0],follow:guide.steps[1],why:guide.why});
}

export function mountReadingLab(host,task,lang,{el,leave,profile,quizKey,accepted,plotTarget,practice,transferControl,rehearse,round=0}) {
  const section = el("section",{class:"reading-lab",lang,"data-kind":task.kind,
    "data-source-index":String(task.sourceIndex),"data-lesson":task.lesson});
  const w = key => word(key,lang);
  const control = (label,fn,cls="button") => {
    const node=el("button",{type:"button",class:cls},label);node.addEventListener("click",fn);return node;
  };
  const stages=Array.from({length:4},()=>el("div",{class:"reading-lab-moment"}));
  const [approach,bench,result,realWorld]=stages;
  const labels=["look","act","effect","transfer"].map(w);
  const trail=checkpointTrail(el,lang,0,labels);
  const heading=el("h2",{tabindex:"-1",dir:"auto"});
  const briefSource=task.contextIndex !== undefined && !task.lesson.startsWith("atelier-") ? task.why : task.prompt;
  // Preserve multiline code as a unit. Splitting on line breaks can hide
  // a changed assignment or separate the question from its expression.
  const multiline=task.kind==="decision" && task.prompt.includes("\n");
  if (multiline) heading.classList.add("reading-lab-listing");
  const request=multiline ? [task.prompt] : sentences(task.prompt,lang);
  const scenePrompts=[];
  if (request.length>2) {
    // Preserve all of a longer source question. A learner reveals the situation
    // before seeing the decision that depends on it.
    while (request.length>2) scenePrompts.push(request.splice(0,2).join(" "));
  }
  const actionPrompt=request.join(" ");
  let situationIndex=0;
  const opening=!round && openingPrompt(task.lesson,lang);
  if (opening) scenePrompts.unshift(opening);
  const intro=task.kind==="output" ? w("observeCode") : task.kind==="markup" ? w("observeMarkup") :
    task.kind==="plot" ? w("observeChart") : multiline ? task.prompt : brief(briefSource || task.prompt,lang);
  const status=el("p",{class:"reading-lab-feedback",role:"status"});
  const advance=control(w("seeEffect"),()=>display(2),"button reading-lab-result-button");
  advance.disabled=true;
  const values=el("div",{class:"reading-lab-evidence",dir:"auto"});
  const summary=el("p",{class:"reading-lab-summary"});
  let observation=()=>"", resultText="";
  let enter=()=>{}, restore=()=>{};
  let openTransfer;

  function display(next,focus=true) {
    stages.forEach((stage,i)=>{
      stage.hidden=i!==next;
      stage.toggleAttribute("data-checkpoint-surface",i===next);
    });
    setCheckpoint(section,next);
    heading.textContent=[scenePrompts[situationIndex] || intro,actionPrompt,w("observedValue"),w("transfer")][next];
    if (next===2) {
      values.textContent=observation();
      values.hidden=!values.textContent;
      summary.textContent=brief(resultText,lang);
    }
    if (next===3) openTransfer?.();
    if (focus) heading.focus({preventScroll:true});
  }
  function report(kind,message) {
    status.dataset.result=kind;
    resultText=message;
    advance.disabled=kind==="retry";
    status.textContent=kind==="retry" ? w("retry") : kind==="correct" ? w("right") : kind==="recorded" ? w("self") : w("updated");
  }
  const openAction=w(opening ? (task.model?.shared ? "sharedPractice" : "practiceMore") : task.kind+"Start");
  const action=control(!opening && scenePrompts.length>1 ? w("continueBrief") : openAction,()=>{
    if (opening && !situationIndex) approach.querySelector(".chapter-study")?.remove();
    if (situationIndex+1>=scenePrompts.length) {display(1);return;}
    situationIndex++;
    action.textContent=situationIndex+1===scenePrompts.length ? w(task.kind+"Start") : w("continueBrief");
    display(0);
  },"button reading-lab-start");
  if (task.contextIndex !== undefined) section.dataset.contextIndex=String(task.contextIndex);
  section.append(trail,heading,...stages);
  const field = (label,multi=false) => {
    const input=el(multi?"textarea":"input",multi?{rows:"2",maxlength:"500",dir:"auto"}:{type:"text",maxlength:"120",dir:"auto",autocomplete:"off"});
    bench.append(el("label",{class:"reading-lab-field"},label,input));return input;
  };
  if (task.kind === "model") {
    const {model} = task;
    const values = Object.fromEntries(model.parameters.map(p=>[p.id,p.initial]));
    const controls = el("div",{class:"reading-lab-controls"});
    const output = el("output",{class:"reading-lab-model-output","aria-label":model.outputLabel});
    const scene = el("div",{class:"reading-lab-model-scene"});
    const format = new Intl.NumberFormat(lang,{useGrouping:false});
    const fieldPrefix = "reading-model-"+(++modelNumber)+"-";
    const draw = mountModelView(el,scene,model,lang);
    const check = () => {
      if (checkButton.disabled) return;
      const result=model.evaluate(values);
      report(result.correct?"correct":"retry",(result.correct?w("right"):w("retry"))+" "+model.explanation);
    };
    const checkButton=control(w("setting"),check,"button violet reading-lab-check");
    const update = () => {
      advance.disabled=true;
      delete status.dataset.result;
      const invalid=model.parameters.find(p=>values[p.id]===null);
      checkButton.disabled=Boolean(invalid);
      scene.hidden=Boolean(invalid);
      if (invalid) {
        output.textContent="";
        status.textContent=invalid.label+" · "+w("enterNumber");
        return;
      }
      status.textContent="";
      output.textContent = model.evaluate(values).display;
      draw(values);
    };
    for (const p of model.parameters) {
      const hintId=fieldPrefix+p.id;
      const hint=w("allowedNumbers").replace("{min}",format.format(p.min)).replace("{max}",format.format(p.max)).replace("{step}",format.format(p.step));
      const input=el("input",{type:"text",inputmode:p.min<0?"text":"numeric",dir:"ltr",maxlength:"18",
        autocomplete:"off",spellcheck:"false","data-parameter":p.id,"aria-label":p.label,"aria-describedby":hintId});
      input.value=String(p.initial);
      input.addEventListener("input",()=>{
        values[p.id]=parameterValue(input.value,p);
        input.setAttribute("aria-invalid",String(values[p.id]===null));
        update();
      });
      input.addEventListener("keydown",event=>{
        if (event.key==="Enter" && !event.isComposing) { event.preventDefault(); check(); }
      });
      controls.append(el("label",{class:"reading-lab-parameter"},el("span",{},p.label),input,
        el("small",{class:"reading-lab-range",id:hintId},hint)));
    }
    observation=()=>model.outputLabel+" · "+model.evaluate(values).display;
    openTransfer=()=>{
      const puzzle=modelPrediction(model,values,round);
      if (!puzzle) return;
      const format=new Intl.NumberFormat(lang);
      const {parameter,from,to,baseline,after,choices}=puzzle;
      heading.textContent=w("variation").replace("{parameter}",parameter.label)
        .replace("{from}",format.format(from)).replace("{to}",format.format(to)).replace("{output}",model.outputLabel);
      const trace=el("div",{class:"reading-transfer-trace",dir:"auto"});
      const readout=el("output",{class:"reading-lab-evidence",dir:"auto"},baseline);
      trace.append(el("small",{},w("before")),readout);
      const setup=el("ul",{class:"reading-transfer-setup"},model.parameters.map(p=>
        el("li",{},p.label," · ",el("bdi",{},format.format(values[p.id])))));
      const rack=el("div",{class:"reading-lab-choices"});
      const feedback=el("p",{class:"reading-lab-feedback",role:"status"});
      for (const value of choices) {
        const answer=control(value,()=>{
          if (value!==after) {
            feedback.textContent=w("remaining")+" "+brief(model.explanation,lang);return;
          }
          feedback.textContent=model.explanation;
          trace.append(el("small",{},w("after")),el("output",{class:"reading-lab-evidence",dir:"auto"},after));
          rack.hidden=true; feedback.tabIndex=-1;feedback.focus({preventScroll:true});
        },"reading-lab-choice");
        rack.append(answer);
      }
      realWorld.prepend(setup,trace,rack,feedback);
      openTransfer=null;
    };
    section.dataset.model=model.key;
    bench.append(scene,controls,el("div",{class:"reading-lab-result"},model.outputLabel,output),checkButton);
    update();
    approach.append(scene.cloneNode(true));
  } else if (task.kind === "decision") {
    const rack = el("div",{class:"reading-lab-choices"});
    let solved=false;
    const review=task.choices.some(label=>label.length>65) || task.choices.join(" ").length>115;
    const picks=el("div",{class:"reading-response-picks",role:"group","aria-label":w("decisionStart")});
    function preview(index) {
      for (const choice of rack.children) choice.hidden=review && Number(choice.dataset.answer)!==index;
      for (const pick of picks.children) pick.setAttribute("aria-pressed",String(Number(pick.dataset.preview)===index));
    }
    observation=()=>task.choices[task.correct];
    const saved = round===0 ? readReadingAttempt(profile,quizKey(task.sourceIndex)) : null;
    const show = () => {
      solved = true;
      for (const b of rack.querySelectorAll("button")) {
        b.disabled = true;
        b.dataset.picked=String(Number(b.dataset.answer)===task.correct);
      }
      preview(task.correct);
      picks.hidden=true;
      report("correct",task.feedback || w("right"));
    };
    const order=task.choices.map((_,position)=>(round+position)%task.choices.length);
    for (const [position,index] of order.entries()) {
      const label=task.choices[index];
      const choose=control(label,()=>{
        if (solved) return;
        // The original quiz handles its own validated attempt and earned progress.
        if (round===0) accepted(task.sourceIndex,index);
        if (index===task.correct) show();
        else {choose.disabled=true;report("retry",w("retry"));}
      },"reading-lab-choice");
      choose.dataset.answer=String(index); choose.disabled=saved?.wrong?.includes(index) ?? false;
      if (review) {
        const n=new Intl.NumberFormat(lang).format(position+1);
        const pick=control(n,()=>preview(index),"reading-response-preview");
        pick.dataset.preview=String(index);
        pick.setAttribute("aria-label",w("answer")+" "+n);
        if (choose.disabled) pick.classList.add("attempted");
        choose.addEventListener("click",()=>{if(!solved)pick.classList.add("attempted");});
        picks.append(pick);
        choose.append(el("small",{class:"reading-answer-verb"},w("useAnswer")));
      }
      rack.append(choose);
    }
    if (review) {bench.append(picks);preview(order.find(i=>!saved?.wrong?.includes(i))??task.correct);}
    bench.append(rack);
    if (saved?.answer === task.correct) show();
  } else if (task.kind === "plot") {
    const target=plotTarget(task.sourceIndex);
    let changedValue="";
    observation=()=>changedValue;
    const marker=el("span",{hidden:""});
    const slot=el("div",{class:"reading-lab-plot"});bench.append(slot);
    target.before(marker);
    enter=()=>slot.append(target);
    restore=()=>marker.after(target);
    slot.addEventListener("reading-plot-change",event=>{
      if(event.detail?.kind===task.change && (!task.parameter || task.parameter===event.detail.parameter)) {
        const rows=target.querySelector(".plot-table")?.rows;
        if (rows?.length>=2) {
          const x=task.change==="parameter" ? 1 : 0;
          // The table is symmetric around x=0, with its row heading in column 0.
          const cell=Math.floor(rows[0].cells.length/2)+x;
          changedValue="f("+rows[0].cells[cell].textContent+") = "+rows[1].cells[cell].textContent;
        }
        report("observed",w("updated"));
      }
    });
  } else if (task.kind === "markup") {
    const input=field(w("edit"));input.value=task.text;
    const code=el("code",{dir:"ltr"});
    const sample=el("div",{class:"reading-lab-preview"});
    const output=el(task.tag === "button" ? "span" : task.tag === "li" ? "div" : task.tag,{});
    output.classList.add("reading-lab-tag-"+task.tag);
    sample.append(output);bench.append(el("pre",{},code),sample);
    const paint=()=>{code.textContent="<"+task.tag+">"+input.value+"</"+task.tag+">";output.textContent=input.value;};
    observation=()=>code.textContent;
    input.addEventListener("input",()=>{paint();if(input.value!==task.text) report("observed",w("updated"));else {advance.disabled=true;status.textContent="";delete status.dataset.result;}});
    paint();approach.append(sample.cloneNode(true));
  } else if (task.kind === "output") {
    const source=el("pre",{dir:"ltr"},el("code",{},task.line));
    approach.append(source.cloneNode(true));bench.append(source);
    observation=()=>task.line+" → "+task.expected;
    const input=field(w("predict"));
    input.addEventListener("input",()=>{advance.disabled=true;status.textContent="";delete status.dataset.result;});
    const check=()=>report(input.value===task.expected?"correct":"retry",input.value===task.expected ?
      w("expected")+" · "+task.expected : w("retry"));
    bench.append(control(w("check"),check,"button violet"));input.addEventListener("keydown",ev=>{if(ev.key==="Enter")check();});
  } else {
    const forecast=field(w("predict"),true);
    const action=control(w("try"),()=>{
      forecast.readOnly=true;forecast.parentElement.hidden=true;action.remove();
      heading.textContent=task.follow || w("observe");
      const note=field(w("observe"),true);bench.insertBefore(note.parentElement,status);
      const compare=control(w("compare"),()=>report("recorded",w("self")),"button violet");
      observation=()=>w("predict")+" · "+forecast.value+"\n"+w("observe")+" · "+note.value;
      compare.disabled=true;note.addEventListener("input",()=>{compare.disabled=!note.value.trim();advance.disabled=true;status.textContent="";delete status.dataset.result;});
      bench.insertBefore(compare,status);note.focus();
    },"button violet");
    action.disabled=true;forecast.addEventListener("input",()=>{action.disabled=!forecast.value.trim();});
    bench.append(action);
  }
  if (opening) approach.replaceChildren(openingScene(el,task.lesson,lang));
  approach.append(action);
  bench.append(status,advance);
  result.append(values,summary,control(w("apply"),()=>display(3),"button reading-lab-apply"));
  const transfer=brief(practice?.steps?.[0] || w(practice?.devices?.length ? "onDevice" : "sourceTask"),lang);
  if (task.kind!=="model") realWorld.append(el("p",{dir:"auto"},transfer));
  const finish=control(w("sourceNext"),leave,"button reading-lab-to-source");
  realWorld.append(finish);
  if (rehearse) realWorld.append(control(w(task.moreCases?"nextCase":"rehearse"),rehearse,"reading-lab-reopen-round"));
  const bindWorkspace=enter;
  enter=()=>{
    bindWorkspace();
    if (transferControl) realWorld.insertBefore(transferControl,finish);
  };
  const forward=control(w("read"),leave,"reading-lab-continue");
  section.append(forward);
  host.append(section);
  display(0,false);
  return {section,heading,enter,restore,again:w("again")};
}
