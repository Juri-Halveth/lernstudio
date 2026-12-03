import assert from "node:assert/strict";
import test from "node:test";
import { library, replacementFor } from "./catalog/index.mjs";
import { JSDOM } from "jsdom";
import { mountModelView, readingModel, modelPrediction } from "./reading-models.mjs";

const witnesses = {
  "click-rate": {views:200,clicks:8},
  contribution: {price:12,cost:4,ad:3},
  "break-even": {units:4,price:9},
  "ad-return": {spend:30,revenue:90},
  funnel: {basket:50,orders:10},
  "bit-counter": {four:1,two:1,one:0},
  "memory-address": {address:2,value:6},
  "binary-logic": {left:1,right:0},
  "dice-pairs": {sum:8,guess:5},
  discount: {base:60,off:20},
  "task-board": {water:1,list:0,tidy:1},
  "number-line": {start:9,move:-4},
  bundles: {boxes:4,each:6},
  "grid-index": {row:3,col:2},
  "quiz-score": {right:6,wrong:2}
};

const dicePairs = [];
for (let red=1; red<=6; red++) {
  for (let blue=1; blue<=6; blue++) dicePairs.push([red,blue]);
}
const targets = {
  "click-rate": v => v.clicks / v.views === 0.04,
  contribution: v => v.price === v.cost + v.ad + 5,
  "break-even": v => v.units * v.price === 24 + v.units * 3,
  "ad-return": v => v.revenue / v.spend === 3,
  funnel: v => v.basket / 100 === 0.5 && v.orders / v.basket === 0.2,
  "bit-counter": v => [v.four,v.two,v.one].join("") === (6).toString(2),
  "memory-address": v => {
    const cells = [4,7,2,9];
    cells[v.address] = v.value;
    return cells.join(",") === "4,7,6,9";
  },
  "binary-logic": v => Boolean(v.left) !== Boolean(v.right),
  "dice-pairs": v => v.sum === 8 && dicePairs.filter(([red,blue]) => red + blue === v.sum).length === v.guess,
  discount: v => v.base - v.base * v.off / 100 === 48,
  "task-board": v => Object.keys(v).filter(id => v[id] === 0).join(",") === "list",
  "number-line": v => v.move < 0 && v.start - 5 === -v.move,
  bundles: v => 24 / v.boxes === v.each,
  "grid-index": v => [[0,1,2],[3,4,5],[6,7,8]][v.row-1][v.col-1] === 7,
  "quiz-score": v => v.right === 3 * v.wrong
};

function* states(parameters, values={}) {
  if (!parameters.length) {yield values;return;}
  const [parameter,...rest] = parameters;
  for (let n=parameter.min;n<=parameter.max;n+=parameter.step) {
    yield* states(rest,{...values,[parameter.id]:n});
  }
}

test("each solved instrument produces a one-input prediction with distinct visible answers in every language",()=>{
  const checked=new Set();
  for (const entry of library) {
    const key=readingModel(entry,"de")?.key;
    if (!key || checked.has(key)) continue;
    checked.add(key);
    for (const lang of ["de","en","ar","ru"]) {
      const model=readingModel(entry,lang);
      for (const values of states(model.parameters)) {
        if (!model.evaluate(values).correct) continue;
        const q=modelPrediction(model,values);
        assert.ok(q,key+" needs a transfer from "+JSON.stringify(values));
        assert.equal(q.baseline,model.evaluate(values).display);
        assert.equal(q.after,model.evaluate({...values,[q.parameter.id]:q.to}).display);
        assert.notEqual(q.baseline,q.after);
        assert.equal(new Set(q.choices).size,q.choices.length);
        assert.ok(q.choices.includes(q.after) && q.choices.includes(q.baseline));
      }
    }
  }
  assert.equal(checked.size,15);
});

test("all bound lessons offer reachable non-initial targets and translated UI in all four languages", () => {
  const keys = new Set();
  for (const entry of library) {
    const reference = readingModel(entry,"de");
    if (!reference) continue;
    assert.equal(replacementFor(entry.id),null,"a defensive edition needs its own binding: "+entry.id);
    keys.add(reference.key);
    for (const lang of ["de","en","ar","ru"]) {
      const m = readingModel(entry,lang);
      assert.ok(m.prompt && m.explanation && m.outputLabel && m.parameters.every(p=>p.label),entry.id);
      const initial = Object.fromEntries(m.parameters.map(p=>[p.id,p.initial]));
      assert.equal(m.evaluate(initial).correct,false,entry.id);
      assert.ok(m.evaluate(witnesses[m.key]).correct,entry.id);
      assert.notEqual(m.evaluate(initial).display,m.evaluate(witnesses[m.key]).display,entry.id);
      assert.equal(m.evaluate({}).correct,false);
      assert.equal(m.evaluate({...witnesses[m.key],[m.parameters[0].id]:NaN}).correct,false);
    }
  }
  assert.deepEqual([...keys].sort(),Object.keys(witnesses).sort());
  assert.equal(readingModel({id:"seo-1-2"},"de"),null);
  assert.equal(readingModel({id:"seo-1-3"},"invalid"),null);
});

test("each unique model agrees with a separate target check for every permitted input tuple", () => {
  const checked = new Set();
  for (const entry of library) {
    const m = readingModel(entry,"en");
    if (!m || checked.has(m.key)) continue;
    for (const v of states(m.parameters)) {
      const result = m.evaluate(v);
      assert.equal(result.correct,targets[m.key](v),m.key+" "+JSON.stringify(v));
      assert.ok(result.display && !/NaN|undefined|Infinity/.test(result.display));
    }
    checked.add(m.key);
  }
  assert.equal(checked.size,Object.keys(targets).length);
});

test("every model redraws the existing scene at its verified target", t => {
  const dom = new JSDOM("<main></main>");
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  const create = (tag,attrs,...children) => {
    const node=doc.createElement(tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    node.append(...children.flat(Infinity));
    return node;
  };
  const host=doc.querySelector("main");
  const checked=new Set();
  for (const entry of library) {
    const model=readingModel(entry,"ar");
    if (!model || checked.has(model.key)) continue;
    const draw=mountModelView(create,host,model,"ar");
    const initial=Object.fromEntries(model.parameters.map(p=>[p.id,p.initial]));
    draw(initial);
    const before=host.innerHTML;
    draw(witnesses[model.key]);
    assert.equal(host.childElementCount,1);
    assert.notEqual(host.innerHTML,before,model.key);
    draw(initial);
    assert.equal(host.innerHTML,before,model.key);
    checked.add(model.key);
  }
  assert.equal(checked.size,Object.keys(witnesses).length);
});
