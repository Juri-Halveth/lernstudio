import { drawClassroomBackdrop, evaluateRoomCommand, roomCanvasSize } from "./room.mjs";
import { mountLessonHeft } from "./heft.mjs";
import { lessonSound } from "./lesson-sound.mjs";

const controls = {
  de: ["Zurück im Raum", "Bildschirm vergrößern", "Bildschirm verkleinern", "Lernbildschirm"],
  en: ["Return to the room", "Enlarge screen", "Reduce screen", "Lesson screen"],
  ar: ["العودة إلى الغرفة", "تكبير الشاشة", "تصغير الشاشة", "شاشة الدرس"],
  ru: ["Вернуться в класс", "Увеличить экран", "Уменьшить экран", "Учебный экран"],
};
const missionLabel={de:"Deine Aufgabe",en:"Your task",ar:"مهمتك",ru:"Твоё задание"};
const libraryLabel={de:"Zur Bibliothek",en:"Back to library",ar:"العودة إلى المكتبة",ru:"В библиотеку"};

function practiceTerminal(el, lang) {
  const [name, run, unsupported] = {
    de:["Bash-Übung","Ausführen","Verfügbare Befehle"],
    en:["Bash practice","Run","Available commands"],
    ar:["تدريب Bash","تنفيذ","الأوامر المتاحة"],
    ru:["Практика Bash","Выполнить","Доступные команды"]
  }[lang];
  const help = "pwd · ls · cat orbit.txt · wc -l orbit.txt";
  const input = el("input",{type:"text",dir:"ltr",maxlength:"96","aria-label":name,
    autocomplete:"off",autocapitalize:"off",spellcheck:"false"});
  const output = el("pre",{role:"status",dir:"auto"});
  const form = el("form",{},el("span",{"aria-hidden":"true"},"$"),input,el("button",{type:"submit"},run));
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const result = evaluateRoomCommand(input.value,"room-bash-list");
    output.textContent = result.accepted ? result.output : unsupported+" · "+help;
  });
  return el("details",{class:"desk-terminal"},el("summary",{},name," · ",el("bdi",{dir:"ltr"},"/campus")),
    el("code",{dir:"ltr"},help),form,output);
}

export function mountClassroom(host, { entry, lang, title, mode, profile, el, approach, notebookEntry }) {
  const [back, enlarge, reduce, screen] = controls[lang];
  const canvas = el("canvas", {class:"classroom-view", "aria-hidden":"true"});
  const content = el("div", {class:"monitor-page"});
  const toggle = el("button", {type:"button", class:"monitor-expand", "aria-pressed":"false"}, enlarge);
  const isWorkshop = mode==="workshop";
  const roomLink = el("a", {class:"desk-back", href:isWorkshop?"#atlas/workshop":mode==="read"?"#atlas/library":"#room/"+encodeURIComponent(entry.id)},
    "‹ ",isWorkshop ? {de:"Werkstätten",en:"Workshops",ar:"الورش",ru:"Мастерские"}[lang] : mode==="read"?libraryLabel[lang]:back);
  const toolbar = el("div", {class:"monitor-bar"}, roomLink, toggle);
  const intro=typeof entry.intro==='string'?entry.intro:entry.intro?.[lang]??entry.intro?.de;
  const purpose=intro?el("div",{class:"lesson-purpose"},el("strong",{},missionLabel[lang]),el("p",{},intro)):null;
  // The virtual Bash folder belongs to the server/Bash lessons, not every subject.
  const bashPractice=entry.track==="srv"||entry.id==="recipes";
  const monitor = el("section", {class:"lesson-monitor", "aria-label":screen}, toolbar, purpose, content,
    bashPractice?practiceTerminal(el,lang):null);
  const notebook = el("aside", {class:"lesson-notebook",tabindex:"-1"});
  if(!isWorkshop){
    const [openHeft,backToTask]={
      de:["Notizen öffnen","Zur Aufgabe"],en:["Open notes","Back to task"],
      ar:["افتح الملاحظات","عُد إلى المهمة"],ru:["Открыть заметки","К заданию"]
    }[lang];
    const bookLink=el("button",{type:"button",class:"mobile-desk-jump"},openHeft);
    const taskLink=el("button",{type:"button",class:"mobile-desk-jump"},backToTask);
    bookLink.addEventListener("click",()=>{
      shell.classList.add("notebook-open");
      notebook.focus({preventScroll:true});
    });
    taskLink.addEventListener("click",()=>{
      shell.classList.remove("notebook-open");
      const first=content.querySelector("h1")||toggle;
      first.tabIndex=-1;
      first.focus({preventScroll:true});
    });
    toolbar.append(bookLink);notebook.append(taskLink);
  }
  const desk = el("div", {class:"lesson-desk"}, monitor, isWorkshop?null:notebook);
  const shell = el("div", {class:"classroom"+(approach ? " desk-arrival" : "")+(isWorkshop?" workshop-desk":"")+(mode==="read"?" reading-desk":"")}, canvas, desk);
  host.append(shell);
  const disposeNotebook = !isWorkshop && mountLessonHeft(notebook, profile, lang, notebookEntry ?? {
    id:mode+"/"+entry.id, title, href:"#"+(mode==="game"?"play/":"read/")+encodeURIComponent(entry.id)
  });
  let expanded = false;
  function setExpanded(value) {
    expanded = value;
    shell.classList.toggle("expanded", value);
    toggle.setAttribute("aria-pressed", String(value));
    toggle.textContent = value ? reduce : enlarge;
  }
  function restoreOnEscape(event) {
    if (event.key === "Escape" && expanded) {
      setExpanded(false);
      toggle.focus({preventScroll:true});
    }
  }
  const controller = new AbortController();
  const options = {signal:controller.signal};
  toggle.addEventListener("click", () => setExpanded(!expanded), options);
  document.addEventListener("keydown", restoreOnEscape, options);
  function paint() {
    const {width,height} = roomCanvasSize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio || 1);
    if (!width || !height) return;
    canvas.width = width;
    canvas.height = height;
    drawClassroomBackdrop(canvas);
  }
  const observer = new ResizeObserver(paint);
  observer.observe(canvas);
  window.addEventListener("resize", paint, options);
  return {
    content,
    show(){
      shell.hidden=false;
      lessonSound(host.ownerDocument).place(lang, undefined, toolbar);
    },
    hide(){
      shell.hidden=true;
      lessonSound(host.ownerDocument).place();
    },
    dispose() {
      lessonSound(host.ownerDocument).place();
      observer.disconnect();
      controller.abort();
      if (disposeNotebook) disposeNotebook();
    }
  };
}
