const copy = {
  de: {
    certificate:"Lernnachweis", recipient:"Ausgestellt für", learner:"Lernprofil", earned:"hat diese Lektion abgeschlossen.",
    date:"Ausgestellt am", number:"Nachweisnummer", source:"Lokaler Teilnahme­nachweis · Gratis Lernen",
    download:"Nachweis herunterladen", print:"Nachweis drucken", printHelp:"Öffne die heruntergeladene Datei zum Drucken."
  },
  en: {
    certificate:"Certificate of completion", recipient:"Issued to", learner:"Learner", earned:"has completed this lesson.",
    date:"Date issued", number:"Certificate number", source:"Local record of participation · Gratis Lernen",
    download:"Download certificate", print:"Print certificate", printHelp:"Open the downloaded certificate to print it."
  },
  ar: {
    certificate:"شهادة إتمام الدرس", recipient:"تُمنح إلى", learner:"المتعلّم", earned:"لإتمام هذا الدرس.",
    date:"تاريخ الإصدار", number:"رقم الشهادة", source:"سجلّ مشاركة محلي · Gratis Lernen",
    download:"تنزيل الشهادة", print:"طباعة الشهادة", printHelp:"افتح ملف الشهادة الذي نزّلته لطباعته."
  },
  ru: {
    certificate:"Свидетельство о прохождении урока", recipient:"Кому выдано", learner:"Участник", earned:"Урок успешно пройден.",
    date:"Дата выдачи", number:"Номер свидетельства", source:"Локальная запись об участии · Gratis Lernen",
    download:"Скачать свидетельство", print:"Распечатать свидетельство", printHelp:"Откройте скачанный файл для печати."
  }
};

const practiceCopy = {
  de:{
    receipt:"Kompetenznachweis", result:"hat die Aufgabe und ihren Transfer gelöst.",
    "inventar-v1":"Bestände und Kapazitätsgrenzen beim Umverteilen prüfen",
    reading:"Teilnahme an der Lesefassung", source:"Lokal ausgestellter Übungsnachweis · Gratis Lernen",
    "parabola-v1":"Parabeln strecken und spiegeln", "onion-v1":"Zwiebelzellen mit einem Maßstab vermessen",
    "passage-v1":"Fehlende Maße für eine Durchfahrt bestimmen", "rust-start-v1":"Cargo, Variablen und Zahlengrenzen in Rust"},
  en:{
    receipt:"Skill certificate", result:"completed the exercise and applied it to a new case.",
    "inventar-v1":"Check stock and capacity limits when moving items",
    reading:"Reading participation", source:"Locally issued practice record · Gratis Lernen",
    "parabola-v1":"Stretch and reflect parabolas", "onion-v1":"Measure onion cells using a scale",
    "passage-v1":"Identify missing measurements for a passage", "rust-start-v1":"Cargo, variables and integer limits in Rust"},
  ar:{
    receipt:"شهادة مهارة", result:"أتمّ التمرين وطبّقه على حالة جديدة.",
    "inventar-v1":"فحص المخزون وحدود السعة عند نقل العناصر",
    reading:"المشاركة في درس القراءة", source:"سجلّ تدريب صادر محليًا · Gratis Lernen",
    "parabola-v1":"تمديد القطع المكافئ وعكسه", "onion-v1":"قياس خلايا البصل بمقياس رسم",
    "passage-v1":"تحديد القياسات الناقصة لعبور الممر", "rust-start-v1":"أوامر Cargo والمتغيّرات وحدود الأعداد الصحيحة في Rust"},
  ru:{
    receipt:"Свидетельство об освоении навыка", result:"выполнил(а) задание и применил(а) навык в новой ситуации.",
    "inventar-v1":"Проверять остатки и пределы вместимости при переносе",
    reading:"Участие в уроке для чтения", source:"Локальная запись о практике · Gratis Lernen",
    "parabola-v1":"Растягивать и отражать параболы", "onion-v1":"Измерять клетки лука по масштабу",
    "passage-v1":"Определять недостающие размеры для проезда", "rust-start-v1":"Cargo, переменные и границы целых чисел в Rust"}
};

const escapeText = text => String(text).replace(/[&<>"']/g, ch =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
function displayedDate(language, iso) {
  return new Intl.DateTimeFormat(language, {dateStyle:"long", timeZone:"UTC"}).format(new Date(iso));
}
export function certificateHTML(language, entry, receipt) {
  const lang = Object.hasOwn(copy, language) ? language : "de";
  const w = copy[lang], p = practiceCopy[lang], name = escapeText(receipt.alias || w.learner);
  const skill = receipt.id.startsWith("GLS1-") && Object.hasOwn(p, entry.skillId);
  const title = skill ? p.receipt : (entry.skillId ? p.reading : w.certificate);
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title} · ${escapeText(entry.title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:clamp(12px,4vw,70px);background:#f2eee4;color:#242136;font:1rem/1.5 system-ui,sans-serif}
main{max-width:62rem;background:#fffdf7;margin:auto;padding:clamp(24px,6vw,86px);border:1px solid #9c8b73;border-block-start:9px solid #513879;overflow-wrap:anywhere}
header{color:#513879;font-weight:650}h1,h2,.name{font-family:Georgia,serif;line-height:1.15}h1{font-size:clamp(2rem,5vw,4.2rem);margin-block:2rem .7rem}
.name{font-size:clamp(1.7rem,4vw,3rem);margin:.3rem 0}h2{font-size:clamp(1.5rem,3vw,2.4rem);margin:.5rem 0 2rem}dt{font-weight:bold}dd{margin:0 0 .8rem}footer{margin-top:2rem;color:#51495f}
@page{size:auto;margin:15mm}@media print{body{padding:0;background:white}main{max-width:none;break-inside:avoid;padding:12mm}}
</style></head><body><main><header>Gratis Lernen · HALVETH</header>
<h1>${title}</h1><p>${w.recipient}</p><p class="name"><bdi>${name}</bdi></p>
<p>${skill ? p.result : w.earned}</p><h2><bdi>${escapeText(skill ? p[entry.skillId] : entry.title)}</bdi></h2>
${skill ? `<p>${escapeText(entry.title)} · <bdi dir="ltr">${escapeText(entry.skillId)}</bdi></p>` : ""}
<dl><dt>${w.date}</dt><dd>${displayedDate(lang, receipt.issuedAt)}</dd>
<dt>${w.number}</dt><dd><bdi dir="ltr">${escapeText(receipt.id)}</bdi></dd></dl>
<footer>${skill ? p.source : w.source}</footer></main></body></html>`;
}

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function button(css, label, action) {
  const b = node("button", css, label);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
function downloadCertificate(html, id) {
  const link = node("a");
  const url = URL.createObjectURL(new Blob([html], {type:"text/html;charset=utf-8"}));
  link.href = url;
  link.download = "Lernnachweis-" + id + ".html";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function certificateCard(lang, entry, receipt, onPrintHelp) {
  const w = copy[lang], p = practiceCopy[lang];
  const card = node("article", "heft-certificate");
  const id = node("bdi", "heft-number", receipt.id);
  id.dir = "ltr";
  const skill = receipt.id.startsWith("GLS1-");
  const heading = skill ? p.receipt : (entry.skillId ? p.reading : w.certificate);
  const info = node("p");
  info.append(w.number + " ", id);
  const html = () => certificateHTML(lang, entry, receipt);
  const actions = node("div", "cta-row");
  actions.append(button("button simple heft-download", w.download, () => downloadCertificate(html(), receipt.id)),
    button("button simple heft-print", w.print, () => {
      const page = window.open("", "_blank");
      if (!page) { onPrintHelp(w.printHelp); return; }
      page.opener = null;
      page.document.open();
      page.document.write(html());
      page.document.close();
      page.focus();
      page.print();
    }));
  card.append(node("h3", "", heading), node("p", "", skill ? p[entry.skillId] : entry.title),
    node("p", "heft-recipient", receipt.alias || w.learner),
    node("p", "", w.date + " " + displayedDate(lang, receipt.issuedAt)), info, actions);
  return card;
}
