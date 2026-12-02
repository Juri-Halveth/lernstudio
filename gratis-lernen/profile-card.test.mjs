import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { mountProfileCard } from "./profile-card.mjs";

test("character and name are one short step; old data stays behind a disclosure", async () => {
  const dom=new JSDOM("<!doctype html><div id='host'></div>");
  const previousDocument=globalThis.document;
  globalThis.document=dom.window.document;
  try{
    let identity={id:"gl-0123456789abcdef",alias:"",avatar:"orbit",color:"violet",image:null};
    const listeners=new Set();
    const snapshot=()=>({kind:"wallet",persistent:true,identity:{...identity}});
    let finishes=0;
    const profile={
      snapshot,legacyArchive:()=>[],legacyFiles:()=>[],
      subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},
      async setImage(){const state=snapshot();for(const listener of listeners)listener(state);return state;},
      setIdentity(changes){identity={...identity,...changes};const state=snapshot();for(const listener of listeners)listener(state);return state;}
    };
    const host=dom.window.document.querySelector("#host");
    const dispose=mountProfileCard(host,profile,"de",{onComplete:()=>{finishes++;}});
    const advanced=host.querySelector(".profile-secondary");
    assert.equal(advanced.open,false);
    assert.equal(advanced.contains(host.querySelector("bdi")),true);
    assert.equal(host.querySelectorAll(".character-option").length,8);
    assert.equal(host.querySelectorAll(".color-option").length,6);
    const finish=[...host.querySelectorAll("button")].find(button=>button.textContent==="Fertig");
    finish.click();
    assert.equal(finishes,0);
    assert.equal(host.querySelector('[role="status"]').textContent,"Gib deiner Figur einen Namen.");
    const name=host.querySelector(".profile-name input");
    name.value="Nova";name.dispatchEvent(new dom.window.Event("input",{bubbles:true}));
    host.querySelectorAll(".character-option")[1].click();
    host.querySelectorAll(".color-option")[1].click();
    const photo=host.querySelector('input[type="file"][accept="image/png,image/jpeg,image/webp"]');
    Object.defineProperty(photo,"files",{configurable:true,value:[{name:"portrait.png"}]});
    photo.dispatchEvent(new dom.window.Event("change"));
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(name.value,"Nova");
    assert.equal(host.querySelectorAll(".character-option")[1].getAttribute("aria-pressed"),"true");
    assert.equal(host.querySelectorAll(".color-option")[1].getAttribute("aria-pressed"),"true");
    finish.click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(identity,{id:"gl-0123456789abcdef",alias:"Nova",avatar:"fox",color:"mint",image:null});
    assert.equal(finishes,1);
    dispose();
  }finally{
    globalThis.document=previousDocument;
    dom.window.close();
  }
});
