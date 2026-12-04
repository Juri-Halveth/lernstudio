import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { mountRustDesk, validRustReceipt } from "./rust-desk.mjs";

function openDesk(lang, completed = []) {
  const dom = new JSDOM("<main></main>");
  const doc = dom.window.document;
  function el(tag, attrs, ...children) {
    const node = doc.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (value == null) continue;
      if (name === "click") node.addEventListener("click", value);
      else node.setAttribute(name, value);
    }
    node.append(...children.flat(Infinity).filter(child => child != null));
    return node;
  }
  const host = doc.querySelector("main"), saved = [];
  const ctx = mountRustDesk(host, { el, lang, read: () => ({completed}), write: receipt => saved.push(receipt) });
  const scene = host.querySelector(".rust-desk");
  const find = role => scene.querySelector('[data-rust="' + role + '"]');
  function enter(role, value, touch = false) {
    const input = find(role);
    assert.ok(input, role + " at " + scene.dataset.case);
    assert.equal(doc.activeElement, input);
    input.value = value;
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    if (touch) find("submit").click();
    else input.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  }
  return { host, ctx, saved, scene, find, enter, click: role => find(role).click(),
    close() { ctx.dispose(); assert.equal(host.querySelector(".rust-desk"), null); dom.window.close(); } };
}

test("the museum terminal needs a typed Cargo command and preserves the resulting transcript", () => {
  const d = openDesk("de");
  try {
    assert.equal(d.scene.dataset.phase, "demo");
    assert.equal(d.find("command").value, "");
    assert.equal(d.find("submit").disabled, true);
    d.click("submit");
    assert.equal(d.find("stdout"), null);
    const terminal = d.scene.querySelector(".rust-demo-terminal");
    d.enter("command", "cargo build", true);
    assert.equal(d.scene.dataset.phase, "demo");
    assert.equal(d.find("command").getAttribute("aria-invalid"), "true");
    assert.match(d.ctx().attempt, /\$ cargo build/);
    assert.equal(d.find("stdout"), null);
    d.enter("command", "cargo  run");
    assert.equal(d.scene.dataset.phase, "demo-result");
    assert.equal(d.find("history").parentNode, terminal);
    assert.equal(d.find("stdout").parentNode, terminal);
    assert.equal(d.find("stdout").textContent, "HALLO\n");
    assert.match(d.ctx().attempt, /\$ cargo  run\nHALLO/);
    assert.deepEqual(d.saved, []);
  } finally { d.close(); }
});

const words = {
  de: ["Datei", "abgelehnt", "dieselbe", "neu", "Fehler"],
  en: ["File", "rejected", "same", "new", "error"],
  ar: ["ملف", "مرفوض", "نفسه", "جديد", "خطأ"],
  ru: ["Файл", "отклонено", "прежняя", "новая", "ошибка"]
};

for (const [lang, [file, rejected, same, fresh, error]] of Object.entries(words)) {
  test("all eleven cases need their command, edits and typed prediction in " + lang, () => {
    const d = openDesk(lang);
    const stages = [
      {lesson: 1, cases: [["check","check","0"], ["build","build",file], ["run-HALLO","run","HALLO"], ["run-MOND","run","MOND","MOND"]]},
      {lesson: 2, cases: [["immutable","run",rejected], ["mut","run",same,"let mut"], ["shadowing","run",fresh,"let","let count"]]},
      {lesson: 3, cases: [["u8-255","run","255"], ["u8-256","run",error,"256"], ["u16-256","run",lang === "ar" ? "٢٥٦" : "256","u16"], ["u16-255","run","255","255"]]}
    ];
    try {
      d.enter("command", "cargo run");
      d.click("investigate");
      for (const {lesson,cases} of stages) {
        for (const [id,cmd,answer,firstEdit,secondEdit] of cases) {
          assert.equal(d.scene.dataset.case, id);
          assert.equal(d.scene.dataset.phase, "act");
          if (firstEdit) {
            assert.equal(d.find("submit").disabled, true);
            d.enter("edit", "X");
            assert.equal(d.scene.dataset.phase, "act");
            assert.match(d.ctx().attempt, /X/);
            d.enter("edit", firstEdit, true);
            if (secondEdit) {
              assert.equal(d.scene.dataset.phase, "edit-again");
              d.enter("edit", secondEdit);
            }
            assert.equal(d.scene.dataset.phase, "command");
          }
          assert.equal(d.find("command").value, "");
          d.enter("command", "cargo " + cmd);
          assert.equal(d.scene.dataset.phase, "predict");
          assert.equal(d.find("predict").value, "");
          d.click("submit");
          assert.equal(d.scene.dataset.phase, "predict");
          if (id === "check") {
            d.enter("predict", "???");
            assert.equal(d.scene.dataset.phase, "predict");
            d.enter("predict", "1");
            assert.equal(d.find("result").dataset.correct, "false");
            assert.equal(d.find("continue"), null);
            d.click("retry");
          }
          d.enter("predict", " " + answer + " ", true);
          assert.equal(d.find("result").dataset.correct, "true", id);
          d.click("continue");
        }
        assert.equal(d.scene.dataset.phase, "complete");
        assert.equal(d.saved.length, lesson);
        assert.equal(validRustReceipt(d.saved.at(-1).completed.at(-1)), true);
        if (lesson < 3) d.click("next");
      }
      const receipts = d.saved.at(-1).completed;
      assert.deepEqual(receipts.map(r => r.answers.length), [4,3,4]);
      const resumed = openDesk(lang, receipts);
      try {
        assert.equal(resumed.scene.dataset.phase, "complete");
        resumed.click("material");
        assert.ok(resumed.find("setup"));
        assert.equal(resumed.find("download"), null);
        resumed.click("transfer-next");
        assert.equal(resumed.find("download").getAttribute("download"), "main.rs");
        assert.match(decodeURIComponent(resumed.find("download").href), /let samples: u16 = 255/);
        resumed.click("transfer-next");
        assert.equal(resumed.find("local-command").textContent, "cargo run --offline");
        assert.equal(resumed.find("expected-local").textContent, "255");
        resumed.find("review-menu").click();
        resumed.find("repeat").click();
        assert.equal(resumed.scene.dataset.phase, "demo");
        assert.deepEqual(resumed.saved, []);
      } finally { resumed.close(); }
    } finally { d.close(); }
  });
}
