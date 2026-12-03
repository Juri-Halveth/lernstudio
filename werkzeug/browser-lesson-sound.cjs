"use strict";

const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const path = require("node:path");
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");

// Record actual source starts and decoded speaker-bus samples without changing destination routing.
function observeAudio() {
  const Base = window.AudioContext;
  window.startedSounds = [];
  window.liveRotors = 0;
  window.audioOpened = 0;
  window.AudioContext = class extends Base {
    constructor(...args) {
      super(...args);
      window.audioOpened++;
      window.audioProbe = this.createAnalyser();
      let firstGain = true;
      const gain = this.createGain.bind(this);
      this.createGain = () => {
        const node = gain();
        if (firstGain) { firstGain = false; node.connect(window.audioProbe); }
        return node;
      };
      const oscillator = this.createOscillator.bind(this);
      this.createOscillator = () => {
        const node = oscillator();
        window.liveRotors++;
        node.addEventListener("ended", () => { window.liveRotors--; }, {once:true});
        return node;
      };
      const source = this.createBufferSource.bind(this);
      this.createBufferSource = () => {
        const node = source();
        const start = node.start.bind(node);
        node.start = (...args) => {
          const entry = {loop:node.loop, pitch:node.playbackRate.value, ended:false};
          window.startedSounds.push(entry);
          node.addEventListener("ended", () => { entry.ended = true; });
          start(...args);
        };
        return node;
      };
    }
  };
  window.speakerPeak = () => {
    const samples = new Float32Array(window.audioProbe.fftSize);
    window.audioProbe.getFloatTimeDomainData(samples);
    return Math.max(...samples.map(Math.abs));
  };
}

// Render the application's actual stereo mix on the audio clock, independent of
// the CI machine's frame rate. The separate real-time test covers interruptions.
async function checkLandingEnvelope(browser, base) {
  const page = await browser.newPage({viewport:{width:720,height:700}, reducedMotion:"no-preference"});
  try {
    await page.addInitScript(() => {
      window.rotorCount = 0;
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(2, 24000 * 10, 24000);
          window.renderFlight = () => this.startRendering();
        }
        // The mixer schedules the nodes before we advance the offline clock.
        get state() { return "running"; }
        createOscillator() {
          window.rotorCount++;
          return super.createOscillator();
        }
      };
    });
    await page.goto(base + "?lang=de#course/bash");
    const duration = Number(await page.locator(".quest-flight").getAttribute("data-flight-ms")) / 1000;
    await page.locator(".quest-launch").click();
    await page.waitForFunction(() => window.rotorCount === 2);
    const levels = await page.evaluate(async () => {
      const buffer = await window.renderFlight();
      const samples = buffer.getChannelData(0);
      let end = samples.length - 1;
      while (end > 0 && Math.abs(samples[end]) < .000001) end--;
      const rms = (start, stop) => {
        const values = samples.subarray(Math.floor(start * end), Math.ceil(stop * end));
        return Math.sqrt(values.reduce((sum, value) => sum + value * value, 0) / values.length);
      };
      return {duration:end / buffer.sampleRate,peak:samples.reduce((max,v) => Math.max(max,Math.abs(v)), 0),
        boost:rms(.18,.36), glide:rms(.74,.82), final:rms(.93,.99)};
    });
    assert(levels.duration > duration * .85 && levels.duration < duration + .10, JSON.stringify(levels));
    assert(levels.peak < .75 && levels.boost > .018, JSON.stringify(levels));
    assert(levels.glide < levels.boost * .70 && levels.glide > .001, JSON.stringify(levels));
    assert(levels.final < levels.glide * .25 && levels.final > 0, JSON.stringify(levels));
    console.log("Landing stereo mix", JSON.stringify(levels));
  } finally { await page.close(); }
}

async function main() {
  const server = spawn(process.execPath, ["werkzeug/serve.js"], {
    cwd:path.join(__dirname, ".."), windowsHide:true, stdio:["ignore", "pipe", "inherit"]
  });
  let browser;
  try {
    const [log] = await once(server.stdout, "data");
    const base = new URL("/gratis-lernen/", String(log).match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined, args:["--enable-unsafe-swiftshader"]});
    await checkLandingEnvelope(browser, base);
    const page = await browser.newPage({viewport:{width:720,height:700}});
    page.setDefaultTimeout(15000);
    await page.addInitScript(observeAudio);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const bash = base + "?lang=de#course/bash";
    await page.goto(bash);
    const toggle = page.getByRole("button",{name:"Lerngeräusche"});
    const launch = page.locator(".quest-launch");
    const editor = page.locator(".quest-editor");
    const action = page.locator(".quest-console .quest-primary");
    const windCount = () => page.evaluate(() => startedSounds.filter(sound=>sound.loop).length);
    await launch.waitFor();
    assert.equal(await page.evaluate(()=>audioOpened),0);
    await launch.click();
    await page.waitForFunction(()=>liveRotors===2 && startedSounds.some(sound=>sound.loop) && speakerPeak()>.0001);
    await toggle.click();
    await page.waitForFunction(()=>liveRotors===0 && speakerPeak()===0);
    await toggle.click();
    await page.waitForFunction(()=>startedSounds.filter(sound=>sound.loop).length===2 && speakerPeak()>.0001);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.locator("[data-lesson-object]").click();
    await editor.waitFor();
    await page.waitForFunction(()=>liveRotors===0 && startedSounds.every(sound=>!sound.loop || sound.ended));
    await editor.pressSequentially("pwd",{delay:95});
    assert.equal(await page.evaluate(()=>startedSounds.filter(sound=>!sound.loop && sound.pitch<1.2).length),3);
    await page.emulateMedia({reducedMotion:"no-preference"});
    await action.click();
    await page.getByRole("button",{name:"/werkstatt",exact:true}).click();
    await page.locator('.quest-feedback[data-ok="true"]').waitFor();
    await page.waitForFunction(()=>startedSounds.some(sound=>!sound.loop && sound.pitch>1.2));
    await page.emulateMedia({reducedMotion:"reduce"});
    const {bash:track} = await import("../gratis-lernen/catalog/quest-bash.mjs");
    const {questCue} = await import("../gratis-lernen/quest-cues.mjs");
    const remaining = track.stages.slice(0,2).flatMap(chapter=>chapter.steps).slice(1);
    for (const step of remaining) {
      await page.locator(".quest-next-step").click();
      await page.locator("[data-lesson-object]").click();
      await editor.fill(Array.isArray(step.answer) ? step.answer[0] : step.answer);
      await action.click();
      await page.getByRole("button",{name:questCue(step.id,"de").correct,exact:true}).click();
      await page.locator('.quest-feedback[data-ok="true"]').waitFor();
    }
    assert.equal(await windCount(),2);
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.locator(".quest-next-step").click();
    await page.waitForFunction(()=>startedSounds.some(sound=>sound.loop && sound.pitch>1));
    await page.waitForFunction(()=>startedSounds.filter(sound=>sound.loop && sound.pitch<1).length===3);
    await page.evaluate(()=>{location.hash="#profile";});
    await page.waitForFunction(()=>liveRotors===0 && startedSounds.every(sound=>!sound.loop || sound.ended) && speakerPeak()===0);
    await toggle.click();
    await page.reload();
    assert.equal(await toggle.getAttribute("aria-pressed"),"false");
    assert.equal(await page.evaluate(()=>audioOpened),0);
    await page.goto(base+"?lang=de#course/fusion");
    await launch.click();
    await page.waitForFunction(()=>document.querySelector(".quest-flight").dataset.motion==="travelling");
    assert.equal(await page.evaluate(()=>audioOpened),0);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.locator('.quest-room[data-journey="landed"]').waitFor();
    await toggle.click();
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.goto(base+"?lang=de#course/computer");
    await launch.click();
    await page.waitForFunction(()=>startedSounds.some(sound=>sound.loop) && speakerPeak()>.0001);
    // Headless tabs stay visible. Inject this one browser signal during real PCM playback.
    await page.evaluate(()=>{
      Object.defineProperty(document,"hidden",{configurable:true,value:true});
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForFunction(()=>startedSounds.every(sound=>!sound.loop || sound.ended) && speakerPeak()===0);
    await page.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.locator('.quest-room[data-journey="landed"]').waitFor();
    await page.goto(base+"?lang=de#workshop/recipes");
    await page.locator(".monitor-expand").click();
    assert(await page.locator(".monitor-bar .lesson-sound").isVisible());
    await page.locator(".desk-terminal summary").click();
    const terminal = page.locator(".desk-terminal input");
    await terminal.click();
    await terminal.pressSequentially("pwd",{delay:95});
    await page.waitForFunction(()=>startedSounds.filter(sound=>!sound.loop && sound.pitch<1.2).length===3);
    await page.locator(".monitor-expand").click();
    assert(await page.locator(".monitor-bar .lesson-sound").isVisible());
    await page.evaluate(()=>{location.hash="#profile";});
    await page.locator(".utilities .lesson-sound").waitFor();
    const hidden = await browser.newPage();
    await hidden.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
    await hidden.goto(bash);
    assert(await hidden.locator(".lesson-sound").isDisabled());
    await hidden.emulateMedia({reducedMotion:"reduce"});
    await hidden.locator(".quest-launch").click();
    await hidden.locator("[data-lesson-object]").click();
    await hidden.locator(".quest-editor").fill("pwd");
    await hidden.locator(".quest-primary").click();
    await hidden.getByRole("button",{name:"/werkstatt",exact:true}).click();
    await hidden.locator('.quest-feedback[data-ok="true"]').waitFor();
    assert.deepEqual(errors,[]);
    console.log("Chrome "+browser.version()+" · silent startup, real inbound/outbound PCM, mute/resume, three typed keys, projection, quiet handovers, route exit, simulated visibilitychange, expanded workshop terminal, saved mute and unavailable audio passed");
  } finally { await browser?.close(); server.kill(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
