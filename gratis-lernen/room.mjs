// Walkable, locally drawn learning room and a virtual, read-only practice console.
import { mountCopy } from "./campus-tools.mjs";
import { lessonSound } from "./lesson-sound.mjs";
import { mountGeneralEntrance, mountScenarioRoom } from "./room-scenarios.mjs";
const T=(de,en,ar,ru)=>({de,en,ar,ru});
const circuitText={
  station:T('Signalweiche','Signal router','موزّع الإشارات','Коммутатор'),
  power:T('Signal senden','Send signal','أرسل الإشارة','Подать сигнал'),
  next:T('Nächstes Schaltziel','Next switching task','الوجهة التالية للإشارة','Следующая цель для сигнала'),
  lesson:T('Weiter zur Lektion','Continue to the lesson','تابع إلى الدرس','Перейти к уроку'),
  back:T('Zurück in den Raum','Return to the room','العودة إلى الغرفة','Вернуться в отсек'),
  weight:T('Stellenwert','Bit weight','قيمة الخانة','Вес разряда'),
  sent:T('Aktiver Ausgang','Active output','المخرج النشط','Активный выход'),
  wrong:T('Ändere die Schalter, bis ihre Summe dem gewünschten Ausgang entspricht.','Adjust the switches until their sum matches the requested output.','اضبط المفتاحين حتى يساوي مجموعهما رقم المخرج المطلوب.','Переключите разряды так, чтобы сумма совпала с номером нужного выхода.'),
  correct:T('Ziel erreicht.','Signal delivered.','وصلت الإشارة إلى الوجهة المطلوبة.','Сигнал доставлен.'),
  guide:T('Schalter links zählt 2, rechts 1. Sende die Summe an den gewünschten Ausgang.','The left switch adds 2, the right adds 1. Send their sum to the requested output.','قيمة المفتاح الأيسر ٢ والأيمن ١. أرسل مجموعهما إلى المخرج المطلوب.','Левый переключатель добавляет 2, правый — 1. Подайте сумму на нужный выход.'),
  outputs:[T('Ruhe','Idle','سكون','Покой'),T('Lampe','Lamp','المصباح','Лампа'),T('Lüfter','Fan','المروحة','Вентилятор'),T('Innentor','Inner gate','البوابة الداخلية','Внутренние ворота')],
  goals:[T('Schalte den Lüfter an Ausgang 2 ein.','Start the fan on output 2.','شغّل المروحة على المخرج ٢.','Включите вентилятор на выходе 2.'),T('Beleuchte die Schleuse über Ausgang 1.','Light the airlock using output 1.','أضئ غرفة العبور عبر المخرج ١.','Включите свет в шлюзе через выход 1.'),T('Öffne das Innentor über Ausgang 3.','Open the inner gate using output 3.','افتح البوابة الداخلية عبر المخرج ٣.','Откройте внутренние ворота через выход 3.')]
};
export const signalCircuitTaskId='room-signal-route';
const circuitGoals=[2,1,3];
export function circuitSignal(stage,high,low){
  if(!Number.isInteger(stage)||stage<0||stage>=circuitGoals.length||typeof high!=='boolean'||typeof low!=='boolean')throw TypeError('Invalid signal circuit state');
  const output=2*Number(high)+Number(low);
  return {output,correct:output===circuitGoals[stage]};
}
const phrases={
  unavailable:T('Der Raum ist nicht verfügbar. Öffne die Lektion direkt oder lade die Seite neu.',
    'Room unavailable. Open the lesson directly or reload the page.',
    'الغرفة غير متاحة. افتح الدرس مباشرة أو أعد تحميل الصفحة.',
    'Комната недоступна. Откройте урок напрямую или перезагрузите страницу.'),
  door:T('Schleuse öffnen','Open airlock','افتح البوابة','Открыть шлюз'),
  exit:T('Raum verlassen','Leave room','مغادرة الغرفة','Выйти из комнаты'),
  screen:T('Lernbildschirm öffnen','Open learning screen','فتح شاشة الدرس','Открыть учебный экран'),
  station:T('Zum Bildschirm gehen','Walk to the screen','التوجّه إلى الشاشة','Подойти к экрану'),
  console:T('Befehle üben','Practise commands','تدرّب على الأوامر','Потренироваться с командами'),
  direct:T('Direkt zur Lektion','Go straight to the lesson','الانتقال مباشرة إلى الدرس','Сразу к уроку'),
  expand:T('Raum vergrößern','Enlarge room','تكبير الغرفة','Развернуть комнату'),
  restore:T('Ansicht verkleinern','Restore view','استعادة حجم العرض','Свернуть вид'),
  cancel:T('Kamerafahrt abbrechen','Cancel camera move','إلغاء حركة الكاميرا','Отменить движение камеры'),
  quiet:T('Bewegungsarme Ansicht','Reduced-motion view','عرض بحركة مخفّفة','Режим без плавных движений'),
  controls:T('W/S vor und zurück · A/D seitwärts · Pfeile links/rechts drehen · E am Bildschirm','W/S forward and back · A/D sideways · left/right arrows turn · E at the screen','W/S للأمام والخلف · A/D للجانبين · السهمان للدوران · E عند الشاشة','W/S вперёд и назад · A/D в стороны · стрелки влево/вправо поворачивают · E у экрана'),
  scene:T('Begehbarer Lernraum','Walkable learning room','غرفة تعليمية للتجوّل','Учебная комната для прогулки'),
  near:T('Bildschirm in Reichweite','Screen within reach','الشاشة في المتناول','Экран рядом'),
  approach:T('Der Bildschirm steht an der Stirnwand.','The screen is on the far wall.','الشاشة على الجدار المقابل.','Экран находится у дальней стены.'),
  walk:T('Vorwärts','Forward','تقدّم','Вперёд'),back:T('Zurück','Back','تراجع','Назад'),left:T('Links drehen','Turn left','استدر لليسار','Повернуть влево'),right:T('Rechts drehen','Turn right','استدر لليمين','Повернуть вправо'),
  run:T('Ausführen','Run','تنفيذ','Выполнить'),close:T('Übung schließen','Close exercise','أغلق التمرين','Закрыть упражнение'),
  sandbox:T('Virtueller Übungsordner','Virtual practice folder','مجلد تدريب افتراضي','Виртуальная учебная папка'),
  hint:T('Befehle ansehen','Show commands','عرض الأوامر','Посмотреть команды'),
  input:T('Befehl oder Code eingeben','Enter a command or code','أدخل أمرًا أو شيفرة','Введите команду или код'),
  bad:T('Dieser Ausdruck gehört nicht zur Übungsumgebung.','This expression is outside the practice environment.','هذا التعبير خارج نطاق بيئة التدريب.','Это выражение не входит в учебную среду.'),
  done:T('Aufgabe gelöst.','Task solved.','اكتملت المهمة.','Задача решена.'),
  retry:T('Der Befehl wurde gelesen. Das Lernziel steht noch aus.','Command read. The task is still open.','تمت قراءة الأمر، والهدف لم يتحقق بعد.','Команда обработана. Задача ещё не выполнена.'),
  next:T('Nächste Übung','Next exercise','التمرين التالي','Следующее упражнение'),
  work:T('Konsole','Console','الطرفية','Консоль'),
  open:T('Öffnen','Open','افتح','Открыть'),
  code:T('Code','Code','شيفرة','Код')
};
const tasks=[
  {id:'room-bash-list',mode:'Bash',ask:T('Gib den Bash-Befehl ein, der die Dateinamen im Übungsordner auflistet.','Enter the Bash command that lists filenames in the practice folder.','اكتب أمر باش الذي يعرض أسماء الملفات في مجلد التدريب.','Введите команду Bash, которая выводит имена файлов в учебной папке.'),action:'list'},
  {id:'room-bash-read',mode:'Bash',ask:T('Gib den Inhalt von orbit.txt mit einem Bash-Befehl aus.','Type the Bash command that prints the contents of orbit.txt.','اكتب أمر باش الذي يعرض محتوى orbit.txt.','Введите команду Bash для вывода содержимого orbit.txt.'),action:'read'},
  {id:'room-bash-count',mode:'Bash',ask:T('Zähle mit wc die Zeilen von orbit.txt. Ergänze Option und Dateinamen.','Count the lines in orbit.txt with wc. Fill in the option and filename.','عُدّ أسطر orbit.txt باستخدام wc. أكمل الخيار واسم الملف.','Посчитайте строки orbit.txt с помощью wc. Дополните команду ключом и именем файла.'),action:'lines'},
  {id:'room-js-index',mode:'JavaScript',ask:T('Schreibe den Ausdruck für den dritten Listeneintrag. Der Index beginnt bei 0.','Type the expression for the third list item. Indices start at 0.','اكتب تعبير العنصر الثالث في القائمة. تبدأ الفهارس من 0.','Введите выражение для третьего элемента списка. Индексы начинаются с 0.'),action:'index'}
];
export const terminalTaskIds=Object.freeze(tasks.map(t=>t.id));
const virtualFiles=Object.freeze({'mission.txt':'HALVETH\n','orbit.txt':'A\nB\nC\n'});
export function evaluateRoomCommand(source,taskId) {
  const task=tasks.find(t=>t.id===taskId);
  if(!task||typeof source!=='string'||source.length>96) return {accepted:false,solved:false};
  const text=source.trim();let action,output;
  if(task.mode==='JavaScript') {
    const m=/^values\s*\[\s*([0-2])\s*\]\s*;?$/.exec(text);
    if(!m) return {accepted:false,solved:false};
    output=String([7,13,21][Number(m[1])]);action=m[1]==='2'?'index':'other-index';
  }else{
    const words=text.split(/\s+/);
    const has=(name,n)=>words[0]===name&&words.length===n;
    if(has('pwd',1)){output='/campus';action='pwd';}
    else if(has('ls',1)||(has('ls',2)&&words[1]==='.')){output=Object.keys(virtualFiles).join('\n');action='list';}
    else if(has('cat',2)&&Object.hasOwn(virtualFiles,words[1])){output=virtualFiles[words[1]].trimEnd();action=words[1]==='orbit.txt'?'read':'other-read';}
    else if(has('wc',3)&&words[1]==='-l'&&Object.hasOwn(virtualFiles,words[2])){output=(virtualFiles[words[2]].match(/\n/g)||[]).length+' '+words[2];action=words[2]==='orbit.txt'?'lines':'other-lines';}
    else return {accepted:false,solved:false};
  }
  return {accepted:true,solved:action===task.action,output};
}

const start=()=>({x:0,z:1.55,angle:0});
const within=(lo,v,hi)=>Math.max(lo,Math.min(v,hi));
export function moveInRoom(pos,forward,side,turn,delta) {
  const dt=within(0,delta,0.12), rotation=turn*dt*1.65, angle=pos.angle+rotation;
  // Integrate the rotating velocity over this frame, including a simultaneous turn and step.
  const mid=pos.angle+rotation/2;
  const scale=(rotation===0?1:Math.sin(rotation/2)/(rotation/2))/Math.max(Math.hypot(forward,side),1);
  const dx=(Math.sin(mid)*forward+Math.cos(mid)*side)*scale;
  const dz=(Math.cos(mid)*forward-Math.sin(mid)*side)*scale;
  return {x:within(-3.05,pos.x+dx*3.1*dt,3.05),z:within(0.8,pos.z+dz*3.1*dt,10.8),angle};
}
const nearScreen=p=>Math.hypot(p.x,p.z-11.35)<2.6;
const geometry=[];
function quad(points,colour,stroke=null){geometry.push({p:points,colour,stroke});}
function floor(x,z,X,Z,y,colour,stroke){quad([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],colour,stroke);}
function wall(x,z,X,Z,y,Y,colour,stroke){quad([[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],colour,stroke);}
function box(x,y,z,X,Y,Z,front,side,top){
  wall(x,z,X,z,y,Y,front);wall(x,Z,X,Z,y,Y,front);
  wall(x,z,x,Z,y,Y,side);wall(X,z,X,Z,y,Y,side);floor(x,z,X,Z,Y,top);
}
// Static world geometry. Floor and ceiling panels and wall ribs all occupy
// world coordinates: changes in viewpoint have real perspective parallax.
for(let z=0;z<12;z++)for(let x=-4;x<4;x++){
  floor(x,z,x+1,z+1,0,(x+z)%2?'#414840':'#454c43','#242c28');
  floor(x,z,x+1,z+1,4.2,(x+z)%2?'#3b4039':'#353b34','#232923');
}
for(const side of [-1,1]) {
  const x=side*4;
  for(let z=0;z<12;z+=2){
    wall(x,z,x,z+2,0,4.2,'#43483f','#282e29');
    wall(x-side*.03,z+.13,x-side*.03,z+1.87,.45,2.95,'#545a4d','#252b25');
    wall(x-side*.05,z+.19,x-side*.05,z+1.82,.64,.76,'#272e29');
    wall(x-side*.06,z+.35,x-side*.06,z+1.68,2.59,2.67,'#bba46f');
    wall(x-side*.1,z+.2,x-side*.1,z+1.8,3.68,3.76,'#f8e8ab');
    for(let i=0;i<4;i++){const t=z+.31+i*.36;wall(x-side*.1,t,x-side*.1,t+.11,.96,1.08,'#35392f');}
    const left=side<0?-4:3.58;box(left,0,z,left+.42,4.12,z+.19,'#373c32','#6e7362','#898b77');
  }
  floor(side*2.7,.1,side*2.66,11.86,.008,'#d7c58a');
  for(let z=1;z<11;z+=2)floor(side*2.54,z,side*2.47,z+.55,.009,'#ada078');
}
wall(-4,0,4,0,0,4.2,'#42463d','#252b26');
wall(-4,12,4,12,0,4.2,'#515447','#252b26');
for(let z=2;z<12;z+=3) {
  box(-4,3.85,z,4,4.1,z+.22,'#616456','#373d33','#343932');
  floor(-1.35,z+.3,1.35,z+.51,4.10,'#fff2c9');
}
box(-2.39,.86,11.70,2.39,3.31,11.95,'#222b25','#48705c','#788373');
wall(-2.2,11.67,2.2,11.67,1.04,3.13,'#153e37','#a1bba4');
for(let i=0;i<9;i++)wall(-2.15,11.659,2.15,11.659,1.1+i*.23,1.108+i*.23,'#21463e');
// The terminal plinth at the far wall.
box(-.83,0,11.38,.83,.91,11.83,'#48544c','#323d34','#98a492');
for(let z=2;z<11;z+=2){
  floor(-.10,z,.10,z+.52,.014,'#bbb594');
}
// Shared vertices are transformed once per camera frame.
const vertices=[],vertexIds=new Map();
for(const face of geometry){
  face.indices=face.p.map(point=>{
    const key=point.join(',');
    if(!vertexIds.has(key)){vertexIds.set(key,vertices.length);vertices.push(point);}
    return vertexIds.get(key);
  });
}
export function roomCanvasSize(cssWidth,cssHeight,devicePixelRatio=1){
  if(!(Number.isFinite(cssWidth)&&cssWidth>0&&Number.isFinite(cssHeight)&&cssHeight>0))return {width:1,height:1};
  const dpr=Number.isFinite(devicePixelRatio)&&devicePixelRatio>0?devicePixelRatio:1;
  const scale=Math.min(dpr,2,4096/Math.max(cssWidth,cssHeight),Math.sqrt(2400000/cssWidth/cssHeight));
  return {width:Math.max(1,Math.floor(cssWidth*scale)),height:Math.max(1,Math.floor(cssHeight*scale))};
}
const focalLength=(w,h)=>Math.min(w*.73,h*1.05);
function screenCamera(w,h){
  const focus=focalLength(w,h);
  const distance=Math.min(4.4*focus/w,2.09*focus/h)/1.02;
  return {x:0,z:11.67-distance,angle:0,eye:2.085,horizon:.5};
}
function cameraBetween(from,to,fraction){
  const t=fraction*fraction*(3-2*fraction),mix=(a,b)=>a+(b-a)*t;
  const turn=Math.atan2(Math.sin(to.angle-from.angle),Math.cos(to.angle-from.angle));
  return {x:mix(from.x,to.x),z:mix(from.z,to.z),angle:from.angle+turn*t,
    eye:mix(from.eye??1.6,to.eye??1.6),horizon:mix(from.horizon??.45,to.horizon??.45)};
}
function drawScene(ctx,canvas,pos,label,signal) {
  const w=canvas.width,h=canvas.height;
  if(!w||!h)return;
  ctx.fillStyle='#242d29';ctx.fillRect(0,0,w,h);
  const sin=Math.sin(pos.angle),cos=Math.cos(pos.angle);
  const focus=focalLength(w,h),eye=pos.eye??1.6,midY=h*(pos.horizon??.45);
  const transform=([x,y,z])=>[(x-pos.x)*cos-(z-pos.z)*sin,y-eye,(x-pos.x)*sin+(z-pos.z)*cos];
  const project=([x,y,z])=>[w/2+x*focus/z,midY-y*focus/z];
  const view=vertices.map(transform);
  // Faces whose four vertices are outside the same plane are invisible.
  const planes=view.map(([x,y,z])=>(z<=.09?1:0)|(x*focus< -w/2*z?2:0)|(x*focus>w/2*z?4:0)|
    (y*focus>midY*z?8:0)|(y*focus<(midY-h)*z?16:0));
  const faces=[];
  for(const f of geometry) {
    const [a,b,c,d]=f.indices;
    if(planes[a]&planes[b]&planes[c]&planes[d])continue;
    const p=[view[a],view[b],view[c],view[d]];
    let clipped=p;
    if((planes[a]|planes[b]|planes[c]|planes[d])&1){
      clipped=[];
      for(let i=0;i<p.length;i++){
        const u=p[i],v=p[(i+1)%p.length],ui=u[2]>.09,vi=v[2]>.09;
        if(ui)clipped.push(u);
        if(ui!==vi){const m=(.09-u[2])/(v[2]-u[2]);clipped.push([u[0]+m*(v[0]-u[0]),u[1]+m*(v[1]-u[1]),.09]);}
      }
    }
    if(clipped.length<3)continue;
    faces.push({depth:clipped.reduce((sum,v)=>sum+v[2],0)/clipped.length,p:clipped.map(project),f});
  }
  faces.sort((a,b)=>b.depth-a.depth);
  for(const {p,f} of faces){
    ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();
    ctx.fillStyle=f.colour;ctx.fill();if(f.stroke){ctx.strokeStyle=f.stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  const anchor=transform([0,2.19,11.64]);
  // The text is painted only when its plate is in front of the camera.
  if(anchor[2]>.25 && Math.cos(pos.angle)>.34){
    const [x,y]=project(anchor);
    ctx.save();ctx.translate(x,y);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d9f9cb';
    const em=focus*.24/anchor[2];ctx.font='600 '+em+'px system-ui, sans-serif';ctx.fillText('HALVETH',0,-.55*em);
    ctx.font='500 '+em*.64+'px system-ui, sans-serif';ctx.fillText(label,0,em*.95,focus*3.6/anchor[2]);ctx.restore();
    if(signal!==null){
      for(let i=0;i<4;i++){
        const lamp=transform([-.63+i*.42,1.69,11.63]);
        if(lamp[2]<=.25)continue;
        const [lx,ly]=project(lamp),r=Math.max(1,.052*focus/lamp[2]);
        ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);ctx.fillStyle=i===signal?'#ffd77c':'#566c5d';ctx.fill();
      }
    }
  }
  const shade=ctx.createRadialGradient(w/2,h*.45,h*.1,w/2,h*.48,Math.max(w,h)*.69);
  shade.addColorStop(0,'rgba(9,16,13,0)');shade.addColorStop(1,'rgba(9,16,13,.48)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  if(anchor[2]<.25||cos<.34)return null;
  const plate=[[-2.2,1.04,11.67],[2.2,1.04,11.67],[2.2,3.13,11.67],[-2.2,3.13,11.67]].map(transform);
  return plate.every(v=>v[2]>.09)?plate.map(project):null;
}

export function drawClassroomBackdrop(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  if(ctx)drawScene(ctx,canvas,{x:0,z:4.85,angle:0},'',null);
}

export function renderRoom(container,{lang='de',entry,onScreen,onExit,onTerminalComplete,position=null}) {
  const d=container.ownerDocument, w=d.defaultView, L=k=>phrases[k][lang]||phrases[k].de;
  const title=typeof entry.title==='string'?entry.title:(entry.title[lang]||entry.title.de);
  const scenario=mountScenarioRoom(container,{lang,entry,onScreen,onExit});
  if(scenario)return scenario;
  const circuitEnabled=['arrival','binary'].includes(entry.id);
  if(!circuitEnabled)return mountGeneralEntrance(container,{lang,entry,onScreen,onExit});
  const C=key=>circuitText[key][lang]||circuitText[key].en;
  const loc=word=>word[lang]||word.en;
  let high=false,low=false,stage=0,output=0,stageSolved=false,screenPolygon=null;
  const scope=new w.AbortController(),opt={signal:scope.signal};
  const motion=w.matchMedia?.('(prefers-reduced-motion: reduce)');
  let disposed=false,leaving=false,frame=null,last=null,opened=false,quiet=motion?.matches||false;
  let flight=null,expanded=false,fullscreenSeen=false,mutedSiblings=[];
  let p=position?{...position}:start(),taskIndex=0,solved=false;
  const held=new Set(),pointerKeys=new Map();
  const el=(name,attrs={},...children)=>{
    const n=d.createElement(name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    for(const c of children)n.append(c);return n;
  };
  const button=(label,fn,cls='room-button')=>{
    const b=el('button',{type:'button',class:cls},label);b.addEventListener('click',fn,opt);return b;
  };
  const root=el('section',{class:'campus-room','aria-label':L('scene')});
  const enlarge=button(L('expand'),toggleSize);
  enlarge.setAttribute('aria-pressed','false');
  const top=el('div',{class:'room-top'},button('← '+L('exit'),()=>leave(onExit)),el('h1',{},title),enlarge,button(L('direct'),finishLesson));
  const scene=el('div',{class:'room-viewport'}), canvas=el('canvas',{'aria-label':L('scene'),tabindex:'0'});
  const cancel=button(L('cancel'),()=>cancelFlight(true),'room-button room-cancel');
  cancel.hidden=true;
  const circuitPanel=el('section',{class:'signal-panel','aria-label':C('station')});circuitPanel.hidden=true;
  // Keep the drawing surface measurable, even if the room stylesheet fails.
  canvas.style.visibility='hidden';
  canvas.inert=true;
  let ctx;
  try { ctx=canvas.getContext('2d',{alpha:false}); } catch { ctx=null; }
  const label=el('span',{class:'room-status',role:'status'}),intro=el('p',{class:'room-instructions'},L('controls'));
  const doorPanel=side=>{
    const face=el('div',{class:'room-armour'},el('span',{class:'room-bolts'}),el('i',{class:'room-vents'}));
    return el('div',{class:'room-door '+side,'aria-hidden':'true'},face);
  };
  const release=button('',openAirlock,'room-release');
  release.disabled=true;
  release.setAttribute('aria-label',L('door'));release.append(el('span',{'aria-hidden':'true',class:'release-lamp'}),el('strong',{},L('door')));
  const gate=el('div',{class:'room-airlock'},el('div',{class:'room-frame'},doorPanel('port'),doorPanel('starboard'),el('i',{class:'room-locking-bars','aria-hidden':'true'})),release);
  const actions=el('div',{class:'room-actions'});
  const walkButton=button(L('station'),()=>approach('station'));
  const enterButton=button(L('screen'),()=>approach('lesson'),'room-button room-primary');
  const circuitButton=button(C('station'),openCircuit,'room-button room-primary');
  circuitButton.hidden=true;
  const bench=button(L('console'),openConsole);
  const quietCheck=el('input',{type:'checkbox'});quietCheck.checked=quiet;
  const quietLabel=el('label',{class:'room-quiet'},quietCheck,' '+L('quiet'));
  function setQuiet(value){
    quiet=value;quietCheck.checked=quiet;root.classList.toggle('quiet',quiet);stop();
    if(quiet&&flight)finishFlight();
  }
  quietCheck.addEventListener('change',()=>setQuiet(quietCheck.checked),opt);
  motion?.addEventListener?.('change',e=>setQuiet(e.matches),opt);
  const nav=el('div',{class:'room-controls','aria-label':L('controls')});
  const directions=[['ArrowLeft','↶','left'],['KeyW','▲','walk'],['KeyS','▼','back'],['ArrowRight','↷','right']];
  const commandPanel=el('section',{class:'room-terminal','aria-label':L('work')});commandPanel.hidden=true;
  for(const [key,icon,word] of directions) {
    const b=el('button',{type:'button','aria-label':L(word)},icon);
    b.title=L(word);
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();b.setPointerCapture?.(e.pointerId);pointerKeys.set(e.pointerId,key);held.add(key);step(key);schedule();
    },opt);
    const releaseKey=e=>{const code=pointerKeys.get(e.pointerId);pointerKeys.delete(e.pointerId);if(![...pointerKeys.values()].includes(code))held.delete(code);};
    b.addEventListener('pointerup',releaseKey,opt);b.addEventListener('pointercancel',releaseKey,opt);b.addEventListener('lostpointercapture',releaseKey,opt);
    // Click without a pointer event also serves keyboard and switch input.
    b.addEventListener('click',e=>{if(e.detail===0)step(key);},opt);
    nav.append(b);
  }
  actions.append(walkButton,circuitButton,enterButton,bench,quietLabel);
  scene.append(canvas,label,gate,circuitPanel,cancel);root.append(top,scene,intro,nav,actions,commandPanel);
  root.classList.toggle('quiet',quiet);container.append(root);
  function setExpanded(value){
    if(expanded===value)return;
    expanded=value;
    root.classList.toggle('room-expanded',expanded);
    enlarge.textContent=L(expanded?'restore':'expand');
    enlarge.setAttribute('aria-pressed',String(expanded));
    if(expanded){
      for(let node=root;node.parentElement&&node!==d.body;node=node.parentElement){
        for(const sibling of node.parentElement.children){
          if(sibling!==node&&!sibling.inert){sibling.inert=true;mutedSiblings.push(sibling);}
        }
      }
    }else{
      for(const sibling of mutedSiblings)sibling.inert=false;
      mutedSiblings=[];
    }
    resize();
  }
  function toggleSize(){
    if(expanded){
      if(d.fullscreenElement===root){d.exitFullscreen().catch(()=>{});return;}
      setExpanded(false);return;
    }
    setExpanded(true);
    if(d.fullscreenEnabled&&root.requestFullscreen){
      root.requestFullscreen().then(()=>{
        if(!expanded&&d.fullscreenElement===root)d.exitFullscreen().catch(()=>{});
      }).catch(()=>{}); // The expanded CSS view is already active.
    }
  }
  d.addEventListener('fullscreenchange',()=>{
    if(d.fullscreenElement===root)fullscreenSeen=true;
    else if(fullscreenSeen){fullscreenSeen=false;setExpanded(false);}
  },opt);
  function leave(action){
    if(disposed||leaving)return;
    leaving=true;
    flight?.endWind?.();flight=null;stop();action();
  }
  function finishLesson(){
    if(expanded){
      if(d.fullscreenElement===root)d.exitFullscreen().catch(()=>{});
      setExpanded(false);
    }
    leave(onScreen);
  }
  function openAirlock(){
    if(opened || release.disabled || disposed || root.hidden)return;
    opened=true;
    gate.classList.add('unlocked');root.classList.add('entered');
    gate.setAttribute('aria-hidden','true');gate.inert=true;
    canvas.style.visibility='visible';
    canvas.inert=false;
    canvas.focus({preventScroll:true});
  }
  function paint(){
    if(disposed)return;
    if(ctx&&circuitPanel.hidden)screenPolygon=drawScene(ctx,canvas,p,title,circuitEnabled?output:null);
    if(flight)return;
    const near=nearScreen(p),caption=near?L('near'):L('approach');
    if(label.textContent!==caption)label.textContent=caption;
    if(enterButton.hidden===near)enterButton.hidden=!near;
    if(walkButton.hidden!==near)walkButton.hidden=near;
    const hideCircuit=!circuitEnabled||!near;
    if(circuitButton.hidden!==hideCircuit)circuitButton.hidden=hideCircuit;
  }
  function resize(){
    if(!ctx||disposed||root.hidden||!circuitPanel.hidden)return;
    const r=canvas.getBoundingClientRect(),size=roomCanvasSize(r.width,r.height,w.devicePixelRatio);
    if(canvas.width!==size.width)canvas.width=size.width;
    if(canvas.height!==size.height)canvas.height=size.height;
    if(opened){paint();return;}
    // The top bar still offers exit and direct lesson access on failure.
    try {
      if(w.getComputedStyle(gate).position!=='absolute')throw Error('room.css');
      paint();
      if(!canvas.width || !canvas.height || ctx.isContextLost?.())throw Error('Canvas');
      release.disabled=false;
    } catch {
      unavailable();
    }
  }
  function unavailable(){
    ctx=null;
    release.disabled=true;
    gate.hidden=true;
    scene.replaceWith(el('p',{role:'status'},L('unavailable')));
    nav.remove();actions.remove();intro.remove();
    enlarge.hidden=true;
  }
  if(!ctx)unavailable();
  const observer=typeof w.ResizeObserver==='function'?new w.ResizeObserver(resize):null;
  observer?.observe(scene);w.addEventListener('resize',resize,opt);
  function watchPixelRatio(){
    // Moving a window to another display can change DPR at the same CSS size.
    const density=w.matchMedia?.('(resolution: '+(w.devicePixelRatio||1)+'dppx)');
    density?.addEventListener?.('change',()=>{resize();watchPixelRatio();},{...opt,once:true});
  }
  watchPixelRatio();
  const values=keys=>{
    const has=key=>Number(keys.has(key));return [
      Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),
      has('KeyD')-has('KeyA'),has('ArrowRight')-has('ArrowLeft')];
  };
  function step(key){
    if(!opened||flight||!commandPanel.hidden||!circuitPanel.hidden)return;
    const dir=values(new Set([key]));
    const repetitions=quiet?3:1;
    for(let i=0;i<repetitions;i++)p=moveInRoom(p,...dir,quiet?.12:.045);
    paint();
  }
  function tick(now){
    frame=null;
    if(disposed||leaving)return;
    if(flight){
      const progress=within(0,(now-flight.start)/flight.duration,1);
      if(progress===1){finishFlight();return;}
      p=cameraBetween(flight.from,flightTarget(),progress);
      paint();schedule();return;
    }
    if(!held.size||quiet||!opened||!commandPanel.hidden||!circuitPanel.hidden){last=null;return;}
    const dt=last===null?0:(now-last)/1000;last=now;
    p=moveInRoom(p,...values(held),dt);paint();schedule();
  }
  function schedule(){
    if(frame!==null||quiet||disposed||leaving||(!flight&&!held.size))return;
    if(last===null)last=w.performance.now();
    frame=w.requestAnimationFrame(tick);
  }
  function stop(){
    held.clear();pointerKeys.clear();last=null;
    if(!flight&&frame!==null){w.cancelAnimationFrame(frame);frame=null;}
  }
  function flightTarget(){
    return flight.target==='lesson'?screenCamera(canvas.width,canvas.height):{x:0,z:9.55,angle:0};
  }
  function endFlight(){
    const completed=flight;completed.endWind?.();flight=null;stop();cancel.hidden=true;
    root.classList.remove('room-travelling');canvas.inert=false;nav.inert=false;actions.inert=false;
    return completed;
  }
  function finishFlight(){
    p=flightTarget();
    const completed=endFlight();paint();
    if(completed.target==='lesson'){finishLesson();return;}
    if(completed.target==='circuit'){openCircuit();return;}
    canvas.focus({preventScroll:true});
  }
  function cancelFlight(refocus){
    if(!flight)return;
    const cancelled=endFlight();p=cancelled.from;paint();
    if(cancelled.fromCircuit){openCircuit();return;}
    if(refocus)canvas.focus({preventScroll:true});
  }
  function approach(target){
    if(!opened||flight||leaving||disposed)return;
    const fromCircuit=!circuitPanel.hidden;
    if(fromCircuit)closeCircuit(false);
    commandPanel.hidden=true;stop();
    flight={from:{...p},target,fromCircuit,start:w.performance.now(),duration:target==='lesson'?850:650};
    if(quiet||d.hidden||!ctx||!w.requestAnimationFrame){finishFlight();return;}
    if(target==='lesson')flight.endWind=lessonSound(d).beginWind("in",flight.duration);
    root.classList.add('room-travelling');canvas.inert=true;nav.inert=true;actions.inert=true;
    cancel.hidden=false;cancel.focus({preventScroll:true});schedule();
  }
  canvas.addEventListener('keydown',e=>{
    if(!opened||flight||!commandPanel.hidden||!circuitPanel.hidden)return;
    if(e.code==='KeyE'&&nearScreen(p)){e.preventDefault();circuitEnabled?openCircuit():approach('lesson');return;}
    if(!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
    e.preventDefault();
    if(!held.has(e.code)){held.add(e.code);step(e.code);schedule();}
    else if(quiet&&e.repeat)step(e.code);
  },opt);
  w.addEventListener('keyup',e=>{held.delete(e.code);},opt);
  canvas.addEventListener('click',event=>{
    if(!opened||flight||!screenPolygon||!circuitPanel.hidden)return;
    const r=canvas.getBoundingClientRect();
    const x=(event.clientX-r.left)*canvas.width/r.width,y=(event.clientY-r.top)*canvas.height/r.height;
    const crosses=screenPolygon.map(([ax,ay],i)=>{
      const [bx,by]=screenPolygon[(i+1)%4];return (bx-ax)*(y-ay)-(by-ay)*(x-ax);
    });
    if(crosses.every(c=>c>=0)||crosses.every(c=>c<=0)){
      if(circuitEnabled&&nearScreen(p))openCircuit();
      else approach(circuitEnabled?'circuit':'lesson');
    }
  },opt);
  canvas.addEventListener('blur',stop,opt);w.addEventListener('blur',stop,opt);
  d.addEventListener('visibilitychange',()=>{if(d.hidden){cancelFlight(false);stop();}},opt);
  root.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.defaultPrevented)return;
    if(flight){event.preventDefault();cancelFlight(true);}
    else if(expanded){event.preventDefault();toggleSize();enlarge.focus({preventScroll:true});}
  },opt);
  function closeCircuit(refocus=true){
    circuitPanel.hidden=true;root.classList.remove('signal-open');
    nav.inert=false;actions.inert=false;canvas.inert=false;
    resize();if(refocus)circuitButton.focus({preventScroll:true});
  }
  function openCircuit(){
    if(!opened||!circuitEnabled||!nearScreen(p))return;
    stop();commandPanel.hidden=true;circuitPanel.hidden=false;root.classList.add('signal-open');
    nav.inert=true;actions.inert=true;canvas.inert=true;
    showCircuit();
  }
  function showCircuit(){
    const heading=el('h2',{tabindex:'-1'},loc(circuitText.goals[stage]));
    const state=el('p',{class:'signal-status',role:'status'});
    const board=el('div',{class:'signal-plant','aria-hidden':'true'});
    for(let i=1;i<=3;i++){
      const fixture=el('div',{class:'signal-fixture signal-fixture-'+i,'data-active':String(output===i)});
      const machine=el('div',{class:'signal-hardware'},el('i',{}),el('b',{}));
      fixture.append(machine,el('small',{},String(i)+' · '+loc(circuitText.outputs[i])));board.append(fixture);
    }
    const mask=el('output',{class:'signal-register',dir:'ltr'});
    const toggles=el('div',{class:'signal-switches',dir:'ltr'});
    const buttons=[2,1].map(weight=>{
      const switchButton=button('',()=>{
        if(stageSolved)return;
        if(weight===2)high=!high;else low=!low;
        state.textContent='';refresh();
      },'signal-toggle');
      switchButton.append(el('span',{},C('weight')+' '+weight),el('i',{'aria-hidden':'true'}),el('b',{}));toggles.append(switchButton);return switchButton;
    });
    const emit=button(C('power'),()=>{
      if(stageSolved)return;
      const result=circuitSignal(stage,high,low);output=result.output;stageSolved=result.correct;
      refresh();paint();
      state.textContent=C('sent')+' · '+loc(circuitText.outputs[output])+'. '+C(stageSolved?'correct':'wrong');
      if(stageSolved&&stage===2)onTerminalComplete?.(signalCircuitTaskId);
      if(stageSolved)next.focus({preventScroll:true});
    },'room-button room-primary');
    const next=button(C(stage===2?'lesson':'next'),()=>{
      if(!stageSolved)return;
      if(stage===2){approach('lesson');return;}
      stage++;stageSolved=false;showCircuit();
    },'room-button room-primary');
    function refresh(){
      buttons.forEach((b,i)=>{
        const on=i===0?high:low;
        b.setAttribute('aria-pressed',String(on));b.disabled=stageSolved;b.lastChild.textContent=on?'1':'0';
      });
      board.querySelectorAll('.signal-fixture').forEach((f,i)=>{f.dataset.active=String(output===i+1);});
      [...phase.children].forEach((indicator,i)=>{indicator.dataset.done=String(stage>i||(stage===i&&stageSolved));});
      mask.textContent=Number(high)+''+Number(low)+'₂ = '+(2*Number(high)+Number(low));
      emit.hidden=stageSolved;next.hidden=!stageSolved;
    }
    const phase=el('div',{class:'signal-phases','aria-hidden':'true'});
    for(let i=0;i<3;i++)phase.append(el('i',{'data-done':String(stage>i||(stage===i&&stageSolved))}));
    const assignment=el('div',{class:'signal-heading'},el('span',{},C('station')+' · ',el('bdi',{dir:'ltr'},String(stage+1)+' / 3')),phase);
    const head=el('div',{class:'signal-top'},assignment,button(C('back'),closeCircuit,'signal-back'));
    const controls=el('div',{class:'signal-control-row'},toggles,mask);
    circuitPanel.replaceChildren(head,heading,board,el('p',{class:'signal-guide'},C('guide')),controls,el('div',{class:'signal-submit'},emit,next,state));
    if(stageSolved)state.textContent=C('sent')+' · '+loc(circuitText.outputs[output])+'. '+C('correct');
    refresh();heading.focus({preventScroll:true});
  }
  circuitPanel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeCircuit();}},opt);
  function openConsole(){
    if(!opened||flight)return;stop();commandPanel.hidden=false;showTask();
  }
  function showTask(){
    const task=tasks[taskIndex];solved=false;commandPanel.replaceChildren();
    const cmd=el('input',{dir:'ltr',maxlength:'96',autocomplete:'off',spellcheck:'false','aria-label':L('input')});
    const output=el('pre',{class:'room-command-output',dir:'ltr'}),status=el('p',{role:'status'});
    const form=el('form',{class:'room-command-form'},el('span',{'aria-hidden':'true'},task.mode==='Bash'?'$':'›'),cmd,el('button',{type:'submit',class:'room-button room-primary'},L('run')));
    const next=button(L('next'),()=>{taskIndex=(taskIndex+1)%tasks.length;showTask();});next.hidden=true;
    const close=button('× '+L('close'),()=>{commandPanel.hidden=true;bench.focus();});
    commandPanel.append(el('div',{class:'terminal-bar'},el('strong',{},task.mode+' · '+L('sandbox')),close),
      el('h2',{},task.ask[lang]||task.ask.de),el('code',{class:'room-context',dir:'ltr'},task.mode==='Bash'?'/campus':'const values = [7, 13, 21];'),
      form,output,status,next);
    mountCopy(commandPanel,{lang,goal:task.mode,getContext:()=>({task:(task.ask[lang]||task.ask.de)+" · "+
      (task.mode==='Bash'?'/campus':'const values = [7, 13, 21];'),attempt:cmd.value})});
    form.addEventListener('submit',e=>{
      e.preventDefault();const result=evaluateRoomCommand(cmd.value,task.id);output.textContent=result.output||'';
      status.textContent=result.solved?L('done'):result.accepted?L('retry'):L('bad');
      if(result.solved&&!solved){solved=true;onTerminalComplete?.(task.id);next.hidden=false;}
    },opt);
    cmd.focus();
  }
  resize();
  const dispose=()=>{
    disposed=true;
    dispose.hide();
    scope.abort();observer?.disconnect();root.remove();
  };
  dispose.show=()=>{
    leaving=false;root.hidden=false;
    lessonSound(d).place(lang, undefined, top);
    resize();
  };
  dispose.hide=()=>{
    flight?.endWind?.();
    flight=null;stop();setExpanded(false);
    root.hidden=true;
    lessonSound(d).place();
  };
  return dispose;
}
