import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {JSDOM} from "jsdom";
import {library, replacementFor} from "./catalog/index.mjs";
import {arabicEditions} from "./arabic-archive.mjs";
import {label} from "./copy.mjs";
import {createProfile} from "./profile.mjs";
import {workbenchRecords} from "./workbench-records.mjs";
import {mountQuestReader, projectReadingBlocks} from "./quest-reader.mjs";

const packs = new Map();
function pack(track) {
  if (!packs.has(track)) packs.set(track, JSON.parse(readFileSync(new URL("./reading/" + track + ".json", import.meta.url))));
  return packs.get(track);
}

test("the archive preserves every text run, example, checklist, plot and question in source order", () => {
  for (const entry of library) {
    const defensive = replacementFor(entry.id);
    if (defensive) {
      assert.ok(defensive.questions.length, entry.id);
      continue;
    }
    const data = pack(entry.track);
    for (const id of [entry.id, ...(entry.variant ? [entry.id + "/portal"] : [])]) {
      const blocks = data.entries[id];
      assert.ok(blocks.length, id);
      const pages = projectReadingBlocks(blocks, data.words);
      assert.deepEqual([...new Set(pages.map(page => page.sourceIndex))], blocks.map((_, i) => i), id);
      for (const [i, source] of blocks.entries()) {
        const group = pages.filter(page => page.sourceIndex === i);
        if (source.text) {
          assert.deepEqual(group.flatMap(({block}, j) => j ? ["\n", ...block.text] : block.text), source.text, id);
        } else {
          assert.equal(group.length, 1, id);
          assert.equal(group[0].block, source, id);
        }
      }
    }
  }
});

for (const [id, lang] of [["atelier-3-denken", "de"], ["einstieg-0-1", "ar"]]) {
  test("one visible station and original quiz receipts for " + id + " in " + lang, async t => {
    const dom = new JSDOM("<main></main>", {url:"https://lesson.invalid/"});
    t.after(() => dom.window.close());
    t.mock.method(globalThis, "fetch", async url => ({ok:true, json:async () => JSON.parse(readFileSync(url, "utf8"))}));
    const doc = dom.window.document;
    function el(tag, attrs, ...children) {
      const node = doc.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
      node.append(...children);
      return node;
    }
    const button = (text, fn, cls) => {
      const node = el("button", {type:"button", class:cls || "button"}, text);
      node.addEventListener("click", fn);
      return node;
    };
    const entry = library.find(row => row.id === id);
    const profileOptions = {storage:dom.window.localStorage, workbench:workbenchRecords,
      lessonRequirements:[{id:"read/" + id, required:[id]}]};
    let profile = createProfile(profileOptions);
    const original = lang === "ar" ? [{text:true}, ...arabicEditions[id].sections] : pack(entry.track).entries[id];
    const questions = original.flatMap((block, i) => block.question ? [{i, correct:block.correct}] : []);
    assert.ok(questions.length);
    const quizKey = i => "quiz/" + id + "-" + i + (lang === "ar" ? "-arabic" : "") + "-v1";
    const first = questions[0];
    const oldWrong = (first.correct + 1) % original[first.i].choices.length;
    if(lang==="de") profile.saveAttempt(quizKey(first.i), {answer:null, wrong:[oldWrong]});
    let dispose, select, steps;
    async function open() {
      dispose = mountQuestReader(doc.querySelector("main"), entry, undefined, {el, button, lang, profile,
        local:field => field[lang] || field.de, t:key => label(key, lang),
        link:(text, href, cls) => el("a", {href, class:cls}, text)});
      await new Promise(resolve => setImmediate(resolve));
      select = doc.querySelector(".reader-station-select");
      steps = [...doc.querySelectorAll(".lesson-step")];
    }
    await open();
    assert.equal(doc.querySelector(".library-console").dir, lang === "ar" ? "rtl" : "ltr");
    assert.equal(select.options.length, lang==="de"?2:1);
    if (lang === "de") assert.ok(steps.length > original.length);
    if (lang === "ar") assert.match(steps[0].textContent, /[\u0621-\u064A]/u);
    function jump(index) {
      select.value = String(index);
      select.dispatchEvent(new dom.window.Event("change"));
      assert.deepEqual(steps.filter(step => !step.hidden), [steps[index]]);
    }
    const next = () => doc.querySelector(".lesson-step-nav button:nth-last-child(3)");
    const finish = () => doc.querySelector(".lesson-step-nav button:nth-last-child(2)");
    if(lang==="de"){
      const historical=steps.findIndex(step=>Number(step.dataset.sourceBlock)===first.i);
      jump(historical);
      assert.equal(steps[historical].querySelectorAll(".choice")[oldWrong].disabled,true);
      jump(0);
    }
    for(let index=0;index<steps.length;index++){
      assert.deepEqual(steps.filter(step => !step.hidden), [steps[index]]);
      if(index===1){
        dispose();
        profile=createProfile(profileOptions);
        await open();
        assert.deepEqual(steps.filter(step => !step.hidden), [steps[index]]);
        assert.equal(profile.snapshot().credentials["read/"+id],undefined);
      }
      const question=questions.find(q=>q.i===Number(steps[index].dataset.sourceBlock));
      if(question){
        const options=steps[index].querySelectorAll(".choice");
        const wrong=(question.correct+1)%options.length;
        if(!options[wrong].disabled)options[wrong].click();
        assert.equal(next().disabled,true);
        next().click();
        assert.equal(steps[index].hidden,false);
        assert.equal(select.querySelector('option[value="'+(index+1)+'"]'),null);
        options[question.correct].click();
        assert.equal(profile.getAttempt(quizKey(question.i)).answer,question.correct);
      }
      if(index+1<steps.length){assert.equal(next().disabled,false);next().click();}
    }
    assert.equal(finish().disabled, false);
    finish().click();
    assert.ok(createProfile(profileOptions).snapshot().credentials["read/" + id]);
    dispose();
    profile=createProfile(profileOptions);
    await open();
    assert.equal(select.options.length,steps.length);
    jump(0);
    jump(steps.length-1);
    assert.equal(finish().disabled,true);
    dispose();
    assert.equal(doc.querySelector(".reader"), null);
  });
}
