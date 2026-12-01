const copy = {
  de: {
    title:"Mein Aufgabenheft", lesson:"Lektion auswählen", open:"Lektion öffnen", checked:"Für mich abgehakt",
    note:"Meine Notiz", saved:"Auf diesem Gerät gespeichert.", temporary:"Für diese Sitzung gespeichert.",
    invalid:"Die Eingabe konnte nicht gespeichert werden.", progress:"Erledigte Lernschritte", previous:"Meine Einträge",
    certificate:"Lernnachweis", recipient:"Ausgestellt für", learner:"Lernprofil", earned:"hat diese Lektion abgeschlossen.",
    date:"Ausgestellt am", number:"Nachweisnummer", source:"Lokaler Teilnahme­nachweis · Gratis Lernen",
    download:"Nachweis herunterladen", print:"Nachweis drucken", printHelp:"Öffne die heruntergeladene Datei zum Drucken."
  },
  en: {
    title:"My learning notebook", lesson:"Choose a lesson", open:"Open lesson", checked:"Checked off for myself",
    note:"My note", saved:"Saved on this device.", temporary:"Saved for this session.",
    invalid:"Could not save this entry.", progress:"Learning steps completed", previous:"My entries",
    certificate:"Certificate of completion", recipient:"Issued to", learner:"Learner", earned:"has completed this lesson.",
    date:"Date issued", number:"Certificate number", source:"Local record of participation · Gratis Lernen",
    download:"Download certificate", print:"Print certificate", printHelp:"Open the downloaded certificate to print it."
  },
  ar: {
    title:"دفتري الدراسي", lesson:"اختر درسًا", open:"فتح الدرس", checked:"وضعت علامة في قائمتي الشخصية",
    note:"ملاحظتي", saved:"حُفظ على هذا الجهاز.", temporary:"حُفظ لهذه الجلسة.",
    invalid:"تعذّر حفظ هذا الإدخال.", progress:"خطوات التعلّم المكتملة", previous:"تدويناتي",
    certificate:"شهادة إتمام الدرس", recipient:"تُمنح إلى", learner:"المتعلّم", earned:"لإتمام هذا الدرس.",
    date:"تاريخ الإصدار", number:"رقم الشهادة", source:"سجلّ مشاركة محلي · Gratis Lernen",
    download:"تنزيل الشهادة", print:"طباعة الشهادة", printHelp:"افتح ملف الشهادة الذي نزّلته لطباعته."
  },
  ru: {
    title:"Моя учебная тетрадь", lesson:"Выбрать урок", open:"Открыть урок", checked:"Отмечено в моём списке",
    note:"Моя заметка", saved:"Сохранено на этом устройстве.", temporary:"Сохранено на время сеанса.",
    invalid:"Не удалось сохранить запись.", progress:"Пройдено учебных шагов", previous:"Мои записи",
    certificate:"Свидетельство о прохождении урока", recipient:"Кому выдано", learner:"Участник", earned:"Урок успешно пройден.",
    date:"Дата выдачи", number:"Номер свидетельства", source:"Локальная запись об участии · Gratis Lernen",
    download:"Скачать свидетельство", print:"Распечатать свидетельство", printHelp:"Откройте скачанный файл для печати."
  }
};

const practiceCopy = {
  de:{skills:"Meine Kompetenzen", attempt:"Begonnene Aufgaben", pending:"Noch offen", earned:"Erworben",
    receipt:"Kompetenznachweis", result:"hat die Aufgabe und ihren Transfer gelöst.",
    reading:"Teilnahme an der Lesefassung", practice:"Praktische Aufgabe", source:"Lokal ausgestellter Übungsnachweis · Gratis Lernen",
    "parabola-v1":"Parabeln strecken und spiegeln", "onion-v1":"Zwiebelzellen mit einem Maßstab vermessen",
    "passage-v1":"Fehlende Maße für eine Durchfahrt bestimmen"},
  en:{skills:"My skills", attempt:"Tasks started", pending:"Still open", earned:"Earned",
    receipt:"Skill certificate", result:"completed the exercise and applied it to a new case.",
    reading:"Reading participation", practice:"Practical task", source:"Locally issued practice record · Gratis Lernen",
    "parabola-v1":"Stretch and reflect parabolas", "onion-v1":"Measure onion cells using a scale",
    "passage-v1":"Identify missing measurements for a passage"},
  ar:{skills:"مهاراتي", attempt:"المهام التي بدأتُها", pending:"قيد الإنجاز", earned:"مكتسبة",
    receipt:"شهادة مهارة", result:"أتمّ التمرين وطبّقه على حالة جديدة.",
    reading:"المشاركة في درس القراءة", practice:"مهمة تطبيقية", source:"سجلّ تدريب صادر محليًا · Gratis Lernen",
    "parabola-v1":"تمديد القطع المكافئ وعكسه", "onion-v1":"قياس خلايا البصل بمقياس رسم",
    "passage-v1":"تحديد القياسات الناقصة لعبور الممر"},
  ru:{skills:"Мои навыки", attempt:"Начато заданий", pending:"В процессе", earned:"Освоено",
    receipt:"Свидетельство об освоении навыка", result:"выполнил(а) задание и применил(а) навык в новой ситуации.",
    reading:"Участие в уроке для чтения", practice:"Практическое задание", source:"Локальная запись о практике · Gratis Lernen",
    "parabola-v1":"Растягивать и отражать параболы", "onion-v1":"Измерять клетки лука по масштабу",
    "passage-v1":"Определять недостающие размеры для проезда"}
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
function field(title, control) {
  const label = node("label", "heft-field");
  label.append(node("span", "", title), control);
  return label;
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
function notebookView(host, profile, language, entries, full) {
  const lang = Object.hasOwn(copy, language) ? language : "de", w = copy[lang];
  const p = practiceCopy[lang];
  if (!entries.length) return () => {};
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const section = node("section", full ? "heft" : "lesson-heft");
  const heading = node("h2", "", w.title);
  const picker = node("select", "heft-picker");
  const open = node("a", "section-link", w.open);
  const shortcuts = node("details", "heft-entries");
  const shortcutList = node("ul");
  shortcuts.append(node("summary", "", w.previous), shortcutList);
  if (full) {
    for (const entry of entries) {
      const option = node("option", "", entry.title);
      option.value = entry.id;
      picker.append(option);
    }
    section.append(heading, field(w.lesson, picker), open, shortcuts);
  } else section.append(heading);
  const check = node("input", "heft-check");
  check.type = "checkbox";
  const checkLabel = node("label", "heft-check-label");
  checkLabel.append(check, document.createTextNode(w.checked));
  const note = node("textarea", "heft-note");
  note.maxLength = 2000;
  note.rows = 3;
  note.dir = "auto";
  const progress = node("p", "heft-progress");
  const practice = node("p", "heft-practice");
  const observations = node("ul", "heft-observations");
  const skills = node("section", "heft-skills"), skillSummary = node("p"), skillList = node("ul");
  if (full) {
    skills.append(node("h3", "", p.skills), skillSummary, skillList);
    section.append(skills);
  }
  const status = node("p", "heft-status");
  status.setAttribute("role", "status");
  const cardHost = node("div", "heft-awards");
  section.append(progress, practice, observations, checkLabel, field(w.note, note), status, cardHost);
  host.append(section);

  let selected = entries[0].id, currentOwner, awardKey, listKey, skillListKey;
  function choose(id) {
    if (!byId.has(id)) return;
    selected = id;
    try { sessionStorage.setItem(currentOwner, id); } catch {}
    status.textContent = "";
    update(profile.snapshot());
  }
  function save(fn) {
    try {
      const state = fn();
      status.textContent = state.persistent ? w.saved : w.temporary;
    } catch { status.textContent = w.invalid; }
  }
  check.addEventListener("change", () => save(() => profile.setChecked(selected, check.checked)));
  note.addEventListener("input", () => save(() => profile.setNote(selected, note.value)));
  picker.addEventListener("change", () => choose(picker.value));

  function award(entry, receipt) {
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
        if (!page) { status.textContent = w.printHelp; return; }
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
  function update(state) {
    const owner = "gratis-lernen:heft-picker:" + state.kind + ":" + state.identity.id;
    if (owner !== currentOwner) {
      currentOwner = owner;
      awardKey = listKey = skillListKey = undefined;
      status.textContent = "";
      if (full) {
        let last;
        try { last = sessionStorage.getItem(owner); } catch {}
        selected = [last, ...state.attempts.map(profile.entryForAttempt), ...Object.keys(state.credentials),
          ...Object.keys(state.checklist), entries[0].id].find(id => byId.has(id));
      }
    }
    const entry = byId.get(selected), record = state.checklist[selected];
    const format = new Intl.NumberFormat(lang);
    const attemptEntries = state.attempts.map(profile.entryForAttempt);
    if (full) {
      const currentSkills = state.skills.join("|");
      if (currentSkills !== skillListKey) {
        skillListKey = currentSkills;
        skillSummary.textContent = format.format(state.xp) + " XP";
        skillList.replaceChildren(...state.skills.map(id => node("li", "", p[id])));
        skillList.hidden = !state.skills.length;
      }
      picker.value = selected;
      if (entry.href?.startsWith("#")) open.setAttribute("href", entry.href);
      else open.removeAttribute("href");
      const ids = [...new Set([...Object.keys(state.checklist).filter(id => {
        const item = state.checklist[id];
        return item.checked || item.note || item.checks.length;
      }), ...attemptEntries, ...entries.filter(e => state.skills.includes(e.skillId)).map(e => e.id),
        ...Object.keys(state.credentials)])].filter(id => byId.has(id));
      const key = ids.join("|");
      if (key !== listKey) {
        listKey = key;
        shortcuts.hidden = !ids.length;
        shortcutList.replaceChildren(...ids.map(id => {
          const item = node("li");
          item.append(button("text-link", byId.get(id).title, () => { choose(id); picker.focus(); }));
          return item;
        }));
      }
    }
    check.checked = record?.checked ?? false;
    if (note.value !== (record?.note ?? "")) note.value = record?.note ?? "";
    const counts = profile.lessonProgress(selected);
    progress.hidden = !counts.total;
    progress.textContent = w.progress + " · " + format.format(counts.done) + " / " + format.format(counts.total);
    const attempted = attemptEntries.filter(id => id === selected).length;
    const earned = state.skillReceipts[entry.skillId];
    practice.hidden = !attempted && !entry.skillId;
    practice.textContent = [attempted ? p.attempt + " · " + format.format(attempted) : "",
      entry.skillId ? p[entry.skillId] + " · " + (earned ? p.earned + " (+10 XP)" : p.pending) : ""].filter(Boolean).join(" / ");
    const observationsText = profile.describeScience(selected, lang);
    observations.hidden = !observationsText.length;
    observations.replaceChildren(...observationsText.map(line => node("li", "", line)));
    const receipt = state.credentials[selected], key = [selected, receipt?.id, receipt?.issuedAt, earned?.id, earned?.issuedAt].join("|");
    if (key !== awardKey) {
      awardKey = key;
      cardHost.replaceChildren(...[earned, receipt].filter(Boolean).map(r => award(entry, r)));
    }
  }
  update(profile.snapshot());
  const off = profile.subscribe(update);
  return () => { off(); section.remove(); };
}
export function mountHeft(host, profile, language, entries) {
  return notebookView(host, profile, language, entries, true);
}
export function mountLessonHeft(host, profile, language, entry) {
  return notebookView(host, profile, language, [entry], false);
}
