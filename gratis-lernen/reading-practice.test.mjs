import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { library, replacementFor } from "./catalog/index.mjs";
import { readingPractice } from "./catalog/praxis-lesen.mjs";
import { otherPractice } from "./catalog/praxis-weitere.mjs";
import { bash } from "./catalog/quest-bash.mjs";
import { fusion } from "./catalog/quest-fusion.mjs";
import { COURSE_STAGES } from "./catalog/course.mjs";

const packs = new Map();

function practice(id,lang,device) {
  const entry = library.find(row => row.id === id);
  const edition = replacementFor(id);
  if (!edition && !packs.has(entry.track)) {
    const path = new URL("./reading/" + entry.track + ".json",import.meta.url);
    packs.set(entry.track,JSON.parse(readFileSync(path,"utf8")).entries);
  }
  return readingPractice(entry,lang,device,edition,edition ? [] : packs.get(entry.track)[id]);
}

test("each active reading resolves a purpose and steps in every campus language and offered device", () => {
  for (const {id} of library) {
    for (const lang of ["de","en","ar","ru"]) {
      const guide = practice(id,lang);
      assert.ok(guide?.why,id+" "+lang);
      for (const device of guide.devices ?? [undefined]) {
        const {steps} = practice(id,lang,device);
        assert.ok(steps.length >= 2,id+" "+lang+" "+device);
        assert.ok(steps.every(step => typeof step === "string" && step.trim().length && !step.includes("undefined")));
      }
    }
  }
});

test("each Bash, Fusion and observation quest step resolves its own multilingual practical", () => {
  const stages = [...bash.stages,...fusion.stages,...COURSE_STAGES];
  const tasks = stages.flatMap(stage => stage.steps ?? stage.lessons);
  for (const lang of ["de","en","ar","ru"]) {
    const instructions = tasks.map(({id}) => {
      const guide = otherPractice(id,lang);
      assert.ok(guide?.why,id+" "+lang);
      assert.equal(guide.steps.length,2);
      return guide.steps.join("\n");
    });
    assert.equal(new Set(instructions).size,tasks.length);
  }
  assert.equal(otherPractice("constructor","de"),undefined);
  assert.equal(otherPractice("bash-location","missing"),undefined);
});

test("screen comfort and defensive editions use the relevant practical", () => {
  const screen = practice("einstieg-1-5","en","android");
  assert.ok(screen.devices.includes("android"));
  assert.ok(screen.steps.some(step => /brightness/i.test(step)));
  const limits = library.find(row => replacementFor(row.id)?.canonicalId === "protection-bounded");
  assert.match(practice(limits.id,"en").steps[0],/eight boxes/);
  const save = practice("proj-5-3","en");
  assert.match(save.steps[0],/shopping/);
});
