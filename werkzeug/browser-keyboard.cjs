"use strict";

const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const path = require("node:path");
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");

async function openKeyboard(page, base, touch) {
  const activate = locator => touch ? locator.tap() : locator.click();
  await page.goto(new URL("?lang=de#course/bash", base).href);
  const room = page.locator(".quest-room");
  await activate(room.locator(".quest-launch"));
  await activate(room.locator("[data-lesson-object]"));
  const prompt = room.locator(".lx-command-input");
  await prompt.fill("echo ");
  const outside = room.locator(".lx-hardware");
  await activate(outside);
  const exterior = room.locator("[data-computer-exterior]");
  await activate(exterior.locator('[data-exterior-part="keyboard"]'));
  return {room, prompt, outside, exterior, activate};
}

async function assertTerminalReceivesInput(page, lesson) {
  await lesson.activate(lesson.exterior.locator('[data-exterior-action="close"]'));
  assert.equal(await lesson.exterior.count(), 0);
  assert(await lesson.outside.evaluate(button => button === document.activeElement));
  await lesson.prompt.focus();
  await lesson.prompt.press("End");
  await page.keyboard.type("Key42");
  assert.equal(await lesson.prompt.inputValue(), "echo Key42");
  await lesson.prompt.press("Enter");
  const entry = lesson.room.locator(".lx-entry").last();
  assert.equal(await entry.locator("code").innerText(), "echo Key42");
  assert.equal(await entry.locator(".lx-output").innerText(), "Key42");
}

async function detailView(lesson) {
  const button = lesson.exterior.locator('[data-exterior-action="keyboard-detail"]');
  await lesson.activate(button);
  const detail = lesson.exterior.locator("[data-keyboard-detail]");
  await detail.waitFor();
  return {
    detail,
    focus:detail.locator("[data-keyboard-focus]"),
    output:detail.locator("[data-keyboard-output]"),
    explanation:detail.locator("[data-keyboard-explanation]"),
    key:code => detail.locator('[data-key-code="' + code + '"]'),
    zoom:group => lesson.activate(detail.locator('[data-keyboard-zoom="' + group + '"]')),
    async close() {
      await lesson.activate(detail.locator("[data-keyboard-close]"));
      await detail.waitFor({state:"detached"});
    }
  };
}

async function checkDesktop(browser, base) {
  const page = await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
  try {
    const lesson = await openKeyboard(page, base, false);
    const keyboard = await detailView(lesson);
    const functions = Array.from({length:12}, (_,index) => "F" + (index + 1));
    const numbers = Array.from({length:10}, (_,index) => "Numpad" + index);
    for (const code of [...functions,...numbers,"NumLock","NumpadAdd","NumpadEnter","ShiftLeft","ShiftRight"]) {
      assert.equal(await keyboard.key(code).count(),1,code);
    }
    const keypad = await keyboard.key("Numpad1").boundingBox();
    const shift = await keyboard.key("ShiftRight").boundingBox();
    assert(keypad && shift && keypad.x > shift.x + shift.width, "Numeric keypad lies to the right of the letter keys");
    await keyboard.focus.focus();
    await page.keyboard.down("ShiftLeft");
    assert.equal(await keyboard.key("ShiftLeft").getAttribute("data-pressed"),"true");
    await page.keyboard.press("a");
    assert.equal(await keyboard.output.innerText(),"A");
    await page.keyboard.up("ShiftLeft");
    assert.notEqual(await keyboard.key("ShiftLeft").getAttribute("data-pressed"),"true");
    await page.keyboard.press("a");
    assert.equal(await keyboard.output.innerText(),"a");
    await page.keyboard.down("F8");
    assert.equal(await keyboard.key("F8").getAttribute("data-pressed"),"true");
    assert.equal(await keyboard.output.innerText(),"F8");
    await page.keyboard.up("F8");
    assert.notEqual(await keyboard.key("F8").getAttribute("data-pressed"),"true");
    assert((await keyboard.explanation.innerText()).trim());

    await keyboard.close();
    const usb = lesson.exterior.locator('[data-exterior-action="connect"]');
    await usb.click();
    assert.equal(await lesson.exterior.getAttribute("data-keyboard"),"false");
    const disconnected = await detailView(lesson);
    await disconnected.focus.focus();
    await page.keyboard.press("k");
    assert.equal(await disconnected.output.innerText(),"—");
    assert((await disconnected.explanation.innerText()).includes("USB"));
    await disconnected.close();
    await usb.click();
    assert.equal(await lesson.exterior.getAttribute("data-keyboard"),"true");
    await assertTerminalReceivesInput(page,lesson);
  } finally { await page.close(); }
}

async function checkTouch(browser, base) {
  const page = await browser.newPage({viewport:{width:360,height:740},deviceScaleFactor:2,
    isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  try {
    const lesson = await openKeyboard(page, base, true);
    const keyboard = await detailView(lesson);
    await keyboard.zoom("function");
    await keyboard.key("F5").tap();
    assert.equal(await keyboard.output.innerText(),"F5");
    await keyboard.zoom("numpad");
    await keyboard.key("Numpad1").tap();
    assert.equal(await keyboard.output.innerText(),"1");
    await keyboard.key("NumLock").tap();
    await keyboard.key("Numpad1").tap();
    assert.equal(await keyboard.output.innerText(),"End");
    await keyboard.zoom("main");
    await keyboard.key("ShiftRight").tap();
    await keyboard.key("KeyA").tap();
    assert.equal(await keyboard.output.innerText(),"A");
    await keyboard.key("KeyA").tap();
    assert.equal(await keyboard.output.innerText(),"a");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),"No viewport overflow during touch zoom");
    await keyboard.close();
    await assertTerminalReceivesInput(page,lesson);
  } finally { await page.close(); }
}

async function main() {
  const root = path.resolve(__dirname, "..");
  const server = spawn(process.execPath, ["werkzeug/serve.js"], {
    cwd:root, windowsHide:true, stdio:["ignore", "pipe", "inherit"]
  });
  let browser;
  try {
    const [message] = await once(server.stdout, "data");
    const base = new URL("/gratis-lernen/", message.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    browser = await chromium.launch({executablePath:process.env.CHROME_BIN || process.env.LERNSTUDIO_CHROME || undefined,
      args:["--enable-unsafe-swiftshader"]});
    await checkDesktop(browser, base);
    await checkTouch(browser, base);
    console.log("Chrome " + browser.version() + " · course keyboard, USB and terminal focus passed");
  } finally {
    await browser?.close();
    server.kill();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
