import test from "node:test";
import assert from "node:assert/strict";
import {evaluatePythonExercise,pythonDeskCopy} from "./python-desk.mjs";

test("the first Python task models one print call and checks the exact output",()=>{
  assert.deepEqual(evaluatePythonExercise('print("Hallo Welt")'),{passed:true,code:"PASSED",output:"Hallo Welt\n"});
  assert.deepEqual(evaluatePythonExercise("print ('Hallo Welt')"),{passed:true,code:"PASSED",output:"Hallo Welt\n"});
  assert.deepEqual(evaluatePythonExercise('print("Hallo")'),{passed:false,code:"WRONG_OUTPUT",output:"Hallo\n"});
  assert.deepEqual(evaluatePythonExercise('print(" Hallo Welt")'),{passed:false,code:"WRONG_OUTPUT",output:" Hallo Welt\n"});
  assert.deepEqual(evaluatePythonExercise("print('A \"quote\"')"),{passed:false,code:"WRONG_OUTPUT",output:'A "quote"\n'});
});

test("syntax and exercise limits give distinct bounded results",()=>{
  const cases=[
    ["", "EMPTY"],
    ["print(\"Hallo Welt\")\nprint(\"again\")", "MULTILINE"],
    ["open('secret')", "COMMAND"],
    ["printable('Hallo Welt')", "COMMAND"],
    ["print 'Hallo Welt'", "OPEN_PAREN"],
    ["print(Hallo Welt)", "QUOTE"],
    ["print(\"Hallo Welt)", "UNCLOSED_STRING"],
    ["print(\"Hallo\\nWelt\")", "ESCAPE_UNSUPPORTED"],
    ["print(\"Hallo Welt\"", "CLOSE_PAREN"],
    ["print(\"Hallo Welt\",\"again\")", "ONE_STRING"],
    ["print(\"Hallo Welt\");doSomething()", "EXTRA_CODE"],
    ["a".repeat(121), "TOO_LONG"]
  ];
  for(const [source,code] of cases){
    const result=evaluatePythonExercise(source);
    assert.equal(result.code,code,source);
    assert.equal(result.passed,false,source);
    assert.equal(result.output,"",source);
  }
});

test("untrusted learner text is parsed as data and never evaluated",()=>{
  globalThis.__pythonDeskSentinel=0;
  try{
    const result=evaluatePythonExercise('globalThis.__pythonDeskSentinel=1;print("Hallo Welt")');
    assert.equal(result.code,"COMMAND");
    assert.equal(globalThis.__pythonDeskSentinel,0);
  }finally{delete globalThis.__pythonDeskSentinel;}
});

test("all four language editions label the exercise as a limited local model",()=>{
  for(const lang of ["de","en","ar","ru"]){
    const copy=pythonDeskCopy(lang);
    assert.ok(copy.title&&copy.run&&copy.scope&&copy.PASSED&&copy.WRONG_OUTPUT,lang);
    assert.match(copy.scope,/print\(/,lang);
  }
});
