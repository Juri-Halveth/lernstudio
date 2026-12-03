import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "./catalog/index.mjs";
import { arrival } from "./arrival.mjs";
import { practical } from "./practical.mjs";
import { gameExperiment } from "./game-experiment.mjs";

const games=[...lessons,arrival,...practical];
const byId=new Map(games.flatMap(lesson=>lesson.questions.map(q=>[q.id,{id:lesson.id,q}])));

test("Every playable question supplies a localized, bounded experiment with distinguishable observations",()=>{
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

test("Calculated measurements retain the answer of the individual numeric question",()=>{
  const numberOf=v=>Number(String(v).split(" ")[0]);
  for(const {id,q} of byId.values()) {
    if(!q.params || id==="interval") continue;
    const trial=gameExperiment(id,q,"en");
    const at=i=>trial.sample(i)[1];
    let actual;
    switch(id) {
      case "binary":case "percent":case "area":case "distance":case "sets":actual=Number(at(trial.max));break;
      case "arrays":actual=Number(at(q.params.position).split("=")[1]);break;
      case "bytes":actual=numberOf(at(trial.max));break;
      case "paths":actual=Math.min(...[0,1].map(n=>numberOf(at(n).split("= ")[1])));break;
      case "joker":actual=[0,1].reduce((sum,n)=>sum+Number(at(n).split("= ")[1]),0);break;
      case "rotation":actual=at(trial.max);break;
      case "time":assert.equal(numberOf(at(trial.max)),q.params.distance);actual=trial.max;break;
      case "query":assert.ok(numberOf(at(trial.max))>=q.params.count);assert.ok(numberOf(at(trial.max-1))<q.params.count);actual=trial.max;break;
      default:assert.fail("Unknown numerical model "+id);
    }
    assert.equal(actual,Number(q.choices[q.correct].en),q.id);
  }
  for(const q of games.find(g=>g.id==="interval").questions) {
    const trial=gameExperiment("interval",q,"en"), signs=[];
    for(let n=0;n<=trial.max;n++)signs.push(Number(trial.sample(n)[1].split(" = ")[1])>0);
    const verdict=signs.every(Boolean)?"Forced":signs.some(Boolean)?"Possible, undecided":"Impossible";
    assert.equal(q.choices[q.correct].en,verdict,q.id);
  }
});

test("Model probes reuse the geometry, percentage and scale behavior of the original tasks",()=>{
  const at=(qid,n)=>{const {id,q}=byId.get(qid);return gameExperiment(id,q,"de").sample(n);};
  assert.deepEqual(at("lab-endeck-projection",6),["t = 6/6","XY: 1 · XYZ: 4"]);
  assert.deepEqual(at("lab-endeck-merge",2),["t = 2/3","XYZ: 2"]);
  assert.deepEqual(at("lab-exact-percent-kernel-01",2),["3 × 33.33 %","100 % − Σ = 0.01 %"]);
  assert.equal(at("botany-1",0)[1],at("botany-1",2)[1]);
  assert.equal(at("botany-3",2)[1],"50 µm");
});
