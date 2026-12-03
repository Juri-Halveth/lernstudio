import {test} from "node:test";
import assert from "node:assert/strict";
import {subjects,labEntries,searchMatches,promptText} from "./campus-tools.mjs";
import {bestScore,conflictingPair} from "./question-desk.mjs";
test("subject searches reach each lab in all four languages",()=>{
  for(const [id,index] of [["biology",0],["physics",1],["math",2]])
    subjects[id].title.forEach((name,n)=>assert.equal(searchMatches(labEntries[index],name,["de","en","ar","ru"][n]),true));
});
test("copying uses only the visible task and the selected attempt",()=>{
  const context={task:"Was verändert sich?",attempt:"a = 1",answer:"INTERNAL",note:"PRIVATE"};
  for(const lang of ["de","en","ar","ru"]){
    const text=promptText(lang,"Parabel",context,true);
    assert.ok(text.includes(context.task)&&text.includes(context.attempt));
    assert.ok(!text.includes("PRIVATE")&&!text.includes("INTERNAL"));
    assert.ok(!promptText(lang,"Parabel",context,false).includes(context.attempt));
  }
});
test("the 16 worlds reproduce the budget experiment for every available pair",()=>{
  for(const [observations,score] of [[[],8],[["A"],8],[["B"],8],[["C"],12],[["A","B"],16],[["A","C"],12],[["B","C"],12]]){
    assert.equal(bestScore(observations),score);
    const pair=conflictingPair(observations);
    if(score===16) assert.equal(pair,null);
    else {
      const [first,second]=pair;
      assert.notEqual(first.Y,second.Y);
      for (const sensor of observations) assert.equal(first[sensor],second[sensor]);
    }
  }
});
