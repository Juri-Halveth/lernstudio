import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { createProfile } from "./profile.mjs";
import { coursePractice } from "./course-practice.mjs";
import { COURSE_STAGES } from "./catalog/course.mjs";
import { library } from "./catalog/index.mjs";
import { readingEdition } from "./reader.mjs";
import { workbenchRecords } from "./workbench-records.mjs";
import { normalizeScienceAttempt } from "./science-desk.mjs";
import { mountUniverseStation, prepareStationMarks, stationMarks } from "./universe-station.mjs";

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

test("one native checkbox, a separate read-only result and the original note survive reload and encrypted restore", async t => {
  const saved = storage();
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
  let back = 0, changed = 0;
  const mount = (profile, lang = "de") => mountUniverseStation(host, {el, lang, profile, station:game,
    onBack:() => back++, onChange:() => changed++});
  const first = open(saved);
  // A v1 checklist/note and an imported progress list are intentionally independent.
  first.setNote(game.id, "Aus dem alten Aufgabenheft");
  first.importProgress(JSON.stringify({schema:"gratis-lernen/progress/v1", completed:["distance-a","distance-b"]}));
  let leave = mount(first);
  assert.equal(doc.activeElement, host.querySelector("h1"));
  assert.equal(host.querySelectorAll("input[type=checkbox]").length, 1);
  assert.equal(host.querySelector("textarea").value, "Aus dem alten Aufgabenheft");
  const check = host.querySelector("input"), system = host.querySelector("[data-station-mark=system]");
  assert.equal(system.dataset.active, "false");
  check.click();
  const editor = host.querySelector("textarea");
  editor.value = "Längen vergleichen 🛰";
  editor.dispatchEvent(new dom.window.Event("input", {bubbles:true}));
  assert.deepEqual(marks(first, game.id), result(false,true,true));
  first.complete("distance-a");
  assert.equal(system.dataset.active, "false");
  first.complete("distance-b");
  assert.equal(system.dataset.active, "true");
  assert.ok(host.querySelector(".heft-download"));
  assert.ok(host.querySelector(".heft-print"));
  assert.equal(host.querySelector(".station-journal-nav a").getAttribute("href"), "#play/distance");
  host.querySelector(".station-journal-back").click();
  assert.equal(back, 1);
  check.click();
  assert.equal(changed, 3);
  assert.deepEqual(marks(first, game.id), result(true,false,true));
  leave();
  assert.equal(host.childElementCount, 0);
  const reopened = open(saved);
  for (const lang of ["de","en","ar","ru"]) {
    leave = mount(reopened,lang);
    assert.equal(host.querySelector("section").lang, lang);
    assert.equal(host.querySelector("section").dir, lang === "ar" ? "rtl" : "ltr");
    assert.equal(host.querySelector("textarea").value, "Längen vergleichen 🛰");
    assert.equal(host.querySelector("input").checked, false);
    assert.equal(host.querySelector("[data-station-mark=system]").dataset.active, "true");
    leave();
  }
  const offline = open();
  await offline.importEncrypted(await reopened.exportEncrypted("mein lokales Journal"),"mein lokales Journal");
  assert.deepEqual(marks(offline, game.id), result(true,false,true));
  assert.equal(offline.snapshot().checklist[game.id].note, "Längen vergleichen 🛰");
  assert.deepEqual(offline.snapshot().credentials[game.id], first.snapshot().credentials[game.id]);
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
