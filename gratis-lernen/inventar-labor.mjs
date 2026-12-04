import { MAX, parseU64, transfer } from "./inventar-regel.mjs";
import { inventoryCases } from "./inventar-aufgaben.mjs";

const languages = ["de", "en", "ar", "ru"];
const words = {
  title: ["Eine Regel – drei Sprachen", "One rule, three languages", "قاعدة واحدة بثلاث لغات", "Одно правило на трёх языках"],
  exit: ["Zur Lernstation", "Back to the station", "العودة إلى محطة التعلّم", "К учебной станции"],
  stock: ["Inventar", "Inventory", "المخزون", "Запас"],
  total: ["Zusammen", "Total", "المجموع", "Всего"],
  normal: ["Gib drei Kristalle von A nach B.", "Move three crystals from A to B.", "انقل ثلاث بلورات من A إلى B.", "Перенеси три кристалла из A в B."],
  shortage: ["A hat zwei Kristalle. Fordere drei an.", "A holds two crystals. Ask for three.", "في A بلورتان. اطلب نقل ثلاث بلورات.", "В A два кристалла. Запроси перенос трёх."],
  capacity: ["B ist voll. Versuche, einen Kristall hinzuzulegen.", "B is full. Try adding one more crystal.", "امتلأ B. جرّب إضافة بلورة واحدة.", "B заполнен. Попробуй добавить один кристалл."],
  zero: ["Was bewirkt eine Menge von null?", "What happens when the amount is zero?", "ماذا يحدث عندما تكون الكمية صفرًا؟", "Что произойдёт при переносе нуля кристаллов?"],
  amount: ["Transfermenge", "Amount to move", "الكمية المراد نقلها", "Сколько перенести"],
  prepare: ["Transfer vorbereiten", "Prepare transfer", "حضّر النقل", "Подготовить перенос"],
  predict: ["Was wird mit Inventar B geschehen?", "What will happen to inventory B?", "ماذا سيحدث للمخزون B؟", "Что произойдёт с запасом B?"],
  predictB: ["Bestand von B nach dem Versuch", "Count in B after the attempt", "عدد البلورات في B بعد المحاولة", "Сколько будет в B после попытки"],
  decision: ["Erlaubt die Regel den Transfer?", "Will the rule allow the transfer?", "هل تسمح القاعدة بالنقل؟", "Правило разрешит перенос?"],
  choose: ["Entscheidung wählen", "Choose an outcome", "اختر النتيجة", "Выбери исход"],
  accepted: ["Angenommen", "Accepted", "مقبول", "Разрешено"],
  rejected: ["Abgelehnt", "Rejected", "مرفوض", "Отклонено"],
  try: ["Vorhersage prüfen", "Test prediction", "اختبر التوقّع", "Проверить прогноз"],
  queued: ["Geplante Menge", "Requested amount", "الكمية المطلوبة", "Запрошено"],
  success: ["Drei Kristalle wechseln das Inventar.", "Three crystals change inventories.", "انتقلت ثلاث بلورات بين المخزونين.", "Три кристалла перешли из одного запаса в другой."],
  insufficient: ["A enthält zu wenige Kristalle. Beide Bestände bleiben erhalten.", "A holds too few crystals. Both counts stay the same.", "لا توجد بلورات كافية في A. يبقى المخزونان كما هما.", "В A недостаточно кристаллов. Оба запаса остались прежними."],
  full: ["In B fehlt der Platz. Beide Bestände bleiben erhalten.", "B has too little space. Both counts stay the same.", "لا توجد مساحة كافية في B. يبقى المخزونان كما هما.", "В B не хватает места. Оба запаса остались прежними."],
  none: ["Die Menge null ist erlaubt. Kein Kristall wechselt das Inventar.", "Zero is allowed. No crystals move.", "الكمية صفر مسموح بها. لم تنتقل أيّ بلورة.", "Нулевая величина разрешена. Все кристаллы остались на месте."],
  moved: ["Die angeforderte Menge ist in B angekommen.", "The requested crystals have arrived in B.", "وصلت الكمية المطلوبة إلى B.", "Запрошенное количество поступило в B."],
  next: ["Nächsten Fall untersuchen", "Explore the next case", "استكشف الحالة التالية", "Исследовать следующий случай"],
  openFree: ["Eigene Werte ausprobieren", "Try your own values", "جرّب قيمك الخاصة", "Проверить свои значения"],
  repeat: ["Vier Versuche wiederholen", "Repeat the four experiments", "أعِد التجارب الأربع", "Повторить четыре опыта"],
  free: ["Probiere deine eigenen Bestände aus.", "Try your own starting inventories.", "جرّب قيمك الابتدائية للمخزونين.", "Задай свои начальные запасы."],
  execute: ["Transfer ausführen", "Run transfer", "نفّذ النقل", "Выполнить перенос"],
  sources: ["Dieselbe Regel im Quellcode", "The same rule in source code", "القاعدة نفسها في الشيفرة المصدرية", "То же правило в исходном коде"],
  lang: ["Sprache", "Language", "اللغة", "Язык"],
  download: ["Ganze Quelldatei laden", "Download the full source file", "نزّل الملف المصدري كاملًا", "Скачать полный исходный файл"],
  guard: ["Der Ausdruck erkennt zwei Gründe für eine Ablehnung. Die Menge übersteigt den Bestand in A oder den freien Platz in B.", "The guard detects two reasons to reject. The amount exceeds the count in A or the space left in B.", "يتحقق هذا الشرط من سببين للرفض. قد تتجاوز الكمية مخزون A أو المساحة المتبقية في B.", "Условие проверяет две причины для отказа. Количество превышает запас A или оставшееся место в B."],
  theorem: ["Der Lean-Satz zeigt für das Modell mit natürlichen Zahlen, dass die Summe nach jedem Versuch der Ausgangssumme entspricht.", "In the natural-number model, the Lean theorem shows that the total after every attempt equals the original total.", "تُبيّن مبرهنة Lean في نموذج الأعداد الطبيعية أن المجموع بعد كل محاولة يساوي المجموع الابتدائي.", "Теорема Lean для модели на натуральных числах показывает, что сумма после любой попытки равна начальной сумме."],
  exercise: ["Quellenübung", "Source exercise", "تمرين على الشيفرة المصدرية", "Упражнение по исходному коду"],
  fillGuard: ["Vervollständige die Prüfung. Tippe den Ausdruck für den freien Platz in B.", "Complete the check. Type the expression for the space left in B.", "أكمل الشرط. اكتب التعبير الذي يحسب المساحة المتبقية في B.", "Дополни проверку. Введи выражение для оставшегося места в B."],
  compare: ["Mit der Quelle vergleichen", "Compare with the source", "قارن بالمصدر", "Сравнить с исходником"],
  sourceRight: ["Der Ausdruck stimmt mit der Quelle überein. Er zieht den Bestand in B vom Höchstbestand ab.", "Your expression matches the source. It subtracts the count in B from the maximum.", "يطابق تعبيرك الشيفرة المصدرية. تُطرح قيمة مخزون B من سعته القصوى.", "Выражение совпадает с исходником. Из предельной вместимости вычитается запас B."],
  sourceWrong: ["Vergleiche die Schreibweise unten. Links vom Minus steht die Höchstzahl dieses Typs, rechts der Bestand in B.", "Compare the spelling below. The type’s maximum goes to the left of the minus sign and the count in B to its right.", "راجع الصياغة الواردة أدناه. على يسار إشارة الطرح تأتي القيمة القصوى للنوع، وعلى يمينها مخزون B.", "Сверь запись с исходником ниже. Слева от минуса стоит наибольшее число этого типа, справа — запас B."],
  edge: ["In der Gegenprobe hat A zwei Kristalle und B noch einen freien Platz. Zwei Kristalle würden den Höchstbestand überschreiten.", "For a boundary check, give A two crystals and leave one place in B. Moving both would exceed the maximum.", "لاختبار الحدّ، ضع بلورتين في A واترك مكانًا واحدًا في B. نقل البلورتين يتجاوز السعة القصوى.", "Для проверки границы положи в A два кристалла и оставь в B одно свободное место. Перенос обоих превысил бы предел."],
  original: ["Stelle in der Quelldatei", "Passage in the source file", "المقطع في الملف المصدري", "Фрагмент исходного файла"],
  leanStart: ["Zu Beginn addiert das Modell beide Bestände.", "The model starts by adding the two counts.", "يبدأ النموذج بجمع المخزونين.", "Сначала модель складывает оба запаса."],
  leanYes: ["Bei Annahme wird genau die Menge hinzugefügt, die das erste Inventar abgibt.", "On acceptance, the second inventory gains exactly what the first gives up.", "عند القبول يزداد المخزون الثاني بالكمية نفسها التي خُصمت من المخزون الأول.", "При разрешении второй запас получает ровно столько, сколько отдал первый."],
  leanNo: ["Verlangt man drei Kristalle, wenn A nur zwei hat, bleibt der Transfer aus. Die Funktion gibt beide Ausgangsbestände zurück.", "Request three crystals when A holds only two. The transfer is rejected and the function returns both starting counts.", "إذا طلبت نقل ثلاث بلورات وكان في A بلورتان فقط، تُرفض العملية وتُرجع الدالة المخزونين كما كانا.", "Если запросить три кристалла, когда в A есть только два, перенос отклоняется. Функция возвращает исходные запасы."],
  invalid: ["Gib eine ganze Zahl mit den Ziffern 0–9 ein, ohne führende Nullen. Der größte Wert ist", "Enter a whole number using 0–9, without leading zeros. The largest value is", "أدخل عددًا صحيحًا بالأرقام 0–9 دون أصفار بادئة. أكبر قيمة هي", "Введи целое число цифрами 0–9 без ведущих нулей. Наибольшее значение"],
  required: ["Verwende für diesen Versuch die Menge", "Use this amount for the current attempt", "استخدم لهذه المحاولة الكمية", "Для этой попытки введи количество"],
  checkChoice: ["Prüfe den Bestand von A und den freien Platz in B.", "Check how much A holds and how much space B has.", "تحقّق من مخزون A ومن المساحة المتاحة في B.", "Проверь запас A и свободное место в B."],
  checkCount: ["Bei Annahme wächst B um die Transfermenge. Bei Ablehnung bleibt B gleich.", "When accepted, B gains the requested amount. When rejected, B keeps its old count.", "عند القبول تزداد قيمة B بمقدار الكمية المنقولة. وعند الرفض تبقى كما هي.", "При разрешении запас B возрастает на величину переноса. При отказе B остаётся прежним."],
  packed: ["Über zwölf Kristalle fasst die Zeichnung als Kiste zusammen. Die Zahl zeigt den exakten Bestand.", "Above twelve crystals, the drawing shows a crate. The number gives the exact count.", "عندما يزيد العدد عن اثنتي عشرة بلورة يظهر صندوق في الرسم. العدد المكتوب يبيّن المخزون بدقة.", "Больше двенадцати кристаллов показаны ящиком. Подпись указывает точное количество."],
  limit: ["Höchstbestand je Inventar", "Capacity of each inventory", "السعة القصوى لكل مخزون", "Вместимость каждого запаса"]
};
const keys = ["normal", "shortage", "capacity", "zero"];
const sources = {
  rust: ["Rust", "transfer.rs", "amount > state.a || amount > u64::MAX - state.b"],
  swift: ["Swift", "Transfer.swift", "amount > state.a || amount > UInt64.max - state.b"],
  kotlin: ["Kotlin", "Transfer.kt", "amount > state.a || amount > ULong.MAX_VALUE - state.b"],
  lean: ["Lean", "Transfer.lean", "theorem every_outcome_conserves_total (maximum : Nat) (s : State) (amount : Nat) :\n    total (transfer maximum s amount).state = total s := by"]
};

const svgNS = "http://www.w3.org/2000/svg";
let labSequence = 0;
function svgElement(doc, tag, attrs) {
  const node = doc.createElementNS(svgNS, tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function crystalScene(doc) {
  const svg = svgElement(doc, "svg", { viewBox: "0 0 640 164", "aria-hidden": "true", focusable: "false", "data-inventory": "scene" });
  const trays = [0,1].map(side => {
    const tray = svgElement(doc, "g", { transform: "translate(" + (side ? 365 : 58) + " 0)", "data-tray": side ? "b" : "a" });
    tray.innerHTML = '<path d="m0 118 36-36 160 1 4 38-41 27-148-6z" fill="#163439" opacity=".38"/><path d="M3 94 42 57l151 2-36 41z" fill="#8caeac"/><path d="m10 93 35-30 137 1-30 29z" fill="#48656a"/><path d="m3 94 154 6v31L3 123z" fill="#7c9697"/><path d="m157 100 36-41v29l-36 43z" fill="#546f74"/><path d="m3 95 154 6 36-41" fill="none" stroke="#cfddcc" stroke-width="3"/><path d="m18 107 29 1m74 3 19 1" stroke="#435e61" stroke-width="3"/>';
    svg.append(tray);
    return tray;
  });
  const slots = Array.from({length:12}, (_,index) => [
    50 + (index % 4) * 29 - Math.floor(index / 4) * 10, 52 + Math.floor(index / 4) * 16
  ]);
  const gemShape = '<path d="m0-16 7 6 3 12-10 12-8-10 1-13z" fill="#65c6ce"/><path d="m0-16 1 12-1 18-8-10 1-13z" fill="#9ae5dd"/><path d="m1-4 6-6 3 12-10 12z" fill="#3ba5b3"/><path d="m-7-9 7-7 1 12z" fill="#d2fff0"/>';
  const crateShape = '<path d="m32 47 26-18 83 4-24 19z" fill="#d1bc8a"/><path d="m32 47 85 5v38l-85-6z" fill="#a38e65"/><path d="m117 52 24-19v36l-24 21z" fill="#7e7559"/><path d="m40 52 68 32m-68-5 68-23" stroke="#ceba89" stroke-width="4"/><path d="m52 35 81 5m-88 1 81 4" stroke="#9e8d66" stroke-width="2"/>';
  return {
    svg,
    draw(a, b, movement) {
      for (const [side, value] of [a, b].entries()) {
        const tray = trays[side];
        tray.querySelectorAll("[data-gem], [data-packed]").forEach(node => node.remove());
        if (value > 12n) {
          const box = svgElement(doc, "g", { "data-packed": "" });
          box.innerHTML = crateShape;
          tray.append(box);
          continue;
        }
        // Fixed chart slots are indices. All inventory arithmetic and comparisons use bigint.
        for (let i=0; i<12 && BigInt(i)<value; i++) {
          const [x,y] = slots[i];
          const group = svgElement(doc, "g", { transform: "translate(" + x + " " + y + ")", "data-gem": "" });
          const art = svgElement(doc, "g", {});
          art.innerHTML = gemShape;
          group.append(art);
          tray.append(group);
          if (side && movement && BigInt(i)>=movement.oldB && !doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
            const from = a + BigInt(i) - movement.oldB;
            const [sx,sy] = slots[String(from)];
            const dx = sx - 307 - x, dy = sy - y;
            art.animate?.([{transform:"translate("+dx+"px,"+dy+"px)"}, {transform:"translate("+(dx/2)+"px,"+(dy/2-32)+"px)",offset:.5}, {transform:"translate(0,0)"}], {duration:420,delay:(i%4)*40,fill:"backwards",easing:"ease-in-out"});
          }
        }
      }
    }
  };
}

export function mountInventoryLab(host, { el, lang = "de", onExit, onComplete, completed = false }) {
  const t = key => words[key][Math.max(0, languages.indexOf(lang))];
  const rows = inventoryCases.map(values => values.map(parseU64));
  const doc = host.ownerDocument;
  const scene = crystalScene(doc);
  const instance = "inventory-task-" + ++labSequence;
  const lab = el("section", { class:"inventory-lab", lang, dir:lang === "ar" ? "rtl" : "ltr" });
  const marked = (tag, id, attrs={}, ...children) => el(tag, { "data-inventory":id, ...attrs }, ...children);
  const number = value => el("bdi", {dir:"ltr"}, String(value));
  const exit = marked("button","exit",{type:"button",click:()=>onExit?.()},t("exit"));
  const header = el("header",{}, el("h1",{},t("title")), exit);
  const board = el("div",{class:"inventory-board", dir:"ltr"});
  const stocks = ["a","b"].map(key=>marked("samp","stock-"+key,{dir:"ltr"}));
  const counters = el("div",{class:"inventory-counters",id:instance+"-counts"}, stocks.map((stock, i)=>el("div",{},el("span",{dir:lang==="ar"?"rtl":"ltr"},t("stock")+" "+(i?"B":"A")),stock)));
  const total = marked("samp","total",{dir:"ltr"});
  const sumLine = el("p",{class:"inventory-total"}, t("total")+" ", total);
  const packNote = el("p",{class:"inventory-note"},t("packed"));
  board.append(scene.svg, counters);
  const work = el("div",{class:"inventory-work"});
  lab.append(header,board,sumLine,packNote,work);
  host.append(lab);
  let index = completed ? rows.length : 0, step = completed ? "free" : "amount", receipt, committed = completed;
  const records = [];
  const drafts = new Map();
  let selectedSource = "rust";

  function show(a,b,movement) {
    scene.draw(a,b,movement);
    for (const [i,v] of [a,b].entries()) stocks[i].textContent=String(v);
    counters.classList.toggle("inventory-long-count",String(a).length>12 || String(b).length>12);
    total.textContent=String(a+b);
    packNote.hidden=a<=12n && b<=12n;
  }
  function input(id,key,value="") {
    const field=marked("input",id,{type:"text",inputmode:"numeric",dir:"ltr",autocomplete:"off",spellcheck:"false","aria-describedby":instance+" "+instance+"-counts"});
    field.value=String(value);
    return {field,label:el("label",{},typeof key==="string"?t(key):key,field)};
  }
  function problem(message,field) {
    work.querySelector(".inventory-feedback").replaceChildren(...message);
    field.setAttribute("aria-invalid","true");
    field.focus();
  }
  function read(field) {
    try { return parseU64(field.value); }
    catch(error) {
      if (!(error instanceof RangeError)) throw error;
      lab.dataset.status="invalid";
      problem([t("invalid")+" ",number(MAX),"."],field);
      return null;
    }
  }
  function form(key,fields,submit) {
    const box=el("form",{class:"inventory-form",novalidate:""});
    box.append(...fields,marked("button","submit",{type:"submit",class:"inventory-primary"},t(key)),
      el("p",{class:"inventory-feedback",role:"status"}));
    box.addEventListener("input",e=>{ e.target.removeAttribute("aria-invalid"); box.querySelector(".inventory-feedback").replaceChildren(); });
    box.addEventListener("submit",e=>{ e.preventDefault(); submit(); });
    work.append(box);
  }
  function heading(key) { work.append(el("h2",{id:instance,tabindex:"-1"},t(key))); }
  function statusText(out,a,amount) { return !out.accepted ? amount>a?"insufficient":"full" : amount===0n?"none":"moved"; }
  function outcome(out,a,b,amount) {
    lab.dataset.status=out.accepted?"accepted":"rejected";
    const sameStart=stocks[0].textContent===String(a) && stocks[1].textContent===String(b);
    const movement=sameStart && out.accepted && amount>0n && a<=12n && out.b<=12n ? {oldB:b}:null;
    show(out.a,out.b,movement);
  }
  function renderSources() {
    const details=marked("details","sources",{},el("summary",{},t("sources")));
    const choose=marked("select","language",{}, Object.entries(sources).map(([id,[label]])=>el("option",{value:id},label)));
    const snippet=marked("pre","snippet",{dir:"ltr"});
    const why=el("p",{});
    const link=marked("a","download",{});
    const task=el("section",{class:"inventory-source-task"});
    choose.value=selectedSource;
    const tokens=text=>(text.match(/[A-Za-z_][A-Za-z_0-9]*|::|\S/gu)||[]).join(" ");

    function exercise(id,guard) {
      const state=drafts.get(id)||{text:"",status:"ready"};
      drafts.set(id,state);
      const prefix=guard.slice(0,guard.lastIndexOf(" > ")+3);
      const expected=guard.slice(prefix.length);
      const entry=marked("input","source-input",{type:"text",dir:"ltr",autocomplete:"off",autocapitalize:"off",spellcheck:"false"});
      entry.value=state.text;
      const feedback=marked("p","source-feedback",{class:"inventory-source-feedback",role:"status"});
      const compare=marked("button","source-check",{type:"submit",class:"inventory-primary"},t("compare"));
      function reflect() {
        task.dataset.state=state.status;
        if(state.status==="incorrect") entry.setAttribute("aria-invalid","true");
        else entry.removeAttribute("aria-invalid");
        feedback.textContent=state.status==="ready"?"":t(state.status==="correct"?"sourceRight":"sourceWrong");
        compare.disabled=!entry.value.trim();
      }
      const line=el("label",{},el("span",{},t("fillGuard")),
        el("span",{class:"inventory-source-line",dir:"ltr"},el("code",{},prefix),entry));
      const typed=el("form",{class:"inventory-source-form"},line,compare,feedback);
      entry.addEventListener("input",()=>{state.text=entry.value;state.status="ready";reflect();});
      typed.addEventListener("submit",event=>{
        event.preventDefault();
        if(!entry.value.trim()) return;
        state.text=entry.value;
        state.status=tokens(state.text)===tokens(expected)?"correct":"incorrect";
        reflect();
        if(state.status==="incorrect")entry.focus();
      });
      reflect();
      task.replaceChildren(el("h3",{},t("exercise")+" · "+sources[id][0]),typed,el("p",{},t("edge")));
    }

    function leanSteps() {
      task.dataset.state="proof";
      const line=(key,math)=>el("li",{},t(key)," ",number(math));
      task.replaceChildren(el("h3",{},t("exercise")+" · Lean"),
        marked("ol","lean-steps",{},line("leanStart","7 + 5 = 12"),
          line("leanYes","(7 − 3) + (5 + 3) = 4 + 8 = 12"),
          line("leanNo","2 + 8 = 2 + 8")));
    }
    function select() {
      const id=choose.value;
      selectedSource=id;
      const [,file,example]=sources[id];
      if(id==="lean") leanSteps(); else exercise(id,example);
      snippet.textContent=example;
      why.textContent=t(id==="lean"?"theorem":"guard");
      link.href=new URL("./inventar-quellen/"+file,import.meta.url).href;
      link.download=file;
      link.replaceChildren(t("download")+" · ",number(file));
    }
    choose.addEventListener("change",select);
    select();
    details.append(el("label",{},t("lang"),choose),task,el("h3",{},t("original")),snippet,why,link);
    work.append(details);
  }
  function render() {
    const kind=keys[index]||"free";
    const [a,b,x]=rows[index]||[7n,5n,3n];
    lab.dataset.case=kind;
    lab.dataset.step=step;
    lab.dataset.status="ready";
    work.replaceChildren();
    if(step!=="receipt") show(a,b);
    if(step==="free") {
      heading("free");
      const fa=input("a",[t("stock")+" A"],a), fb=input("b",[t("stock")+" B"],b), fx=input("amount","amount",x);
      const result=marked("p","free-result",{class:"inventory-free-result",role:"status"});
      for (const entry of [fa,fb,fx]) entry.field.addEventListener("input",()=>{
        result.replaceChildren();
        try {
          show(parseU64(fa.field.value),parseU64(fb.field.value));
          lab.dataset.status="ready";
        } catch(error) {
          if (!(error instanceof RangeError)) throw error;
        }
      });
      form("execute",[fa.label,fb.label,fx.label],()=>{
        for(const entry of [fa,fb,fx]) entry.field.removeAttribute("aria-invalid");
        const values=[];
        for(const entry of [fa,fb,fx]) {
          const n=read(entry.field);
          if(n===null) { lab.dataset.status="invalid"; result.replaceChildren(); return; }
          values.push(n);
        }
        const [from,to,amount]=values;
        const out=transfer(from,to,amount);
        outcome(out,from,to,amount);
        result.replaceChildren(el("strong",{},t(out.accepted?"accepted":"rejected")+". "),t(statusText(out,from,amount))+" ",number(from+" + "+to+" = "+out.a+" + "+out.b));
      });
      work.append(result,el("p",{class:"inventory-note"},t("limit")+" ",number(MAX)));
      renderSources();
      work.append(marked("button","repeat",{type:"button",class:"inventory-repeat",click:()=>{
        records.length=0;
        index=0;
        step="amount";
        receipt=undefined;
        render();
      }},t("repeat")));
    } else if(step==="predict") {
      heading("predict");
      work.append(el("p",{class:"inventory-request"},t("queued")+" ",number(x)));
      const pred=input("prediction","predictB");
      const decision=marked("select","decision",{}, el("option",{value:""},t("choose")),el("option",{value:"true"},t("accepted")),el("option",{value:"false"},t("rejected")));
      form("try",[pred.label,el("label",{},t("decision"),decision)],()=>{
        const val=read(pred.field);
        if(val===null) return;
        const out=transfer(a,b,x);
        if(decision.value!==String(out.accepted)) { problem([t("checkChoice")],decision); return; }
        if(val!==out.b) { problem([t("checkCount")],pred.field); return; }
        records.push({a:String(a),b:String(b),amount:String(x),predictedB:String(val),predictedAccepted:decision.value==="true"});
        receipt=out;
        step="receipt";
        render();
        if(records.length===rows.length && !committed) { committed=true; onComplete?.(records.map(r=>({...r}))); }
      });
    } else if(step==="receipt") {
      outcome(receipt,a,b,x);
      heading(index===0?"success":statusText(receipt,a,x));
      work.append(el("p",{class:"inventory-equation"},t(receipt.accepted?"accepted":"rejected")+" · ",number(a+" + "+b+" = "+receipt.a+" + "+receipt.b+" = "+(a+b))),
        marked("button","next",{type:"button",class:"inventory-primary",click:()=>{index++;step=keys[index]||"free";render();}},t(index===rows.length-1?"openFree":"next")));
    } else {
      heading(kind);
      if(kind==="capacity")work.append(el("p",{class:"inventory-note"},t("limit")+" ",number(MAX)));
      const amount=input("amount","amount");
      form("prepare",[amount.label],()=>{
        const n=read(amount.field); if(n===null)return;
        if(n!==x) { problem([t("required")+" ",number(x),"."],amount.field); return; }
        step="predict";render();
      });
    }
    const target=work.querySelector("input,button");
    if(target) target.focus({preventScroll:true});
  }
  render();
  return () => lab.remove();
}
