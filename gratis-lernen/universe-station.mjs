import { library } from "./catalog/index.mjs";
import { COURSE_STAGES } from "./catalog/course.mjs";
import { getQuestCampaign, QUEST_TRACK_IDS } from "./catalog/quests.mjs";
import { arabicEditions } from "./arabic-archive.mjs";
import { readingEdition } from "./reader.mjs";
import { passedGoal, passedParabolaTransfer } from "./plot-desk.mjs";
import { workbenchRecords } from "./workbench-records.mjs";
import { certificateCard } from "./heft.mjs";

const readingEntries = new Map(library.map(entry => ["read/" + entry.id, entry]));
const courseSizes = new Map(QUEST_TRACK_IDS.map(track => [
  track, getQuestCampaign(track).stages.reduce((count, stage) => count + stage.steps.length, 0)
]));
courseSizes.set("beobachtung", COURSE_STAGES.reduce((count, stage) => count + stage.lessons.length, 0));

const readingChecks = new Map();
const loading = new Map();

async function loadChecks(entry, edition) {
  const {blocks, editionId} = await readingEdition(entry, {lang:edition === "arabic" ? "ar" : "de", original:edition === "portal"});
  return blocks.flatMap((block, index) => {
    if (block.question) {
      const suffix = editionId === "standard" ? "" : "-" + editionId;
      return [{key:"quiz/" + entry.id + "-" + index + suffix + "-v1", passes:attempt => attempt?.answer === block.correct}];
    }
    if (block.pythonPractice) return [{key:"python/py-0-1-v1", passes:attempt => attempt?.passed === true}];
    if (block.plot?.challenge || block.plot?.transfer) return [{
      key:"plot/" + entry.id + "-" + block.plot.id + "-v1",
      passes:attempt => block.plot.transfer === "parabola-stretch-sign" ?
        passedParabolaTransfer(attempt?.proof) : passedGoal(block.plot, attempt?.proof)
    }];
    return [];
  });
}

// Answer keys come from the same edition as the reader. A read-only chapter and
// a missing pack both leave the system mark open. Only public task data is cached.
async function prepareReading(id, entry) {
  if (readingChecks.get(id)?.complete) return;
  if (!loading.has(id)) {
    const editions = ["standard"];
    if (arabicEditions[entry.id]) editions.push("arabic");
    if (entry.variant) editions.push("portal");
    const result = Promise.allSettled(editions.map(edition => loadChecks(entry, edition))).then(results => {
      const available = results.filter(row => row.status === "fulfilled");
      // A connection failure can leave just the Arabic edition available. Keep
      // genuine evidence from that edition and retry the others on the next visit.
      if (available.length) readingChecks.set(id, {
        editions:available.map(row => row.value), complete:available.length === editions.length
      });
    }).finally(() => loading.delete(id));
    loading.set(id, result);
  }
  await loading.get(id);
}

export async function prepareStationMarks(profile, state = profile.snapshot()) {
  const attempted = new Set(state.attempts.map(profile.entryForAttempt));
  await Promise.all(Object.keys(state.credentials).map(id => {
    const entry = readingEntries.get(id);
    if (!entry || !attempted.has(id) || workbenchRecords.skillForEntry(id) || readingChecks.get(id)?.complete) return;
    return prepareReading(id, entry);
  }));
}

function checkedReading(profile, id) {
  const editions = readingChecks.get(id)?.editions ?? [];
  return editions.some(tasks => tasks.length > 0 && tasks.every(task => task.passes(profile.getAttempt(task.key))));
}

function systemMark(profile, state, id) {
  const skill = workbenchRecords.skillForEntry(id);
  if (skill) return Boolean(state.skillReceipts[skill]);
  if (id.startsWith("course/")) {
    const track = id.slice(7);
    if (!courseSizes.has(track)) return false;
    const record = track === "beobachtung" ? profile.coursePractice() : profile.questProgress(track);
    return record.answers.length === courseSizes.get(track);
  }
  if (!(id.startsWith("game/") || id.startsWith("read/"))) return false;
  if (!state.credentials[id] || profile.remainingRequirements(id).length) return false;
  return id.startsWith("game/") || checkedReading(profile, id);
}

export function stationMarks(profile, station, state = profile.snapshot()) {
  const id = station.id;
  const row = state.checklist[id];
  return {system:systemMark(profile, state, id), personal:row?.checked === true, note:Boolean(row?.note.trim())};
}

const copy = {
  de:{
    system:"Vom Lernsystem geprüft", personal:"Persönlichen Haken setzen", unmark:"Persönlichen Haken entfernen",
    note:"Meine Notiz", openNote:"Notiz öffnen", closeNote:"Notiz schließen", learn:"Lektion starten",
    back:"Stationsaktionen schließen", records:"Nachweise und Beobachtungen", closeRecords:"Nachweise schließen",
    saved:"Lokal gespeichert.", temporary:"Für diese Sitzung gespeichert.", invalid:"Die Eingabe konnte nicht gespeichert werden.",
    notes:"Meine Notizen", station:"Station", text:"Notiz", empty:"Du hast noch keine Notizen gespeichert.",
    unknown:"Station außerhalb des aktuellen Katalogs", unassigned:"Ohne Stationszuordnung",
    archive:"Frühere Lernnotiz", question:"Frage", source:"Quelle und Datum",
    USER_NOTE:"Eigene Notiz", LOCAL_EXERCISE:"Lokale Übung", PUBLIC_SOURCE:"Öffentliche Quelle"
  },
  en:{
    system:"Verified by the learning system", personal:"Add personal check", unmark:"Remove personal check",
    note:"My note", openNote:"Open note", closeNote:"Close note", learn:"Start lesson",
    back:"Close station actions", records:"Certificates and observations", closeRecords:"Close records",
    saved:"Saved locally.", temporary:"Saved for this session.", invalid:"This entry could not be saved.",
    notes:"My notes", station:"Station", text:"Note", empty:"You haven’t saved any notes yet.",
    unknown:"Station outside the current catalogue", unassigned:"No station assigned",
    archive:"Earlier learning note", question:"Question", source:"Source and date",
    USER_NOTE:"Personal note", LOCAL_EXERCISE:"Local exercise", PUBLIC_SOURCE:"Public source"
  },
  ar:{
    system:"تحقّق نظام التعلّم من الإتمام", personal:"وضع علامتي الشخصية", unmark:"إزالة علامتي الشخصية",
    note:"ملاحظتي", openNote:"فتح الملاحظة", closeNote:"إغلاق الملاحظة", learn:"بدء الدرس",
    back:"إغلاق أدوات المحطة", records:"الشهادات والملاحظات العلمية", closeRecords:"إغلاق السجلات",
    saved:"حُفظ محليًا.", temporary:"حُفظ لهذه الجلسة.", invalid:"تعذّر حفظ الإدخال.",
    notes:"ملاحظاتي", station:"المحطة", text:"الملاحظة", empty:"لم تحفظ أي ملاحظات بعد.",
    unknown:"محطة خارج الفهرس الحالي", unassigned:"بلا محطة معيّنة",
    archive:"ملاحظة تعليمية سابقة", question:"السؤال", source:"المصدر والتاريخ",
    USER_NOTE:"ملاحظة شخصية", LOCAL_EXERCISE:"تمرين محلي", PUBLIC_SOURCE:"مصدر عام"
  },
  ru:{
    system:"Результат проверен системой", personal:"Поставить личную отметку", unmark:"Снять личную отметку",
    note:"Моя заметка", openNote:"Открыть заметку", closeNote:"Закрыть заметку", learn:"Начать урок",
    back:"Закрыть инструменты станции", records:"Свидетельства и наблюдения", closeRecords:"Закрыть записи",
    saved:"Сохранено на этом устройстве.", temporary:"Сохранено на время сеанса.", invalid:"Не удалось сохранить запись.",
    notes:"Мои заметки", station:"Станция", text:"Заметка", empty:"Сохранённых заметок пока нет.",
    unknown:"Станция вне текущего каталога", unassigned:"Станция не указана",
    archive:"Прежняя учебная заметка", question:"Вопрос", source:"Источник и дата",
    USER_NOTE:"Личная заметка", LOCAL_EXERCISE:"Локальное упражнение", PUBLIC_SOURCE:"Открытый источник"
  }
};

function setLabel(control, text) {
  control.title = text;
  control.setAttribute("aria-label", text);
}

export function mountUniverseStation(host, {lang, station, profile, onBack, onChange, el, focus = false}) {
  const w = copy[lang], id = station.id;
  const root = el("section", {class:"universe-station", lang, dir:lang === "ar" ? "rtl" : "ltr",
    "aria-label":station.title, "data-station-id":id});
  const icon = (css, text, glyph) => el("button", {type:"button", class:"station-tool " + css,
    "aria-label":text, title:text}, el("span", {"aria-hidden":"true"}, glyph));
  const learn = el("a", {class:"station-journal-learn", href:station.href}, w.learn);
  const personal = el("input", {type:"checkbox", "data-station-mark":"personal", "aria-label":w.personal});
  const personalLabel = el("label", {class:"station-tool station-personal-mark"}, personal,
    el("span", {class:"station-check-box", "aria-hidden":"true"}));
  const system = el("span", {"data-station-mark":"system", class:"station-system-mark", title:w.system, role:"img", "aria-label":w.system}, "✓");
  const openNote = icon("station-note-open", w.openNote, "✎");
  const records = icon("station-records-open", w.records, "▤");
  const back = icon("station-journal-back", w.back, "×");
  const tools = el("div", {class:"station-tools"}, learn, system, personalLabel, openNote, records, back);
  const panel = el("div", {class:"station-tool-content"});
  const status = el("p", {class:"station-journal-status", role:"status"});
  root.append(tools, panel, status);
  host.append(root);
  let mode = "", editor, disposed = false;

  function setMode(next, moveFocus = true) {
    const old = mode;
    mode = next;
    editor = null;
    panel.replaceChildren();
    status.textContent = "";
    openNote.setAttribute("aria-expanded", String(next === "note"));
    setLabel(openNote, next === "note" ? w.closeNote : w.openNote);
    records.setAttribute("aria-expanded", String(next === "records"));
    setLabel(records, next === "records" ? w.closeRecords : w.records);
    if (next === "note") {
      editor = el("textarea", {dir:"auto", rows:"3", maxlength:"2000", class:"station-journal-note"});
      editor.value = profile.snapshot().checklist[id]?.note ?? "";
      editor.addEventListener("input", () => save(() => profile.setNote(id, editor.value)));
      const close = icon("station-note-close", w.closeNote, "×");
      close.addEventListener("click", () => setMode(""));
      panel.append(el("div", {class:"station-note-heading"}, el("span", {id:"station-note-name"}, w.note), close), editor);
      editor.setAttribute("aria-labelledby","station-note-name");
      if (moveFocus) editor.focus({preventScroll:true});
    } else if (next === "records") {
      showRecords(profile.snapshot());
      if (moveFocus) panel.querySelector("button")?.focus({preventScroll:true});
    } else if (old && moveFocus) {
      (old === "note" ? openNote : records).focus({preventScroll:true});
    }
  }

  function showRecords(state) {
    const skillId = workbenchRecords.skillForEntry(id);
    const receipts = [state.skillReceipts[skillId], state.credentials[id]].filter(Boolean);
    const lines = profile.describeScience(id, lang);
    const close = icon("station-records-close", w.closeRecords, "×");
    close.addEventListener("click", () => setMode(""));
    panel.replaceChildren(el("div", {class:"station-note-heading"}, el("span", {}, w.records), close));
    if (lines.length) panel.append(el("ul", {}, ...lines.map(line => el("li", {}, line))));
    panel.append(...receipts.map(receipt => certificateCard(lang, {title:station.title, skillId}, receipt,
      message => { status.textContent = message; })));
  }

  function refresh(state) {
    const marks = stationMarks(profile, station, state);
    system.hidden = !marks.system;
    system.dataset.active = String(marks.system);
    personal.checked = marks.personal;
    const label = marks.personal ? w.unmark : w.personal;
    setLabel(personal, label);
    personalLabel.title = label;
    openNote.dataset.hasNote = String(marks.note);
    const savedNote = state.checklist[id]?.note ?? "";
    if (editor && editor.value !== savedNote) editor.value = savedNote;
    const hasRecord = state.credentials[id] || state.skillReceipts[workbenchRecords.skillForEntry(id)] ||
      profile.describeScience(id, lang).length;
    records.hidden = !hasRecord;
    if (mode === "records") {
      if (hasRecord) showRecords(state);
      else setMode("", false);
    }
  }
  function save(fn) {
    let state;
    try { state = fn(); } catch {
      personal.checked = stationMarks(profile, station).personal;
      status.textContent = w.invalid;
      return;
    }
    // A personal check gives visual and native checkbox feedback in place.
    status.textContent = state.persistent ? (mode === "note" ? w.saved : "") : w.temporary;
    onChange?.();
  }
  personal.addEventListener("change", () => save(() => profile.setChecked(id, personal.checked)));
  openNote.addEventListener("click", () => setMode(mode === "note" ? "" : "note"));
  records.addEventListener("click", () => setMode(mode === "records" ? "" : "records"));
  back.addEventListener("click", onBack);
  root.addEventListener("keydown", event => {
    // Keystrokes on star tools belong to their native controls, including Space
    // on the checkbox and arrow keys in a note. The flight controls resume outside.
    event.stopPropagation();
    if (event.key !== "Escape" || event.isComposing) return;
    event.preventDefault();
    if (mode) setMode("");
    else onBack();
  });
  setMode("", false);
  function checkReading(state) {
    if (readingEntries.has(id) && state.credentials[id] && !readingChecks.get(id)?.complete) {
      prepareStationMarks(profile, state).then(()=>{if (!disposed) refresh(profile.snapshot());}).catch(()=>{});
    }
  }
  const state = profile.snapshot();
  refresh(state);
  checkReading(state);
  const unsubscribe = profile.subscribe(current=>{refresh(current);checkReading(current);});
  if (focus) learn.focus({preventScroll:true});
  return () => { disposed = true; unsubscribe(); root.remove(); };
}

export function mountProfileNotes(host, {lang, groups, profile, el}) {
  const w = copy[lang];
  const stations = new Map(groups.flatMap(group => group.stations.map(station => [station.id,
    {title:station.title, group:group.title}])));
  const root = el("section", {class:"profile-notes", lang, dir:lang === "ar" ? "rtl" : "ltr",
    "aria-labelledby":"profile-notes-title"});
  const heading = el("h2", {id:"profile-notes-title"}, w.notes);
  const empty = el("p", {class:"profile-notes-empty"}, w.empty);
  const body = el("tbody", {});
  const table = el("table", {"aria-labelledby":"profile-notes-title"},
    el("thead", {}, el("tr", {}, el("th", {scope:"col"}, w.station), el("th", {scope:"col"}, w.text))), body);
  root.append(heading, empty, table);
  host.append(root);

  function row(id, content) {
    const station = stations.get(id);
    const destination = el("th", {scope:"row"});
    if (station) destination.append(el("a", {href:"#atlas/station/" + encodeURIComponent(id)}, station.title),
      el("small", {}, station.group));
    else {
      destination.append(id ? w.unknown : w.unassigned);
      if (id) destination.append(el("small", {}, el("bdi", {dir:"auto"}, id)));
    }
    return el("tr", {"data-station-id":id ?? ""}, destination, el("td", {}, content));
  }
  function archivedNote(packet) {
    const destination = packet.lessonId && "read/" + packet.lessonId;
    const content = el("div", {class:"profile-archived-note"}, el("small", {}, w.archive),
      el("strong", {dir:"auto"}, packet.title), el("p", {class:"profile-note-text",dir:"auto"}, packet.observation),
      el("p", {}, el("strong", {}, w.question + " "), el("bdi", {dir:"auto"}, packet.question)));
    const source = el("details", {}, el("summary", {}, w.source), el("span", {}, w[packet.source.kind]),
      el("time", {datetime:packet.recordedAt}, packet.recordedAt));
    if (packet.source.ref) source.append(el("p", {dir:"auto"}, packet.source.ref));
    content.append(source);
    return row(destination, content);
  }
  let checklist, owner, archiveCount;
  function refresh(state) {
    if (checklist === state.checklist && owner === state.identity.id && archiveCount === state.legacyCount) return;
    checklist = state.checklist;
    owner = state.identity.id;
    archiveCount = state.legacyCount;
    const rows = Object.entries(checklist).filter(([,record]) => record.note !== "")
      .map(([id,record]) => row(id, el("p", {class:"profile-note-text", dir:"auto"}, record.note)));
    for (const raw of profile.legacyArchive()) {
      const packet = JSON.parse(raw);
      if (packet.schema === "lernstudio.learning-packet.v1") rows.push(archivedNote(packet));
    }
    empty.hidden = rows.length > 0;
    table.hidden = rows.length === 0;
    body.replaceChildren(...rows);
  }
  refresh(profile.snapshot());
  const unsubscribe = profile.subscribe(refresh);
  return () => { unsubscribe(); root.remove(); };
}
