import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { arrival } from "./arrival.mjs";
import { library, replacementFor } from "./catalog/index.mjs";
const require=createRequire(import.meta.url);
const map=JSON.parse(readFileSync(new URL("./migration-map.json",import.meta.url),"utf8"));
test("All current lessons and alternate editions have the intended route",()=>{
  assert.equal(map.lessons.length,733);
  assert.equal(new Set(map.lessons.map(row=>row.id)).size,733);
  const packs=new Map();
  for(const entry of library){
    const row=map.lessons.find(item=>item.id===entry.id);
    assert.equal(row.route,"#read/"+encodeURIComponent(entry.id));
    if(replacementFor(entry.id))assert.equal(row.edition,"defensive");
    else{
      if(!packs.has(entry.track))packs.set(entry.track,JSON.parse(readFileSync(new URL("./reading/"+entry.track+".json",import.meta.url),"utf8")).entries);
      const contents=packs.get(entry.track);
      assert.ok(contents[entry.id]?.length);
      if(entry.variant)assert.ok(contents[entry.id+"/portal"]?.length);
    }
    assert.equal(Boolean(row.portalRoute),Boolean(entry.variant));
  }
  assert.equal(map.parents.length,18);
  assert.equal(map.recipes.length,75);
  assert.equal(map.research.length,31);
});
test("Arrival choices in four languages keep the outcomes of every original station",()=>{
  const model=require("../expedition.js");
  assert.equal(map.arrival.length,model.stations.length);
  model.stations.forEach((s,i)=>{
    const question=arrival.questions[i];
    for(const lang of ["de","en","ar","ru"])assert.ok(question.prompt[lang] && question.explanation[lang] && question.choices.every(c=>c[lang]));
    s.choices.forEach((choice,n)=>assert.equal(n===question.correct,model.evaluate(s.id,choice.id).correct));
  });
});
