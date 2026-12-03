// Distances in each field are expressed in that specimen's grid divisions.
export const specimens = [
  { edges: [13, 19], barDivisions: 8, barUm: 100, site: "outer", layer: "tissue" },
  { edges: [17, 27], barDivisions: 5, barUm: 40, site: "inner", layer: "cell" },
];

const verdicts = ["fits", "blocked", "open"];
const layers = ["organism", "organ", "tissue", "cell"];
const inquiries = ["width", "height", "colour"];
const sites = ["outer", "inner", "root"];
const invariants = ["object", "drawing"];
const validChoice = (value, allowed) => allowed.includes(value) ? value : "";
const validMark = value => Number.isFinite(value) && value >= 0 && value <= 40 &&
  Number.isInteger(value * 4) ? value : null;

function numericText(input) {
  return String(input).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0)).replace(/[,٫]/, ".");
}

function sampleRecord(value) {
  const s = value || {};
  const answer = typeof s.answer === "string" && s.answer.length <= 8 &&
    /^[0-9٠-٩۰-۹.,٫]*$/u.test(s.answer) ? s.answer : "";
  return {marks: [validMark(s.marks?.[0]), validMark(s.marks?.[1])],
    zoom: s.zoom === 1.5 ? 1.5 : 1, zoomed: s.zoomed === true, answer,
    site: validChoice(s.site, sites), layer: validChoice(s.layer, layers),
    invariant: validChoice(s.invariant, invariants), checked: s.checked === true};
}

function caseRecord(value) {
  const c = value || {};
  return {before: validChoice(c.before, verdicts), inquiry: validChoice(c.inquiry, inquiries),
    after: validChoice(c.after, verdicts), checked: c.checked === true};
}

export function normalizeScienceAttempt(id, input) {
  const raw = input?.v === 1 ? input : {};
  const page = raw.page === 1 ? 1 : 0;
  if (id === "botany") return {v: 1, page, samples: [0, 1].map(i => sampleRecord(raw.samples?.[i]))};
  if (id === "passage") return {v: 1, page, cases: [0, 1].map(i => caseRecord(raw.cases?.[i]))};
  throw new RangeError("Unknown science desk");
}

export function specimenWidth(specimen, left, right) {
  return (right - left) / specimen.barDivisions * specimen.barUm;
}

function sampleIssue(record, i) {
  const s = specimens[i];
  if (record.site !== s.site) return "badSite";
  if (!record.zoomed) return "badZoom";
  if (record.marks.some((m, j) => m === null || Math.abs(m - s.edges[j]) > 0.25)) return "badMarks";
  const width = specimenWidth(s, ...s.edges);
  // One micrometre of numerical rounding and a quarter division at each wall.
  const allowedError = 0.5 * s.barUm / s.barDivisions + 1;
  const measured = specimenWidth(s, ...record.marks);
  const number = numericText(record.answer);
  if (!/^[0-9]+(?:\.[0-9]+)?$/.test(number) || Math.abs(Number(number) - width) > allowedError ||
      Math.abs(Number(number) - measured) > 1) return "badWidth";
  if (record.invariant !== "object") return "badInvariant";
  if (record.layer !== s.layer) return "badLayer";
  return "";
}

export function passedBotanyAttempt(state) {
  return normalizeScienceAttempt("botany", state).samples.every((r, i) => r.checked && !sampleIssue(r, i));
}

// Front view, fixed orientation. An unknown positive dimension can rule the outcome either way.
const gates = [
  {bodyW: 12, bodyH: 8, gap: 10, extra: null, height: 10, inquiry: "width", measured: 2},
  {bodyW: 8, bodyH: 9, gap: 10, extra: 0, height: null, inquiry: "height", measured: 7},
];

export function gateVerdict({bodyW, bodyH, gap, extra, height}) {
  if ((height !== null && bodyH > height) || (extra !== null && bodyW > gap + extra)) return "blocked";
  if (height === null || (bodyW > gap && extra === null)) return "open";
  return "fits";
}

function surveyedGate(g, inquiry) {
  if (inquiry !== g.inquiry) return g;
  return {...g, [inquiry === "width" ? "extra" : "height"]: g.measured};
}

function caseIssue(record, i) {
  const gate = gates[i];
  if (record.before !== gateVerdict(gate)) return "badBefore";
  if (record.inquiry !== gate.inquiry) return "badQuestion";
  if (record.after !== gateVerdict(surveyedGate(gate, record.inquiry))) return "badAfter";
  return "";
}

export function passedPassageAttempt(state) {
  return normalizeScienceAttempt("passage", state).cases.every((r, i) => r.checked && !caseIssue(r, i));
}

const labels = {
  lab: ["Zwiebel vermessen", "Measure an onion cell", "قِس خلية بصل", "Измерь клетку лука"],
  gateLab: ["Passt sie durch?", "Will it fit?", "هل يمرّ الجسم؟", "Пройдёт ли фигура?"],
  field: ["Probe", "Specimen", "العينة", "Образец"],
  gate: ["Tor", "Gate", "البوابة", "Проём"],
  onionNote: ["Schematische Speicherblätter einer Zwiebel. Die Zeichnungen haben einen festgelegten Übungsmaßstab.",
    "These diagrams model the fleshy scales of an onion bulb. Each tissue drawing has its own calibrated exercise scale.",
    "تمثّل الرسوم أوراق التخزين اللحمية في بصلة. لكلّ رسم نسيجي مقياس محدّد للتمرين.",
    "На схемах изображены сочные чешуи луковицы. У каждого рисунка ткани свой учебный масштаб."],
  siteA: ["Markiere das äußere Speicherblatt für Probe A.", "Mark the outer fleshy scale for specimen A.",
    "عيّن ورقة التخزين الخارجية للعينة A.", "Отметь наружную сочную чешую для образца A."],
  siteB: ["Entnimm Probe B am inneren Speicherblatt.", "Take specimen B from the inner fleshy scale.",
    "خذ العينة B من ورقة التخزين الداخلية.", "Выбери внутреннюю сочную чешую для образца B."],
  outer: ["Äußeres Speicherblatt", "Outer fleshy scale", "ورقة التخزين الخارجية", "Наружная сочная чешуя"],
  inner: ["Inneres Speicherblatt", "Inner fleshy scale", "ورقة التخزين الداخلية", "Внутренняя сочная чешуя"],
  root: ["Wurzel", "Root", "الجذر", "Корень"],
  diagram: ["Längsschnitt der Zwiebel mit drei Entnahmestellen", "Onion bulb section with three sampling sites",
    "مقطع طولي في البصلة مع ثلاثة مواقع لأخذ العينة", "Разрез луковицы с тремя точками отбора"],
  micro: ["Messfeld", "Measurement field", "حقل القياس", "Поле измерения"],
  microHelp: ["Markiere die beiden Zellwände an den Enden der gestrichelten Messlinie. Nutze das Bild oder die beiden Regler.",
    "Mark the two cell walls at the ends of the dashed measuring line. Use the picture or the two sliders.",
    "حدّد جداري الخلية عند طرفي خطّ القياس المتقطّع. استخدم الرسم أو شريطي التمرير.",
    "Отметь обе стенки клетки на концах пунктирного отрезка. Используй рисунок или два ползунка."],
  axis: ["Raster", "Grid", "الشبكة", "Шкала"],
  rasterHelp: ["Raster als Text", "Read the grid as text", "اقرأ الشبكة نصيًا", "Прочитать шкалу в текстовом виде"],
  wall: ["Zellwände auf der Messlinie", "Cell walls on the measuring line", "جدارا الخلية على خطّ القياس", "Стенки клетки на линии измерения"],
  bar: ["Maßstabsbalken", "Scale bar", "شريط المقياس", "Масштабный отрезок"],
  div: ["Rasterteile", "divisions", "تدريجات", "делений"],
  zoom: ["Bildzoom", "Image zoom", "تكبير الرسم", "Масштаб изображения"],
  markL: ["Linke Marke", "Left marker", "العلامة اليسرى", "Левая метка"],
  markR: ["Rechte Marke", "Right marker", "العلامة اليمنى", "Правая метка"],
  place: ["Nächster Bildklick setzt", "Next tap places", "النقرة التالية تضع", "Следующее касание ставит"],
  span: ["Abstand der Marken", "Distance between markers", "المسافة بين العلامتين", "Расстояние между метками"],
  widthEntry: ["Berechnete Zellbreite (µm)", "Calculated cell width (µm)", "عرض الخلية المحسوب (µm)", "Вычисленная ширина клетки (мкм)"],
  formula: ["Zellbreite = Abstand der Marken ÷ Bildlänge des Balkens × Balkenwert.",
    "Cell width = marker distance ÷ drawn bar length × scale bar value.",
    "عرض الخلية = المسافة بين العلامتين ÷ طول الشريط في الرسم × قيمة المقياس.",
    "Ширина клетки = расстояние между метками ÷ длина отрезка на рисунке × значение масштаба."],
  invariance: ["Was bleibt beim Bildzoom gleich?", "What stays the same when you zoom?", "ما الذي يبقى ثابتًا عند التكبير؟", "Что остаётся прежним при увеличении?"],
  object: ["Zellbreite in µm", "Cell width in µm", "عرض الخلية بالميكرومتر", "Ширина клетки в мкм"],
  drawing: ["Zellbreite auf dem Bildschirm", "Cell width on the screen", "عرض الخلية على الشاشة", "Ширина клетки на экране"],
  levelA: ["Auf welcher Ebene liegt die Haut aus vielen benachbarten Zellen?", "Which level describes the epidermis made of neighbouring cells?",
    "إلى أيّ مستوى تنتمي البشرة المكوّنة من خلايا متجاورة؟", "К какому уровню относится эпидерма, состоящая из соседних клеток?"],
  levelB: ["Auf welcher Ebene liegt die einzelne vermessene Einheit?", "Which level describes the single unit you measured?",
    "ما مستوى الوحدة الواحدة التي قستها؟", "К какому уровню относится одна измеренная единица?"],
  organism: ["Organismus", "Organism", "كائن حيّ", "Организм"],
  organ: ["Organ", "Organ", "عضو", "Орган"],
  tissue: ["Gewebe", "Tissue", "نسيج", "Ткань"],
  cell: ["Zelle", "Cell", "خلية", "Клетка"],
  pick: ["Auswählen …", "Choose …", "اختر …", "Выбери …"],
  check: ["Versuch prüfen", "Check attempt", "تحقّق من المحاولة", "Проверить попытку"],
  next: ["Transfer öffnen", "Open transfer task", "افتح تمرين التطبيق", "Открыть новую задачу"],
  correct: ["Versuch gelungen.", "Attempt complete.", "اكتملت المحاولة.", "Задача выполнена."],
  badSite: ["Prüfe, welches Speicherblatt die Aufgabe nennt.", "Check which fleshy scale the task asks you to sample.", "راجع ورقة التخزين المطلوبة.", "Проверь, какая чешуя указана в задании."],
  badZoom: ["Vergrößere das Messfeld und vergleiche Zellbild und Balken.", "Zoom in and compare the cell drawing with the bar.", "كبّر الرسم وقارن الخلية بشريط المقياس.", "Увеличь рисунок и сравни клетку с масштабным отрезком."],
  badMarks: ["Setze links und rechts je eine Marke an die Zellwand auf der Messlinie.", "Place a marker at each wall on the measuring line.", "ضع علامة عند كل جدار على خطّ القياس.", "Поставь по метке на каждой стенке у линии измерения."],
  badWidth: ["Vergleiche den Abstand deiner Marken mit der Länge dieses Balkens. Rechne in µm.", "Compare your marker distance with this bar and calculate the width in µm.", "قارن المسافة بين علامتيك بطول هذا الشريط واحسب العرض بالميكرومتر.", "Сравни расстояние между метками с длиной этого отрезка и вычисли ширину в мкм."],
  badInvariant: ["Vergleiche Bildstrecke und Modellgröße bei beiden Zoomstufen.", "Compare the screen distance and model size at both zoom levels.", "قارن المسافة على الشاشة بحجم النموذج عند درجتي التكبير.", "Сравни длину на экране и размер в модели при двух увеличениях."],
  badLayer: ["Achte darauf, ob der Auftrag eine einzelne Einheit oder einen Zellverband meint.", "Check whether the question refers to one unit or a group of cells.", "انتبه إلى ما إذا كان السؤال عن خلية واحدة أو مجموعة خلايا.", "Уточни, идёт ли речь об одной клетке или слое клеток."],
  pending: ["Noch nicht eingetragen", "No entry yet", "لم تُسجّل بعد", "Пока нет записи"],
  gateNote: ["Digitaler Modellversuch. Die Form rückt gerade durch das Tor, bleibt aufrecht und dreht sich nicht. Bei gleicher Weite passt sie genau. Reibung bleibt im Modell unberücksichtigt.",
    "Digital model. The shape moves straight through the gate, upright and without turning. Equal dimensions fit exactly. Friction is omitted.",
    "نموذج رقمي. يتحرّك الجسم مستقيمًا عبر البوابة ويبقى قائمًا من دون دوران. عند تساوي البُعدين يمرّ تمامًا. يهمل النموذج الاحتكاك.",
    "Цифровая модель. Фигура движется прямо, сохраняя вертикальное положение и ориентацию. При равных размерах она проходит впритык. Трение в модели опущено."],
  original: ["Tierstudie von Bisazza et al.", "Animal study by Bisazza et al.", "الدراسة الحيوانية لبيساتزا وزملائه", "Исследование животных, Bisazza и соавт."],
  cite: ["Die Übungsmaße sind frei gewählt. Die Tierstudie untersuchte echte Schildkröten.",
    "The exercise uses constructed dimensions. The animal study examined real tortoises.",
    "أبعاد التمرين افتراضية. بحثت الدراسة الحيوانية سلاحف حقيقية.", "Размеры в задаче заданы искусственно. В исследовании изучали живых черепах."],
  sketch: ["Vorderansicht", "Front view", "منظر أمامي", "Вид спереди"],
  body: ["Körper", "Body", "الجسم", "Фигура"],
  gateDims: ["Toröffnung", "Clear opening", "فتحة البوابة", "Просвет проёма"],
  bodyW: ["Körperbreite", "Body width", "عرض الجسم", "Ширина фигуры"],
  bodyH: ["Körperhöhe", "Body height", "ارتفاع الجسم", "Высота фигуры"],
  gap: ["Ausgangsbreite", "Initial clear width", "العرض الابتدائي", "Начальная ширина"],
  extra: ["Nutzbare Gesamtaufweitung bei 5 N", "Usable total widening at 5 N", "الزيادة الكلّية المتاحة عند 5 نيوتن", "Полное доступное расширение при 5 Н"],
  height: ["Lichte Torhöhe", "Clear gate height", "الارتفاع الصافي للبوابة", "Высота в свету"],
  effective: ["Nutzbare Torbreite", "Usable gate width", "عرض البوابة المتاح", "Доступная ширина"],
  unknown: ["unbekannt", "unknown", "غير معروف", "неизвестно"],
  before: ["Vor der Zusatzmessung: Ist der Durchgang möglich?", "Before measuring, can the shape pass?", "قبل القياس الإضافي، هل يمكن للجسم أن يمرّ؟", "Может ли фигура пройти до уточнения данных?"],
  ask: ["Welche zusätzliche Angabe entscheidet diesen Fall?", "Which extra measurement decides this case?", "أيّ قياس إضافي يحسم هذه الحالة؟", "Какое дополнительное измерение решает задачу?"],
  widthQ: ["Wie weit weitet sich der Spalt insgesamt bei 5 N?", "How much can the gap widen in total at 5 N?", "كم تتّسع الفتحة إجمالًا عند 5 نيوتن؟", "Насколько в сумме расширится зазор при 5 Н?"],
  heightQ: ["Wie hoch ist die freie Öffnung?", "How tall is the clear opening?", "ما الارتفاع الصافي للفتحة؟", "Какова высота проёма в свету?"],
  colourQ: ["Welche Farbe hat die Begrenzung?", "What colour is the gate frame?", "ما لون إطار البوابة؟", "Какого цвета рама?"],
  colourA: ["Der Rahmen ist grün.", "The frame is green.", "الإطار أخضر.", "Рама зелёная."],
  after: ["Nach deiner Zusatzmessung: Ist der Durchgang möglich?", "After your measurement, can the shape pass?", "بعد قياسك الإضافي، هل يمكن للجسم أن يمرّ؟", "Может ли фигура пройти после твоего измерения?"],
  fits: ["Passt", "Fits", "يمرّ", "Пройдёт"], blocked: ["Passt nicht", "Blocked", "لا يمرّ", "Не пройдёт"], open: ["Noch offen", "Undetermined", "لم يُحسم بعد", "Данных пока недостаточно"],
  badBefore: ["Reichten die ursprünglichen Angaben aus, um beide Abmessungen zu prüfen?", "Did the original data let you check both dimensions?", "هل تكفي المعلومات الأصلية للتحقّق من البُعدين؟", "Хватало ли исходных данных, чтобы проверить оба размера?"],
  badQuestion: ["Suche die fehlende Angabe, deren Wert den Ausgang ändern kann.", "Look for the missing measurement whose value can change the outcome.", "ابحث عن القياس الناقص الذي قد تغيّر قيمته النتيجة.", "Найди недостающую величину, от которой зависит результат."],
  badAfter: ["Vergleiche die Körperbreite mit der nutzbaren Breite und die Körperhöhe mit der freien Höhe.", "Compare body width with usable width and body height with clear height.", "قارن عرض الجسم بالعرض المتاح وارتفاعه بارتفاع الفتحة.", "Сравни ширину фигуры с доступной шириной, а высоту с высотой проёма."],
};
function languageTools(lang) {
  const languageIndex = ["de", "en", "ar", "ru"].indexOf(lang);
  const t = key => labels[key][Math.max(0, languageIndex)];
  const format = new Intl.NumberFormat(languageIndex < 0 ? "de" : lang, {maximumFractionDigits: 2});
  return {t, n: value => format.format(value)};
}

export function scienceAttemptSummary(id, state, lang = "de") {
  const {t, n} = languageTools(lang);
  const record = normalizeScienceAttempt(id, state);
  const part = (label, value) => value ? t(label) + " · " + value : "";
  if (id === "botany") return record.samples.flatMap((r, i) => {
    const marks = r.marks.some(value => value !== null)
      ? "Ⅰ " + (r.marks[0] === null ? "—" : n(r.marks[0])) + " / Ⅱ " +
        (r.marks[1] === null ? "—" : n(r.marks[1])) + " " + t("div") : "";
    const entries = [r.site && t(r.site), marks, r.zoomed && part("zoom", n(r.zoom) + "×"),
      r.answer && r.answer + " µm", r.layer && t(r.layer), r.invariant && t(r.invariant)].filter(Boolean);
    return entries.length ? [t("field") + " " + (i ? "B" : "A") + " · " + entries.join(" · ")] : [];
  });
  return record.cases.flatMap((r, i) => {
    const entries = [r.before && t(r.before), r.inquiry && t(r.inquiry + "Q"), r.after && t(r.after)].filter(Boolean);
    return entries.length ? [t("gate") + " " + (i ? "B" : "A") + " · " + entries.join(" · ")] : [];
  });
}

// DOM construction is local to the supplied document (also works in an embedded classroom).
function viewTools(doc, lang) {
  const {t,n} = languageTools(lang);
  function node(tag, attrs, ...items) {
    const element = doc.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, String(v)));
    for (const item of items) if (item != null) element.append(item);
    return element;
  }
  function svg(tag, attrs, words) {
    const element = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, String(v)));
    if (words != null) element.textContent = words;
    return element;
  }
  const button = (words, attrs = {}) => node("button", {type: "button", ...attrs}, words);
  function select(prompt, choices, value, onChange, name, labelFor = key => t(key)) {
    const control = node("select", {"data-control": name}, node("option", {value: ""}, t("pick")),
      ...choices.map(key => node("option", {value: key}, labelFor(key))));
    control.value = value;
    control.addEventListener("change", () => onChange(control.value));
    return node("label", {class: "science-field"}, node("span", {}, prompt), control);
  }
  return {node, svg, button, select, t, n};
}

const positions = {outer: [63, 55], inner: [100, 58], root: [85, 100]};
function drawBulb(tools, chosen) {
  const {svg, t} = tools;
  const image = svg("svg", {viewBox: "32 3 107 110", role: "img", "aria-label": t("diagram")});
  // A cutaway at the base shows the fleshy scales and roots at their point of attachment.
  const path = (d, fill, stroke) => svg("path", {d, fill, stroke, "stroke-width": 2, "stroke-linejoin": "round"});
  image.append(path("M85 92 Q49 91 44 66 Q40 48 59 35 Q74 24 77 9 L85 12 L93 8 Q94 24 108 34 Q135 52 126 71 Q119 91 85 92Z", "#c5a176", "#80583c"));
  image.append(path("M85 87 Q55 84 54 63 Q54 45 70 35 Q80 26 81 20 Q86 33 97 38 Q116 48 117 64 Q114 83 85 87Z", "#f7e9bc", "#947955"));
  image.append(path("M85 81 Q67 74 68 62 Q70 51 79 42 L85 32 Q89 43 99 53 Q109 70 85 81Z", "#f2cd84", "#997745"));
  image.append(path("M85 77 Q74 65 84 52 Q87 47 86 43 Q102 66 85 77Z", "#f6e5ad", "#947955"));
  image.append(path("M77 91 Q65 101 66 106 M82 92 Q85 99 78 110 M89 92 Q88 100 95 108 M95 91 Q107 98 107 104", "none", "#8d7256"));
  Object.entries(positions).forEach(([key, [cx, cy]], i) => {
    image.append(svg("circle", {cx, cy, r: 8, fill: key === chosen ? "#a0441e" : "#254738", stroke: "white", "stroke-width": 1.4}));
    image.append(svg("text", {x: cx, y: cy + 3.8, fill: "#fff", "font-size": 10, "text-anchor": "middle"}, String(i + 1)));
  });
  return image;
}

export function projectDivision(div, zoom) { return 240 + (div - 20) * 10 * zoom; }
export function unprojectDivision(x, zoom) { return 20 + (x - 240) / (10 * zoom); }

function drawField(tools, i, record) {
  const {svg, t, n} = tools, model = specimens[i], zoom = record.zoom;
  const x = div => projectDivision(div, zoom);
  const y = raw => 112 + (raw - 112) * zoom;
  const image = svg("svg", {viewBox: "0 0 480 252", role: "img", "aria-label": t("micro") + " " + (i ? "B" : "A"),
    class: "science-micrograph", direction: "ltr"});
  image.append(svg("rect", {width: 480, height: 252, fill: "#edf0c9"}));
  const rows = [
    {top: 12, bottom: 76, bounds: [-25, -5, 5, 13, 23, 36, 45, 70]},
    {top: 76, bottom: 148, bounds: [-25, -6, 4, ...model.edges, 38, 48, 70]},
    {top: 148, bottom: 207, bounds: [-25, -4, 8, 15, 25, 34, 48, 70]},
  ];
  rows.forEach((row, r) => {
    for (let j = 0; j < row.bounds.length - 1; j++) {
      const left = row.bounds[j], right = row.bounds[j + 1], mid = (row.top + row.bottom) / 2;
      const wall = div => [[x(div + .3), y(row.top + 1)], [x(div), y(mid)], [x(div - .2), y(row.bottom - 1)]];
      const corners = [...wall(left), ...wall(right).reverse()];
      image.append(svg("polygon", {points: corners.map(p => p.join(",")).join(" "),
        fill: ["#e6dda3", "#eee6ba", "#ead59a", "#e7dec1"][(r * 3 + j + i) % 4],
        stroke: "#795c3b", "stroke-width": 2.7 * zoom, "stroke-linejoin": "round"}));
      // A nucleus is drawn off the measuring transect so the cell boundary stays legible.
      image.append(svg("ellipse", {cx: x(left + (right-left)*.34), cy: y(mid - 14),
        rx: 5.4 * zoom, ry: 2.9 * zoom, fill: "#997354", opacity: .8}));
    }
  });
  image.append(svg("line", {x1: x(model.edges[0]), x2: x(model.edges[1]), y1: y(112), y2: y(112),
    stroke: "#165746", "stroke-width": 3, "stroke-dasharray": "4 3"}));
  // These endpoints use exactly the same x() transform as every cell wall.
  const leftBar = unprojectDivision(26, zoom);
  const barPixels = x(leftBar + model.barDivisions) - x(leftBar);
  image.append(svg("rect", {x: 10, y: 8, width: Math.max(100,barPixels + 32), height: 43, rx: 5, fill: "#fff9e6", opacity: .98}));
  image.append(svg("text", {x: x(leftBar), y: 25, fill: "#24362f", "font-size": 16}, n(model.barUm) + " µm"));
  image.append(svg("path", {d: "M "+x(leftBar)+" 32 v6 h"+barPixels+" v-6", stroke: "#25352f", fill: "none", "stroke-width": 2.5}));
  image.append(svg("rect", {x: 0, y: 204, width: 480, height: 48, fill: "#fff8de"}));
  image.append(svg("line", {x1: 0, x2: 480, y1: 208, y2: 208, stroke: "#716348"}));
  for (let d=0; d<=40; d++) {
    if (x(d) < 8 || x(d) > 472) continue;
    const major = d % 5 === 0;
    image.append(svg("line", {x1:x(d), x2:x(d), y1:208, y2:major ? 221 : 215,stroke:"#716348"}));
    if (major) image.append(svg("text", {x:x(d), y:238, "font-size":16, "text-anchor":"middle",fill:"#544734"}, n(d)));
  }
  record.marks.forEach((d, j) => {
    if (d === null) return;
    const cx = x(d);
    image.append(svg("path", {d: "M"+cx+" 66 V206", fill:"none", stroke:j ? "#64254f" : "#174f6a", "stroke-dasharray": j ? "4 2" : "none", "stroke-width":2}));
    image.append(svg("circle", {cx, cy:y(112), r:5, fill:"white", stroke:j ? "#64254f" : "#174f6a", "stroke-width":2}));
    image.append(svg("text", {x:cx, y:64, fill:"#182e30", "font-size":14, "text-anchor":"middle", stroke:"#fff9df", "stroke-width":3, "paint-order":"stroke"}, j ? "Ⅱ" : "Ⅰ"));
  });
  return image;
}

function drawGate(tools, g) {
  const {svg, t} = tools;
  const img = svg("svg", {viewBox:"0 0 456 186",role:"img","aria-label":t("sketch"),direction:"ltr"});
  const unit = 8.3, floor = 144, bodyX = 105, gateX = 326;
  const gateWidth = unit * (g.gap + (g.extra || 0)), bodyWidth = g.bodyW * unit;
  img.append(svg("rect", {width:456,height:186,fill:"#f1eddb"}));
  for(let i=0;i<456;i+=unit*2) img.append(svg("line", {x1:i,x2:i,y1:15,y2:floor,stroke:"#e3deca","stroke-width":.6}));
  for(let i=floor;i>10;i-=unit*2) img.append(svg("line", {x1:0,x2:456,y1:i,y2:i,stroke:"#dcd8c8","stroke-width":.6}));
  img.append(svg("line",{x1:14,x2:442,y1:floor,y2:floor,stroke:"#605f4a","stroke-width":2}));
  img.append(svg("rect",{x:bodyX-bodyWidth/2,y:floor-g.bodyH*unit,width:bodyWidth,height:g.bodyH*unit,
    rx:Math.min(g.bodyH*unit/2,24),fill:"#e5b377",stroke:"#7e5739","stroke-width":2}));
  const gateTop = g.height === null ? 36 : floor-g.height*unit, left = gateX - gateWidth/2, right=gateX+gateWidth/2;
  for (const x of [left-9,right]) img.append(svg("rect",{x,y:gateTop,width:9,height:floor-gateTop,fill:"#4d7054"}));
  if (g.height !== null) img.append(svg("rect",{x:left-9,y:gateTop-8,width:gateWidth+18,height:8,fill:"#4d7054"}));
  else img.append(svg("text",{x:gateX,y:gateTop+6,fill:"#334d3b","font-size":22,"text-anchor":"middle"},"?"));
  if (g.extra>0) for(const side of [-1,1]) {
    const at = gateX + side*g.gap*unit/2;
    img.append(svg("line",{x1:at,x2:at,y1:gateTop+6,y2:floor,stroke:"#829479","stroke-dasharray":"4 4","stroke-width":2}));
  }
  for(const [x,key] of [[bodyX,"body"],[gateX,"gateDims"]]) img.append(svg("text",{x,y:168,fill:"#2d4637",
    "font-size":14,"text-anchor":"middle",direction:tools.t("body")===labels.body[2]?"rtl":"ltr"},t(key)));
  return img;
}

function mountSpecimen(section, tools, state, update) {
  const {node, t, n, button, select} = tools;
  const i = state.page, r = state.samples[i], s = specimens[i], letter = i ? "B" : "A";
  const sitePrompt = t(i ? "siteB" : "siteA"), levelPrompt = t(i ? "levelB" : "levelA");
  const bulb = node("div", {class:"science-bulb"});
  const field = node("div", {class:"science-field-image"});
  let activeMarker = r.marks[0] !== null && r.marks[1] === null ? 1 : 0;
  let feedback = r.checked ? sampleIssue(r, i) || "correct" : "";
  const result = node("p", {class:"science-result",role:"status"});
  const markers = [], sliders = [], values = [];
  const span = node("output", {class:"science-span"});
  const zoom = button("", {"data-control":"zoom"});
  const siteButtons = sites.map((key, j) => {
    const control = button(n(j+1) + " · " + t(key), {"data-control":key});
    control.addEventListener("click", () => {r.site = key; edit();});
    return control;
  });
  const selected = key => key ? t(key) : t("pending");
  const coord = value => value === null ? "—" : n(value);
  function context() {
    const bar = t("bar")+" "+n(s.barDivisions)+" "+t("div")+" = "+n(s.barUm)+" µm";
    const raster = t("wall")+" "+s.edges.map(n).join(" / ")+" · "+t("axis");
    const place = t("field")+" "+letter;
    const task = [place,sitePrompt,t("microHelp"),raster,bar,t("widthEntry"),t("invariance"),levelPrompt].join("\n");
    const attempt = [t("field")+" "+letter,selected(r.site),t("zoom")+" "+n(r.zoom)+"×",
      t("markL")+" "+coord(r.marks[0]),t("markR")+" "+coord(r.marks[1]),
      t("widthEntry")+" "+(r.answer || "—"),t("invariance")+" "+selected(r.invariant),
      levelPrompt+" "+selected(r.layer),feedback && t(feedback)].filter(Boolean).join("\n");
    return {task, attempt};
  }
  function refresh() {
    bulb.replaceChildren(drawBulb(tools,r.site));
    siteButtons.forEach((b,j)=>b.setAttribute("aria-pressed",String(sites[j]===r.site)));
    field.replaceChildren(drawField(tools,i,r));
    zoom.textContent = t("zoom")+" · "+n(r.zoom)+"×";
    zoom.setAttribute("aria-pressed",String(r.zoom>1));
    markers.forEach((b,j) => b.setAttribute("aria-pressed",String(j===activeMarker)));
    sliders.forEach((slider,j)=>{
      slider.value=String(r.marks[j] ?? (j===0 ? 10 : 30));
      slider.setAttribute("aria-valuetext",r.marks[j] === null ? t("pending") : n(r.marks[j])+" "+t("div"));
      values[j].textContent=coord(r.marks[j]);
    });
    span.textContent = t("span")+" · "+(r.marks.includes(null) ? "—" : n(Math.abs(r.marks[1]-r.marks[0]))+" "+t("div"));
    result.textContent = feedback ? t(feedback) : "";
  }
  function edit() {
    r.checked = false; feedback = ""; refresh(); update(context());
  }
  function setMarker(j,d) {
    r.marks[j] = Math.max(0, Math.min(40, Math.round(d * 4)/4));
    activeMarker=1-j; edit();
  }
  field.addEventListener("click",event=>{
    const svg = field.firstElementChild, matrix = svg.getScreenCTM?.();
    if (!matrix || typeof svg.createSVGPoint !== "function") return;
    const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY;
    const local=p.matrixTransform(matrix.inverse());
    if (local.x<0 || local.x>480 || local.y<0 || local.y>252) return;
    setMarker(activeMarker,unprojectDivision(local.x,r.zoom));
  });
  zoom.addEventListener("click",()=>{r.zoom = r.zoom===1 ? 1.5 : 1; r.zoomed = true;
    // Zoom alone preserves the previously checked physical measurement.
    if (feedback && feedback !== "correct") {feedback = ""; r.checked = false;}
    refresh(); update(context());
  });
  for (const [j,key] of ["markL","markR"].entries()) {
    const mark = button((j ? "Ⅱ" : "Ⅰ")+" · "+t(key), {"data-control":"pick-"+j});
    mark.addEventListener("click",()=>{activeMarker=j;refresh();});
    markers.push(mark);
    const slider = node("input",{type:"range",min:0,max:40,step:.25,dir:"ltr","data-control":"mark-"+j,
      "aria-label":t(key)+" · "+t("axis")});
    slider.addEventListener("input",()=>setMarker(j,Number(slider.value)));
    sliders.push(slider); values.push(node("output", {dir:"ltr"}));
  }
  const answer = node("input",{type:"text",inputmode:"decimal",maxlength:8,dir:"ltr","data-control":"answer",autocomplete:"off"});
  answer.value=r.answer;
  answer.addEventListener("input",()=>{r.answer=sampleRecord({answer:answer.value}).answer; answer.value=r.answer; edit();});
  const level = select(levelPrompt,layers,r.layer,value=>{r.layer=value; edit();},"layer");
  const invariant = select(t("invariance"),invariants,r.invariant,value=>{r.invariant=value;edit();},"invariant");
  const textGrid = node("details",{class:"science-text-grid"},node("summary",{},t("rasterHelp")),
    node("p",{},t("wall")+" · "+s.edges.map(n).join(" / ")+" "+t("div")),
    node("p",{},t("bar")+" · "+n(s.barDivisions)+" "+t("div")+" = "+n(s.barUm)+" µm"));
  const check=button(t("check"),{class:"science-check","data-control":"check"});
  check.addEventListener("click",()=>{r.checked=true; feedback=sampleIssue(r,i)||"correct"; refresh();update(context());});
  section.append(node("p",{class:"science-caption"},t("onionNote")),
    node("div",{class:"science-sampling"},bulb,node("div",{},node("h4",{},sitePrompt),node("div",{class:"science-actions"},...siteButtons))),
    node("div",{class:"science-fig-head"},node("h4",{},t("micro")+" "+letter),zoom),
    node("p",{},t("microHelp")),field,textGrid,
    node("div",{class:"science-marker-tools"},node("span",{},t("place")), ...markers),
    node("div",{class:"science-rails"},...sliders.map((slider,j)=>node("label",{},node("span",{},t(j ? "markR" : "markL")," · ",values[j]),slider))),
    span,node("p",{class:"science-caption"},t("formula")),
    node("div",{class:"science-entries"},node("label",{class:"science-field"}, t("widthEntry"),answer),invariant,level),
    check,result);
  refresh();
  return context();
}

function mountGate(section,tools,state,update) {
  const {node,button,select,t,n} = tools, i=state.page, g=gates[i], r=state.cases[i];
  const art=node("div",{class:"science-field-image"});
  const given=node("dl",{class:"science-data"}), reading=node("output",{class:"science-reading","aria-live":"polite"});
  const result=node("p",{class:"science-result",role:"status"});
  let feedback=r.checked ? caseIssue(r,i)||"correct" : "";
  const cm = value => value === null ? t("unknown") : n(value)+" cm";
  const fields = ["bodyW","bodyH","gap","height","extra"];
  const questionWord = key => t(key+"Q");
  const chosen = value => value ? t(value) : t("pending");
  function dataWords() {return fields.map(key=>t(key)+" · "+cm(g[key]));}
  function context() {
    return {task:[t("gate")+" "+(i ? "B" : "A"),t("gateNote"),...dataWords(),t("before"),t("ask"),t("after")].join("\n"),
      attempt:[t("before")+" "+chosen(r.before),t("ask")+" "+(r.inquiry ? questionWord(r.inquiry) : t("pending")),
        reading.textContent, t("after")+" "+chosen(r.after),feedback && t(feedback)].filter(Boolean).join("\n")};
  }
  function refresh() {
    const surveyed=surveyedGate(g,r.inquiry);
    art.replaceChildren(drawGate(tools,surveyed));
    given.replaceChildren(...fields.map(key=>node("div",{},node("dt",{},t(key)),node("dd",{},cm(g[key])))));
    reading.textContent="";
    if (r.inquiry==="colour") reading.textContent=t("colourA");
    if (r.inquiry==="height") reading.textContent=t("height")+" · "+cm(surveyed.height);
    if (r.inquiry==="width") reading.textContent=t("extra")+" · "+cm(surveyed.extra);
    if (r.inquiry && surveyed.extra!==null) {
      reading.textContent+=" · "+t("effective")+" = "+n(g.gap)+" cm + "+n(surveyed.extra)+" cm = "+cm(g.gap+surveyed.extra);
    }
    question.querySelector("select").disabled=!r.before;
    after.querySelector("select").disabled=!r.inquiry;
    result.textContent=feedback ? t(feedback) : "";
  }
  function edit() {r.checked=false; feedback="";refresh();update(context());}
  const before=select(t("before"),verdicts,r.before,value=>{
    r.before=value; r.inquiry="";r.after="";question.querySelector("select").value="";after.querySelector("select").value="";edit();
  },"before");
  const question=select(t("ask"),inquiries,r.inquiry,value=>{
    r.inquiry=value;r.after="";after.querySelector("select").value="";edit();
  },"inquiry",questionWord);
  const after=select(t("after"),verdicts,r.after,value=>{r.after=value;edit();},"after");
  const check=button(t("check"),{class:"science-check","data-control":"check"});
  check.addEventListener("click",()=>{r.checked=true;feedback=caseIssue(r,i)||"correct";refresh();update(context());});
  section.append(node("p",{class:"science-caption"},t("gateNote")),art,given,
    node("div",{class:"science-entries"},before,question,reading,after),check,result,
    node("p",{class:"science-source"},t("cite")," ",node("a",{href:"https://doi.org/10.1093/cz/zoag043",target:"_blank",rel:"noopener noreferrer"},t("original"))));
  refresh();return context();
}

export function mountScienceDesk(container, {id,lang="de",read,write,onStatus}) {
  const state = normalizeScienceAttempt(id,read?.()), tools = viewTools(container.ownerDocument,lang);
  const {node,button,t}=tools, botany=id==="botany";
  const desk=node("section",{class:"science-desk","data-science":id,"aria-label":t(botany?"lab":"gateLab"),
    lang,dir:lang==="ar"?"rtl":"ltr"});
  const tabs=node("div",{class:"science-tabs"});
  const section=node("section",{class:"science-stage"});
  const nav=[0,1].map(i=>{
    const name=t(botany?"field":"gate")+" "+(i ? "B" : "A");
    const control=button(name,{"data-page":i});
    control.addEventListener("click",()=>{if(state.page!==i) {state.page=i; render(true);}});
    return control;
  });
  tabs.append(...nav);desk.append(tabs,section);container.append(desk);
  function publish(context, persist) {
    if(persist) write?.(normalizeScienceAttempt(id,state));
    const passed=botany ? passedBotanyAttempt(state) : passedPassageAttempt(state);
    onStatus?.({passed,page:state.page,...context});
  }
  function render(persist) {
    nav.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===state.page)));
    section.replaceChildren();
    const context=(botany ? mountSpecimen : mountGate)(section,tools,state,ctx=>publish(ctx,true));
    if(state.page===0) {
      const transfer=button(t("next"),{class:"science-next","data-control":"transfer"});
      transfer.addEventListener("click",()=>{state.page=1;render(true);nav[1].focus();});
      section.append(transfer);
    }
    publish(context,persist);
  }
  render(false);
  return ()=>desk.remove();
}
