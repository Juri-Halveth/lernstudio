import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {workbenchRecords} from "./workbench-records.mjs";
import {inventoryCases} from "./inventar-aufgaben.mjs";

test("the distributed inventory rule and downloads match the tested teaching edition", async () => {
  const hashes = {
    "inventar-regel.mjs": "490c2feb2d5af772919b3da078bd979556173a987c09b1e42907d594c52015d5",
    "inventar-quellen/transfer.rs": "8772babc3847d93abc5d5277f636544affce73d30c62ef0e49fd5cf38342f3cf",
    "inventar-quellen/Transfer.swift": "234ce3176fb517e16bcc245adf66b2ce6154ed960d5aba8570e44746a6fa5b60",
    "inventar-quellen/Transfer.kt": "8669306890a01fbe5c705987c27aa3b7e45068d3b026e6d0c6a1aba78614570b",
    "inventar-quellen/Transfer.lean": "09f834ac054094a1d9e5ee316ebc76a4d58dedd1c28c5170b29653bba137a8a4"
  };
  for (const [file, hash] of Object.entries(hashes)) {
    const bytes = await readFile(new URL(file, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), hash, file);
  }
});

test("the inventory skill checks both predictions, including the accepted zero transfer",()=>{
  const answers=[["8",true],["8",false],["18446744073709551615",false],["8",true]];
  const cases=inventoryCases.map(([a,b,amount],i)=>({a,b,amount,predictedB:answers[i][0],predictedAccepted:answers[i][1]}));
  const key="lab/inventar-v1";
  assert.equal(workbenchRecords.entryForAttempt(key),"lab/inventar");
  assert.equal(workbenchRecords.validEvidence("inventar-v1",[{cases}]),true);
  for (const invalid of [cases.slice(0,3),[...cases].reverse(),cases.map((row,index)=>index===3 ? {...row,predictedAccepted:false} : row),
    cases.map((row,index)=>index===2 ? {...row,predictedB:"18446744073709551616"} : row)]) {
    assert.equal(workbenchRecords.validAttempt(key,{cases:invalid}),false);
  }
});

test("the first Python exercise resumes only a bounded, internally consistent attempt",()=>{
  const key="python/py-0-1-v1";
  assert.equal(workbenchRecords.entryForAttempt(key),"read/py-0-1");
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")',passed:true}),true);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Start")',passed:false}),true);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Start")',passed:true}),false);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")\n',passed:true}),false);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")\n',passed:false}),true);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")\t',passed:true}),true);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")\u0001',passed:false}),false);
  assert.equal(workbenchRecords.validAttempt(key,{source:'print("Hallo Welt")',passed:true,extra:1}),false);
});
