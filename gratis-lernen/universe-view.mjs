import { mountUniverseFlight } from "./universe-flight.mjs";
import { mountUniverseStation, prepareStationMarks, stationMarks } from "./universe-station.mjs";

const searchWords = {
  de:["Lektion suchen","Titel oder Thema","Alle Lernangebote","Keine passende Station gefunden."],
  en:["Find a lesson","Title or subject","All learning activities","No matching station."],
  ar:["البحث عن درس","العنوان أو الموضوع","جميع الأنشطة التعليمية","لم يُعثر على محطة مطابقة."],
  ru:["Найти урок","Название или тема","Все занятия","Подходящая станция не найдена."]
};
const stationHash = id => "#atlas/station/"+encodeURIComponent(id);

// The flight owns the camera. Selection, notes and same-view history changes only
// move a small DOM control to the screen projection of the selected world point.
export function mountLearningSpace(section,{el,lang,groups,profile,trigger,remembered,announce}) {
  const words=searchWords[lang];
  const stations=new Map();
  const normalize=value=>value.normalize("NFKC").toLocaleLowerCase(lang);
  for (const group of groups) for (const station of group.stations) {
    const text=normalize([station.id,station.title,station.detail,group.title].join(" "));
    stations.set(station.id,{station,group,text});
  }
  const scene=el("div",{class:"atlas-scene"});
  const field=el("div",{class:"atlas-flight-host"});
  const dock=el("div",{class:"atlas-station-tools",hidden:""});
  const input=el("input",{type:"search",placeholder:words[1],"aria-label":words[0],autocomplete:"off"});
  const results=el("div",{class:"atlas-search-results"});
  const find=el("section",{class:"atlas-quick-search",id:"atlas-quick-search","aria-label":words[0],hidden:""},
    input,results,el("a",{href:"#atlas/all"},words[2]));
  scene.append(field,dock,find);
  section.append(scene);
  let live=true, stationId=null, anchor=null, disposeTools, flight;
  let state=profile.snapshot();
  const profileId=state.identity.id;

  function placeTools() {
    if (!anchor?.isConnected || dock.hidden) return;
    const frame=scene.getBoundingClientRect(), node=anchor.getBoundingClientRect();
    const w=dock.offsetWidth,h=dock.offsetHeight,pad=8,rtl=lang==="ar";
    const right=node.right-frame.left+pad, left=node.left-frame.left-w-pad;
    const fitsRight=right+w<=frame.width-pad, fitsLeft=left>=pad;
    let x,y;
    if (fitsRight || fitsLeft) {
      x=(rtl && fitsLeft) || !fitsRight ? left : right;
      y=node.top-frame.top+(node.height-h)/2;
    } else {
      x=(node.left+node.right)/2-frame.left-w/2;
      const below=node.bottom-frame.top+pad;
      y=below+h<=frame.height-pad ? below : node.top-frame.top-h-pad;
    }
    const bounded=(n,size,space)=>Math.round(Math.max(pad,Math.min(n,space-size-pad)));
    dock.style.transform="translate("+bounded(x,w,frame.width)+"px,"+bounded(y,h,frame.height)+"px)";
  }
  const resize=new ResizeObserver(placeTools);
  resize.observe(scene);
  resize.observe(dock);

  function closeTools(focus=false) {
    const oldAnchor=anchor;
    disposeTools?.();
    disposeTools=null;anchor=null;stationId=null;dock.hidden=true;
    flight?.clearSelection();
    if (focus && oldAnchor?.isConnected) oldAnchor.focus({preventScroll:true});
  }
  function hideSearch(focus=false) {
    find.hidden=true;
    trigger.setAttribute("aria-expanded","false");
    if (focus) trigger.focus({preventScroll:true});
  }
  function closeSelection(focus) {
    if (!stationId) return;
    closeTools(focus);
    // A clicked marker has a flight entry behind it. A shared deep link can open this tab directly.
    if (history.state?.fromUniverse) history.back();
    else history.replaceState(null,"","#atlas");
  }
  function openTools(station,node,focus) {
    hideSearch();
    if (stationId===station.id && !dock.hidden && anchor===node) return;
    disposeTools?.();
    stationId=station.id;
    anchor=node;
    dock.hidden=false;
    disposeTools=mountUniverseStation(dock,{el,lang,station,profile,focus,
      onBack:()=>closeSelection(true)});
    placeTools();
  }
  function choose(station,node,focus) {
    const hash=stationHash(station.id);
    if (location.hash!==hash) {
      if (stationId) history.replaceState(history.state,"",hash);
      else history.pushState({fromUniverse:true},"",hash);
    }
    openTools(station,node,focus);
  }
  flight=mountUniverseFlight(field,{el,lang,groups,fullscreenTarget:document.documentElement,
    marks:id=>stationMarks(profile,stations.get(id).station,state),
    selectStation:(station,node)=>choose(station,node,node?.matches(":focus-visible")),
    onTravel:()=>closeSelection(false),onFrame:placeTools
  });

  function flyTo(id,focus) {
    const row=stations.get(id);
    if (!row) return false;
    flight.focusStation(id);
    openTools(row.station,flight.anchorFor(id),focus);
    return true;
  }
  function search() {
    const query=normalize(input.value.trim());
    results.replaceChildren();
    if (!query) return;
    const terms=query.split(/\s+/u);
    let count=0;
    for (const row of stations.values()) {
      if (!terms.every(term=>row.text.includes(term))) continue;
      const target=el("button",{type:"button",click:()=>{
        flight.focusStation(row.station.id);
        choose(row.station,flight.anchorFor(row.station.id),true);
      }},el("strong",{dir:"auto"},row.station.title),el("small",{},row.group.title));
      results.append(target);
      if (++count===6) break;
    }
    if (!count) results.append(el("p",{role:"status"},words[3]));
  }
  function toggleSearch() {
    if (!find.hidden) {hideSearch(true);return;}
    if (stationId) closeSelection(false);
    find.hidden=false;trigger.setAttribute("aria-expanded","true");
    input.focus({preventScroll:true});
  }
  input.addEventListener("input",search);
  find.addEventListener("keydown",event=>{
    if (event.key==="Escape") {event.stopPropagation();hideSearch(true);}
    else if (event.key==="ArrowDown" && event.target===input) {
      event.preventDefault();results.querySelector("button")?.focus({preventScroll:true});
    }
  });
  const listeners=new AbortController();
  trigger.addEventListener("click",toggleSearch,{signal:listeners.signal});
  document.addEventListener("pointerdown",event=>{
    if (!find.hidden && !find.contains(event.target) && !trigger.contains(event.target)) hideSearch();
  },{signal:listeners.signal});

  function updateMarks(snapshot) {
    state=snapshot;flight.refresh();
    prepareStationMarks(profile,state).then(()=>{if(live)flight.refresh();}).catch(()=>{});
  }
  updateMarks(state);
  const unsubscribe=profile.subscribe(updateMarks);
  if (remembered?.profileId===profileId && remembered.pose) flight.restorePose(remembered.pose);
  return {
    lang,profileId,
    get selectedId(){return stationId;},
    syncRoute(id,focus=false) {
      if (!id) {if (stationId) closeTools(focus);return;}
      if (id===stationId) return;
      if (!flyTo(id,focus)) {closeTools();announce(words[3]);}
    },
    getLocation(){return {profileId,pose:flight.getPose()};},
    dispose(){
      live=false;listeners.abort();unsubscribe();resize.disconnect();disposeTools?.();flight.dispose();
    }
  };
}
