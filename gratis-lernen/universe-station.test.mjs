import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { createProfile } from "./profile.mjs";
import { coursePractice } from "./course-practice.mjs";
import { COURSE_STAGES } from "./catalog/course.mjs";
import { library } from "./catalog/index.mjs";
import { readingEdition } from "./reader.mjs";
import { workbenchRecords, readingQuizKey, readReadingAttempt } from "./workbench-records.mjs";
import { normalizeScienceAttempt } from "./science-desk.mjs";
import { mountProfileNotes, mountUniverseStation, prepareStationMarks, stationMarks } from "./universe-station.mjs";

function storage() {
  const values = new Map();
  return {get length() { return values.size; }, key:i => [...values.keys()][i] ?? null,
    getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value)};
}
const game = {id:"game/distance", title:"Strecken", detail:"Längen berechnen", href:"#play/distance"};
const readers = ["einstieg-2-1", "math-2-4", "py-0-1", "matheanfassen-1-2"];
function open(saved = storage()) {
  return createProfile({storage:saved, events:new EventTarget(), workbench:workbenchRecords,
    lessonRequirements:[{id:game.id, required:["distance-a","distance-b"]},
      ...readers.map(id => ({id:"read/" + id, required:[id]}))]});
}
const marks = (profile, id) => stationMarks(profile, {id});
const result = (system, personal, note) => ({system, personal, note});

function documentFixture(t) {
  const dom = new JSDOM("<main></main>");
  const doc = dom.window.document, host = doc.querySelector("main");
  t.after(() => dom.window.close());
  // The existing print/download card is mounted against the browser document.
  const before = globalThis.document;
  globalThis.document = doc;
  t.after(() => { if (before) globalThis.document = before; else delete globalThis.document; });
  const el = (tag, attrs, ...children) => {
    const node = doc.createElement(tag);
    for (const [k,v] of Object.entries(attrs)) {
      if (k === "click") node.addEventListener("click", v);
      else node.setAttribute(k, v);
    }
    node.append(...children);
    return node;
  };
  return {dom,doc,host,el};
}

test("station tools disclose notes and records on demand and keep the two independent marks through reload and backup", async t => {
  const saved = storage();
  const {dom,doc,host,el} = documentFixture(t);
  let back = 0, changed = 0;
  const mount = (profile, lang = "de") => mountUniverseStation(host, {el, lang, profile, station:game, focus:true,
    onBack:() => back++, onChange:() => changed++});
  const first = open(saved);
  // A v1 checklist/note and an imported progress list are intentionally independent.
  first.setNote(game.id, "Aus dem alten Aufgabenheft");
  first.importProgress(JSON.stringify({schema:"gratis-lernen/progress/v1", completed:["distance-a","distance-b"]}));
  let leave = mount(first);
  const selector = name => host.querySelector(name);
  assert.equal(doc.activeElement, selector(".station-journal-learn"));
  assert.equal(selector(".station-journal-learn").getAttribute("href"),"#play/distance");
  assert.equal(host.querySelectorAll("input[type=checkbox]").length, 1);
  assert.equal(selector("textarea,.heft-certificate,h1"),null);
  const check = selector("input"), system = selector("[data-station-mark=system]");
  assert.ok(system.hidden);
  assert.equal(selector(".station-note-open").getAttribute("aria-expanded"), "false");
  assert.ok(selector(".station-records-open").hidden);
  check.click();
  selector(".station-note-open").click();
  const editor = selector("textarea");
  assert.equal(doc.activeElement,editor);
  assert.equal(editor.value, "Aus dem alten Aufgabenheft");
  editor.value = "Längen vergleichen 🛰";
  editor.dispatchEvent(new dom.window.Event("input", {bubbles:true}));
  assert.deepEqual(marks(first, game.id), result(false,true,true));
  const escape = node => node.dispatchEvent(new dom.window.KeyboardEvent("keydown", {key:"Escape",bubbles:true}));
  escape(editor);
  assert.equal(selector("textarea"),null);
  assert.equal(doc.activeElement, selector(".station-note-open"));
  assert.equal(back,0);
  escape(doc.activeElement);
  assert.equal(back,1);
  first.complete("distance-a");
  assert.ok(system.hidden);
  first.complete("distance-b");
  assert.equal(system.hidden,false);
  assert.equal(selector(".heft-certificate"),null);
  selector(".station-records-open").click();
  assert.ok(selector(".heft-download"));
  assert.ok(selector(".heft-print"));
  selector(".station-records-close").click();
  assert.equal(selector(".heft-certificate"),null);
  selector(".station-journal-back").click();
  assert.equal(back, 2);
  check.click();
  assert.equal(changed, 3);
  assert.deepEqual(marks(first, game.id), result(true,false,true));
  leave();
  assert.equal(host.childElementCount, 0);
  const reopened = open(saved);
  for (const lang of ["de","en","ar","ru"]) {
    leave = mount(reopened,lang);
    assert.equal(selector("section").lang, lang);
    assert.equal(selector("section").dir, lang === "ar" ? "rtl" : "ltr");
    assert.equal(selector("textarea,.heft-certificate"),null);
    selector(".station-note-open").click();
    assert.equal(selector("textarea").value, "Längen vergleichen 🛰");
    assert.equal(selector("input").checked, false);
    assert.equal(selector("[data-station-mark=system]").hidden,false);
    leave();
  }
  const offline = open();
  await offline.importEncrypted(await reopened.exportEncrypted("mein lokales Journal"),"mein lokales Journal");
  assert.deepEqual(marks(offline, game.id), result(true,false,true));
  assert.equal(offline.snapshot().checklist[game.id].note, "Längen vergleichen 🛰");
  assert.deepEqual(offline.snapshot().credentials[game.id], first.snapshot().credentials[game.id]);
});

test("profile table reads station notes, unknown IDs and archived learning packets without creating editors", t => {
  const {host,el} = documentFixture(t), profile = open();
  const course = {id:"read/einstieg-2-1",title:"Dateien kopieren"};
  const groups = [{title:"Aufgaben",stations:[game]}, {title:"Alltag",stations:[course]}];
  const leave = mountProfileNotes(host,{el, profile, groups, lang:"de"});
  assert.ok(host.querySelector("table").hidden);
  const exact = "Mehrzeilig\n  <script>Text</script>  ";
  profile.setNote(game.id,exact);
  const archive = (lessonId, observation) => JSON.stringify({
    schema:"lernstudio.learning-packet.v1",id:"alt",title:"Eine Lernnotiz",lessonId,
    observation,question:"Wie vergleiche ich die Ergebnisse?",source:{kind:"USER_NOTE",ref:null},
    recordedAt:"2026-01-02T12:00:00Z",publication:"LOCAL_DRAFT_ONLY"});
  profile.importProgress(archive("einstieg-2-1","Frühere Beobachtung"));
  profile.importProgress(archive(null,"Freie Notiz"));
  const edited = JSON.parse(profile.exportProgress());
  edited.notebook.records.push(["note|read/retired","Erhaltene Notiz"]);
  profile.importProgress(JSON.stringify(edited));
  assert.equal(host.querySelectorAll("tbody tr").length,4);
  const row = id => host.querySelector('tr[data-station-id="'+id+'"]');
  assert.equal(row(game.id).querySelector(".profile-note-text").textContent,exact);
  assert.equal(row(game.id).querySelector("a").getAttribute("href"),"#atlas/station/game%2Fdistance");
  assert.equal(row(game.id).querySelector("th small").textContent,"Aufgaben");
  assert.equal(row(course.id).querySelector("a").getAttribute("href"),"#atlas/station/read%2Feinstieg-2-1");
  assert.match(row(course.id).querySelector("td").textContent,/Eine Lernnotiz.*Frühere Beobachtung.*Wie vergleiche/);
  assert.match(row("read/retired").querySelector("th").textContent,/außerhalb.*read\/retired/);
  assert.equal(row("read/retired").querySelector("a"),null);
  assert.equal(row("").querySelector("a"),null);
  assert.equal(row("").querySelector(".profile-note-text").textContent,"Freie Notiz");
  assert.equal(host.querySelector("textarea,input,[contenteditable],script"),null);
  profile.setNote(game.id,"");
  assert.equal(host.querySelectorAll("tbody tr").length,3);
  leave();
  assert.equal(host.childElementCount,0);
});

test("a read certificate requires every task in one source edition; participation, page visits and fabricated quiz IDs remain open", async t => {
  t.mock.method(globalThis, "fetch", async url => new Response(await readFile(url)));
  const profile = open();
  const id = "einstieg-2-1", station = "read/" + id;
  profile.complete(id);
  profile.setChecked(station, true);
  profile.readingPageVisited(station, "read-view-v1-standard-" + "0".repeat(40) + "-1", true);
  assert.deepEqual(marks(profile, station), result(false,true,false));
  const entry = library.find(item => item.id === id);
  const {blocks, words} = await readingEdition(entry,{lang:"de"});
  assert.ok(words.length > 0);
  const questions = blocks.flatMap((block,i) => block.question ? [{key:"quiz/" + id + "-" + i + "-v1",right:block.correct}] : []);
  assert.ok(questions.length >= 2);
  for (const {key, right} of questions) profile.saveAttempt(key, {wrong:[],answer:right});
  const last = questions.at(-1);
  profile.saveAttempt(last.key,{wrong:[],answer:(last.right + 1) % 3});
  await prepareStationMarks(profile);
  assert.equal(marks(profile, station).system, false);
  profile.saveAttempt(last.key, {wrong:[],answer:last.right});
  assert.equal(marks(profile, station).system, true);
  const restored = open();
  restored.importProgress(profile.exportProgress());
  assert.deepEqual(marks(restored, station), result(true,true,false));

  const readOnly = "math-2-4";
  profile.complete(readOnly);
  profile.saveAttempt("quiz/" + readOnly + "-999-v1", {wrong:[],answer:0});
  await prepareStationMarks(profile);
  assert.equal(marks(profile, "read/" + readOnly).system, false);
});

test("Arabic Python questions keep their own attempts across both releases, reload and backup", async t => {
  t.mock.method(globalThis, "fetch", async url => new Response(await readFile(url)));
  const entry = library.find(row => row.id === "py-0-1");
  const station = "read/" + entry.id;
  const {blocks, editionId} = await readingEdition(entry, {lang:"ar"});
  const [stringKey, sumKey] = blocks.flatMap((block,index) => block.question ?
    [readingQuizKey(entry.id, editionId, block, index)] : []);
  const sharedKey = "quiz/py-0-1-3-arabic-v1";
  assert.equal(stringKey, "quiz/py-0-1-2-arabic-v1");
  assert.equal(sumKey, "quiz/py-0-1-4-arabic-v1");
  const stringDone = {wrong:[0,2], answer:1}, sumDone = {wrong:[0,1], answer:2};
  for (const [first, second] of [[stringKey, sharedKey], [sharedKey, sumKey]]) {
    const saved = storage();
    const profile = open(saved);
    profile.complete(entry.id);
    profile.saveAttempt(first, stringDone);
    profile.saveAttempt(second, sumDone);
    await prepareStationMarks(profile);
    assert.equal(marks(profile, station).system, false);
    profile.saveAttempt("python/py-0-1-v1",{source:'print("Hallo Welt")', passed:true});
    const restored = open();
    restored.importProgress(profile.exportProgress());
    for (const learner of [open(saved),restored]) {
      assert.deepEqual(readReadingAttempt(learner, stringKey), stringDone);
      assert.deepEqual(readReadingAttempt(learner, sumKey), sumDone);
      assert.equal(marks(learner, station).system, true);
    }
  }
  const learner = open();
  learner.saveAttempt(sharedKey, sumDone);
  assert.equal(readReadingAttempt(learner, stringKey), null);
  learner.saveAttempt(stringKey, stringDone);
  assert.deepEqual(learner.getAttempt(sharedKey), sumDone);
  assert.deepEqual(readReadingAttempt(learner, sumKey), sumDone);
  for (const wrong of [[0], [1,2], [4]]) {
    learner.saveAttempt(sharedKey, {wrong, answer:null});
    assert.equal(readReadingAttempt(learner, sumKey), null);
    assert.deepEqual(readReadingAttempt(learner, stringKey), stringDone);
  }
  learner.saveAttempt(sharedKey, {wrong:[1],answer:null});
  assert.deepEqual(readReadingAttempt(learner, sumKey), {wrong:[1],answer:null});
  learner.saveAttempt(sumKey, {wrong:[0],answer:2});
  assert.deepEqual(readReadingAttempt(learner, sumKey), {wrong:[0,1],answer:2});
});

test("course hubs require a whole validated course and preserve separate notes and personal checks for the local workshops", () => {
  const profile = open();
  profile.markArrival("computer","computer-power");
  assert.equal(profile.recordQuestStep("computer","computer-boot",["charger","power"],"de"), true);
  profile.setNote("course/computer","Kurs wiederholen");
  profile.setChecked("course/computer",true);
  assert.deepEqual(marks(profile,"course/computer"), result(false,true,true));
  const answers = COURSE_STAGES.flatMap(stage => stage.lessons.map(lesson => ({lessonId:lesson.id,answer:lesson.transfer.expected})));
  profile.mergeCoursePractice(coursePractice(answers.slice(0,-1)));
  assert.equal(marks(profile,"course/beobachtung").system, false);
  profile.mergeCoursePractice(coursePractice(answers));
  assert.deepEqual(marks(profile,"course/beobachtung"), result(true,false,false));
  for (const id of ["workshop/parents","workshop/recipes","workshop/wallet-lab"]) {
    profile.setChecked(id,true);
    profile.setNote(id,"Meine nächste Übung");
    assert.deepEqual(marks(profile,id),result(false,true,true));
  }
  assert.throws(() => profile.setNote("course/absent","Unbekannt"));
  assert.throws(() => profile.setChecked("workshop/absent",true));
  const other = open();
  other.importProgress(profile.exportProgress());
  assert.deepEqual(marks(other,"course/beobachtung"),result(true,false,false));
  assert.deepEqual(marks(other,"workshop/recipes"),result(false,true,true));
});

test("science requires a verified skill and a free lab observation stays a personal entry", () => {
  const profile = open();
  const passage = normalizeScienceAttempt("passage", null);
  profile.saveAttempt("lab/passage-v1", passage);
  assert.deepEqual(marks(profile,"lab/passage"),result(false,false,false));
  Object.assign(passage.cases[0],{before:"open",inquiry:"width",after:"fits",checked:true});
  Object.assign(passage.cases[1],{before:"open",inquiry:"height",after:"blocked",checked:true});
  profile.saveAttempt("lab/passage-v1", passage);
  profile.earnSkill("passage-v1");
  assert.deepEqual(marks(profile,"lab/passage"),result(true,false,false));
  profile.saveAttempt("lab/questions-v1",{cap:2,chosen:["A","B"],tested:true});
  profile.setChecked("lab/questions",true);
  assert.deepEqual(marks(profile,"lab/questions"),result(false,true,false));
});
