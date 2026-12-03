// German 105-key ISO desktop board. x/y/w/h are key pitches before the renderer’s cap inset.
// KeyboardEvent.code identifies the physical switch, independent of the active OS language.
// https://www.w3.org/TR/uievents-code/#keyboard-102
export const KEYBOARD_SIZE = Object.freeze({width:23,height:6.5});

const keys = [];
function add(code,label,x,y,group,options={}) {
  keys.push(Object.freeze({code,label,x,y,w:1,h:1,group,...options}));
}
function letters(caps,codes,x,y) {
  [...caps].forEach((label,index)=>{
    const code = "Key"+codes[index];
    const altGr = {KeyQ:"@",KeyE:"€",KeyM:"µ"}[code];
    add(code,label,x+index,y,"main",altGr ? {altGr} : {});
  });
}
function symbols(items,x,y) {
  items.forEach(([code,label,shift,altGr],index)=>{
    add(code,label,x+index,y,"main",altGr ? {shift,altGr} : {shift});
  });
}

add("Escape","Esc",0,0,"function");
for (let index=0;index<12;index++) {
  const x = 2+index+Math.floor(index/4)*.5;
  add("F"+(index+1),"F"+(index+1),x,0,"function");
}
["PrintScreen","ScrollLock","Pause"].forEach((code,i)=>add(code,["Druck","Rollen","Pause"][i],15.5+i,0,"function"));

symbols([
  ["Backquote","^","°"],["Digit1","1","!"],["Digit2","2",'"',"²"],["Digit3","3","§","³"],
  ["Digit4","4","$"],["Digit5","5","%"],["Digit6","6","&"],["Digit7","7","/","{"],
  ["Digit8","8","(","["],["Digit9","9",")","]"],["Digit0","0","=","}"],["Minus","ß","?","\\"],
  ["Equal","´","`"]
],0,1.5);
add("Backspace","⌫",13,1.5,"main",{w:2});

add("Tab","Tab",0,2.5,"main",{w:1.5});
letters("QWERTZUIOP","QWERTYUIOP",1.5,2.5);
add("BracketLeft","Ü",11.5,2.5,"main");
add("BracketRight","+",12.5,2.5,"main",{shift:"*",altGr:"~"});
// One electrical switch under the full ISO Enter cap. # fits under its short upper lip.
const enterOutline = [[0,0],[100,0],[100,100],[100/6,100],[100/6,50],[0,50]];
add("Enter","Enter",13.5,2.5,"main",{w:1.5,h:2,shape:"iso-enter",outline:Object.freeze(enterOutline.map(Object.freeze))});

add("CapsLock","⇪",0,3.5,"main",{w:1.75});
letters("ASDFGHJKL","ASDFGHJKL",1.75,3.5);
add("Semicolon","Ö",10.75,3.5,"main");
add("Quote","Ä",11.75,3.5,"main");
add("Backslash","#",12.75,3.5,"main",{shift:"'"});

add("ShiftLeft","Shift",0,4.5,"main",{w:1.25});
add("IntlBackslash","<",1.25,4.5,"main",{shift:">",altGr:"|"});
letters("YXCVBNM","ZXCVBNM",2.25,4.5);
symbols([["Comma",",",";"],["Period",".",":"],["Slash","-","_"]],9.25,4.5);
add("ShiftRight","Shift",12.25,4.5,"main",{w:2.75});

add("ControlLeft","Strg",0,5.5,"main",{w:1.25});
add("MetaLeft","Super",1.25,5.5,"main",{w:1.25});
add("AltLeft","Alt",2.5,5.5,"main",{w:1.25});
add("Space","Leertaste",3.75,5.5,"main",{w:6.25});
add("AltRight","Alt Gr",10,5.5,"main",{w:1.25});
add("MetaRight","Super",11.25,5.5,"main",{w:1.25});
add("ContextMenu","Menü",12.5,5.5,"main",{w:1.25});
add("ControlRight","Strg",13.75,5.5,"main",{w:1.25});

[
  ["Insert","Einfg",0,1.5],["Home","Pos1",1,1.5],["PageUp","Bild ↑",2,1.5],
  ["Delete","Entf",0,2.5],["End","Ende",1,2.5],["PageDown","Bild ↓",2,2.5],
  ["ArrowUp","↑",1,4.5],["ArrowLeft","←",0,5.5],["ArrowDown","↓",1,5.5],["ArrowRight","→",2,5.5]
].forEach(([code,label,x,y])=>add(code,label,15.5+x,y,"navigation"));

[
  ["NumLock","Num",0,1.5],["NumpadDivide","/",1,1.5],["NumpadMultiply","*",2,1.5],["NumpadSubtract","−",3,1.5],
  ["Numpad7","7",0,2.5],["Numpad8","8",1,2.5],["Numpad9","9",2,2.5],["NumpadAdd","+",3,2.5,1,2],
  ["Numpad4","4",0,3.5],["Numpad5","5",1,3.5],["Numpad6","6",2,3.5],
  ["Numpad1","1",0,4.5],["Numpad2","2",1,4.5],["Numpad3","3",2,4.5],["NumpadEnter","Enter",3,4.5,1,2],
  ["Numpad0","0",0,5.5,2],["NumpadDecimal",",",2,5.5]
].forEach(([code,label,x,y,w=1,h=1])=>add(code,label,19+x,y,"numpad",{w,h}));

export const KEYBOARD_KEYS = Object.freeze(keys);
const byCode = new Map(keys.map(key=>[key.code,key]));
export function findKeyboardKey(code) {
  return byCode.get(code);
}

// Visible glyphs for this training board. OS shortcuts, editing keys and IME handling
// are events in the consumer. Accents here are spacing marks, as printed on the cap.
export function getKeyOutput(code,{shift=false,capsLock=false,altGr=false,numLock=true}={}) {
  const key = byCode.get(code);
  if (!key) return "";
  if (code==="Space") return " ";
  if (altGr) return key.altGr ?? "";
  if (code==="NumpadSubtract") return "-";
  if (key.group==="numpad") {
    if (code==="NumpadEnter" || code==="NumLock") return "";
    if (/^Numpad(?:[0-9]|Decimal)$/.test(code) && (!numLock || shift)) return "";
    return key.label;
  }
  if (/^[A-ZÄÖÜ]$/.test(key.label)) {
    return Boolean(shift)!==Boolean(capsLock) ? key.label : key.label.toLowerCase();
  }
  if (key.shift) return shift ? key.shift : key.label;
  return "";
}
