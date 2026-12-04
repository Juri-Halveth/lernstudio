import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createProfile } from "./profile.mjs";
import { certificateHTML } from "./heft.mjs";
import { workbenchRecords } from "./workbench-records.mjs";
import { normalizeScienceAttempt } from "./science-desk.mjs";

class Storage {
  values = new Map();
  get length() { return this.values.size; }
  key(i) { return [...this.values.keys()][i]; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}
const game = "game/planets", reader = "read/math-realität-3";
const options = () => ({storage:new Storage(), lessonRequirements:[
  {id:game, required:["question-1","question-2"]}, {id:reader, required:["math-realität-3"]}
]});
const parabolaEntry = "read/matheanfassen-1-2";
const practiceOptions = () => ({...options(), workbench:workbenchRecords,
  lessonRequirements:[{id:parabolaEntry,required:["matheanfassen-1-2"]}]});
const [originalPlot, transferPlot] = workbenchRecords.attemptsForSkill("parabola-v1");
const originalProof = {values:{a:2}};
const transferProof = {values:{a:-1.5},answer:"-13,5",shape:"down-narrow"};

test("Rust awards one skill for both outputs, all bindings and all integer boundaries", async () => {
  const opts = practiceOptions(), first = createProfile(opts), otherTab = createProfile(opts);
  const skill = "rust-start-v1";
  const keys = workbenchRecords.attemptsForSkill(skill);
  const rows = [
    [["HALLO","check","checked"],["HALLO","build","built"],["HALLO","run","HALLO"],["MOND","run","MOND"]],
    [["immutable","run","E0384"],["mut","run","reassigned"],["shadowing","run","rebound"]],
    [["u8-255","run","255"],["u8-256","run","overflowing_literals"],["u16-255","run","255"],["u16-256","run","256"]]
  ].map((examples,i) => ({lesson:i+1,answers:examples.map(([variant,command,prediction]) => ({variant,command,prediction}))}));
  const unchanged = structuredClone(rows[0]);
  unchanged.answers[3] = unchanged.answers[2];
  assert.throws(() => first.saveAttempt(keys[0],unchanged));
  const caseIdAsCommand = structuredClone(rows[0]);
  caseIdAsCommand.answers[3] = {variant:"HALLO",command:"run-MOND",prediction:"HALLO"};
  assert.throws(() => first.saveAttempt(keys[0],caseIdAsCommand));
  first.saveAttempt(keys[0],rows[0]);
  assert.deepEqual(otherTab.getAttempt(keys[0]),rows[0]);
  otherTab.saveAttempt(keys[1],rows[1]);
  assert.throws(() => first.earnSkill(skill));
  const wrong = structuredClone(rows[2]);
  wrong.answers[1].prediction = "256";
  assert.throws(() => first.saveAttempt(keys[2],wrong));
  assert.throws(() => first.saveAttempt(keys[2],rows[1]));
  first.saveAttempt(keys[2],rows[2]);
  const state = await first.earnSkillOnce(skill);
  assert.equal(state.xp,10);
  assert.deepEqual(state.skillReceipts[skill].evidence,rows);
  assert.deepEqual((await otherTab.earnSkillOnce(skill)).skillReceipts[skill],state.skillReceipts[skill]);
  const restored = createProfile(practiceOptions());
  restored.importProgress(first.exportProgress());
  assert.deepEqual(restored.getAttempt(keys[2]),rows[2]);
  assert.deepEqual(restored.snapshot().skillReceipts[skill],state.skillReceipts[skill]);
});

test("legacy reading, personal check, original plot and transfer have distinct evidence", () => {
  const opts = practiceOptions(), earlier = createProfile(opts);
  earlier.complete("matheanfassen-1-2");
  earlier.setChecked(parabolaEntry, true);
  const old = earlier.exportProgress(), readingReceipt = earlier.snapshot().credentials[parabolaEntry];
  assert.equal(JSON.parse(old).notebook.schema, "gratis-lernen/notebook/v1");
  const first = createProfile(practiceOptions());
  first.importProgress(old);
  assert.equal(first.snapshot().xp, 0);
  assert.throws(() => first.earnSkill("parabola-v1"));
  first.saveAttempt(originalPlot, {values:{a:2},zoom:0,proof:originalProof});
  first.saveAttempt(transferPlot, {values:{a:-1.5},zoom:1,shape:"down-wide",answer:"-13,5"});
  assert.throws(() => first.earnSkill("parabola-v1"));
  first.setIdentity({alias:"Mira"});
  first.saveAttempt(transferPlot, {...transferProof, zoom:2, proof:transferProof});
  const state = first.earnSkill("parabola-v1"), skill = state.skillReceipts["parabola-v1"];
  assert.match(skill.id, /^GLS1-[0-9A-F]{32}$/);
  assert.deepEqual(state.credentials[parabolaEntry], readingReceipt);
  assert.equal(skill.alias, "Mira");
  assert.equal(state.xp, 10);
  assert.deepEqual(state.skills, ["parabola-v1"]);
  first.saveAttempt(transferPlot, {values:{a:1},zoom:0});
  first.setIdentity({alias:"Neuer Name"});
  const restored = createProfile(practiceOptions()).importProgress(first.exportProgress());
  assert.deepEqual(restored.skillReceipts["parabola-v1"], skill);
  assert.deepEqual(restored.skills, ["parabola-v1"]);
  const entry = {title:"Parabelwerkstatt", skillId:"parabola-v1"};
  const oldHtml = certificateHTML("de", entry, readingReceipt);
  const skillHtml = certificateHTML("de", entry, skill);
  assert.match(oldHtml, /Teilnahme an der Lesefassung/); assert.doesNotMatch(oldHtml, /Kompetenznachweis/);
  assert.match(skillHtml, /Kompetenznachweis/); assert.match(skillHtml, /parabola-v1/);
  assert.match(skillHtml, /Mira/); assert.doesNotMatch(skillHtml, /Neuer Name|down-narrow/);
});

test("versioned unfinished exercises and drawings resume from the local and encrypted notebook", async () => {
  const opts = practiceOptions(), first = createProfile(opts), second = createProfile(opts);
  const quiz = "quiz/matheanfassen-0-1-1-arabic-v1", onion = normalizeScienceAttempt("botany", null);
  onion.samples[0].marks = [13.25, null];
  const saved = new Map([
    [originalPlot, {values:{a:0.5}, zoom:-2, pan:{x:1.75,y:-0.125},
      prediction:"up-wide", predictionTested:true}],
    [quiz, {wrong:[1],answer:null}],
    ["lab/botany-v1", onion],
    ["lab/passage-v1", normalizeScienceAttempt("passage", null)],
    ["lab/questions-v1", {cap:2, chosen:["B"], tested:false}]
  ]);
  for (const [key, value] of saved) first.saveAttempt(key,value);
  const detached = second.getAttempt(quiz);
  detached.wrong.push(2);
  assert.deepEqual(second.getAttempt(quiz), {wrong:[1],answer:null});
  const restored = createProfile(practiceOptions());
  await restored.importEncrypted(await second.exportEncrypted("mein lokales heft"),"mein lokales heft");
  for (const [key, value] of saved) assert.deepEqual(restored.getAttempt(key),value);
  assert.deepEqual(restored.snapshot().attempts, [...saved.keys()].sort());
  assert.equal(restored.snapshot().xp, 0);
  restored.setNote("lab/questions", "C allein");
  assert.equal(restored.snapshot().checklist["lab/questions"].note, "C allein");
});

test("real onion and passage transfers award each skill once, including across stale tabs", () => {
  const opts = practiceOptions(), first = createProfile(opts), stale = createProfile(opts);
  const onion = normalizeScienceAttempt("botany", null);
  Object.assign(onion.samples[0], {marks:[13,19],site:"outer",layer:"tissue",answer:"75",zoomed:true,invariant:"object",checked:true});
  Object.assign(onion.samples[1], {marks:[17,27],site:"inner",layer:"cell",answer:"80",zoomed:true,invariant:"object",checked:true});
  first.saveAttempt("lab/botany-v1", onion);
  const receipt = first.earnSkill("onion-v1").skillReceipts["onion-v1"];
  assert.deepEqual(stale.earnSkill("onion-v1").skillReceipts["onion-v1"],receipt);
  const passage = normalizeScienceAttempt("passage", null);
  Object.assign(passage.cases[0], {before:"open",inquiry:"width",after:"fits",checked:true});
  Object.assign(passage.cases[1], {before:"open",inquiry:"height",after:"blocked",checked:true});
  stale.saveAttempt("lab/passage-v1", passage); stale.earnSkill("passage-v1");
  const current = createProfile(opts);
  assert.equal(current.earnSkill("passage-v1").xp, 20);
  assert.deepEqual(current.snapshot().skills, ["onion-v1","passage-v1"]);
  assert.deepEqual(current.snapshot().skillReceipts["onion-v1"], receipt);
  assert.deepEqual(current.lessonProgress("lab/botany"), {done:1,total:1});
  assert.deepEqual(createProfile(practiceOptions()).importProgress(current.exportProgress()).skillReceipts, current.snapshot().skillReceipts);
});

test("malformed practice data and invalid solutions fail before changing an imported profile", () => {
  const profile = createProfile(practiceOptions());
  profile.saveAttempt(originalPlot, {values:{a:2},zoom:0,proof:originalProof});
  profile.saveAttempt(transferPlot, {...transferProof,zoom:1,proof:transferProof});
  profile.earnSkill("parabola-v1");
  const before = profile.exportProgress();
  for (const [key,value] of [
    [originalPlot,{values:{a:Infinity},zoom:0}], [transferPlot,{values:{a:-1.5},zoom:100}],
    [transferPlot,{values:{a:-1.5},zoom:0,pan:{x:21,y:0}}],
    ["lab/botany-v1",{v:1,samples:[]}], ["lab/questions-v1",{cap:2,tested:true,chosen:["A","A"]}],
    ["lab/passage-v1",{...normalizeScienceAttempt("passage",null),unknown:true}],
    ["quiz/matheanfassen-0-1-1-v1",{wrong:[1],answer:1}],
    ["plot/unbekannt-plot-1-v1",{values:{},zoom:0}],
    [originalPlot.replace("-v1","-v2"),{values:{a:2},zoom:0}]
  ]) {
    assert.throws(() => profile.saveAttempt(key,value));
    const data = JSON.parse(before);
    data.notebook.records = data.notebook.records.filter(([k]) => k !== "attempt|" + key);
    data.notebook.records.push(["attempt|" + key,value]);
    assert.throws(() => profile.importProgress(JSON.stringify(data)));
    assert.equal(profile.exportProgress(), before);
  }
  const forged = JSON.parse(before);
  forged.notebook.records.find(([key]) => key === "skill|parabola-v1")[1].evidence[1].proof.values.a = 2;
  assert.throws(() => profile.importProgress(JSON.stringify(forged)));
  assert.equal(profile.exportProgress(), before);
});

test("the browser issuance path serializes initial receipts and rejects an identity change while waiting", async () => {
  const queue = new Map(), requests = [];
  const locks = {request(key, issue) {
    requests.push(key);
    const task = (queue.get(key) ?? Promise.resolve()).then(issue);
    queue.set(key, task.catch(() => {}));
    return task;
  }};
  const opts = {...practiceOptions(), locks, events:new EventTarget()}, a = createProfile(opts), b = createProfile(opts);
  a.saveAttempt(originalPlot, {values:{a:2},zoom:0,proof:originalProof});
  b.saveAttempt(transferPlot, {...transferProof,zoom:1,proof:transferProof});
  const [first, second] = await Promise.all([a.earnSkillOnce("parabola-v1"),b.earnSkillOnce("parabola-v1")]);
  assert.equal(requests.length, 2); assert.equal(requests[0], requests[1]);
  assert.deepEqual(first.skillReceipts,second.skillReceipts);
  assert.equal(second.xp,10); assert.equal(createProfile(opts).snapshot().xp,10);
  b.saveAttempt(originalPlot, {values:{a:1},zoom:1,prediction:"down-narrow",predictionTested:true});
  const eventKey = [...opts.storage.values.keys()].find(key => key.endsWith("attempt|" + originalPlot));
  opts.events.dispatchEvent(Object.assign(new Event("storage"), {key:eventKey,storageArea:opts.storage}));
  assert.equal(a.getAttempt(originalPlot).values.a,1);
  assert.deepEqual(a.snapshot().skillReceipts,first.skillReceipts);
  assert.deepEqual(createProfile(opts).snapshot().skillReceipts,first.skillReceipts);
  const old = b.earnSkillOnce("parabola-v1");
  b.disconnect();
  await assert.rejects(old, {code:"ACCOUNT_CHANGED"});
  const next = b.earnSkillOnce("parabola-v1");
  b.importProgress(createProfile(practiceOptions()).exportProgress());
  await assert.rejects(next, {code:"ACCOUNT_CHANGED"});
});

test("a full notebook over one MiB restores through the same file and cryptographic limits", async () => {
  const rows = Array.from({length:190}, (_,i) => ({id:"read/unit-"+i,required:["q-"+i]}));
  const opts = () => ({storage:new Storage(), lessonRequirements:rows});
  const profile = createProfile(opts()), note = "測".repeat(2000);
  for (const row of rows) profile.setNote(row.id, note);
  const text = profile.exportProgress();
  assert.ok(new TextEncoder().encode(text).length > 1024*1024);
  assert.equal(createProfile(opts()).importProgress(text).checklist[rows.at(-1).id].note, note);
  const locked = await profile.exportEncrypted("mein großes heft");
  const after = await createProfile(opts()).importEncrypted(locked,"mein großes heft");
  assert.deepEqual(after.checklist,profile.snapshot().checklist);
});

test("personal checklist, saved notebook and earlier imported marks cannot issue a certificate", () => {
  const opts = options(), profile = createProfile(opts);
  profile.setChecked(game, true);
  profile.setNote(game, "Zwei Umläufe vergleichen.");
  profile.setItemChecked(reader, "standard-4-0", true);
  profile.importProgress(JSON.stringify({schema:"gratis-lernen/progress/v1",completed:["question-1","question-2"]}));
  profile.complete("question-2");
  assert.deepEqual(profile.remainingRequirements(game), ["question-1"]);
  const reload = createProfile(opts);
  assert.equal(reload.snapshot().checklist[game].checked, true);
  assert.equal(reload.snapshot().checklist[game].note, "Zwei Umläufe vergleichen.");
  assert.deepEqual(reload.snapshot().checklist[reader].checks, ["standard-4-0"]);
  assert.equal(reload.snapshot().credentials[game], undefined);
  assert.deepEqual(reload.lessonProgress(game), {done:1,total:2});
  reload.complete("question-1");
  assert.match(reload.snapshot().credentials[game].id, /^GL-[0-9A-F]{32}$/);
  assert.deepEqual(reload.lessonProgress(game), {done:2,total:2});
  assert.throws(() => reload.setItemChecked(reader, "bad|item", true));
  assert.throws(() => reload.setNote(game, "a".repeat(2001)));
  assert.throws(() => reload.setChecked(game, "yes"));
});

test("receipt identity and date survive repeat visits, replay, plain and encrypted restore", async () => {
  const opts = options(), profile = createProfile(opts);
  profile.setIdentity({alias:"نورا"});
  profile.complete("math-realität-3");
  profile.setNote(reader, "نسختي");
  const receipt = profile.snapshot().credentials[reader];
  assert.equal(receipt.alias, "نورا");
  profile.setIdentity({alias:"Other alias"});
  profile.complete("math-realität-3");
  assert.deepEqual(createProfile(opts).snapshot().credentials[reader], receipt);
  profile.complete("question-1"); profile.complete("question-2");
  assert.notEqual(profile.snapshot().credentials[game].id, receipt.id);
  const other = createProfile(options());
  other.complete("math-realität-3");
  assert.notEqual(other.snapshot().credentials[reader].id, receipt.id);
  const imported = other.importProgress(profile.exportProgress());
  assert.deepEqual(imported.credentials[reader], receipt);
  assert.equal(imported.checklist[reader].note, "نسختي");
  const restore = createProfile(options());
  await restore.importEncrypted(await profile.exportEncrypted("notebook restore"), "notebook restore");
  assert.deepEqual(restore.snapshot().credentials, profile.snapshot().credentials);
  assert.deepEqual(restore.snapshot().checklist, profile.snapshot().checklist);
});

test("an inconsistent certificate file fails without changing the open profile", () => {
  const profile = createProfile(options());
  profile.complete("math-realität-3");
  const original = profile.exportProgress();
  for (const change of [
    b => b.completed.length = 0,
    b => b.notebook.records = b.notebook.records.filter(([key]) => !key.startsWith("earned|")),
    b => b.notebook.records.push(["credential|read/absent", profile.snapshot().credentials[reader]]),
    b => b.notebook.records.push(["note|" + reader, "\u202efake"])
  ]) {
    const data = JSON.parse(original);
    change(data);
    assert.throws(() => profile.importProgress(JSON.stringify(data)));
    assert.equal(profile.exportProgress(), original);
  }
});

test("all four printable editions isolate text and exclude notebook contents and private identifiers", () => {
  const profile = createProfile(options());
  profile.setIdentity({alias:"<script>alert(1)</script>"});
  profile.setNote(reader, "Private notebook material");
  profile.complete("math-realität-3");
  const state = profile.snapshot();
  for (const lang of ["de","en","ar","ru"]) {
    const html = certificateHTML(lang, {title:"Planets <img src='x'>"}, state.credentials[reader]);
    assert.ok(html.includes('lang="' + lang + '" dir="' + (lang === "ar" ? "rtl" : "ltr") + '"'));
    assert.match(html, /&lt;script&gt;/);
    assert.ok(html.includes(state.credentials[reader].id));
    assert.doesNotMatch(html, /<script|<img|Private notebook material/);
    assert.equal(html.includes(state.identity.id), false);
  }
});

test("writes from two open views complete the same course once and preserve independent notes and checks", () => {
  const opts = options(), first = createProfile(opts), second = createProfile(opts);
  first.complete("question-1");
  first.setNote(game, "First tab");
  second.setChecked(game, true);
  second.complete("question-2");
  const receipt = second.snapshot().credentials[game];
  first.complete("question-2");
  assert.deepEqual(first.snapshot().credentials[game], receipt);
  const reload = createProfile(opts);
  assert.deepEqual(reload.snapshot().checklist[game], {note:"First tab",checked:true,checks:[]});
  assert.deepEqual(reload.snapshot().credentials[game], receipt);
  assert.doesNotThrow(() => createProfile(options()).importProgress(second.exportProgress()));
});

test("guest and signed-in notebooks remain independent before and after wallet disconnect", async () => {
  const provider = new EventEmitter(), calls = [];
  // The public English challenge fixture used by the local profile tests.
  provider.request = async ({method}) => {
    calls.push(method);
    if (method === "eth_requestAccounts") return ["0x5A69d9b19A515BB18459B6B7FDd219F4d7adD66e"];
    if (method === "eth_chainId") return "0x1";
    if (method === "personal_sign") return "0xacf420aa33a6aec02a2322545a3b730c5d4f43f57bdee21419d1eb64bded6523131e1bff686786dd1218d9be965a4ac497bc695ad3c986646614160da6d547231c";
    throw Error("Unexpected wallet action");
  };
  const opts = {...options(), provider, origin:"https://gratis-lernen.de",
    now:() => Date.parse("2026-01-01T00:00:00Z"), crypto:{subtle:globalThis.crypto.subtle,
      getRandomValues:bytes => bytes.length === 24 ? bytes.fill(0x5a) : globalThis.crypto.getRandomValues(bytes)}};
  const profile = createProfile(opts);
  profile.setNote(reader, "guest notebook");
  const guest = profile.complete("math-realität-3").credentials[reader];
  await profile.connect("en");
  assert.equal(profile.snapshot().credentials[reader], undefined);
  assert.equal(profile.snapshot().checklist[reader], undefined);
  profile.setNote(reader, "wallet notebook");
  const wallet = profile.complete("math-realität-3").credentials[reader];
  assert.notEqual(wallet.id, guest.id);
  profile.disconnect();
  assert.deepEqual(profile.snapshot().credentials[reader], guest);
  assert.equal(profile.snapshot().checklist[reader].note, "guest notebook");
  await profile.connect("en");
  assert.deepEqual(profile.snapshot().credentials[reader], wallet);
  assert.equal(profile.snapshot().checklist[reader].note, "wallet notebook");
  assert.deepEqual(calls, ["eth_requestAccounts","eth_chainId","personal_sign","eth_requestAccounts","eth_chainId","personal_sign"]);
});
