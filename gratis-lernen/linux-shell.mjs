import {bash} from "./catalog/quest-bash.mjs";
import {checkQuestStep} from "./catalog/quests.mjs";
import {QUEST_FRAMES} from "./quest-frames.mjs";

const HOME = "/werkstatt";
const PROJECT = HOME + "/projekt";
const SIGNAL = PROJECT + "/signal";
const ANIMATION = PROJECT + "/ath/quest/animation.sh";
// The on-screen script prints the same frames as the separately downloadable original.
const animationSource = "#!/usr/bin/env bash\n[[ $1 == --frames ]] || exit 2\nprintf '%s\\n' " +
  QUEST_FRAMES.map(frame => "'" + frame + "'").join(" \\\n  ") + "\n";
const steps = new Map(bash.stages.flatMap(stage => stage.steps.map(step => [step.id, step])));
const languageIndex = {de:0, en:1, ar:2, ru:3};
const messages = {
  moved:["Arbeitsordner geöffnet","Workspace opened","فُتح مجلّد العمل","Открыта рабочая папка"],
  missing:["Nicht gefunden","Not found","غير موجود","Не найдено"],
  notDir:["Kein Ordner","Not a directory","ليس مجلدًا","Это не папка"],
  isDir:["Ist ein Ordner","Is a directory","هذا مجلد","Это папка"],
  exists:["Schon vorhanden","Already exists","موجود بالفعل","Уже существует"],
  removeFile:["Zum Freigeben der Aufgabe tippe","To clear the name for this task, type","لتحرير الاسم لهذه المهمة، اكتب","Чтобы освободить имя для задания, введи"],
  inspectDir:["Prüfe zuerst den Inhalt mit","Inspect its contents first with","افحص محتوياته أولًا باستخدام","Сначала проверь содержимое командой"],
  notEmpty:["Ordner ist nicht leer","Directory is not empty","المجلد ليس فارغًا","Папка не пуста"],
  protected:["Dieser Eintrag bleibt erhalten","This entry is fixed","هذا العنصر ثابت في التمرين","Этот элемент защищён"],
  unknown:["Befehl unbekannt. Tippe help.","Unknown command. Type help.","أمر غير معروف. اكتب help.","Неизвестная команда. Введи help."],
  usage:["Aufruf","Usage","الاستخدام","Синтаксис"],
  syntax:["Nutze einen einzelnen Übungsbefehl. help zeigt die Auswahl.","Use a single practice command. Type help for the list.","استخدم أمرًا تدريبيًا واحدًا. اكتب help لعرض القائمة.","Введи одну учебную команду. Список доступен по help."],
  script:["Dieser Interpreter führt das Kursbeispiel aus.","This interpreter supports the course example.","يدعم هذا المفسّر مثال الدرس.","Этот интерпретатор выполняет учебный пример."],
  json:["Die Signalkarte enthält keinen lesbaren Feldwert.","The signal card has no readable field value.","لا توجد قيمة حقل مقروءة في بطاقة الإشارة.","В карточке сигнала нет читаемого значения поля."],
  full:["Übungsspeicher voll","Practice storage is full","ذاكرة التدريب ممتلئة","Память тренажёра заполнена"]
};
const help = "pwd   ls [PATH]   cd [PATH]   mkdir DIR   rmdir DIR\ncat FILE   touch FILE   rm FILE   echo TEXT   whoami   history   clear\npython3 lesen.py   node kanal.mjs   bash ath/quest/animation.sh --frames";
const basename = path => path.slice(path.lastIndexOf("/") + 1);
const parent = path => path.slice(0, path.lastIndexOf("/")) || "/";
const child = (dir,name) => (dir === "/" ? "" : dir) + "/" + name;

// The simulator accepts literal arguments. Shell expansions and pipelines are outside this model.
function splitCommand(text) {
  const words = [];
  let word = "", quote = "", started = false, escaped = false;
  for (const char of text) {
    if (escaped) { word += char; escaped = false; started = true; continue; }
    if (char === "\\" && quote !== "'") { escaped = true; continue; }
    if (quote) {
      if (char === quote) quote = "";
      else if (quote === '"' && (char === "$" || char.charCodeAt(0) === 96)) return null;
      else word += char;
      continue;
    }
    if (char === "'" || char === '"') { quote = char; started = true; continue; }
    if (char === " " || char === "\t") {
      if (started) words.push(word);
      word = ""; started = false; continue;
    }
    if (";&|><$*?[]".includes(char) || char.charCodeAt(0) === 96) return null;
    word += char; started = true;
  }
  if (quote || escaped) return null;
  if (started) words.push(word);
  return words;
}

function locationFor(id) {
  if (!steps.has(id)) return null;
  if (id === "bash-location" || id === "bash-list") return HOME;
  if (id === "bash-mkdir" || id === "bash-enter" || id === "bash-frames") return PROJECT;
  return SIGNAL;
}

export function createLearningShell({answers = [], lang = "de"} = {}) {
  const language = Object.hasOwn(languageIndex,lang) ? lang : "de";
  const msg = key => messages[key][languageIndex[language]];
  // A directory has a null value, a regular file stores its exact text. All paths are virtual.
  const nodes = new Map([["/",null],[HOME,null],[HOME + "/eingang",null],[PROJECT,null],
    [PROJECT + "/ath",null],[PROJECT + "/ath/quest",null],[ANIMATION,animationSource]]);
  const fixed = new Set(nodes.keys());
  const courseFiles = new Map([...steps.values()].filter(step => step.kind === "typing")
    .map(step => [SIGNAL + "/" + step.fileName, step.id]));
  const history = [], commands = [];
  let cwd = HOME, current = null;

  function resolve(value) {
    if (typeof value !== "string" || !value || value.length > 1024 || /[\u0000-\u001f]/u.test(value)) return null;
    if (value === "~" || value.startsWith("~/")) value = HOME + value.slice(1);
    let at = value[0] === "/" ? "/" : cwd;
    for (const part of value.split("/").filter(Boolean)) {
      if (nodes.get(at) !== null || part.length > 255) return null;
      if (part === "..") at = parent(at);
      else if (part !== ".") at = child(at,part);
    }
    return at;
  }
  function list(path = cwd) {
    const dir = resolve(path);
    if (!dir || nodes.get(dir) !== null) return null;
    const entries = [];
    for (const [full,data] of nodes) {
      if (full !== "/" && parent(full) === dir) entries.push({name:basename(full),path:full,type:data === null ? "directory":"file"});
    }
    return entries.sort((a,b) => a.name < b.name ? -1 : a.name === b.name ? 0 : 1);
  }
  function read(path) {
    const file = nodes.get(resolve(path));
    return typeof file === "string" ? file : null;
  }
  function save(path,text) {
    if (typeof path !== "string" || path.endsWith("/") || typeof text !== "string" || text.length > 4096) return false;
    const name = resolve(path);
    if (!name || nodes.get(parent(name)) !== null || nodes.get(name) === null || name === ANIMATION) return false;
    if (!nodes.has(name) && nodes.size >= 256) return false;
    nodes.set(name,text);
    const lesson = courseFiles.get(name);
    if (lesson === current && checkQuestStep({id:lesson,lang:language},text).ok) fixed.add(name);
    return true;
  }
  function record(row) {
    history.push(Object.freeze(row));
    if (history.length > 120) history.shift();
    return row;
  }
  function enter(id) {
    if (id === current || !steps.has(id)) return;
    current = id;
    if (id === "bash-enter" && nodes.get(SIGNAL) === null) fixed.add(SIGNAL);
    // Only the two explicit scene moves change the working directory.
    if (!["bash-mkdir","bash-frames"].includes(id)) return;
    const next = locationFor(id);
    if (cwd !== next) {
      record({kind:"location",cwd,nextCwd:next,command:"",output:msg("moved") + " · " + next,ok:true,meetsGoal:false});
      cwd = next;
    }
  }
  function execute(name,args) {
    const usage = form => {throw new Error(msg("usage") + ": " + form);};
    const fail = (key,target) => {throw new Error(msg(key) + (target ? ": " + target : ""));};
    const exact = (length,form) => {if(args.length !== length)usage(form);};
    const one = form => {exact(1,form);return args[0];};
    const existing = target => {
      const path=resolve(target);
      if (!nodes.has(path)) fail("missing",target);
      if (target.endsWith("/") && nodes.get(path) !== null) fail("notDir",target);
      return path;
    };
    switch (name) {
      case undefined: return "";
      case "help": exact(0,"help"); return help;
      case "whoami": exact(0,"whoami"); return "lern";
      case "pwd": exact(0,"pwd"); return cwd;
      case "echo": return args.join(" ");
      case "clear": exact(0,"clear"); history.length = 0; return "";
      case "history": exact(0,"history"); return commands.map((command,i) => (i+1) + "  " + command).join("\n");
      case "ls": {
        const flags = args[0]?.startsWith("-") ? args[0].slice(1) : "";
        if (/[^1aF]/.test(flags)) usage("ls [-1aF] [PATH]");
        const targets=flags?args.slice(1):args;
        if(targets.length > 1)usage("ls [-1aF] [PATH]");
        const path=existing(targets[0] ?? cwd), items=list(path);
        if (!items) return targets[0];
        let names=items.filter(item=>flags.includes("a") || !item.name.startsWith("."))
          .map(item=>item.name + (flags.includes("F") && item.type==="directory"?"/":""));
        if(flags.includes("a"))names=[".","..",...names];
        return names.join(flags.includes("1")?"\n":"  ");
      }
      case "cd": {
        if(args.length>1)usage("cd [PATH]");
        const target=args[0] ?? HOME, path=existing(target);
        if(nodes.get(path)!==null)fail("notDir",target);
        cwd=path; return "";
      }
      case "mkdir": {
        const target=one("mkdir DIR"),path=resolve(target);
        if(!path || nodes.get(parent(path))!==null)fail("missing",target);
        if(nodes.has(path)) {
          if (current === "bash-mkdir" && path === SIGNAL && !fixed.has(path)) {
            const directory = nodes.get(path) === null;
            const occupied = directory && list(path).length > 0;
            const instruction = occupied ? "ls" : directory ? "rmdir" : "rm";
            throw new Error(msg("exists") + ": " + target + ". " +
              msg(occupied ? "inspectDir" : "removeFile") + ": " + instruction + " " + target);
          }
          fail("exists",target);
        }
        if(nodes.size>=256)fail("full");
        nodes.set(path,null); return "";
      }
      case "rmdir": {
        const target=one("rmdir DIR"),path=existing(target);
        if(nodes.get(path)!==null)fail("notDir",target);
        if(fixed.has(path) || path===cwd || cwd.startsWith(path+"/"))fail("protected",target);
        if(list(path).length)fail("notEmpty",target);
        nodes.delete(path); return "";
      }
      case "rm": {
        const target = one("rm FILE");
        if (target.startsWith("-")) usage("rm FILE");
        const file = existing(target);
        if (nodes.get(file) === null) fail("isDir",target);
        if (fixed.has(file)) fail("protected",target);
        nodes.delete(file);
        return "";
      }
      case "cat": {
        const target=one("cat FILE"),file=existing(target);
        if(nodes.get(file)===null)fail("isDir",target);
        return nodes.get(file);
      }
      case "touch": {
        const target=one("touch FILE");
        if(!save(target,read(target)??""))fail("protected",target);
        return "";
      }
      case "python3":
      case "node": {
        const isPython=name==="python3";
        const target=one(name+(isPython?" lesen.py":" kanal.mjs")),file=existing(target);
        const source=nodes.get(file);
        if (typeof source !== "string" || !checkQuestStep({id:isPython?"bash-python-file":"bash-node-file",lang:language},source).ok)fail("script");
        const card=existing("signal.json");
        let value;
        try {value=JSON.parse(nodes.get(card))?.[isPython?"signal":"kanal"];} catch {fail("json","signal.json");}
        if(typeof value !== (isPython?"string":"number"))fail("json","signal.json");
        return String(value);
      }
      case "bash": {
        exact(2,"bash ath/quest/animation.sh --frames");
        const file=existing(args[0]);
        if(file!==ANIMATION || args[1]!=="--frames")fail("script");
        return QUEST_FRAMES.join("\n");
      }
      default: fail("unknown",name);
    }
  }
  function run(line) {
    const before=cwd;
    let ok=true, output="",meetsGoal=false;
    const valid=typeof line === "string" && line.length <= 512 && !/[\u0000-\u0008\u000a-\u001f]/u.test(line);
    const command=valid ? line : "";
    const args=valid ? splitCommand(line) : null;
    if(command.trim()) {
      commands.push(command);
      if(commands.length>120) commands.shift();
    }
    try {
      if(!args)throw new Error(msg("syntax"));
      output=execute(args[0],args.slice(1));
      meetsGoal=current!==null && before===locationFor(current) && steps.get(current).kind==="terminal" &&
        checkQuestStep({id:current,lang:language},command).ok;
      if (meetsGoal && current === "bash-read") meetsGoal = checkQuestStep({id:"bash-json",lang:language},output).ok;
      if (meetsGoal && (current === "bash-python-run" || current === "bash-node-run")) meetsGoal = output === steps.get(current).output;
    } catch (error) {
      ok=false; output=error.message;
    }
    const row={kind:"command",cwd:before,nextCwd:cwd,command,output,ok,meetsGoal};
    return command.trim() && !(ok && args?.[0]==="clear") ? record(row) : row;
  }

  // Rebuild only the ordered answers the existing profile has already accepted.
  const ordered=[...steps.values()];
  for(const [index,row] of answers.entries()) {
    const step=ordered[index];
    if(!step || row?.stepId!==step.id || !checkQuestStep({id:step.id,lang:language},row.answer).ok)break;
    enter(step.id);
    if(step.kind==="typing") save(step.fileName,row.answer);
    else if(!run(row.answer).meetsGoal)break;
  }
  return {enter,run,read,save,list,locationFor,get cwd(){return cwd;},get history(){return history.slice();},get commands(){return commands.slice();}};
}
