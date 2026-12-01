import { replacementFor } from "./catalog/index.mjs";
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
  let de=false;
  async function display(){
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
    if(!root.isConnected)return;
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
    const counted=blocks.filter(b=>b.question).length;
    let correct=0;
    const completed=profile.snapshot().completed.includes(entry.id);
    const msg=el("p",{class:"subtle",role:"status"});
    const finish=button(completed?L("done"):L("complete"),()=>{
      if(correct!==counted||profile.snapshot().completed.includes(entry.id))return;
      profile.complete(entry.id);finish.textContent=L("done");finish.disabled=true;msg.textContent=L("done");
    },"button violet");
    function refresh(){
      finish.disabled=completed||correct<counted;
      msg.textContent=!completed&&correct<counted?L("lock"):"";
    }
    refresh();
    const h=el("h1",{tabindex:"-1"},de?entry.title.de:local(entry.title));
    root.replaceChildren(link("← "+t("library"),"#atlas/library","back"),el("p",{class:"eyeline dark"},local(entry.trackTitle)+" · "+flavour),h);
    if(!replacement&&lang!=="de"){
      const bar=el("div",{class:"edition-switch"});
      if(!ar&&!de&&!(lang==="ar"&&!original&&Array.from(completeArabicLessons).includes(entry.id)))bar.append(el("span",{},L("partial")));
      bar.append(button(de?L("edition"):L("origin"),()=>{de=!de;display();},"tab"));root.append(bar);
    }
    for(const block of blocks){
      if(block.text)root.append(parts(block.text,"p"));
      else if(block.sample)root.append(el("div",{class:"sample"},el("small",{},L("code")),el("pre",{dir:"ltr"},el("code",{},block.sample))));
      else if(block.check){const list=el("div",{class:"checklist"});for(const field of block.check)list.append(el("label",{},el("input",{type:"checkbox"}),parts(field)));root.append(list);}
      else if(block.question){
        const group=el("div",{class:"reader-quiz"}), feedback=el("div",{"aria-live":"polite"}), buttons=[];
        group.append(parts(block.question,"h2"));
        block.choices.forEach((a,i)=>{
          const b=button(parts(a),()=>{
            if(i!==block.correct){b.disabled=true;feedback.replaceChildren(t("wrong"));return;}
            for(const other of buttons)other.disabled=true;
            b.classList.add("right");correct++;refresh();feedback.replaceChildren(el("strong",{},t("right")),parts(block.explanation||[],"p"));
          },"choice");
          buttons.push(b);group.append(b);
        });
        group.append(feedback);root.append(group);
      }
    }
    root.append(finish,msg);
    if(focus)h.focus({preventScroll:true});
  }
  display();
}

