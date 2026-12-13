import { mountPlanet } from "./planet/lab.mjs";
import { mountDiscovery, showArchive, atlasName, archiveName } from "./discoveries.mjs";
import { topics, topicForWorkshop } from "./catalog/discoveries.mjs";
import { lessons as catalogLessons, library, sources, readingSubjects, earlierStations, earlierIds } from "./catalog/index.mjs";
import { readingPreview } from "./reader.mjs";
import { courseText } from "./course-copy.mjs";
import { practical } from "./practical.mjs";
import { arrival } from "./arrival.mjs";
import { mountQuestReader } from "./quest-reader.mjs";
import { renderRoom, terminalTaskIds, signalCircuitTaskId } from "./room.mjs";
import { mountClassroom } from "./classroom.mjs";
import { mountLearningSpace } from "./universe-view.mjs";
import { mountProfileNotes } from "./universe-station.mjs";
import { mountOffline } from "./offline.mjs";
import { avatarSymbol, mountProfileCard, paintPortrait } from "./profile-card.mjs";
import { maxBackupBytes } from "./profile-data.mjs";
import { createProfile } from "./profile.mjs";
import { createWalletProviders } from "./wallet-directory.mjs";
import { languages, label } from "./copy.mjs";
import { subjects, labEntries, word, searchMatches, mountCopy } from "./campus-tools.mjs";
import { questionDesk } from "./question-desk.mjs";
import { mountScienceDesk } from "./science-desk.mjs";
import { mountRustDesk } from "./rust-desk.mjs";
import { workbenchRecords } from "./workbench-records.mjs";

import { QUEST_TRACK_IDS, getQuestCampaign } from "./catalog/quests.mjs";
import { mountQuestPortal } from "./quest-portal.mjs";
import { lessonSound } from "./lesson-sound.mjs";
import { mountWorkshopEntry } from "./workshop-entry.mjs";
import { checkpointTrail, setCheckpoint, sentences } from "./lesson-checkpoints.mjs";
import { accepts, createBench, models, workshopRequirements } from "./workshop-models.mjs";
import { gameSpecimen, gameWorkbench } from "./game-experiment.mjs";


const main = document.querySelector("#content");
const chooser = document.querySelector("#lang");
const sounds = lessonSound(document);
const lessons = [...catalogLessons,arrival,...practical];
const gameRequirements = lessons.map(lesson=>lesson.workshop ? workshopRequirements(lesson) :
  {id:"game/"+lesson.id,required:lesson.questions.map(q=>q.id)});
const profile = createProfile({workbench:workbenchRecords,lessonRequirements:[
  ...gameRequirements,
  ...library.map(entry=>({id:"read/"+entry.id,required:[entry.id]}))
]});
const localWorkshops = [
  {id:"parents",language:"ru",title:{de:"Computer im Alltag · Elternkurs",en:"Everyday computing for parents",ar:"استخدام الحاسوب في الحياة اليومية للوالدين",ru:"Компьютер — без паники"},url:new URL("../eltern/",import.meta.url).href},
  {id:"recipes",language:"de",title:{de:"75 Bash- und Git-Beispiele ausprobieren",en:"Explore 75 Bash and Git examples",ar:"جرّب ٧٥ مثالًا على Bash وGit",ru:"75 примеров Bash и Git"},url:new URL("../big-bang/",import.meta.url).href},
  {id:"wallet-lab",language:"de",title:{de:"ATH · Buchungen und Signaturen prüfen",en:"ATH · Check transfers and signatures",ar:"ATH · تحقّق من الحوالات والتوقيعات",ru:"ATH · Проверка переводов и подписей"},url:new URL("../ath/",import.meta.url).href},
];
const workshops = [...localWorkshops, ...sources];
const libraryIds = library.map(item => item.id);
const roomTaskIds=new Set([...terminalTaskIds,signalCircuitTaskId]);
const validIds = new Set([...roomTaskIds, ...libraryIds, ...gameRequirements.flatMap(r=>r.required.concat(r.previousRequired??[]))]);
const setIds = new Set(libraryIds);

let round = null;
let view = "";
let trackFilter = "";
let selectedTab = "all";
let search = "";
let limit = 4;
let toast = "";
let busy = false;
let disposeView;
let activeFlight, previousAlias;
let previousFlightLocation;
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
  data:["Profil & Daten","Profile and data","الملف الشخصي والبيانات","Профиль и данные"],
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
  const atGate=view==="home" || view==="course";
  const universeName=word(["Lernuniversum","Learning universe","كون التعلّم","Учебная вселенная"],lang);
  const gateName=word(["Lernwege","Learning paths","مسارات التعلّم","Учебные маршруты"],lang);
  const id = route()[1];
  const courseName = view === "course" && (QUEST_TRACK_IDS.includes(id) ? getQuestCampaign(id,lang).title : id === "beobachtung" && courseText("title",lang));
  document.title = "Gratis Lernen · " + (courseName || (atGate ? gateName : view === "profile" ? t("profile") : view==="atlas" ? universeName : t("atlas"))) + " · HALVETH";
  chooser.value=lang; chooser.setAttribute("aria-label",t("language"));
  sounds.place(lang,document.body.classList.contains("in-quest-room"));
  document.querySelector("#skip").textContent=t("skip");
  const nav=document.querySelector("#main-nav");
  nav.replaceChildren(link(gateName,"#home",atGate?"active":""),link(universeName,"#atlas",view==="atlas"?"active":""));
  const forumLabel = {de:"Forum",en:"Forum",ar:"المنتدى",ru:"Форум"}[lang];
  nav.append(link(forumLabel,"https://github.com/Juri-Halveth/lernstudio/discussions"));
  if (atGate||view==="atlas") nav.querySelector(".active")?.setAttribute("aria-current","page");
  if (document.body.classList.contains("in-universe")) {
    const title=word(["Lektion suchen","Find a lesson","البحث عن درس","Найти урок"],lang);
    nav.replaceChildren(el("button",{type:"button",class:"atlas-search-toggle",
      "aria-controls":"atlas-quick-search","aria-expanded":"false"},title),
      link(gateName,"#home"),link(forumLabel,"https://github.com/Juri-Halveth/lernstudio/discussions"));
  }
  const knowledge=link(local(atlasName),"#wissen",view==="wissen"?"active":"");
  if(view==="wissen")knowledge.setAttribute("aria-current","page");
  nav.insertBefore(knowledge,nav.lastElementChild);
  const account=document.querySelector("#profile-link");
  account.textContent=t("profile");account.classList.toggle("active",view==="profile");
  const foot=document.querySelector("#foot-nav");
  foot.replaceChildren(link(t("notice"),"https://juri.halveth.de/impressum.html"),link(t("privacy"),"https://juri.halveth.de/datenschutz.html"));
}
function progressOf(lesson) {
  const done=new Set(profile.snapshot().completed);
  return lesson.questions.reduce((n,q)=>n+Number(done.has(q.id)),0);
}

function fieldLinks(){
  return el("nav",{class:"world-paths","aria-label":t("subjectLinks")},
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
function learningStation(entry,mode){
  const skillId=entry.skillId || (entry.id==="matheanfassen-1-2"?"parabola-v1":null);
  const prefix=mode==="game"?"play":mode;
  return {id:mode+"/"+(mode==="lab"?entry.tool:entry.id),title:local(entry.title),href:"#"+prefix+"/"+encodeURIComponent(entry.id),detail:local(entry.trackTitle || entry.intro),skillId};
}
function skillReceipt(entry){
  const status=el("div",{role:"status"});
  let saving=false;
  async function save(){
    if(saving || profile.snapshot().skills.includes(entry.skillId))return;
    saving=true;
    try{await profile.earnSkillOnce(entry.skillId);status.replaceChildren();}
    catch{
      status.replaceChildren(button(word(["Nachweis erneut speichern","Save achievement again","أعد حفظ الشهادة","Сохранить свидетельство ещё раз"],lang),save,"tab"));
    }finally{saving=false;}
  }
  return {status,save};
}

function openRustRoom(entry){
  const w=rows=>word(rows,lang);
  const title=local(entry.title);
  document.title=title+" · Gratis Lernen";
  const workspace=el("div",{class:"rust-workstation"});
  const pause=w(["Pause","Pause","إيقاف مؤقت","Пауза"]);
  const dialog=el("dialog",{class:"rust-pause","aria-labelledby":"rust-pause-title"});
  const menu=button(pause,()=>dialog.showModal(),"rust-room-menu");
  menu.setAttribute("aria-haspopup","dialog");
  let lastDeskFocus;
  workspace.addEventListener("focusin",event=>{lastDeskFocus=event.target;});
  const resume=button(w(["Weiterlernen","Resume learning","متابعة التعلّم","Продолжить занятие"]),()=>{
    dialog.close();
    if(lastDeskFocus?.isConnected)lastDeskFocus.focus({preventScroll:true});
  },"button");
  const tools=el("div",{class:"rust-pause-tools"});
  const exit=link(w(["Zur Lernstation","Back to the learning station","العودة إلى محطة التعلّم","К учебной станции"]),
    "#atlas/station/"+encodeURIComponent(learningStation(entry,"lab").id),"text-link");
  dialog.append(el("h2",{id:"rust-pause-title"},pause),resume,tools,exit);
  const receipt=skillReceipt(entry);
  const wallpaper=el("div",{class:"lx-wallpaper","aria-hidden":"true"});
  const room=el("section",{class:"rust-classroom","aria-label":title},wallpaper,menu,workspace,receipt.status,dialog);
  main.append(room);
  const keys=workbenchRecords.attemptsForSkill(entry.skillId);
  const desk=mountRustDesk(workspace,{lang,el,
    read:()=>({completed:keys.map(key=>profile.getAttempt(key)).filter(Boolean)}),
    write:({completed})=>{
      const record=completed.at(-1),key=keys[record.lesson-1];
      if(!profile.getAttempt(key))profile.saveAttempt(key,record);
    },
    onCheckpoint:step=>{if(step===3)void receipt.save();}
  });
  mountCopy(tools,{lang,goal:title,getContext:desk});
  sounds.place(lang,false,tools);
  return ()=>{
    if(dialog.open)dialog.close();
    sounds.place(lang,false);
    desk.dispose();
    room.remove();
  };
}

function openWorkbench(host,entry){
  const w=rows=>word(rows,lang);
  const trail=checkpointTrail(el,lang,0);
  const title=el("h1",{tabindex:"-1"},local(entry.title));
  const box=el("div",{class:"lab-bench","data-checkpoint-surface":""});
  const shell=el("section",{class:"lab-checkpoints"},trail,title,box);
  host.append(shell);
  const launches={
    botany:["Probe unter das Mikroskop legen","Place the sample under the microscope","ضع العينة تحت المجهر","Поместить образец под микроскоп"],
    passage:["Tor vermessen","Measure the gate","قِس فتحة البوابة","Измерить проём"],
    questions:["Sensoren anschließen","Connect the sensors","صِل المستشعرات","Подключить датчики"]
  };
  const cues={
    botany:["Wo hört eine Zwiebelzelle auf? Miss die Breite zwischen zwei Zellwänden.","Where does an onion cell end? Measure the distance between two walls.","أين تنتهي خلية البصل؟ قِس المسافة بين جدارين.","Где заканчивается клетка лука? Измерь расстояние между двумя стенками."],
    passage:["Passt der Körper durch die Öffnung? Prüfe seine Maße am Tor.","Will the object fit through the opening? Compare its dimensions at the gate.","هل يمر الجسم عبر الفتحة؟ قارن أبعاده عند البوابة.","Пройдёт ли тело через проём? Сравни размеры у ворот."],
    questions:["Die Lampe leuchtet, wenn die Schalter A und B verschieden stehen. Welche Messung verrät dir ihren Zustand?","The lamp lights up when switches A and B differ. Which measurement tells you its state?","يضيء المصباح حين يختلف وضع المفتاحين A وB. أي قياس يكشف حالته؟","Лампа горит, когда положения A и B различаются. Какое измерение покажет её состояние?"]
  };
  box.append(el("p",{},w(cues[entry.tool])),button(w(launches[entry.tool]),()=>open(false),"button violet lab-open"));
  setCheckpoint(shell,0);
  function open(rehearsal){
    disposeDesk?.();disposeDesk=null;
    box.replaceChildren();
    setCheckpoint(shell,1);
    const key="lab/"+entry.tool+"-v1";
    const read=()=>rehearsal ? undefined : profile.getAttempt(key);
    const write=value=>{if(!rehearsal)profile.saveAttempt(key,value);};
    const desk=el("div",{});box.append(desk);
    const receipt=skillReceipt(entry);
    let context={task:local(entry.title),attempt:""};
    let getContext=()=>context;
    if(entry.tool==="questions") getContext=questionDesk(desk,{lang,el,read,write,onCheckpoint:i=>setCheckpoint(shell,i)});
    else {
      const replay=button(w(["Versuch von vorn durchführen","Repeat the experiment","أعد التجربة من البداية","Повторить опыт сначала"]),()=>open(true),"button simple science-practise");
      replay.hidden=true;
      disposeDesk=mountScienceDesk(desk,{id:entry.tool,lang,read,write,onStatus:async status=>{
        context=status;
        setCheckpoint(shell,status.passed?3:status.page===1?2:1);
        replay.hidden=!status.passed;
        if(status.passed&&!rehearsal)await receipt.save();
      }});
      box.append(replay);
      if(rehearsal)box.append(button(w(["Zur gespeicherten Lösung","Return to saved result","العودة إلى النتيجة المحفوظة","К сохранённому результату"]),()=>open(false),"text-link"));
    }
    const tools=el("details",{},el("summary",{},w(["Werkzeuge","Tools","أدوات","Инструменты"])));
    mountCopy(tools,{lang,goal:local(entry.title),getContext});
    box.append(receipt.status,tools);
    title.focus({preventScroll:true});
  }
}
function home() {
  disposeView = mountQuestPortal(main,{el,lang,profile});
}
function startRound(lesson) {
  const remaining=new Set(profile.remainingRequirements("game/"+lesson.id));
  const pending=lesson.questions.filter(q=>remaining.has(q.id));
  const candidates=pending.length?pending:lesson.questions;
  const previous=round?.lesson===lesson&&round.finished?round.questions:undefined;
  const offset=!pending.length&&previous?(candidates.indexOf(previous.at(-1))+1)%candidates.length:0;
  const picked=Array.from({length:Math.min(5,candidates.length)},(_,i)=>candidates[(i+offset)%candidates.length]);
  round={lesson,questions:picked,at:0,checkpoint:0,sample:0,explored:false,wrong:new Set(),finished:false};
}
function game(container,lesson) {
  if(round?.lesson!==lesson) startRound(lesson);
  if(round.finished) {
    container.append(el("section",{class:"stage done-scene"},el("span",{class:"medal","aria-hidden":"true"},"✳"),
      el("p",{class:"eyeline dark"},local(lesson.title)),el("h1",{},t("won")),
      el("p",{},number(progressOf(lesson))+" / "+number(lesson.questions.length)+" "+t("solved")),
      el("div",{class:"cta-row"},button(t("again"),()=>{startRound(lesson);render(true);},"button violet"),link(t("exit"),"#atlas/station/"+encodeURIComponent("game/"+lesson.id),"button simple"))));
    return;
  }
  const q=round.questions[round.at];
  const nextIdea=topics.get(topicForWorkshop[lesson.id]);
  const discover=()=>link(word(["Weiterforschen","Keep exploring","تابع الاستكشاف","Исследовать дальше"],lang)
    +" · "+local(nextIdea.title),"#wissen/"+nextIdea.id,"idea-exit");
  const prompt = lesson.workshop ? [local(q.prompt)] : sentences(local(q.prompt),lang);
  const sceneFacts = prompt.slice(0,-2).join(" ");
  const question = prompt.slice(-2).join(" ");
  const explanation = sentences(local(q.explanation),lang);
  const phaseNames=[
    word(["Ansehen","Look","انظر","Посмотри"],lang),
    word(["Ausprobieren","Experiment","جرّب","Попробуй"],lang),
    word(["Antworten","Answer","أجب","Ответь"],lang),
    t("right")
  ];
  const section=el("section",{class:"stage game-checkpoints","data-question":q.id});
  const body=el("div",{class:"game-focus","data-checkpoint-surface":""});
  const heading=el("h1",{tabindex:"-1"});
  const chip=lesson.workshop ? null : el("span",{class:"game-position"},number(round.at+1)+" / "+number(round.questions.length));
  const tools=el("details",{class:"game-tools"},el("summary",{},word(["Werkzeuge","Tools","أدوات","Инструменты"],lang)));
  mountCopy(tools,{lang,goal:local(lesson.title),getContext:()=>({task:local(q.prompt),
    attempt:lesson.workshop ? round.attempt??"" : [...round.wrong,...(round.checkpoint===3?[q.correct]:[])].map(i=>local(q.choices[i])).join(" · ")})});
  const related=({"botany":"botany-lab","lab-lucinet-core-rust":"rust","query":"fragenbudget","lab-next-action-navigator":"fragenbudget","lab-security-research-hub":"fragenbudget"})[lesson.id];
  const lab=labEntries.find(entry=>entry.id===related);
  if(lab) tools.append(link(local(lab.title),"#room/"+lab.id,"text-link"));
  section.append(el("div",{class:"game-top"},checkpointTrail(el,lang,round.checkpoint,phaseNames),chip),body,tools);
  container.append(el("div",{class:"game-shell"},section,
    profile.snapshot().persistent?null:el("p",{role:"status"},t("nosave"))));

  function goTo(index) {
    round.checkpoint=index;
    show(true);
  }
  function show(focus=false) {
    const index=round.checkpoint;
    heading.textContent=index===0?local(lesson.title):index===2?question:phaseNames[index];
    body.replaceChildren(heading);
    if(index===0) {
      if(sceneFacts) body.append(el("p",{class:"game-scene-facts"},sceneFacts));
      if(lesson.workshop) {
        const model=models[lesson.id];
        const example=model.draw?.(model.initial,el)??el("samp",{},model.read(model.initial).join("   ·   "));
        body.append(el("p",{class:"game-scene-facts"},local(lesson.intro)),
          el("div",{class:"bench-preview",dir:"ltr"},example));
      } else body.append(gameSpecimen(lesson,q,lang,el));
      body.append(button(word(["Versuch starten","Start experiment","ابدأ التجربة","Начать опыт"],lang),
        ()=>goTo(1),"button violet game-start"));
    } else if(index===1) {
      const answer=button(word(["Frage beantworten","Answer the question","أجب عن السؤال","Ответить на вопрос"],lang),
        ()=>goTo(2),"button violet game-answer");
      if(lesson.workshop) {
        answer.textContent=word(["Freiwillige Übung für die Urkunde","Optional certificate task","تمرين اختياري للشهادة","Задание на сертификат по желанию"],lang);
        body.append(createBench(lesson,lang,el,round.bench??={},ok=>answer.disabled=!ok),discover(),answer);
      } else {
        answer.disabled=!round.explored;
        body.append(gameWorkbench(lesson,q,lang,el,{value:round.sample,onMove:value=>{
          if (value!==round.sample) round.explored=true;
          round.sample=value; answer.disabled=!round.explored;
        }}),answer);
      }
    } else if(index===2 && lesson.workshop) {
      const field=el("input",{type:"text",inputmode:lesson.id==="interval"?"text":"numeric",
        dir:"ltr",autocomplete:"off","aria-label":word(["Dein Ergebnis","Your result","نتيجتك","Твой ответ"],lang)});
      const status=el("p",{class:"feedback",role:"status"});
      const form=el("form",{class:"bench-transfer"},field,el("button",{type:"submit",class:"button violet"},
        word(["Prüfen","Check","تحقق","Проверить"],lang)),status);
      form.addEventListener("submit",event=>{
        event.preventDefault();
        if(round.checkpoint!==2)return;
        round.attempt=field.value.trim();
        if(accepts(q,round.attempt)){profile.complete(q.id);goTo(3);return;}
        field.setAttribute("aria-invalid","true");
        status.textContent=round.attempt ? t("wrong")+" "+local(q.hint) :
          word(["Gib eine ganze Zahl ein.","Enter an integer.","أدخل عددًا صحيحًا.","Введи целое число."],lang);
        field.focus();field.select();
      });
      body.append(form,button(phaseNames[1],()=>goTo(1),"text-link game-retry"));
    } else if(index===2) {
      const options=el("div",{class:"choices",role:"group","aria-label":t("opts")});
      const status=el("p",{class:"feedback",role:"status"},round.wrong.size?t("wrong"):"");
      q.choices.forEach((choice,i)=>{
        const miss=round.wrong.has(i);
        const b=button([el("b",{"aria-hidden":"true"},String.fromCharCode(65+i)),el("span",{},local(choice))],()=>{
          if (round.checkpoint!==2 || round.wrong.has(i)) return;
          if(i===q.correct) {profile.complete(q.id);goTo(3);return;}
          round.wrong.add(i);b.classList.add("wrong");b.disabled=true;status.textContent=t("wrong");
          options.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
        },"choice"+(miss?" wrong":""));
        b.disabled=miss;options.append(b);
      });
      if(sceneFacts) body.append(button(word(["Ausgangslage ansehen","Revisit the setup","راجع الحالة الأولى","Вспомнить условия"],lang),()=>goTo(0),"text-link"));
      body.append(options,status,button(phaseNames[1],()=>goTo(1),"text-link game-retry"));
    } else {
      const next=button(t(round.at+1===round.questions.length?"finish":"next")+" →",()=>{
        round.at++;
        round.finished=round.at>=round.questions.length;
        round.checkpoint=0;round.sample=0;round.explored=false;round.wrong.clear();
        render(true);
      },"button violet");
      body.append(el("p",{class:"game-result-answer"},lesson.workshop ? number(q.answer) : local(q.choices[q.correct])),
        el("div",{class:"feedback"},el("p",{},lesson.workshop ? local(q.explanation) : explanation[0]),
          !lesson.workshop && explanation.length>1 ? el("details",{class:"game-reason"},el("summary",{},word(["Warum?","Why?","لماذا؟","Почему?"],lang)),el("p",{},explanation.slice(1).join(" "))) : null,next));
    }
    if(nextIdea && index!==1)body.append(discover());
    setCheckpoint(section,index);
    if(focus) heading.focus({preventScroll:true});
  }
  show();
}
function resolveResource(raw) {
  const url=new URL(raw,document.baseURI);
  if(!["https:","http:"].includes(url.protocol)) return null;
  return url.href;
}
const orderedReadings = readingSubjects.flatMap(group => group.tracks.flatMap(([id]) => library.filter(item => item.track === id)));
const levels = ["beginner","intermediate","advanced","expert"];
const sourceById = new Map(sources.map(source => [source.id,source]));
const exerciseBySource = new Map(lessons.flatMap(item => (item.sourceIds || []).map(id => [id,item])));
const exercises = [...levels.flatMap(level => lessons.filter(item => item.level === level)),
  ...lessons.filter(item => !levels.includes(item.level)), ...labEntries].map(item => {
    const sourceTitles = (item.sourceIds || []).map(id => sourceById.get(id)?.title).filter(Boolean);
    return sourceTitles.length ? {...item,searchNames:[...(item.searchNames || []),...sourceTitles]} : item;
  });

function atlasRow(title, href, detail, description, stationId) {
  const target=stationId ? "#atlas/station/"+encodeURIComponent(stationId) : href;
  const action=stationId ? word(["Im Lernuniversum zeigen","Show in the learning universe","عرض في كون التعلّم","Показать в учебной вселенной"],lang)+" · "+title : title;
  const body = el("div",{},el("small",{},detail),link(title,href,"result-title"),description);
  return el("article",{class:"result-row"},body,
    el("a",{href:target,class:"go-icon","aria-label":action,title:action},stationId ? "◎" : arrow()));
}

function libraryRow(item) {
  const sample = el("p",{class:"atlas-sample",hidden:""});
  const language = lang;
  const row = atlasRow(local(item.title),item.url,local(item.trackTitle),sample,"read/"+item.id);
  if (!item.title[lang]) row.querySelector("small").append(" · "+t("legacyDe"));
  if (item.variant?.url) row.firstChild.append(link(t("original"),item.variant.url,"variant"));
  readingPreview(item,language).then(preview => {
    if (!preview?.text || !sample.isConnected) return;
    if (preview.lang !== language) sample.append(el("small",{},label("legacyDe",language)+" · "));
    const excerpt = preview.caption === "samplePassage" && preview.text.length > 180
      ? preview.text.slice(0,180).replace(/\s+\S*$/u,"")+"…" : preview.text;
    sample.append(el("span",{},label(preview.caption,language)+" · "),el("span",{lang:preview.lang,dir:"auto"},excerpt));
    sample.hidden = false;
  }).catch(() => { /* The full lesson handles retry when a reading pack is unavailable. */ });
  return row;
}

function flightGroups(courses,visible=()=>true) {
  return [
    {id:"courses",title:t("courses"),stations:courses.map(course=>({
      id:"course/"+course.id,title:local(course.title),detail:local(course.intro),href:course.url
    }))},
    {id:"practice",title:t("game"),stations:lessons.map(item=>learningStation(item,"game"))},
    {id:"workshops",title:t("workshop"),stations:[
      ...labEntries.map(item=>learningStation(item,"lab")),
      ...localWorkshops.map(item=>learningStation(item,"workshop"))
    ]},
    ...readingSubjects.flatMap(group=>group.tracks.map(([track,title])=>({
      id:track,title:local(title),stations:orderedReadings.filter(item=>item.track===track && visible(item))
        .map(item=>learningStation(item,"read"))
    })))
  ];
}

function atlasCourses() {
  const courses = QUEST_TRACK_IDS.map(id => getQuestCampaign(id,lang));
  const observation = {id:"beobachtung",title:courseText("title",lang),outcome:courseText("intro",lang)};
  return [...courses,observation].map(course => ({
    ...course, title:{[lang]:course.title},intro:{[lang]:course.outcome},url:"#course/"+course.id,
    searchNames:(course.stages || []).flatMap(stage => [stage.title,...stage.steps.map(step=>step.title)].map(title=>({[lang]:title})))
  }));
}
function archivedStation(stationId) {
  const reading=stationId?.startsWith("read/")?stationId.slice(5):null;
  return earlierIds.has(reading)?reading:null;
}
function mountFlightRoute(stationId) {
  const section=el("section",{class:"atlas-flight"},
    el("h1",{class:"sr"},word(["Lernuniversum","Learning universe","كون التعلّم","Учебная вселенная"],lang)));
  main.append(section);
  // A historical station retains its own notebook and URL. Only render that
  // extra marker when it has been explicitly opened. Profile lookup uses all IDs.
  previousAlias=archivedStation(stationId);
  const visible=item=>!earlierIds.has(item.id)||previousAlias===item.id;
  activeFlight=mountLearningSpace(section,{el,lang,groups:flightGroups(atlasCourses(),visible),profile,
    trigger:document.querySelector(".atlas-search-toggle"),remembered:previousFlightLocation,announce});
  activeFlight.syncRoute(stationId,true);
  disposeView=()=>{
    previousFlightLocation=activeFlight.getLocation();
    activeFlight.dispose();
    activeFlight=null;
  };
}

function atlas() {
  const courseRows=atlasCourses();
  const withFormat = (rows,format) => rows.map(item=>({item,format}));
  const kinds = {
    courses:withFormat(courseRows,"courses"), game:withFormat(exercises,"game"),
    library:withFormat(orderedReadings,"library"), workshop:withFormat(workshops,"workshop")
  };
  // Source links are alternative ways into the same activities.
  const all = [...kinds.courses,...kinds.game,...kinds.library,...withFormat(localWorkshops,"workshop")];
  const input = el("input",{type:"search",value:search,placeholder:t("search"),"aria-label":t("search")});
  const result = el("div",{id:"atlas-results"});
  const format = el("select",{"data-atlas-format":""},["all",...Object.keys(kinds)].map(key=>
    el("option",{value:key},key==="all"?t("allFormats"):t(key))));
  const field = el("select",{"data-atlas-track":""},el("option",{value:""},t("allFields")),
    readingSubjects.map(group => el("optgroup",{label:local(group.title)},
      group.tracks.map(([id,title])=>el("option",{value:id},local(title))))));
  const fieldLabel = el("label",{},t("field"),field);
  const filters = el("div",{class:"atlas-filters"},el("label",{},t("formats"),format),fieldLabel);
  const explore = el("details",{class:"atlas-explore"});
  explore.open = Boolean(route()[1] || search.trim());
  format.value = selectedTab;
  field.value = trackFilter;

  function draw() {
    fieldLabel.hidden = selectedTab !== "library";
    const rows = selectedTab === "all" ? all : kinds[selectedTab];
    const seenEditions = new Set();
    const matches = rows.filter(({item}) => {
      if ((trackFilter && item.track !== trackFilter) || !searchMatches(item,search,lang)) return false;
      // Some old lesson IDs lead to the exact same authored replacement. Match the ID
      // before grouping so historical links, per-track browsing and ID searches still work.
      if (!item.replacement) return true;
      if (seenEditions.has(item.replacement)) return false;
      seenEditions.add(item.replacement);
      return true;
    });
    const show = matches.slice(0,limit);
    result.replaceChildren(el("p",{class:"result-count",role:"status"},number(matches.length)+" "+t("results")));
    if (!matches.length) { result.append(el("p",{},t("nothing"))); return; }
    result.append(el("div",{class:"list"},show.map(({item,format}) => {
      if (format === "library") return libraryRow(item);
      if (format === "workshop") {
        const url = localWorkshops.includes(item) ? "#workshop/"+item.id : resolveResource(item.url);
        const exercise = exerciseBySource.get(item.id);
        const title = local(exercise?.title || item.title);
        const detail = item.kind === "curriculum" ? t("library") : t(format);
        const source = exercise ? el("p",{},t("source")+" · "+local(item.title)) : null;
        return atlasRow(title,url,detail+" · "+t("langOrig")+" · "+item.language,source,localWorkshops.includes(item) ? "workshop/"+item.id : exercise && "game/"+exercise.id);
      }
      const desc = local(item.topic === "research" ? item.questions[0]?.prompt : item.intro);
      const details = [t(format)];
      if (item.level) details.push(t(item.level));
      if (item.questions?.length) {
        const done = progressOf(item);
        details.push(done ? number(done)+" / "+number(item.questions.length)+" "+t("solved") : item.workshop ? word(["Experiment mit freiwilliger Übung","Experiment with optional practice","تجربة وتدريب اختياري","Опыт с заданием по желанию"],lang) : number(item.questions.length)+" "+t("questions"));
      }
      const stationId=format==="courses" ? "course/"+item.id : learningStation(item,item.tool ? "lab" : "game").id;
      return atlasRow(local(item.title),item.url || "#room/"+encodeURIComponent(item.id),details.join(" · "),desc ? el("p",{},desc) : null,stationId);
    })));
    if (matches.length > limit) result.append(button(t("more"),() => {
      const shown = limit; limit += 6; draw();
      result.querySelectorAll(".result-title")[shown]?.focus({preventScroll:true});
    },"button simple more"));
  }
  function selectFormat() {
    selectedTab = format.value;
    trackFilter = selectedTab === "library" ? field.value : "";
    if (!trackFilter) field.value = "";
    limit = 4;
    history.replaceState(null,"","#atlas/"+selectedTab+(trackFilter ? "/"+encodeURIComponent(trackFilter) : ""));
    draw();
  }
  format.addEventListener("change",selectFormat);
  field.addEventListener("change",selectFormat);
  input.addEventListener("input",() => { search=input.value; limit=4; draw(); });
  explore.append(el("summary",{},t("allFormats")),
    el("div",{class:"atlas-explore-body"},el("label",{class:"search"},el("span",{"aria-hidden":"true"},"⌕"),input),filters,result,fieldLinks()));
  const section=el("section",{class:"section atlas"},el("h1",{},t("atlas")),
    link(word(["Zum Lernuniversum","Explore the universe","إلى كون التعلّم","В учебную вселенную"],lang),"#atlas","text-link"),
    explore,link(local(archiveName),"#archiv","idea-old"));
  main.append(section);
  draw();
}
function profilePortrait(identity) {
  const picture=el("span",{class:"profile-portrait","aria-hidden":"true"});
  paintPortrait(picture,identity);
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
  const art=el("div",{class:"profile-stage-art","aria-hidden":"true"},el("span",{},avatarSymbol(state.identity?.avatar)));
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
    copy.append(el("p",{},pt("local")),link(pt("guestPlay"),"#course","text-link"));
    if(walletChooserOpen)discoverWallets();
  }else if(needsCharacter){
    copy.append(el("p",{class:"eyeline"},pt("signed")),el("h1",{},pt("new")),el("p",{},pt("newIntro")),status);
  }else{
    const identity=el("div",{class:"profile-identity"},profilePortrait(state.identity),el("h2",{},state.identity.alias));
    const actions=el("div",{class:"profile-wallet-list"},
      link(pt("enter"),"#course","profile-wallet-choice"),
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
    onComplete:()=>needsCharacter?go("course"):render(false),
    onImported:()=>render(false)});
  main.append(panel);
  if(state.kind==="guest")walletChoicesUpdate?.();
  const notesHost=el("div",{class:"profile-notes-host"});
  panel.append(notesHost);
  const disposeNotes=mountProfileNotes(notesHost,{lang,groups:flightGroups(atlasCourses()),profile,el});
  let disposeOffline;
  if(!needsCharacter){
    const offlineHost=el("div",{});
    const data=el("details",{class:"profile-secondary"});
    const settings=el("div",{class:"profile-settings"},
      el("div",{class:"score"},el("strong",{},number(state.completed.length)),el("span",{},t("saved")),el("span",{dir:"auto"},number(state.xp)+" XP")),
      el("p",{},t("localHelp")),state.persistent?null:el("p",{role:"status"},t("nosave")),
      el("div",{class:"cta-row"},back,button(t("restore"),()=>file.click(),"button simple"),allowedLegacy,file),
      offlineHost);
    if(state.kind==="guest")settings.prepend(editorDisclosure);
    data.append(el("summary",{},pt("data")),settings);panel.append(data);
    let dataMounted=false;
    data.addEventListener("toggle",()=>{
      if(!data.isConnected || !data.open || dataMounted)return;
      dataMounted=true;
      disposeOffline=mountOffline(offlineHost,lang);
    });
  }
  disposeView=()=>{walletChoicesUpdate=null;disposeOffline?.();disposeNotes();disposeCard?.();};
}
let renderVersion = 0;
async function render(focus=false) {
  const version = ++renderVersion;
  const [page,id,sub]=route();
  const inFlight=(!page || page==="atlas") && (!id || id==="station");
  if (inFlight && archivedStation(sub)===previousAlias && activeFlight?.lang===lang && activeFlight.profileId===profile.snapshot().identity.id) {
    activeFlight.syncRoute(id==="station" ? sub : null,focus);
    return;
  }
  const originStation=activeFlight?.selectedId;
  disposeView?.();
  disposeView=null;
  document.body.classList.toggle("in-universe",inFlight);
  const fromRoom = view==="room";
  if (page==="course" && originStation==="course/"+id) {
    history.replaceState({...history.state,returnToStation:originStation},"");
  }
  if(view==="profile" && page!=="profile")walletChooserOpen=false;
  view=page||"atlas";
  const inQuestRoom=view==="course" && (QUEST_TRACK_IDS.includes(id) || id==="beobachtung");
  const inRustRoom=view==="lab" && id==="rust";
  const inInventoryRoom=view==="lab" && id==="inventar";
  document.body.classList.toggle("in-rust-room",inRustRoom);
  document.body.classList.toggle("in-inventory-room",inInventoryRoom);
  document.body.classList.toggle("in-quest-room",inQuestRoom);
  document.body.classList.toggle("on-quest-deck", view==="home" || (view==="course" && !id) || inQuestRoom);
  setChrome();
  const entry = view==="play" ? lessons.find(item=>item.id===id) :
    view==="read" ? library.find(item=>item.id===id) :
    view==="lab" ? labEntries.find(item=>item.id===id) :
    view==="workshop" ? localWorkshops.find(item=>item.id===id) : null;
  const roomEntry=view==="room" && [...labEntries,...lessons,...library].find(item=>item.id===id);
  const account=profile.snapshot();
  const key=(entry||roomEntry) && JSON.stringify([id,lang,account.kind,account.identity.id]);
  if (!key || key!==sessionKey) {
    roomController?.();roomController=null;
    disposeDesk?.();disposeDesk=null;
    classroom?.dispose();classroom=null;classroomKey=null;lastDeskKey=null;
    sessionKey=key;
    main.replaceChildren();
  }
  if(inFlight) {
    mountFlightRoute(id==="station" ? sub : null);
  } else if(view==="planet") {
    disposeView=mountPlanet(main,{el,button,link,lang,id});
  } else if(view==="wissen") {
    disposeView=mountDiscovery(main,{el,button,link,lang,library,id});
  } else if(view==="archiv") {
    showArchive(main,{el,link,lang,groups:earlierStations});
  } else if(view==="atlas") {
    selectedTab=["courses","game","library","workshop"].includes(id)?id:"all";
    trackFilter=selectedTab==="library"&&library.some(x=>x.track===sub)?sub:"";
    atlas();
  }
  else if(view==="course"){
    const practice = QUEST_TRACK_IDS.includes(id);
    if (practice || ["files","chapter","beobachtung"].includes(id)) {
      let mount;
      try {
        mount = practice ? (await import("./quest-room.mjs")).mountQuestRoom
          : (await import("./course-room.mjs")).mountCourse;
      } catch {
        if (version !== renderVersion) return;
        document.body.classList.remove("in-quest-room","on-quest-deck");
        sounds.place(lang,false);
        main.replaceChildren(el("h1",{},t("courseLoadError")),
          button(t("courseReload"),()=>window.location.reload()),link(t("profile"),"#profile","text-link"));
        if (focus) headingFocus();
        return;
      }
      if (version !== renderVersion) return;
      disposeView = mount(main,{el,button,link,lang,track:id,section:id,replayId:sub,profile,library,
        returnToStation:history.state?.returnToStation==="course/"+id ? "course/"+id : null});
    } else home();
  }
  else if(inRustRoom && entry){
    roomController?.hide();
    classroom?.hide();
    disposeView=openRustRoom(entry);
  }
  else if(inInventoryRoom && entry){
    roomController?.hide();
    classroom?.hide();
    const {mountInventoryLab}=await import("./inventar-labor.mjs");
    if (version!==renderVersion) return;
    document.title=local(entry.title)+" · Gratis Lernen";
    const host=el("div",{});
    const receipt=skillReceipt(entry);
    main.append(host,receipt.status);
    const key=workbenchRecords.attemptsForSkill(entry.skillId)[0];
    const completed=workbenchRecords.validAttempt(key,profile.getAttempt(key));
    if (completed) void receipt.save();
    const dispose=mountInventoryLab(host,{el,lang,completed,onExit:()=>go("atlas/station/lab%2Finventar"),
      onComplete:cases=>{
        const record={cases};
        if (!workbenchRecords.validAttempt(key,record)) return;
        if (!profile.getAttempt(key)) profile.saveAttempt(key,record);
        void receipt.save();
      }
    });
    disposeView=()=>{dispose();host.remove();receipt.status.remove();};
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
      classroom ??= mountClassroom(main,{entry,lang,mode,el,approach:fromRoom,stationId:learningStation(entry,mode).id});
      classroom.show();
      if(fromRoom && lastDeskKey===deskKey){ if(focus)headingFocus();return; }
      lastDeskKey=deskKey;
      disposeDesk?.();disposeDesk=null;
      classroom.content.replaceChildren();
      if(view==="workshop"){
        mountWorkshopEntry(classroom.content,entry,{el,button,lang,local});
      }else if(view==="read")disposeDesk=mountQuestReader(classroom.content,entry,sub,{el,button,link,t,local,lang,profile,focus});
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
  if(focus){
    window.scrollTo(0,0);
    if (!inRustRoom && !inInventoryRoom && (!inFlight || !sub)) headingFocus();
  }
}
document.querySelector("#skip").addEventListener("click",e=>{e.preventDefault();main.focus();});
chooser.addEventListener("change",()=>{
  lang=languages.includes(chooser.value)?chooser.value:"de";
  try{localStorage.setItem("halveth-gratis-lernen-language",lang);}catch{}
  const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);toast="";render(false);
});
let previousKind=profile.snapshot().kind;
let previousProfileId=profile.snapshot().identity.id;
profile.subscribe(state=>{
  profileEpoch++;
  const changed=previousKind!==state.kind || previousProfileId!==state.identity.id;
  previousKind=state.kind;
  previousProfileId=state.identity.id;
  if(changed){round=null;toast="";previousFlightLocation=null;if(!busy)render(false);}
});
window.addEventListener("hashchange",()=>{toast="";limit=4;render(true);});
window.addEventListener("pageshow",e=>{if(e.persisted)render(false);});
render();

