"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || (process.env.CODEX_NODE_PACKAGES
  ? path.join(process.env.CODEX_NODE_PACKAGES, "playwright") : "playwright"));

const cardSelector = ".atlas-next a.lesson-card";
const parts = { title: "h2", text: "p", arrow: ".arrow" };
const minimumText = 4.5;
const minimumFocus = 3;

async function keyboardFocus(page, card) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (await card.evaluate(node => node === document.activeElement)) {
      assert.ok(await card.evaluate(node => node.matches(":focus-visible")));
      return;
    }
  }
  assert.fail("Atlas course card unreachable by Tab");
}

async function measure(page, card, state) {
  const geometry = await card.evaluate((card, selectors) => {
    const colorContext = document.createElement("canvas").getContext("2d");
    function rgba(css) {
      colorContext.clearRect(0, 0, 1, 1);
      colorContext.fillStyle = css;
      colorContext.fillRect(0, 0, 1, 1);
      return Array.from(colorContext.getImageData(0, 0, 1, 1).data);
    }
    const parts = {};
    for (const [name, selector] of Object.entries(selectors)) {
      const element = card.querySelector(selector);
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
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    return { parts, x: box.x + box.width / 2, top: box.top, outline: style.outlineStyle,
      width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset) };
  }, parts);

  // The text stays in layout. Every rendered background pixel in each line's
  // range is included, which is conservative for backgrounds with gradients.
  const background = await page.screenshot({ style: cardSelector + " :is(h2,p,.arrow) {" +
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
  }, { image: background.toString("base64"), geometry, focus: state === "focus" });
}

async function checkTextZoom(page, atlas) {
  const results = [];
  await page.setViewportSize({ width: 320, height: 850 });
  for (const lang of ["de", "en", "ar", "ru"]) {
    const url = new URL(atlas);
    url.searchParams.set("lang", lang);
    await page.goto(url.href);
    const card = page.locator(cardSelector);
    await card.waitFor();
    results.push(await card.evaluate((card, lang) => {
      const root = document.documentElement;
      if (root.lang !== lang) throw new Error("Unexpected document language " + root.lang);
      root.style.fontSize = "200%";
      try {
        const box = card.getBoundingClientRect();
        const clipped = [];
        for (const name of ["h2", "p"]) {
          const range = document.createRange();
          range.selectNodeContents(card.querySelector(name));
          if (Array.from(range.getClientRects()).some(line => line.left < box.left || line.right > box.right ||
              line.top < box.top || line.bottom > box.bottom)) clipped.push(name);
        }
        return { lang, rootFontSize: getComputedStyle(root).fontSize, contentWidth: root.scrollWidth,
          viewportWidth: root.clientWidth, clipped };
      } finally {
        root.style.removeProperty("font-size");
      }
    }, lang));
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
    for (const colorScheme of ["light", "dark"]) {
      for (const width of [375, 1280]) {
        const context = await browser.newContext({ colorScheme, locale: "de", viewport: { width, height: 850 },
          deviceScaleFactor: 1, reducedMotion: "reduce" });
        try {
          const page = await context.newPage();
          await page.goto(atlas.href);
          const card = page.locator(cardSelector);
          await card.waitFor();
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await card.count(), 1);
          const target = await card.getAttribute("href");
          assert.match(target, /^#course\//);
          for (const state of ["normal", "hover", "focus"]) {
            if (state === "hover") await card.hover();
            if (state === "focus") {
              await page.mouse.move(0, 0);
              await keyboardFocus(page, card);
            }
            await card.scrollIntoViewIfNeeded();
            assert.equal(await card.evaluate(node => node.matches(":hover")), state === "hover");
            const measurements = await measure(page, card, state);
            cases.push({ colorScheme, width, state, target, measurements });
            if (output && state === "normal") {
              await page.screenshot({ path: path.join(output, colorScheme + "-" + width + ".png") });
            }
          }
          if (colorScheme === "light" && width === 375) textZoom = await checkTextZoom(page, atlas);
        } finally {
          await context.close();
        }
      }
    }
    const minima = Object.fromEntries([...Object.keys(parts), "focusRing"].map(name => [name,
      Math.min(...cases.filter(item => item.measurements[name]).map(item => item.measurements[name].ratio))]));
    const report = { browser: browser.version(), route: atlas.hash, locale: "de", minimumText, minimumFocus, minima, cases, textZoom };
    if (output) await fs.writeFile(path.join(output, "messung.json"), JSON.stringify(report, null, 2) + "\n");
    console.log(JSON.stringify({ cases: cases.length, minima, textZoom }));
    for (const [name, ratio] of Object.entries(minima)) {
      assert.ok(ratio >= (name === "focusRing" ? minimumFocus : minimumText), name + " contrast " + ratio.toFixed(2));
    }
    for (const item of textZoom) {
      assert.equal(item.rootFontSize, "32px", item.lang + " doubled root font size");
      assert.deepEqual(item.clipped, [], item.lang + " text extends outside the card");
      assert.ok(item.contentWidth <= item.viewportWidth, item.lang + " horizontal overflow at 200%");
    }
  } finally {
    server?.kill();
    await browser?.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
