"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const htmlEdition = require("../gratis-lernen/reading/html.json");


const formats = ["all", "courses", "game", "library", "workshop"];
const courses = ["computer", "fusion", "bash"];
const viewportByLanguage = { de: 1200, en: 375, ar: 360, ru: 390 };

async function checkWidth(page, stage) {
  const box = await page.evaluate(() => ({
    layout: document.documentElement.clientWidth,
    content: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
  }));
  assert.ok(box.content <= box.layout + 1, `${stage}: content ${box.content}px, viewport ${box.layout}px`);
}

async function checkBreakEven(page, url, lang) {
  url.hash = "read/mktg-9-3";
  await page.goto(url.href);
  const lab = page.locator('[data-model="break-even"]');
  const current = lab.locator(".reading-lab-moment:not([hidden])");
  await lab.locator(".reading-lab-start").click();
  await current.locator(".reading-lab-check").click();
  assert(await current.locator(".reading-lab-result-button").isDisabled());
  for (const [parameter, target] of [["price",9],["units",4]]) {
    const input = current.locator('input[type="text"][data-parameter="' + parameter + '"]');
    const text = lang==="ar" ? ["٩","۴"][Number(parameter==="units")] : String(target);
    await input.fill(text);
    assert.equal(await input.inputValue(),text);
  }
  const zero = await current.locator(".reading-lab-model-output").innerText();
  const units=current.locator('[data-parameter="units"]');
  await units.press("Enter");
  assert.equal(await current.locator(".reading-lab-result-button").isEnabled(),true);
  await units.fill("");
  assert.equal(await current.locator(".reading-lab-result-button").isDisabled(),true);
  assert.equal(await current.locator(".reading-lab-check").isDisabled(),true);
  assert.equal(await current.locator(".reading-lab-model-output").textContent(),"");
  await units.fill("4");
  await units.press("Enter");
  await current.locator(".reading-lab-result-button").click();
  await current.locator(".reading-lab-apply").click();
  const trace = current.locator(".reading-transfer-trace output");
  assert.deepEqual(await trace.allTextContents(),[zero]);
  // Four notebooks at one additional euro each raise the result by €4.
  const predicted = zero.replace(new Intl.NumberFormat(lang).format(0),new Intl.NumberFormat(lang).format(4));
  assert.notEqual(predicted,zero);
  await current.getByRole("button",{name:zero,exact:true}).click();
  assert((await current.locator(".reading-lab-feedback").innerText()).trim());
  assert.deepEqual(await trace.allTextContents(),[zero]);
  await current.getByRole("button",{name:predicted,exact:true}).click();
  assert.deepEqual(await trace.allTextContents(),[zero,predicted]);
  await current.locator(".reading-lab-reopen-round").click();
  assert.equal(await lab.getAttribute("data-checkpoint"),"0");
  await current.locator(".reading-lab-start").click();
  assert.equal(await current.locator('[data-parameter="price"]').inputValue(),"7");
  assert.equal(await current.locator('[data-parameter="units"]').inputValue(),"2");
  await checkWidth(page,lang + " model practice");
}

async function checkArabicPythonUpgrade(page, url) {
  url.hash = "read/py-0-1";
  await page.goto(url.href);
  const lab = page.locator('.reading-lab[data-lesson="py-0-1"]');
  await lab.waitFor();
  // The old second question used index 3. Its valid answer was 2.
  await page.evaluate(async () => {
    const [{createProfile}, {workbenchRecords}] = await Promise.all([
      import("/gratis-lernen/profile.mjs"), import("/gratis-lernen/workbench-records.mjs")
    ]);
    const guest = createProfile({workbench:workbenchRecords});
    try { guest.saveAttempt("quiz/py-0-1-3-arabic-v1", {wrong:[0,1], answer:2}); }
    finally { guest.dispose(); }
  });
  await page.reload();
  await lab.locator(".reading-lab-start").click();
  const shop = lab.locator('[data-answer="1"]');
  assert.ok(await shop.isEnabled(), "Old arithmetic mistakes must not disable the correct Shop answer");
  await shop.press("Enter");
  assert.ok(await lab.locator(".reading-lab-result-button").isEnabled());
  await page.reload();
  await lab.locator(".reading-lab-start").click();
  assert.equal(await shop.getAttribute("data-picked"), "true");
}

async function checkMasterQuiz(page, url) {
  const lesson = "js-master-quiz";
  const edition = require("../gratis-lernen/reading/js.json");
  const questions = Object.entries(edition.entries[lesson]).filter(([,block]) => block.question);
  url.hash = "read/" + lesson;
  await page.goto(url.href);
  const lab = page.locator('.reading-lab[data-lesson="' + lesson + '"]');
  const current = lab.locator(".reading-lab-moment:not([hidden])");
  const savedQuiz = () => page.evaluate(() => Object.entries(localStorage).filter(([key]) =>
    key.startsWith("gratis-lernen:progress:")).sort(([a],[b]) => a.localeCompare(b)));
  let firstProfile;
  for (const [round,[source,question]] of questions.slice(0,2).entries()) {
    await current.locator(".reading-lab-start").click();
    assert.equal(await lab.getAttribute("data-source-index"),source);
    assert.equal(await lab.locator("h2").innerText(),edition.words[question.question[0]][0]);
    for (const index of [(question.correct+1)%question.choices.length,question.correct]) {
      const option = current.locator('[data-answer="' + index + '"]');
      if (!await option.isVisible()) await current.locator('[data-preview="' + index + '"]').click();
      await option.press("Enter");
      assert.equal(await current.locator(".reading-lab-result-button").isEnabled(),index===question.correct);
    }
    if (round===0) {
      firstProfile=await savedQuiz();
      assert.ok(firstProfile.length);
      await current.locator(".reading-lab-result-button").click();
      await current.locator(".reading-lab-apply").click();
      await current.locator(".reading-lab-reopen-round").click();
    }
  }
  assert.deepEqual(await savedQuiz(),firstProfile,"A rehearsal must preserve the initial attempt and all credits");
}

async function checkCatalog(browser, campus, lang, width, catalog) {
  const context = await browser.newContext({
    locale: lang, viewport: { width, height: 800 }, reducedMotion: "reduce"
  });
  const errors = [];
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  try {
    const url = new URL(campus);
    url.searchParams.set("lang", lang);
    url.hash = "atlas";
    await page.goto(url.href);
    await page.locator(".atlas-search-toggle").click();
    const quick = page.locator(".atlas-quick-search input");
    const quickTitle = catalog.getQuestCampaign("fusion", lang).title;
    await quick.fill(quickTitle);
    await page.locator(".atlas-search-results button").filter({hasText:quickTitle}).first().click();
    const selected = page.locator('.uf-node[data-station-id="course/fusion"][aria-expanded=true]');
    await selected.waitFor();
    await page.locator('.universe-station[data-station-id="course/fusion"]').waitFor();
    assert.equal(await page.locator(".station-journal-note:visible").count(), 0);
    await checkWidth(page, lang + " quick search");
    url.hash = "atlas/all";
    await page.goto(url.href);
    const format = page.locator("[data-atlas-format]");
    const tracks = page.locator("[data-atlas-track]");
    const search = page.getByRole("searchbox");
    const results = page.locator("#atlas-results");
    await format.waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), lang);
    assert.equal(await page.locator("html").evaluate(node => getComputedStyle(node).direction), lang === "ar" ? "rtl" : "ltr");
    assert.equal(await format.inputValue(), "all");
    assert.deepEqual(await format.locator("option").evaluateAll(options => options.map(opt => opt.value)), formats);
    await checkWidth(page, lang + " atlas");

    await format.selectOption("courses");
    const courseMatches = await results.locator("a[href^='#course/']").evaluateAll(links => links.map(link => ({
      href: link.getAttribute("href"),
      label: link.textContent.trim()
    })));
    const mainCourses = courseMatches.filter(link => courses.some(id => link.href === "#course/" + id));
    assert.deepEqual([...new Set(mainCourses.map(link => link.href))], courses.map(id => "#course/" + id));
    for (const id of courses) {
      const expected = catalog.getQuestCampaign(id, lang).title;
      assert.ok(mainCourses.some(item => item.href === "#course/" + id && item.label.includes(expected)), expected);
    }
    await checkWidth(page, lang + " courses");

    await format.selectOption("game");
    const firstGame = results.locator(".result-title").first();
    assert.match(await firstGame.getAttribute("href"), /^#room\//);
    await format.selectOption("workshop");
    await results.locator('a[href="#workshop/recipes"]').first().waitFor();
    await format.selectOption("library");
    await tracks.waitFor();
    const editions = new Set(catalog.library.map(item => item.replacement || item.id));
    const number = await page.evaluate(([n, locale]) => new Intl.NumberFormat(locale).format(n), [editions.size, lang]);
    assert.ok((await results.getByRole("status").innerText()).startsWith(number + " "), lang + " edition count");
    const replacements = catalog.library.filter(item => item.replacement);
    for (const item of lang === "de" ? replacements : replacements.slice(-1)) {
      await search.fill(item.id);
      await results.locator('a[href="' + item.url + '"]').first().waitFor();
    }
    await search.fill("");
    const before = await results.locator(".result-title").count();
    await results.locator(".more").click();
    assert.ok(await results.locator(".result-title").count() > before);
    assert.ok(await results.locator(".result-title").nth(before).evaluate(link => link === document.activeElement));
    const groups = await tracks.locator("optgroup").evaluateAll(elements => elements.map(group => ({
      label: group.label,
      values: [...group.querySelectorAll("option")].map(opt => opt.value)
    })));
    const expectedGroups = catalog.readingSubjects.map(group => ({
      label: group.title[lang], values: group.tracks.map(([id]) => id)
    }));
    assert.deepEqual(groups, expectedGroups);
    assert.equal(await tracks.locator("option").count(), 16);
    for (const group of catalog.readingSubjects) {
      for (const [id, label] of group.tracks) {
        const option = tracks.locator('option[value="' + id + '"]');
        assert.equal((await option.textContent()).trim(), label[lang]);
        await tracks.selectOption(id);
        const firstLink = results.locator("a[href^='#read/']").first();
        await firstLink.waitFor();
        const href = await firstLink.getAttribute("href");
        assert.ok(catalog.library.some(item => item.track === id && item.url === href), `${lang} ${id}: ${href}`);
      }
    }
    await checkWidth(page, lang + " tracks");

    await format.selectOption("all");
    const legacy = catalog.library.find(item => item.id === "html-0-magie");
    const binary = catalog.lessons.find(item => item.id === "binary");
    const course = catalog.getQuestCampaign("fusion", lang);
    const workshop = { de: "75 Bash- und Git-Beispiele ausprobieren", en: "Explore 75 Bash and Git examples",
      ar: "جرّب ٧٥ مثالًا على Bash وGit", ru: "75 примеров Bash и Git" };
    for (const [query, href] of [
      [course.title, "#course/fusion"],
      [binary.title[lang], "#room/binary"],
      [workshop[lang], "#workshop/recipes"],
      [legacy.searchNames.at(-1)[lang], legacy.url],
      [legacy.id, legacy.url]
    ]) {
      await search.fill(query);
      await results.locator('a[href="' + href + '"]').first().waitFor();
      assert.equal(await format.inputValue(), "all");
    }
    const exampleId = "html-0-1";
    await search.fill(exampleId);
    const exampleRow = results.locator("article").filter({ has: page.locator('a[href="#read/' + exampleId + '"]') });
    const sample = exampleRow.locator(".atlas-sample span[lang]");
    await sample.waitFor();
    const source = htmlEdition.entries[exampleId].find(block => block.question);
    const column = { de: 0, en: 1, ru: 2 }[lang];
    const expectedQuestion = lang === "ar" ? catalog.arabicEditions[exampleId].sections.find(section => section.question).question :
      source.question.map(part => typeof part === "number" ? htmlEdition.words[part][column] : part.code).join(" ");
    assert.equal(await sample.textContent(), expectedQuestion);
    assert.equal(await sample.getAttribute("lang"), lang);
    await checkWidth(page, lang + " question");

    await search.fill("js-6-luege");
    const readingOnly = results.locator("article").filter({has:page.locator('a[href="#read/js-6-luege"]')});
    const excerpt = readingOnly.locator(".atlas-sample span[lang]");
    await excerpt.waitFor();
    assert.ok((await excerpt.textContent()).trim().length > 5);
    assert.ok((await readingOnly.locator(".atlas-sample").textContent()).includes(catalog.label("samplePassage",lang)));
    if (await excerpt.getAttribute("lang") !== lang) {
      assert.equal(await excerpt.getAttribute("lang"),"de");
      assert.ok((await readingOnly.locator(".atlas-sample").textContent()).includes(catalog.label("legacyDe",lang)));
    }

    await search.fill(legacy.id);
    const original = results.locator('a[href="' + legacy.url + '"]').first();
    await original.click();
    await page.waitForURL(link => link.hash === legacy.url);
    // Editions without translated body text deliberately display the source-language heading.
    const headings = [legacy.title[lang], legacy.title.de];
    await page.waitForFunction(titles => [...document.querySelectorAll("main h1")].some(h => titles.includes(h.textContent.trim())), headings);
    await checkWidth(page, lang + " reader");
    await checkBreakEven(page, url, lang);
    if (lang==="de") await checkMasterQuiz(page,url);
    if (lang==="ar") await checkArabicPythonUpgrade(page,url);
    assert.deepEqual(errors, [], lang + " page errors");
  } finally {
    await context.close();
  }
}

async function checkStationJourney(browser, campus) {
  const {arrival} = await import("../gratis-lernen/arrival.mjs");
  const context = await browser.newContext({locale:"de",reducedMotion:"reduce",viewport:{width:375,height:812}});
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  const destination = new URL(campus);
  destination.searchParams.set("lang","de");
  const gameId = "game/" + arrival.id;
  const gameHash = "#atlas/station/" + encodeURIComponent(gameId);
  const noteText = "Ich habe zwei Signale verglichen.";
  const node = '.uf-node[data-station-id="' + gameId + '"]';
  const menu = page.locator(".universe-station");
  const note = menu.locator(".station-journal-note");
  const personal = menu.locator('[data-station-mark="personal"]');
  const green = menu.locator('[data-station-mark="system"]');
  const openNote = menu.locator(".station-note-open");
  const at = async hash => {
    destination.hash=hash;
    await page.goto(destination.href);
  };
  try {
    await at("#atlas");
    await page.locator('.uf-node[data-station-id="course/computer"]').click();
    await menu.locator(".station-journal-learn").click();
    await page.locator(".quest-exit").click();
    await menu.waitFor();
    assert.equal(await menu.getAttribute("data-station-id"), "course/computer");
    assert.equal(await note.count(),0);

    await at(gameHash);
    await personal.check();
    assert.equal(await green.isVisible(),false);
    assert.equal(await note.count(),0);
    await openNote.click();
    await note.fill(noteText);
    await note.press("Escape");
    assert.equal(await note.count(),0);
    assert.ok(await openNote.evaluate(button=>button === document.activeElement));
    await openNote.press("Escape");
    await menu.waitFor({state:"hidden"});
    await page.locator(node + " .uf-personal").waitFor();
    await page.locator(node + " .uf-note").waitFor();
    assert.equal(await page.locator(node + " .uf-system").count(),0);
    await page.locator(node).click();
    assert.equal(await note.count(),0);
    await page.reload();
    await menu.waitFor();
    assert.equal(await personal.isChecked(),true);
    assert.equal(await note.count(),0);
    await openNote.click();
    assert.equal(await note.inputValue(),noteText);
    await note.press("Escape");

    const secondView = await context.newPage();
    await secondView.goto(page.url());
    await secondView.locator(".station-journal-back").click();
    await secondView.locator(node + " .uf-personal").waitFor();
    assert.equal(await secondView.locator(node + " .uf-system").count(),0);
    await menu.locator(".station-journal-learn").click();
    for (const q of arrival.questions) {
      assert.equal(await page.locator(".choices button").count(),0);
      await page.locator(".game-start").click();
      assert(await page.locator(".game-answer").isDisabled());
      if(q.id==="arrival-signal-order"){
        assert(await page.locator('[data-sample="2"]').isDisabled());
        await page.locator('[data-sample="1"]').click();
        assert(await page.locator(".game-answer").isDisabled());
      }
      await page.locator(".game-adjust button").last().click();
      await page.locator(".game-answer").click();
      const buttons = page.locator(".choices button");
      await buttons.nth((q.correct+1)%q.choices.length).click();
      await buttons.nth(q.correct).click();
      await page.locator(".feedback button").click();
    }
    await page.locator(".done-scene a").click();
    await green.waitFor();
    await secondView.locator(node + " .uf-system").waitFor();
    await secondView.close();
    assert.equal(await menu.getAttribute("data-station-id"),gameId);
    assert.equal(await personal.isChecked(),true);

    await personal.uncheck();
    await menu.locator(".station-journal-back").click();
    await page.locator(node + " .uf-system").waitFor();
    assert.equal(await page.locator(node + " .uf-personal").count(),0);
    await page.locator(node + " .uf-note").waitFor();

    await page.locator("#profile-link").click();
    const row = page.locator('.profile-notes tr[data-station-id="' + gameId + '"]');
    await row.waitFor();
    assert.equal(await row.locator(".profile-note-text").innerText(),noteText);
    assert.equal(await page.locator(".profile-notes textarea,.profile-notes [contenteditable=true]").count(),0);
    const link = row.locator("a");
    assert.equal(await link.getAttribute("href"),gameHash);
    if (process.env.ATLAS_RECEIPT_DIR) await page.screenshot({
      path:require("node:path").join(process.env.ATLAS_RECEIPT_DIR,"profilnotizen.png")
    });
    await link.click();
    assert.equal(await menu.getAttribute("data-station-id"),gameId);
    await page.locator(node + '[aria-expanded=true]').waitFor();
    assert.equal(await note.count(),0);
    await openNote.click();
    assert.equal(await note.inputValue(),noteText);
    if (process.env.ATLAS_RECEIPT_DIR) await page.screenshot({
      path:require("node:path").join(process.env.ATLAS_RECEIPT_DIR,"stationsnotiz.png")
    });
    await at("#atlas/station/"+encodeURIComponent("course/computer"));
    assert.equal(await note.count(),0);
    await openNote.click();
    assert.equal(await note.inputValue(),"");
    await at("#read/py-0-1");
    await page.locator(".lesson-monitor").waitFor();
    assert.equal(await page.locator(".station-journal-note,.lesson-notebook").count(),0);
    assert.deepEqual(errors,[]);
    console.log("OK · Stationswerkzeug, echte Aufgabenprüfung, getrennte Haken und Notizen, Profilrücksprung");
  } finally { await context.close(); }
}

async function main() {
  const [catalog, quests, arabic, copy] = await Promise.all([
    import("../gratis-lernen/catalog/index.mjs"), import("../gratis-lernen/catalog/quests.mjs"),
    import("../gratis-lernen/arabic-archive.mjs"), import("../gratis-lernen/copy.mjs")
  ]);
  assert.equal(new Set(catalog.library.map(item => item.track)).size, 15);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined, headless: true });
  let server;
  try {
    let campus = process.env.LERNANGEBOT_BASE_URL;
    if (!campus) {
      server = spawn(process.execPath,[require.resolve("./serve.js")],{windowsHide:true,stdio:["ignore","pipe","inherit"]});
      const [address] = await once(server.stdout,"data");
      campus = new URL("/gratis-lernen/",address.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    }
    await checkStationJourney(browser,campus);
    for (const [lang, width] of Object.entries(viewportByLanguage)) {
      await checkCatalog(browser, campus, lang, width, { ...catalog, ...quests, label:copy.label, arabicEditions: arabic.arabicEditions });
      console.log(`OK ${lang} · ${width}px`);
    }
  } finally {
    server?.kill();
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
