import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { library, replacementFor } from "./catalog/index.mjs";
import { arabicLessonTitles, arabicEditions, arabicTextByLesson, completeArabicLessons } from "./arabic-archive.mjs";

const arabic = /[\u0621-\u064A]/u;
test("every archive entry has an Arabic title bound to its stable lesson ID", () => {
  assert.deepEqual(Object.keys(arabicLessonTitles).sort(), library.map(x=>x.id).sort());
  for (const entry of library) {
    assert.match(arabicLessonTitles[entry.id], arabic, entry.id);
    const defensive = replacementFor(entry.id);
    if (defensive) assert.equal(arabicLessonTitles[entry.id], defensive.title.ar);
  }
  assert.match(arabicLessonTitles["einstieg-2-1"], /النسخ واللصق/);
  assert.match(arabicLessonTitles["einstieg-1-2"], /سرعة/);
});
test("all text runs in a fully translated current reading edition have Arabic or are language-neutral", () => {
  function ids(x) { return Number.isInteger(x) ? [x] : Array.isArray(x) ? x.flatMap(ids) : []; }
  for(const id of completeArabicLessons) {
    const entry = library.find(row=>row.id === id);
    assert.ok(entry && !replacementFor(id),id);
    const pack = JSON.parse(readFileSync(new URL("./reading/" + entry.track + ".json", import.meta.url)));
    let quiz = 0;
    for(const block of pack.entries[id]) {
      if(block.question) {
        quiz++;
        assert.ok(block.correct >= 0 && block.correct < block.choices.length);
        const choices = block.choices.map(ch=>ids(ch).map(i=>arabicTextByLesson[id][pack.words[i][0]]).join(" "));
        assert.equal(new Set(choices).size, choices.length, id);
      }
      for(const i of [block.text,block.question,block.choices,block.explanation,block.check].flatMap(ids)) {
        const original = pack.words[i][0];
        const value = arabicTextByLesson[id][original];
        assert.ok(typeof value === "string" && value.trim(), id + ": " + original);
        if(/\p{L}/u.test(original)) assert.match(value,arabic);
      }
    }
    assert.ok(quiz>0,id);
  }
});
test("Arabic learning adaptations include teaching, distinct answer choices and explanations", () => {
  for(const [id,edition] of Object.entries(arabicEditions)) {
    assert.ok(library.some(row=>row.id === id && !replacementFor(id)),id);
    assert.match(edition.intro,arabic);
    assert.ok(edition.sections.some(s=>s.text && arabic.test(s.text)));
    assert.ok(edition.sections.some(s=>s.question && arabic.test(s.question)));
    for(const s of edition.sections.filter(s=>s.question)) {
      assert.equal(new Set(s.choices).size,s.choices.length);
      assert.ok(Number.isInteger(s.correct) && s.correct >= 0 && s.correct < s.choices.length,id);
      assert.match(s.explanation,arabic);
    }
  }
  const py=arabicEditions["py-0-1"].sections.find(s=>s.question?.includes('print("Shop")'));
  assert.equal(py.choices[py.correct],"Shop");
  const sh=arabicEditions["srv-0-1"].sections.find(s=>s.question && s.choices.includes("pwd"));
  assert.equal(sh.choices[sh.correct],"pwd");
  const binary=arabicEditions["machine-1-2"].sections.find(s=>s.question?.includes("110"));
  assert.equal(binary.choices[binary.correct],"6");
});
