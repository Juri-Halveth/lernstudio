import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { library } from './index.mjs';
import { QUEST_TRACK_IDS, getJourneyStages, getQuestCampaign, makeJourneySchedule, checkQuestStep } from './quests.mjs';
import { COURSE_STAGES } from './course.mjs';
import { computerPractice } from './praxis-computer.mjs';
import { otherPractice } from './praxis-weitere.mjs';

test('every interactive task has an actionable local practice in each course language', () => {
  for (const lang of ['de','en','ar','ru']) {
    const questIds = QUEST_TRACK_IDS.flatMap(track => getQuestCampaign(track,lang).stages.flatMap(stage => stage.steps.map(step => step.id)));
    const ids = [...questIds,...COURSE_STAGES.flatMap(stage => stage.lessons.map(step => step.id))];
    for (const id of ids) {
      const guide = computerPractice(id,lang) ?? otherPractice(id,lang);
      assert.ok(guide?.why.trim(),id+' '+lang);
      if (guide.devices) assert.equal(guide.steps.length,0);
      for (const device of guide.devices ?? [null]) {
        const {steps} = computerPractice(id,lang,device) ?? guide;
        assert.equal(steps.length,2,id+' '+lang+' '+device);
        assert.ok(steps.every(instruction => instruction.trim()),id);
        assert.notEqual(steps[0],steps[1]);
      }
    }
    assert.deepEqual(computerPractice('computer-scale',lang).devices,['windows','mac','linux','android','iphone']);
  }
});
import { QUEST_FRAMES } from '../quest-frames.mjs';
import { cameraAt, createFlightPlan, flightShot } from '../quest-flight-scene.mjs';

test('the flight follows a continuous curved approach from space into the classroom', () => {
  for (const aspect of [360/820, 1200/880]) {
    const path = Array.from({length:101},(_,index) => cameraAt(index/100,aspect));
    for (const pose of path) {
      for (const vector of [pose.eye,pose.target]) {
        assert.equal(vector.length,3);
        assert(vector.every(Number.isFinite));
      }
      assert(pose.fov > 0 && pose.fov < 180);
    }
    const distance = (a,b) => Math.hypot(...a.map((value,i)=>value-b[i]));
    const segments = path.slice(1).map((current,i)=>distance(current.eye,path[i].eye));
    const length = segments.reduce((total,x)=>total+x,0);
    const chord = distance(path[0].eye,path.at(-1).eye);
    assert(length > chord * 1.01, 'The orbit changes direction');
    assert(Math.max(...segments) < length*.12, 'A sampled frame jumps between locations');
    const crossing = path.findIndex(pose=>pose.eye[2]<7);
    assert(crossing>0,'The flight enters through the front face at z=7');
    for (const {eye:[x,y,z]} of path.slice(crossing)) {
      assert(x>3.2 && x<12.8 && y>-2.54 && y<2.99 && z>-5.5 && z<7,
        'The camera stays inside the teaching bay after crossing its sill');
    }
  }
  const shots = Array.from({length:101},(_,i)=>flightShot(i/100));
  assert.deepEqual([...new Set(shots)],['exterior','orbit','approach','threshold','classroom']);
});

test('four landed checkpoints approach the same target without replaying the flight', () => {
  for (const aspect of [360/820, 1200/880]) {
    for (const direction of [-1, 0, 1]) {
      const poses = [0, 1, 2, 3].map(step => cameraAt(1, aspect, undefined, direction, step));
      const distances = poses.map(({eye, target}) => Math.hypot(...eye.map((value, i) => value - target[i])));
      for (let i=1; i<poses.length; i++) {
        assert.deepEqual(poses[i].target, poses[0].target);
        assert(distances[i] < distances[i-1] && distances[i] > 0);
      }
      assert.deepEqual(cameraAt(.6, aspect, undefined, direction, 3), cameraAt(.6, aspect, undefined, direction, 0));
    }
  }
});

test('each teaching stage has a distinct repeatable route through the clear opening', () => {
  const families=new Set();
  for (const track of [...QUEST_TRACK_IDS,'beobachtung']) {
    for (const [index,stage] of getJourneyStages(track).entries()) {
      const plan=createFlightPlan(track,{id:stage.id,index});
      assert(!families.has(plan.family), 'A taught stage repeated a flight: '+plan.family);
      families.add(plan.family);
      assert.deepEqual(plan,createFlightPlan(track,{id:stage.id,index}));
      for(const aspect of [360/820,4/3,21/9]){
        let crossed=false;
        for(let i=0;i<=200;i++){
          const [x,y,z]=cameraAt(i/200,aspect,plan).eye;
          assert([x,y,z].every(Number.isFinite));
          if(z>7.55)continue;
          if(z>=6.5){
            crossed=true;
            assert(Math.abs(x-8)<1.6 && y<2.10 && y>-2.4,'Glass or frame approached on '+plan.key);
          }else{
            assert(crossed && x>3.2 && x<12.8 && y>-1.2 && y<2.9 && z>-5.5);
          }
        }
        assert(crossed);
        assert.deepEqual(cameraAt(1,aspect,plan),cameraAt(1,aspect));
        // Path knots are geometric positions. Sample actual elapsed time so a
        // change to the speed curve cannot move an abrupt join outside the test.
        const dt=plan.duration/1000; // milliseconds between samples
        let lastEye=cameraAt(0,aspect,plan).eye, lastVelocity;
        for(let i=1;i<=1000;i++){
          const eye=cameraAt(i/1000,aspect,plan).eye;
          const velocity=eye.map((coord,j)=>(coord-lastEye[j])*1000/dt); // metres per second
          if(lastVelocity){
            const change=Math.hypot(...velocity.map((v,j)=>v-lastVelocity[j]));
            assert(change<4,'Camera velocity jumps within '+dt+' ms on '+plan.key);
          }
          lastEye=eye;
          lastVelocity=velocity;
        }
      }
    }
  }
});

test('every approach launches promptly and glides to rest at the desk', () => {
  const distance = (a,b) => Math.hypot(...a.map((v,i)=>v-b[i]));
  for (const track of [...QUEST_TRACK_IDS,'beobachtung']) {
    for (const [index,stage] of getJourneyStages(track).entries()) {
      const plan=createFlightPlan(track,{id:stage.id,index});
      assert(plan.duration>=3500 && plan.duration<=5000,plan.key+' should land within five seconds');
      for (const aspect of [360/820,4/3,21/9]) {
        const poseAt = ms => cameraAt(ms/plan.duration,aspect,plan);
        const start = poseAt(0), afterLaunch = poseAt(450);
        assert(distance(start.eye,afterLaunch.eye)>3,plan.key+' should cover several metres during launch');

        // Walk towards touchdown in equal periods of wall-clock time, across all route lengths.
        const tail=[450,300,150,0].map(remaining=>poseAt(plan.duration-remaining));
        const travel=tail.slice(1).map((pose,i)=>distance(tail[i].eye,pose.eye));
        assert(travel[0]>travel[1] && travel[1]>travel[2] && travel[2]>0,
          plan.key+' should keep moving and slow across the last three 150 ms windows');
        assert(travel[2]<.25,plan.key+' should settle within a quarter metre in its last 150 ms');
        const docked=tail.at(-1);
        let previous=distance(tail[0].eye,docked.eye);
        for(let remaining=435;remaining>=0;remaining-=15){
          const current=distance(poseAt(plan.duration-remaining).eye,docked.eye);
          assert(current<=previous+1e-8,plan.key+' overshoots or oscillates during settling');
          previous=current;
        }
        const lastFrame=poseAt(plan.duration-1000/60);
        assert(distance(lastFrame.eye,docked.eye)<.003,plan.key+' is still moving at touchdown');
        assert(distance(lastFrame.target,docked.target)<.01,plan.key+' gaze jumps at touchdown');
        assert(Math.abs(lastFrame.fov-docked.fov)<.02 && Math.abs(lastFrame.roll-docked.roll)<.0002,
          plan.key+' lens or horizon snaps on the last frame');
      }
    }
  }
});

test('journeys group multiple tasks and keep all the original chapter and answer IDs in order', () => {
  for (const track of [...QUEST_TRACK_IDS, 'beobachtung']) {
    for (const lang of ['de','en','ar','ru']) {
      const stages = getJourneyStages(track,lang);
      const chapters = track === 'beobachtung' ? COURSE_STAGES : getQuestCampaign(track,lang).stages;
      const tasksOf = row => row.steps ?? row.lessons;
      assert.deepEqual(stages.flatMap(stage => stage.chapters), chapters.map(chapter => chapter.id));
      assert(stages.every(stage => stage.title && stage.id === stage.chapters[0]));
      const schedule = makeJourneySchedule(stages,chapters,tasksOf);
      assert.deepEqual(schedule.map(row => row.step.id),chapters.flatMap(tasksOf).map(step=>step.id));
      for (const row of schedule) {
        assert(row.stageSize > 1 && row.withinStage < row.stageSize);
        assert.equal(stages[row.stageIndex].id,row.journey.id);
      }
    }
  }
});

const answers = {
  'fusion-label':['c','a','b'],
  'fusion-share':{A:2,B:2,C:2},
  'fusion-control':{light:8,water:10},
  'fusion-measure':{left:2,right:8},
  'fusion-index':'const heights = [6, 8, 10];\nconsole.log(heights[2]);',
  'fusion-function':{start:6,gain:2},
  'fusion-layout':['question','measure','try'],
  'fusion-rate':{rate:25},
  'bash-location':'pwd',
  'bash-list':'ls',
  'bash-mkdir':'mkdir signal',
  'bash-enter':'cd signal',
  'bash-json':'{ "kanal": 2, "signal": "tztztz" }',
  'bash-read':'cat signal.json',
  'bash-python-file':'import json\nwith open("signal.json", encoding="utf-8") as datei:\n    print(json.load(datei)["signal"])',
  'bash-python-run':'python3 lesen.py',
  'bash-node-file':'import { readFileSync } from "node:fs";\nconsole.log(JSON.parse(readFileSync("signal.json", "utf8")).kanal);',
  'bash-node-run':'node kanal.mjs',
  'bash-frames':'bash ath/quest/animation.sh --frames',
  'computer-boot':['charger','power'],
  'computer-move':['note','folder'],
  'computer-edit':'Luna 7',
  'computer-open':['folder','note'],
  'computer-scale':{light:2,pointer:3},
  'computer-backup':['copy','paste'],
};

const languages = ['de','en','ar','ru'];
const all = lang => QUEST_TRACK_IDS.flatMap(id=>getQuestCampaign(id,lang).stages);
const steps = all('de').flatMap(stage=>stage.steps);
const lookup = id => steps.find(step=>step.id === id);

test('each step accepts the same work in all four languages and rejects its unfinished state', () => {
  assert.deepEqual(QUEST_TRACK_IDS,['computer','fusion','bash']);
  const ids = steps.map(step=>step.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(),Object.keys(answers).sort());
  for (const lang of languages) {
    for (const id of QUEST_TRACK_IDS) {
      const {title, outcome} = getQuestCampaign(id,lang);
      assert.ok(title && outcome && title !== outcome);
    }
    for (const stage of all(lang)) {
      assert.ok(stage.title && stage.brief);
      for (const step of stage.steps) {
        assert.ok(step.title && step.instruction && step.scene && step.hint && step.success);
        assert.ok((step.items || step.dials || []).every(item=>item.label));
        const answer = answers[step.id];
        const result = checkQuestStep(step,answer);
        assert.equal(result.ok,true,step.id);
        assert.equal(result.feedback,step.success);
        const initial = step.kind==='dials' ? Object.fromEntries(step.dials.map(d=>[d.id,d.initial])) : step.initial ?? [];
        assert.deepEqual(checkQuestStep(step,initial),{ok:false,feedback:step.hint},step.id);
      }
    }
  }
});

test('every linked archive lesson has a route and a nonempty local reading edition', async () => {
  const byId = new Map(library.map(entry=>[entry.id,entry]));
  const archives = new Map();
  for (const stage of all('de')) {
    assert.ok(stage.lessonIds.length > 0);
    assert.equal(new Set(stage.lessonIds).size,stage.lessonIds.length);
    for (const id of stage.lessonIds) {
      const entry = byId.get(id);
      assert.equal(entry?.url,'#read/'+encodeURIComponent(id));
      if (!archives.has(entry.track)) {
        const path = new URL('../reading/'+entry.track+'.json',import.meta.url);
        archives.set(entry.track,JSON.parse(await readFile(path,'utf8')).entries);
      }
      assert.ok(archives.get(entry.track)[id]?.length > 0, id);
    }
  }
});

test('empty gestures, repeated objects, reversed moves and malformed dial data do not earn credit', () => {
  for (const input of [['a','a','a'], ['a','b','sign'], ['a','b','c','c']]) {
    assert.equal(checkQuestStep(lookup('fusion-label'),input).ok,false);
  }
  assert.equal(checkQuestStep(lookup('computer-move'),['folder','note']).ok,false);
  for (const input of [{left:'2',right:8}, {left:8,right:2}, {left:2,right:8,third:1}]) {
    assert.equal(checkQuestStep(lookup('fusion-measure'),input).ok,false);
  }
});

test('file exercises check JSON types, code edits and literal content', () => {
  const json = lookup('bash-json');
  for (const invalid of ['{"kanal":"2","signal":"tztztz"}','{"kanal":2,"signal":"tz"}',
    '{"kanal":2,"signal":"tztztz",}','null','[]']) {
    assert.equal(checkQuestStep(json,invalid).ok,false);
  }
  assert.equal(checkQuestStep(lookup('computer-edit'),'Luna 7\r\n').ok,true);
  assert.equal(checkQuestStep(lookup('computer-edit'),'luna 7').ok,false);
  const program = lookup('bash-python-file');
  assert.equal(checkQuestStep(program,answers[program.id].replaceAll('\n','\r\n')).ok,true);
  assert.equal(checkQuestStep(program,answers[program.id].replace('["signal"]','["kanal"]')).ok,false);
});

test('the terminal evaluates individual command forms and reports the native animation frames', () => {
  const step = lookup('bash-read');
  assert.ok(checkQuestStep(step,'  cat\t./signal.json  ').ok);
  for (const attempt of ['cat signal.json\nls','cat signal.json && ls','cat signal.jsonX','ls','CAT signal.json','\u00a0cat signal.json']) {
    assert.equal(checkQuestStep(step,attempt).ok,false);
  }
  const data = JSON.parse(checkQuestStep(step,'cat signal.json').output);
  assert.equal(checkQuestStep(lookup('bash-python-run'),'python3 lesen.py').output,data.signal);
  assert.equal(checkQuestStep(lookup('bash-node-run'),'node kanal.mjs').output,String(data.kanal));
  assert.equal(checkQuestStep(lookup('bash-frames'),answers['bash-frames']).output,QUEST_FRAMES.join('\n'));
});
