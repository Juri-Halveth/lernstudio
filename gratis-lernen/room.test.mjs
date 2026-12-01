import {test} from 'node:test';
import assert from 'node:assert/strict';
import {circuitSignal,evaluateRoomCommand,moveInRoom,terminalTaskIds} from './room.mjs';

test('all four switch combinations select an output; each assignment admits exactly one',()=>{
  const expected=[2,1,3];
  for(const [stage,target] of expected.entries()){
    const outputs=[];
    for(let n=0;n<4;n++){
      const state=circuitSignal(stage,Boolean(n&2),Boolean(n&1));
      assert.equal(state.output,n);
      assert.equal(state.correct,n===target);
      outputs.push(state.output);
    }
    assert.deepEqual(outputs,[0,1,2,3]);
  }
  for(const invalid of [[-1,false,true],[3,false,true],[0,2,true],[1,false,'1']])assert.throws(()=>circuitSignal(...invalid),TypeError);
});

test('typed commands are evaluated against the current task and fictional files',()=>{
  assert.equal(terminalTaskIds.length,4);
  for(const [command,id,out] of [['ls','room-bash-list','mission.txt\norbit.txt'],['cat orbit.txt','room-bash-read','A\nB\nC'],['wc -l orbit.txt','room-bash-count','3 orbit.txt'],[' values [ 2 ]; ','room-js-index','21']]){
    assert.deepEqual(evaluateRoomCommand(command,id),{accepted:true,solved:true,output:out});
  }
  assert.deepEqual(evaluateRoomCommand('cat mission.txt','room-bash-read'),{accepted:true,solved:false,output:'HALVETH'});
  assert.deepEqual(evaluateRoomCommand('values[1]','room-js-index'),{accepted:true,solved:false,output:'13'});
  for(const cmd of ['', 'ls extra','cat ../orbit.txt','cat C:/Windows/win.ini','ls | sort','ls; pwd','echo x','cat orbit.txt > other','x'.repeat(97)]){
    assert.deepEqual(evaluateRoomCommand(cmd,'room-bash-list'),{accepted:false,solved:false});
  }
  assert.equal(evaluateRoomCommand('pwd','no-task').accepted,false);
  assert.equal(evaluateRoomCommand('values[2]+2','room-js-index').accepted,false);
});
test('walking, strafing and turning use real bounded world coordinates',()=>{
  const start={x:0,z:1.55,angle:0};
  const next=moveInRoom(start,1,0,0,.1);
  assert.ok(next.z>start.z&&next.x===0);assert.equal(start.z,1.55);
  assert.ok(moveInRoom(start,0,1,0,.1).x>0);
  assert.ok(moveInRoom(start,0,0,-1,.1).angle<0);
  let end=start;
  for(let i=0;i<200;i++)end=moveInRoom(end,1,1,0,.12);
  assert.equal(end.x,3.05);assert.equal(end.z,10.8);
  for(let i=0;i<200;i++)end=moveInRoom(end,-1,-1,0,.12);
  assert.equal(end.x,-3.05);assert.equal(end.z,.8);
  const diag=moveInRoom(start,1,1,0,.1);
  assert.ok(Math.abs(Math.hypot(diag.x-start.x,diag.z-start.z)-(next.z-start.z))<1e-8);
});
