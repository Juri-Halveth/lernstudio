import { readingPractice } from "./catalog/praxis-lesen.mjs";
import { readingModel, mountModelView } from "./reading-models.mjs";
import { replacementFor } from "./catalog/index.mjs";

const copy = {
  setting:["Einstellung prüfen","Check these settings","تحقّق من الإعدادات","Проверить настройки"],
  read:["Im Unterricht weiterlesen","Continue with the lesson","تابع الدرس","Перейти к уроку"],
  again:["Übung wieder öffnen","Reopen the exercise","افتح التمرين مجددًا","Вернуться к упражнению"],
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

function precedingSituation(blocks,questionIndex,resolveText) {
  // A line break in the source is preserved as its own token. Use an intact line
  // from the introduction or worked example immediately before this decision.
  for (let i=questionIndex-1;i>=0;i--) {
    const block=blocks[i];
    if (block.question) break;
    if (!block.text) continue;
    const lines=[[]];
    for (const token of block.text) {
      if (token==="\n") lines.push([]);
      else lines.at(-1).push(token);
    }
    for (const line of lines) {
      const text=resolveText(line).trim();
      if (text.length>=24 && text.length<=240 && /[.!?؟。…»”)]$/u.test(text)) return {text,sourceIndex:i};
    }
  }
}

export function makeReadingTask(entry,blocks,resolveText,lang) {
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
  for (const [i,block] of blocks.entries()) {
    if (block.question && block.choices?.length>1 && Number.isInteger(block.correct) && block.choices[block.correct]) {
      const situation=precedingSituation(blocks,i,resolveText);
      const why=situation?.text ?? readingPractice(entry,lang,"desktop",replacementFor(entry.id),blocks)?.why;
      return spec(i,"decision","source-key",{prompt:resolveText(block.question),choices:block.choices.map(resolveText),
        correct:block.correct,feedback:resolveText(block.explanation ?? []),why,contextIndex:situation?.sourceIndex});
    }
  }
  const i = blocks.findIndex(b=>b.text?.length || b.check?.length || b.sample);
  if (i < 0) return;
  const guide = readingPractice(entry,lang,"desktop",replacementFor(entry.id),blocks);
  if (!guide?.steps?.length) return;
  return spec(i,"fieldwork","self-report",{prompt:guide.steps[0],follow:guide.steps[1],why:guide.why});
}

export function mountReadingLab(host,task,lang,{el,leave,profile,quizKey,accepted,plotTarget}) {
  const section = el("section",{class:"reading-lab",lang,"data-kind":task.kind,
    "data-source-index":String(task.sourceIndex),"data-lesson":task.lesson});
  const w = key => word(key,lang);
  const control = (label,fn,cls="button") => {
    const node=el("button",{type:"button",class:cls},label);node.addEventListener("click",fn);return node;
  };
  const status = el("p",{class:"reading-lab-feedback",role:"status"});
  function report(result,message) {status.dataset.result=result;status.textContent=message;}
  let enter = ()=>{}, restore = ()=>{};
  const heading = el("h2",{tabindex:"-1"},task.prompt);
  if (task.contextIndex !== undefined) section.dataset.contextIndex=String(task.contextIndex);
  if (task.why) section.append(el("p",{class:"reading-lab-purpose",dir:"auto"},task.why));
  section.append(heading);
  const field = (label,multi=false) => {
    const input=el(multi?"textarea":"input",multi?{rows:"2",maxlength:"500",dir:"auto"}:{type:"text",maxlength:"120",dir:"auto",autocomplete:"off"});
    section.append(el("label",{class:"reading-lab-field"},label,input));return input;
  };
  if (task.kind === "model") {
    const {model} = task;
    const values = Object.fromEntries(model.parameters.map(p=>[p.id,p.initial]));
    const controls = el("div",{class:"reading-lab-controls"});
    const output = el("output",{class:"reading-lab-model-output","aria-label":model.outputLabel});
    const scene = el("div",{class:"reading-lab-model-scene"});
    const clearFeedback = () => {status.textContent="";delete status.dataset.result;};
    const update = () => {
      output.textContent = model.evaluate(values).display;
      draw(values);
      clearFeedback();
    };
    const draw = mountModelView(el,scene,model,lang);
    for (const p of model.parameters) {
      const current = el("span",{class:"reading-lab-quantity"});
      const slider = el("input",{type:"range",min:String(p.min),max:String(p.max),step:String(p.step),
        "data-parameter":p.id,"aria-label":p.label});
      slider.value=String(values[p.id]);
      const format = new Intl.NumberFormat(lang);
      current.textContent=format.format(values[p.id]);
      slider.addEventListener("input",()=>{
        values[p.id]=Number(slider.value);current.textContent=format.format(values[p.id]);update();
      });
      controls.append(el("label",{class:"reading-lab-parameter"},p.label,current,slider));
    }
    const check = () => {
      const result=model.evaluate(values);
      report(result.correct?"correct":"retry",(result.correct?w("right"):w("retry"))+" "+model.explanation);
    };
    section.dataset.model=model.key;
    section.append(scene,controls,el("div",{class:"reading-lab-result"},model.outputLabel,output),
      control(w("setting"),check,"button violet reading-lab-check"));
    update();
  } else if (task.kind === "decision") {
    const rack = el("div",{class:"reading-lab-choices"});
    let solved = false;
    const saved = profile.getAttempt(quizKey(task.sourceIndex));
    const show = () => {
      solved = true;
      for (const b of rack.querySelectorAll("button")) {
        b.disabled = true;
        b.dataset.picked=String(Number(b.dataset.answer)===task.correct);
      }
      report("correct",task.feedback || w("right"));
    };
    for (const [index,label] of task.choices.entries()) {
      const choose=control(label,()=>{
        if (solved) return;
        // The original quiz handles its own validated attempt and earned progress.
        accepted(task.sourceIndex,index);
        if (index===task.correct) show();
        else {choose.disabled=true;report("retry",w("retry"));}
      },"reading-lab-choice");
      choose.dataset.answer=String(index); choose.disabled=saved?.wrong?.includes(index) ?? false;
      rack.append(choose);
    }
    section.append(rack);
    if (saved?.answer === task.correct) show();
  } else if (task.kind === "plot") {
    const target=plotTarget(task.sourceIndex);
    const marker=el("span",{hidden:""});
    const slot=el("div",{class:"reading-lab-plot"});section.append(slot);
    target.before(marker);
    enter=()=>slot.append(target);
    restore=()=>marker.after(target);
    slot.addEventListener("reading-plot-change",event=>{
      if(event.detail?.kind===task.change && (!task.parameter || task.parameter===event.detail.parameter))
        report("observed",w("updated"));
    });
  } else if (task.kind === "markup") {
    const input=field(w("edit"));input.value=task.text;
    const code=el("code",{dir:"ltr"});
    const sample=el("div",{class:"reading-lab-preview"});
    const output=el(task.tag === "button" ? "span" : task.tag === "li" ? "div" : task.tag,{});
    output.classList.add("reading-lab-tag-"+task.tag);
    sample.append(output);section.append(el("pre",{},code),sample);
    const paint=()=>{code.textContent="<"+task.tag+">"+input.value+"</"+task.tag+">";output.textContent=input.value;};
    input.addEventListener("input",()=>{paint();report("observed",w("updated"));});paint();
  } else if (task.kind === "output") {
    section.append(el("pre",{dir:"ltr"},el("code",{},task.line)));
    const input=field(w("predict"));
    const check=()=>report(input.value===task.expected?"correct":"retry",input.value===task.expected ?
      w("expected")+" · "+task.expected : w("retry"));
    section.append(control(w("check"),check,"button violet"));input.addEventListener("keydown",ev=>{if(ev.key==="Enter")check();});
  } else {
    const forecast=field(w("predict"),true);
    const action=control(w("try"),()=>{
      forecast.readOnly=true;action.remove();section.insertBefore(el("p",{},task.follow),status);
      const note=field(w("observe"),true);section.insertBefore(note.parentElement,status);
      const compare=control(w("compare"),()=>report("recorded",w("self")),"button violet");
      compare.disabled=true;note.addEventListener("input",()=>{compare.disabled=!note.value.trim();status.textContent="";});
      section.insertBefore(compare,status);note.focus();
    },"button violet");
    action.disabled=true;forecast.addEventListener("input",()=>{action.disabled=!forecast.value.trim();});
    section.append(action);
  }
  const forward=control(w("read"),leave,"reading-lab-continue");section.append(status,forward);
  host.append(section);
  return {section,heading,enter,restore,again:w("again")};
}
