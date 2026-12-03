// Starship Lab · Juri Janovski / HALVETH · HALVETH PIRL 2.0 where rights exist.
// Reference input scales, range states and portal projection are adapted from
// universum/app.js at 7bf6ccb768c21931ac07bb03a5df0bfe02e0066f.
// The original seeded star field, depth projection and renderer live in the
// sibling module. This adapter binds learning stations and virtualizes portals.
import {clamp, drawSpace, INITIAL_DEPTH, projectPoint, projectWorld, stars, STATION_SPACING} from "./universe-flight-space.mjs";

const copy = {
  de: {name:"Lernuniversum",stations:"Stationen",depth:"Flugtiefe",near:"In Sicht",next:"Vorwärtsfliegen",prev:"Zurückfliegen",full:"Vollbild",exit:"Vollbild verlassen",failed:"Vollbild konnte nicht geöffnet werden.",hint:"Scrollen oder wischen zum Fliegen · Seitlich ziehen zum Umsehen",keys:"W/S oder ↑/↓ fliegen. A/D oder ←/→ seitlich bewegen. Mit Tab eine Station wählen und mit Eingabe öffnen.",system:"Vom Lernsystem geprüft",personal:"Persönlicher Haken",note:"Eigene Notiz",empty:"Keine Lernstationen vorhanden."},
  en: {name:"Learning universe",stations:"Stations",depth:"Flight depth",near:"In view",next:"Fly forward",prev:"Fly back",full:"Full screen",exit:"Exit full screen",failed:"Full screen could not be opened.",hint:"Scroll or swipe to fly · Drag sideways to look around",keys:"Fly with W/S or ↑/↓. Move sideways with A/D or ←/→. Tab to a station and press Enter to open it.",system:"Verified by the learning system",personal:"Personal check mark",note:"Your note",empty:"There are no learning stations."},
  ar: {name:"كون التعلّم",stations:"المحطات",depth:"عمق الرحلة",near:"في مجال الرؤية",next:"تقدّم",prev:"تراجع",full:"ملء الشاشة",exit:"إنهاء ملء الشاشة",failed:"تعذّر فتح وضع ملء الشاشة.",hint:"مرّر للطيران · اسحب جانبياً لتغيير زاوية النظر",keys:"استخدم W/S أو ↑/↓ للطيران، و A/D أو ←/→ للتحرك جانبياً. اختر محطة بمفتاح Tab وافتحها بمفتاح الإدخال.",system:"أكّد نظام التعلّم الإتمام",personal:"علامة شخصية",note:"ملاحظتك",empty:"لا توجد محطات تعلّم."},
  ru: {name:"Учебная вселенная",stations:"Станции",depth:"Глубина полёта",near:"В поле зрения",next:"Вперёд",prev:"Назад",full:"На весь экран",exit:"Выйти из полноэкранного режима",failed:"Не удалось открыть полноэкранный режим.",hint:"Прокрутите или проведите, чтобы лететь · Тяните вбок для обзора",keys:"Летайте клавишами W/S или ↑/↓. Двигайтесь вбок с A/D или ←/→. Выбирайте станцию клавишей Tab и открывайте её клавишей Enter.",system:"Проверено учебной системой",personal:"Личная отметка",note:"Ваша заметка",empty:"Учебных станций пока нет."}
};
const courseGlyphs = {"course/computer":"⊞","course/fusion":"⋈","course/bash":"⌁","course/python":"λ"};
const glyphs = ["◇","⟐","✧","△","⊞","∑","⋈","∿","⌘","⊕","✦","□","ϟ","π","☷"];
const hues = [188,305,47,145,250,22,201,336,81,170,276];

export function mountUniverseFlight(host, {lang="de",groups,selectStation,marks,el,onTravel,onFrame,fullscreenTarget}) {
  const doc=host.ownerDocument, win=doc.defaultView;
  const w=copy[lang] || copy.de;
  const number=new Intl.NumberFormat(lang,{maximumFractionDigits:1});
  const controller=new win.AbortController();
  const listen=(target,type,fn,opts={})=>target.addEventListener(type,fn,{...opts,signal:controller.signal});
  const button=(cls,label,text)=>el("button",{type:"button",class:cls,title:label,"aria-label":label},text);
  const stations=[], byId=new Map();
  for (const [groupIndex,group] of groups.entries()) {
    for (const [localIndex,station] of group.stations.entries()) {
      const index=stations.length;
      const item={station,group,index,world:projectWorld(index),
        hue:hues[(groupIndex*3+localIndex)%hues.length],glyph:courseGlyphs[station.id] || glyphs[(groupIndex*3+localIndex)%glyphs.length]};
      stations.push(item);byId.set(station.id,item);
    }
  }
  const maxTravel=stations.length ? stations.at(-1).world.z-8 : 0;
  const root=el("section",{class:"universe-flight","aria-label":w.name});
  const canvas=el("canvas",{class:"uf-canvas","aria-hidden":"true"});
  const layer=el("div",{class:"uf-portals"});
  const depth=el("b",{class:"uf-depth",dir:"auto"}), near=el("b",{class:"uf-near",dir:"auto"});
  const shortControls={de:["Zurück","Vorwärts"],en:["Back","Forward"],ar:["تراجع","تقدّم"],ru:["Назад","Вперёд"]};
  const [backward,forward]=shortControls[lang] || shortControls.de;
  const previous=button("uf-prev",w.prev,[el("span",{"aria-hidden":"true"},"←"),el("span",{class:"uf-control-word"},backward)]);
  const next=button("uf-next",w.next,[el("span",{class:"uf-control-word"},forward),el("span",{"aria-hidden":"true"},"→")]);
  const full=button("uf-fullscreen",w.full,"⛶");
  full.setAttribute("aria-pressed","false");
  const announcement=el("span",{class:"uf-sr",role:"status","aria-live":"polite"});
  const counter=el("span",{class:"uf-count"},number.format(stations.length)+" "+w.stations);
  const status=el("div",{class:"uf-status"},
    el("div",{},el("span",{},w.depth),depth),
    el("div",{},el("span",{},w.near),near));
  const controls=el("div",{class:"uf-controls"},previous,next);
  const stage=el("div",{class:"uf-stage",tabindex:"0",role:"region","aria-label":w.name+". "+w.keys},
    canvas,el("div",{class:"uf-vignette","aria-hidden":"true"}),layer,
    el("div",{class:"uf-sight","aria-hidden":"true"},el("i")),
    el("div",{class:"uf-heading"},el("span",{},w.name),counter),
    full,status,el("small",{class:"uf-hint"},w.hint),controls,announcement);
  root.append(stage);
  host.append(root);
  if (!stations.length) stage.append(el("p",{class:"uf-empty"},w.empty));

  const motion=win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const scene={x:0,y:0,z:0,previousX:0,previousY:0,previousZ:0,reduced:!!motion?.matches,stars:stars(1150,3491)};
  const ctx=canvas.getContext("2d",{alpha:false});
  const nodes=new Map(),markCache=new Map(),keys=new Set(),pointers=new Map();
  let selected=null, nearest=null, width=0, height=0, pixelRatio=0, frameId=0, lastFrame=0;
  let disposed=false, pinchDistance=null, suppressClick=-Infinity, dirty=true;

  function statusFor(item) {
    if (!markCache.has(item.station.id)) markCache.set(item.station.id,marks?.(item.station.id) || {});
    return markCache.get(item.station.id);
  }
  function paintMarks(node,item) {
    const current=statusFor(item);
    const signature=[!!current.system,!!current.personal,!!current.note].join("/");
    if (node.dataset.marks===signature) return;
    node.dataset.marks=signature;
    const badges=node.querySelector(".uf-marks");
    badges.replaceChildren();
    const accessible=[item.station.title,item.group.title];
    for (const flag of ["system","personal","note"]) {
      if (!current[flag]) continue;
      badges.append(el("span",{class:"uf-badge uf-"+flag,title:w[flag],"aria-hidden":"true"},flag==="note"?"✎":"✓"));
      accessible.push(w[flag]);
    }
    node.setAttribute("aria-label",accessible.join(" · "));
  }
  function createNode(item) {
    const node=el("button",{type:"button",class:"uf-node","data-station-id":item.station.id,"data-form":item.index%3,
      "aria-haspopup":"dialog","aria-expanded":String(item===selected),title:item.station.title},
      el("span",{class:"uf-symbol","aria-hidden":"true"},item.glyph),
      el("span",{class:"uf-copy"},el("span",{class:"uf-kind",dir:"auto"},item.group.title),
        el("span",{class:"uf-node-title",dir:"auto"},item.station.title)),
      el("span",{class:"uf-marks"}));
    node.style.setProperty("--uf-hue",item.hue);
    paintMarks(node,item);
    nodes.set(item.station.id,node);
    layer.append(node);
    return node;
  }
  function anchorFor(id) { return nodes.get(id) || null; }
  function clearSelection() {
    if (selected) anchorFor(selected.station.id)?.setAttribute("aria-expanded","false");
    selected=null;
  }
  function activate(item,open=false) {
    const anchor=anchorFor(item.station.id);
    if (!anchor) return false;
    clearSelection();
    selected=item;
    anchor.setAttribute("aria-expanded","true");
    if (open) selectStation?.(item.station,anchor);
    return true;
  }
  listen(layer,"click",event=>{
    if (event.detail && win.performance.now()<suppressClick) return;
    const node=event.target.closest(".uf-node");
    if (node && byId.has(node.dataset.stationId)) activate(byId.get(node.dataset.stationId),true);
  });

  function reservation(item,p,compact,occupied) {
    const range=p.depth<34?"near":p.depth<76?"mid":"far";
    const dx=p.x-width/2,dy=p.y-height/2,len=Math.hypot(dx,dy) || 1;
    const minY=Math.min(56,height*.17),maxY=height-Math.min(96,height*.25);
    for (const state of range==="far"?["far"]:[range,"far"]) {
      const wide=state==="near"?(compact?146:236):state==="mid"?(compact?138:213):46;
      const tall=state==="near"?(compact?52:65):state==="mid"?(compact?48:53):43;
      const zoom=state==="near"?clamp(27/p.depth,.78,1.26)/.90:
        state==="mid"?clamp(43/p.depth,.61,.90)/.84:clamp(65/p.depth,.48,.68)/.60;
      const shifts=compact?[0,18,36,55,78,101]:[0,16,34,53];
      for (const shift of shifts) {
        const x=p.x+dx/len*shift,y=p.y+dy/len*shift;
        const left=x-wide*zoom/2,right=x+wide*zoom/2,top=y-tall*zoom/2,bottom=y+tall*zoom/2;
        if(left<4 || right>width-4 || top<minY || bottom>maxY) continue;
        if(occupied.some(b=>left<b.right+7 && right>b.left-7 && top<b.bottom+6 && bottom>b.top-6)) continue;
        const slot={x,y,wide,tall,left,right,top,bottom,state,zoom};
        occupied.push(slot);
        return slot;
      }
    }
    return null;
  }
  function updatePortals() {
    const compact=width<610;
    const first=clamp(Math.floor((scene.z-INITIAL_DEPTH)/STATION_SPACING),0,stations.length);
    const occupied=[],visible=new Set(), candidates=[];
    nearest=null;
    for (let i=first;i<stations.length && stations[i].world.z<scene.z+143;i++) {
      const item=stations[i];
      if (item===selected) candidates.unshift(item);
      else candidates.push(item);
    }
    // Keep portrait constellations readable on both axes with the same depth
    // and perspective lens. The camera, all star coordinates and travel persist.
    const verticalSpread=clamp(height/width*1.25,1,2.4);
    for (const item of candidates) {
      const point=item.world;
      const p=projectPoint(point.x,point.y,point.z,scene.x,scene.y,scene.z,width,height);
      if (!p) continue;
      p.y=height/2+(p.y-height/2)*verticalSpread;
      let place=reservation(item,p,compact,occupied);
      if (!place && item===selected) {
        // A selected world point may cross a screen edge after a resize. Keep
        // its true DOM anchor on that edge while a learner is editing the note.
        const edge={...p,x:clamp(p.x,28,width-28),y:clamp(p.y,85,Math.max(85,height-125))};
        place=reservation(item,{...edge,depth:100},compact,occupied);
      }
      if (!place) continue;
      const node=anchorFor(item.station.id) || createNode(item);
      visible.add(item.station.id);
      if (!nearest || item.index<nearest.index) nearest=item;
      node.dataset.range=place.state;
      node.style.left=place.x.toFixed(2)+"px";node.style.top=place.y.toFixed(2)+"px";
      node.style.width=place.wide+"px";node.style.height=place.tall+"px";
      node.style.setProperty("--uf-scale",place.zoom.toFixed(3));
      node.style.setProperty("--uf-depth-glow",clamp((155-p.depth)/110,.42,1).toFixed(2));
      node.style.zIndex=String(300-Math.round(p.depth));
    }
    for (const [id,node] of nodes) {
      if (visible.has(id)) continue;
      if (doc.activeElement===node) stage.focus({preventScroll:true});
      node.remove();nodes.delete(id);
    }
    depth.textContent=number.format(scene.z)+" / "+number.format(maxTravel);
    near.textContent=nearest?.station.title || "—";
    previous.disabled=scene.z===0;
    next.disabled=scene.z>=maxTravel;
    for (const [attr,value] of [["travel",scene.z],["cameraX",scene.x],["cameraY",scene.y]]) {
      stage.dataset[attr]=String(Number(value.toFixed(4)));
    }
  }
  function draw() {
    if (disposed || !width || !height) return;
    if (ctx) drawSpace(ctx,width,height,scene);
    updatePortals();
    scene.previousX=scene.x;scene.previousY=scene.y;scene.previousZ=scene.z;
    dirty=false;
    onFrame?.();
  }
  function resize() {
    if (disposed) return;
    const rect=stage.getBoundingClientRect();
    const nextWidth=Math.max(1,rect.width || win.innerWidth);
    const nextHeight=Math.max(1,rect.height || win.innerHeight);
    const ratio=Math.min(win.devicePixelRatio || 1,2);
    if (width===nextWidth && height===nextHeight && pixelRatio===ratio) return;
    width=nextWidth;height=nextHeight;pixelRatio=ratio;
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx?.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }
  function getPose() { return {x:scene.x,y:scene.y,z:scene.z}; }
  function restorePose(pose) {
    if (disposed || !pose || ![pose.x,pose.y,pose.z].every(Number.isFinite)) return false;
    clearSelection();
    scene.x=scene.previousX=clamp(pose.x,-24,24);
    scene.y=scene.previousY=clamp(pose.y,-18,18);
    scene.z=scene.previousZ=clamp(pose.z,0,maxTravel);
    draw();
    return true;
  }
  function focusStation(id) {
    const item=byId.get(id);
    if (!item || disposed) return false;
    if (!width || !height) resize();
    if (!anchorFor(id)) {
      const {x,y,z}=item.world;
      restorePose({x,y,z:z-31});
    }
    return activate(item);
  }
  function travel(dz,dx=0,dy=0) {
    if (![dz,dx,dy].every(Number.isFinite)) return;
    const x=clamp(scene.x+dx,-24,24),y=clamp(scene.y+dy,-18,18),z=clamp(scene.z+dz,0,maxTravel);
    if (scene.x===x && scene.y===y && scene.z===z) return;
    if (selected) {clearSelection();onTravel?.();}
    scene.x=x;scene.y=y;scene.z=z;
    dirty=true;schedule();
  }
  function frame(time) {
    frameId=0;
    const dt=lastFrame?clamp((time-lastFrame)/1000,0,.06):1/60;
    lastFrame=time;
    const pressed=(a,b)=>keys.has(a) || keys.has(b) ? 1:0;
    if (keys.size) travel((pressed("w","arrowup")-pressed("s","arrowdown"))*20*dt,
      (pressed("d","arrowright")-pressed("a","arrowleft"))*12*dt);
    if (dirty) draw();
    if (keys.size) schedule();
    else lastFrame=0;
  }
  function schedule() {
    if (!disposed && !frameId) frameId=win.requestAnimationFrame(frame);
  }
  const movementKeys=new Set(["w","s","a","d","arrowup","arrowdown","arrowleft","arrowright"]);
  listen(stage,"keydown",event=>{
    if(event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input,textarea,select,[contenteditable=true]")) return;
    const key=event.key.toLowerCase();
    if(movementKeys.has(key)){
      event.preventDefault();
      if (!event.repeat) {keys.add(key);schedule();}
    } else if((key==="enter" || key===" ") && event.target===stage && nearest) {
      event.preventDefault();activate(nearest,true);
    }
  });
  listen(win,"keyup",event=>keys.delete(event.key.toLowerCase()));
  listen(win,"blur",()=>{keys.clear();pointers.clear();pinchDistance=null;stage.classList.remove("uf-dragging");});
  listen(stage,"focusout",event=>{if (!stage.contains(event.relatedTarget)) keys.clear();});
  listen(previous,"click",()=>travel(-7));
  listen(next,"click",()=>travel(7));
  listen(stage,"wheel",event=>{
    if (event.ctrlKey || event.metaKey || event.target.closest("textarea,input,select,[role=dialog]")) return;
    event.preventDefault();
    const unit=event.deltaMode===1?16:event.deltaMode===2?height:1;
    travel(clamp(event.deltaY*unit*.035,-14,14),clamp(event.deltaX*unit*.019,-4,4));
  },{passive:false});
  listen(stage,"pointerdown",event=>{
    if (event.button!==0 || event.target.closest(".uf-controls,.uf-fullscreen,textarea,input,select,[role=dialog]")) return;
    suppressClick=-Infinity;
    const record={x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,dragged:false};
    pointers.set(event.pointerId,record);pinchDistance=null;
    if (!event.target.closest("button")) {stage.focus({preventScroll:true});stage.setPointerCapture?.(event.pointerId);}
  });
  listen(stage,"pointermove",event=>{
    const pointer=pointers.get(event.pointerId);
    if (!pointer) return;
    const dx=event.clientX-pointer.x, dy=pointer.y-event.clientY;
    pointer.x=event.clientX;pointer.y=event.clientY;
    if(pointers.size>1) {
      const [a,b]=[...pointers.values()];
      const dist=Math.hypot(a.x-b.x,a.y-b.y);
      if (pinchDistance!==null) travel(clamp((dist-pinchDistance)*.11,-7,7));
      pinchDistance=dist;
      a.dragged=b.dragged=true;
    } else {
      if(!pointer.dragged && Math.hypot(pointer.x-pointer.startX,pointer.y-pointer.startY)<4) return;
      pointer.dragged=true;
      travel(clamp(dy*.085,-6,6),clamp(-dx*.035,-4,4));
    }
    if (!stage.hasPointerCapture?.(event.pointerId)) stage.setPointerCapture?.(event.pointerId);
    stage.classList.add("uf-dragging");
  });
  function endDrag(event) {
    if (pointers.get(event.pointerId)?.dragged) suppressClick=win.performance.now()+190;
    pointers.delete(event.pointerId);pinchDistance=null;
    if (!pointers.size) stage.classList.remove("uf-dragging");
  }
  listen(stage,"pointerup",endDrag);listen(stage,"pointercancel",endDrag);
  listen(stage,"lostpointercapture",event=>{if(event.target===stage)endDrag(event);});
  const fullscreenElement=fullscreenTarget || doc.documentElement;
  full.hidden=!fullscreenElement.requestFullscreen && !doc.fullscreenElement;
  listen(full,"click",async()=>{
    try {
      if (doc.fullscreenElement) await doc.exitFullscreen();
      else await fullscreenElement.requestFullscreen();
    } catch {announcement.textContent=w.failed;}
  });
  listen(doc,"fullscreenchange",()=>{
    const active=!!doc.fullscreenElement;
    full.setAttribute("aria-pressed",String(active));
    full.setAttribute("aria-label",active?w.exit:w.full);
    full.title=active?w.exit:w.full;
    resize();
  });
  if (motion) listen(motion,"change",()=>{scene.reduced=motion.matches;dirty=true;schedule();});
  const observer=win.ResizeObserver?new win.ResizeObserver(resize):null;
  if (observer) observer.observe(stage);
  else listen(win,"resize",resize);
  function refresh() {
    if (disposed) return;
    markCache.clear();
    for (const [id,node] of nodes) paintMarks(node,byId.get(id));
  }
  function dispose() {
    disposed=true;controller.abort();observer?.disconnect();win.cancelAnimationFrame(frameId);
    pointers.clear();keys.clear();nodes.clear();markCache.clear();root.remove();
  }
  resize();
  return {dispose,refresh,focusStation,anchorFor,clearSelection,getPose,restorePose};
}
