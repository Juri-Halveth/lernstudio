import { discoveries, topics } from "./catalog/discoveries.mjs";
import { initialState, drawing, instruments } from "./discovery-models.mjs";

const T=(de,en,ar,ru)=>({de,en,ar,ru});
export const atlasName=T("Wissensatlas","Discovery atlas","أطلس المعرفة","Атлас знаний");
export const archiveName=T("Frühere Lernstationen","Earlier stations","محطات سابقة","Прежние станции");
const names={
  choose:T("Fach wechseln","Change subject","غيّر المجال","Сменить область"),
  why:T("Was steckt dahinter?","Why does this happen?","ما التفسير؟","Почему так?"),
  depth:T("Genauer hinschauen","Take a closer look","تعمّق أكثر","Разобраться глубже"),
  reset:T("Zurücksetzen","Reset","إعادة الضبط","Сбросить"),
  run:T("Abspielen","Play","تشغيل","Пуск"),stop:T("Pause","Pause","إيقاف مؤقت","Пауза"),
  compare:T("Stand merken","Keep this reading","احفظ القراءة مؤقتًا","Запомнить показания"),
  previous:T("Zum Vergleich","For comparison","للمقارنة","Для сравнения"),
  follow:T("Wohin führt die Frage?","Where does this question lead?","إلى أين يقودنا السؤال؟","Куда ведёт вопрос?"),
  reading:T("Weiterlesen","Read further","اقرأ المزيد","Читать дальше"),
  all:T("Alle Wissenswelten","All subjects","جميع المجالات","Все области"),
  origin:T("Quelle","Source","المصدر","Источник"),
  own:T("Welche Frage möchtest du als Nächstes untersuchen?","What would you like to investigate next?","ما السؤال الذي تودّ بحثه بعد ذلك؟","Что ещё ты хочешь проверить?"),
  ephemeral:T("Deine Notiz bleibt nur in dieser Ansicht.","Your note stays only in this view.","تبقى ملاحظتك في هذه الصفحة فقط.","Заметка сохраняется только в этом окне до перехода."),
  intro:T("Hier findest du frühere Zugänge zu denselben Inhalten. Deine Notizen und Abschlüsse gehören weiterhin zu ihrer ursprünglichen Station.",
    "These earlier links lead to shared material. Notes and records stay with the original stations.",
    "تؤدي هذه الروابط السابقة إلى محتوى مشترك. تظل ملاحظاتك وإنجازاتك مرتبطة بالمحطة الأصلية.",
    "Старые ссылки ведут к общим материалам. Записи и достижения остаются привязаны к прежним станциям."),
  main:T("Heutiger Einstieg","Current entry","المدخل الحالي","Основной вход")
};
const turnMilestones={
  0:T("Ganz rechts. Die Höhe ist null.","Far right. The height is zero.","أقصى اليمين. الارتفاع صفر.","Крайняя правая точка. Высота равна нулю."),
  90:T("Nach einer Vierteldrehung ist die Höhe am größten.","At a quarter turn the height is greatest.","بعد ربع دورة يبلغ الارتفاع أقصاه.","После четверти оборота высота максимальна."),
  180:T("Wieder auf Höhe null, jetzt auf der anderen Seite.","Back at zero height, on the opposite side.","عاد الارتفاع إلى الصفر، لكن على الجانب الآخر.","Высота опять нулевая, теперь с другой стороны."),
  270:T("Drei Viertel einer Runde. Die Höhe ist am kleinsten.","Three quarters of a turn. The height is lowest.","ثلاثة أرباع دورة. الارتفاع في أدنى قيمة.","Три четверти оборота. Высота минимальна."),
  360:T("Eine volle Runde. Der Punkt ist wieder am Start, die Kurve zeigt den ganzen Weg.",
    "One complete turn. The point is back at the start and the curve shows its whole journey.",
    "دورة كاملة. عادت النقطة إلى البداية ويعرض المنحنى مسارها كاملًا.",
    "Полный оборот. Точка вернулась к началу, а кривая сохранила весь путь.")
};
const href=id=>"#wissen/"+id;
export function showArchive(host,{el,link,lang,groups}){
  const blocks=groups.map(([first,...others])=>el("section",{class:"archive-group"},
    el("h2",{},first.title[lang]),
    link(names.main[lang]+" · "+first.id,first.url),
    el("ul",{},others.map(row=>el("li",{},link(row.id,"#atlas/station/"+encodeURIComponent("read/"+row.id)),
      " · ",link(names.reading[lang],row.url+"/frei"))))));
  host.append(el("section",{class:"idea-archive"},link("← "+atlasName[lang],"#wissen"),
    el("h1",{},archiveName[lang]),el("p",{},names.intro[lang]),blocks));
}

export function mountDiscovery(host,{el,button,link,lang,library,id}){
  const doc=host.ownerDocument, view=doc.defaultView;
  const topic=topics.get(id??"kreis");
  const w=k=>names[k][lang];
  if(!topic){
    host.append(link(atlasName[lang],"#wissen","button violet"));
    return;
  }
  doc.title=topic.title[lang]+" · "+atlasName[lang];
  const model=instruments[topic.id],state=initialState(topic.id);
  const subject=el("select",{"aria-label":w("choose")},discoveries.map(t=>el("option",{value:t.id},t.world[lang])));
  subject.value=topic.id;
  subject.addEventListener("change",()=>{view.location.hash=href(subject.value);});
  const figure=el("div",{class:"idea-figure",dir:"ltr"});
  const readings=el("div",{class:"idea-readings"});
  const milestone=el("p",{class:"idea-turn"});
  const comparison=el("div",{class:"idea-compare",role:"status"});
  const controls=el("div",{class:"idea-controls"});
  const buttons=el("div",{class:"idea-actions"});
  let frame=null,destroyed=false;
  const play=button(w("run"),toggle,"idea-run");
  function stop(){
    if(frame!==null)view.cancelAnimationFrame(frame);
    frame=null;play.textContent=w("run");
  }
  const fields=[];
  for(const control of model.controls){
    const {key,title,min,max,step}=control;
    if(control.toggle){
      const b=button(title[lang],()=>{state[key]=!state[key];render();},"idea-switch");
      controls.append(b);
      fields.push(()=>b.setAttribute("aria-pressed",String(state[key])));
    }else{
      const input=el("input",{type:"range",min,max,step,dir:"ltr","aria-label":title[lang]});
      const value=el("bdi",{dir:"ltr"});
      input.addEventListener("input",()=>{stop();state[key]=Number(input.value);render();});
      fields.push(()=>{input.value=String(state[key]);value.textContent=state[key]+(key==="angle"?"°":"");});
      controls.append(el("label",{class:"idea-range"},el("span",{},title[lang],value),input));
    }
  }
  function toggle(){
    if(frame!==null){stop();return;}
    const c=model.controls.find(item=>item.key===model.play);
    if(state[c.key]>=c.max)state[c.key]=c.min;
    const start=state[c.key];
    let begin;
    function tick(now){
      if(destroyed)return;
      begin??=now;
      const v=Math.min(c.max,start+c.step*Math.floor((now-begin)*(c.max-c.min)/9000/c.step));
      if(state[c.key]!==v){state[c.key]=v;render();}
      if(v<c.max)frame=view.requestAnimationFrame(tick);
      else stop();
    }
    play.textContent=w("stop");
    frame=view.requestAnimationFrame(tick);
  }
  function render(){
    for(const sync of fields)sync();
    const d=drawing(doc,topic.title[lang]);
    const values=model.draw(d,state,lang);
    figure.replaceChildren(d.svg);
    milestone.textContent=topic.id==="kreis"?turnMilestones[state.angle]?.[lang]??"":"";
    readings.replaceChildren(...values.map(([label,value])=>
      el("span",{},label?el("small",{dir:"auto"},label):null,el("strong",{dir:"auto"},String(value)))));
  }
  if(model.play)buttons.append(play);
  buttons.append(button(w("compare"),()=>{
    stop();
    const snapshot=[...readings.children].map(node=>Array.from(node.children,child=>child.textContent).join(" ")).join("   ·   ");
    const params=model.controls.map(c=>c.title[lang]+" "+(c.toggle?(state[c.key]?"✓":"–"):state[c.key])).join("   ·   ");
    comparison.replaceChildren(el("strong",{},w("previous")),el("span",{dir:"auto"},params),el("span",{dir:"auto"},snapshot));
  },"idea-save"),button(w("reset"),()=>{
    stop();Object.assign(state,initialState(topic.id));comparison.replaceChildren();render();
  },"idea-reset"));
  const bench=el("div",{class:"idea-bench"},figure,readings,controls,buttons,milestone,comparison);
  const note=el("textarea",{rows:2,maxlength:400,autocomplete:"off",dir:"auto","aria-label":w("own")});
  const reference=link(topic.source[0]+" ↗",topic.source[1]);
  reference.setAttribute("rel","noreferrer");
  const entry=library.find(l=>l.id===topic.read);
  const insight=el("aside",{class:"idea-guide"},el("h2",{},w("why")),el("p",{},topic.idea[lang]),
    el("details",{class:"idea-depth"},el("summary",{},w("depth")),
      el("p",{class:"idea-formula",dir:"ltr"},topic.formula),el("p",{},topic.depth[lang])),
    el("p",{class:"idea-source"},w("origin")+" · ",reference),
    el("label",{class:"idea-note"},w("own"),note,el("small",{},w("ephemeral"))));
  const continuation=topic.next.map(k=>topics.get(k));
  const card=t=>el("a",{href:href(t.id),class:"idea-link"},el("small",{},t.world[lang]),
    el("span",{},t.title[lang]),el("b",{"aria-hidden":"true"},lang==="ar"?"←":"→"));
  const deck=el("section",{class:"idea-atlas","data-discovery":topic.id},
    el("div",{class:"idea-nav"},el("span",{},atlasName[lang]),subject),
    el("h1",{},topic.title[lang]),el("p",{class:"idea-question"},topic.tryIt[lang]),
    el("div",{class:"idea-layout"},bench,insight),
    el("h2",{},w("follow")),
    el("div",{class:"idea-links"},continuation.map(card),
      el("a",{class:"idea-link idea-reading",href:entry.url+"/frei"},el("small",{},w("reading")),el("span",{},entry.title[lang]))),
    el("details",{class:"idea-index"},el("summary",{},w("all")),
      el("div",{class:"idea-links"},discoveries.filter(t=>t!==topic).map(card))),
    link(archiveName[lang],"#archiv","idea-old"));
  host.append(deck);
  render();
  return ()=>{destroyed=true;stop();};
}
