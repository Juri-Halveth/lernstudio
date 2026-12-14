import { checkedBackupBytes, checkedIdentity, decryptBackup, encryptBackup, makePortrait, newIdentity } from "./profile-data.mjs";
import { COURSE_ID, COURSE_VERSION, COURSE_STAGES, checkCourseAnswer } from "./catalog/course.mjs";
import { validateCoursePractice } from "./course-practice.mjs";
import { QUEST_TRACK_IDS, getQuestCampaign, getJourneyStages, checkQuestStep } from "./catalog/quests.mjs";

const arrivalIds = new Set([...QUEST_TRACK_IDS, "beobachtung"].flatMap(track =>
  getJourneyStages(track).map(stage => track + "/" + stage.id)));
const journalStations = new Set([...QUEST_TRACK_IDS, "beobachtung"].map(track => "course/" + track)
  .concat(["workshop/parents", "workshop/recipes", "workshop/wallet-lab"]));
const questSteps = new Map();
function stepsFor(track, lang) {
  const key = track + "/" + lang;
  if (!questSteps.has(key)) {
    const steps = getQuestCampaign(track, lang).stages.flatMap(stage => stage.steps);
    questSteps.set(key, steps);
  }
  return questSteps.get(key);
}
const questKey = (track, id) => "quest|v1/" + track + "/" + id;
function validQuestRecord(key, value) {
  const [, track, id, extra] = key.split("/");
  if (!key.startsWith("v1/") || extra !== undefined || !QUEST_TRACK_IDS.includes(track) ||
      !value || Object.keys(value).sort().join() !== "answer,lang" ||
      !["de","en","ar","ru"].includes(value.lang)) return false;
  const step = stepsFor(track,value.lang).find(item => item.id === id);
  if (!step) return false;
  try { return checkQuestStep(step, value.answer).ok === true; } catch { return false; }
}
const courseKey = COURSE_ID + "/" + COURSE_VERSION + "/";
const courseLessons = COURSE_STAGES.flatMap(stage => stage.lessons);
const base = "gratis-lernen:progress:v1:";
const schema = "gratis-lernen/progress/v1";
const guest = "guest";
const legacyBases = ["lernstudio_guest:lernstudio_open_v1", "lernstudio_open_v1"];
const validId = value => typeof value === "string" && value.length <= 320 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_.:/-]{0,159}$/u.test(value);
const readingMarker = /^read-view-v1-(?:standard|arabic|portal)-[a-f0-9]{40}-\d{1,3}$/u;
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
const utf8 = text => new TextEncoder().encode(text);
const error = code => Object.assign(new Error(code), { code });
const messages = {
  de: "Lokales Lernprofil auf diesem Gerät öffnen.",
  en: "Open the local learning profile on this device.",
  ar: "فتح ملف التعلم المحلي على هذا الجهاز.",
  ru: "Открыть локальный учебный профиль на этом устройстве."
};
function firstAddress(accounts) {
  const account = Array.isArray(accounts) && accounts[0];
  return typeof account === "string" && /^0x[0-9a-f]{40}$/i.test(account) ? account.toLowerCase() : null;
}
function chainId(value) {
  return typeof value === "string" && /^0x(?:0|[1-9a-f][0-9a-f]{0,63})$/i.test(value)
    ? BigInt(value).toString(10) : null;
}
function browserStorage() {
  try { return globalThis.localStorage; } catch { return undefined; }
}

function checkedArchive(records) {
  if(!Array.isArray(records) || records.length>64 || JSON.stringify(records).length>300000 ||
     records.some(x=>typeof x!=="string" || x.length>128000 || !recognizedLegacy(x))) throw error("INVALID_PROGRESS");
  return records;
}
function recognizedLegacy(raw) {
  let v; try { v = JSON.parse(raw); } catch { return false; }
  if(!v || typeof v!=="object" || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  const allowed = list=>keys.every(k=>list.includes(k));
  if(v.schema==="lernstudio.learning-packet.v1") {
    const fields=["schema","id","title","lessonId","observation","question","source","recordedAt","publication"];
    const bounded=(x,n)=>typeof x==="string" && x.trim()!=="" && [...x].length<=n;
    return keys.length===fields.length && allowed(fields) && typeof v.id==="string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,95}$/.test(v.id)
      && (v.lessonId===null || (typeof v.lessonId==="string" && /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,95}$/u.test(v.lessonId)))
      && bounded(v.title,120) && bounded(v.observation,2000) && bounded(v.question,500)
      && v.source && Object.keys(v.source).sort().join()==="kind,ref"
      && ["USER_NOTE","LOCAL_EXERCISE","PUBLIC_SOURCE"].includes(v.source.kind)
      && (v.source.ref===null || (bounded(v.source.ref,2048) && /^(?:https:\/\/|urn:)/i.test(v.source.ref)))
      && typeof v.recordedAt==="string" && Number.isFinite(Date.parse(v.recordedAt)) && v.publication==="LOCAL_DRAFT_ONLY";
  }
  if(v.format==="lernstudio.eltern.progress" && v.version===1)
    return allowed(["format","version","done","cursor","theme","large"]) && Array.isArray(v.done) && v.done.every(validId)
      && ["light","dark"].includes(v.theme) && typeof v.large==="boolean"
      && (v.cursor===null || (v.cursor && Object.keys(v.cursor).sort().join()==="id,step" && validId(v.cursor.id) && Number.isSafeInteger(v.cursor.step) && v.cursor.step>=0));
  if(v.version===1 && Array.isArray(v.solved))
    return allowed(["version","solved"]) && v.solved.every(validId);
  if(v.format==="lernstudio.code-drafts.v1") {
    const languages=["python","js"];
    return allowed(["format","drafts"]) && v.drafts && typeof v.drafts==="object" && !Array.isArray(v.drafts)
      && Object.keys(v.drafts).length>0 && Object.entries(v.drafts).every(([k,t])=>languages.includes(k) && typeof t==="string" && t.length<=50000);
  }
  if(v.format==="lernstudio.marketing.v1") {
    const shortFields=(record,fields,max)=>record && typeof record==="object" && !Array.isArray(record)
      && Object.entries(record).every(([k,t])=>fields.includes(k) && typeof t==="string" && t.length<=max);
    return allowed(["format","brief","serp","checks"]) && keys.length>1
      && (v.brief===undefined || shortFields(v.brief,["produkt","kunde","problem","angebot","url","typ"],12000))
      && (v.serp===undefined || shortFields(v.serp,["title","desc"],12000))
      && (v.checks===undefined || (v.checks && typeof v.checks==="object" && !Array.isArray(v.checks)
        && Object.entries(v.checks).every(([k,flags])=>validId(k) && Array.isArray(flags) && flags.length<=256 && flags.every(x=>typeof x==="boolean"))));
  }
  if(v.format==="lernstudio.appearance.v1") {
    const names=["name","avatar","accessory","theme","color"];
    return allowed(["format",...names]) && names.every(k=>typeof v[k]==="string" && [...v[k]].length<=40)
      && !/[\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]/u.test(names.map(k=>v[k]).join(""));
  }
  if(v.format==="gratis-lernen.archived-completions.v1")
    return allowed(["format","completed"]) && Array.isArray(v.completed) && v.completed.length<=20000 && v.completed.every(validId);
  if(v.format==="lernstudio.archived-marks")
    return allowed(["format","unmapped","perfect","lastLesson"]) && Array.isArray(v.unmapped) && v.unmapped.every(validId) && Array.isArray(v.perfect) && v.perfect.every(validId) && (v.lastLesson===null || validId(v.lastLesson));
  return false;
}

const transferSchema = "lernstudio.device-transfer.v1";
const notebookFormat = "gratis-lernen/notebook/v1";
const practiceNotebookFormat = "gratis-lernen/notebook/v2";
const notebookError = () => error("INVALID_PROGRESS");
const validNote = value => typeof value === "string" && value.length <= 2000 &&
  !/[\p{Cs}\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
const validAlias = value => typeof value === "string" && [...value].length <= 40 &&
  !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(value);

const validIssuedAt = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

function immutable(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) immutable(child);
    Object.freeze(value);
  }
  return value;
}

function validNotebookValue(key, value, workbench) {
  const [kind, id, item, extra] = key.split("|");
  if (!validId(id) || extra !== undefined) return false;
  if (kind === "item") return validId(item) && typeof value === "boolean";
  if (item !== undefined) return false;
  if (kind === "arrival") return value === true && arrivalIds.has(id);
  if (kind === "quest") return validQuestRecord(id, value);
  if (kind === "course") return id.startsWith(courseKey) && typeof value === "string" &&
    courseLessons.some(lesson => lesson.id === id.slice(courseKey.length)) && checkCourseAnswer(id.slice(courseKey.length), value);
  if (kind === "check") return typeof value === "boolean";
  if (kind === "note") return validNote(value);
  if (kind === "earned") return value === true;
  if (kind === "attempt") return Boolean(workbench?.validAttempt(id, value));
  if (kind === "skill") return Boolean(value && workbench &&
    Object.keys(value).sort().join() === "alias,evidence,id,issuedAt" &&
    typeof value.id === "string" && /^GLS1-[0-9A-F]{32}$/.test(value.id) &&
    validAlias(value.alias) && validIssuedAt(value.issuedAt) && workbench.validEvidence(id, value.evidence));
  return kind === "credential" && value && Object.keys(value).sort().join() === "alias,id,issuedAt" &&
    typeof value.id === "string" && /^GL-[0-9A-F]{32}$/.test(value.id) && validAlias(value.alias) &&
    validIssuedAt(value.issuedAt);
}

function checkedNotebook(data, requirements, completed, workbench) {
  if (![notebookFormat, practiceNotebookFormat].includes(data?.schema) || !Array.isArray(data.records) || data.records.length > 20000)
    throw notebookError();
  const records = new Map();
  for (const pair of data.records) {
    if (!Array.isArray(pair) || pair.length !== 2) throw notebookError();
    const [key, value] = pair;
    if (typeof key !== "string" || records.has(key) ||
        !validNotebookValue(key, value, data.schema === practiceNotebookFormat ? workbench : undefined)) throw notebookError();
    if (key.startsWith("earned|") && !completed.has(key.slice(7))) throw notebookError();
    records.set(key, value);
  }
  for (const key of records.keys()) {
    if (!key.startsWith("credential|")) continue;
    const required = requirements.get(key.slice(11));
    if (!required || required.some(id => !records.has("earned|" + id))) throw notebookError();
  }
  for (const track of QUEST_TRACK_IDS) {
    let gap = false;
    for (const step of stepsFor(track,"de")) {
      if (!records.has(questKey(track,step.id))) gap = true;
      else if (gap) throw notebookError();
    }
  }
  return records;
}
const profileFields = ["version","dv","generation","done","perfect","lastLesson","name","avatar","accessory","theme","color"];
function selectedFields(from, names) {
  return Object.fromEntries(names.filter(key=>Object.hasOwn(from,key)).map(key=>[key,from[key]]));
}

export function makeLegacyTransfer(state, {drafts,expedition,marketing}={}) {
  if (!state || typeof state!=="object" || !state.done || typeof state.done!=="object" || Array.isArray(state.done)) throw error("INVALID_PROGRESS");
  const records=[];
  if(drafts && Object.keys(drafts).length) {
    const selected=selectedFields(drafts,["python","js"]);
    if(Object.keys(selected).length) records.push(JSON.stringify({format:"lernstudio.code-drafts.v1",drafts:selected}));
  }
  if(expedition) records.push(JSON.stringify(selectedFields(expedition,["version","solved"])));
  if(marketing && typeof marketing==="object") {
    const fields=selectedFields(marketing,["brief","serp","checks"]);
    if(fields.brief)fields.brief=selectedFields(fields.brief,["produkt","kunde","problem","angebot","url","typ"]);
    if(fields.serp)fields.serp=selectedFields(fields.serp,["title","desc"]);
    if(Object.keys(fields).length) records.push(JSON.stringify({format:"lernstudio.marketing.v1",...fields}));
  }
  const transfer={schema:transferSchema,profile:selectedFields(state,profileFields),records:checkedArchive(records)};
  const text=JSON.stringify(transfer,null,2);
  if(text.length>1024*1024)throw error("INVALID_PROGRESS");
  return text;
}

export function createProfile(options = {}) {
  const storage = options.storage ?? browserStorage();
  const sessionStorage = options.sessionStorage ?? (()=>{try{return globalThis.sessionStorage;}catch{return undefined;}})();
  const events = options.events ?? globalThis.window;
  const crypto = options.crypto ?? globalThis.crypto;
  const origin = options.origin ?? globalThis.location?.origin;
  const now = options.now ?? Date.now;
  const workbench = options.workbench;
  const locks = options.locks ?? globalThis.navigator?.locks;
  const listeners = new Set();
  // One key per completion makes independent writes from two tabs commute.
  const volatileMarks = new Map();
  const identities = new Map();
  const archives = new Map();
  const pendingMeta = new Set();
  const corruptMeta = new Set();
  const requirements = new Map();
  // Routes and notes keep their station IDs. A replaced course gets its own certificate key.
  const certificateRequirements = new Map();
  const certificateFor = new Map();
  const stationFor = new Map();
  const lessonsByMark = new Map();
  for (const {id, required, previousRequired, credentialId=id} of options.lessonRequirements ?? []) {
    if (!validId(id) || requirements.has(id) || !Array.isArray(required) ||
        !required.length || !required.every(validId)) throw notebookError();
    const unique = [...new Set(required)];
    if (!validId(credentialId) || certificateRequirements.has(id) || certificateRequirements.has(credentialId)) throw notebookError();
    if (credentialId !== id) {
      if (!Array.isArray(previousRequired) || !previousRequired.length || !previousRequired.every(validId)) throw notebookError();
      certificateRequirements.set(id, previousRequired);
      certificateFor.set(id, credentialId);
      stationFor.set(credentialId, id);
    }
    certificateRequirements.set(credentialId, unique);
    requirements.set(id, unique);
    for (const mark of unique) {
      if (!lessonsByMark.has(mark)) lessonsByMark.set(mark, []);
      lessonsByMark.get(mark).push(id);
    }
  }
  let notebook = new Map();
  let notebookScope = "";
  let checklist = Object.create(null), credentials = Object.create(null);
  let checklistSnapshot, credentialSnapshot, completedSnapshot;
  let skillReceipts = Object.create(null), attemptKeys = new Set();
  let skillSnapshot, skillIdsSnapshot, attemptSnapshot;
  const pendingNotebook = new Map();
  let active = guest;
  let portraitAction = 0;
  let metadataReadable = true;
  function metaKey() { return "gratis-lernen:local-profile:v1:" + active; }
  function loadMeta() {
    let storedText = null;
    try {
      if (!storage) throw error("UNAVAILABLE");
      if (pendingMeta.has(active)) {
        storeMeta();
        return;
      }
      const raw = storage.getItem(metaKey());
      storedText = raw;
      corruptMeta.delete(active);
      if (raw !== null) {
        const saved = JSON.parse(raw);
        const identity = checkedIdentity(saved.identity);
        const legacy = checkedArchive(saved.legacy);
        identities.set(active, identity);
        archives.set(active, legacy);
        metadataReadable = true;
      } else {
        identities.set(active, newIdentity(crypto));
        archives.set(active, []);
        storeMeta();
      }
    } catch {
      persistent = false;
      metadataReadable = false;
      if (storedText !== null) corruptMeta.add(active);
    }
    if (!identities.has(active)) identities.set(active, newIdentity(crypto));
    if (!archives.has(active)) archives.set(active, []);
  }
  function storeMeta() {
    if (corruptMeta.has(active)) { metadataReadable = false; return; }
    pendingMeta.add(active);
    try {
      storage.setItem(metaKey(), JSON.stringify({identity:identities.get(active),legacy:archives.get(active) ?? []}));
      pendingMeta.delete(active);
      metadataReadable = true;
    } catch { persistent = false; }
  }
  function setIdentity(changes) {
    if (disposed || !changes || typeof changes !== "object" || Object.keys(changes).some(key=>!["alias","color","avatar"].includes(key))) throw error("INVALID_IDENTITY");
    loadMeta();
    const next = checkedIdentity({...identities.get(active), ...changes});
    identities.set(active, next);
    storeMeta();
    return notify();
  }
  async function setImage(file) {
    if (disposed) throw error("UNAVAILABLE");
    const action = ++portraitAction, session = attempt;
    let image = null;
    if(file !== null) {
      try { image = await makePortrait(file); } catch { throw error("INVALID_IMAGE"); }
    }
    if (disposed || action !== portraitAction || attempt !== session) throw error("ACCOUNT_CHANGED");
    loadMeta();
    identities.set(active, checkedIdentity({...identities.get(active), image}));
    storeMeta();
    return notify();
  }
  let marks = new Set();
  let markScope;
  let persistent = false;
  let attempt = 0;
  let disposed = false;
  let unlistenWallet = () => {};

  function indexField(key, value) {
    const [kind, id, item] = key.split("|");
    if (["earned","course","quest","arrival"].includes(kind)) return;
    // Navigation uses the portable boolean-item format, outside the learner's checklist.
    if (kind === "item" && readingMarker.test(item)) return;
    if (kind === "attempt") {
      if (!attemptKeys.has(id)) { attemptKeys.add(id); attemptSnapshot = undefined; }
      return;
    }
    if (kind === "skill") {
      skillReceipts[id] = value;
      skillSnapshot = skillIdsSnapshot = undefined;
      return;
    }
    if (kind === "credential") {
      if (certificateFor.has(id)) return; // historical credential remains in the notebook and in exports
      credentials[stationFor.get(id) ?? id] = Object.freeze({...value});
      credentialSnapshot = undefined;
      return;
    }
    const row = {...(checklist[id] ?? {checked:false, note:"", checks:Object.freeze([])})};
    if (kind === "note") row.note = value;
    else if (kind === "check") row.checked = value;
    else {
      const items = new Set(row.checks);
      if (value) items.add(item);
      else items.delete(item);
      row.checks = Object.freeze([...items]);
    }
    checklist[id] = Object.freeze(row);
    checklistSnapshot = undefined;
  }
  function readNotebook() {
    const scope = base + active + ":!heft:" + identities.get(active).id + ":";
    const previous = scope === notebookScope ? notebook : null;
    notebookScope = scope;
    notebook = new Map();
    checklist = Object.create(null);
    credentials = Object.create(null);
    skillReceipts = Object.create(null);
    attemptKeys = new Set();
    checklistSnapshot = credentialSnapshot = skillSnapshot = skillIdsSnapshot = attemptSnapshot = undefined;
    const pending = pendingNotebook.get(notebookScope);
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(notebookScope)) continue;
        const field = key.slice(notebookScope.length);
        let value;
        try { value = JSON.parse(storage.getItem(key)); } catch { persistent = false; continue; }
        if (validNotebookValue(field, value, workbench)) notebook.set(field, immutable(value));
      }
      for (const [field, value] of pending ?? []) {
        storage.setItem(notebookScope + field, JSON.stringify(value));
        notebook.set(field, value);
        pending.delete(field);
      }
    } catch {
      persistent = false;
      for (const [field, value] of previous ?? []) if (!notebook.has(field)) notebook.set(field, value);
    }
    for (const [field, value] of pending ?? []) notebook.set(field, value);
    for (const [key, value] of notebook) indexField(key, value);
  }
  function writeNotebook(key, value) {
    if (!validNotebookValue(key, value, workbench)) throw notebookError();
    if (value && typeof value === "object") value = immutable(structuredClone(value));
    notebook.set(key, value);
    indexField(key, value);
    try {
      storage.setItem(notebookScope + key, JSON.stringify(value));
      pendingNotebook.get(notebookScope)?.delete(key);
    } catch {
      if (!pendingNotebook.has(notebookScope)) pendingNotebook.set(notebookScope, new Map());
      pendingNotebook.get(notebookScope).set(key, value);
      persistent = false;
    }
  }
  function editNotebook(kind, id, value, item) {
    if (disposed || !(requirements.has(id) || workbench?.hasLab(id) ||
        (kind !== "item" && journalStations.has(id)))) throw notebookError();
    const key = [kind, id, ...(item === undefined ? [] : [item])].join("|");
    writeNotebook(key, value);
    return notify();
  }
  function remainingRequirements(id) {
    if (!requirements.has(id)) throw notebookError();
    return requirements.get(id).filter(mark => !notebook.has("earned|" + mark));
  }
  function coursePractice() {
    const answers = [];
    for (const lesson of courseLessons) {
      const answer = latestField("course|" + courseKey + lesson.id);
      if (answer === null) break;
      answers.push({lessonId: lesson.id, answer});
    }
    return {schema: "halveth.course.practice.v1", courseId: COURSE_ID, courseVersion: COURSE_VERSION, answers};
  }
  function hasArrived(track, stageId) {
    return latestField("arrival|" + track + "/" + stageId) === true;
  }
  function markArrival(track, stageId) {
    if (disposed || !arrivalIds.has(track + "/" + stageId)) throw notebookError();
    if (!hasArrived(track, stageId)) writeNotebook("arrival|" + track + "/" + stageId, true);
  }
  function questProgress(track) {
    if (!QUEST_TRACK_IDS.includes(track)) throw notebookError();
    const answers = [];
    for (const step of stepsFor(track,"de")) {
      const record = latestField(questKey(track, step.id));
      if (!record) break;
      answers.push({stepId:step.id, ...structuredClone(record)});
    }
    return {answers};
  }
  function recordQuestStep(track, id, answer, lang) {
    if (disposed || !QUEST_TRACK_IDS.includes(track)) return false;
    const key = questKey(track,id);
    if (stepsFor(track,"de")[questProgress(track).answers.length]?.id !== id ||
        !validQuestRecord(key.slice(6),{answer,lang})) return false;
    writeNotebook(key,{answer,lang});
    notify();
    return true;
  }
  function mergeCoursePractice(packet) {
    if (disposed) throw notebookError();
    const answers = validateCoursePractice(packet);
    const present = coursePractice().answers.length;
    for (const {lessonId, answer} of answers.slice(present)) writeNotebook("course|" + courseKey + lessonId, answer);
    return notify();
  }
  // Read just the requested field when another tab may have written since the last storage event.
  function latestField(key) {
    if (!pendingNotebook.get(notebookScope)?.has(key)) {
      try {
        const raw = storage.getItem(notebookScope + key);
        if (raw !== null) {
          const value = JSON.parse(raw);
          if (validNotebookValue(key, value, workbench)) {
            notebook.set(key, immutable(value));
            indexField(key, value);
          }
        }
      } catch { /* The in-session copy is still available. */ }
    }
    return notebook.get(key) ?? null;
  }
  function getAttempt(key) {
    if (disposed || !validId(key) || !workbench?.entryForAttempt(key)) throw notebookError();
    return structuredClone(latestField("attempt|" + key));
  }
  function saveAttempt(key, value) {
    if (disposed || !validId(key)) throw notebookError();
    writeNotebook("attempt|" + key, value);
    return notify();
  }
  function earnSkill(id) {
    if (disposed || !workbench?.attemptsForSkill(id)) throw notebookError();
    const key = "skill|" + id;
    if (latestField(key)) return snapshot();
    const evidence = workbench.attemptsForSkill(id).map(getAttempt);
    if (!workbench.validEvidence(id, evidence)) throw notebookError();
    writeNotebook(key, {id:"GLS1-" + hex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase(),
      alias:identities.get(active).alias, issuedAt:new Date(now()).toISOString(), evidence});
    return notify();
  }
  async function earnSkillOnce(id) {
    if (disposed || !workbench?.attemptsForSkill(id)) throw notebookError();
    const scope = notebookScope, session = attempt;
    function issue() {
      if (disposed || attempt !== session || notebookScope !== scope) throw error("ACCOUNT_CHANGED");
      refresh();
      if (notebookScope !== scope) throw error("ACCOUNT_CHANGED");
      return earnSkill(id);
    }
    // LocalStorage has no conditional insert. Hold an origin-wide lock over read, verification and issuance.
    return locks?.request ? locks.request("gratis-lernen:issue:" + scope + id, issue) : issue();
  }
  function recordAnswer(mark) {
    const lessons = lessonsByMark.get(mark);
    if (!lessons) return;
    writeNotebook("earned|" + mark, true);
    for (const id of lessons) {
      const key = "credential|" + (certificateFor.get(id) ?? id);
      if (notebook.has(key)) continue;
      // Pick up answers earned in a second tab before checking the last requirement.
      for (const other of remainingRequirements(id)) {
        try {
          if (storage.getItem(notebookScope + "earned|" + other) === "true") {
            notebook.set("earned|" + other, true);
            marks.add(other);
            completedSnapshot = undefined;
          }
        } catch { break; }
      }
      if (remainingRequirements(id).length) continue;
      // Another tab can have finished the same lesson before its storage event arrives.
      let existing;
      try { existing = JSON.parse(storage.getItem(notebookScope + key)); } catch {}
      if (validNotebookValue(key, existing)) { notebook.set(key, existing); indexField(key, existing); continue; }
      writeNotebook(key, {id:"GL-" + hex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase(),
        alias:identities.get(active).alias, issuedAt:new Date(now()).toISOString()});
    }
  }

  function snapshot() {
    checklistSnapshot ??= Object.freeze(Object.assign(Object.create(null), checklist));
    credentialSnapshot ??= Object.freeze(Object.assign(Object.create(null), credentials));
    completedSnapshot ??= Object.freeze([...marks].sort());
    skillSnapshot ??= Object.freeze(Object.assign(Object.create(null), skillReceipts));
    skillIdsSnapshot ??= Object.freeze(Object.keys(skillReceipts).sort());
    attemptSnapshot ??= Object.freeze([...attemptKeys].sort());
    return { kind: active === guest ? "guest" : "wallet", completed: completedSnapshot, persistent: persistent && metadataReadable && !pendingMeta.has(active) && !pendingNotebook.get(notebookScope)?.size, identity: {...identities.get(active)}, legacyCount: (archives.get(active) ?? []).length, checklist:checklistSnapshot, credentials:credentialSnapshot,
      skills:skillIdsSnapshot, xp:skillIdsSnapshot.length * 10, skillReceipts:skillSnapshot, attempts:attemptSnapshot };
  }
  function notify() {
    for (const listener of listeners) listener(snapshot());
    return snapshot();
  }
  function refresh() {
    const prefix = base + active + ":";
    const previous = markScope === prefix ? marks : null;
    markScope = prefix;
    const pending = volatileMarks.get(active) ?? new Set();
    marks = new Set(pending);
    completedSnapshot = undefined;
    try {
      const length = storage.length;
      for (let i = 0; i < length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(prefix)) continue;
        const id = key.slice(prefix.length);
        if (validId(id) && storage.getItem(key) === "1") marks.add(id);
      }
      // A transient quota failure can be retried on the next visit to a profile.
      for (const id of pending) {
        storage.setItem(prefix + id, "1");
        pending.delete(id);
      }
      persistent = true;
    } catch {
      persistent = false;
      for (const mark of previous ?? []) marks.add(mark);
    }
    loadMeta();
    readNotebook();
  }
  function save(ids, earned = false) {
    if (disposed || !ids.every(validId)) throw error("INVALID_PROGRESS");
    let pending = volatileMarks.get(active);
    if (!pending) { pending = new Set(); volatileMarks.set(active, pending); }
    for (const id of ids) {
      if (!marks.has(id)) completedSnapshot = undefined;
      marks.add(id);
      pending.add(id);
    }
    try {
      for (const id of pending) {
        storage.setItem(base + active + ":" + id, "1");
        pending.delete(id);
      }
      persistent = Boolean(storage);
    } catch { persistent = false; }
    if (earned) for (const id of ids) recordAnswer(id);
    return notify();
  }
  function onStorage(event) {
    if (event.storageArea && event.storageArea !== storage) return;
    if (event.key === null || event.key === metaKey() || event.key?.startsWith(base + active + ":")) { refresh(); notify(); }
  }
  function disconnect() {
    attempt++;
    unlistenWallet();
    unlistenWallet = () => {};
    active = guest;
    refresh();
    return notify();
  }
  async function connect(language = globalThis.document?.documentElement?.lang ?? "en", selectedProvider = undefined) {
    if (disposed) throw error("UNAVAILABLE");
    const provider = selectedProvider === undefined ? options.provider ?? globalThis.window?.ethereum : selectedProvider;
    if (!provider?.request) throw error("NO_WALLET");
    if (!provider.on || !provider.removeListener || !crypto?.subtle || !crypto.getRandomValues) throw error("UNAVAILABLE");
    let url;
    try { url = new URL(origin); } catch { throw error("UNAVAILABLE"); }
    const localHTTP = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((!localHTTP && url.protocol !== "https:") || url.origin !== origin) throw error("UNAVAILABLE");
    disconnect();
    const current = attempt;
    let selected = null;
    let selectedChain = null, lastChain;
    let lastChanged;
    let phase = "accounts";
    const requestTimeoutMs = options.walletTimeoutMs === undefined ? 90000 : options.walletTimeoutMs;
    if (!Number.isSafeInteger(requestTimeoutMs) || requestTimeoutMs < 1 || requestTimeoutMs > 120000) throw error("UNAVAILABLE");
    async function walletRequest(method, params) {
      let timer;
      // Start the injected wallet call in the click's own task. Some wallets
      // require the browser's transient user activation for their prompt.
      const request = provider.request({ method, ...(params ? {params} : {}) });
      try {
        return await Promise.race([
          Promise.resolve(request),
          new Promise((_, reject) => { timer = setTimeout(() => reject(error("WALLET_TIMEOUT")), requestTimeoutMs); })
        ]);
      } finally { clearTimeout(timer); }
    }
    const assertCurrent = () => { if (attempt !== current || disposed) throw error("ACCOUNT_CHANGED"); };
    function changed(accounts) {
      lastChanged = firstAddress(accounts);
      if (selected && lastChanged !== selected) disconnect();
    }
    function changedChain(value) {
      lastChain = chainId(value);
      if (selectedChain !== null && lastChain !== selectedChain) disconnect();
    }
    const lost = () => { if (attempt === current) disconnect(); };
    provider.on("accountsChanged", changed);
    provider.on("disconnect", lost);
    provider.on("chainChanged", changedChain);
    unlistenWallet = () => {
      provider.removeListener("accountsChanged", changed);
      provider.removeListener("disconnect", lost);
      provider.removeListener("chainChanged", changedChain);
    };
    try {
      selected = firstAddress(await walletRequest("eth_requestAccounts"));
      assertCurrent();
      if (!selected || (lastChanged !== undefined && lastChanged !== selected)) throw error("ACCOUNT_CHANGED");
      phase = "chain";
      selectedChain = chainId(await walletRequest("eth_chainId"));
      assertCurrent();
      if (selectedChain === null || (lastChain !== undefined && lastChain !== selectedChain)) throw error("ACCOUNT_CHANGED");
      const issued = now();
      const challenge = [
        messages[language] ?? messages.en,
        "Origin: " + origin,
        "Account: " + selected,
        "Chain ID: " + selectedChain,
        "Nonce: " + hex(crypto.getRandomValues(new Uint8Array(24))),
        "Issued: " + new Date(issued).toISOString(),
        "Expires: " + new Date(issued + 300000).toISOString()
      ].join("\n");
      phase = "sign";
      const sig = await walletRequest("personal_sign", ["0x" + hex(utf8(challenge)), selected]);
      assertCurrent();
      const { verifyMessage } = await import("./vendor/wallet-verifier.mjs");
      let signer;
      try { signer = verifyMessage(challenge, sig).toLowerCase(); } catch { throw error("INVALID_SIGNATURE"); }
      if (signer !== selected) throw error("INVALID_SIGNATURE");
      const profileId = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8(schema + "|" + origin + "|" + signer))));
      assertCurrent();
      if (now() < issued || now() >= issued + 300000) throw error("EXPIRED");
      active = "wallet-" + profileId;
      refresh();
      return notify();
    } catch (reason) {
      if (attempt === current) disconnect();
      if (reason?.code === 4001) throw error("REJECTED");
      if (reason?.code === -32002) throw error("WALLET_REQUEST_PENDING");
      if (reason?.code === 4100) throw error("WALLET_UNAUTHORIZED");
      if ([4900,4901].includes(reason?.code)) throw error("WALLET_DISCONNECTED");
      if (phase === "sign" && [-32601, 4200].includes(reason?.code)) throw error("SIGNATURE_UNSUPPORTED");
      if (["ACCOUNT_CHANGED", "EXPIRED", "INVALID_SIGNATURE", "WALLET_TIMEOUT"].includes(reason?.code)) throw reason;
      throw error("UNAVAILABLE");
    }
  }
  // Old guest scopes only. Account caches require their original signed-in export.
  function legacyCompleted({ legacyIds } = {}) {
    const allowed = new Set(legacyIds);
    const completed = new Set();
    for (const root of legacyBases) {
      let value;
      try {
        const raw = storage.getItem(root) || storage.getItem(root.replace("lernstudio_open_v1", "lernstudio_v1"));
        if (!raw) continue;
        value = JSON.parse(raw);
        if (!value || !(value.version === 1 || (value.version === undefined && value.dv === 5))) continue;
        for (const id of allowed) {
          if (!validId(id)) continue;
          const mark = value.version === 1 && /^g_[A-Za-z0-9-]{1,80}$/.test(value.generation)
            && storage.getItem(root + ":" + value.generation + ":done:" + id) === "1";
          if (value.done?.[id] === true || mark) completed.add(id);
        }
      } catch { /* Missing or unreadable legacy data stays in its original store. */ }
    }
    return [...completed].sort();
  }
  function exportProgress() {
    refresh();
    const data = { schema:"gratis-lernen/profile-backup/v2", completed:snapshot().completed, identity:{...identities.get(active)}, legacy:archives.get(active) ?? [] };
    if (notebook.size) data.notebook = {schema:attemptKeys.size || Object.keys(skillReceipts).length ? practiceNotebookFormat : notebookFormat, records:[...notebook]};
    const text = JSON.stringify(data);
    checkedBackupBytes(text);
    return text;
  }
  function importProgress(text, { legacyIds, validIds } = {}) {
    checkedBackupBytes(text);
    let data;
    try { data = JSON.parse(text); } catch { throw error("INVALID_PROGRESS"); }
    let ids;
    let identity;
    let incoming = [];
    let restoredNotebook;
    if(data?.schema===transferSchema) {
      if(!data.profile || !legacyIds || Object.keys(data).sort().join()!=="profile,records,schema") throw error("INVALID_PROGRESS");
      incoming = checkedArchive(data.records);
      data = data.profile;
      if(data.schema || !(data.version===1 || (data.version===undefined && data.dv===5))) throw error("INVALID_PROGRESS");
    }
    if(data?.schema === "gratis-lernen/profile-backup/v2") {
      if (!Array.isArray(data.completed)) throw error("INVALID_PROGRESS");
      identity = checkedIdentity(data.identity);
      incoming = checkedArchive(data.legacy);
      ids = data.completed;
      if (data.notebook !== undefined) restoredNotebook = checkedNotebook(data.notebook, certificateRequirements, new Set(ids), workbench);
    } else if (data?.schema === schema && Array.isArray(data.completed)) {
      ids = data.completed;
    } else if(text.length<=128000 && recognizedLegacy(text)) {
      incoming = [JSON.stringify(data)];
      ids = [];
    } else {
      const legacy = data && (data.version === 1 || (data.version === undefined && data.dv === 5));
      if (!legacy || !data.done || typeof data.done !== "object" || Array.isArray(data.done) || !legacyIds) throw error("INVALID_PROGRESS");
      const allowed = new Set(legacyIds);
      const entries = Object.entries(data.done);
      if (entries.some(([id, value]) => !validId(id) || typeof value !== "boolean")) throw error("INVALID_PROGRESS");
      const done = entries.filter(([, mark]) => mark).map(([id]) => id);
      ids = done.filter(id=>allowed.has(id));
      const unmapped = done.filter(id=>!allowed.has(id));
      const perfect = Object.keys(data.perfect ?? {}).filter(id=>validId(id) && data.perfect[id]===true);
      const lastLesson = validId(data.lastLesson) ? data.lastLesson : null;
      if(unmapped.length || perfect.length || lastLesson) incoming.push(JSON.stringify({format:"lernstudio.archived-marks",unmapped,perfect,lastLesson}));
      if(["name","avatar","accessory","theme","color"].every(k=>typeof data[k]==="string")) {
        incoming.push(JSON.stringify({format:"lernstudio.appearance.v1",...selectedFields(data,["name","avatar","accessory","theme","color"])}));
      }
    }
    const allowed = validIds ? new Set(validIds) : null;
    if (allowed && restoredNotebook) {
      for (const key of restoredNotebook.keys()) {
        if (key.startsWith("earned|") && !allowed.has(key.slice(7))) throw notebookError();
      }
    }
    if (ids.length > 20000 || ids.some(id => !validId(id))) throw error("INVALID_PROGRESS");
    if (allowed) {
      const unmapped = [...new Set(ids.filter(id => !allowed.has(id)))].sort();
      if (unmapped.length) {
        incoming.push(JSON.stringify({format:"gratis-lernen.archived-completions.v1",completed:unmapped}));
        ids = ids.filter(id => allowed.has(id));
      }
    }
    loadMeta();
    const old = archives.get(active) ?? [];
    const joined = checkedArchive([...new Set([...old,...incoming])]);
    if (identity || joined.length !== old.length) {
      if (identity) {
        const changed = identities.get(active).id !== identity.id;
        identities.set(active,identity);
        if (changed) readNotebook();
      }
      archives.set(active,joined);
      storeMeta();
    }
    for (const [key, value] of restoredNotebook ?? []) {
      if ((key.startsWith("credential|") || key.startsWith("skill|")) && latestField(key)) continue;
      writeNotebook(key, value);
    }
    return save(ids);
  }
  function legacyFiles() {
    const found = [];
    for(const key of ["lernstudio.eltern.progress.v1","lernstudio.eltern.progress.v1.previous","lernstudio_expedition_v1:guest"]) {
      try {
        const raw=storage.getItem(key);
        if(typeof raw==="string" && raw.length<=128000 && recognizedLegacy(raw)) found.push(raw);
      } catch { /* No readable legacy guest file on this origin. */ }
    }
    function optional(store,key) {
      const raw=store?.getItem(key);
      if(!raw) return null;
      if(raw.length>1024*1024) throw error("INVALID_PROGRESS");
      return JSON.parse(raw);
    }
    // Only the two historical guest profile prefixes can supply marks. An
    // account-scoped export is initiated from its original signed-in view.
    for(const root of legacyBases) {
      try {
        const state=optional(storage,root) || optional(storage,root.replace("lernstudio_open_v1","lernstudio_v1"));
        if(!state || !(state.version===1 || (state.version===undefined && state.dv===5)) || !state.done) continue;
        if(/^g_[a-zA-Z0-9-]{1,80}$/.test(state.generation)) {
          state.perfect ??= {};
          const generation=root+":"+state.generation+":";
          for(let index=0;index<storage.length;index++) {
            const key=storage.key(index);
            if(!key?.startsWith(generation))continue;
            const rest=key.slice(generation.length), sep=rest.indexOf(":");
            const field=rest.slice(0,sep), id=rest.slice(sep+1);
            if(["done","perfect"].includes(field) && validId(id) && storage.getItem(key)==="1") {
              Object.defineProperty(state[field],id,{value:true,enumerable:true,configurable:true});
            }
          }
        }
        found.push(makeLegacyTransfer(state));
      } catch { /* An unreadable original stays in its own store. */ }
    }
    for(const [which,store,key] of [["drafts",sessionStorage,"lernstudio_code_drafts:guest"],["marketing",storage,"lernstudio_guest:extra"],["marketing",storage,"ls_mktg"]]) {
      try {
        const raw=optional(store,key);
        if(!raw)continue;
        const value=key==="lernstudio_guest:extra"?raw.marketing:raw;
        const transfer=JSON.parse(makeLegacyTransfer({version:1,done:{}},{[which]:value}));
        found.push(...transfer.records);
      } catch { /* The original is retained if its format is unsupported. */ }
    }
    return found;
  }
  async function exportEncrypted(passphrase) {
    return encryptBackup(crypto, exportProgress(), passphrase);
  }
  async function importEncrypted(ciphertext,passphrase,opts) {
    const current=attempt;
    const clear=await decryptBackup(crypto,ciphertext,passphrase);
    if(current!==attempt || disposed) throw error("ACCOUNT_CHANGED");
    return importProgress(clear,opts);
  }
  refresh();
  events?.addEventListener("storage", onStorage);
  return {
    snapshot, complete: id => save([id], true), connect, disconnect, exportProgress, importProgress, legacyCompleted,
    // A restored identity may also exist under a different local account.
    storageScope: () => active + ":" + identities.get(active).id,
    coursePractice, mergeCoursePractice, questProgress, recordQuestStep, hasArrived, markArrival,
    remainingRequirements, getAttempt, saveAttempt, earnSkill, earnSkillOnce,
    readingPageVisited(id, marker, record = false) {
      if (disposed || !id.startsWith("read/") || !requirements.has(id) || !readingMarker.test(marker)) throw notebookError();
      const key = "item|" + id + "|" + marker;
      if (latestField(key) === true) return true;
      if (record) writeNotebook(key, true);
      return record;
    },
    entryForAttempt: key => workbench?.entryForAttempt(key),
    describeScience: (entry, lang) => workbench?.describeScience(entry, notebook.get("attempt|" + entry + "-v1"), lang) ?? [],
    lessonProgress(id) {
      const skill = workbench?.skillForEntry(id);
      if (skill && !requirements.has(id)) return {done:skillReceipts[skill] ? 1 : 0, total:1};
      if (!requirements.has(id) && workbench?.hasLab(id)) return {done:0,total:0};
      const missing = remainingRequirements(id).length;
      const total = requirements.get(id).length;
      return {done:total - missing, total};
    },
    setChecked: (id, value) => editNotebook("check", id, value),
    setNote: (id, value) => editNotebook("note", id, value),
    setItemChecked(id, item, value) {
      if (!validId(item)) throw notebookError();
      return editNotebook("item", id, value, item);
    },
    setIdentity, setImage, exportEncrypted, importEncrypted, legacyFiles,
    legacyArchive: () => [...(archives.get(active) ?? [])],
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    dispose() {
      disposed = true;
      attempt++;
      unlistenWallet();
      events?.removeEventListener("storage", onStorage);
      listeners.clear();
      active = guest;
      marks = new Set();
      notebook = new Map();
      checklist = Object.create(null);
      credentials = Object.create(null);
      skillReceipts = Object.create(null);
      attemptKeys = new Set();
      checklistSnapshot = credentialSnapshot = completedSnapshot = skillSnapshot = skillIdsSnapshot = attemptSnapshot = undefined;
    }
  };
}
