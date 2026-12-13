import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { once } from "node:events";
import { courseText } from "../gratis-lernen/course-copy.mjs";
import { COURSE_STAGES } from "../gratis-lernen/catalog/course.mjs";
import { getJourneyStages } from "../gratis-lernen/catalog/quests.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const {staged,landed,checkFutureAbsent,watchDepartures,flightCount,checkNext} = require("./quest-journey-check.cjs");
// Drive the visible instruments with the operations in each transfer prompt.
const explorations={
  "stage-01-a":["print"], "stage-01-b":["token-0","token-2","token-1"],
  "stage-02-a":["add"], "stage-02-b":[2],
  "stage-03-a":[2], "stage-03-b":[2500],
  "stage-04-a":[2], "stage-04-b":[1,"units"],
  "stage-05-a":["open","open","open"], "stage-05-b":["saveB","saveA","readA"],
  "stage-06-a":["lower","upper"], "stage-06-b":["C"],
  "stage-07-a":["1","2","3"], "stage-07-b":["Q"],
  "stage-08-a":["read","tail","tail"], "stage-08-b":["run"],
  "stage-09-a":["copy"], "stage-09-b":["cmp","author"],
  "stage-10-a":["20|CLASS","21|CLASS"], "stage-10-b":["verify","approve"],
  "stage-11-a":["update"], "stage-11-b":["write","abort","restart"],
  "stage-12-a":["scan","size","scan"], "stage-12-b":["check","change","restart","restore"]
};
const experiments={
  "stage-01-b":["token-0","token-1","token-2","token-3"],
  "stage-02-a":["remove","add"], "stage-02-b":[3],
  "stage-03-a":[3], "stage-03-b":[3500],
  "stage-04-a":[3], "stage-04-b":[2,"units"],
  "stage-05-a":["open","open","open"], "stage-05-b":["saveA","saveB","readB"],
  "stage-06-a":["lower","upper"], "stage-06-b":["E"],
  "stage-07-a":["1","2","3"], "stage-07-b":["C"],
  "stage-08-a":["read"], "stage-08-b":["run","pipe-1"],
  "stage-09-a":["copy","measure"], "stage-09-b":["cmp","author"],
  "stage-10-a":["31|PUBLIC","31|CLASS"], "stage-10-b":["verify","name","approve"],
  "stage-11-a":["update","S"], "stage-11-b":["write","activate","restart","restore"],
  "stage-12-a":[2], "stage-12-b":["check","control","change","restart","restore"]
};
async function useModel(bench,recipe){
  for(const part of recipe){
    if(part==="restart" && await bench.getAttribute("data-model")==="stage-12-b"){
      const choose=bench.locator("button.obs-revision");
      const feedback=bench.locator(".observation-model-output");
      const prompt=await feedback.textContent();
      assert.equal(await choose.count(),2);
      await choose.first().click();
      assert.notEqual(await feedback.textContent(),prompt,"A restart is not a rollback");
      assert.equal(await choose.count(),2);
      assert.equal(await bench.locator('.obs-record,[data-part="restore"]').count(),0);
    }
    if(typeof part==="number")await bench.locator(".obs-rail input").fill(String(part));
    else await bench.locator('button[data-part="'+part+'"]').press("Enter");
  }
  switch(await bench.getAttribute("data-model")){
    case "stage-07-a":
      assert.deepEqual(await bench.locator(".obs-verdict").evaluateAll(nodes=>nodes.map(n=>n.dataset.verdict)),["NO","UNKNOWN","YES"]);
      break;
    case "stage-09-a":
      assert.deepEqual(await bench.locator(".obs-copies").allTextContents(),recipe.includes("measure")?["PQR","U"]:["PQ"]);
      break;
    case "stage-12-b":
      assert.equal(await bench.locator(".obs-revision[data-active]").getAttribute("data-version"),recipe.includes("control")?"v7":"v1");
      assert.equal(await bench.locator(".obs-unknown").count(),Number(recipe.includes("control")));
      assert.doesNotMatch(await bench.locator(".observation-model-output").textContent(),/YES · NO/);
      break;
  }
}
const root = new URL("../", import.meta.url);
const temporary = await mkdtemp(join(tmpdir(), "halveth-course-browser-"));
const server = spawn(process.execPath, ["werkzeug/serve.js"], {cwd:root,windowsHide:true,stdio:["ignore","pipe","inherit"]});
let browser;
try {
  const [message] = await once(server.stdout,"data");
  const base = new URL("/gratis-lernen/", message.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
  browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined, headless:true});
  const lessons = COURSE_STAGES.flatMap(stage => stage.lessons);
  const bash = process.env.BASH_BIN || "bash";
  const state = join(temporary,"original.state").replaceAll("\\","/");
  const note = join(temporary,"note.json").replaceAll("\\","/");
  const original = ["ath/kursanfang/leviathan-klasse.sh","--state",state,"--no-animation","--no-color"];
  execFileSync(bash, original, {cwd:root,input:"printf 'Hallo!\\n'\nq\n"});
  execFileSync(bash, [...original,"--export",note], {cwd:root});
  for (const [lang,width,scheme] of [["de",1280,"light"],["en",400,"dark"],["ar",360,"light"],["ru",380,"dark"]]) {
    const context = await browser.newContext({viewport:{width,height:820},colorScheme:scheme,reducedMotion:"reduce"});
    try {
      const page = await context.newPage();
      await watchDepartures(page);
      const errors = [];
      page.on("pageerror",err=>errors.push(err.message));
      await page.goto(base + "?lang=" + lang + "#course/beobachtung");
      const room = page.locator('.quest-room[data-track="beobachtung"]');
      const panel = room.locator(".quest-console"), heading = panel.locator("h1");
      const action = panel.locator(":scope > .quest-primary");
      const titles = lessons.map(lesson=>courseText(lesson.id,lang));
      const stages = getJourneyStages("beobachtung",lang);
      const stageIds = COURSE_STAGES.flatMap(chapter =>
        chapter.lessons.map(() => stages.find(stage => stage.chapters.includes(chapter.id)).id));
      const launch = await staged(room,stages[0].title,titles.slice(1),lang);
      assert.equal(await page.locator("html").getAttribute("dir"),lang==="ar"?"rtl":"ltr");
      await launch.click();
      await landed(room);
      assert.equal(await flightCount(page),1);
      assert.equal(await room.locator(".quest-station-link").count(),0);
      await heading.focus();
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowRight");
      assert.equal(await room.getAttribute("data-view"),"0");

      async function manipulate(lesson) {
        const bench=panel.locator('.observation-bench[data-model="'+lesson.id+'"]');
        const state=bench.locator(".observation-model-board, .observation-model-output");
        const snapshot=()=>state.evaluateAll(nodes=>nodes.map(node=>node.innerHTML));
        const initial=await snapshot();
        const reset=bench.locator(".observation-model-reset");
        assert.equal(await reset.isDisabled(),true,lesson.id);
        const first=bench.locator("button[data-part]:not(:disabled), .obs-rail input").first();
        await first.focus();
        await page.keyboard.press(await first.evaluate(el=>el.matches("input")?"ArrowRight":"Enter"));
        assert.equal(await reset.isEnabled(),true,lesson.id);
        assert.equal(await bench.evaluate(node=>{
          const button=node.querySelector(".observation-model-reset");
          const box=button.getBoundingClientRect();
          return box.width>=44 && box.height>=44 && [...node.querySelectorAll("button,input")].every(part=>{
            if(part===button || !part.getClientRects().length)return true;
            const rect=part.getBoundingClientRect();
            return rect.top>=box.bottom || rect.bottom<=box.top || rect.left>=box.right || rect.right<=box.left;
          });
        }),true,lesson.id+" reset overlaps "+lang);
        assert.notDeepEqual(await snapshot(),initial,lesson.id);
        assert.equal(await bench.evaluate(node => node.scrollWidth<=node.clientWidth+1),true,lesson.id+" layout "+lang);
        if(process.env.QUEST_MODEL_SCREENSHOTS && lesson.id==="stage-03-b" && await room.getAttribute("data-view")==="2") {
          await page.screenshot({path:join(process.env.QUEST_MODEL_SCREENSHOTS,"beobachtung-messbecher-"+lang+".png")});
        }
        await reset.click();
        assert.deepEqual(await snapshot(),initial,lesson.id);
      }

      async function expectCheckpoint(index) {
        assert.equal(await panel.getAttribute("data-checkpoint"),String(index));
        assert.equal(await panel.locator(".checkpoint-trail li").count(),4);
        assert.equal(await panel.locator(".checkpoint-trail li").nth(index).getAttribute("aria-current"),"step");
      }

      async function completeLesson(lesson,wrongAttempt=false,rehearsing=false) {
        await landed(room);
        assert.equal(await room.getAttribute("data-view"),"0");
        assert.equal(await heading.textContent(),courseText(lesson.id,lang));
        await checkFutureAbsent(room,titles.slice(lessons.indexOf(lesson)+1));
        assert.equal(await panel.locator("input:not([type=range])").count(),0);
        await expectCheckpoint(0);
        assert.equal(await action.isDisabled(),true,lesson.id);
        await manipulate(lesson);
        assert.equal(await action.isVisible(),false,"Reset must revoke the observation");
        assert.equal(await action.isDisabled(),true,lesson.id);
        const workspace=panel.locator(".observation-bench");
        await useModel(workspace,explorations[lesson.id]);
        assert.equal(await action.isEnabled(),true,lesson.id);
        await action.click();
        await expectCheckpoint(1);
        assert.equal(await room.getAttribute("data-view"),"1");
        assert.equal(await room.locator('.quest-station-link[data-station="2"]').count(),0);
        assert.equal(await panel.locator("samp").count(),0);
        assert.equal(await panel.locator(".quest-scene").isVisible(),false);
        await panel.locator(".observation-source > summary").click();
        assert.equal(await panel.locator(".quest-scene").textContent(),lesson.operation);
        assert.equal(await panel.getByLabel(lesson.prediction[lang],{exact:true}).isVisible(),true);
        await panel.locator(".quest-editor").fill("A");
        await page.keyboard.press("Enter");
        assert.equal(await room.getAttribute("data-view"),"1");
        await expectCheckpoint(1);
        assert.equal(await panel.locator("samp").textContent(),lesson.output);
        assert.equal(await panel.locator(".quest-editor").inputValue(),"A");
        await action.click();
        await expectCheckpoint(2);
        assert.equal(await panel.locator("samp").count(),0);
        const input = panel.locator(".quest-editor");
        if (experiments[lesson.id]) {
          assert.equal(await input.isVisible(),false,lesson.id);
          await manipulate(lesson);
        }
        assert.equal(await input.inputValue(),"");
        if(lesson.id==="stage-01-b") {
          const bench=panel.locator(".observation-bench");
          await bench.locator('[data-part="token-0"]').click();
          await bench.locator(".obs-record").click();
          assert.equal(await input.inputValue(),"1 B");
          await expectCheckpoint(2);
          assert.equal(await panel.locator(".quest-feedback").textContent(),lesson.transfer.hint[lang]);
          await panel.locator(".observation-manual summary").click();
          await input.fill("wrong");
          await input.press("Enter");
          assert.equal(await input.getAttribute("aria-invalid"),"true");
          await panel.locator(".observation-manual summary").click();
          await bench.locator(".observation-model-reset").click();
        }
        if (wrongAttempt) {
          if (!await input.isVisible()) await panel.locator(".observation-manual summary").click();
          await input.fill("wrong");
          await page.keyboard.press("Enter");
          assert.equal(await input.getAttribute("aria-invalid"),"true");
          assert.equal(await panel.locator(".quest-feedback").textContent(),lesson.transfer.hint[lang]);
          await room.locator("details.quest-lesson-tools > summary").click();
          assert.equal(await room.locator(".context-copy button").isVisible(),true);
          if (experiments[lesson.id]) await panel.locator(".observation-manual summary").click();
        }
        const recipe=experiments[lesson.id];
        if(recipe) {
          const bench=panel.locator(".observation-bench");
          await useModel(bench,recipe);
          await bench.locator(".obs-record").click();
        } else {
          assert.equal(lesson.id,"stage-01-a");
          await input.fill(lesson.transfer.expected);
          await page.keyboard.press("Enter");
        }
        assert.equal(await room.getAttribute("data-view"),"3");
        assert.equal(await room.getAttribute("data-phase"),"solved");
        await expectCheckpoint(3);
        assert.equal(await panel.locator(".observation-solution").count(),1);
        if(lesson.id==="stage-03-a")assert.match(await panel.locator(".observation-solution").innerText(),/4 × 3 \+ 2 = 14/);
        if(lesson.id==="stage-04-b")assert.match(await panel.locator(".observation-solution").innerText(),/5000 ÷ 4 = 1250 µm/);
        const answer = rehearsing ? ".quest-output" : ".observation-earned samp";
        assert.equal(await panel.locator(answer).textContent(),lesson.transfer.expected);
        assert.equal(await room.getAttribute("data-journey"),"landed");
        await checkFutureAbsent(room,titles.slice(lessons.indexOf(lesson)+1));
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
      }

      await completeLesson(lessons[0],true);
      await page.reload();
      await landed(room);
      assert.equal(await flightCount(page),0);
      if (lang==="de") {
        await useModel(panel.locator(".observation-bench"),explorations["stage-01-b"]);
        await action.click();
        await room.locator("details.quest-lesson-tools > summary").click();
        await room.getByRole("button",{name:"Gespeicherte Antworten ansehen",exact:true}).click();
        assert.equal(await room.getAttribute("data-view"),"3");
        assert.equal(await heading.textContent(),"Gelöste Aufgaben");
        assert.equal(await panel.locator("ol li:visible").count(),1);
        await action.click();
        assert.equal(await room.getAttribute("data-view"),"1");
        assert.equal(await heading.textContent(),courseText(lessons[1].id,"de"));
        await room.locator("details.quest-lesson-tools > summary").click();
        await room.getByRole("button",{name:"Gespeicherte Antworten ansehen",exact:true}).click();
        await panel.locator('a[href="#course/files"]').click();
        const fileInput = page.locator('.course-panel input[type="file"]');
        await fileInput.setInputFiles(note);
        await page.locator('.course-panel a[href="#course/chapter"]').click();
        const starter=page.locator(".starter-room");
        await starter.getByText("Drei Plättchen liegen auf dem Tisch.",{exact:false}).waitFor();
        await starter.locator(".starter-advance").click();
        await starter.getByRole("button",{name:"Ein Plättchen dazulegen"}).click({clickCount:1});
        await starter.getByRole("button",{name:"Ein Plättchen dazulegen"}).click();
        await starter.getByRole("button",{name:"Antwort eingeben"}).click();
        await page.locator(".course-panel input").fill("5");
        await page.keyboard.press("Enter");
        await page.reload();
        await page.getByText("Auf A liegen fünf Plättchen,",{exact:false}).waitFor();
        await page.goto(base+"?lang=de#course/files");
        const downloading=page.waitForEvent("download");
        await page.locator(".course-panel button").click();
        const file=await downloading;
        const packet=JSON.parse(await readFile(await file.path(),"utf8"));
        assert.deepEqual(packet.answers,[{lessonId:lessons[0].id,answer:lessons[0].transfer.expected}]);
        const clean=await browser.newContext();
        try {
          const second=await clean.newPage();
          await watchDepartures(second);
          await second.goto(base+"?lang=de#course/files");
          await second.locator('input[type="file"]').setInputFiles(await file.path());
          await second.getByText(/Übungsstand eingelesen/).waitFor();
          await second.locator(".course-nav a").click();
          const restored = second.locator(".quest-room");
          await landed(restored);
          assert.equal(await flightCount(second),0);
          assert.equal(await restored.locator("h1").textContent(),titles[1]);
        } finally { await clean.close(); }
        await page.goto(base+"?lang=de#course/beobachtung");
        await landed(room);
        assert.equal(await flightCount(page),0);
      }
      for (let i=1;i<lessons.length;i++) {
        await completeLesson(lessons[i]);
        if (lessons[i+1]) await checkNext(room,action,titles[i+1],stageIds[i]===stageIds[i+1]);
        else await action.click();
      }
      await page.locator('.quest-room[data-journey="summary"]').waitFor();
      assert.equal(await room.getAttribute("data-phase"),"result");
      await heading.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await room.getAttribute("data-view"),"3");
      await panel.locator("summary").click();
      assert.equal(await panel.locator("ol li").count(),lessons.length);
      if (lang==="de") {
        const last=lessons.at(-1);
        const answers=await panel.locator("ol li bdi").allTextContents();
        await panel.locator("ol li").last().locator(".quest-replay").click();
        await completeLesson(last,true,true);
        await action.click();
        await page.locator('.quest-room[data-journey="summary"]').waitFor();
        await panel.locator("summary").click();
        assert.deepEqual(await panel.locator("ol li bdi").allTextContents(),answers);
      }
      await panel.locator('a[href="#course/files"]').click();
      const exporting=page.waitForEvent("download");
      await page.locator(".course-panel button").click();
      const data=JSON.parse(await readFile(await (await exporting).path(),"utf8"));
      assert.deepEqual(data.answers,lessons.map(lesson=>({lessonId:lesson.id,answer:lesson.transfer.expected})));
      assert.deepEqual(errors,[]);
      assert.equal(await flightCount(page),stages.length-1);
      console.log(lang,width,scheme,lessons.length+" projected lessons passed",stages.length+" distinct stages");
    } finally { await context.close(); }
  }
} finally {
  await browser?.close();
  server.kill();
  await rm(temporary,{recursive:true,force:true});
}
