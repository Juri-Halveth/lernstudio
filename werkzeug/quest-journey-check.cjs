"use strict";
const assert = require("node:assert/strict");

const launchLabels = {de:"Flug starten", en:"Start flight", ar:"ابدأ الرحلة", ru:"Начать полёт"};

// Keep even synchronous reduced-motion flights observable. An event listener
// attached after clicking could miss both departure and arrival in that mode.
async function watchDepartures(page) {
  await page.addInitScript(() => {
    window.testDepartures = [];
    new MutationObserver(records => {
      for (const change of records) {
        if (change.oldValue === "flight" && change.target.matches(".quest-room")) {
          window.testDepartures.push(change.target.dataset.track);
        }
      }
    }).observe(document, {subtree:true, attributes:true, attributeFilter:["data-journey"], attributeOldValue:true});
  });
}

function flightCount(page) {
  return page.evaluate(() => window.testDepartures.length);
}

async function checkNext(room, action, nextTitle, sameStage, checkDeparture) {
  const page = room.page();
  const count = await flightCount(page);
  const canvas = room.locator(".quest-flight");
  const origin = await canvas.getAttribute("data-route");
  assert.ok(origin, "The current stage has a flight route");
  await action.click();
  if (checkDeparture) await checkDeparture();
  await room.getByRole("heading",{name:nextTitle,exact:true}).waitFor();
  await landed(room);
  const destination = await canvas.getAttribute("data-route");
  assert.equal(await flightCount(page)-count, sameStage ? 0 : 1,
    "Unexpected number of flights on the way to "+nextTitle);
  if (sameStage) assert.equal(destination,origin);
  else assert.ok(destination && destination!==origin, "The next stage must have its own route");
}

async function checkFutureAbsent(room, titles) {
  const content = await room.evaluate(node => [
    node.textContent, ...Array.from(node.querySelectorAll("[aria-label],[title],[alt]"),
      el => [el.getAttribute("aria-label"),el.title,el.getAttribute("alt")].join(" "))
  ].join("\n"));
  for (const title of titles) assert(!content.includes(title), "Future lesson disclosed: "+title);
}

async function staged(room, title, futureTitles, lang) {
  await room.page().locator('.quest-room[data-journey="staging"]').waitFor();
  assert.deepEqual(await room.locator("h1:visible").allTextContents(),[title]);
  const launch = room.getByRole("button",{name:launchLabels[lang],exact:true});
  assert.equal(await launch.count(),1);
  assert.equal(await room.locator('button:visible, select:visible, summary:visible').count(),1);
  assert.deepEqual(await room.locator("a[href]:visible").evaluateAll(links=>links.map(link=>link.hash)),["#course"]);
  assert.equal(await room.locator("form, .quest-instruction, .quest-editor").count(),0);
  const canvas = room.locator(".quest-flight");
  assert.equal(await canvas.getAttribute("data-motion"),"staged");
  assert.equal(await canvas.getAttribute("data-shot"),"exterior");
  assert.equal(await canvas.getAttribute("data-visible-targets"),"1");
  await checkFutureAbsent(room,futureTitles);
  return launch;
}

async function landed(room) {
  await room.page().locator('.quest-room[data-journey="landed"]').waitFor();
  const canvas = room.locator(".quest-flight");
  assert.equal(await canvas.getAttribute("data-motion"),"docked");
  assert.equal(await canvas.getAttribute("data-shot"),"classroom");
  assert.equal(await canvas.getAttribute("data-visible-targets"),"0");
}

// Sample rendered frames while the browser is running the real animation. Sampling
// at each frame also catches brief task disclosure which click-time checks miss.
async function observeJourney(room) {
  await room.evaluate(root => {
    const canvas = root.querySelector(".quest-flight");
    const trace = window.journeyTrace = [];
    function sample() {
      if (!root.isConnected) return;
      const state = {
        journey:root.dataset.journey, shot:canvas.dataset.shot, motion:canvas.dataset.motion,
        targets:canvas.dataset.visibleTargets,
        exercise:!!root.querySelector("form, .quest-instruction, .quest-editor")
      };
      if (JSON.stringify(state) !== JSON.stringify(trace.at(-1))) trace.push(state);
      if (state.journey !== "landed") requestAnimationFrame(sample);
    }
    sample();
  });
}

async function sampleScene(room) {
  const png = await room.locator(".quest-flight").screenshot({
    style:".quest-room .quest-surface { visibility: hidden !important }"
  });
  return room.page().evaluate(async encoded=>{
    const frame = new Image();
    frame.src = "data:image/png;base64,"+encoded;
    await frame.decode();
    const sample = document.createElement("canvas");
    sample.width=48; sample.height=32;
    const ctx = sample.getContext("2d");
    ctx.drawImage(frame,0,0,sample.width,sample.height);
    return Array.from(ctx.getImageData(0,0,sample.width,sample.height).data);
  },png.toString("base64"));
}

async function checkTravel(room, exterior) {
  const trace = await room.page().evaluate(() => window.journeyTrace);
  const moving = trace.filter(state => state.journey === "flight" && state.motion === "travelling");
  assert(moving.length >= 2, "Expected distinct in-flight camera shots: "+JSON.stringify(trace));
  assert(moving.every(state => !state.exercise),"The exercise appears during flight");
  assert(moving.every(state => Number(state.targets) <= 1));
  const shots = [...new Set(moving.map(state => state.shot))];
  assert(shots.includes("orbit") && shots.includes("approach"),"Missing flight shots: "+shots.join(", "));
  const interior = await sampleScene(room);
  assert(changedPixels(exterior,interior)>.20,"Outside and classroom should change the view with all UI hidden");
  return shots;
}

function changedPixels(first, second) {
  assert.equal(first.length,second.length);
  let different = 0;
  for (let i=0;i<first.length;i+=4) {
    const delta = Math.abs(first[i]-second[i])+Math.abs(first[i+1]-second[i+1])+Math.abs(first[i+2]-second[i+2]);
    if (delta>24) different++;
  }
  return different/(first.length/4);
}

module.exports = {checkFutureAbsent, staged, landed, observeJourney, sampleScene, checkTravel, changedPixels, watchDepartures, flightCount, checkNext};
