import { checkQuestStep } from "./catalog/quests.mjs";

// The exercise has one named file, two folders and one removable drive.
// Restore the contents from the saved exercise answer when mounting a later step.
export function createPracticeDisk(text, onDesktop = false) {
  const file = {name:"notiz.txt", text};
  const disk = {desktop:onDesktop ? file : null, notebook:onDesktop ? null : file, usb:null, clipboard:null};
  return {
    disk,
    moveIntoNotebook() {
      if (!disk.desktop) return false;
      disk.notebook = disk.desktop;
      disk.desktop = null;
      return true;
    },
    save(text) { disk.notebook.text = text; },
    copy() { disk.clipboard = {...disk.notebook}; },
    paste() {
      if (!disk.clipboard) return false;
      disk.usb = {...disk.clipboard};
      return true;
    }
  };
}

const words = {
  desk: ["Schreibtisch", "Desktop", "سطح المكتب", "Рабочий стол"],
  practiceDesktop: ["Übungs-Desktop", "Practice desktop", "سطح المكتب التدريبي", "Учебный рабочий стол"],
  fileKind: ["Textdatei", "Text file", "ملف نصي", "Текстовый файл"],
  folderKind: ["Ordner", "Folder", "مجلد", "Папка"],
  windowKind: ["Fenster", "Window", "نافذة", "Окно"],
  pick: ["Einmal links klicken", "Left-click once", "انقر بالزر الأيسر مرة واحدة", "Щёлкни левой кнопкой один раз"],
  tap: ["Einmal antippen", "Tap once", "المس مرة واحدة", "Коснись один раз"],
  enter: ["Eingabetaste", "Press Enter", "اضغط Enter", "Нажми Enter"],
  place: ["Hier ablegen", "Put it here", "ضعه هنا", "Положи сюда"],
  replaceDigit: ["Klicke hinter die 1. Mit der Rücktaste löschst du sie.", "Click after the 1. Press Backspace to erase it.", "انقر بعد الرقم 1. اضغط مفتاح الحذف للخلف لمسحه.", "Щёлкни после 1. Нажми Backspace, чтобы стереть цифру."],
  matchPhoto: ["Schreibe den Namen wie auf dem Foto.", "Type the name as it appears in the photo.", "اكتب الاسم كما يظهر في الصورة.", "Введи название как на фото."],
  folder: ["Mein Heft", "My notebook", "دفتري", "Моя тетрадь"],
  save: ["Datei speichern", "Save file", "حفظ الملف", "Сохранить файл"],
  apply: ["Einstellung übernehmen", "Apply settings", "تطبيق الإعدادات", "Применить настройки"],
  empty: ["Leer", "Empty", "فارغ", "Пусто"],
  emptyFolder: ["Dieser Ordner ist leer.", "This folder is empty.", "هذا المجلد فارغ.", "Эта папка пуста."],
  selected: ["Die Notiz ist ausgewählt. Klicke jetzt auf „Mein Heft“.", "The note is selected. Now click My notebook.", "تم تحديد الملاحظة. انقر الآن على «دفتري».", "Заметка выбрана. Теперь нажми на «Моя тетрадь»."],
  first: ["Der Ordner ist leer. Wähle zuerst das Blatt daneben.", "The folder is empty. Select the sheet next to it first.", "المجلد فارغ. اختر الورقة التي بجواره أولًا.", "Папка пуста. Сначала выбери лист рядом."],
  back: ["Zurück zum Schreibtisch", "Back to desktop", "العودة إلى سطح المكتب", "Вернуться на рабочий стол"],
  copy: ["Datei kopieren", "Copy file", "نسخ الملف", "Скопировать файл"],
  paste: ["Auf USB einfügen", "Paste onto USB", "اللصق على USB", "Вставить на USB"],
  copied: ["Die Kopie ist bereit. Füge sie auf dem Stick ein.", "The copy is ready. Paste it onto the drive.", "النسخة جاهزة. الصقها على ذاكرة USB.", "Копия готова. Вставь её на флешку."],
  copyFirst: ["Der Stick ist leer. Kopiere zuerst die Datei aus deinem Heft.", "The drive is empty. First copy the file from your notebook.", "الذاكرة فارغة. انسخ الملف من دفترك أولًا.", "Флешка пуста. Сначала скопируй файл из тетради."],
  close: ["Schließen", "Close", "إغلاق", "Закрыть"],
  original: ["Original", "Original", "الأصل", "Оригинал"],
  duplicate: ["Kopie", "Copy", "النسخة", "Копия"],
  craft: ["Das Raumschiff auf dem Foto heißt Luna 7.", "The spacecraft in the photo is called Luna 7.", "اسم المركبة في الصورة هو Luna 7.", "Корабль на фотографии называется Luna 7."],
  preview: ["Bildschirmvorschau", "Display preview", "معاينة الشاشة", "Предпросмотр экрана"],
  files: ["Dateien", "Files", "الملفات", "Файлы"],
  editor: ["Texteditor", "Text editor", "محرر النصوص", "Текстовый редактор"],
  settings: ["Einstellungen", "Settings", "الإعدادات", "Настройки"],
  enlarge: ["Arbeitsfläche vergrößern", "Enlarge desktop", "تكبير سطح المكتب", "Развернуть рабочий стол"],
  shrink: ["Arbeitsfläche verkleinern", "Restore desktop size", "تصغير سطح المكتب", "Уменьшить рабочий стол"],
  testPointer: ["Zeiger ausprobieren. Bewege die Maus, tippe auf eine Stelle oder nutze die Pfeiltasten.", "Try the pointer. Move the mouse, tap a spot or use the arrow keys.", "جرّب المؤشر بتحريك الفأرة أو لمس موضع أو استخدام مفاتيح الأسهم.", "Попробуй указатель. Передвинь мышь, коснись нужного места или используй клавиши со стрелками."],
};

function deskTools(step, context) {
  const {el} = context;
  const lang = ["de", "en", "ar", "ru"].indexOf(context.lang || step.lang || "de");
  const w = key => words[key][Math.max(0, lang)];
  const span = (cls, ...content) => el("span", {class: cls}, ...content);
  const control = (label, cls, click, attrs = {}) =>
    el("button", {type:"button", class:cls, click, ...attrs}, label);
  const app = step.id === "computer-scale" ? "settings" : step.id === "computer-edit" ? "editor" : "files";
  function appWindow(title,body,...extras) {
    const titlebar = el("div",{class:"desk-titlebar"},
      span("desk-app-title",el("i",{class:"desk-app-glyph","aria-hidden":"true"}),w("windowKind")+" · "+w(app)),
      span("desk-window-name",title));
    return el("div",{class:"desk-app-window"},titlebar,body,...extras);
  }
  function frame(title, body, ...extras) {
    let dialog;
    const zoomIcon = el("i", {class:"desk-zoom-icon","aria-hidden":"true"});
    const zoom = control(zoomIcon, "desk-zoom", toggleSize,
      {"aria-label":w("enlarge"), title:w("enlarge"), "aria-expanded":"false"});
    const home = body.classList.contains("desk-home");
    const panel = el("header",{class:"desk-panel"},
      span("desk-system",el("i",{class:"desk-orbit","aria-hidden":"true"}),w("practiceDesktop")),
      step.id === "computer-boot" ? null : zoom);
    const surface = home ? [body, ...extras] : appWindow(title,body,...extras);
    const stage = el("div",{class:"desk-stage"},surface);
    const screen = el("section",{class:"desk-screen","data-app":home ? "desktop" : app,
      "aria-label":home ? w("practiceDesktop") : w("practiceDesktop")+" · "+w(app)},panel,stage);
    function zoomLabel(expanded) {
      const label=w(expanded ? "shrink" : "enlarge");
      zoom.setAttribute("aria-expanded",String(expanded));
      zoom.setAttribute("aria-label",label);
      zoom.title=label;
    }
    function toggleSize() {
      if(dialog?.open) { dialog.close(); return; }
      dialog = el("dialog",{class:"desk-focus","aria-label":w("desk"), dir:screen.closest("[dir]")?.dir});
      screen.before(dialog);
      dialog.append(screen);
      zoomLabel(true);
      dialog.addEventListener("close",()=>{
        dialog.replaceWith(screen);
        zoomLabel(false);
        zoom.focus({preventScroll:true});
        dialog=null;
      },{once:true});
      dialog.showModal();
      zoom.focus({preventScroll:true});
    }
    return screen;
  }
  const paper = (content, name = "notiz.txt") => span("desk-sheet",
    el("span",{class:"desk-handwriting",dir:"ltr"},content),
    el("b",{class:"desk-file-name",dir:"ltr"},name));
  const folder = (filled = false) => span("desk-folder" + (filled ? " has-sheet" : ""),
    el("i",{class:"desk-folder-leaf","aria-hidden":"true"}), span("desk-folder-front",w("folder")));
  const rocket = () => el("div", {class:"desk-photo",role:"img","aria-label":w("craft")},
    el("div",{class:"desk-space","aria-hidden":"true"},
      span("desk-moon"), span("desk-ship",span("desk-fin"),span("desk-hull",span("desk-port"),span("desk-hull-id","7")))),
    el("b",{class:"desk-photo-name",dir:"ltr"},"Luna 7"));
  const noteText = typeof context.noteText === "string" ? context.noteText : "Luna 1";
  return {el,w,span,control,frame,appWindow,paper,folder,rocket,noteText};
}

export function firstDesktop({el,lang,onOpen}) {
  const {w,span,control,frame,appWindow,folder} = deskTools({id:"computer-boot"},{el,lang});
  const area = el("div",{class:"desk-landscape desk-home desk-first-home"});
  const target = control([folder(),span("desk-object-kind",w("folderKind"))],"desk-object",()=>{
    const open = appWindow(w("folder"),el("div",{class:"desk-empty-folder"},w("emptyFolder")));
    open.classList.add("desk-first-window");
    open.setAttribute("role","region");
    open.setAttribute("aria-label",w("folder")+" · "+w("emptyFolder"));
    open.tabIndex=-1;
    area.replaceChildren(open);
    open.focus({preventScroll:true});
    onOpen();
  },{"data-item":"folder","aria-label":w("folder")});
  area.append(target);
  const screen = frame(w("desk"),area);
  screen.classList.add("desk-first-desktop");
  return screen;
}

function moveFile(step,draft,context) {
  const {el,w,span,control,frame,paper,folder,noteText} = deskTools(step,context);
  const drive = createPracticeDisk(noteText,true);
  let picked = draft?.[0] === "note";
  const status = el("p",{class:"desk-status",role:"status"},picked ? w("selected") : "");
  const cue = span("desk-object-cue",span("desk-mouse-cue",w("pick")),
    span("desk-touch-cue",w("tap")),span("desk-key-cue",w("enter")));
  const note = control([paper(drive.disk.desktop.text),span("desk-object-kind",w("fileKind")),cue],
    "desk-object quest-tile",select,{"data-item":"note",draggable:"true","aria-pressed":String(picked)});
  const dest = control([folder(),span("desk-object-kind",w("folderKind")),span("desk-object-cue",w("place"))],
    "desk-object quest-tile",place,{"data-item":"folder"});
  note.toggleAttribute("data-next",!picked);
  dest.toggleAttribute("data-next",picked);
  function select() {
    picked = true;
    note.setAttribute("aria-pressed","true");
    note.removeAttribute("data-next");
    dest.setAttribute("data-next","");
    context.onChange(["note"]);
    status.textContent = w("selected");
  }
  function place() {
    if (!picked) { status.textContent = w("first"); return; }
    if (!drive.moveIntoNotebook()) return;
    note.hidden = drive.disk.desktop === null;
    dest.replaceChildren(folder(Boolean(drive.disk.notebook)));
    context.onChange(["note","folder"]);
    context.onComplete();
  }
  note.addEventListener("dragstart",e=>{ select(); e.dataTransfer.setData("text/plain","notiz.txt"); e.dataTransfer.effectAllowed="move"; });
  dest.addEventListener("dragover",e=>{ if(picked){e.preventDefault(); e.dataTransfer.dropEffect="move";} });
  dest.addEventListener("drop",e=>{ if(picked){e.preventDefault();place();} });
  return frame(w("desk"),el("div",{class:"desk-landscape desk-pair desk-home"},note,dest),status);
}

function editFile(step,draft,context) {
  const {el,w,frame,control,rocket,noteText} = deskTools(step,context);
  const drive = createPracticeDisk(noteText);
  const field = el("textarea",{class:"quest-editor desk-ink","data-kind":"typing",rows:2,dir:"ltr",
    maxlength:4096,spellcheck:"false",autocomplete:"off",autocapitalize:"off","aria-label":"notiz.txt"});
  field.value = typeof draft === "string" ? draft : drive.disk.notebook.text;
  function save() { drive.save(field.value); context.onChange(drive.disk.notebook.text); context.onComplete(); }
  field.addEventListener("keydown",event=>{
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {event.preventDefault();save();}
  });
  const button = control(w("save"),"desk-command desk-save",save);
  const hint = el("span",{class:"desk-edit-cue"});
  function showNext() {
    const ready = checkQuestStep(step,field.value).ok;
    hint.hidden = ready;
    hint.textContent = w(field.value === step.initial ? "replaceDigit" : "matchPhoto");
    field.setAttribute("aria-description",ready ? w("save") : hint.textContent);
    button.toggleAttribute("data-next",ready);
  }
  field.addEventListener("input",()=>{showNext();context.onChange(field.value);});
  showNext();
  return frame(w("folder"),el("div",{class:"desk-landscape desk-editor-table"},rocket(),
    el("div",{class:"desk-editor-column"},el("label",{class:"desk-writing-pad"},
      el("span",{class:"desk-file-name",dir:"ltr"},"notiz.txt"),field,hint),button)));
}

function openFile(step,draft,context) {
  const {el,w,control,frame,paper,folder,rocket,noteText} = deskTools(step,context);
  const {disk} = createPracticeDisk(noteText);
  const area = el("div",{class:"desk-landscape desk-explorer"});
  const screen = frame(w("desk"),area);
  const path = screen.querySelector(".desk-window-name");
  function nav(location, focusFirst = false) {
    path.textContent = location === "folder" ? w("desk")+" / "+w("folder") : location === "photo" ? "foto.jpg" : w("desk");
    area.replaceChildren();
    function go(next) { context.onChange(next==="folder" ? ["folder"] : []); nav(next,true); }
    if(location==="folder"){
      const file = control(paper(disk.notebook.text,disk.notebook.name),"desk-object quest-tile",()=>{
        context.onChange(["folder","note"]);context.onComplete();
      },{"data-item":"note"});
      area.append(file);
    } else if(location==="photo") {
      area.append(rocket());
    } else {
      area.append(control(folder(true),"desk-object quest-tile",()=>go("folder"),{"data-item":"folder"}),
        control(rocket(),"desk-object quest-tile",()=>go("photo"),{"data-item":"photo","aria-label":"foto.jpg"}));
    }
    if(location!=="desk") area.append(control(w("back"),"desk-command desk-back",()=>go("desk")));
    if(focusFirst) area.querySelector("button")?.focus({preventScroll:true});
  }
  nav(draft?.[0]==="folder" ? "folder" : "desk");
  return screen;
}

function display(step,draft,context,result=false) {
  const {el,w,control,frame,span,folder,noteText} = deskTools(step,context);
  const values = {...draft};
  const pointer = el("span",{class:"desk-arrow quest-display-pointer","aria-hidden":"true"});
  function showNote() {
    openMini("notiz.txt",el("samp",{class:"desk-mini-content",dir:"auto"},noteText));
  }
  const file = control("notiz.txt","desk-mini-file",showNote);
  const home = control(folder(true),"desk-preview-folder",()=>openMini(w("folder"),file),{"aria-label":w("folder")});
  const panes = el("div",{class:"desk-preview-windows"});
  const openNote = control(el("span",{},el("small",{},"notiz.txt"),el("samp",{dir:"auto"},noteText)),
    "desk-paper-preview",showNote);
  const glass = el("div",{class:"desk-display-window quest-test-display",role:"group",tabindex:0,"aria-label":w("testPointer")},
    el("div",{class:"desk-glow"},home,openNote,panes),pointer);
  function openMini(title,content) {
    const close = control("×","desk-mini-close",()=>{
      panes.replaceChildren();
      home.focus({preventScroll:true});
    },{"aria-label":w("close")});
    panes.replaceChildren(el("section",{class:"desk-mini-window","aria-label":title},
      el("header",{},title,close),content));
    (content === file ? file : close).focus({preventScroll:true});
  }
  let x=53, y=56;
  function point(nextX,nextY) {
    x=Math.max(0,Math.min(100,nextX));
    y=Math.max(0,Math.min(100,nextY));
    glass.style.setProperty("--pointer-x",x+"%");
    glass.style.setProperty("--pointer-y",y+"%");
  }
  function atPointer(event) {
    const bounds=glass.getBoundingClientRect();
    point((event.clientX-bounds.left)/bounds.width*100,(event.clientY-bounds.top)/bounds.height*100);
  }
  glass.addEventListener("pointermove",atPointer);
  glass.addEventListener("pointerdown",atPointer);
  glass.addEventListener("keydown",event=>{
    const moves={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]};
    const delta=moves[event.key];
    if(event.target!==glass || !delta) return;
    event.preventDefault();
    point(x+delta[0],y+delta[1]);
  });
  const controls = el("div",{class:"desk-settings"});
  const indicators = [];
  function paint() {
    glass.style.setProperty("--pointer-size",10+Number(values.pointer)*7+"px");
    glass.style.setProperty("--brightness",13+Number(values.light)*13+"%");
    for (const {d,output,field,less,more} of indicators) {
      field.value = values[d.id]; output.textContent = values[d.id]+" / "+d.max;
      less.disabled = values[d.id] <= d.min; more.disabled = values[d.id] >= d.max;
    }
  }
  for(const d of step.dials) {
    values[d.id] ??= d.initial;
    if(result) continue;
    const field = el("input",{type:"range",min:d.min,max:d.max,step:d.step,"aria-label":d.label});
    const output = el("output",{});
    function set(n) {values[d.id]=n;paint();context.onChange({...values});}
    field.addEventListener("input",()=>set(field.valueAsNumber));
    const less=control("−","desk-nudge",()=>set(values[d.id]-d.step),{"aria-label":d.label+" −"});
    const more=control("+","desk-nudge",()=>set(values[d.id]+d.step),{"aria-label":d.label+" +"});
    indicators.push({d,output,field,less,more});
    controls.append(el("div",{class:"desk-setting"},el("div",{},d.label,output),
      el("div",{class:"desk-adjust"},less,field,more)));
  }
  paint();
  if(!result) controls.append(control(w("apply"),"desk-command desk-apply",()=>{context.onChange({...values});context.onComplete();}));
  return frame(w("preview"),el("div",{class:"desk-landscape desk-display-form"},glass,result ? null : controls));
}

function backup(step,draft,context,done=false) {
  const {el,w,span,control,frame,paper,folder,noteText} = deskTools(step,context);
  const drive = createPracticeDisk(noteText);
  if(done || draft?.includes("copy")) drive.copy();
  if(done) drive.paste();
  const status=el("p",{class:"desk-status",role:"status"},drive.disk.clipboard && !done ? w("copied") : "");
  const detail=el("div",{class:"desk-detail"});
  const source=el("section",{class:"desk-storage"},folder(true));
  const target=el("section",{class:"desk-storage"},span("desk-stick",span("desk-stick-head"),span("desk-stick-case","USB")));
  function open(location,file) {
    const trigger = document.activeElement;
    const close = control(w("close"),"desk-command",()=>{detail.replaceChildren();trigger?.focus({preventScroll:true});});
    detail.replaceChildren(el("section",{class:"desk-inspector","aria-label":"notiz.txt"},
      el("strong",{},location+" / "+file.name),paper(file.text,file.name),close));
    close.focus({preventScroll:true});
  }
  function thumbnail(file,location,kind) {
    return control(paper(file.text,file.name),"desk-object desk-thumb",()=>open(location,file),
      {"aria-label":w(kind)+" · "+file.name});
  }
  source.append(thumbnail(drive.disk.notebook,w("folder"),"original"));
  function doCopy() {drive.copy();context.onChange(["copy"]);status.textContent=w("copied");source.classList.add("desk-copied");}
  function doPaste() {
    if(!drive.paste()){status.textContent=w("copyFirst");return;}
    context.onChange(["copy","paste"]);context.onComplete();
  }
  if(done) {
    target.append(thumbnail(drive.disk.usb,"USB","duplicate"));
  } else {
    source.append(control(w("copy"),"desk-command quest-tile",doCopy,{"data-item":"copy"}));
    target.append(span("desk-empty",w("empty")),control(w("paste"),"desk-command quest-tile",doPaste,{"data-item":"paste"}));
    if(drive.disk.clipboard)source.classList.add("desk-copied");
  }
  return frame(w("folder")+" / USB",el("div",{class:"desk-landscape desk-backup"},source,target),status,detail);
}

export function makeDesktopWidget(step,draft,context) {
  const create = {"computer-move":moveFile,"computer-edit":editFile,"computer-open":openFile,
    "computer-scale":display,"computer-backup":backup}[step.id];
  return create ? create(step,draft,context) : null;
}

export function desktopResult(step,answer,context) {
  if(step.id==="computer-backup") return backup(step,answer,context,true);
  if(step.id==="computer-scale") return display(step,answer,context,true);
  const {el,w,frame,paper,folder,noteText} = deskTools(step,context);
  if(step.id==="computer-move") return frame(w("desk")+" / "+w("folder"),
    el("div",{class:"desk-landscape desk-filed"},folder(true),paper(noteText)));
  if(step.id==="computer-open" || step.id==="computer-edit") return frame(w("folder")+" / notiz.txt",
    el("div",{class:"desk-landscape desk-read"},paper(step.id==="computer-edit" ? answer : noteText)));
  return null;
}
