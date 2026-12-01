import { replacementFor } from "./catalog/index.mjs";
import { mountPlot } from "./plot-desk.mjs";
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
  lock:["Beantworte zuerst die eingeblendeten Fragen.","Answer the questions above first.","أجب عن الأسئلة المعروضة أولًا.","Сначала ответь на вопросы выше."],
  pending:["Lektion wird geladen …","Loading lesson …","جارٍ تحميل الدرس …","Загружаем урок …"],
  fail:["Die Lektion konnte nicht geladen werden.","The lesson could not be loaded.","تعذّر تحميل الدرس.","Не удалось загрузить урок."],
  retry:["Erneut versuchen","Try again","إعادة المحاولة","Повторить"],
  code:["Codebeispiel","Code example","مثال برمجي","Пример кода"],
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
export function readLesson(container,entry,variant,{el,button,link,t,local,lang,profile,focus}){
  const L=key=>rows[key][["de","en","ar","ru"].indexOf(lang)];
  const replacement=replacementFor(entry.id);
  const original=variant==="portal"&&entry.variant;
  const root=el("article",{class:"reader"});container.append(root);
  let de=false, generation=0;
  async function display(){
    const current=++generation;
    root.replaceChildren(el("p",{role:"status"},L("pending")));
    let blocks,words=[],flavour;
    const ar=!de&&lang==="ar"&&!original&&arabicEditions[entry.id];
    try{
      if(replacement){
        const r=replacement;
        blocks=[{text:[{literal:local(r.intro)}]},...r.questions.map(q=>({question:[{literal:local(q.prompt)}],choices:q.choices.map(c=>[{literal:local(c)}]),correct:q.correct,explanation:[{literal:local(q.explanation)}]}))];
        flavour=L("adapted");
      }else if(ar){
        blocks=[{text:[{literal:ar.intro}]},...ar.sections.map(x=>x.text?{text:[{literal:x.text}]}:{question:[{literal:x.question}],choices:x.choices.map(c=>[{literal:c}]),correct:x.correct,explanation:[{literal:x.explanation}]})];
        if(entry.track==="matheanfassen"){
          const plots=(await load(entry.track)).entries[entry.id].filter(b=>b.plot);
          blocks.push(...plots);
        }
        flavour=L("arEdition");
      }else{
        const data=await load(entry.track);
        blocks=data.entries[entry.id+(original?"/portal":"")];
        if(!blocks?.length) throw Error("ENTRY");
        words=data.words;flavour=original?t("original"):L("theory");
      }
    }catch{
      if(root.isConnected)root.replaceChildren(el("p",{role:"alert"},L("fail")),button(L("retry"),display));
      return;
    }
    if(!root.isConnected||current!==generation)return;
    const parts=(values,wrap="span")=>{
      const node=el(wrap,{});
      values.forEach((v,i)=>{
        if(v==="\n"){node.append(el("br",{}));return;}
        if(i>0&&values[i-1]!=="\n")node.append(" ");
        if(typeof v==="object"){node.append(v.code!==undefined?el("code",{dir:"ltr"},v.code):v.literal);return;}
        const term=words[v];if(!term)return;
        const locale=de?"de":lang;
        const value={de:term[0],en:term[1],ru:term[2],ar:arabicTextByLesson[entry.id]?.[term[0]]??arabicText[term[0]]}[locale];
        node.append(el("span",value?{}:{lang:"de",dir:"auto"},value||term[0]));
      });
      return node;
    };
    const skill=entry.id==="matheanfassen-1-2"?"parabola-v1":null;
    const passed=new Set();
    const required=blocks.flatMap((b,i)=>b.question||b.plot?.challenge||b.plot?.transfer?[i]:[]);
    let activeContext=()=>({task:local(entry.title),attempt:""});
    let hasContext=false;
    const lessonKey="read/"+entry.id;
    function done(){
      const state=profile.snapshot();
      return skill?state.skills.includes(skill):Boolean(state.credentials[lessonKey]);
    }
    const msg=el("p",{class:"subtle",role:"status"});
    let issuing=false;
    const finish=button(L("complete"),async()=>{
      if(issuing||!required.every(i=>passed.has(i)))return;
      issuing=true;finish.disabled=true;
      try{
        if(skill)await profile.earnSkillOnce(skill);
        if(!root.isConnected)return;
        profile.complete(entry.id);issuing=false;refresh();msg.textContent=L("done");
      }catch{
        issuing=false;refresh();msg.textContent=word(["Abschluss erneut versuchen.","Try completing the lesson again.","حاول إنهاء الدرس مرة أخرى.","Попробуйте завершить урок ещё раз."],lang);
      }
    },"button violet");
    function refresh(){
      const ready=required.every(i=>passed.has(i)), earned=done();
      finish.disabled=issuing||earned||!ready;finish.textContent=earned?L("done"):L("complete");
      msg.textContent=earned||ready?"":blocks.some(b=>b.plot)?
        word(["Schließe die Aufgaben an der Werkbank ab.","Complete the workbench tasks.","أكمل مهام طاولة العمل.","Выполните задания в мастерской."],lang):L("lock");
    }
    refresh();
    const h=el("h1",{tabindex:"-1"},de?entry.title.de:local(entry.title));
    root.replaceChildren(link("← "+t("library"),"#atlas/library","back"),el("p",{class:"eyeline dark"},local(entry.trackTitle)+" · "+flavour),h);
    if(!replacement&&lang!=="de"){
      const bar=el("div",{class:"edition-switch"});
      if(!ar&&!de&&!(lang==="ar"&&!original&&Array.from(completeArabicLessons).includes(entry.id)))bar.append(el("span",{},L("partial")));
      bar.append(button(de?L("edition"):L("origin"),()=>{de=!de;display();},"tab"));root.append(bar);
    }
    const savedChecks=new Set(profile.snapshot().checklist[lessonKey]?.checks||[]);
    const editionId=original?"portal":ar?"arabic":"standard";
    function actionContext(node,getter){
      if(!hasContext){activeContext=getter;hasContext=true;}
      node.addEventListener("focusin",()=>{activeContext=getter;});
      node.addEventListener("pointerdown",()=>{activeContext=getter;});
    }
    for(const [blockIndex,block] of blocks.entries()){
      if(block.text)root.append(parts(block.text,"p"));
      else if(block.plot){
        const slot=el("section",{class:"plot-slot"});
        root.append(slot);
        const key="plot/"+entry.id+"-"+block.plot.id+"-v1";
        const get=mountPlot(slot,block.plot,{lang,read:()=>profile.getAttempt(key),write:value=>profile.saveAttempt(key,value),
          onStatus:ok=>{if(ok)passed.add(blockIndex);else passed.delete(blockIndex);refresh();}});
        actionContext(slot,get);
      }
      else if(block.sample)root.append(el("div",{class:"sample"},el("small",{},L("code")),el("pre",{dir:"ltr"},el("code",{},block.sample))));
      else if(block.check){
        const list=el("div",{class:"checklist"});
        block.check.forEach((field,index)=>{
          const itemId=editionId+"-"+blockIndex+"-"+index;
          const check=el("input",{type:"checkbox"});
          check.checked=savedChecks.has(itemId);
          check.addEventListener("change",()=>profile.setItemChecked(lessonKey,itemId,check.checked));
          list.append(el("label",{},check,parts(field)));
        });
        root.append(list);
      }
      else if(block.question){
        const group=el("div",{class:"reader-quiz"}), feedback=el("div",{"aria-live":"polite"}), buttons=[];
        const key="quiz/"+entry.id+"-"+blockIndex+(editionId==="standard"?"":"-"+editionId)+"-v1";
        const attempt=profile.getAttempt(key)||{wrong:[],answer:null};
        const answered=()=>attempt.answer===block.correct;
        const getter=()=>({task:parts(block.question).textContent,attempt:[...attempt.wrong,...(answered()?[attempt.answer]:[])]
          .filter(i=>block.choices[i]).map(i=>parts(block.choices[i]).textContent).join(" · ")});
        actionContext(group,getter);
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
        group.append(feedback);root.append(group);paint();
      }
    }
    root.append(finish,msg);
    if(!hasContext)activeContext=()=>({task:root.querySelector("p:not(.eyeline):not([role])")?.textContent||local(entry.title),attempt:""});
    mountCopy(root,{lang,goal:local(entry.title),getContext:()=>activeContext()});
    if(focus)h.focus({preventScroll:true});
  }
  display();
}

