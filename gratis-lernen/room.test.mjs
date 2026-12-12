import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {circuitSignal,evaluateRoomCommand,moveInRoom,renderRoom,roomCanvasSize,terminalTaskIds} from './room.mjs';
import {lessons as calculationLessons} from './catalog/missions.mjs';
import {intervalBounds,intervalConclusion} from './room-scenarios.mjs';

test('mosaic room lays actual lesson rows before showing the multiplication',()=>{
  const {window}=new JSDOM('<main></main>');
  try{
    const main=window.document.querySelector('main'),entry=calculationLessons.find(x=>x.id==='area');
    let entered=0;
    const room=renderRoom(main,{lang:'en',entry,onScreen:()=>entered++,onExit:()=>{}});
    assert.equal(main.querySelector('.room-airlock'),null);
    assert.match(main.querySelector('.scenario-task').textContent,/2 rows and 3 columns/);
    const lay=[...main.querySelectorAll('.scenario-stage button')].find(x=>x.textContent==='Lay one row');
    lay.click();assert.match(main.querySelector('.scenario-feedback').textContent,/3 \/ 6/);
    lay.click();assert.match(main.querySelector('.scenario-feedback').textContent,/2 × 3 = 6/);
    assert.equal(main.querySelectorAll('.mosaic-tile.is-placed').length,6);
    main.querySelector('.scenario-actions button').click();assert.equal(entered,1);
    room.hide();assert.equal(main.querySelector('.scenario-room').hidden,true);
    room.show();room.dispose();assert.equal(main.children.length,0);
  }finally{window.close();}
});

test('interval room needs both extremal pairs and keeps the model classification',()=>{
  const {window}=new JSDOM('<main></main>');
  try{
    const main=window.document.querySelector('main'),entry=calculationLessons.find(x=>x.id==='interval');
    const bounds=intervalBounds(entry.questions[2].params);
    assert.equal(intervalConclusion(bounds),'possible');
    const room=renderRoom(main,{lang:'de',entry,onScreen:()=>{},onExit:()=>{}});
    const checks=main.querySelectorAll('.scenario-pair-actions button');
    assert.equal(checks.length,2);
    checks[0].click();assert.match(main.querySelector('.scenario-sample').textContent,/≤/);
    assert.equal(main.querySelector('.scenario-feedback').dataset.result,undefined);
    checks[1].click();assert.match(main.querySelector('.scenario-sample').textContent,/>/);
    assert.equal(main.querySelector('.scenario-feedback').dataset.result,'possible');
    assert.match(main.querySelector('.scenario-feedback').textContent,/Ergebnis/);
    assert.equal(typeof room,'function');
    room();
    assert.throws(()=>intervalBounds({early:'[4, 2]',late:'[1, 3]'}),TypeError);
  }finally{window.close();}
});

test('lessons without a dedicated experiment use an honest direct entrance',()=>{
  const {window}=new JSDOM('<main></main>');
  try{
    const main=window.document.querySelector('main');
    let entered=0;
    const room=renderRoom(main,{lang:'de',entry:{id:'generic',title:{de:'Eine Fachlektion'},intro:{de:'Echtes Lernziel'}},
      onScreen:()=>entered++,onExit:()=>{}});
    assert.equal(main.querySelector('canvas'),null);
    assert.match(main.querySelector('.room-entrance-note').textContent,/noch nicht/);
    assert.match(main.querySelector('.room-entrance-intro').textContent,/Echtes Lernziel/);
    main.querySelector('.room-entrance .room-primary').click();
    assert.equal(entered,1);
    room.dispose();
  }finally{window.close();}
});

test('room canvas follows CSS size while bounding its backing buffer',()=>{
  assert.deepEqual(roomCanvasSize(360,270,2),{width:720,height:540});
  assert.deepEqual(roomCanvasSize(360,270,5),{width:720,height:540});
  assert.deepEqual(roomCanvasSize(0,200,2),{width:1,height:1});
  assert.deepEqual(roomCanvasSize(360,270,NaN),{width:360,height:270});
  for(const [w,h] of [[1150,600],[5120,1440],[7680,4320],[393,852],[8192,128]]){
    const size=roomCanvasSize(w,h,3);
    assert.ok(size.width*size.height<=2400000);
    assert.ok(Math.max(size.width,size.height)<=4096);
    assert.ok(Math.abs(size.width/w-size.height/h)<1/Math.min(w,h));
  }
});

test('real signal room camera cancels and drops a pending station approach on disposal',()=>{
  // The travelling-camera branch only schedules animation in a visible tab.
  const {window}=new JSDOM('<main></main>',{pretendToBeVisual:true});
  try{
    const d=window.document,main=d.querySelector('main'),frames=new Map();
    let id=0,now=0,lessons=0;
    window.performance.now=()=>now;
    window.requestAnimationFrame=fn=>{frames.set(id,fn);return id++;};
    window.cancelAnimationFrame=key=>frames.delete(key);
    const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{
      get:(obj,key)=>obj[key]??(()=>{})
    });
    const style=d.createElement('style');style.textContent='.room-airlock{position:absolute}';d.head.append(style);
    window.HTMLCanvasElement.prototype.getContext=()=>ctx;
    const advance=time=>{
      now=time;
      const callbacks=Array.from(frames.values());frames.clear();
      for(const callback of callbacks)callback(now);
    };
    const mount=()=>renderRoom(main,{entry:{id:'binary',title:'Test'},position:{x:0,z:8,angle:0},
      onScreen:()=>{lessons++;},onExit(){}});
    const click=selector=>main.querySelector(selector).click();
    let dispose=mount();
    assert.equal(main.querySelector('canvas').style.visibility,'hidden');
    click('.room-release');
    assert.equal(main.querySelector('canvas').style.visibility,'visible');
    click('.room-actions .room-button:not([hidden])');
    assert.equal(frames.size,1);advance(200);
    assert.equal(main.querySelector('.room-cancel').hidden,false);
    main.querySelector('.room-cancel').dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(frames.size,0);assert.equal(lessons,0);
    click('.room-actions .room-button:not([hidden])');advance(800);
    assert.equal(main.querySelector('.signal-open'),null);advance(1050);
    assert.equal(frames.size,0);
    click('.room-actions .room-primary:not([hidden])');
    assert.ok(main.querySelector('.signal-open'));assert.equal(lessons,0);
    dispose();
    dispose=mount();click('.room-release');click('.room-actions .room-button:not([hidden])');dispose();advance(2400);
    assert.equal(lessons,0);assert.equal(frames.size,0);
  }finally{window.close();}
});

test('a free step with a turn follows the same arc at 30, 60 and 144 frames per second',()=>{
  const path=rate=>{
    let position={x:-1,z:4,angle:0};
    for(let i=0;i<rate;i++)position=moveInRoom(position,1,.2,1,1/rate);
    return position;
  };
  const reference=path(30);
  for(const rate of [60,144]){
    const observed=path(rate);
    for(const field of ["x","z","angle"])assert.ok(Math.abs(observed[field]-reference[field])<1e-10);
  }
});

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

test('missing room CSS, failed canvas and draw errors preserve the direct lesson route',()=>{
  for(const failure of ['css','canvas','draw']){
    const {window}=new JSDOM('<main></main>');
    try{
      const d=window.document,main=d.querySelector('main');
      if(failure!=='css'){
        const style=d.createElement('style');style.textContent='.room-airlock{position:absolute}';d.head.append(style);
      }
      window.HTMLCanvasElement.prototype.getContext=()=>failure==='canvas'?null:{fillRect(){throw Error('draw');}};
      let direct=0;
      const dispose=renderRoom(main,{lang:'en',entry:{id:'binary',title:'Test'},onScreen:()=>direct++,onExit(){}});
      assert.equal(main.querySelector('canvas,.room-release,.entered'),null);
      assert.match(main.querySelector('[role=status]').textContent,/unavailable/);
      main.querySelector('.room-top button:last-child').click();
      assert.equal(direct,1);
      dispose();
    }finally{window.close();}
  }
});
