import { lessons as catalogLessons, library, sources } from "./catalog/index.mjs";
import { practical } from "./practical.mjs";
import { arrival } from "./arrival.mjs";
import { readLesson } from "./reader.mjs";
import { renderRoom, terminalTaskIds, signalCircuitTaskId } from "./room.mjs";
import { mountOffline } from "./offline.mjs";
import { mountProfileCard } from "./profile-card.mjs";
import { createProfile } from "./profile.mjs";
import { languages, label } from "./copy.mjs";
import { paintOrrery } from "./orrery.mjs";

const main = document.querySelector("#content");
const chooser = document.querySelector("#lang");
const profile = createProfile();
const lessons = [...catalogLessons,arrival,...practical];
const workshops = [
  {id:"parents",language:"ru",title:{de:"Computer im Alltag · Elternkurs",en:"Everyday computing for parents",ar:"استخدام الحاسوب في الحياة اليومية للوالدين",ru:"Компьютер — без паники"},url:new URL("../eltern/",import.meta.url).href},
  {id:"recipes",language:"de",title:{de:"75 Bash- und Git-Beispiele ausprobieren",en:"Explore 75 Bash and Git examples",ar:"جرّب ٧٥ مثالًا على Bash وGit",ru:"75 примеров Bash и Git"},url:new URL("../big-bang/",import.meta.url).href},
  {id:"wallet-lab",language:"de",title:{de:"ATH · Buchungen und Signaturen prüfen",en:"ATH · Check transfers and signatures",ar:"ATH · تحقّق من الحوالات والتوقيعات",ru:"ATH · Проверка переводов и подписей"},url:new URL("../ath/",import.meta.url).href},
  ...sources
];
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
let limit = 18;
let toast = "";
let busy = false;
let disposeView;
let profileEpoch = 0;
const languageParam = new URL(location.href).searchParams.get("lang");
let savedLang;
try { savedLang = localStorage.getItem("halveth-gratis-lernen-language"); } catch {}
let lang = [languageParam, savedLang, navigator.language?.split("-")[0], "de"].find(v => languages.includes(v));
const t = key => label(key,lang);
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
function headingFocus() { const h=main.querySelector("h1"); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } }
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
function home() {
  const stats=[[lessons.length,"modules"],[questionCount,"questions"],[library.length,"books"],[languages.length,"langs"]];
  main.append(makeHero(),
    el("dl",{class:"stats"},stats.map(([n,key])=>el("div",{},el("dt",{},t(key)),el("dd",{},number(n))))),
    el("section",{class:"section"},el("div",{class:"section-top"},el("h2",{},t("paths")),link([t("all"),arrow()],"#atlas","section-link")),
      el("div",{class:"cards"},lessons.slice(0,3).map(card))));
  disposeView=mountOffline(main,lang);
}
function startRound(lesson) {
  const done=new Set(profile.snapshot().completed);
  const pending=lesson.questions.filter(q=>!done.has(q.id));
  const candidates=pending.length?pending:lesson.questions;
  const previous=round?.lesson===lesson&&round.finished?round.questions:undefined;
  const offset=!pending.length&&previous?(candidates.indexOf(previous.at(-1))+1)%candidates.length:0;
  const picked=Array.from({length:Math.min(5,candidates.length)},(_,i)=>candidates[(i+offset)%candidates.length]);
  round={lesson,questions:picked,at:0,correct:false,wrong:new Set(),finished:false};
}
function game(id) {
  const lesson=lessons.find(item=>item.id===id);
  if(!lesson){main.append(el("h1",{},t("unknown")),link(t("openAtlas"),"#atlas","button"));return;}
  if(round?.lesson!==lesson) startRound(lesson);
  if(round.finished) {
    main.append(el("section",{class:"stage done-scene"},el("span",{class:"medal","aria-hidden":"true"},"✳"),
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
  main.append(el("div",{class:"game-shell"},link("← "+t("exit"),"#atlas","back"),
    el("section",{class:"stage"},el("div",{class:"game-top"},el("span",{class:"eyeline dark"},local(lesson.title)),el("span",{},t("step")+" "+number(round.at+1)+" "+t("of")+" "+number(round.questions.length))),
      el("div",{class:"meter","aria-hidden":"true"},round.questions.map((_,i)=>el("i",{class:i<=round.at?"on":""}))),
      el("h1",{},local(q.prompt)),choices,feedback),p.persistent?null:el("p",{role:"status"},t("nosave"))));
  displayAnswers();
}
function resolveResource(raw) {
  const url=new URL(raw,document.baseURI);
  if(!["https:","http:"].includes(url.protocol)) return null;
  return url.href;
}
function libraryRow(item) {
  const available=item.title?.[lang];
  const url="#room/"+encodeURIComponent(item.id);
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
  function draw() {
    tabs.replaceChildren(...["game","library","workshop"].map(key=>{
      const b=button(t(key),()=>{trackFilter="";selectedTab=key;limit=18;history.replaceState(null,"","#atlas/"+key);draw();tabs.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});},"tab");
      b.setAttribute("aria-pressed",String(key===selectedTab));return b;
    }));
    const rows=selectedTab==="game"?lessons:selectedTab==="library"?(trackFilter?library.filter(x=>x.track===trackFilter):library):workshops;
    const token=search.trim().normalize("NFKC").toLocaleLowerCase(lang);
    const matches=rows.filter(item=>[item.id,...Object.values(item.title||{}),...Object.values(item.trackTitle||{}),...Object.values(item.intro||{})].filter(Boolean).join(" ").normalize("NFKC").toLocaleLowerCase(lang).includes(token));
    const show=matches.slice(0,limit);
    result.replaceChildren(el("p",{class:"result-count",role:"status"},number(matches.length)+" "+t("results")));
    if(trackFilter)result.prepend(button(local(library.find(x=>x.track===trackFilter)?.trackTitle)+" ×",()=>go("atlas/library"),"tab"));
    if(!matches.length){result.append(el("p",{},t("nothing")));return;}
    if(selectedTab==="game") result.append(el("div",{class:"cards"},show.map(card)));
    else if(selectedTab==="library") result.append(el("div",{class:"list"},show.map(libraryRow)));
    else {
      result.append(el("p",{class:"subtle"},t("availability")),el("div",{class:"list"},show.map(item=>{
        const url=resolveResource(item.url);
        const first=el("div",{},el("small",{},t("langOrig")+" · "+item.language),link(local(item.title),url,"result-title"));
        return el("article",{class:"result-row"},first,link(arrow(),url,"go-icon"));
      })));
    }
    if(matches.length>limit)result.append(button(t("more"),()=>{const old=limit;limit+=30;draw();result.querySelectorAll(".result-title")[old]?.focus({preventScroll:true});},"button simple more"));
    for(const a of result.querySelectorAll(".go-icon")) a.setAttribute("aria-label",a.parentElement.querySelector(".result-title")?.textContent||t("atlas"));
  }
  input.addEventListener("input",()=>{search=input.value;limit=18;draw();});
  main.append(el("section",{class:"section atlas"},el("p",{class:"eyeline dark"},t("tag")),el("h1",{},t("atlas")),el("label",{class:"search"},el("span",{"aria-hidden":"true"},"⌕"),input),tabs,result));
  draw();
}
function profileView() {
  const state=profile.snapshot();
  const file=el("input",{type:"file",accept:".json,application/json",hidden:""});
  const status=el("p",{class:"profile-message",role:"status"},toast);
  const report=key=>{toast=t(key);status.textContent=toast;};
  file.addEventListener("change",async()=>{
    const chosen=file.files[0]; const epoch=profileEpoch;
    if(!chosen)return;
    try{
      if(chosen.size>1024*1024)throw Error();
      const text=await chosen.text(); if(epoch!==profileEpoch){report("ACCOUNT_CHANGED");return;}
      profile.importProgress(text,{legacyIds:libraryIds,validIds});
      toast=t("restored");render(false);
    }catch{report("invalid");}
  });
  const sign=button(t(busy?"connectPending":state.kind==="wallet"?"disconnect":"connect"),async()=>{
    if(busy)return;
    if(state.kind==="wallet"){profile.disconnect();toast="";render(false);return;}
    busy=true;toast="";render(false);
    try{await profile.connect(lang);}
    catch(e){toast=t(["NO_WALLET","REJECTED","ACCOUNT_CHANGED"].includes(e.code)?e.code:"walletFail");}
    finally{busy=false;if(view==="profile")render(false);}
  },"button violet");
  sign.disabled=busy;
  const back=button(t("backup"),()=>{
    const blob=new Blob([profile.exportProgress()],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:"gratis-lernen.json"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  },"button simple");
  const saved=profile.legacyCompleted({legacyIds:libraryIds}).filter(id=>!state.completed.includes(id));
  const allowedLegacy=saved.length?button(t("legacy")+" ("+number(saved.length)+")",()=>{
    profile.importProgress(JSON.stringify({schema:"gratis-lernen/progress/v1",completed:saved}),{validIds:setIds});toast=t("restored");render(false);
  },"button simple"):null;
  const cardHost=el("div",{});
  main.append(el("section",{class:"section profile-panel"},el("p",{class:"eyeline dark"},t(state.kind==="wallet"?"wallet":"guest")),el("h1",{},state.identity?.alias||t("local")),cardHost,
    el("div",{class:"score"},el("strong",{},number(state.completed.length)),el("span",{},t("saved"))),
    el("p",{},t("localHelp")),state.persistent?null:el("p",{role:"status"},t("nosave")),
    el("div",{class:"cta-row"},back,button(t("restore"),()=>file.click(),"button simple"),allowedLegacy,file),
    el("hr"),el("h2",{},t("wallet")),el("p",{},t("walletHelp")),sign,status));
  const disposeCard=mountProfileCard(cardHost,profile,lang,{legacyIds:libraryIds,validIds});
  const disposeOffline=mountOffline(main,lang);
  disposeView=()=>{disposeOffline();disposeCard?.();};
}
function render(focus=false) {
  disposeView?.();
  disposeView=null;
  const [page,id,sub] = route();
  view=page||"home";
  setChrome();main.replaceChildren();
  if(view==="atlas") {
    selectedTab=["game","library","workshop"].includes(id)?id:"game";
    trackFilter=selectedTab==="library"&&library.some(x=>x.track===sub)?sub:"";
    atlas();
  }
  else if(view==="read"){
    const item=library.find(x=>x.id===id);
    if(item)readLesson(main,item,sub,{el,button,link,t,local,lang,profile,focus});
    else main.append(el("h1",{},t("unknown")),link(t("openAtlas"),"#atlas","button"));
  }
  else if(view==="room"){
    const gameLesson=lessons.find(x=>x.id===id);
    const entry=gameLesson||library.find(x=>x.id===id);
    if(entry){
      disposeView=renderRoom(main,{lang,entry,
        onScreen:()=>go((gameLesson?"play/":"read/")+encodeURIComponent(id)),
        onExit:()=>go(gameLesson?"atlas/game":"atlas/library"),
        onTerminalComplete:task=>{if(roomTaskIds.has(task))profile.complete(task);}
      });
    }else main.append(el("h1",{},t("unknown")),link(t("openAtlas"),"#atlas","button"));
  }
  else if(view==="profile")profileView();
  else if(view==="play")game(id);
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
window.addEventListener("hashchange",()=>{toast="";limit=18;render(true);});
window.addEventListener("pageshow",e=>{if(e.persisted)render(false);});
render();

