import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "./catalog/index.mjs";
import { arrival } from "./arrival.mjs";
import { practical } from "./practical.mjs";
import { gameExperiment } from "./game-experiment.mjs";

import { models, accepts } from "./workshop-models.mjs";

const games=[...lessons.filter(l=>!l.workshop),arrival,...practical];
const byId=new Map(games.flatMap(lesson=>lesson.questions.map(q=>[q.id,{id:lesson.id,q}])));

test("Every choice question supplies a localized, bounded experiment with distinguishable observations",()=>{
  for (const [questionId,{id,q}] of byId) {
    for (const lang of ["de","en","ar","ru"]) {
      const experiment=gameExperiment(id,q,lang);
      assert.ok(experiment.instruction.trim(),questionId);
      assert.ok(Number.isInteger(experiment.max)&&experiment.max>=1,questionId);
      const readings=new Set();
      for(let n=0;n<=experiment.max;n++) {
        const pair=experiment.sample(n);
        assert.equal(pair.length,2,questionId);
        assert.ok(pair.every(x=>typeof x==="string" || Number.isFinite(x)),questionId);
        readings.add(JSON.stringify(pair));
      }
      assert.ok(readings.size>=2,questionId);
    }
  }
});

test("Each experiment requires a specific action and each transfer requires an integer",()=>{
  const moves={"area":[[0,5]],"binary":[0,1,3],"percent":[[0,25]],"interval":[[0,14],[1,12]],"rotation":[0,0,0,0],"distance":[2,3],"arrays":[1,3],"time":[[0,3]],"sets":[0,3,4],"paths":[0,0,0],"bytes":[1],"query":[[0,5]],"joker":[0,1,2]};
  assert.deepEqual(Object.keys(models).sort(),Object.keys(moves).sort());
  for(const lesson of lessons.filter(l=>l.workshop)){
    const m=models[lesson.id],q=lesson.questions[0];
    let state=m.initial;
    for(const action of moves[lesson.id]){
      assert.equal(m.solved(state),false,lesson.id);
      const old=m.read(state);
      state=m.move(state,...(Array.isArray(action)?action:[action]));
      assert.notDeepEqual(m.read(state),old,lesson.id);
    }
    assert.equal(m.solved(state),true,lesson.id);
    for(const bad of [""," ",String(q.answer+1),q.answer+".0",q.answer+"e0","0x20"])assert.equal(accepts(q,bad),false,q.id);
    assert.ok(accepts(q," "+q.answer+" "));
  }
  assert.ok(accepts({answer:-3},"−٣"));
});

test("Model probes reuse the geometry, percentage and scale behavior of the original tasks",()=>{
  const at=(qid,n)=>{const {id,q}=byId.get(qid);return gameExperiment(id,q,"de").sample(n);};
  assert.deepEqual(at("lab-endeck-projection",6),["t = 6/6","XY: 1 · XYZ: 4"]);
  assert.deepEqual(at("lab-endeck-merge",2),["t = 2/3","XYZ: 2"]);
  assert.deepEqual(at("lab-exact-percent-kernel-01",2),["3 × 33.33 %","100 % − Σ = 0.01 %"]);
  assert.equal(at("botany-1",0)[1],at("botany-1",2)[1]);
  assert.equal(at("botany-3",2)[1],"50 µm");
});
