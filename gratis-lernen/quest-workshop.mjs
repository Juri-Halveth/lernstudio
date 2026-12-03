const languages = {de:0, en:1, ar:2, ru:3};
const labels = {
  day:["Tag","Day","اليوم","День"],
  measure:["Gemessen","Measured","القياس","Измерено"],
  model:["Deine Vorhersage","Your prediction","توقّعك","Твой прогноз"],
  people:["Menschen am Stand","People at the stand","أشخاص عند المنصّة","Люди у стенда"],
  take:["machen mit","take part","يشاركون","участвуют"],
  groups:["von","of","من","из"],
  times:["Stunden Licht","hours of light","ساعات إضاءة","часов света"],
  addWater:["1 mL eingießen","Pour in 1 mL","أضف 1 مل","Долить 1 мл"],
  addLight:["Lampe eine Stunde länger anschalten","Keep the lamp on for one more hour","شغّل المصباح ساعة إضافية","Включить лампу ещё на час"],
  folder:["Übungsordner im Browser","Practice folder in your browser","مجلد التدريب في متصفحك","Учебная папка в браузере"],
  empty:["Der Ordner ist leer.","The folder is empty.","المجلد فارغ.","Папка пуста."],
  field:["Feld","Field","الحقل","Поле"],
  open:["Inhalt ansehen","Look inside","اعرض المحتوى","Посмотреть содержимое"],
  object:["Signalkarte","Signal card","بطاقة الإشارة","Карточка сигнала"],
  fields:["Felder zum Einsetzen","Fields to insert","حقول للإدراج","Поля для вставки"],
  invalid:["Die Vorschau braucht eine lesbare Signalkarte.","Enter a readable signal card to preview it.","أدخل بطاقة إشارة قابلة للقراءة لمعاينتها.","Для просмотра нужна читаемая карточка сигнала."],
  array:["Fach im Zahlenregal","Slot on the number shelf","خانة في رف الأعداد","Ячейка на полке чисел"],
  pot:["Topf","Pot","أصيص","Горшок"],
  seedling:["Stängel","Stem","الساق","Стебель"],
  sign:["Dein Plakat","Your poster","ملصقك","Твой плакат"],
  noField:["Kein solches Feld","No such field","لا يوجد حقل بهذا الاسم","Такого поля нет"],
  noSlot:["Kein Fach mit diesem Index","No slot with this index","لا توجد خانة بهذا الفهرس","Ячейки с таким индексом нет"],
  sim:["Bash-Simulation","Bash simulation","محاكاة Bash","Симулятор Bash"],
  incomplete:["Zur Vorschau muss die Zeile eine Position aus heights auswählen.","To preview a value, select a position in heights.","للمعاينة، اختر موضعًا من heights في السطر.","Для просмотра выбери в строке ячейку массива heights."],
};
const actions = {
  "fusion-label":["Marken zählen","Count the markers","عدّ العلامات","Сосчитать метки"],
  "fusion-share":["Saat verteilen","Plant the seeds","ازرع البذور","Посадить семена"],
  "fusion-control":["Versuch starten","Start the experiment","ابدأ التجربة","Начать опыт"],
  "fusion-measure":["Länge ablesen","Read the length","اقرأ الطول","Измерить длину"],
  "fusion-index":["Wert ausgeben","Print the value","اطبع القيمة","Вывести значение"],
  "fusion-function":["Mit Messungen vergleichen","Compare with measurements","قارن بالقياسات","Сравнить с измерениями"],
  "fusion-layout":["Plakat aufhängen","Put up the poster","علّق الملصق","Повесить плакат"],
  "fusion-rate":["Schätzung vergleichen","Compare your estimate","قارن تقديرك","Сравнить оценку"],
  command:["Befehl ausführen","Run command","نفّذ الأمر","Выполнить команду"],
  save:["Datei speichern","Save file","احفظ الملف","Сохранить файл"],
};
function copy(rows,lang) { return rows[languages[lang] ?? 0]; }
export function workshopAction(step,lang) {
  const rows = actions[step.id] ?? (step.id.startsWith("bash-") ? actions[step.kind === "terminal" ? "command" : "save"] : null);
  return rows ? copy(rows,lang) : null;
}

function garden(step,value,{el,format,lang},changeEditor,adjust) {
  const txt = key => copy(labels[key],lang);
  const node = (cls,...children) => el("div",{class:cls},children);
  const tag = (text) => el("span",{},text);
  const leaf = () => el("i",{class:"qw-stem","aria-hidden":"true"});
  const pot = () => el("i",{class:"qw-pot","aria-hidden":"true"});
  if (step.id === "fusion-control") {
    const specimen = (name,water,light) => {
      const liquid = el("i",{class:"qw-liquid","aria-hidden":"true"});
      liquid.style.height = (water*5)+"%";
      const hours = el("span",{class:"qw-hours","aria-hidden":"true"},Array.from({length:12},(_,i)=>el("i",{class:i<light?"lit":""})));
      const apparatus=(shape,part,label,field,atMax)=>{
        if(name==="A"||!adjust) return el("span",{class:"qw-tool"},shape);
        const tool=el("button",{type:"button",class:"qw-tool qw-tool-action","data-tool":field,"aria-label":txt(label),title:txt(label),
          click:()=>adjust(field)},shape,el("span",{class:"qw-dose","aria-hidden":"true"},part));
        tool.disabled=atMax;
        return tool;
      };
      return node("qw-specimen",el("strong",{},txt("pot")+" "+name),node("qw-apparatus",
        apparatus(el("span",{class:"qw-cylinder","aria-hidden":"true"},liquid),"+1 mL","addWater","water",water>=20),
        node("qw-smallplant",leaf(),pot()),
        apparatus(el("span",{class:"qw-lamp","aria-hidden":"true"}),"+1 h","addLight","light",light>=12)),
        tag(format(water)+" mL"),hours,tag(format(light)+" "+txt("times")));
    };
    return node("qw-garden qw-compare",specimen("A",10,4),specimen("B",value.water,value.light));
  }
  if (step.id === "fusion-function") {
    const chart = node("qw-garden qw-growth");
    for (let day=0;day<3;day++) {
      const observed=6+2*day, predicted=value.start+value.gain*day;
      const stem = leaf();
      stem.style.height = predicted*4+"px";
      if (!predicted) stem.hidden = true;
      const mark = el("i",{class:"qw-reference","aria-hidden":"true"});
      mark.style.bottom = observed*4+"px";
      chart.append(node("qw-growth-day",el("strong",{},txt("day")+" "+format(day)),
        node("qw-plot",stem,mark),tag(txt("measure")+" "+format(observed)+" mm"),
        tag(txt("model")+" "+format(predicted)+" mm")));
    }
    return chart;
  }
  if (step.id === "fusion-rate") {
    const crowd = (total,count,label) => node("qw-crowd",
      el("strong",{},label),el("div",{class:"qw-people","aria-hidden":"true"},
      Array.from({length:total},(_,i)=>el("i",{class:i<count?"joins":""}))),
      tag(format(count)+" "+txt("groups")+" "+format(total)+" · "+txt("take")));
    return node("qw-garden qw-crowds",crowd(20,5,txt("people")),crowd(100,value.rate,txt("model")));
  }
  if (step.id === "fusion-layout") {
    return node("qw-poster",el("strong",{},txt("sign")),el("ol",{},Array.from({length:step.required},(_,i)=>
      el("li",{},step.items.find(x=>x.id===value[i])?.label ?? "…"))));
  }
  if (step.id === "fusion-index") {
    const expr=/^\s*const\s+heights\s*=\s*\[\s*6\s*,\s*8\s*,\s*10\s*\]\s*;?\s*console\.log\(\s*heights\[\s*(\d{1,4})\s*\]\s*\)\s*;?\s*$/;
    const match=expr.exec(value), slot=match ? Number(match[1]) : null;
    const shelf=node("qw-shelf"); shelf.dir="ltr";
    for (const [i,n] of [6,8,10].entries()) {
      const stem=leaf(); stem.style.height = n*4+"px";
      shelf.append(el("button",{type:"button",class:"qw-slot","aria-label":txt("array")+" "+format(i)+", "+format(n)+" mm","aria-pressed":String(i===slot),
        click:()=>changeEditor(current=>current.replace(/(console\.log\(\s*heights\[)\s*\d+\s*(\])/,(_,a,b)=>a+i+b))},
        tag("["+i+"]"),el("span",{class:"qw-slot-stem","aria-hidden":"true"},stem),tag(format(n)+" mm")));
    }
    return node("qw-garden",shelf,el("output",{class:"qw-trace",dir:"auto"},match ? (slot<3 ? "heights["+slot+"] → "+[6,8,10][slot] : txt("noSlot")) : txt("incomplete")));
  }
  return null;
}

const fields=["signal","kanal"];
const bashOrder=["location","list","mkdir","enter","json","read","python-file","python-run","node-file","node-run","frames"];
function savedText(answers,id) {
  const record=answers?.find(row=>row.stepId===id);
  return typeof record?.answer==="string" ? record.answer : null;
}
function readCard(text) {
  try {
    const data=JSON.parse(text);
    return data && typeof data==="object"&&!Array.isArray(data) ? data : null;
  } catch {return null;}
}
export function workshopOutput(step,{answers},fallback) {
  const text=savedText(answers,"bash-json");
  if(text===null) return fallback;
  if(step.id==="bash-read") return text;
  const data=readCard(text);
  if(step.id==="bash-python-run" && typeof data?.signal==="string") return data.signal;
  if(step.id==="bash-node-run" && typeof data?.kanal==="number") return String(data.kanal);
  return fallback;
}
function fileBench(step,value,{el,lang,answers},changeEditor,complete) {
  const txt = key => copy(labels[key],lang);
  const id=step.id.slice(5), order=bashOrder.indexOf(id);
  const anchor="/werkstatt", project=anchor+"/projekt", dest=project+"/signal";
  const path=order<2 ? anchor : order===10 || order===2 || (order===3&&!complete) ? project : dest;
  const desk=el("section",{class:"qw-files"},
    el("div",{class:"qw-fs-title"},el("strong",{},txt("sim")),el("span",{},txt("folder"))),
    el("bdi",{dir:"ltr",class:"qw-path"},path));
  const strip=el("div",{class:"qw-file-strip"});
  const peek=el("output",{class:"qw-file-info",dir:"auto"});
  const file=(name,dir,content) => {
    const symbol=el("i",{class:dir?"qw-folder-icon":"qw-page-icon","aria-hidden":"true"});
    const children=[symbol,el("bdi",{dir:"ltr"},name+(dir?"/":""))];
    if(content!==undefined) {
      const control=el("button",{type:"button",class:"qw-entry","aria-label":txt("open")+" · "+name},children);
      control.addEventListener("click",()=>{peek.textContent=content; peek.dir="ltr";});
      strip.append(control);
    } else strip.append(el("span",{class:"qw-entry"},children));
  };
  if(order<2) {file("eingang",true);file("projekt",true);}
  else if(order===2||order===3) {
    if ((order===2 && complete)||(order===3&&!complete)) file("signal",true);
    else strip.append(el("span",{class:"qw-empty"},txt("empty")));
  } else if(order===10) {
    file("ath/quest/animation.sh",false,"A[tztztz]   2   B[......]");
  } else {
    const list=[["signal.json","json",4],["lesen.py","python-file",6],["kanal.mjs","node-file",8]];
    for (const [name,suffix,firstStep] of list) {
      if(order<firstStep) continue;
      const source=id===suffix ? value : savedText(answers,"bash-"+suffix);
      if(source!==null) file(name,false,source);
    }
  }
  desk.append(strip,peek);
  if (order<4 || order===10) return desk;
  const data=readCard(id==="json" ? value : savedText(answers,"bash-json"));
  if(!data) {
    desk.append(el("span",{class:"qw-trace"},txt("invalid"))); return desk;
  }
  const editingField=id==="python-file"||id==="node-file";
  const fieldPattern=id==="python-file"?/(json\.load\(datei\)\[["'])([^"'\]]*)(["']\])/:/(JSON\.parse\(readFileSync\([^\n]*?\)\)\.)([?$\w]*)(\s*\))/;
  const selected=editingField?value.match(fieldPattern)?.[2]:null;
  const card=el("div",{class:"qw-signal-card"},el("strong",{},editingField ? txt("fields") : txt("object")));
  for(const key of Object.keys(data).slice(0,6)) {
    const v=data[key];
    const rendered=JSON.stringify(v);
    const pulses=key==="signal"&&typeof v==="string"?el("span",{class:"qw-pulses","aria-hidden":"true"},Array.from(v.slice(0,12),c=>el("i",{class:c==="t"?"high":""}))):null;
    const props={class:"qw-field",dir:"ltr"};
    const children=[el("code",{},key),pulses,el("bdi",{},rendered.slice(0,60))];
    if (editingField && fields.includes(key)) {
      card.append(el("button",{...props,type:"button","aria-pressed":String(key===selected),
        click:()=>changeEditor(old=>old.replace(fieldPattern,(_,a,b,c)=>a+key+c))},children));
    } else card.append(el("div",props,children));
  }
  if(editingField) card.append(el("output",{class:"qw-trace"},fields.includes(selected)&&Object.hasOwn(data,selected)
    ? [txt("field")+" ",el("bdi",{dir:"ltr"},selected+" → "+JSON.stringify(data[selected]))] : txt("noField")));
  desk.append(card);
  return desk;
}

export function makeWorkshopWidget(step,draft,context,makeControls) {
  const {el}=context;
  const isBash=step.id.startsWith("bash-");
  if(!isBash&&!step.id.startsWith("fusion-")) return makeControls(step,draft,context);
  if (step.id==="bash-location" || step.id==="bash-list") {
    const terminal=makeControls({...step,sample:null,scene:"$ _"},draft,context);
    terminal.classList.add("qw-live-terminal");
    terminal.querySelector("input").placeholder=" ";
    terminal.prepend(el("div",{class:"qw-terminal-bar"},el("i",{"aria-hidden":"true"}),copy(labels.sim,context.lang)));
    return terminal;
  }
  const scene=el("div",{class:"qw-environment"});
  const parent=el("div",{class:"qw-workshop","data-workshop":step.id});
  let controls, changedFocus, focusFallback;
  const adjust=field=>{
    const index=step.dials.findIndex(dial=>dial.id===field);
    const input=controls?.querySelectorAll('input[type="range"]')[index];
    if(!input) return;
    changedFocus=document.activeElement?.getAttribute("aria-label");
    focusFallback=input;
    input.stepUp(); input.dispatchEvent(new Event("input",{bubbles:true}));
  };
  const changeEditor=transform=>{
    const input=controls?.querySelector(".quest-editor");
    if(!input) return;
    const next=transform(input.value);
    if(next===input.value) return;
    changedFocus=document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.querySelector("code")?.textContent;
    input.value=next;
    input.dispatchEvent(new Event("input",{bubbles:true}));
  };
  const draw=value=>{
    const rendered=isBash?fileBench(step,value,context,changeEditor,false):garden(step,value,context,changeEditor,adjust);
    if(rendered) scene.replaceChildren(rendered);
    if(changedFocus) {
      const replacement=Array.from(scene.querySelectorAll("button:enabled")).find(b=>(b.getAttribute("aria-label") ?? b.querySelector("code")?.textContent)===changedFocus);
      (replacement ?? focusFallback)?.focus({preventScroll:true});
      changedFocus=null;focusFallback=null;
    }
  };
  controls=makeControls(step,draft,{...context,onChange:value=>{
    if(step.kind!=="terminal") draw(value);
    context.onChange(value);
  }});
  controls.querySelector(".quest-terminal-context")?.remove();
  draw(draft);
  if(step.id==="fusion-measure") {
    const rule=controls.querySelector(".quest-rule-bench");
    if(rule){
      rule.dir="ltr";rule.classList.add("quest-scene","qw-rule");
      rule.prepend(el("div",{class:"qw-cutting","aria-label":copy(labels.seedling,context.lang)},el("i")));
    }
  }
  if(scene.childElementCount) parent.append(scene);
  parent.append(controls);return parent;
}

export function workshopResult(step,draft,context) {
  if(["bash-list","bash-mkdir","bash-enter","bash-json"].includes(step.id))
    return fileBench(step,draft,context,()=>{},true);
  if(["fusion-layout","fusion-function","fusion-control","fusion-rate"].includes(step.id))
    return garden(step,draft,context,()=>{});
  return null;
}
