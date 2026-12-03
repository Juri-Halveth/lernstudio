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
    journal:"Stationstagebuch", system:"Vom Lernsystem geprüft", pending:"Kein geprüfter Abschluss hinterlegt",
    personal:"Für mich abgehakt", note:"Meine Notiz", open:"Zum Lernen", back:"Zur Flugansicht",
    saved:"Auf diesem Gerät gespeichert.", temporary:"Für diese Sitzung gespeichert.", invalid:"Die Eingabe konnte nicht gespeichert werden."
  },
  en:{
    journal:"Station journal", system:"Verified by the learning system", pending:"No verified completion yet",
    personal:"Checked off for myself", note:"My note", open:"Open activity", back:"Return to flight",
    saved:"Saved on this device.", temporary:"Saved for this session.", invalid:"This entry could not be saved."
  },
  ar:{
    journal:"دفتر المحطة", system:"تحقّق نظام التعلّم من الإتمام", pending:"لم يُسجَّل إتمام معتمد بعد",
    personal:"أنهيتها حسب تقديري", note:"ملاحظتي", open:"فتح النشاط", back:"العودة إلى الطيران",
    saved:"حُفظ على هذا الجهاز.", temporary:"حُفظ لهذه الجلسة.", invalid:"تعذّر حفظ الإدخال."
  },
  ru:{
    journal:"Дневник станции", system:"Учебная система проверила результат", pending:"Проверенного результата пока нет",
    personal:"Отмечено для себя", note:"Моя заметка", open:"Открыть занятие", back:"Вернуться к полёту",
    saved:"Сохранено на этом устройстве.", temporary:"Сохранено на время сеанса.", invalid:"Не удалось сохранить запись."
  }
};

export function mountUniverseStation(host, {lang, station, profile, onBack, onChange, el}) {
  const w = copy[lang], id = station.id;
  const root = el("section", {class:"universe-station", lang, dir:lang === "ar" ? "rtl" : "ltr",
    "aria-labelledby":"universe-station-title", "data-station-id":id});
  const heading = el("h1", {id:"universe-station-title", tabindex:"-1"}, station.title);
  const title = el("header", {class:"station-journal-heading"}, el("p", {}, w.journal), heading);
  if (station.detail) title.append(el("p", {class:"station-journal-detail"}, station.detail));

  const symbol = el("span", {class:"station-mark-symbol", "aria-hidden":"true"});
  const systemText = el("span", {});
  const system = el("p", {class:"station-system-mark", "data-station-mark":"system"}, symbol, systemText);
  const personal = el("input", {type:"checkbox", "data-station-mark":"personal"});
  const personalLabel = el("label", {class:"station-personal-mark"}, personal, el("span", {}, w.personal));
  const note = el("textarea", {dir:"auto", rows:"4", maxlength:"2000", class:"station-journal-note"});
  const noteLabel = el("label", {class:"station-note-label"}, el("span", {}, w.note), note);
  const status = el("p", {role:"status", class:"station-journal-status"});
  const observations = el("ul", {class:"station-journal-observations"});
  const receipts = el("div", {class:"station-journal-receipts"});
  const learn = el("a", {class:"station-journal-learn", href:station.href}, w.open);
  const back = el("button", {type:"button", class:"station-journal-back", click:onBack}, w.back);
  root.append(title, el("div", {class:"station-journal-nav"}, learn, back),
    el("div", {class:"station-journal-marks"}, system, personalLabel), noteLabel, status, observations, receipts);
  host.append(root);

  let receiptKey, disposed = false;
  function refresh(state) {
    const marks = stationMarks(profile, station, state);
    system.dataset.active = String(marks.system);
    symbol.textContent = marks.system ? "✓" : "○";
    systemText.textContent = marks.system ? w.system : w.pending;
    personal.checked = marks.personal;
    const savedNote = state.checklist[id]?.note ?? "";
    if (note.value !== savedNote) note.value = savedNote;

    const observationLines = profile.describeScience(id, lang);
    observations.hidden = observationLines.length === 0;
    observations.replaceChildren(...observationLines.map(line => el("li", {}, line)));

    const skillId = workbenchRecords.skillForEntry(id);
    const cards = [state.skillReceipts[skillId], state.credentials[id]].filter(Boolean);
    const key = cards.map(card => card.id).join("|");
    if (key !== receiptKey) {
      receiptKey = key;
      receipts.replaceChildren(...cards.map(card => certificateCard(lang, {title:station.title, skillId}, card,
        message => { status.textContent = message; })));
    }
  }
  function save(fn, onError) {
    let state;
    try { state = fn(); } catch {
      onError?.();
      status.textContent = w.invalid;
      return;
    }
    status.textContent = state.persistent ? w.saved : w.temporary;
    onChange?.();
  }
  personal.addEventListener("change", () => save(() => profile.setChecked(id, personal.checked),
    () => { personal.checked = stationMarks(profile, station).personal; }));
  note.addEventListener("input", () => save(() => profile.setNote(id, note.value)));
  refresh(profile.snapshot());
  function checkReading(state) {
    if (readingEntries.has(id) && state.credentials[id] && !readingChecks.get(id)?.complete) {
      prepareStationMarks(profile, state).then(()=>{if (!disposed) refresh(profile.snapshot());}).catch(()=>{});
    }
  }
  const unsubscribe = profile.subscribe(state=>{refresh(state);checkReading(state);});
  checkReading(profile.snapshot());
  heading.focus({preventScroll:true});
  return () => { disposed = true; unsubscribe(); root.remove(); };
}
