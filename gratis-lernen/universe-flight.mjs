const copy = {
  de: ["Lernuniversum", "Themenraum", "Vorherige Station", "Nächste Station", "Station betreten", "Systemprüfung bestanden", "Persönlich abgehakt", "Eigene Notiz", "Station", "Stationen", "Pfeiltasten oder horizontal wischen zum Fliegen. Planeten anklicken zum Anwählen. Mit Eingabe die gewählte Station betreten.", "Keine Stationen in diesem Raum."],
  en: ["Learning universe", "Subject area", "Previous station", "Next station", "Enter station", "System check passed", "Personally checked off", "Personal note", "Station", "Stations", "Use the arrow keys or swipe horizontally to fly. Click a planet to select it. Press Enter to open the selected station.", "There are no stations in this space."],
  ar: ["كون التعلّم", "المجال", "المحطة السابقة", "المحطة التالية", "ادخل المحطة", "اجتاز التحقق الآلي", "علّمتها بنفسي", "ملاحظة شخصية", "محطة", "المحطات", "استخدم مفاتيح الأسهم أو اسحب أفقياً للطيران. اضغط على كوكب لتحديده. اضغط على مفتاح الإدخال لفتح المحطة المحددة.", "لا توجد محطات في هذا الفضاء."],
  ru: ["Учебная вселенная", "Тематическая область", "Предыдущая станция", "Следующая станция", "Войти на станцию", "Системная проверка пройдена", "Личная отметка", "Личная заметка", "Станция", "Станции", "Летайте стрелками или горизонтальным свайпом. Нажмите на планету, чтобы выбрать её. Нажмите Enter, чтобы открыть станцию.", "В этом пространстве нет станций."]
};

const palettes = [
  [[15, 44, 71], [50, 124, 157], [151, 219, 211]],
  [[63, 24, 43], [172, 87, 67], [249, 191, 131]],
  [[30, 34, 79], [107, 95, 169], [216, 189, 225]],
  [[31, 59, 67], [104, 151, 128], [203, 221, 175]],
  [[61, 43, 61], [171, 120, 97], [246, 202, 159]],
  [[20, 46, 83], [75, 123, 187], [193, 221, 238]],
  [[54, 28, 63], [145, 85, 140], [231, 173, 191]],
  [[32, 52, 65], [102, 150, 152], [195, 220, 212]]
];
const TAU = Math.PI * 2;
const spacing = 15;
const approach = 21;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const lerp = (a, b, t) => a + (b - a) * t;
const markColors = {system:"#8afabd", personal:"#ff91d9", note:"#ffd18a"};
const planetTiles = new WeakMap();

function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Longitude and latitude are sampled on a sphere. Lighting and relief use the
// visible surface normal, so the terminator and the texture curve together.
function makePlanet(doc, kind) {
  const tile = doc.createElement("canvas");
  const size = tile.width = tile.height = 256;
  const context = tile.getContext("2d");
  const image = context.createImageData(size, size);
  const rng = randomStream(149 + kind * 7951);
  const lattice = Float32Array.from({length: 4096}, rng);
  const value = (x,y,z) => lattice[(Math.imul(x,71) ^ Math.imul(y,257) ^ Math.imul(z,991)) & 4095];
  const smooth = t => t * t * (3 - 2*t);
  function noise(x, y, z) {
    const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
    const u = smooth(x-a), v = smooth(y-b), w = smooth(z-c);
    const plane = k => lerp(lerp(value(a,b,k),value(a+1,b,k),u),lerp(value(a,b+1,k),value(a+1,b+1,k),u),v);
    return lerp(plane(c), plane(c+1), w);
  }
  const [low, mid, high] = palettes[kind];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px+.5-size/2)/(size/2-1), y = (py+.5-size/2)/(size/2-1);
      const length = x*x+y*y;
      if (length >= 1) continue;
      const z = Math.sqrt(1-length);
      const broad = noise(2.6*x + kind, 2.6*y, 2.6*z);
      const land = noise(6*x, 6*y+2*broad, 6*z);
      const grain = noise(22*x, 22*y+3*land, 22*z);
      let terrain = .5*broad+.33*land+.17*grain;
      if (kind % 3 === 1) {
        terrain += .17*Math.sin(24*(.30*x+.94*y+.13*z)+9*broad+2*land);
      } else {
        terrain += .12*Math.sin(8*land+3*broad+grain);
      }
      const tint = clamp((terrain-.26)*2.12,0,1)*2;
      const day = Math.max(0, -.62*x-.58*y+.52*z);
      const light = .12+.92*day**.78;
      const rim = (1-z)**3.6 * (.12+.75*day);
      const idx = (py*size+px)*4;
      for (let c=0;c<3;c++) {
        const albedo = tint<1 ? lerp(low[c],mid[c],tint) : lerp(mid[c],high[c],tint-1);
        image.data[idx+c] = light*albedo + rim*high[c] + (1-day)*[4,6,14][c];
      }
      image.data[idx+3] = 255*clamp((1-Math.sqrt(length))*size/2,0,1);
    }
  }
  context.putImageData(image,0,0);
  return tile;
}

function worldStation(station, group, groupIndex, index) {
  const angle = 2.40*index + 2.95;
  return {station, group, groupIndex, index, x: Math.cos(angle)*15.2,
    y:Math.sin(angle)*8.1, z:index*spacing, kind:(index + 2*groupIndex) % palettes.length};
}

export function mountUniverseFlight(host, {lang = "de", groups, selectStation, marks, el}) {
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const [name, groupLabel, backText, nextText, openText, systemText, personalText, noteText, stationText, stationsText, helpText, emptyText] = copy[lang] || copy.de;
  const fmt = new Intl.NumberFormat(lang);
  const spaces = groups.filter(group=>group.stations.length);
  const stations = [];
  const byId = new Map();
  const groupStarts = [];
  for (const [g,group] of spaces.entries()) {
    groupStarts.push(stations.length);
    for (const station of group.stations) {
      const entry = worldStation(station,group,g,stations.length);
      stations.push(entry);
      byId.set(station.id, entry);
    }
  }
  const root = el("section",{class:"universe-flight","aria-label":name});
  host.append(root);
  if (!stations.length) {
    root.append(el("p",{class:"uf-empty"},emptyText));
    return {dispose:()=>root.remove(),refresh(){},focusStation(){return false;}};
  }
  const button = (cls,label,text) => el("button",{type:"button",class:cls,"aria-label":label,title:label},text);
  const groupSelect = el("select",{class:"uf-groups","aria-label":groupLabel},
    spaces.map((group,i)=>el("option",{value:i},group.title)));
  const counter = el("span",{class:"uf-counter"});
  const toolbar = el("div",{class:"uf-top"},
    el("label",{class:"uf-group"},el("span",{class:"uf-orbit","aria-hidden":"true"}),el("span",{},groupLabel),groupSelect),
    counter);
  const canvas = el("canvas",{class:"uf-canvas","aria-hidden":"true"});
  const stage = el("div",{class:"uf-stage",tabindex:"0",role:"group","aria-label":name + ". " + helpText},canvas);
  const hint = {
    de:"Planeten anwählen · Mit ← → oder Wischen fliegen",
    en:"Select a planet · Fly with ← → or swipe",
    ar:"اختر كوكباً · انتقل بالأسهم أو بالسحب",
    ru:"Выберите планету · Летайте стрелками или свайпом"
  };
  stage.append(el("small",{class:"uf-help","aria-hidden":"true"},hint[lang] || hint.de));
  const previous = button("uf-step uf-prev",backText,"←");
  const next = button("uf-step uf-next",nextText,"→");
  const title = el("h2",{class:"uf-title",dir:"auto"});
  const detail = el("p",{class:"uf-detail",dir:"auto"});
  const badges = el("div",{class:"uf-marks"});
  const open = button("uf-enter",openText,openText);
  const nav = el("div",{class:"uf-nav"},previous,next);
  const info = el("div",{class:"uf-info"},el("div",{class:"uf-description"},el("div",{class:"uf-title-row"},title,badges),detail),el("div",{class:"uf-actions"},nav,open));
  root.append(toolbar,stage,info);
  const announcer = el("span",{class:"uf-sr",role:"status","aria-live":"polite","aria-atomic":"true"});
  root.append(announcer);

  const mq = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const controller = new win.AbortController();
  const listen = (target, type, fn, options={})=>target.addEventListener(type,fn,{...options,signal:controller.signal});
  const rng = randomStream(68431);
  const stars = Array.from({length:420},() => ({x:(rng()-.5)*410,y:(rng()-.5)*195,z:rng()*195,brightness:rng(),r:.35+rng()*.83}));
  const ctx = canvas.getContext("2d");
  if (!planetTiles.has(doc)) planetTiles.set(doc,new Map());
  const sprites = planetTiles.get(doc);
  const checks = new Map();
  let selected = 0, width = 0, height = 0, dpr = 1, frame = 0, disposed = false;
  let hits = [], journey = null;
  function eye(node) {
    return {x:node.x+6.6,y:node.y-.38,z:node.z-approach};
  }
  let camera = eye(stations[0]);
  function statusFor(node) {
    if (!checks.has(node.station.id)) checks.set(node.station.id,marks?.(node.station.id) || {});
    return checks.get(node.station.id);
  }
  function updatePanel(announce) {
    const target = stations[selected], state = statusFor(target);
    groupSelect.value = String(target.groupIndex);
    const count = fmt.format(selected+1)+" / "+fmt.format(stations.length);
    counter.textContent = stationsText+" · "+count;
    title.textContent = target.station.title;
    detail.textContent = target.station.detail || "";
    detail.hidden = !detail.textContent;
    badges.replaceChildren();
    for (const [key,label] of [["system",systemText],["personal",personalText],["note",noteText]]) {
      if (state[key]) badges.append(el("span",{class:"uf-badge uf-"+key,title:label,"aria-label":label},key==="note"?"✎":"✓",el("span",{class:"uf-sr"},label)));
    }
    previous.disabled = selected === 0;
    next.disabled = selected === stations.length-1;
    if (announce) announcer.textContent=stationText+" "+count+" · "+target.group.title+" · "+target.station.title;
  }
  function focusStation(id,{animate=false}={}) {
    const target = byId.get(id);
    if (!target || disposed) return false;
    const changed = selected !== target.index;
    selected = target.index;
    const goal = eye(target);
    if (animate && !mq?.matches && changed && width) {
      // Long jumps approach the chosen system locally, bounding travel and render work.
      const far = Math.abs(camera.z-goal.z)>4*spacing;
      const from = far ? {...goal,z:goal.z-spacing*1.6} : {...camera};
      journey = {from,goal,since:win.performance.now(),duration:far?590:490};
    } else {
      camera=goal;
      journey=null;
    }
    updatePanel(changed);
    schedule();
    return true;
  }
  function step(delta) {
    const target = stations[selected+delta];
    return target ? focusStation(target.station.id,{animate:true}) : false;
  }
  function enter() { selectStation(stations[selected].station); }
  listen(previous,"click",()=>step(-1));
  listen(next,"click",()=>step(1));
  listen(open,"click",enter);
  listen(groupSelect,"change",()=>focusStation(stations[groupStarts[Number(groupSelect.value)]].station.id,{animate:true}));
  listen(stage,"keydown",event=>{
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const rtl = lang === "ar";
    const directions = {ArrowDown:1,ArrowUp:-1,ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1};
    if (Object.hasOwn(directions,event.key)) {
      event.preventDefault();
      step(directions[event.key]);
    } else if (event.key==="Enter" || event.key===" ") {
      event.preventDefault();
      if (!event.repeat) enter();
    } else if (event.key==="Home" || event.key==="End") {
      event.preventDefault();
      focusStation(stations[event.key==="Home"?0:stations.length-1].station.id,{animate:true});
    }
  });
  let start=null, lastWheel=-Infinity;
  function pointerHit(event) {
    const rect=canvas.getBoundingClientRect();
    const x=event.clientX-rect.left, y=event.clientY-rect.top;
    return hits.find(h=>(Math.hypot(x-h.x,y-h.y)<Math.max(22,h.r+3)) ||
      (h.label && x>=h.label.x && x<=h.label.right && y>=h.label.y && y<=h.label.bottom));
  }
  listen(stage,"pointerdown",event=>{
    if (!event.isPrimary || event.button!==0) return;
    stage.focus({preventScroll:true});
    start={id:event.pointerId,x:event.clientX,y:event.clientY,from:{...camera},dragged:false};
    stage.setPointerCapture?.(event.pointerId);
  });
  function dragStep(dx) { return (dx<0?1:-1)*(lang==="ar"?-1:1); }
  function settle() {
    if (!start?.dragged) return;
    journey={from:{...camera},goal:eye(stations[selected]),since:win.performance.now(),duration:190};
    schedule();
  }
  listen(stage,"pointermove",event=>{
    if (start?.id===event.pointerId) {
      const dx=event.clientX-start.x,dy=event.clientY-start.y;
      if (Math.abs(dx)>9 && Math.abs(dx)>Math.abs(dy)*1.25) {
        start.dragged=true;
        stage.classList.add("uf-dragging");
        if (!mq?.matches) {
          journey=null;
          const target=stations[selected+dragStep(dx)] || stations[selected];
          const goal=eye(target);
          const mix=clamp(Math.abs(dx)/Math.max(85,width*.42),0,1);
          for (const axis of ["x","y","z"]) camera[axis]=lerp(start.from[axis],goal[axis],mix);
          schedule();
        }
      }
      return;
    }
    if (event.pointerType==="mouse") stage.classList.toggle("uf-pointing",!!pointerHit(event));
  });
  listen(stage,"pointercancel",()=>{
    settle();
    start=null;
    stage.classList.remove("uf-dragging");
  });
  listen(stage,"pointerup",event=>{
    if (!start || start.id!==event.pointerId) return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if (Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.25) {
      if (!step(dragStep(dx))) settle();
    } else if (start.dragged) {
      settle();
    } else if (Math.hypot(dx,dy)<12) {
      const hit=pointerHit(event);
      if (hit && hit.node.index!==selected) focusStation(hit.node.station.id,{animate:true});
    }
    start=null;
    stage.classList.remove("uf-dragging");
  });
  listen(stage,"wheel",event=>{
    if (doc.activeElement!==stage || event.ctrlKey || event.metaKey || Math.abs(event.deltaY)<2) return;
    const delta=Math.sign(event.deltaY);
    if (!stations[selected+delta]) return;
    event.preventDefault();
    if (win.performance.now()-lastWheel<310) return;
    step(delta);
    lastWheel=win.performance.now();
  },{passive:false});

  function render(time) {
    frame=0;
    if (disposed || !width || !height || !ctx) return;
    if (journey) {
      const t=clamp((time-journey.since)/journey.duration,0,1);
      const mix=mq?.matches ? 1 : t*t*(3-2*t);
      for (const axis of ["x","y","z"]) camera[axis]=lerp(journey.from[axis],journey.goal[axis],mix);
      if (mix>=1) journey=null;
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const focal=Math.min(width*.94,height*1.42);
    const horizontalScale=clamp(width/(height*2.15),.41,1);
    const vp={x:width*.52,y:height*.45};
    const visible=[];
    for (const s of stars) {
      const depth=((s.z-(camera.z+approach)*.75)%195+195)%195+2;
      const x=vp.x+(s.x-camera.x*.42)*focal/depth, y=vp.y+(s.y-camera.y*.42)*focal/depth;
      if (x<0 || y<0 || x>width || y>height) continue;
      const r=clamp(s.r*62/depth,.38,1.9);
      ctx.fillStyle="rgba(210,230,252,"+(.18+.65*s.brightness)+")";
      ctx.fillRect(x,y,r,r);
      if (s.brightness>.956 && depth<110) {
        ctx.fillStyle="rgba(200,225,249,.42)";
        ctx.fillRect(x-2*r,y+.25*r,5*r,.55*r);
        ctx.fillRect(x+.25*r,y-2*r,.55*r,5*r);
      }
    }
    const nearest=Math.max(0,Math.floor(camera.z/spacing));
    for (let i=nearest;i<Math.min(stations.length,nearest+12);i++) {
      const node=stations[i], depth=node.z-camera.z;
      if (depth<=3.4) continue;
      const scale=focal/depth;
      const x=vp.x+(node.x-camera.x)*scale*horizontalScale, y=vp.y+(node.y-camera.y)*scale;
      const r=scale*(i%4===0?2.98:2.63);
      if (x+r*2<-5 || x-r*2>width+5 || y+r<-5 || y-r>height+5) continue;
      visible.push({node,x,y,r,depth});
    }
    ctx.save();
    ctx.setLineDash([2,6]);
    for(let i=1;i<visible.length;i++) {
      const a=visible[i-1],b=visible[i];
      if(b.node.index!==a.node.index+1) continue;
      ctx.strokeStyle="rgba(159,201,223,"+Math.max(.06,.32-i*.036)+")";
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-Math.min(32,a.r*.43),b.x,b.y);
      ctx.stroke();
    }
    ctx.restore();
    for (let i=visible.length-1;i>=0;i--) {
      const planet=visible[i];
      drawBody(planet);
    }
    const labels=[];
    for (const planet of visible.filter(p=>p.node.index===selected).concat(visible.filter(p=>p.node.index!==selected))) {
      if (labels.length>=(width<520?3:5)) break;
      labelPlanet(planet,labels,visible);
    }
    hits=visible;
    if (journey) schedule();
  }
  function drawBody({node,x,y,r}) {
    const kind=node.kind, active=node.index===selected;
    if (!sprites.has(kind)) sprites.set(kind,makePlanet(doc,kind));
    const tint=palettes[kind][2].join(",");
    ctx.save();
    ctx.translate(x,y);
    const halo=ctx.createRadialGradient(0,0,r*.91,0,0,Math.max(1,r*1.44));
    halo.addColorStop(0,"rgba("+tint+",.22)");
    halo.addColorStop(.38,"rgba("+tint+",.045)");
    halo.addColorStop(1,"rgba("+tint+",0)");
    ctx.fillStyle=halo;
    ctx.fillRect(-r*1.5,-r*1.5,r*3,r*3);
    const ringed=kind%3===0 || kind===4;
    function ring(front) {
      ctx.save();
      ctx.rotate(kind===0?-.3:-.49);
      for (let j=0;j<7;j++) {
        const axis=r*(1.22+j*.095);
        ctx.strokeStyle="rgba("+tint+","+[.18,.38,.23,.48,.22,.35,.08][j]+")";
        ctx.lineWidth=Math.max(.6,r*(j===3?.041:.022));
        ctx.beginPath();
        ctx.ellipse(0,0,axis,axis*.24,0,front?0:Math.PI,front?Math.PI:TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
    if(ringed) ring(false);
    ctx.drawImage(sprites.get(kind),-r,-r,r*2,r*2);
    if(ringed) ring(true);
    if(active) {
      const haloR=r*1.16;
      ctx.strokeStyle="rgba(214,238,240,.66)";
      ctx.lineWidth=1;
      for (const a of [-1.52,.04,1.62,3.18]) {
        ctx.beginPath();
        ctx.arc(0,0,haloR,a,a+.13);
        ctx.stroke();
      }
    }
    const state=statusFor(node);
    const keys=Object.keys(markColors).filter(key=>state[key]);
    if(keys.length) {
      const size=clamp(r*.27,8,15);
      keys.forEach((key,i)=>{
        const markX=r*.61+(i-(keys.length-1)/2)*(size*1.67),markY=-r*.77;
        ctx.beginPath();ctx.arc(markX,markY,size*.84,0,TAU);
        ctx.fillStyle="#101725";ctx.fill();
        ctx.strokeStyle=markColors[key];ctx.lineWidth=1;ctx.stroke();
        ctx.fillStyle=markColors[key];ctx.font="bold "+size+"px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(key==="note"?"✎":"✓",markX,markY);
      });
    }
    ctx.restore();
  }
  function labelPlanet(p,labels,visible) {
    const active=p.node.index===selected;
    if (!active && p.r<7) return;
    const fontSize=active?14:12;
    ctx.save();
    ctx.font=(active?"600 ":"500 ")+fontSize+"px system-ui";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.direction=lang==="ar"?"rtl":"ltr";
    let title=p.node.station.title;
    const maxWidth=Math.min(active?280:180,width*(active?.69:.40));
    if (ctx.measureText(title).width>maxWidth) {
      const chars=Array.from(title);
      let lo=0,hi=chars.length;
      while(lo<hi) {
        const mid=Math.ceil((lo+hi)/2);
        if(ctx.measureText(chars.slice(0,mid).join("")+"…").width<=maxWidth) lo=mid;
        else hi=mid-1;
      }
      title=chars.slice(0,lo).join("")+"…";
    }
    const w=ctx.measureText(title).width+18,h=26;
    const x=clamp(p.x-w/2,5,width-5-w);
    const y=p.y+p.r*(active?1.27:1.04)+8;
    const box={x,y,right:x+w,bottom:y+h};
    const crowded=labels.some(b=>!(b.right+5<x || box.right+5<b.x || b.bottom+4<y || box.bottom+4<b.y)) ||
      visible.some(v=>v!==p && v.r>14 && Math.hypot(clamp(v.x,x,box.right)-v.x,clamp(v.y,y,box.bottom)-v.y)<v.r*.93);
    if (y<0 || box.bottom>height || (!active && crowded)) {ctx.restore();return;}
    p.label=box;labels.push(box);
    ctx.fillStyle=active?"rgba(9,24,38,.93)":"rgba(9,17,31,.81)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x,y,w,h,7);
    else ctx.rect(x,y,w,h);
    ctx.fill();
    if(active){ctx.strokeStyle="rgba(161,212,220,.49)";ctx.lineWidth=1;ctx.stroke();}
    ctx.fillStyle=active?"#e9faf8":"#c3d4e4";
    ctx.fillText(title,x+w/2,y+h/2);
    ctx.restore();
  }
  function schedule() {
    if (!disposed && !frame && ctx) frame=win.requestAnimationFrame(render);
  }
  function resize() {
    const rect=stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width=rect.width;height=rect.height;
    dpr=Math.min(2,win.devicePixelRatio || 1);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    schedule();
  }
  const observer=win.ResizeObserver ? new win.ResizeObserver(resize) : null;
  observer?.observe(stage);
  if (!observer) listen(win,"resize",resize);
  function refresh() { if (!disposed) {checks.clear();updatePanel(false);schedule();} }
  function dispose() {
    disposed=true;
    controller.abort();observer?.disconnect();win.cancelAnimationFrame(frame);
    checks.clear();root.remove();
  }
  refresh();
  resize();
  return {focusStation,refresh,dispose};
}
