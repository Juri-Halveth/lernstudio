"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { createHash } = require("node:crypto");
const { once } = require("node:events");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || (process.env.CODEX_NODE_PACKAGES
  ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright"));

const flightSelector = ".universe-flight";
const parts = { title: ".uf-title", text: ".uf-detail", arrow: ".uf-next", enter: ".uf-enter" };
const minimumText = 4.5;
const minimumFocus = 3;

async function keyboardFocus(page, target) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate(node => node === document.activeElement)) {
      assert.ok(await target.evaluate(node => node.matches(":focus-visible")));
      return;
    }
  }
  assert.fail("Flight control unreachable by Tab: " + target);
}

async function measure(page, flight, focusPart) {
  const geometry = await flight.evaluate((flight, { selectors, focusPart }) => {
    const colorContext = document.createElement("canvas").getContext("2d");
    function rgba(css) {
      colorContext.clearRect(0, 0, 1, 1);
      colorContext.fillStyle = css;
      colorContext.fillRect(0, 0, 1, 1);
      return Array.from(colorContext.getImageData(0, 0, 1, 1).data);
    }
    const parts = {};
    for (const [name, selector] of Object.entries(selectors)) {
      const element = flight.querySelector(selector);
      const style = getComputedStyle(element);
      for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
        const layer = getComputedStyle(ancestor);
        if (layer.opacity !== "1" || layer.filter !== "none" || layer.mixBlendMode !== "normal") {
          throw new Error("Unsupported compositing on " + ancestor.tagName);
        }
      }
      const range = document.createRange();
      range.selectNodeContents(element);
      parts[name] = {
        label: element.textContent.trim(),
        rgba: rgba(style.webkitTextFillColor || style.color),
        rects: Array.from(range.getClientRects(), rect => rect.toJSON())
      };
    }
    const target = focusPart ? flight.querySelector(selectors[focusPart]) : flight;
    const box = target.getBoundingClientRect();
    const style = getComputedStyle(target);
    return { parts, x: box.x + box.width / 2, top: box.top, outline: style.outlineStyle,
      width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset) };
  }, { selectors: parts, focusPart });

  // The text stays in layout. Every rendered background pixel in each line's
  // range is included, which is conservative for backgrounds with gradients.
  const background = await page.screenshot({ style: flightSelector + " :is(" + Object.values(parts).join(",") + ") {" +
    "-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}" });
  return page.evaluate(async ({ image, geometry, focus }) => {
    const frame = new Image();
    frame.src = "data:image/png;base64," + image;
    await frame.decode();
    const canvas = document.createElement("canvas");
    canvas.width = frame.width;
    canvas.height = frame.height;
    const context = canvas.getContext("2d");
    context.drawImage(frame, 0, 0);
    const pixels = context.getImageData(0, 0, frame.width, frame.height).data;
    const linear = value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    const luminance = ([r, g, b]) => .2126 * linear(r / 255) + .7152 * linear(g / 255) + .0722 * linear(b / 255);
    const contrast = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    function pixel(x, y) {
      const start = 4 * (Math.floor(y) * frame.width + Math.floor(x));
      return [pixels[start], pixels[start + 1], pixels[start + 2]];
    }
    const result = {};
    for (const [name, part] of Object.entries(geometry.parts)) {
      let worst = Infinity;
      let sampled = 0;
      const alpha = part.rgba[3] / 255;
      for (const rect of part.rects) {
        if (rect.left < 0 || rect.top < 0 || rect.right > frame.width || rect.bottom > frame.height) {
          throw new Error(name + " extends outside the viewport");
        }
        for (let y = Math.ceil(rect.top); y < Math.floor(rect.bottom); y++) {
          for (let x = Math.ceil(rect.left); x < Math.floor(rect.right); x++) {
            const bg = pixel(x, y);
            const fg = bg.map((channel, index) => channel + alpha * (part.rgba[index] - channel));
            worst = Math.min(worst, contrast(luminance(fg), luminance(bg)));
            sampled++;
          }
        }
      }
      if (!sampled || !part.label) throw new Error("Empty " + name);
      result[name] = { ratio: worst, pixels: sampled, label: part.label };
    }
    if (focus) {
      const { x, top, width, offset, outline } = geometry;
      if (outline === "none" || width < 1 || offset < 1 || top - offset - width - 2 < 0) {
        throw new Error("Expected an exterior keyboard focus outline in view");
      }
      const ring = pixel(x, top - offset - width / 2);
      const surround = pixel(x, top - offset - width - 2);
      result.focusRing = { ratio: contrast(luminance(ring), luminance(surround)), ring, surround };
    }
    return result;
  }, { image: background.toString("base64"), geometry, focus: Boolean(focusPart) });
}

async function checkTextZoom(page, atlas) {
  const results = [];
  await page.setViewportSize({ width: 320, height: 850 });
  for (const lang of ["de", "en", "ar", "ru"]) {
    const url = new URL(atlas);
    url.searchParams.set("lang", lang);
    await page.goto(url.href);
    const flight = page.locator(flightSelector);
    await flight.waitFor();
    const title = flight.locator(parts.title);
    const first = await title.innerText();
    await flight.locator(".uf-stage").press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
    assert.notEqual(await title.innerText(), first, lang + " forward direction");
    await flight.locator(".uf-prev").click();
    assert.equal(await title.innerText(), first, lang + " return to first station");
    results.push(await flight.evaluate((flight, { lang, parts }) => {
      const root = document.documentElement;
      if (root.lang !== lang) throw new Error("Unexpected document language " + root.lang);
      root.style.fontSize = "200%";
      try {
        const clipped = [];
        for (const [name, selector] of Object.entries(parts)) {
          const element = flight.querySelector(selector);
          const box = element.closest("button, .uf-info").getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(element);
          if (Array.from(range.getClientRects()).some(line => line.left < box.left || line.right > box.right ||
              line.top < box.top || line.bottom > box.bottom)) clipped.push(name);
        }
        return { lang, rootFontSize: getComputedStyle(root).fontSize, contentWidth: root.scrollWidth,
          viewportWidth: root.clientWidth, clipped };
      } finally {
        root.style.removeProperty("font-size");
      }
    }, { lang, parts }));
  }
  return results;
}

async function main() {
  const output = process.env.ATLAS_RECEIPT_DIR;
  if (output) await fs.mkdir(output, { recursive: true });
  let server;
  let browser;
  try {
    let url = process.env.LERNANGEBOT_BASE_URL;
    if (!url) {
      server = spawn(process.execPath, [require.resolve("./serve.js")], { windowsHide: true, stdio: ["ignore", "pipe", "inherit"] });
      const [address] = await once(server.stdout, "data");
      url = new URL("/gratis-lernen/", address.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]);
    }
    const atlas = new URL(url);
    atlas.searchParams.set("lang", "de");
    atlas.hash = "atlas";
    browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
    const cases = [];
    let textZoom;
    let stylesheetSha256;
    for (const colorScheme of ["light", "dark"]) {
      for (const width of [375, 1280]) {
        const context = await browser.newContext({ colorScheme, locale: "de", viewport: { width, height: 850 },
          deviceScaleFactor: 1, reducedMotion: "reduce" });
        try {
          const page = await context.newPage();
          const [stylesheet] = await Promise.all([
            page.waitForResponse(response => response.url() === new URL("universe-flight.css", atlas).href),
            page.goto(atlas.href)
          ]);
          assert.ok(stylesheet.ok(), "Atlas stylesheet loaded");
          const digest = createHash("sha256").update(await stylesheet.body()).digest("hex");
          if (stylesheetSha256) assert.equal(digest, stylesheetSha256, "Atlas stylesheet changed mid-run");
          stylesheetSha256 = digest;
          const flight = page.locator(flightSelector);
          await flight.waitFor();
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await flight.count(), 1);
          const stage = flight.locator(".uf-stage");
          const title = flight.locator(parts.title);
          const initialTitle = await title.innerText();
          const groups = flight.locator(".uf-groups");
          assert.ok(await groups.locator("option").count() > 1);
          await groups.selectOption({ index: 1 });
          assert.notEqual(await title.innerText(), initialTitle, "Group selects another station");
          await groups.selectOption({ index: 0 });
          assert.equal(await title.innerText(), initialTitle);
          await keyboardFocus(page, stage);
          const scene = flight.locator(".uf-canvas");
          const initialImage = await scene.evaluate(canvas => canvas.toDataURL());
          await page.keyboard.press("ArrowRight");
          assert.notEqual(await title.innerText(), initialTitle, "Forward flight changes selected station");
          await page.waitForFunction(initial => document.querySelector(".uf-canvas").toDataURL() !== initial, initialImage);
          await page.keyboard.press("Home");
          assert.equal(await title.innerText(), initialTitle);
          await stage.evaluate(node => node.blur());
          await page.mouse.move(0, 0);
          for (const [state, part] of [["normal", null], ["hover", "arrow"], ["focus", "arrow"],
            ["hover", "enter"], ["focus", "enter"]]) {
            const target = part && flight.locator(parts[part]);
            if (state === "hover") await target.hover();
            if (state === "focus") {
              await page.mouse.move(0, 0);
              await keyboardFocus(page, target);
            }
            await flight.locator(".uf-info").scrollIntoViewIfNeeded();
            if (target) assert.equal(await target.evaluate(node => node.matches(":hover")), state === "hover");
            const measurements = await measure(page, flight, state === "focus" ? part : null);
            cases.push({ colorScheme, width, state, target: part, measurements });
            if (output && state === "normal") {
              await page.screenshot({ path: path.join(output, colorScheme + "-" + width + ".png") });
            }
          }
          await page.keyboard.press("Enter");
          await page.waitForURL(link => link.hash.startsWith("#atlas/station/"));
          if (colorScheme === "light" && width === 375) textZoom = await checkTextZoom(page, atlas);
        } finally {
          await context.close();
        }
      }
    }
    const minima = Object.fromEntries([...Object.keys(parts), "focusRing"].map(name => [name,
      Math.min(...cases.filter(item => item.measurements[name]).map(item => item.measurements[name].ratio))]));
    const report = { browser: browser.version(), route: atlas.hash, locale: "de", stylesheet: "universe-flight.css", stylesheetSha256,
      minimumText, minimumFocus, minima, cases, textZoom };
    if (output) await fs.writeFile(path.join(output, "messung.json"), JSON.stringify(report, null, 2) + "\n");
    console.log(JSON.stringify({ cases: cases.length, minima, textZoom }));
    for (const [name, ratio] of Object.entries(minima)) {
      assert.ok(ratio >= (name === "focusRing" ? minimumFocus : minimumText), name + " contrast " + ratio.toFixed(2));
    }
    for (const item of textZoom) {
      assert.equal(item.rootFontSize, "32px", item.lang + " doubled root font size");
      assert.deepEqual(item.clipped, [], item.lang + " text extends outside its flight control");
      assert.ok(item.contentWidth <= item.viewportWidth, item.lang + " horizontal overflow at 200%");
    }
  } finally {
    server?.kill();
    await browser?.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
