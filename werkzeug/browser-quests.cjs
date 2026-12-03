"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { staged, landed, observeJourney, sampleScene, checkTravel, checkFutureAbsent, changedPixels, watchDepartures, flightCount, checkNext } = require("./quest-journey-check.cjs");

const repo = path.resolve(__dirname, "..");
const scenarios = [
  ["computer","de",1200,"light"], ["bash","ru",380,"dark"], ["fusion","en",1120,"dark"],
  ["computer","ar",360,"light"], ["bash","ar",360,"dark"], ["fusion","ar",360,"light"],
  ["computer","de",360,"dark"]
];

async function openTools(room) {
  const tools = room.locator("details.quest-lesson-tools");
  if (!await tools.evaluate(node=>node.open)) await tools.locator("summary").first().click();
}

async function tryWrongCommand(panel, action, step, lang) {
  const editor = panel.locator(".quest-editor");
  await editor.fill("zzzz");
  await action.click();
  assert.equal(await panel.locator(".quest-feedback[data-ok=false]").getAttribute("data-ok"),"false");
  await openTools(panel.page().locator(".quest-room"));
  await panel.locator(".context-copy button").click();
  const manual = panel.locator(".context-copy textarea");
  assert(await manual.isVisible());
  const prompt = await manual.inputValue();
  assert(prompt.includes("zzzz"));
  assert(prompt.includes(step.instruction[lang]));
  assert(!prompt.includes(step.hint[lang]));
  assert(await manual.evaluate(field => field === document.activeElement &&
    field.selectionStart === 0 && field.selectionEnd === field.value.length));
  const include = panel.locator(".context-copy input");
  assert(await include.isChecked());
  if (lang === "ru") {
    await include.uncheck();
    await panel.locator(".context-copy button").click();
    const minimal = await manual.inputValue();
    assert(minimal.includes(step.instruction[lang]));
    assert(!minimal.includes("zzzz"));
  }
  assert.equal(await panel.page().locator(".quest-room").getAttribute("data-view"),"1");
  assert.equal(await editor.inputValue(),"");
  assert.equal(await panel.locator(".lx-entry").last().locator("code").innerText(),"zzzz");
  assert(await panel.locator(".lx-entry").last().locator(".lx-error").isVisible());
  await openTools(panel.page().locator(".quest-room"));
  await panel.locator("details.quest-lesson-tools > summary").click();
  await editor.press("ArrowUp");
  assert.equal(await editor.inputValue(),"zzzz");
  await editor.press("ArrowDown");
  assert.equal(await editor.inputValue(),"");
}

function textAnswer(step) {
  return Array.isArray(step.answer) ? step.answer[0] : step.answer;
}

async function operate(panel, step, mobile) {
  if (step.gesture === "move" && !mobile) {
    const tiles = panel.locator(".quest-tile");
    await tiles.first().dragTo(tiles.nth(1));
  } else if (step.kind === "objects" || step.kind === "sequence") {
    for (const id of step.answer) await panel.locator('.quest-tile[data-item="'+id+'"]').click();
  } else if (step.kind === "dials") {
    for (const [index,dial] of step.dials.entries()) {
      const range = panel.locator('input[type="range"]').nth(index);
      if (step.id==="fusion-function" && index===0) assert(!(await panel.locator(".quest-dial").nth(1).isVisible()));
      assert(await range.isVisible());
      await range.focus();
      await range.press("Home");
      for (let n=dial.min; n<step.answer[dial.id]; n+=dial.step) await range.press("ArrowUp");
      assert.equal(Number(await range.inputValue()),step.answer[dial.id]);
    }
  } else {
    await panel.locator(".quest-editor").fill(textAnswer(step));
  }
}

async function tabTo(page, control) {
  for (let count = 0; count < 20; count++) {
    await page.keyboard.press("Tab");
    if (await control.evaluate(node => node === document.activeElement)) {
      assert(await control.evaluate(node => node.matches(":focus-visible")), "Keyboard focus must remain visible");
      return;
    }
  }
  assert.fail("Current practice control was unreachable by Tab");
}

async function checkFirstFile(panel, mobile) {
  const page = panel.page();
  const desk = panel.locator(".desk-home");
  const note = desk.locator('[data-item="note"]');
  const folder = desk.locator('[data-item="folder"]');
  const zoom = panel.locator(".desk-zoom");
  assert(await note.evaluate(node => node.hasAttribute("data-next")));
  await folder.click();
  assert.equal(await page.locator(".quest-room").getAttribute("data-view"), "1");
  assert.equal(await note.getAttribute("aria-pressed"), "false");
  const small = await desk.boundingBox();
  await zoom.click();
  const dialog = page.locator("dialog.desk-focus[open]");
  assert(await dialog.isVisible());
  const enlarged = await desk.boundingBox();
  assert(enlarged.width >= small.width && enlarged.height >= small.height, "Enlarging must keep the exercise visible");
  await page.keyboard.press("Escape");
  await page.locator("dialog.desk-focus").waitFor({state:"detached"});
  assert(await zoom.evaluate(node => node === document.activeElement));
  await tabTo(page, note);
  await page.keyboard.press("Enter");
  assert.equal(await note.getAttribute("aria-pressed"), "true");
  assert(await folder.evaluate(node => node.hasAttribute("data-next")));
  assert(!(await note.evaluate(node => node.hasAttribute("data-next"))));
  if (mobile) {
    await tabTo(page, folder);
    await page.keyboard.press("Enter");
  } else {
    await note.dragTo(folder);
  }
}

async function checkInstrument(panel, step, lang) {
  const format = new Intl.NumberFormat(lang).format;
  if (step.kind === "terminal") {
    assert.equal(await panel.locator(".quest-command-line input").inputValue(),textAnswer(step));
  } else if (step.instrument === "seeds") {
    assert.equal(await panel.locator(".quest-soil i").count(),6);
    assert.deepEqual(await panel.locator(".quest-pot-label").allTextContents(),
      ["A","B","C"].map(pot => pot+" · "+format(2)));
    assert.equal(await panel.locator(".quest-dials .quest-adjust:disabled").count(),3);
  } else if (step.instrument === "ruler") {
    assert.equal(await panel.locator(".quest-ruler .is-left").innerText(),format(2));
    assert.equal(await panel.locator(".quest-ruler .is-right").innerText(),format(8));
    assert((await panel.locator(".quest-measurement").innerText()).includes(format(6)+" mm"));
    assert.equal(await panel.locator(".quest-scene").getAttribute("dir"),"ltr");
  } else if (step.instrument === "display") {
    assert.equal(await panel.locator(".quest-display-pointer").evaluate(e=>getComputedStyle(e).width),"31px");
    assert.equal(await panel.locator(".quest-test-display").evaluate(e=>e.style.getPropertyValue("--brightness")),"39%");
  }
}

async function distributeSeeds(panel, animated) {
  const pots = panel.locator(".quest-soil");
  assert.deepEqual(await pots.evaluateAll(nodes=>nodes.map(node=>node.childElementCount)),[0,0,0]);
  // Keep the first seed in the soil when adding the second. Its own drop must
  // not restart just because the stock or a different pot changed.
  const expected = [0,0,0];
  for (const i of [0,1,2,0,1,2]) {
    await panel.locator(".quest-adjust").filter({hasText:/^\+$/}).nth(i).click();
    expected[i]++;
    assert.deepEqual(await pots.evaluateAll(nodes=>nodes.map(node=>node.childElementCount)),expected);
    if (i===0 && expected[i]===1) await pots.first().evaluate(pot=>{window.firstQuestSeed=pot.firstElementChild;});
    assert(await pots.first().evaluate(pot=>pot.firstElementChild===window.firstQuestSeed));
    const name = await pots.nth(i).locator("i").last().evaluate(node=>getComputedStyle(node).animationName);
    assert.equal(name,animated ? "quest-seed-fall" : "none");
  }
}

async function observeSignalFrames(panel, animated) {
  await panel.evaluate((surface,moving) => {
    window.testSignalPlayback = new Promise(resolve => {
      const seen = [], deadline = performance.now()+10000;
      function sample() {
        const reel = surface.querySelector(".quest-signal-reel");
        if (reel) {
          const box = reel.getBoundingClientRect();
          const middle = box.top + box.height/2;
          const index = [...reel.children].findIndex(frame=>{
            const rect=frame.getBoundingClientRect();
            return rect.top<=middle && middle<rect.bottom;
          });
          if (index!==seen.at(-1)) seen.push(index);
          if (!moving || index===reel.childElementCount-1) { resolve(seen); return; }
        }
        if (performance.now()>=deadline) resolve(seen);
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
  },animated);
}

async function checkSignalFrames(panel, animated) {
  const {QUEST_FRAMES} = await import("../gratis-lernen/quest-frames.mjs");
  const player = panel.locator(".quest-signal-player");
  await player.waitFor();
  const frames = player.locator(".quest-signal-reel > span");
  assert.deepEqual(await frames.allTextContents(),QUEST_FRAMES);
  const positions = await panel.page().evaluate(()=>window.testSignalPlayback);
  assert.deepEqual(positions,animated ? QUEST_FRAMES.map((_,i)=>i) : [QUEST_FRAMES.length-1]);
  const fullOutput = panel.locator(".lx-entry").last().locator("pre.lx-output");
  assert.equal(await fullOutput.textContent(),QUEST_FRAMES.join("\n"));
}

async function downloadWith(page,button) {
  const [file] = await Promise.all([page.waitForEvent("download"),button.click()]);
  return {name:file.suggestedFilename(),text:await readFile(await file.path(),"utf8")};
}

async function play(browser, base, [track,lang,width,colorScheme]) {
  const mobile = width < 400;
  const context = await browser.newContext({viewport:{width,height:880},hasTouch:mobile,colorScheme,
    reducedMotion:mobile ? "reduce" : "no-preference",acceptDownloads:true});
  try {
    const page = await context.newPage();
    await watchDepartures(page);
    const errors = [];
    page.on("pageerror",err=>errors.push(err.message));
    if (lang === "en") {
      await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type,...options) {
          if (type.includes("webgl")) return null;
          return getContext.call(this,type,...options);
        };
      });
    }
    // Keep clipboard data inside the test page and exercise both fallback paths.
    await page.addInitScript(language => {
      const clipboard = language === "ru" ? undefined : {writeText:async text => {
        if (language === "ar") throw new Error("clipboard disabled");
        window.copiedText = text;
      }};
      Object.defineProperty(navigator,"clipboard",{value:clipboard});
    },lang);
    const file = pathToFileURL(path.join(repo,"gratis-lernen/catalog/quest-"+track+".mjs"));
    const chapters = (await import(file))[track].stages;
    const steps = chapters.flatMap(chapter => chapter.steps);
    const {getQuestCampaign,getJourneyStages} = await import(pathToFileURL(path.join(repo,"gratis-lernen/catalog/quests.mjs")));
    const stages = getJourneyStages(track,lang);
    const stageIds = chapters.flatMap(chapter =>
      chapter.steps.map(() => stages.find(stage => stage.chapters.includes(chapter.id)).id));
    if(track==="bash" && lang==="ru") {
      await page.goto(base+"?lang="+lang+"#course/bash/bash-node-run");
      await page.locator('main a[href="#course/bash"]').waitFor();
      assert.equal(await page.locator(".quest-room,.quest-editor").count(),0);
    }
    await page.goto(base+"?lang="+lang+(mobile ? "#course" : "#home"));
    const choices = page.locator(".quest-portal a.quest-route");
    const ids = ["computer","fusion","bash"];
    await choices.first().waitFor();
    assert.equal(await page.locator(".station-gate, .quest-portal canvas").count(),0);
    assert.deepEqual(await choices.evaluateAll(nodes => nodes.map(node => node.dataset.track)),ids);
    for (const [i,id] of ids.entries()) {
      const choice = choices.nth(i);
      const course = getQuestCampaign(id,lang);
      assert.equal(await choice.getAttribute("href"),"#course/"+id);
      assert.equal(await choice.locator(".station-name").innerText(),course.title);
      assert.equal(await choice.locator(".station-caption").innerText(),course.outcome);
      assert(await choice.locator(".station-caption").isVisible());
    }
    const selected = choices.filter({has:page.locator(".station-name",{hasText:getQuestCampaign(track,lang).title})});
    if (mobile) await selected.tap();
    else { await selected.focus(); await selected.press("Enter"); }
    await page.waitForURL(new RegExp("#course/"+track+"$"));
    const room = page.locator(".quest-room"), panel = room.locator(".quest-console");
    const action = panel.locator(".quest-primary");
    await room.waitFor();
    const flight = room.locator(".quest-flight");
    const titles = steps.map(step=>step.title[lang]);
    const firstLaunch = await staged(room,stages[0].title,titles.slice(1),lang);
    const renderer = await flight.getAttribute("data-renderer");
    if (lang==="en") assert.equal(renderer,"canvas2d");
    else if (!mobile) {
      const supportsWebGL = await page.evaluate(()=>{
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2") || probe.getContext("webgl");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        return Boolean(gl);
      });
      assert.equal(renderer,supportsWebGL ? "webgl" : "canvas2d");
    }
    else assert(["webgl","canvas2d"].includes(renderer),renderer);
    let shots, firstExterior;
    if (!mobile) {
      firstExterior = await sampleScene(room);
      await observeJourney(room);
      await room.locator("h1").focus();
      await page.keyboard.press("Tab");
      assert(await firstLaunch.evaluate(button => button === document.activeElement));
      await page.keyboard.press("Enter");
      await landed(room);
      shots = await checkTravel(room,firstExterior);
      // Only the first flight needs wall-clock sampling for this scenario.
      await page.emulateMedia({reducedMotion:"reduce"});
    } else {
      await observeJourney(room);
      await firstLaunch.tap();
      await landed(room);
      assert(!(await page.evaluate(()=>window.journeyTrace)).some(state=>state.motion==="travelling"),
        "Reduced motion reaches the lesson without rendering animated travel frames");
    }
    assert.equal(await flightCount(page),1);
    if (lang === "de") {
      // Reload even before answering the first exercise. Arrival alone is enough.
      await page.reload();
      await landed(room);
      assert.equal(await flightCount(page),0);
      assert.equal(await panel.locator("h1").textContent(),titles[0]);
    }
    let files = 0;
    let internalNexts = 0;
    let stageChanges = 0;
    for (const [i,step] of steps.entries()) {
      await landed(room);
      const animateInstrument = (lang==="en" && step.instrument==="seeds") || (lang==="ru" && step.id==="bash-frames");
      if (animateInstrument) await page.emulateMedia({reducedMotion:"no-preference"});
      assert.equal(await room.getAttribute("data-view"),"0");
      assert.equal(await panel.locator(".quest-editor,form,.quest-result-pick").count(),0);
      assert.equal(await panel.locator("h1").innerText(),step.title[lang]);
      const cue=(await import("../gratis-lernen/quest-cues.mjs")).questCue(step.id,lang);
      await panel.locator("[data-lesson-object]").click();
      const boot=step.id==="computer-boot";
      const linux=track==="bash";
      const exterior=room.locator("[data-computer-exterior]");
      if(boot)await exterior.waitFor();
      else await panel.locator("form").waitFor();
      assert.equal(await room.getAttribute("data-view"),"1");
      await checkFutureAbsent(room,titles.slice(i+1));
      const direct = track === "computer" || step.id === "fusion-label";
      if(boot) {
        assert(await panel.evaluate(node=>Boolean(node.closest("[inert]"))));
        assert.equal(await exterior.getAttribute("dir"),lang==="ar"?"rtl":"ltr");
      } else {
        assert.equal(await panel.locator("h1").innerText(),step.startLabel[lang]);
        const instruction=panel.locator(".quest-instruction:not(.is-writing)");
        await instruction.waitFor();
        assert.equal(await instruction.textContent(),cue.instruction);
        const object = panel.locator(".desk-screen:visible, .qw-environment > :first-child:visible, .quest-potting-bench:visible, .quest-pot:visible, .quest-rule-bench:visible, .lx-window:visible").first();
        assert(await object.isVisible(),step.id+" needs a visible practice object");
        assert.equal(await panel.locator(":scope > pre.quest-scene").count(),0);
        assert.equal(await panel.locator("form [type=submit]").count(),direct ? 0 : 1);
      }
      if (step.id === "bash-list" || step.id === "bash-mkdir") {
        const input = panel.locator(".lx-command-input");
        const send = async command => {
          await input.fill(command);
          await input.press("Enter");
          assert.equal(await room.getAttribute("data-view"),"1");
        };
        // Set up both common collisions in different runs, then repair in the same terminal.
        if (step.id === "bash-list") {
          await send((lang === "ru" ? "touch" : "mkdir") + " projekt/signal");
        } else {
          const repair = (lang === "ru" ? "rm" : "rmdir") + " signal";
          await send("mkdir signal");
          assert((await panel.locator(".lx-entry").last().locator(".lx-error").innerText()).includes(repair));
          await send(repair);
          assert.equal(await panel.locator('.lx-item[data-path="/werkstatt/projekt/signal"]').count(),0);
        }
      }
      if (step.id === "bash-read") {
        const input = panel.locator(".lx-command-input");
        await input.fill("rm signal.json");
        await input.press("Enter");
        const refusal = panel.locator(".lx-entry").last().locator(".lx-error");
        assert((await refusal.innerText()).includes("signal.json"));
        assert.equal(await room.getAttribute("data-view"),"1");
      }
      if (i===0 && track==="bash") {
        await tryWrongCommand(panel,action,step,lang);
        assert.equal(await room.getAttribute("data-journey"),"landed");
      }
      if (i===0 && lang==="en") {
        await openTools(room);
        await panel.locator(".context-copy button").click();
        assert((await page.evaluate(()=>window.copiedText)).includes(step.instruction.en));
        assert.equal(await panel.locator(".context-copy textarea").isVisible(),false);
      }
      if (boot) {
        const part=id=>exterior.locator('[data-exterior-part="'+id+'"]');
        const hw=id=>exterior.locator('[data-exterior-action="'+id+'"]');
        assert(await hw("enter").isDisabled());
        await hw("switch").click();
        assert.equal(await exterior.getAttribute("data-powered"),"false");
        assert((await exterior.locator(".hw-cue").textContent()).trim());
        await hw("connect").click();
        assert.equal(await exterior.getAttribute("data-power"),"true");
        assert.equal(await exterior.getAttribute("data-powered"),"false");
        await hw("switch").click();
        assert.equal(await exterior.getAttribute("data-powered"),"true");
        for (const id of ["display","keyboard"]) {
          await part(id).click();await hw("connect").click();
          assert.equal(await exterior.getAttribute("data-"+id),"false");
          assert(await hw("enter").isDisabled());
          await hw("connect").click();
          assert.equal(await exterior.getAttribute("data-"+id),"true");
        }
        await hw("test").click();
        assert(await hw("enter").isEnabled());
        await hw("enter").click();
        assert.equal(await exterior.count(),0);
        assert(!(await panel.evaluate(node=>Boolean(node.closest("[inert]")))));
      } else if (step.instrument==="seeds") {
        await distributeSeeds(panel,animateInstrument);
        if (animateInstrument) await page.emulateMedia({reducedMotion:"reduce"});
      } else {
        if (step.id === "computer-move") {
          await checkFirstFile(panel,mobile);
        } else if (step.id === "computer-edit") {
          const field = panel.locator(".desk-ink");
          const save = panel.locator(".desk-save");
          assert.equal(await field.inputValue(),"Luna 1");
          await save.click();
          assert(await panel.locator('.quest-feedback[data-ok="false"]').isVisible());
          await field.click();
          await page.keyboard.press("End");
          await page.keyboard.press("Backspace");
          assert.equal(await save.getAttribute("data-next"),null);
          await page.keyboard.type("7");
          assert(await save.evaluate(node => node.hasAttribute("data-next")));
          if (mobile) await save.tap();
          else await page.keyboard.press("Control+s");
        } else {
          if (step.id === "computer-open") assert.equal(await panel.locator(".desk-screen [data-next]").count(),0);
          await operate(panel,step,mobile);
        }
        if (step.id === "computer-scale") {
          await checkInstrument(panel,step,lang);
          await panel.locator(".desk-apply").click();
        }
      }
      if (!direct) {
        await checkInstrument(panel,step,lang);
        if (step.id==="bash-frames") await observeSignalFrames(panel,animateInstrument);
        await action.click();
      }
      const firstDesk = panel.locator(".desk-first-desktop");
      await (boot ? firstDesk : panel.locator(".quest-result-pick").first()).waitFor();
      assert.equal(await room.getAttribute("data-view"),"2");
      if (step.id==="bash-frames") {
        await checkSignalFrames(panel,animateInstrument);
        if (animateInstrument) await page.emulateMedia({reducedMotion:"reduce"});
      }
      assert.equal(await room.getAttribute("data-journey"),"landed");
      assert.equal(await flight.getAttribute("data-motion"),"docked");
      assert.equal(await panel.locator(".quest-editor").count(),0);
      if (linux && step.kind==="terminal") {
        const entry=panel.locator(".lx-entry").last();
        assert.equal(await entry.locator("code").textContent(),textAnswer(step));
        if(step.output) assert.equal(await entry.locator(".lx-output").textContent(),step.output);
        if(step.id==="bash-list"){
          assert.deepEqual(await panel.locator(".lx-files-grid .lx-item").evaluateAll(nodes=>nodes.map(node=>node.dataset.path)),["/werkstatt/eingang","/werkstatt/projekt"]);
          assert.equal(await panel.locator(".lx-linked-output samp").innerText(),"eingang  projekt");
        }
      }
      if (boot) {
        const layout = await firstDesk.evaluate(desk => {
          const frame = desk.getBoundingClientRect();
          const labels = [desk.querySelector(".desk-system"),desk.querySelector("h1"),
            desk.closest(".quest-room").querySelector(".quest-exit"),document.querySelector(".in-quest-room > .lesson-sound")];
          const boxes = labels.map(label=>label.getBoundingClientRect());
          return {
            fillsViewport:frame.width >= innerWidth-2 && frame.height >= innerHeight-2,
            clearHeader:boxes.every((a,i)=>a.width > 0 && a.height > 0 && boxes.slice(i+1).every(b=>
              a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top))
          };
        });
        assert.deepEqual(layout,{fillsViewport:true,clearHeader:true},lang+" desktop header at "+width+"px");
        const folder = firstDesk.locator('[data-item="folder"]');
        const next = panel.locator("[data-desktop-continue]");
        assert(!(await next.isVisible()) || await next.isDisabled());
        if (mobile) {
          await tabTo(page,folder);
          await page.keyboard.press("Enter");
        } else await folder.click();
        const window = firstDesk.locator(".desk-first-window");
        await window.waitFor();
        assert(await window.evaluate(node=>node===document.activeElement));
        assert.equal(await room.getAttribute("data-view"),"2");
        assert(await next.isEnabled());
        if (mobile) {
          await tabTo(page,next);
          await page.keyboard.press("Enter");
        } else await next.click();
      } else {
        if (i===0 || cue.probe) {
          await panel.getByRole("button",{name:cue.other,exact:true}).click();
          assert.equal(await room.getAttribute("data-view"),"2");
          assert(await panel.locator(".quest-feedback").isVisible());
          if (cue.probe) {
            assert.equal(await panel.locator(".quest-feedback").innerText(),cue.retry);
            if (linux) assert(await panel.locator('.lx-transfer-card [data-key="'+cue.probe.key+'"][data-field-hint]').isVisible());
            else assert(await panel.locator(".qw-transfer").isVisible());
          }
        }
        await panel.getByRole("button",{name:cue.correct,exact:true}).click();
      }
      await panel.locator('.quest-feedback[data-ok="true"]').waitFor();
      assert.equal(await room.getAttribute("data-view"),"3");
      if (step.id==="computer-scale") {
          const opener = panel.locator(".practice-open");
          await opener.click();
          const guide = panel.locator(".practice-dialog[open]");
          for (const device of ["windows","mac","linux","android","iphone"]) {
            await guide.locator("select").selectOption(device);
            const first = await guide.locator(".practice-step p").innerText();
            await guide.locator(".practice-next").click();
            assert.notEqual(await guide.locator(".practice-step p").innerText(),first);
            assert(await guide.locator(".practice-sources a").count()>0);
          }
          await page.keyboard.press("Escape");
          assert(await opener.evaluate(node => node === document.activeElement));
      }
      const completedStage = stageIds[i] !== stageIds[i+1];
      assert.equal(await panel.locator(".quest-stage-complete").count(),Number(completedStage));
      await checkFutureAbsent(room,titles.slice(i+1));
      if (steps[i+1]) assert(!(await action.textContent()).includes(steps[i+1].startLabel[lang]));
      if (step.fileName) {
        const work = await downloadWith(page,panel.locator(".quest-actions button").last());
        assert.equal(work.name,step.fileName);
        assert.equal(work.text,textAnswer(step));
        files++;
      }
      assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),"viewport "+lang+" "+step.id);
      if (i===0) {
        await openTools(room);
        await panel.locator("details.quest-lesson-tools button").click();
        assert.equal(await panel.locator(".quest-log-entry").count(),1);
        await panel.locator("button.quest-text-link").click();
        assert(await panel.locator("a[href^='#read/']").count());
        await action.click();
        assert.equal(await room.getAttribute("data-view"),"3");
      }
      if (i===0 && lang!=="ar") {
        await page.reload();
        await landed(room);
        assert.equal(await panel.locator("h1").textContent(),titles[i+1]);
        assert.equal(await flightCount(page),0);
        assert.equal(await room.locator(".quest-launch:visible").count(),0);
      } else if (steps[i+1]) {
        const sameStage = stageIds[i] === stageIds[i+1];
        const checkAnimatedDeparture = !mobile && !sameStage && !stageChanges && lang==="de";
        if (checkAnimatedDeparture) {
          // A separate real browser session returns at a saved boundary before the
          // learner started the next stage. Its flight stays available on demand.
          const restored = await browser.newContext({storageState:await context.storageState(),
            reducedMotion:"no-preference",viewport:{width,height:880},colorScheme});
          try {
            const tab = await restored.newPage();
            await watchDepartures(tab);
            await tab.goto(page.url());
            const nextRoom = tab.locator(".quest-room");
            const nextStage = stages.find(stage => stage.id === stageIds[i+1]);
            const launch = await staged(nextRoom,nextStage.title,titles.slice(i+2),lang);
            assert.equal(await flightCount(tab),0);
            const secondExterior = await sampleScene(nextRoom);
            const changed = changedPixels(firstExterior,secondExterior);
            assert(changed>.05,"Two distinct stage approaches should change at least 5% of the sampled image");
            await observeJourney(nextRoom);
            await launch.click();
            await landed(nextRoom);
            await checkTravel(nextRoom,secondExterior);
            assert.equal(await flightCount(tab),1);
            await tab.reload();
            await landed(nextRoom);
            assert.equal(await flightCount(tab),0);
            assert.equal(await nextRoom.locator("h1").textContent(),titles[i+1]);
            console.log(JSON.stringify({resumedBoundary:nextStage.id,changedApproachPixels:changed}));
          } finally { await restored.close(); }
        }
        if (checkAnimatedDeparture) {
          await page.emulateMedia({reducedMotion:"no-preference"});
          // Record the brief opening before the click so rendering load cannot hide it between polls.
          await room.evaluate(root => {
            window.stageDeparture = {};
            const observer = new MutationObserver(() => {
              const phase = root.dataset.departure;
              if (!phase) return;
              window.stageDeparture[phase] = {
                journey:root.dataset.journey,
                completed:root.querySelectorAll(".quest-stage-complete").length,
                instructions:[...root.querySelectorAll(".quest-instruction")].some(node=>node.getClientRects().length>0)
              };
              if (phase==="opening") observer.disconnect();
            });
            observer.observe(root,{attributes:true,attributeFilter:["data-departure"]});
          });
          await checkNext(room,action,titles[i+1],false);
          const departure = await page.evaluate(()=>window.stageDeparture);
          assert.equal(departure.leaving.journey,"landed");
          assert.equal(departure.leaving.completed,1);
          assert.equal(departure.opening.journey,"flight");
          assert.equal(departure.opening.instructions,false);
          await page.emulateMedia({reducedMotion:"reduce"});
        } else await checkNext(room,action,titles[i+1],sameStage);
        if (sameStage) internalNexts++;
        else stageChanges++;
      } else await action.click();
    }
    await page.locator('.quest-room[data-journey="summary"]').waitFor();
    assert.equal(await room.getAttribute("data-view"),"3");
    const log = JSON.parse((await downloadWith(page,action)).text);
    assert.deepEqual(log.answers.map(record=>record.stepId),steps.map(step=>step.id));
    assert(log.answers.every(record=>record.lang===lang));
    assert.equal(await room.locator(".quest-log-entry").count(),steps.length);
    if ((track==="bash" && lang==="ru") || (track==="fusion" && lang==="en")) {
      const step=steps.find(s=>s.id===(track==="bash" ? "bash-node-run" : "fusion-rate"));
      const row=panel.locator(".quest-log-entry").filter({has:page.locator("summary",{hasText:step.title[lang]})});
      await row.locator("summary").click();
      await row.locator(".quest-replay").click();
      await page.reload();
      await landed(room);
      assert.equal(await panel.locator("h1").innerText(),step.title[lang]);
      assert.equal(await room.locator(".quest-launch:visible").count(),0);
      await panel.locator("[data-lesson-object]").click();
      if (track==="bash") {
        const command=panel.locator(".lx-command-input");
        await command.fill("cat signal.json");
        await command.press("Enter");
        assert.match(await panel.locator(".lx-entry .lx-output").last().innerText(),/"kanal"\s*:\s*2/);
        assert.equal(await room.getAttribute("data-view"),"1");
      } else {
        const rate=panel.locator('input[type="range"]');
        await rate.press("Home");
        await rate.press("ArrowUp");
        await action.click();
        await panel.locator('.quest-feedback[data-ok="false"]').waitFor();
      }
      await operate(panel,step,mobile);
      await action.click();
      const cue=(await import("../gratis-lernen/quest-cues.mjs")).questCue(step.id,lang);
      await panel.getByRole("button",{name:cue.other,exact:true}).click();
      assert.equal(await room.getAttribute("data-view"),"2");
      if (track==="bash") assert(await panel.locator(".lx-transfer-card [data-field-hint]").isVisible());
      else assert(await panel.locator(".qw-transfer").isVisible());
      await panel.getByRole("button",{name:cue.correct,exact:true}).click();
      await panel.locator(".quest-primary").waitFor();
      assert.equal(await room.getAttribute("data-view"),"3");
      await room.locator(".quest-practice-return").click();
      await page.locator('.quest-room[data-journey="summary"]').waitFor();
      await page.reload();
      await page.locator('.quest-room[data-journey="summary"]').waitFor();
      assert.deepEqual(JSON.parse((await downloadWith(page,action)).text),log);
    }
    const expectedReading = getQuestCampaign(track,lang).stages.flatMap(stage => stage.lessonIds);
    assert.deepEqual(await panel.locator("details a[href^='#read/']").evaluateAll(links =>
      links.map(link => decodeURIComponent(link.hash.slice("#read/".length)))),expectedReading);
    await page.reload();
    await page.locator('.quest-room[data-journey="summary"]').waitFor();
    assert.equal(await room.getAttribute("data-view"),"3");
    assert.equal(await room.locator(".quest-launch:visible").count(),0);
    await room.locator("a.quest-exit").click();
    const finished = page.locator('.quest-portal a[data-track="'+track+'"] .station-progress');
    await finished.waitFor();
    assert((await finished.innerText()).trim().length>0);
    assert.deepEqual(errors,[]);
    assert.equal(stageChanges,stages.length-1);
    assert(internalNexts>0);
    console.log(JSON.stringify({track,lang,width,colorScheme,renderer,shots,steps:steps.length,files,stageChanges,internalNexts}));
  } finally { await context.close(); }
}

async function checkInterruptedJourney(browser,base) {
  const page = await browser.newPage({reducedMotion:"no-preference"});
  try {
    const errors = [];
    page.on("pageerror",error=>errors.push(error.message));
    const room = page.locator(".quest-room");
    await page.goto(base+"?lang=en#course/bash");
    await room.locator(".quest-launch").click();
    await page.locator('.quest-room[data-journey="flight"]').waitFor();
    await page.evaluate(()=>{location.hash="#course/fusion";});
    const {getJourneyStages} = await import("../gratis-lernen/catalog/quests.mjs");
    const title = getJourneyStages("fusion","en")[0].title;
    const launch = await staged(room,title,[],"en");
    await launch.click();
    await landed(room);
    assert.equal(await room.getAttribute("data-track"),"fusion");
    await room.locator("[data-lesson-object]").click();
    await room.locator(".quest-action").waitFor();
    assert.equal(await room.locator(".quest-action").count(),1);
    const canvas = room.locator(".quest-flight");
    const canLose = await canvas.evaluate(node=>{
      if (node.dataset.renderer !== "webgl") return false;
      const loss = node.getContext("webgl").getExtension("WEBGL_lose_context");
      if (!loss) return false;
      window.restoreQuestContext = ()=>loss.restoreContext();
      loss.loseContext();
      return true;
    });
    if (canLose) {
      await room.locator('.quest-flight[data-renderer="canvas2d"]').waitFor();
      assert.equal(await room.locator(".quest-action").count(),1);
      await page.evaluate(()=>window.restoreQuestContext());
      await room.locator('.quest-flight[data-renderer="webgl"]').waitFor();
      await landed(room);
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({interruptedFlight:"replaced",webglContextRestored:canLose}));
  } finally { await page.close(); }
}

async function checkStaticFallback(browser,base) {
  const page = await browser.newPage({reducedMotion:"reduce"});
  try {
    await page.addInitScript(()=>{
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type,...options) {
        if (type==="2d" || type.includes("webgl")) return null;
        return getContext.call(this,type,...options);
      };
    });
    await page.goto(base+"?lang=en#course/bash");
    const room = page.locator(".quest-room");
    const launch = room.locator(".quest-launch");
    await launch.waitFor();
    assert.equal(await room.locator(".quest-flight").getAttribute("data-renderer"),"static");
    await launch.click();
    await landed(room);
    await room.locator("[data-lesson-object]").click();
    assert(await room.locator(".quest-editor").isVisible());
    console.log(JSON.stringify({renderer:"static",lesson:"bash-location",editable:true}));
  } finally { await page.close(); }
}

async function checkLessonPacing(browser, base) {
  const page = await browser.newPage({reducedMotion:"reduce", viewport:{width:1100,height:800}});
  try {
    await watchDepartures(page);
    await page.goto(base+"?lang=en#course/bash");
    const room = page.locator(".quest-room"), panel = room.locator(".quest-console");
    await room.locator(".quest-launch").click();
    await landed(room);
    const launcher = panel.locator('.lx-desktop-launcher[data-lesson-object="bash-location"]');
    assert(await launcher.isVisible());
    assert.equal(await panel.locator(".lx-window:visible").count(),0);
    await tabTo(page, launcher);
    await page.keyboard.press("Enter");
    await page.emulateMedia({reducedMotion:"no-preference"});
    const count=await flightCount(page);
    const desktop=panel.locator(".linux-workstation"), command=panel.locator(".lx-command-input");
    const transcript=panel.locator(".lx-entry");
    const go=async(action,view)=>{
      await action();
      await room.locator('.linux-workstation[data-phase="'+view+'"]').waitFor();
      assert.equal(await room.getAttribute("data-transition"),null);
      assert.equal(await room.getAttribute("data-journey"),"landed");
      assert.equal(await flightCount(page),count);
    };
    await command.waitFor();
    assert(await command.evaluate(node => node === document.activeElement));
    assert.equal(await panel.locator(".lx-window:visible").count(),1);
    await page.keyboard.type("pwd");
    await go(()=>page.keyboard.press("Enter"),2);
    assert.equal(await transcript.last().locator(".lx-output").innerText(),"/werkstatt");
    await go(()=>panel.getByRole("button",{name:"/werkstatt",exact:true}).click(),3);
    await go(()=>panel.locator(".quest-next-step").click(),0);
    assert.equal(await room.getAttribute("data-lesson"),"bash-list");
    assert.equal(await transcript.last().locator("code").innerText(),"pwd");
    await go(()=>panel.locator("[data-lesson-object]").click(),1);
    // Inspect an unrelated folder without changing the learner's terminal directory.
    await panel.locator('.lx-item[data-path="/werkstatt/eingang"]').click();
    assert.equal(await panel.locator(".lx-path").innerText(),"/werkstatt/eingang");
    assert.equal(await panel.locator(".lx-prompt-path").innerText(),"/werkstatt");
    await panel.locator(".lx-file-back").click();
    await command.fill("ls");await go(()=>command.press("Enter"),2);
    assert.deepEqual(await transcript.locator("code").allTextContents(),["pwd","ls"]);
    assert.equal(await transcript.last().locator(".lx-output").innerText(),"eingang  projekt");
    assert.equal(await panel.locator(".lx-linked-output samp").innerText(),"eingang  projekt");
    // Exploring a different directory must not change the question or its reference output.
    const freePrompt=panel.locator(".lx-side-input");
    for(const text of ["cd /","clear","echo test"]) {
      await freePrompt.fill(text);
      await freePrompt.press("Enter");
    }
    assert.equal(await transcript.last().locator(".lx-output").innerText(),"test");
    assert.equal(await panel.locator(".lx-prompt-path").innerText(),"/");
    assert.equal(await panel.locator(".lx-linked-output samp").innerText(),"eingang  projekt");
    assert.equal(await room.getAttribute("data-view"),"2");
    await go(()=>panel.locator('.lx-item[data-path="/werkstatt/projekt"]').click(),3);
    assert.equal(await panel.locator(".lx-path").innerText(),"/werkstatt/projekt");
    assert.equal(await desktop.getAttribute("data-active"),"files");
    console.log(JSON.stringify({sameDesktop:true,pwdAndLsHistory:true,openedListedDirectory:true,extraFlights:0}));
  } finally { await page.close(); }
}

async function checkIncompleteEdition(browser,base) {
  const page = await browser.newPage();
  try {
    await page.route("**/quest-desktop.mjs",route => route.fulfill({status:404,body:""}));
    await page.goto(new URL("?lang=de#course/computer",base).href);
    await page.getByRole("heading",{name:"Der Übungsraum konnte nicht geladen werden."}).waitFor();
    await page.locator("main").getByRole("link",{name:"Mein Profil"}).click();
    await page.locator("#content h1").waitFor();
    assert.equal(new URL(page.url()).hash,"#profile");
    assert.equal(await page.locator(".profile-link").getAttribute("href"),"#profile");
  } finally { await page.close(); }
}

async function main() {
  const server = spawn(process.execPath,["werkzeug/serve.js"],{cwd:repo,windowsHide:true,stdio:["ignore","pipe","inherit"]});
  let browser;
  try {
    const [message] = await once(server.stdout,"data");
    const base = new URL("/gratis-lernen/",message.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,headless:true,
      args:["--enable-unsafe-swiftshader"]});
    await checkIncompleteEdition(browser,base);
    await checkInterruptedJourney(browser,base);
    await checkStaticFallback(browser,base);
    await checkLessonPacing(browser,base);
    for (const scenario of scenarios) await play(browser,base,scenario);
    console.log("Chrome "+browser.version()+" · "+scenarios.length+" quest runs passed");
  } finally { await browser?.close(); server.kill(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
