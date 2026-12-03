import { KEYBOARD_KEYS, KEYBOARD_SIZE, findKeyboardKey, getKeyOutput } from "./keyboard-layout.mjs";

const copy={
  title:["Tastatur erkunden","Explore the keyboard","استكشف لوحة المفاتيح","Исследовать клавиатуру"],
  back:["Zum Arbeitsplatz","Back to workstation","العودة إلى محطة العمل","К рабочему месту"],
  all:["Übersicht","Overview","نظرة عامة","Обзор"],
  function:["F-Tasten","Function keys","مفاتيح الوظائف","F-клавиши"],
  main:["Schreibfeld","Typing keys","مفاتيح الكتابة","Основные клавиши"],
  navigation:["Navigation","Navigation","التنقّل","Навигация"],
  numpad:["Nummernblock","Number pad","لوحة الأرقام","Цифровой блок"],
  groups:["Tastenbereiche vergrößern","Enlarge a section","تكبير مجموعة مفاتيح","Увеличить часть клавиатуры"],
  output:["Am Rechner empfangen","Received by the computer","ما استقبله الحاسوب","Получено компьютером"],
  hint:["Halte Shift und drücke A. Auf dem Bildschirm tippst du beide Tasten nacheinander an.","Hold Shift and press A. On the screen, tap the two keys one after the other.","اضغط مطوّلًا على Shift ثم اضغط A. على الشاشة، انقر المفتاحين بالتتابع.","Удерживай Shift и нажми A. На экране коснись этих двух клавиш по очереди."],
  focus:["Hier echte Tasten testen","Test physical keys here","اضغط هنا لاختبار مفاتيحك","Испытать физические клавиши"],
  empty:["Der Rechner wartet auf ein Tastensignal.","The computer is waiting for a key.","الحاسوب ينتظر إشارة مفتاح.","Компьютер ждёт сигнала клавиши."],
  offline:["Die Tastenkappe bewegt sich. Bei getrenntem USB oder ausgeschaltetem Laptop kommt kein Signal an.","The keycap moves. No signal reaches the laptop without USB and power.","يتحرك المفتاح. لا تصل إشارة إذا كان USB مفصولًا أو كان الحاسوب مطفأً.","Клавиша двигается. При отключённом USB или выключенном ноутбуке сигнал не придёт."],
  shift:["Mit einer Umschalttaste erhältst du den Großbuchstaben oder das obere Zeichen. Probiere A oder 1.","Shift selects a capital letter or the upper symbol. Try A or 1.","يعطيك مفتاح التبديل حرفًا كبيرًا أو الرمز العلوي. جرّب A أو 1.","Shift даёт заглавную букву или верхний символ. Попробуй A или 1."],
  upper:["Die Umschalttaste hat das zweite Zeichen gewählt.","Shift selected the second character.","اختار مفتاح التبديل الرمز الثاني.","Shift выбрал верхний регистр."],
  shiftOff:["Die Umschalttaste ist gelöst.","Shift has been released.","تحرر مفتاح التبديل.","Клавиша Shift отпущена."],
  fkey:["Das ist ein Funktionssignal. Das aktive Programm bestimmt seine Wirkung.","This is a function-key signal. The active application decides what it does.","هذه إشارة مفتاح وظيفي. يحدّد التطبيق النشط عمله.","Это сигнал функциональной клавиши. Его действие задаёт активная программа."],
  f1:["Viele Programme öffnen mit F1 ihre Hilfe.","Many applications open Help with F1.","تفتح برامج كثيرة المساعدة بالمفتاح F1.","Во многих программах F1 открывает справку."],
  f5:["Im Browser lädt F5 oft die Seite neu. Hier siehst du das Signal der Taste.","In a browser F5 often reloads the page. Here you can see the key signal.","يعيد F5 تحميل الصفحة في كثير من المتصفحات. هنا ترى إشارة المفتاح.","В браузере F5 часто обновляет страницу. Здесь виден сигнал клавиши."],
  numOn:["Num ist an. Der Nummernblock sendet Ziffern.","Num Lock is on. The keypad sends digits.","وضع الأرقام مفعّل. ترسل اللوحة أرقامًا.","Num Lock включён. Цифровой блок вводит цифры."],
  numOff:["Num ist aus. Die Zifferntasten im Nummernblock dienen jetzt zur Navigation.","Num Lock is off. The number keys on the keypad now navigate.","وضع الأرقام متوقف. تعمل مفاتيح الأرقام الآن للتنقّل.","Num Lock выключен. Клавиши с цифрами теперь служат для навигации."],
  capsOn:["Die Feststelltaste ist an. Buchstaben erscheinen groß.","Caps Lock is on. Letters come out in capitals.","مفتاح الأحرف الكبيرة مفعّل. تظهر الحروف كبيرة.","Caps Lock включён. Буквы будут заглавными."],
  capsOff:["Die Feststelltaste ist aus.","Caps Lock is off.","مفتاح الأحرف الكبيرة متوقف.","Caps Lock выключен."],
  altgr:["Alt Gr wählt das dritte Zeichen einer Taste. Probier Q für @.","Alt Gr selects a key’s third symbol. Try Q for @.","يتيح Alt Gr الرمز الثالث على المفتاح. جرّب Q لإدخال @.","Alt Gr выбирает третий знак клавиши. Попробуй Q для @."],
  space:["Die Leertaste fügt einen Abstand ein.","Space inserts a blank.","يُدخل مفتاح المسافة فراغًا.","Пробел вставляет промежуток."],
  enter:["Enter bestätigt eine Eingabe oder beginnt eine neue Zeile.","Enter confirms input or starts a new line.","يؤكد Enter الإدخال أو يبدأ سطرًا جديدًا.","Enter подтверждает ввод или начинает новую строку."],
  nav:["Damit bewegst du dich im Text oder wechselst die Position.","Use this to navigate through text or change position.","استخدمه للتنقل في النص أو تغيير الموضع.","Эта клавиша меняет позицию в тексте."],
  base:["Dieses Zeichen kommt über USB beim Laptop an.","This character reaches the laptop over USB.","يصل هذا الحرف إلى الحاسوب المحمول عبر USB.","Этот символ передаётся по USB на ноутбук."],
  control:["Dieses Steuersignal wird vom aktiven Programm verarbeitet.","The active application handles this control signal.","يعالج التطبيق النشط إشارة التحكم هذه.","Этот управляющий сигнал обрабатывает активная программа."],
  mod:["Diesen Modifier hältst du zusammen mit einer anderen Taste.","Hold this modifier together with another key.","اضغط مفتاح التعديل هذا مع مفتاح آخر.","Эту клавишу-модификатор удерживают вместе с другой клавишей."],
  connected:["USB verbunden","USB connected","USB متصل","USB подключён"],
  noSignal:["Kein USB-Signal","No USB signal","لا توجد إشارة USB","Нет сигнала USB"],
  layout:["Deutsch · ISO · QWERTZ","German · ISO · QWERTZ","ألمانية · ISO · QWERTZ","Немецкая · ISO · QWERTZ"]
};
const langIndex={de:0,en:1,ar:2,ru:3};
const groups=["all","function","main","navigation","numpad"];
const numberNavigation={Numpad0:"Ins",Numpad1:"End",Numpad2:"↓",Numpad3:"PgDn",Numpad4:"←",Numpad5:"Clear",Numpad6:"→",Numpad7:"Home",Numpad8:"↑",Numpad9:"PgUp",NumpadDecimal:"Del"};

// The same position-based lighting is used on the workbench and the enlarged keyboard.
export function keyHue(key){
  return Math.round(160+152*(key.x+key.w/2)/KEYBOARD_SIZE.width+key.y*1.6);
}

export function mountKeyboardTrainer(host,{lang,connected,locks,onClose}){
  const doc=host.ownerDocument,view=doc.defaultView;
  const t=key=>copy[key][langIndex[lang]??0];
  const el=(tag,cls,text)=>{
    const node=doc.createElement(tag);node.className=cls;
    if(text!==undefined)node.textContent=text;return node;
  };
  const button=(cls,text,click)=>{
    const b=el("button",cls,text);b.type="button";b.addEventListener("click",click);return b;
  };
  const pane=el("section","kb-trainer");pane.dataset.keyboardDetail="";pane.dataset.lit=String(connected);pane.lang=lang;
  pane.dir=lang==="ar"?"rtl":"ltr";pane.setAttribute("aria-label",t("title"));
  const head=el("div","kb-head"),heading=el("h2","kb-heading",t("title"));
  const close=button("kb-close",t("back"),onClose);close.dataset.keyboardClose="";head.append(heading,close);
  const witness=el("div","kb-witness");
  const lcd=el("div","kb-readout");
  lcd.append(el("span","kb-readout-label",t("output")));
  const output=el("output","kb-last","—");output.dir="auto";output.dataset.keyboardOutput="";lcd.append(output);
  const tip=el("p","kb-tip",connected?t("hint"):t("offline"));tip.dataset.keyboardExplanation="";tip.setAttribute("role","status");
  witness.append(lcd,tip);
  const bar=el("div","kb-groups");bar.setAttribute("role","group");bar.setAttribute("aria-label",t("groups"));
  const stage=el("div","kb-stage"),scroll=el("div","kb-pan"),board=el("div","kb-board");
  const matrix=el("div","kb-matrix");matrix.dir="ltr";board.append(matrix);scroll.append(board);stage.append(scroll);
  const foot=el("div","kb-foot");
  const focus=el("button","kb-focus",t("focus"));focus.type="button";focus.dataset.keyboardFocus="";
  focus.setAttribute("aria-label",t("focus"));
  const flag=el("span","kb-wire-state",connected?t("connected"):t("noSignal"));
  const layout=el("span","kb-layout",t("layout"));foot.append(focus,flag,layout);
  pane.append(head,witness,bar,stage,foot);host.append(pane);

  const lamps=el("div","kb-indicators"), numLamp=el("span","kb-lamp","NUM"), capsLamp=el("span","kb-lamp","CAPS");
  lamps.setAttribute("aria-hidden","true");lamps.append(numLamp,capsLamp);matrix.append(lamps);
  let group="all",caps=locks.caps,num=locks.num,flashCode=null,flashTimer;
  const held=new Set(),latched=new Set(),capsByCode=new Map(),groupButtons=new Map();
  const layerOn=code=>held.has(code)||latched.has(code);
  const shiftOn=()=>layerOn("ShiftLeft")||layerOn("ShiftRight");
  function indicators(){
    numLamp.dataset.on=String(connected && num);capsLamp.dataset.on=String(connected && caps);
    for(const [code,cap] of capsByCode){
      cap.dataset.pressed=String(held.has(code)||latched.has(code)||flashCode===code);
      cap.dataset.locked=String(connected && (code==="NumLock" && num || code==="CapsLock" && caps));
    }
  }
  function showGroup(next){
    group=next;pane.dataset.zoom=group;lamps.hidden=group!=="all";
    const visible=group==="all"?KEYBOARD_KEYS:KEYBOARD_KEYS.filter(k=>k.group===group);
    const x0=group==="all"?0:Math.min(...visible.map(k=>k.x));
    const y0=group==="all"?0:Math.min(...visible.map(k=>k.y));
    const w=group==="all"?KEYBOARD_SIZE.width:Math.max(...visible.map(k=>k.x+k.w))-x0;
    const h=group==="all"?KEYBOARD_SIZE.height:Math.max(...visible.map(k=>k.y+k.h))-y0;
    board.style.setProperty("--kb-cols",w);board.style.setProperty("--kb-rows",h);
    for(const key of KEYBOARD_KEYS){
      const cap=capsByCode.get(key.code);
      cap.hidden=group!=="all"&&key.group!==group;
      if(cap.hidden)continue;
      cap.style.left=100*(key.x-x0)/w+"%";cap.style.top=100*(key.y-y0)/h+"%";
      cap.style.width=100*key.w/w+"%";cap.style.height=100*key.h/h+"%";
    }
    for(const [id,b] of groupButtons)b.setAttribute("aria-pressed",String(id===group));
    scroll.scrollLeft=0;
  }
  function show(value,why){output.textContent=value || "—";tip.textContent=t(why);}
  function lastFlash(code){
    if(flashTimer)view.clearTimeout(flashTimer);
    flashCode=code;flashTimer=view.setTimeout(()=>{flashCode=null;indicators();},190);
  }
  function send(key,physical=false){
    const c=key.code, mod=c==="ShiftLeft"||c==="ShiftRight"||c==="AltRight";
    if(!physical)lastFlash(c);
    if(!connected){show("—","offline");indicators();return;}
    if(mod){
      if(!physical){if(latched.has(c))latched.delete(c);else latched.add(c);}
      show(key.label,c==="AltRight"?"altgr":shiftOn()?"shift":"shiftOff");
    }else if(c==="CapsLock"){caps=!caps;locks.caps=caps;show(key.label,caps?"capsOn":"capsOff");}
    else if(c==="NumLock"){num=!num;locks.num=num;show(key.label,num?"numOn":"numOff");}
    else {
      const shift=shiftOn();
      const value=getKeyOutput(c,{shift,capsLock:caps,altGr:layerOn("AltRight"),numLock:num});
      if(/^F(?:[1-9]|1[0-2])$/.test(c))show(c,c==="F1"?"f1":c==="F5"?"f5":"fkey");
      else if(c==="Enter"||c==="NumpadEnter")show("↵","enter");
      else if(c==="Space")show("␣","space");
      else if(!num&&numberNavigation[c])show(numberNavigation[c],"numOff");
      else if(value)show(value,c.startsWith("Numpad")?"numOn":shift?"upper":"base");
      else show(key.label,key.group==="navigation"?"nav":/^(?:Control|Alt|Meta)/.test(c)?"mod":"control");
      latched.clear();
    }
    indicators();
  }
  for(const key of KEYBOARD_KEYS){
    const cap=button("kb-key",undefined,()=>{
      send(key);
      // A chosen key arms the explicit test button for the next physical keystroke.
      focus.focus({preventScroll:true});
    });
    cap.tabIndex=-1;cap.dataset.keyCode=key.code;cap.dataset.group=key.group;
    cap.setAttribute("aria-label",key.code==="ShiftLeft"?"Shift · L":key.code==="ShiftRight"?"Shift · R":key.label || key.code);
    cap.style.setProperty("--key-hue",keyHue(key));
    const face=el("span","kb-cap");cap.append(face);
    if(key.outline){
      const polygon="polygon("+key.outline.map(([x,y])=>x+"% "+y+"%").join(",")+")";
      cap.style.clipPath=polygon;face.style.clipPath=polygon;
    }
    const label=el("span","kb-legend",key.label);
    if(key.label.length>3)label.classList.add("kb-small-label");
    face.append(label);
    if(key.shift && key.shift!==key.label.toUpperCase())face.append(el("span","kb-upper",key.shift));
    if(key.altGr)face.append(el("span","kb-alt",key.altGr));
    capsByCode.set(key.code,cap);matrix.append(cap);
  }
  for(const id of groups){
    const b=button("kb-group",t(id),()=>showGroup(id));
    b.dataset.keyboardZoom=id;groupButtons.set(id,b);bar.append(b);
  }
  // Capture only when the explicit test button has keyboard focus. Browser shortcuts
  // with Ctrl/Meta/Alt, tab traversal and Escape retain their usual handling.
  function down(event){
    if(event.target!==focus || doc.activeElement!==focus || event.isComposing)return;
    const key=findKeyboardKey(event.code);
    if(!key || event.code==="Tab" || event.code==="Escape")return;
    const shortcutModifier=/^(Control|Meta)(Left|Right)$/.test(key.code) || key.code==="AltLeft";
    if(!shortcutModifier && (event.metaKey ||
      ((event.ctrlKey||event.altKey) && !event.getModifierState?.("AltGraph") && key.code!=="AltRight")))return;
    if(!shortcutModifier){event.preventDefault();event.stopPropagation();}
    if(event.repeat)return;
    held.add(key.code);
    if(group!=="all"){
      if(key.group!==group)showGroup(key.group);
      capsByCode.get(key.code).scrollIntoView({block:"nearest",inline:"nearest"});
    }
    send(key,true);
  }
  function up(event){
    if(!held.delete(event.code))return;
    event.preventDefault();event.stopPropagation();indicators();
  }
  function release(){held.clear();indicators();}
  focus.addEventListener("keydown",down);
  focus.addEventListener("keyup",up);
  focus.addEventListener("blur",release);
  pane.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();event.stopPropagation();onClose();}
  });
  showGroup(group);indicators();focus.focus({preventScroll:true});
  return {destroy(){if(flashTimer)view.clearTimeout(flashTimer);pane.remove();}};
}
