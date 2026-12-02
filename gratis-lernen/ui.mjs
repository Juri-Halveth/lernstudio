import { lessons as catalogLessons, library, sources } from "./catalog/index.mjs";
import { practical } from "./practical.mjs";
import { arrival } from "./arrival.mjs";
import { readLesson } from "./reader.mjs";
import { renderRoom, terminalTaskIds, signalCircuitTaskId } from "./room.mjs";
import { mountClassroom } from "./classroom.mjs";
import { mountHeft } from "./heft.mjs";
import { mountOffline } from "./offline.mjs";
import { mountProfileCard } from "./profile-card.mjs";
import { avatars, drawPortrait, maxBackupBytes } from "./profile-data.mjs";
import { createProfile } from "./profile.mjs";
import { createWalletProviders } from "./wallet-directory.mjs";
import { languages, label } from "./copy.mjs";
import { paintOrrery } from "./orrery.mjs";
import { subjects, labEntries, word, searchMatches, mountCopy } from "./campus-tools.mjs";
import { questionDesk } from "./question-desk.mjs";
import { mountScienceDesk } from "./science-desk.mjs";
import { workbenchRecords } from "./workbench-records.mjs";

const main = document.querySelector("#content");
const chooser = document.querySelector("#lang");
const lessons = [...catalogLessons,arrival,...practical];
const profile = createProfile({workbench:workbenchRecords,lessonRequirements:[
  ...lessons.map(lesson=>({id:"game/"+lesson.id,required:lesson.questions.map(q=>q.id)})),
  ...library.map(entry=>({id:"read/"+entry.id,required:[entry.id]}))
]});
const localWorkshops = [
  {id:"parents",language:"ru",title:{de:"Computer im Alltag · Elternkurs",en:"Everyday computing for parents",ar:"استخدام الحاسوب في الحياة اليومية للوالدين",ru:"Компьютер — без паники"},url:new URL("../eltern/",import.meta.url).href},
  {id:"recipes",language:"de",title:{de:"75 Bash- und Git-Beispiele ausprobieren",en:"Explore 75 Bash and Git examples",ar:"جرّب ٧٥ مثالًا على Bash وGit",ru:"75 примеров Bash и Git"},url:new URL("../big-bang/",import.meta.url).href},
  {id:"wallet-lab",language:"de",title:{de:"ATH · Buchungen und Signaturen prüfen",en:"ATH · Check transfers and signatures",ar:"ATH · تحقّق من الحوالات والتوقيعات",ru:"ATH · Проверка переводов и подписей"},url:new URL("../ath/",import.meta.url).href},
];
const workshops = [...localWorkshops, ...sources];
const questionCount = lessons.reduce((count, lesson) => count + lesson.questions.length, 0);
const libraryIds = library.map(item => item.id);
const roomTaskIds=new Set([...terminalTaskIds,signalCircuitTaskId]);
const validIds = new Set([...roomTaskIds, ...libraryIds, ...lessons.flatMap(item => item.questions.map(q => q.id))]);
const setIds = new Set(libraryIds);
const markers = ["◫","%","△","↔","⟳","⌖","[ ]","◷","∩","⋈","01","⋮"];
const markerFor = lesson => markers[Math.max(0, lessons.indexOf(lesson)) % markers.length];
let round = null;
let view = "";
let trackFilter = "";
let selectedTab = "game";
let search = "";
let limit = 4;
let toast = "";
let busy = false;
let disposeView;
let classroom;
let classroomKey;
let sessionKey, roomController, disposeDesk, lastDeskKey;
let profileEpoch = 0;
let walletDirectory, walletChoicesUpdate, walletChooserOpen = false;
const languageParam = new URL(location.href).searchParams.get("lang");
let savedLang;
try { savedLang = localStorage.getItem("halveth-gratis-lernen-language"); } catch {}
let lang = [languageParam, savedLang, navigator.language?.split("-")[0], "de"].find(v => languages.includes(v));
const t = key => label(key,lang);
const profileWords={
  entry:["DEIN EINSTIEG","YOUR ARRIVAL","بدايتك","ТВОЙ СТАРТ"],
  gate:["Lernuniversum betreten.","Enter the learning universe.","ادخل عالم التعلّم.","Войти в мир обучения."],
  steps:["Wallet wählen. Dann Figur und Namen festlegen – und los.","Choose a wallet. Then pick a character and name – and go.","اختر محفظة، ثم شخصية واسمًا، وانطلق.","Выбери кошелёк, затем персонажа и имя — и вперёд."],
  connect:["Wallet verbinden","Connect wallet","ربط المحفظة","Подключить кошелёк"],
  choose:["Hier verfügbare EVM-Wallet wählen","Choose an EVM wallet available here","اختر محفظة EVM متاحة هنا","Выбери доступный здесь EVM-кошелёк"],
  finding:["Wallets werden gesucht …","Looking for wallets …","جارٍ البحث عن المحافظ …","Поиск кошельков …"],
  requesting:["Wallet-Anfrage läuft. Prüfe das Fenster deiner Wallet-Erweiterung und entsperre sie dort bei Bedarf …","Wallet request is pending. Check your wallet extension window and unlock it there if needed …","طلب المحفظة قيد الانتظار. تحقّق من نافذة إضافة المحفظة وافتح قفلها هناك عند الحاجة …","Запрос кошелька ожидает ответа. Проверь окно расширения и при необходимости разблокируй кошелёк …"],
  retry:["Erneut suchen","Search again","إعادة البحث","Искать снова"],
  missing:["Keine kompatible EVM-Wallet gefunden. Du kannst direkt ohne Wallet lernen.","No compatible EVM wallet found. You can learn without one.","لم نعثر على محفظة EVM متوافقة. يمكنك التعلّم من دونها.","Совместимый EVM-кошелёк не найден. Учиться можно и без него."],
  conflict:["Browser-Wallets meldeten dieselbe Kennung. Diese mehrdeutige Auswahl bleibt gesperrt. Prüfe deine Erweiterungen oder lerne ohne Wallet.","Browser wallets reported the same identifier. This ambiguous choice is blocked. Check your extensions or learn without a wallet.","أبلغت محافظ المتصفح عن المعرّف نفسه. هذا الاختيار الملتبس محظور. تحقّق من الإضافات أو تعلّم دون محفظة.","Кошельки сообщили один идентификатор. Неоднозначный выбор заблокирован. Проверь расширения или учись без кошелька."],
  unavailable:["Diese Wallet ist nicht mehr verfügbar. Wähle sie erneut.","This wallet is no longer available. Choose again.","هذه المحفظة لم تعد متاحة. اخترها من جديد.","Этот кошелёк больше не доступен. Выбери его снова."],
  guestPlay:["Ohne Wallet lernen","Learn without wallet","التعلّم دون محفظة","Учиться без кошелька"],
  local:["Die Signatur kostet nichts. Dein Lernstand bleibt in diesem Browser.","The signature has no fee. Progress stays in this browser.","التوقيع بلا رسوم. يبقى تقدّمك في هذا المتصفح.","Подпись бесплатна. Прогресс хранится в этом браузере."],
  signed:["WALLET VERBUNDEN","WALLET CONNECTED","المحفظة متصلة","КОШЕЛЁК ПОДКЛЮЧЁН"],
  new:["Wer fliegt mit dir?","Who flies with you?","من يرافقك في الرحلة؟","Кто отправится с тобой?"],
  newIntro:["Figur wählen, Namen geben – und rein in den Lernraum.","Choose a character, give it a name, and enter the learning room.","اختر شخصية واسمًا، ثم ادخل غرفة التعلّم.","Выбери персонажа и имя, затем входи в учебную комнату."],
  returning:["Willkommen zurück.","Welcome back.","مرحبًا بعودتك.","С возвращением."],
  enter:["Lernraum betreten","Enter learning room","ادخل غرفة التعلّم","Войти в учебную комнату"],
  edit:["Figur ändern","Change character","تغيير الشخصية","Изменить персонажа"],
  change:["Wallet wechseln","Switch wallet","تغيير المحفظة","Сменить кошелёк"],
  data:["Heft & Daten","Notebook & data","الدفتر والبيانات","Тетрадь и данные"],
  guestEdit:["Lokale Figur gestalten","Edit local character","تعديل الشخصية المحلية","Изменить локального персонажа"]
};
const pt=key=>profileWords[key]?.[languages.indexOf(lang)] ?? profileWords[key]?.[0] ?? key;
const local = field => typeof field === "string" ? field : (field?.[lang] || field?.de || "");
const number = n => new Intl.NumberFormat(lang).format(n);
function el(tag, attrs = {}, ...children) {
  const item = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === "class") item.className = v;
    else if (k === "click") item.addEventListener("click", v);
    else item.setAttribute(k, v);
  }
  for (const child of children.flat(Infinity)) if (child != null) item.append(child);
  return item;
}
const button = (text, fn, cls="button") => el("button",{type:"button",class:cls,click:fn},text);
const link = (text, href, cls) => el("a",{href,class:cls},text);
const arrow = () => el("span",{class:"arrow","aria-hidden":"true"},"↗");
function announce(msg) { document.querySelector("#announce").textContent=msg; }
function headingFocus() {
  const h=Array.from(main.querySelectorAll("h1")).find(node=>!node.closest("[hidden]"));
  if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
}
function go(path) {
  if(location.hash === "#"+path) render(true);
  else location.hash=path;
}
function route() {
  const h=location.hash.slice(1);
  return h.split("/").map(part => {try{return decodeURIComponent(part);}catch{return "";}}).slice(0,3);
}
function setChrome() {
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.title="Gratis Lernen · "+t("atlas")+" · HALVETH";
  chooser.value=lang; chooser.setAttribute("aria-label",t("language"));
  document.querySelector("#skip").textContent=t("skip");
  const nav=document.querySelector("#main-nav");
  nav.replaceChildren(...["home","atlas"].map(id=>link(t(id),"#"+id,view===id?"active":"")));
  const forumLabel = {de:"Forum",en:"Forum",ar:"المنتدى",ru:"Форум"}[lang];
  nav.append(link(forumLabel,"https://github.com/Juri-Halveth/lernstudio/discussions"));
  if (view==="home"||view==="atlas") nav.querySelector(".active")?.setAttribute("aria-current","page");
  const account=document.querySelector("#profile-link");
  account.textContent=t("profile");account.classList.toggle("active",view==="profile");
  const foot=document.querySelector("#foot-nav");
  foot.replaceChildren(link(t("notice"),"https://juri.halveth.de/impressum.html"),link(t("privacy"),"https://juri.halveth.de/datenschutz.html"));
}
function progressOf(lesson) {
  const done=new Set(profile.snapshot().completed);
  return lesson.questions.reduce((n,q)=>n+Number(done.has(q.id)),0);
}
function card(lesson) {
  const idx=lessons.indexOf(lesson);
  const completed=progressOf(lesson);
  const art=el("span",{class:"glyph tone-"+(idx%4),"aria-hidden":"true"},markerFor(lesson));
  return el("a",{class:"lesson-card",href:"#room/"+encodeURIComponent(lesson.id)},
    el("div",{class:"card-top"},art,el("span",{class:"level"},t(lesson.level))),
    el("h3",{},local(lesson.title)),el("p",{},local(lesson.intro)),
    el("div",{class:"card-bottom"},el("span",{},completed?number(completed)+" / "+number(lesson.questions.length)+" "+t("solved"):number(lesson.questions.length)+" "+t("questions")),arrow()));
}
function makeHero() {
  const art=el("canvas",{"aria-hidden":"true",class:"planet"});
  const section=el("section",{class:"hero"},
    el("div",{class:"hero-text"},el("p",{class:"eyeline"},el("i",{"aria-hidden":"true"}),t("tag")),
      el("h1",{},t("headline"),el("em",{},t("accent"))),el("p",{class:"lead"},t("intro")),
      el("div",{class:"cta-row"},link([t("start"),el("span",{"aria-hidden":"true"},"→")],"#room/"+encodeURIComponent(lessons[0].id),"button primary"),
        link(t("openAtlas"),"#atlas","text-link")),
      el("p",{class:"free"},t("free"))),art);
  paintOrrery(art);
  return section;
}
function fieldLinks(){
  return el("nav",{class:"world-paths","aria-label":word(["Fachräume","Subject rooms","قاعات المواد","Предметные залы"],lang)},
    Object.entries(subjects).map(([id,s])=>link([el("small",{},word(s.location,lang)),el("strong",{},word(s.title,lang)),arrow()],"#world/"+id,"world-entrance")));
}
function subjectPage(name){
  const s=subjects[name];
  if(!s){ main.append(link(t("openAtlas"),"#atlas","button"));return;}
  const entries=[...labEntries,...lessons,...library], roomRows=s.rooms.map(id=>entries.find(entry=>entry.id===id)).filter(Boolean);
  main.append(el("section",{class:"section"},link("‹ "+t("home"),"#home","back"),el("p",{class:"eyeline dark"},word(s.location,lang)),
    el("h1",{},word(s.title,lang)),el("div",{class:"world-stations"},roomRows.map(item=>link([local(item.title),arrow()],"#room/"+item.id,"result-title"))),
    (s.tracks||[]).map(id=>link(local(library.find(item=>item.track===id).trackTitle),"#atlas/library/"+id,"button simple"))));
}
function notebookEntry(entry,mode){
  const skillId=entry.skillId || (entry.id==="matheanfassen-1-2"?"parabola-v1":null);
  const prefix=mode==="game"?"play":mode;
  return {id:mode+"/"+(mode==="lab"?entry.tool:entry.id),title:local(entry.title),href:"#"+prefix+"/"+entry.id,skillId};
}
function openWorkbench(host,entry){
  host.append(el("h1",{},local(entry.title)));
  const key="lab/"+entry.tool+"-v1", read=()=>profile.getAttempt(key),write=value=>profile.saveAttempt(key,value);
  let context={task:local(entry.title),attempt:""};
  const box=el("div",{class:"lab-bench"});host.append(box);
  const receiptStatus=el("p",{role:"status"});let issuing=false;
  let getContext=()=>context;
  if(entry.tool==="questions")getContext=questionDesk(box,{lang,el,read,write});
  else {
    disposeDesk=mountScienceDesk(box,{id:entry.tool,lang,read,write,onStatus:async status=>{
      context=status;
      if(status.passed && !issuing && !profile.snapshot().skills.includes(entry.skillId)){
        issuing=true;
        try{await profile.earnSkillOnce(entry.skillId);receiptStatus.replaceChildren();}
        catch{receiptStatus.replaceChildren(button(word(["Nachweis erneut speichern","Save achievement again","أعد حفظ الشهادة","Сохранить свидетельство ещё раз"],lang),()=>render(true),"tab"));}
        finally{issuing=false;}
      }
    }});
  }
  host.append(receiptStatus);
  mountCopy(host,{lang,goal:local(entry.title),getContext});
}
function home() {
  const stats=[[lessons.length,"modules"],[questionCount,"questions"],[library.length,"books"],[languages.length,"langs"]];
  main.append(makeHero(),fieldLinks(),
    el("dl",{class:"stats"},stats.map(([n,key])=>el("div",{},el("dt",{},t(key)),el("dd",{},number(n))))),
    el("section",{class:"section"},el("div",{class:"section-top"},el("h2",{},t("paths")),link([t("all"),arrow()],"#atlas","section-link")),
      el("div",{class:"cards"},lessons.slice(0,3).map(card))));
  disposeView=mountOffline(main,lang);
}
function startRound(lesson) {
  const remaining=new Set(profile.remainingRequirements("game/"+lesson.id));
  const pending=lesson.questions.filter(q=>remaining.has(q.id));
  const candidates=pending.length?pending:lesson.questions;
  const previous=round?.lesson===lesson&&round.finished?round.questions:undefined;
  const offset=!pending.length&&previous?(candidates.indexOf(previous.at(-1))+1)%candidates.length:0;
  const picked=Array.from({length:Math.min(5,candidates.length)},(_,i)=>candidates[(i+offset)%candidates.length]);
  round={lesson,questions:picked,at:0,correct:false,wrong:new Set(),finished:false};
}
function game(container,lesson) {
  if(round?.lesson!==lesson) startRound(lesson);
  if(round.finished) {
    container.append(el("section",{class:"stage done-scene"},el("span",{class:"medal","aria-hidden":"true"},"✳"),
      el("p",{class:"eyeline dark"},local(lesson.title)),el("h1",{},t("won")),
      el("p",{},number(progressOf(lesson))+" / "+number(lesson.questions.length)+" "+t("solved")),
      el("div",{class:"cta-row"},button(t("again"),()=>{startRound(lesson);render(true);},"button violet"),link(t("exit"),"#atlas","button simple"))));
    return;
  }
  const q=round.questions[round.at];
  const feedback=el("div",{class:"feedback","aria-live":"polite"});
  const choices=el("div",{class:"choices",role:"group","aria-label":t("opts")});
  function displayAnswers(announceResult=false) {
    choices.replaceChildren(...q.choices.map((choice,i)=>{
      const right=round.correct&&i===q.correct;
      const miss=round.wrong.has(i);
      const b=button([el("b",{"aria-hidden":"true"},String.fromCharCode(65+i)),el("span",{},local(choice)),el("span",{class:"choice-glyph","aria-hidden":"true"},right?"✓":miss?"×":"")],()=>{
        if(round.correct||round.wrong.has(i))return;
        if(i===q.correct){round.correct=true;profile.complete(q.id);}
        else round.wrong.add(i);
        displayAnswers(true);
      },"choice"+(right?" right":miss?" wrong":""));
      b.disabled=round.correct||miss;
      return b;
    }));
    feedback.replaceChildren();
    if(round.correct) {
      const advance=button(t(round.at+1===round.questions.length?"finish":"next")+" →",()=>{
        round.at++;
        round.finished=round.at>=round.questions.length;
        round.correct=false;round.wrong.clear();render(true);
      },"button violet");
      feedback.append(el("strong",{},t("right")),el("p",{},local(q.explanation)),advance);
      if(announceResult)advance.focus({preventScroll:true});
    } else if(round.wrong.size){
      feedback.append(el("strong",{},t("wrong")));
      if(announceResult) choices.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    }
  }
  const p=profile.snapshot();
  container.append(el("div",{class:"game-shell"},
    el("section",{class:"stage"},el("div",{class:"game-top"},el("span",{class:"eyeline dark"},local(lesson.title)),el("span",{},t("step")+" "+number(round.at+1)+" "+t("of")+" "+number(round.questions.length))),
      el("div",{class:"meter","aria-hidden":"true"},round.questions.map((_,i)=>el("i",{class:i<=round.at?"on":""}))),
      el("h1",{},local(q.prompt)),choices,feedback),p.persistent?null:el("p",{role:"status"},t("nosave"))));
  displayAnswers();
  mountCopy(container,{lang,goal:local(lesson.title),getContext:()=>({task:local(q.prompt),attempt:[...round.wrong,...(round.correct?[q.correct]:[])].map(i=>local(q.choices[i])).join(" · ")})});
  if(lesson.id==="botany")container.append(link(local(labEntries[0].title),"#room/botany-lab","button simple"));
}
function resolveResource(raw) {
  const url=new URL(raw,document.baseURI);
  if(!["https:","http:"].includes(url.protocol)) return null;
  return url.href;
}
function libraryRow(item) {
  const available=item.title?.[lang];
  const url="#read/"+encodeURIComponent(item.id);
  const details=[local(item.trackTitle)];
  if(!available) details.push(t("legacyDe"));
  const body=el("div",{},el("small",{},details.join(" · ")),link(local(item.title),url,"result-title"));
  if(item.variant?.url) body.append(link(t("original"),"#read/"+encodeURIComponent(item.id)+"/portal","variant"));
  return el("article",{class:"result-row"},body,link(arrow(),url,"go-icon"));
}
function atlas() {
  const input=el("input",{type:"search",value:search,placeholder:t("search"),"aria-label":t("search")});
  const result=el("div",{id:"atlas-results"});
  const tabs=el("div",{class:"tabs",role:"group","aria-label":t("atlas")});
  const next=lessons.find(item=>progressOf(item)<item.questions.length) ?? lessons[0];
  const explore=el("details",{class:"atlas-explore"});
  explore.open=Boolean(route()[1] || search.trim());
  function draw() {
    tabs.replaceChildren(...["game","library","workshop"].map(key=>{
      const b=button(t(key),()=>{trackFilter="";selectedTab=key;limit=4;history.replaceState(null,"","#atlas/"+key);draw();tabs.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});},"tab");
      b.setAttribute("aria-pressed",String(key===selectedTab));return b;
    }));
    const rows=selectedTab==="game"?[...lessons,...labEntries]:selectedTab==="library"?(trackFilter?library.filter(x=>x.track===trackFilter):library):workshops;
    const token=search.trim().normalize("NFKC").toLocaleLowerCase(lang);
    const matches=rows.filter(item=>searchMatches(item,token,lang));
    const show=matches.slice(0,limit);
    result.replaceChildren(el("p",{class:"result-count",role:"status"},number(matches.length)+" "+t("results")));
    if(trackFilter)result.prepend(button(local(library.find(x=>x.track===trackFilter)?.trackTitle)+" ×",()=>go("atlas/library"),"tab"));
    if(!matches.length){result.append(el("p",{},t("nothing")));return;}
    if(selectedTab==="game") result.append(el("div",{class:"cards"},show.map(item=>item.tool?link([local(item.title),arrow()],"#room/"+item.id,"lesson-card world-lab"):card(item))));
    else if(selectedTab==="library") result.append(el("div",{class:"list"},show.map(libraryRow)));
    else {
      result.append(el("p",{class:"subtle"},t("availability")),el("div",{class:"list"},show.map(item=>{
        const url=localWorkshops.includes(item) ? "#workshop/"+item.id : resolveResource(item.url);
        const first=el("div",{},el("small",{},t("langOrig")+" · "+item.language),link(local(item.title),url,"result-title"));
        return el("article",{class:"result-row"},first,link(arrow(),url,"go-icon"));
      })));
    }
    if(matches.length>limit)result.append(button(t("more"),()=>{const old=limit;limit+=6;draw();result.querySelectorAll(".result-title")[old]?.focus({preventScroll:true});},"button simple more"));
    for(const a of result.querySelectorAll(".go-icon")) a.setAttribute("aria-label",a.parentElement.querySelector(".result-title")?.textContent||t("atlas"));
  }
  input.addEventListener("input",()=>{search=input.value;limit=4;draw();});
  explore.append(el("summary",{},word(["Alle Lernwege entdecken","Explore all learning paths","استكشف جميع مسارات التعلّم","Все учебные пути"],lang)),
    el("div",{class:"atlas-explore-body"},fieldLinks(),el("label",{class:"search"},el("span",{"aria-hidden":"true"},"⌕"),input),tabs,result));
  main.append(el("section",{class:"section atlas"},el("p",{class:"eyeline dark"},t("tag")),el("h1",{},t("atlas")),
    el("p",{class:"atlas-next-label"},word(["Dein nächster Schritt","Your next step","خطوتك التالية","Твой следующий шаг"],lang)),
    el("div",{class:"atlas-next"},card(next)),explore));
  draw();
}
const profileGlyphs=["🪐","🦊","🦉","🐋","⭐","🍃","🌙","🤖"];
function profilePortrait(identity) {
  const picture=el("span",{class:"profile-portrait","aria-hidden":"true"});
  if(identity?.image){
    try{const canvas=el("canvas");drawPortrait(canvas,identity.image);picture.append(canvas);return picture;}catch{}
  }
  picture.textContent=profileGlyphs[avatars.indexOf(identity?.avatar)] ?? profileGlyphs[0];
  return picture;
}
function discoverWallets(refresh=false) {
  if(!walletDirectory){
    walletDirectory=createWalletProviders({target:window});
    walletDirectory.subscribe(()=>{
      if(view==="profile" && !busy)walletChoicesUpdate?.();
    });
  }else if(refresh)walletDirectory.refresh();
}
function openWalletList() {
  walletChooserOpen=true;
  discoverWallets(true);
  walletChoicesUpdate?.();
}
async function connectWallet(id) {
  if(busy)return;
  const selected=walletDirectory?.getProvider(id);
  if(!selected){toast=pt("unavailable");render(false);return;}
  busy=true;toast=pt("requesting");
  // Start the injected RPC in this click's task, before rebuilding the view.
  // Some extensions use transient user activation to open their own dialog.
  const connection=profile.connect(lang,selected);
  render(false);
  try{await connection;walletChooserOpen=false;toast="";}
  catch(e){toast=t(["NO_WALLET","REJECTED","ACCOUNT_CHANGED","SIGNATURE_UNSUPPORTED","WALLET_TIMEOUT","WALLET_REQUEST_PENDING","WALLET_UNAUTHORIZED","WALLET_DISCONNECTED","INVALID_SIGNATURE","EXPIRED","UNAVAILABLE"].includes(e.code)?e.code:"walletFail");}
  finally{busy=false;if(view==="profile"){render(false);if(toast)main.querySelector(".profile-wallet-trigger")?.focus({preventScroll:true});}}
}
function profileView() {
  const state=profile.snapshot();
  const needsCharacter=state.kind==="wallet" && !state.identity?.alias;
  const file=el("input",{type:"file",accept:".json,application/json",hidden:""});
  const status=el("p",{class:"profile-message",role:"status"},toast);
  const report=key=>{toast=t(key);status.textContent=toast;};
  file.addEventListener("change",async()=>{
    const chosen=file.files[0];const epoch=profileEpoch;
    if(!chosen)return;
    try{
      if(chosen.size>maxBackupBytes)throw Error();
      const text=await chosen.text();if(epoch!==profileEpoch){report("ACCOUNT_CHANGED");return;}
      profile.importProgress(text,{legacyIds:libraryIds,validIds});
      toast=t("restored");render(false);
    }catch{report("invalid");}
  });
  const back=button(t("backup"),()=>{
    const blob=new Blob([profile.exportProgress()],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:"gratis-lernen.json"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  },"button simple");
  const saved=profile.legacyCompleted({legacyIds:libraryIds}).filter(id=>!state.completed.includes(id));
  const allowedLegacy=saved.length?button(t("legacy")+" ("+number(saved.length)+")",()=>{
    profile.importProgress(JSON.stringify({schema:"gratis-lernen/progress/v1",completed:saved}),{validIds:setIds});toast=t("restored");render(false);
  },"button simple"):null;
  const panel=el("section",{class:"section profile-panel"});
  const copy=el("div",{class:"profile-stage-copy"});
  const art=el("div",{class:"profile-stage-art","aria-hidden":"true"},el("span",{},profileGlyphs[avatars.indexOf(state.identity?.avatar)] ?? profileGlyphs[0]));
  const stage=el("div",{class:"profile-stage"},copy,art);
  if(needsCharacter){panel.classList.add("is-creating");stage.classList.add("is-creating");}
  let editorDisclosure;
  if(state.kind==="guest"){
    copy.append(el("p",{class:"eyeline"},pt("entry")),el("h1",{},pt("gate")),el("p",{},pt("steps")));
    const walletTrigger=button(pt("connect"),()=>{
      if(walletChooserOpen){walletChooserOpen=false;walletChoicesUpdate?.();return;}
      openWalletList();
    },"profile-wallet-choice profile-wallet-trigger");
    walletTrigger.setAttribute("aria-controls","profile-wallet-options");
    walletTrigger.setAttribute("aria-expanded",String(walletChooserOpen));
    walletTrigger.disabled=busy;
    const walletPanel=el("div",{id:"profile-wallet-options",class:"profile-wallet-panel"});
    const walletList=el("div",{class:"profile-wallet-list is-chooser"});
    const walletHint=el("p",{class:"profile-wallet-hint",role:"status"});
    const choiceButtons=new Map();
    let retryButton;
    walletChoicesUpdate=()=>{
      if(!walletPanel.isConnected)return;
      walletTrigger.setAttribute("aria-expanded",String(walletChooserOpen));
      if(!walletChooserOpen){walletPanel.replaceChildren();return;}
      const choices=walletDirectory?.snapshot() ?? [];
      const liveIds=new Set(choices.map(choice=>choice.id));
      for(const [id,option] of choiceButtons)if(!liveIds.has(id)){option.remove();choiceButtons.delete(id);}
      for(const choice of choices){
        let option=choiceButtons.get(choice.id);
        if(!option){
          option=button(choice.name,()=>connectWallet(choice.id),"profile-wallet-choice profile-wallet-option");
          choiceButtons.set(choice.id,option);
          walletList.append(option);
        }
        if(option.textContent!==choice.name)option.textContent=choice.name;
        option.disabled=busy;
      }
      const searching=walletDirectory?.isSearching() ?? false;
      const conflict=walletDirectory?.hasConflict() ?? false;
      if(choices.length || searching)retryButton?.remove();
      else{
        retryButton??=button(pt("retry"),openWalletList,"button simple");
        if(!retryButton.isConnected)walletList.append(retryButton);
      }
      walletHint.textContent=pt(choices.length?"choose":searching?"finding":conflict?"conflict":"missing");
      if(!walletHint.isConnected)walletPanel.append(walletHint,walletList);
    };
    copy.append(status,walletTrigger,walletPanel);
    copy.append(el("p",{},pt("local")),link(pt("guestPlay"),"#room/"+encodeURIComponent(lessons[0].id),"text-link"));
    if(walletChooserOpen)discoverWallets();
  }else if(needsCharacter){
    copy.append(el("p",{class:"eyeline"},pt("signed")),el("h1",{},pt("new")),el("p",{},pt("newIntro")),status);
  }else{
    const identity=el("div",{class:"profile-identity"},profilePortrait(state.identity),el("h2",{},state.identity.alias));
    const actions=el("div",{class:"profile-wallet-list"},
      link(pt("enter"),"#room/"+encodeURIComponent(lessons[0].id),"profile-wallet-choice"),
      button(pt("edit"),()=>{editorDisclosure.open=true;editorDisclosure.querySelector("summary")?.focus();},"button simple"),
      button(pt("change"),()=>{walletChooserOpen=false;profile.disconnect();toast="";},"button simple"));
    copy.append(el("p",{class:"eyeline"},pt("signed")),el("h1",{},pt("returning")),identity,actions,el("p",{},pt("local")),status);
  }
  panel.append(stage);
  const cardHost=el("div",{});
  if(needsCharacter)stage.append(cardHost);
  else{
    editorDisclosure=el("details",{class:"profile-secondary"},el("summary",{},pt(state.kind==="wallet"?"edit":"guestEdit")),cardHost);
    if(state.kind==="wallet")panel.append(editorDisclosure);
  }
  const disposeCard=mountProfileCard(cardHost,profile,lang,{legacyIds:libraryIds,validIds,
    onComplete:()=>needsCharacter?go("room/"+encodeURIComponent(lessons[0].id)):render(false),
    onImported:()=>render(false)});
  main.append(panel);
  if(state.kind==="guest")walletChoicesUpdate?.();
  let disposeNotebook,disposeOffline;
  if(!needsCharacter){
    const notebookHost=el("div",{}),offlineHost=el("div",{});
    const data=el("details",{class:"profile-secondary"});
    const settings=el("div",{class:"profile-settings"},
      el("div",{class:"score"},el("strong",{},number(state.completed.length)),el("span",{},t("saved"))),
      el("p",{},t("localHelp")),state.persistent?null:el("p",{role:"status"},t("nosave")),
      el("div",{class:"cta-row"},back,button(t("restore"),()=>file.click(),"button simple"),allowedLegacy,file),
      notebookHost,offlineHost);
    if(state.kind==="guest")settings.prepend(editorDisclosure);
    data.append(el("summary",{},pt("data")),settings);panel.append(data);
    let dataMounted=false;
    data.addEventListener("toggle",()=>{
      if(!data.isConnected || !data.open || dataMounted)return;
      dataMounted=true;
      const entries=[
        ...lessons.map(item=>({id:"game/"+item.id,title:local(item.title),href:"#play/"+encodeURIComponent(item.id)})),
        ...library.map(item=>notebookEntry(item,"read")),
        ...labEntries.map(item=>notebookEntry(item,"lab"))
      ];
      disposeNotebook=mountHeft(notebookHost,profile,lang,entries);
      disposeOffline=mountOffline(offlineHost,lang);
    });
  }
  disposeView=()=>{walletChoicesUpdate=null;disposeOffline?.();disposeCard?.();disposeNotebook?.();};
}
function render(focus=false) {
  disposeView?.();
  disposeView=null;
  const [page,id,sub] = route();
  const fromRoom = view==="room";
  if(view==="profile" && page!=="profile")walletChooserOpen=false;
  view=page||"home";
  setChrome();
  const entry = view==="play" ? lessons.find(item=>item.id===id) :
    view==="read" ? library.find(item=>item.id===id) :
    view==="lab" ? labEntries.find(item=>item.id===id) :
    view==="workshop" ? localWorkshops.find(item=>item.id===id) : null;
  const roomEntry=view==="room" && [...labEntries,...lessons,...library].find(item=>item.id===id);
  const key=(entry||roomEntry) && JSON.stringify([id,lang,profile.snapshot().kind]);
  if (!key || key!==sessionKey) {
    roomController?.();roomController=null;
    disposeDesk?.();disposeDesk=null;
    classroom?.dispose();classroom=null;classroomKey=null;lastDeskKey=null;
    sessionKey=key;
    main.replaceChildren();
  }
  if(view==="atlas") {
    selectedTab=["game","library","workshop"].includes(id)?id:"game";
    trackFilter=selectedTab==="library"&&library.some(x=>x.track===sub)?sub:"";
    atlas();
  }
  else if(view==="world")subjectPage(id);
  else if(view==="play"||view==="read"||view==="workshop"||view==="lab"){
    if(entry){
      const deskKey=JSON.stringify([view,sub||""]);
      if(classroom && classroomKey!==deskKey){
        disposeDesk?.();disposeDesk=null;classroom.dispose();classroom=null;lastDeskKey=null;
        main.querySelector(".classroom")?.remove();
      }
      classroomKey=deskKey;
      roomController?.hide();
      const mode=view==="play"?"game":view;
      classroom ??= mountClassroom(main,{entry,lang,title:local(entry.title),mode,profile,el,approach:fromRoom,notebookEntry:notebookEntry(entry,mode)});
      classroom.show();
      if(fromRoom && lastDeskKey===deskKey){ if(focus)headingFocus();return; }
      lastDeskKey=deskKey;
      disposeDesk?.();disposeDesk=null;
      classroom.content.replaceChildren();
      if(view==="workshop"){
        classroom.content.append(el("h1",{class:"workshop-title"},local(entry.title)),
          el("iframe",{src:entry.url,title:local(entry.title),class:"workshop-window",referrerpolicy:"no-referrer"}));
      }else if(view==="read")readLesson(classroom.content,entry,sub,{el,button,link,t,local,lang,profile,focus});
      else if(view==="lab")openWorkbench(classroom.content,entry);
      else game(classroom.content,entry);
    }else main.append(el("h1",{},t("unknown")),link(t("openAtlas"),"#atlas","button"));
  }
  else if(view==="room"){
    const gameLesson=lessons.find(x=>x.id===id);
    if(roomEntry){
      classroom?.hide();
      roomController??=renderRoom(main,{lang,entry:roomEntry,
        onScreen:()=>go((roomEntry.tool?"lab/":gameLesson?"play/":"read/")+encodeURIComponent(id)+(classroomKey===JSON.stringify(["read","portal"])?"/portal":"")),
        onExit:()=>go(gameLesson||roomEntry.tool?"atlas":"atlas/library"),
        onTerminalComplete:task=>{if(roomTaskIds.has(task))profile.complete(task);}
      });
      roomController.show();
    }else main.append(el("h1",{},t("unknown")),link(t("openAtlas"),"#atlas","button"));
  }
  else if(view==="profile")profileView();
  else {view="home";home();}
  if(focus){window.scrollTo(0,0);headingFocus();}
}
document.querySelector("#skip").addEventListener("click",e=>{e.preventDefault();main.focus();});
chooser.addEventListener("change",()=>{
  lang=languages.includes(chooser.value)?chooser.value:"de";
  try{localStorage.setItem("halveth-gratis-lernen-language",lang);}catch{}
  const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);toast="";render(false);
});
let previousKind=profile.snapshot().kind;
profile.subscribe(state=>{
  profileEpoch++;
  if(previousKind!==state.kind){previousKind=state.kind;round=null;toast="";if(!busy)render(false);}
});
window.addEventListener("hashchange",()=>{toast="";limit=4;render(true);});
window.addEventListener("pageshow",e=>{if(e.persisted)render(false);});
render();

