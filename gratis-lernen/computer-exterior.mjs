import { KEYBOARD_KEYS, KEYBOARD_SIZE } from "./keyboard-layout.mjs";
import { mountKeyboardTrainer, keyHue } from "./keyboard-trainer.mjs";

const languages = {de:0,en:1,ar:2,ru:3};
const words = {
  title:["Dein Arbeitsplatz von außen","Your workstation from the outside","محطة عملك من الخارج","Рабочее место снаружи"],
  close:["Zurück","Back","رجوع","Назад"],
  leave:["Lernraum verlassen","Leave the lesson","مغادرة قاعة الدرس","Выйти из урока"],
  enter:["Zum Linux-Desktop","Enter the Linux desktop","افتح سطح مكتب لينكس","На рабочий стол Linux"],
  power:["Stromversorgung","Power supply","التغذية الكهربائية","Питание"],
  display:["Bildschirm","Monitor","الشاشة","Монитор"],
  keyboard:["Tastatur","Keyboard","لوحة المفاتيح","Клавиатура"],
  powerOff:["Der Akku ist leer. Steck das Ladegerät am Laptop ein.","The battery is empty. Plug the charger into the laptop.","البطارية فارغة. صِل الشاحن بالحاسوب المحمول.","Батарея разряжена. Подключи зарядное устройство к ноутбуку."],
  noStart:["Die Einschalttaste allein reicht bei leerem Akku nicht. Stecke zuerst das Ladegerät ein.","The power button cannot start a laptop with an empty battery. Plug in the charger first.","لا يكفي زر التشغيل عندما تكون البطارية فارغة. صِل الشاحن أولًا.","При разряженной батарее кнопка питания не включит ноутбук. Сначала подключи зарядное устройство."],
  powerReady:["Das Netzteil versorgt den Laptop mit Strom. Drücke die Einschalttaste.","The power adapter supplies the laptop with electricity. Press its power button.","يمدّ الشاحن الحاسوب المحمول بالكهرباء. اضغط على زر التشغيل.","Блок питания подаёт электричество на ноутбук. Нажми кнопку питания."],
  powerOn:["Die Leuchte am Laptop zeigt, dass er läuft. Das Netzteil liefert ihm Strom.","The laptop’s light shows that it is running. The adapter supplies its power.","يدل ضوء الحاسوب المحمول على أنه يعمل. يستمدّ الكهرباء من الشاحن.","Когда ноутбук работает, его индикатор горит. Питание поступает от блока питания."],
  displayOn:["Das HDMI-Kabel überträgt das Bild vom Laptop zum Monitor. Zieh es ab und beobachte beide Bildschirme.","The HDMI cable carries the picture from the laptop to the monitor. Unplug it and watch both screens.","ينقل كابل HDMI الصورة من الحاسوب المحمول إلى الشاشة. افصله وراقب الشاشتين.","Кабель HDMI передаёт изображение с ноутбука на монитор. Отсоедини его и посмотри на оба экрана."],
  displayOff:["Der große Monitor hat sein eigenes Netzteil und wartet auf ein Bild. Schließe HDMI wieder an.","The external monitor has its own power supply and is waiting for a picture. Reconnect HDMI.","للشاشة الخارجية مصدر طاقة خاص وهي تنتظر صورة. أعد توصيل HDMI.","У внешнего монитора есть собственное питание, и он ждёт изображения. Подключи HDMI снова."],
  screenWaiting:["Das Bildschirmkabel ist verbunden. Erst der eingeschaltete Laptop liefert ein Bild.","The monitor cable is connected. The laptop must be on to send a picture.","كابل الشاشة متصل. شغّل الحاسوب المحمول ليرسل الصورة.","Кабель монитора подключён. Изображение появится, когда ноутбук будет включён."],
  keyboardOn:["Über USB gelangen Tastendrücke zum Laptop. Vergrößere die Tastatur und probiere Shift und den Nummernblock aus.","USB carries keystrokes to the laptop. Enlarge the keyboard and try Shift and the number pad.","يرسل USB ضغطات المفاتيح إلى الحاسوب المحمول. كبّر لوحة المفاتيح وجرّب Shift ولوحة الأرقام.","По USB нажатия передаются ноутбуку. Увеличь клавиатуру и попробуй Shift и цифровой блок."],
  keyboardOff:["Das USB-Kabel ist gelöst. Drücke K und vergleiche die Anzeige.","The USB cable is disconnected. Press K and compare the display.","كابل USB غير متصل. اضغط K وقارن ما يظهر على الشاشة.","Кабель USB отсоединён. Нажми K и сравни показания экрана."],
  noKeystroke:["Die Taste bewegt sich. Der Laptop empfängt kein Zeichen.","The key moves. The laptop receives no character.","يتحرك المفتاح. لم يصل أي حرف إلى الحاسوب المحمول.","Клавиша двигается. Ноутбук не получает символ."],
  keystroke:["Das K ist im Terminal angekommen.","K reached the terminal.","وصل الحرف K إلى الطرفية.","Символ K появился в терминале."],
  connect:["Kabel einstecken","Connect cable","صِل الكابل","Подключить кабель"],
  disconnect:["Kabel abziehen","Disconnect cable","افصل الكابل","Отсоединить кабель"],
  startup:["Einschalttaste drücken","Press power","اضغط زر التشغيل","Нажать кнопку питания"],
  shutdown:["Laptop herunterfahren","Shut down the laptop","أوقف تشغيل الحاسوب","Завершить работу"],
  keyDetail:["Tastatur vergrößern","Enlarge the keyboard","تكبير لوحة المفاتيح","Увеличить клавиатуру"],
  test:["Taste K drücken","Press the K key","اضغط المفتاح K","Нажать клавишу K"],
  signal:["Kein Bildsignal","No video signal","لا توجد إشارة فيديو","Нет видеосигнала"],
  muted:["Aus","Off","متوقف","Выкл."],
  keyboardUnplug:["Schließe die USB-Tastatur wieder an.","Reconnect the USB keyboard.","أعد توصيل لوحة مفاتيح USB.","Подключи клавиатуру USB."],
  returnDisplay:["Schließe das Bildschirmkabel wieder an.","Reconnect the monitor cable.","أعد توصيل كابل الشاشة.","Подключи кабель монитора."],
  partNav:["Bauteile erkunden","Explore the hardware","استكشف الأجزاء","Изучить устройства"]
};
const accents = {power:"#ffbb69",display:"#74e8de",keyboard:"#b9abff"};
const ids = Object.keys(accents);

function sceneLayout(landscape) {
  return landscape ? {
    width:1000,height:450, monitor:[95,15,445,249], laptop:[626,115,269,192], keys:[245,345,360,76], outlet:[884,36], adapter:[888,151],
    labels:{power:[887,98],display:[138,281],keyboard:[180,374]}
  } : {
    width:560,height:450, monitor:[25,9,345,193], laptop:[299,223,218,156], keys:[20,316,230,63], outlet:[467,24], adapter:[485,125],
    labels:{power:[472,77],display:[106,242],keyboard:[129,402]}
  };
}

function hardwareCanvas(canvas, root, buttons, read, translate, onSelect, onKeyDetail) {
  const view=canvas.ownerDocument.defaultView;
  const ctx=canvas.getContext("2d");
  let handle=0, animationStarted=-10000, motion=true, highlightKey=false;
  const motionQuery=view.matchMedia("(prefers-reduced-motion: reduce)");
  const ratio=()=>Math.min(view.devicePixelRatio || 1,2);
  let frame;
  function geometry(){
    const w=canvas.clientWidth,h=canvas.clientHeight,layout=sceneLayout(w>=h*1.38);
    const scale=Math.min(w/layout.width,h/layout.height);
    return {layout,scale,x:(w-layout.width*scale)/2,y:(h-layout.height*scale)/2,w,h};
  }
  function size(){
    frame=geometry();
    const {w,h,x,y,scale,layout}=frame;
    if(w<1 || h<1)return;
    canvas.width=Math.round(w*ratio());canvas.height=Math.round(h*ratio());
    for(const id of ids){
      const [lx,ly]=layout.labels[id];
      const half=buttons[id].offsetWidth/2+5;
      buttons[id].style.left=Math.max(half,Math.min(w-half,x+lx*scale))+"px";
      buttons[id].style.top=(y+ly*scale)+"px";
    }
    paint();
  }
  function paint(now=view.performance.now()){
    if(!ctx || !frame?.scale)return;
    const {w,h,x,y,scale,layout}=frame;
    const {power,powered,display,keyboard,part,typed}=read();
    const dpr=ratio();
    const progress=Math.min(1,Math.max(0,(now-animationStarted)/920));
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate(x,y);ctx.scale(scale,scale);
    const [mx,my,mw,mh]=layout.monitor, [lx,ly,lw,lh]=layout.laptop, [kx,ky,kw,kh]=layout.keys;
    const [ox,oy]=layout.outlet, [ax,ay]=layout.adapter;
    const col=accents[part];
    ctx.lineJoin="round";ctx.lineCap="round";
    function gradient(x1,y1,x2,y2,stops){
      const g=ctx.createLinearGradient(x1,y1,x2,y2);
      stops.forEach(([at,color])=>g.addColorStop(at,color));return g;
    }
    function box(x,y,w,h,r,fill,stroke,line=1){
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);
      if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
    }
    function poly(points,fill,stroke,line=1){
      ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
    }
    function line(x1,y1,x2,y2,color,width=1){
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function ellipse(cx,cy,rx,ry,fill){
      ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    }
    function light(px,py,color){
      ctx.save();ctx.shadowBlur=9;ctx.shadowColor=color;ellipse(px,py,2.4,2.4,color);ctx.restore();
    }
    function text(value,x,y,color,font,align="left"){
      ctx.save();ctx.direction="ltr";ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y);ctx.restore();
    }
    const deskY=my+mh*.87;
    const desktop=gradient(0,deskY,0,layout.height,[[0,"#253340"],[.12,"#1e2b36"],[1,"#12202b"]]);
    poly([[-2000,deskY],[2400,deskY],[2400,1300],[-2000,1300]],desktop);
    line(-200,deskY,layout.width+200,deskY,"#71828a",1);
    ctx.save();ctx.lineWidth=.65;ctx.strokeStyle="#657a7e30";
    for(let i=-6;i<16;i++){
      const n=i*100;line(n,deskY,n+(n-layout.width*.5)*.8,layout.height+100,"#82909a23");
    }
    for(let d=24;d<layout.height-deskY;d=d*1.52+9)line(-120,deskY+d,layout.width+120,deskY+d,"#82909a20");
    ctx.restore();

    const sx=lx+lw*.98, sy=ly+lh*.82;
    const paths={
      power:[[ax,ay+21],[ax-2,ay+74],[sx+58,sy-10],[sx+(power?1:27),sy-2]],
      display:[[mx+mw*.88,my+mh*.83],[mx+mw*.88,my+mh+66],[lx-50,ly+lh*.52],[lx+(display?7:-18),ly+lh*.82+2]],
      keyboard:[[kx+kw*.86,ky+5],[kx+kw*.88,ky-40],[lx+lw*.46,ly+lh+38],[lx+lw*.86,ly+lh*(keyboard?.90:1.04)]]
    };
    function cable(points,stroke,width){
      ctx.beginPath();ctx.moveTo(...points[0]);ctx.bezierCurveTo(...points[1],...points[2],...points[3]);
      ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
    }
    // A monitor draws its own power. HDMI carries the picture, USB carries key events.
    const mains=[[ox,oy+27],[ox-18,oy+55],[ax-16,ay-30],[ax-3,ay-15]];
    cable(mains,"#080f17",6);cable(mains,part==="power"?"#b98146":"#495562",2);
    function wire(id){
      const pts=paths[id];cable(pts,"#070e15",8);
      const selected=id===part;
      ctx.save();
      if(selected){ctx.shadowColor=accents[id];ctx.shadowBlur=motion?9:4;}
      cable(pts,selected?accents[id]:"#586572",selected?3.2:1.8);
      ctx.restore();
      if(selected && progress<1){
        const t=progress,u=1-t;
        const pos=i=>u*u*u*pts[0][i]+3*u*u*t*pts[1][i]+3*u*t*t*pts[2][i]+t*t*t*pts[3][i];
        light(pos(0),pos(1),"#fff5d8");
      }
    }
    // Cast the shadows before the attached leads and the devices themselves.
    ellipse(mx+mw*.52,my+mh+mh*.23,mw*.30,9,"#07111980");
    ellipse(lx+lw*.53,ly+lh+2,lw*.54,9,"#060f1677");
    ellipse(kx+kw*.53,ky+kh+3,kw*.53,7,"#0a111a99");
    ids.forEach(wire);

    box(ox-22,oy-18,44,47,5,"#39464e","#879298");
    box(ox-17,oy-14,34,39,4,"#252f36","#596570");
    ellipse(ox,oy+3,12,12,"#161d22");box(ox-7,oy+1,14,22,3,"#242b32","#5b6772");
    box(ax-19,ay-17,39,39,5,gradient(ax-19,ay-17,ax+18,ay+17,[[0,"#45505b"],[1,"#232b33"]]),"#899097");
    for(let n=0;n<4;n++)line(ax-11,ay-7+n*4,ax+3,ay-7+n*4,"#637079");
    light(ax+11,ay+11,power?"#8edea7":"#96896b");

    function linuxScreen(px,py,sw,sh,available,external){
      ctx.save();ctx.beginPath();ctx.roundRect(px,py,sw,sh,3);ctx.clip();
      const wallpaper=gradient(px,py,px+sw,py+sh,[[0,"#113744"],[.54,"#175967"],[1,"#092e43"]]);
      ctx.fillStyle=available?wallpaper:"#071015";ctx.fillRect(px,py,sw,sh);
      if(available){
        for(const [a,fill] of [[.66,"#3d9d9c"],[.77,"#216773"],[.86,"#184856"]]){
          const ridge=[[px,py+sh*a],[px+sw*.23,py+sh*(a-.15)],[px+sw*.41,py+sh*(a+.06)],
            [px+sw*.68,py+sh*(a-.30)],[px+sw,py+sh*(a-.13)],[px+sw,py+sh],[px,py+sh]];
          poly(ridge,fill);
        }
        ctx.fillStyle="#101e2be8";ctx.fillRect(px,py,sw,Math.max(4,sh*.048));
        [0,1,2].forEach(i=>ellipse(px+sw*(.025+i*.027),py+sh*.024,sw*.005,sw*.005,"#a3d8c6"));
        const tx=px+sw*.14,ty=py+sh*.20,tw=sw*.66,th=sh*.55;
        box(tx,ty,tw,th,4,"#102028","#6d9199");
        box(tx,ty,tw,Math.max(7,sh*.09),[4,4,0,0],"#34484e");
        [0,1,2].forEach(i=>ellipse(tx+tw*.047+i*sw*.018,ty+sh*.043,sw*.005,sw*.005,["#fd9b83","#f0c46d","#7bc9a4"][i]));
        text("$ "+typed+"▍",tx+sw*.035,ty+th*.68,"#87edbc","bold "+Math.max(11,sh*.123)+"px monospace");
      }else if(external){
        box(px+sw*.19,py+sh*.36,sw*.62,sh*.22,4,"#182a33","#4b6269");
        text(translate("signal"),px+sw*.5,py+sh*.50,"#d4e5e3",Math.max(10,sh*.085)+"px system-ui","center");
      }
      ctx.restore();
    }
    // Brushed monitor bezel, stem and weighted foot.
    box(mx+mw*.455,my+mh*.92,mw*.09,mh*.31,5,gradient(mx+mw*.45,my,mx+mw*.55,my,[[0,"#333e46"],[.60,"#64737b"],[1,"#282f36"]]),"#68737a");
    poly([[mx+mw*.43,my+mh*1.18],[mx+mw*.57,my+mh*1.18],[mx+mw*.67,my+mh*1.235],[mx+mw*.34,my+mh*1.235]],"#68747c","#8f9ca2");
    box(mx+mw*.34,my+mh*1.23,mw*.33,mh*.017,2,"#2e3942");
    box(mx,my,mw,mh,9,gradient(mx,my,mx+mw,my+mh,[[0,"#63818b"],[.18,"#3f525d"],[.92,"#24333c"],[1,"#55646c"]]),"#829199",2);
    box(mx+5,my+5,mw-10,mh-10,6,"#0c161d");
    linuxScreen(mx+9,my+9,mw-18,mh-24,powered&&display,true);
    light(mx+mw*.945,my+mh-8,display&&powered?"#71e6ae":"#d3a875");
    // Open laptop, cooling hinge and recessed physical power key.
    const panelH=lh*.77;
    box(lx+lw*.07,ly,lw*.85,panelH,6,"#45545e","#98a8af",1.3);
    box(lx+lw*.083,ly+3,lw*.826,panelH-6,4,"#111c24");
    linuxScreen(lx+lw*.099,ly+6,lw*.793,panelH-15,powered,false);
    poly([[lx+lw*.069,ly+panelH-2],[lx+lw*.927,ly+panelH-2],[lx+lw,ly+lh*.958],[lx,ly+lh*.958]],
      gradient(lx,ly+panelH,lx,ly+lh,[[0,"#76909b"],[1,"#566977"]]),"#a0aeb6");
    poly([[lx,ly+lh*.958],[lx+lw,ly+lh*.958],[lx+lw*.98,ly+lh],[lx+lw*.027,ly+lh]],"#35464e","#73858b");
    for(let row=0;row<3;row++)for(let n=0;n<12;n++){
      const ww=lw*.043,hh=lh*.019;
      box(lx+lw*(.135+n*.056-row*.006),ly+panelH+3+row*lh*.024,ww,hh,1,"#23333c");
    }
    box(lx+lw*.39,ly+lh*.884,lw*.22,lh*.044,2,"#738992","#8e9da8");
    light(lx+lw*.88,ly+lh*.803,powered?"#81f1b1":"#806b5a");
    // The full-size external keyboard and its close-up use the same physical layout.
    ctx.save();ctx.transform(1,0,-.12,1,kx+kh*.12,ky);
    const lit=keyboard&&powered;
    box(0,0,kw,kh,5,gradient(0,0,kw,kh,[[0,"#65747a"],[.09,"#182026"],[.78,"#11181d"],[1,"#48535b"]]),"#77868c",1);
    const ux=kw*.962/KEYBOARD_SIZE.width,uy=kh*.86/KEYBOARD_SIZE.height;
    const dx=kw*.019,dy=kh*.055;
    for(const key of KEYBOARD_KEYS){
      const inset=ux*.06;
      const x=dx+key.x*ux+inset, y=dy+key.y*uy+inset;
      const width=key.w*ux-inset*2,height=key.h*uy-inset*2;
      if(width<=0 || height<=0)continue;
      const down=key.code==="KeyK" && highlightKey && progress<.65;
      const hue=keyHue(key),edge=lit?"hsl("+hue+" 84% 61%)":"#58646e";
      const legend=lit?"hsl("+hue+" 94% 85%)":"#d6dbdd";
      const cap=down?"#47685d":"#212931";
      if(key.outline){
        poly(key.outline.map(([i,j])=>[x+width*i/100,y+height*j/100]),cap,edge,.57);
      }else box(x,y+(down?1:0),width,height,1,cap,edge,.52);
      const short=key.label.length<4;
      if(key.code!=="Space")text(key.label,x+width*.50,y+height*.66,legend,"600 "+Math.max(1.7,Math.min(ux*(short?.40:.23),height*.66))+"px system-ui","center");
    }
    const status=read().locks;
    for(const [i,on] of [status.num,status.caps].entries()){
      const x=dx+ux*(19.8+i*1.25),y=dy+uy*.46;
      if(lit && on)light(x,y,"#a5ffc1");
      else ellipse(x,y,1.8,1.8,"#475150");
    }
    const rail=lit?gradient(0,0,kw,0,[[0,"#81e5a9"],[.32,"#4ee0de"],[.67,"#7598f4"],[1,"#e997d9"]]):"#3c4651";
    line(kw*.032,kh*.965,kw*.965,kh*.965,rail,1.3);
    ctx.restore();
    for(const id of ids){
      const endpoint=paths[id][3], active=id===part;
      ctx.save();ctx.translate(...endpoint);
      const angle=id==="keyboard"?-1.42:id==="display"?-.10:Math.PI;
      ctx.rotate(angle);
      box(-12,-4.5,13,9,2,active?col:"#606f78","#0c1a21");
      if(!read()[id])box(1,-2.5,5,5,1,"#b5c5ce","#16252d",.6);
      ctx.restore();
    }
  }
  function tick(now){
    paint(now);
    if(now-animationStarted<930)handle=view.requestAnimationFrame(tick);
    else {handle=0;highlightKey=false;}
  }
  function pulse(key=false){
    highlightKey=key;motion=!motionQuery.matches;
    if(handle)view.cancelAnimationFrame(handle);
    if(!motion){animationStarted=-10000;handle=0;paint(); return;}
    animationStarted=view.performance.now();handle=view.requestAnimationFrame(tick);
  }
  function point(event){
    if(!frame?.scale)return;
    const rect=canvas.getBoundingClientRect(), px=(event.clientX-rect.left-frame.x)/frame.scale, py=(event.clientY-rect.top-frame.y)/frame.scale;
    const {monitor,laptop,keys,outlet,adapter}=frame.layout;
    const inside=([x,y,w,h])=>px>=x&&px<=x+w&&py>=y&&py<=y+h;
    if(inside(monitor))onSelect("display");
    else if(inside(keys)){if(read().part==="keyboard")onKeyDetail();else onSelect("keyboard");}
    else if(inside(laptop)||inside([outlet[0]-26,outlet[1]-24,52,60])||inside([adapter[0]-24,adapter[1]-24,48,48]))onSelect("power");
  }
  canvas.addEventListener("click",point);
  const observer=new view.ResizeObserver(size);observer.observe(root);
  size();
  return {pulse,destroy(){canvas.removeEventListener("click",point);observer.disconnect();if(handle)view.cancelAnimationFrame(handle);}};
}

// A laptop with an empty battery, an externally powered monitor and a USB keyboard.
// Keep this object inside the current learner's room. Re-mounting the view reuses it.
export function mountComputerExterior(host,{lang="de",mode="inspect",state={},onEnter,onClose}={}) {
  const doc=host.ownerDocument;
  const index=languages[lang]??0, t=name=>words[name][index];
  const boot=mode==="boot";
  const defaults={power:!boot,powered:!boot,display:true,keyboard:true,part:"power",bootSequence:[]};
  for(const [key,value] of Object.entries(defaults)) if(state[key]===undefined)state[key]=value;
  if(!ids.includes(state.part))state.part="power";
  if(!state.power)state.powered=false;
  state.locks ??= {caps:false,num:true};
  const create=(tag,cls,content)=>{
    const node=doc.createElement(tag);if(cls)node.className=cls;
    if(content!==undefined)node.textContent=content;return node;
  };
  const makeButton=(cls,content,handler)=>{
    const button=create("button",cls,content);button.type="button";button.addEventListener("click",handler);return button;
  };
  const surface=create("section","hw-exterior");
  surface.dataset.computerExterior="";surface.setAttribute("aria-label",t("title"));surface.lang=lang;
  surface.dir=lang==="ar"?"rtl":"ltr";
  const top=create("div","hw-mast");
  const heading=create("h1","hw-title",t("title"));heading.tabIndex=-1;
  top.append(heading);
  let close;
  if(onClose){
    close=makeButton("hw-close",t("close"),()=>onClose());close.dataset.exteriorAction="close";top.append(close);
  }
  const stage=create("div","hw-stage");
  const canvas=create("canvas","hw-paint");canvas.setAttribute("aria-hidden","true");stage.append(canvas);
  const selector=create("div","hw-points");selector.setAttribute("role","group");selector.setAttribute("aria-label",t("partNav"));
  const buttons={};
  let drawing,trainer,notice="",terminalKey="";
  function select(id){
    if(!ids.includes(id))return;
    state.part=id;notice="";update();drawing?.pulse();
  }
  for(const id of ids){
    const btn=makeButton("hw-pin",t(id),()=>select(id));
    btn.dataset.exteriorPart=id;btn.style.setProperty("--hw-accent",accents[id]);
    selector.append(btn);buttons[id]=btn;
  }
  stage.append(selector);
  const controls=create("section","hw-instrument");controls.setAttribute("aria-label",t("partNav"));
  const label=create("h2","hw-part-name");
  const cue=create("p","hw-cue");cue.setAttribute("role","status");cue.setAttribute("aria-live","polite");cue.setAttribute("aria-atomic","true");
  const detail=create("div","hw-detail");detail.append(label,cue);
  const actions=create("div","hw-actions");
  function connect(){
    const id=state.part;
    if(id==="power" && state.powered)return;
    state[id]=!state[id];notice="";
    if(id==="keyboard" && !state.keyboard)state.locks={caps:false,num:true};
    if(id==="power"){
      state.bootSequence=state.power?["charger"]:[];
    }
    update();drawing?.pulse();
  }
  function powerSwitch(){
    if(!state.power){notice=t("noStart");update();drawing?.pulse();return;}
    state.powered=!state.powered;terminalKey="";notice="";
    if(!state.powered)state.locks={caps:false,num:true};
    if(state.powered && state.bootSequence[0]==="charger")state.bootSequence=["charger","power"];
    update();drawing?.pulse();
  }
  function testKey(){
    if(state.powered && state.keyboard){
      terminalKey="K";
      notice=t("keystroke");
    }else notice=t("noKeystroke");
    update();drawing?.pulse(true);
  }
  const toggle=makeButton("hw-action","",connect);toggle.dataset.exteriorAction="connect";
  const powerButton=makeButton("hw-action","",powerSwitch);powerButton.dataset.exteriorAction="switch";
  const test=makeButton("hw-action",t("test"),testKey);test.dataset.exteriorAction="test";
  const keysOpen=makeButton("hw-action kb-exterior-open",t("keyDetail"),openTrainer);
  keysOpen.dataset.exteriorAction="keyboard-detail";
  function openTrainer(){
    if(trainer)return;
    for(const node of [top,stage,controls])node.inert=true;
    trainer=mountKeyboardTrainer(surface,{lang,connected:state.powered && state.keyboard,locks:state.locks,onClose:()=>{
      trainer.destroy();trainer=null;
      for(const node of [top,stage,controls])node.inert=false;
      drawing?.pulse();keysOpen.focus({preventScroll:true});
    }});
  }
  actions.append(keysOpen,toggle,powerButton,test);
  const enter=makeButton("hw-enter",t("enter"),()=>{
    if(ready())onEnter?.({power:state.power,powered:state.powered,display:state.display,keyboard:state.keyboard,bootSequence:[...state.bootSequence]});
  });
  const ready=()=>state.power && state.powered && state.display && state.keyboard;
  enter.dataset.exteriorAction="enter";
  controls.append(detail,actions,enter);
  surface.append(top,stage,controls);host.append(surface);
  function update(){
    const id=state.part;
    surface.dataset.part=id;
    for(const key of ["power","powered","display","keyboard"])surface.dataset[key]=String(state[key]);
    surface.style.setProperty("--hw-accent",accents[id]);
    for(const key of ids)buttons[key].setAttribute("aria-pressed",String(key===id));
    const labelId=id==="power"?(state.powered?"powerOn":state.power?"powerReady":"powerOff"):
      id==="display"?(state.display?(state.powered?"displayOn":"screenWaiting"):"displayOff"):
      state.keyboard?"keyboardOn":"keyboardOff";
    label.textContent=t(id);cue.textContent=notice || t(labelId);
    toggle.textContent=t(state[id]?"disconnect":"connect");
    toggle.hidden=id==="power" && state.powered;
    powerButton.hidden=id!=="power";powerButton.textContent=t(state.powered?"shutdown":"startup");
    test.hidden=id!=="keyboard";keysOpen.hidden=id!=="keyboard";
    const blockedOn=!state.powered?"powerOff":!state.display?"returnDisplay":!state.keyboard?"keyboardUnplug":"";
    enter.disabled=!ready();enter.title=blockedOn?t(blockedOn):"";
    if(close)close.textContent=t(!boot&&!ready()?"leave":"close");
  }
  function keydown(event){
    if(trainer)return;
    if(event.key==="Escape" && onClose){event.preventDefault();event.stopPropagation();onClose();return;}
    if(event.key.toLowerCase()==="k" && event.target===test && state.part==="keyboard" && !event.ctrlKey && !event.metaKey && !event.altKey){
      event.preventDefault();if(!event.repeat)testKey();
    }
  }
  surface.addEventListener("keydown",keydown);
  update();
  drawing=hardwareCanvas(canvas,stage,buttons,()=>({...state,typed:terminalKey}),t,select,openTrainer);
  heading.focus({preventScroll:true});
  return {destroy(){trainer?.destroy();drawing.destroy();surface.removeEventListener("keydown",keydown);surface.remove();}};
}
