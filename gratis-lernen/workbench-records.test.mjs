import test from "node:test";
import assert from "node:assert/strict";
import {workbenchRecords} from "./workbench-records.mjs";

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
