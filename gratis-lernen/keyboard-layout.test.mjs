import test from "node:test";
import assert from "node:assert/strict";
import {KEYBOARD_KEYS,KEYBOARD_SIZE,findKeyboardKey,getKeyOutput} from "./keyboard-layout.mjs";

test("105 distinct physical switches, ISO main block, F1–F12 and the complete separated keypad",()=>{
  assert.equal(KEYBOARD_KEYS.length,105);
  assert.equal(new Set(KEYBOARD_KEYS.map(key=>key.code)).size,105);
  const counts=Object.fromEntries(["main","function","navigation","numpad"].map(group=>[group,KEYBOARD_KEYS.filter(k=>k.group===group).length]));
  assert.deepEqual(counts,{main:62,function:16,navigation:10,numpad:17});
  for(let n=1;n<=12;n++)assert.equal(findKeyboardKey("F"+n).label,"F"+n);
  const left=findKeyboardKey("ShiftLeft"),right=findKeyboardKey("ShiftRight");
  assert.equal(left.y,right.y);
  assert(left.x<findKeyboardKey("IntlBackslash").x);
  assert(right.x>findKeyboardKey("Slash").x);
  assert.equal(findKeyboardKey("NumpadAdd").h,2);
  assert.equal(findKeyboardKey("NumpadEnter").h,2);
  assert.equal(findKeyboardKey("Numpad0").w,2);
  const navRight=Math.max(...KEYBOARD_KEYS.filter(k=>k.group==="navigation").map(k=>k.x+k.w));
  assert(KEYBOARD_KEYS.filter(k=>k.group==="numpad").every(k=>k.x>navRight));
});

test("every physical key footprint stays inside the board without overlapping a neighbor",()=>{
  // All edges lie on a quarter-pitch grid. Testing each cell center therefore covers
  // every positive-area intersection, including the cutout under the ISO Enter lip.
  const owner=new Map();
  for(const key of KEYBOARD_KEYS){
    const outline=key.outline ?? [[0,0],[100,0],[100,100],[0,100]];
    const points=outline.map(([u,v])=>[4*(key.x+key.w*u/100),4*(key.y+key.h*v/100)]);
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],[nextX,nextY]=points[(i+1)%points.length];
      assert(Number.isInteger(x)&&Number.isInteger(y),key.code);
      assert(x>=0&&y>=0&&x<=4*KEYBOARD_SIZE.width&&y<=4*KEYBOARD_SIZE.height,key.code);
      assert(x===nextX||y===nextY,key.code+" must have grid-aligned edges");
    }
    let area=0;
    for(let row=4*key.y;row<4*(key.y+key.h);row++){
      for(let col=4*key.x;col<4*(key.x+key.w);col++){
        // Count crossings of a ray extending right from this cell center.
        const rightEdges=points.filter(([x,y],i)=>{
          const [nextX,nextY]=points[(i+1)%points.length];
          return x===nextX && x>col+.5 && ((y>row+.5)!==(nextY>row+.5));
        });
        if(rightEdges.length%2===0)continue;
        const cell=col+","+row;
        assert(!owner.has(cell),key.code+" overlaps "+owner.get(cell)+" at "+cell);
        owner.set(cell,key.code);area++;
      }
    }
    assert(area>0,key.code+" must occupy at least one cell");
  }
  assert.equal(owner.get("54,10"),"Enter");
  assert.equal(owner.get("54,14"),"Backslash");
  assert.equal(owner.get("55,14"),"Enter");
});

test("physical codes yield German QWERTZ, modifiers and the separate numeric keypad",()=>{
  assert.equal(findKeyboardKey("KeyY").label,"Z");
  assert.equal(findKeyboardKey("KeyZ").label,"Y");
  for(const [code,plain,upper] of [["KeyY","z","Z"],["KeyZ","y","Y"],["Quote","ä","Ä"],["BracketLeft","ü","Ü"]]){
    assert.equal(getKeyOutput(code),plain);
    assert.equal(getKeyOutput(code,{shift:true}),upper);
    assert.equal(getKeyOutput(code,{capsLock:true}),upper);
    assert.equal(getKeyOutput(code,{capsLock:true,shift:true}),plain);
  }
  for(const [code,glyph] of [["KeyQ","@"],["KeyE","€"],["Digit7","{"],["IntlBackslash","|"],["Minus","\\"]]){
    assert.equal(getKeyOutput(code,{altGr:true}),glyph);
  }
  assert.equal(getKeyOutput("Digit1",{shift:true}),"!");
  assert.equal(getKeyOutput("Digit1",{capsLock:true}),"1");
  assert.equal(getKeyOutput("Numpad1"),"1");
  assert.equal(getKeyOutput("Numpad1",{numLock:false}),"");
  assert.equal(getKeyOutput("NumpadDecimal"),",");
  assert.equal(getKeyOutput("NumpadAdd",{numLock:false}),"+");
  assert.equal(getKeyOutput("NumpadSubtract"),"-");
  assert.equal(getKeyOutput("Space")," ");
  for(const code of ["ShiftLeft","ShiftRight","NumpadEnter","F12","Unknown"])assert.equal(getKeyOutput(code),"");
});
