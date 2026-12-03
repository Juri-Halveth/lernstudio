import test from "node:test";
import assert from "node:assert/strict";
import {createLearningShell} from "./linux-shell.mjs";
import {bash} from "./catalog/quest-bash.mjs";
import {QUEST_FRAMES} from "./quest-frames.mjs";
import {questCue} from "./quest-cues.mjs";

const steps = bash.stages.flatMap(stage => stage.steps);
const home = "/werkstatt";
const project = home + "/projekt";
const signal = project + "/signal";
const card = '{ "kanal": 2, "signal": "tztztz" }';
const answerFor = step => step.id === "bash-json" ? card : step.answer[0];

test("pwd reports location and ls lists the same named objects as Files", () => {
  const sh = createLearningShell();
  sh.enter("bash-location");
  assert.deepEqual(sh.run("pwd"),{kind:"command",cwd:home,nextCwd:home,command:"pwd",output:home,ok:true,meetsGoal:true});
  sh.enter("bash-list");
  assert.equal(sh.history.at(-1).command,"pwd");
  assert.equal(sh.run("ls").output,"eingang  projekt");
  assert.deepEqual(sh.list().map(entry=>entry.path),[home+"/eingang",project]);
  assert(sh.list(project));
  assert.equal(sh.cwd,home);
  const move = sh.run("cd projekt");
  assert.deepEqual([move.cwd,move.nextCwd,move.output,move.ok,move.meetsGoal],[home,project,"",true,false]);
  assert.equal(sh.run("ls").meetsGoal,false);
  assert.equal(sh.run("pwd").output,project);
  assert.equal(sh.run("cd ..").nextCwd,home);
  assert.equal(sh.run("ls").meetsGoal,true);
});

test("shell operations and file manager always share one filesystem", () => {
  const sh=createLearningShell({lang:"en"});
  sh.enter("bash-mkdir");
  assert.equal(sh.cwd,project);
  assert.equal(sh.history.at(-1).kind,"location");
  const creates=sh.run("mkdir signal");
  assert(creates.meetsGoal);
  assert(sh.list().some(item=>item.path===signal && item.type==="directory"));
  assert.equal(sh.run("mkdir signal").ok,false);
  sh.enter("bash-enter");
  assert(sh.run("cd ./signal/").meetsGoal);
  assert(sh.save("one file.txt","line 1\nline 2"));
  assert.deepEqual(sh.list(),[{name:"one file.txt",path:signal+"/one file.txt",type:"file"}]);
  assert.equal(sh.run('cat "one file.txt"').output,"line 1\nline 2");
  assert.equal(sh.run("touch 'one file.txt'").ok,true);
  assert.equal(sh.read("./one file.txt"),"line 1\nline 2");
  assert.equal(sh.run("cd 'one file.txt'").ok,false);
  assert.equal(sh.run("ls missing/../").ok,false);
  assert.equal(sh.run('cat "one file.txt/"').ok,false);
  assert.equal(sh.run("cd /").nextCwd,"/");
  assert.deepEqual(sh.list().map(item=>item.name),["werkstatt"]);
  assert.equal(sh.run("cd ~").nextCwd,home);
  assert.equal(sh.run("rmdir eingang").ok,false);
  assert.equal(sh.run("ls").output,"eingang  projekt");
});

test("a learner can recover from a file or directory created before mkdir signal", () => {
  for (const [early,repair] of [["touch signal","rm signal"],["mkdir signal","rmdir signal"]]) {
    const sh=createLearningShell();
    sh.enter("bash-list");
    assert(sh.run("cd projekt").ok);
    assert(sh.run(early).ok);
    sh.enter("bash-mkdir");
    const collision=sh.run("mkdir signal");
    assert.equal(collision.ok,false);
    assert(collision.output.includes(repair));
    assert(sh.run("help").output.includes("rm FILE"));
    assert(sh.run(repair).ok);
    assert.equal(sh.list().some(item=>item.name==="signal"),false);
    assert(sh.run("mkdir signal").meetsGoal);
    sh.enter("bash-enter");
    assert.equal(sh.run("rmdir signal").ok,false);
    assert(sh.run("cd signal").meetsGoal);
  }
});

test("rm removes only user-created files and preserves the course files after resume", () => {
  const answers=steps.slice(0,9).map(step=>({stepId:step.id,answer:answerFor(step),lang:"de"}));
  const sh=createLearningShell({answers});
  const paths=["signal.json","lesen.py","kanal.mjs","../ath/quest/animation.sh"];
  for (const path of paths) {
    const before=sh.read(path);
    assert(before);
    assert.equal(sh.run("rm "+path).ok,false);
    assert.equal(sh.read(path),before);
  }
  assert(sh.run('touch "own note"').ok);
  assert(sh.run('rm "own note"').ok);
  assert.equal(sh.read("own note"),null);
  assert.equal(sh.run("rm missing").ok,false);
  assert.equal(sh.run("rm ..").ok,false);
  assert.equal(sh.run("rm -r .").ok,false);
  assert(sh.run("ls").output.includes("signal.json"));
  sh.enter("bash-node-run");
  assert(sh.run("node kanal.mjs").meetsGoal);
});

test("every Bash lesson reconstructs from the accepted answers preceding it", () => {
  const answers=[];
  const live=createLearningShell();
  for(const step of steps) {
    const resumed=createLearningShell({answers,lang:"en"});
    for(const shell of [live,resumed]){
      shell.enter(step.id);
      assert.equal(shell.cwd,shell.locationFor(step.id));
      const value=answerFor(step);
      if(step.kind==="typing"){
        assert(shell.save(step.fileName,value));
        assert.equal(shell.read(step.fileName),value);
      }else{
        const result=shell.run(value);
        assert.equal(result.meetsGoal,true,step.id);
        assert.equal(result.output,step.id==="bash-read"?card:step.output);
      }
    }
    answers.push({stepId:step.id,answer:answerFor(step),lang:"de"});
  }
  assert.equal(steps.length,11);
  const restored=createLearningShell({answers});
  assert.equal(restored.read(signal+"/signal.json"),card);
  assert.equal(restored.history.at(-1).output,QUEST_FRAMES.join("\n"));
  assert.equal(restored.history.filter(row=>row.kind==="command").length,8);
  const incomplete=createLearningShell({answers:answers.slice(3)});
  assert.equal(incomplete.read(signal+"/signal.json"),null);
  assert.deepEqual(incomplete.history,[]);
});

test("each transfer card changes a single input and its expected answer matches the saved script", () => {
  for (const id of ["bash-python-run","bash-node-run"]) {
    const index=steps.findIndex(step=>step.id===id);
    const answers=steps.slice(0,index).map(step=>({stepId:step.id,answer:answerFor(step)}));
    for (const lang of ["de","en","ar","ru"]) {
      const {probe,correct,other,retry}=questCue(id,lang);
      const sh=createLearningShell({answers,lang});
      const before=JSON.parse(sh.read("signal.json"));
      assert.deepEqual(Object.keys(before).filter(key=>before[key]!==probe.card[key]),[probe.key]);
      assert.equal(other,sh.run(answerFor(steps[index])).output);
      assert(sh.save("signal.json",JSON.stringify(probe.card)));
      const result=sh.run(answerFor(steps[index]));
      assert(result.ok);
      assert.equal(result.output,correct);
      assert.notEqual(correct,other);
      assert(retry);
    }
  }
});

test("script output depends on the current signed-off exercise source and JSON data", () => {
  const answers=steps.slice(0,9).map(step=>({stepId:step.id,answer:answerFor(step),lang:"de"}));
  const sh=createLearningShell({answers});
  sh.enter("bash-node-run");
  assert(sh.save("signal.json",'{"signal":"example", "kanal":7}'));
  assert.equal(sh.run("python3 lesen.py").output,"example");
  const different=sh.run("node kanal.mjs");
  assert.equal(different.output,"7");
  assert.equal(different.meetsGoal,false);
  assert(sh.save("signal.json","{"));
  assert.equal(sh.run("node kanal.mjs").ok,false);
  assert(sh.save("signal.json",card));
  assert(sh.save("kanal.mjs","unexpected program"));
  assert.equal(sh.run("node kanal.mjs").ok,false);
  assert(sh.save("kanal.mjs",answerFor(steps[8])));
  assert(sh.run("node ./kanal.mjs").meetsGoal);
  sh.enter("bash-frames");
  assert.equal(sh.run("bash ath/quest/animation.sh --frames").output,QUEST_FRAMES.join("\n"));
});

test("unknown commands and unmodeled compound input have no simulated file effect", () => {
  for(const lang of ["de","en","ar","ru"]) {
    const sh=createLearningShell({lang});
    sh.enter("bash-location");
    const rows=["pwdd","pwd; cd projekt","mkdir test && cd test","x\npwd"];
    for(const cmd of rows) {
      const row=sh.run(cmd);
      assert.equal(row.ok,false);
      assert.equal(row.meetsGoal,false);
      assert(row.output);
      assert.equal(sh.cwd,home);
    }
    assert.equal(sh.list(home+"/test"),null);
    assert.equal(sh.run("help").ok,true);
    assert.equal(sh.run("clear").ok,true);
    assert.deepEqual(sh.history,[]);
    assert(sh.run("pwd").meetsGoal);
  }
});
