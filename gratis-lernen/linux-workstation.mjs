import { questCue } from "./quest-cues.mjs";

// The terminal and Files display the same practice filesystem. Browsing in Files
// has its own location, just like a file manager beside a shell on a desktop.
const locales = {de:0,en:1,ar:2,ru:3};
const labels = {
  system:["Linux-Desktop","Linux desktop","سطح مكتب لينكس","Рабочий стол Linux"],
  brand:["Simulierter Linux-Desktop","Simulated Linux desktop","سطح مكتب لينكس التدريبي","Модель рабочего стола Linux"],
  session:["Lokale Sitzung","Local session","جلسة محلية","Локальный сеанс"],
  task:["Aufgabe","Exercise","التمرين","Задание"],
  apps:["Anwendungen","Applications","التطبيقات","Приложения"],
  terminal:["Terminal","Terminal","الطرفية","Терминал"],
  files:["Dateien","Files","الملفات","Файлы"],
  editor:["Texteditor","Text editor","محرّر النصوص","Редактор"],
  outside:["Rechner ansehen","Inspect computer","اكتشف مكوّنات الحاسوب","Осмотреть компьютер"],
  openTerminal:["Terminal öffnen","Open terminal","افتح الطرفية","Открыть терминал"],
  openEditor:["Datei bearbeiten","Edit file","حرّر الملف","Редактировать файл"],
  command:["Befehl eingeben","Enter a command","أدخل أمرًا","Ввести команду"],
  run:["Ausführen","Run","تنفيذ","Выполнить"],
  maximize:["Fenster vergrößern","Maximize window","كبّر النافذة","Развернуть окно"],
  restore:["Fenster wiederherstellen","Restore window","استعد حجم النافذة","Вернуть размер окна"],
  minimize:["Fenster minimieren","Minimize window","صغّر النافذة","Свернуть окно"],
  empty:["Dieser Ordner ist leer.","This folder is empty.","هذا المجلد فارغ.","Эта папка пуста."],
  up:["Übergeordneten Ordner öffnen","Open parent directory","افتح المجلد الأعلى","В папку выше"],
  parent:["Übergeordnet","Parent directory","المجلد الأعلى","Родительская папка"],
  current:["Aktueller Ordner","Current folder","المجلد الحالي","Текущая папка"],
  back:["Zurück zum Ordner","Back to folder","العودة إلى المجلد","Назад к папке"],
  folder:["Ordner","Folder","مجلد","Папка"],
  file:["Datei","File","ملف","Файл"],
  retry:["Sieh dir die Ausgabe im Terminal noch einmal an.","Look at the terminal output again.","راجع نتيجة الأمر في الطرفية.","Ещё раз посмотри на вывод терминала."],
  history:["Terminalverlauf","Terminal history","سجل الطرفية","История терминала"],
  options:["Antwort auswählen","Choose an answer","اختر إجابة","Выбрать ответ"],
  terminalDrive:["Terminal-Ordner","Terminal directory","مجلد الطرفية","Папка терминала"],
  switchFolder:["Zum Terminal-Ordner","Go to the terminal folder","إلى مجلد الطرفية","К папке терминала"],
  returnFiles:["Ordnerauswahl anzeigen","Show folder choices","اعرض خيارات المجلد","Показать выбор папок"],
  previous:["Antwort des Terminals","Terminal’s answer","إجابة الطرفية","Ответ терминала"],
  nextCard:["Neue Signalkarte","New signal card","بطاقة الإشارة الجديدة","Новая карточка сигнала"],
  missingFolder:["Der Ordner fehlt. Lege ihn im Terminal wieder an.","The folder is missing. Create it again in the terminal.","المجلد غير موجود. أعد إنشاؤه في الطرفية.","Папка отсутствует. Создай её снова в терминале."],
  entry:["Bereit","Ready","جاهز","Готово"]
};

const desktopSessions = new WeakMap();
const folderTasks = new Set(["bash-location","bash-list","bash-mkdir","bash-enter"]);
function parentPath(path) {
  return path.slice(0,path.lastIndexOf("/")) || "/";
}

export function linuxWorkstation({el,lang,step,session,phase,heading,instruction,writeText,tools,editor,
  onEnter,onSubmit,onReview,onHardware,onDraft,evidence,transfer,reviewOutput,choices=[],draft=""}) {
  const language = locales[lang] ?? 0;
  const t = key => labels[key][language];
  const icon = key => el("span",{class:"lx-icon lx-i-"+(key==="files"?"folder":key),"aria-hidden":"true"});
  const button = (label,fn,cls,attrs={}) =>
    el("button",{type:"button",class:cls,click:fn,...attrs},label);
  const title = el("h1",{class:"lx-title",tabindex:"-1"},heading ?? step.title);
  const tip = instruction ? writeText(instruction) : null;
  tip?.classList.add("quest-instruction","lx-tip");
  if(tip && phase===3){tip.classList.add("quest-feedback");tip.dataset.ok="true";tip.setAttribute("role","status");}
  const checkingFiles = phase===2 && folderTasks.has(step.id);
  const cue = phase === 2 ? questCue(step.id, lang) : null;
  const isEditorTask=step.kind==="typing";
  const mainApp = isEditorTask ? "editor" : "terminal";
  const editorPath=isEditorTask ? session.locationFor(step.id)+"/"+step.fileName : null;
  let state=desktopSessions.get(session);
  if (!state) {
    state={hidden:new Set(),folder:session.cwd,zoom:null};
    desktopSessions.set(session,state);
  }
  if (state.step!==step.id || state.phase!==phase) {
    if(state.step!==step.id || phase<2)state.reference=null;
    if(phase===2 && !state.reference) {
      // The exercise records an observation. Later commands may change the live terminal.
      state.reference={cwd:session.cwd,entries:session.list() ?? [],output:reviewOutput ?? "",file:editorPath ? session.read(editorPath) : null};
    }
    if(checkingFiles)state.folder=state.reference.cwd;
    else if(state.step!==step.id && session.cwd!==state.lastCwd)state.folder=session.cwd;
    const target=checkingFiles || (phase===3 && folderTasks.has(step.id)) ? "files" : mainApp;
    state.active=target;state.hidden.delete(target);state.file=null;
    if(step.id==="bash-location" && phase===1)state.hidden.add("files");
    if(state.zoom)state.zoom=target;
    state.phase=phase;state.step=step.id;
  } else if (state.active==="editor" && !isEditorTask) state.active="terminal";
  state.lastCwd=session.cwd;
  const stat=el("p",{class:"quest-feedback lx-feedback",role:"status","data-ok":"false"});
  const taskBody=el("div",{class:"lx-task-copy"},title,tip);
  const task=el("header",{class:"lx-task"},el("div",{class:"lx-counter","aria-label":t("task")+" "+(phase+1)+" / 4"},
    String(phase+1).padStart(2,"0"),el("small",{},"/ 04")),taskBody);
  const dock=el("nav",{class:"lx-dock","aria-label":t("apps")});
  const space=el("div",{class:"lx-space"});
  const top=el("div",{class:"lx-panel"},el("div",{class:"lx-brand",title:t("brand")},icon("system"),t("system")),
    el("span",{class:"lx-session"},icon("local"),t("session")));
  const desk=el("div",{class:"linux-workstation","data-phase":phase,"aria-label":t("brand")},el("div",{class:"lx-wallpaper","aria-hidden":"true"}),top,task,space,dock);
  const hardwareButton = () => button([icon("computer"),el("span",{},t("outside"))],onHardware,"lx-dock-app lx-hardware",{"aria-label":t("outside")});
  if(phase===0 && step.id==="bash-location") {
    // The first window appears only after the learner opens its actual desktop shortcut.
    desk.dataset.startup="true";
    const launcher=button([icon("terminal"),el("span",{class:"lx-launcher-name"},t("terminal"))],onEnter,
      "lx-desktop-launcher",{"data-lesson-object":step.id,"aria-label":t("openTerminal")});
    space.append(launcher);
    if(onHardware)dock.append(hardwareButton());
    else dock.hidden=true;
    return desk;
  }
  const panels=new Map(), handles=new Map(), zoomButtons=new Map();
  function activate(app) {
    state.active=app;state.hidden.delete(app);
    if(state.zoom && state.zoom!==app) state.zoom=null;
    syncApps();
  }
  function appButton(app) {
    const b=button([icon(app),el("span",{},t(app))],()=>{
      activate(app);
      const panel=panels.get(app);
      (panel.querySelector("[data-lesson-object]") ?? (app==="terminal" ? field : panel)).focus({preventScroll:true});
    },"lx-dock-app",{"aria-label":t(app)});
    handles.set(app,b);dock.append(b);
  }
  function syncApps() {
    desk.dataset.active=state.active;desk.dataset.zoom=state.zoom || "";
    for(const [app,panel] of panels) {
      panel.dataset.active=String(app===state.active);
      panel.hidden=state.hidden.has(app) || Boolean(state.zoom && state.zoom!==app);
      handles.get(app)?.setAttribute("aria-pressed",String(app===state.active && !panel.hidden));
      const z=zoomButtons.get(app);
      if(z){z.setAttribute("aria-label",t(state.zoom===app?"restore":"maximize"));z.title=z.getAttribute("aria-label");z.setAttribute("aria-pressed",String(state.zoom===app));}
    }
  }
  function windowFor(app,body,sub) {
    const hide=button("−",()=>{
      state.hidden.add(app);state.zoom=null;
      if(state.active===app)state.active=[...panels.keys()].find(id=>!state.hidden.has(id)) || "";
      syncApps();handles.get(app)?.focus({preventScroll:true});
    },"lx-window-control",{"aria-label":t("minimize"),title:t("minimize")});
    const zoom=button(icon("expand"),()=>{
      state.zoom=state.zoom===app?null:app;
      state.active=app;syncApps();
    },"lx-window-control",{"aria-label":t("maximize"),title:t("maximize")});
    zoomButtons.set(app,zoom);
    const panel=el("section",{class:"lx-window lx-window-"+app,"data-app":app,tabindex:"-1","aria-label":t(app)},
      el("header",{class:"lx-windowbar"},icon(app),el("strong",{},t(app)),sub?el("span",{class:"lx-window-sub",dir:"auto"},sub):null,
        el("div",{class:"lx-window-operations"},hide,zoom)),body);
    function markActive(event) {
      if(state.active===app || event.target.closest(".lx-window-operations"))return;
      activate(app);
    }
    panel.addEventListener("pointerdown",markActive);
    panel.addEventListener("focusin",markActive);
    panels.set(app,panel);space.append(panel);
  }
  const history=el("div",{class:"lx-scroll-log",role:"log","aria-live":"off","aria-label":t("history"),dir:"ltr"});
  const current=el("span",{class:"lx-prompt-path",dir:"ltr"},session.cwd);
  const marker=()=>el("span",{class:"lx-prompt-sign","aria-hidden":"true"},"$");
  function paintLog() {
    history.replaceChildren();
    for(const row of session.history){
      if(row.kind==="location") {
        history.append(el("p",{class:"lx-location",dir:"auto"},row.output || row.nextCwd));
        continue;
      }
      const entry=el("div",{class:"lx-entry"},el("div",{class:"lx-command"},
        el("span",{class:"lx-log-path"},row.cwd),marker(),el("code",{},row.command)));
      if(row.output)entry.append(el("pre",{class:"lx-output"+(row.ok?"":" lx-error"),dir:"auto"},row.output));
      history.append(entry);
    }
    current.textContent=session.cwd;
    history.scrollTop=history.scrollHeight;
  }
  const prompt=el("div",{class:"lx-prompt-head"},el("span",{class:"lx-user"},"lern"),el("span",{"aria-hidden":"true"}," · "),current);
  const terminalBody=el("div",{class:"lx-terminal-body"},history);
  const graded=phase===1 && !isEditorTask;
  const field=el("input",{class:"lx-command-input "+(graded?"quest-editor":"lx-side-input"),type:"text",dir:"ltr",autocomplete:"off",autocapitalize:"off",
    autocorrect:"off",spellcheck:"false",enterkeyhint:"go",placeholder:t("command"),"aria-label":t("command")});
  const firstCommand=graded && step.id==="bash-location";
  if(graded){
    field.dataset.lessonFocus="true";
    if(tip){tip.id="lx-command-instruction";field.setAttribute("aria-describedby",tip.id);}
  }
  field.value=graded && typeof draft==="string"?draft:"";
  let historyIndex=-1,unsent="";
  const run=el("button",{type:graded?"submit":"button",class:"lx-run "+(graded?"quest-primary":"lx-side-run"),title:t("run"),"aria-label":t("run")+" (Enter)"},
    firstCommand?el("span",{class:"lx-enter-word",lang:"en"},"Enter"):null,el("span",{"aria-hidden":"true"},"↵"));
  const announced=el("span",{class:"lx-assistive",role:"status","aria-atomic":"true"});
  const line=el("div",{class:"lx-input-line"+(graded?" quest-command-line":"")},marker(),field,run);
  const form=el(graded?"form":"div",{class:"lx-terminal-form"},prompt,line);
  function updateInput() {
    run.disabled=!field.value.trim();
    if(graded){stat.textContent="";onDraft?.(field.value);}
  }
  run.disabled=!field.value.trim();
  field.addEventListener("input",()=>{historyIndex=-1;updateInput();});
  function execute() {
    const command=field.value;if(!command.trim())return;
    const before=session.cwd;
    const result=session.run(command);
    if(phase<2 && state.folder===before && before!==session.cwd){state.folder=session.cwd;state.file=null;}
    state.lastCwd=session.cwd;field.value="";run.disabled=true;historyIndex=-1;
    paintLog();paintFiles();
    announced.textContent=result.output || session.cwd;
    if(graded) {
      stat.textContent="";
      const reply=onSubmit?.(command,result,stat);
      if(typeof reply==="string")stat.textContent=reply;
    }
    if(field.isConnected)field.focus({preventScroll:true});
  }
  field.addEventListener("keydown",event=>{
    if(!graded && event.key==="Enter" && !event.isComposing){event.preventDefault();execute();return;}
    const backwards=event.key==="ArrowUp";if(!backwards && event.key!=="ArrowDown")return;
    const commands=[...session.commands].reverse();
    if(!commands.length)return;
    event.preventDefault();
    if(historyIndex===-1)unsent=field.value;
    historyIndex=Math.max(-1,Math.min(commands.length-1,historyIndex+(backwards?1:-1)));
    field.value=historyIndex<0?unsent:commands[historyIndex];updateInput();
  });
  if(graded)form.addEventListener("submit",event=>{event.preventDefault();execute();});
  else run.addEventListener("click",execute);
  if(phase===0 && !isEditorTask){
    const start=button(t("command"),onEnter,"lx-activate-input",{"data-lesson-object":step.id});
    terminalBody.append(prompt,el("div",{class:"lx-input-line"},marker(),start));
  } else terminalBody.append(form,announced);
  if(graded)terminalBody.append(stat);
  windowFor("terminal",terminalBody,"Bash");
  const fileBody=el("div",{class:"lx-file-body"});
  windowFor("files",fileBody);
  if(isEditorTask) {
    const source=editor || el("pre",{class:"lx-saved-file",dir:"ltr"}, state.reference?.file ?? session.read(editorPath) ?? "");
    const open=phase===0?button(t("openEditor"),onEnter,"lx-activate-input",{"data-lesson-object":step.id}):null;
    windowFor("editor",el("div",{class:"lx-editor-body"},source,open),step.fileName);
  }
  function choose(value,path) {
    // The following checkpoint can be drawn synchronously in reduced-motion mode.
    const previous=state.folder;
    if(path && session.list(path)===null){stat.textContent=t("missingFolder");return;}
    if(path)state.folder=path;
    const accepted=onReview?.(value);
    if(accepted===false) {
      state.folder=previous;
      stat.textContent=cue?.retry ?? t("retry");
      if (cue?.probe?.card) {
        taskBody.querySelector('[data-key="'+cue.probe.key+'"]')?.setAttribute("data-field-hint","");
      }
    }
  }
  function referenceLine() {
    return el("div",{class:"lx-linked-output"},
      el("span",{},icon("terminal"),t("previous")),el("samp",{dir:"ltr"},state.reference.output));
  }
  const pickClass=checkingFiles?" quest-result-pick":"";
  function paintFiles() {
    fileBody.replaceChildren();
    const dir=checkingFiles ? state.reference.cwd : (state.folder || session.cwd);
    const entries=checkingFiles ? state.reference.entries : session.list(dir) ?? [];
    const go=(next)=>{state.folder=next;state.file=null;paintFiles();};
    const path=el("div",{class:"lx-pathbar"},icon("folder"));
    if(checkingFiles && (step.id==="bash-location" || step.id==="bash-enter" || step.id==="bash-mkdir")) {
      const currentValue=step.id==="bash-mkdir"?dir.split("/").pop()+"/":dir;
      if(step.id==="bash-location")path.append(el("span",{class:"lx-current-label"},t("current")));
      path.append(button(dir,()=>choose(currentValue,dir),"lx-path lx-selectpath"+pickClass,{dir:"ltr","aria-label":currentValue}));
      if(step.id==="bash-enter" && dir!=="/werkstatt")
        path.append(button("/werkstatt",()=>choose("/werkstatt","/werkstatt"),"lx-root-choice"+pickClass,{dir:"ltr"}));
    } else path.append(el("span",{class:"lx-path",dir:"ltr"},dir));
    if(!checkingFiles && dir!=="/")path.append(button("↑",()=>go(parentPath(dir)),"lx-up",{title:t("up"),"aria-label":t("up")}));
    fileBody.append(path);
    if(checkingFiles && state.reference.output)fileBody.append(referenceLine());
    if(state.file) {
      fileBody.append(button("‹ "+t("back"),()=>go(dir),"lx-file-back"),
        el("strong",{class:"lx-filename",dir:"ltr"},state.file.slice(state.file.lastIndexOf("/")+1)),
        el("pre",{class:"lx-file-content",dir:"auto"},session.read(state.file) ?? ""));
      return;
    }
    const grid=el("div",{class:"lx-files-grid"});
    for(const entry of entries){
      const directory=entry.type==="directory";
      const full=entry.path;
      const value=step.id==="bash-location" || step.id==="bash-enter"?full:step.id==="bash-mkdir" && directory?entry.name+"/":entry.name;
      const b=button([icon(directory?"foldertile":"filetile"),el("span",{class:"lx-item-name",dir:"ltr"},entry.name)],
        ()=>{if(checkingFiles){choose(value,directory?full:null);return;}
          if(directory)go(full);else{state.file=full;paintFiles();}},
        "lx-item"+pickClass,{"aria-label":checkingFiles?value:entry.name,title:entry.name+" · "+t(directory?"folder":"file"),"data-path":full});
      grid.append(b);
    }
    fileBody.append(entries.length?grid:el("p",{class:"lx-empty"},t("empty")));
    if(!checkingFiles && dir!==session.cwd)fileBody.append(button(t("switchFolder"),()=>go(session.cwd),"lx-file-back"));
    if(checkingFiles)fileBody.append(stat);
  }
  paintLog();paintFiles();
  const receiptChoices=()=> {
    const group=el("div",{class:"lx-answers",role:"group","aria-label":t("options")});
    for(const choice of choices) {
      const value=typeof choice==="string"?choice:choice.value;
      group.append(button(typeof choice==="string"?choice:choice.label,()=>choose(value),"lx-answer quest-result-pick"));
    }
    taskBody.append(group,stat);
  };
  if(phase===2 && !checkingFiles){
    if(cue.probe?.card) {
      const {card,selector,file}=cue.probe;
      taskBody.append(el("section",{class:"lx-transfer-card","aria-label":t("nextCard")},
        el("strong",{},t("nextCard")),
        el("code",{dir:"ltr"},file+" · "+selector),
        el("dl",{dir:"ltr"},Object.entries(card).map(([key,value])=>
          el("div",{"data-key":key},el("dt",{},key),el("dd",{},JSON.stringify(value)))))));
    } else if(state.reference.output && !isEditorTask && !evidence)taskBody.append(referenceLine());
    receiptChoices();
    if(evidence)terminalBody.append(evidence);
  }
  if(phase===3 && transfer){taskBody.append(...(Array.isArray(transfer)?transfer:[transfer]));}
  for(const app of panels.keys())appButton(app);
  if(onHardware)dock.append(hardwareButton());
  if(tools)dock.append(tools);
  syncApps();
  // Initially detached while the chamber replaces its active view.
  requestAnimationFrame(()=>{if(history.isConnected)history.scrollTop=history.scrollHeight;});
  return desk;
}
