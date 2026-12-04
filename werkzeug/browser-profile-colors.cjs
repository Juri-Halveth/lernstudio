"use strict";
const assert = require("node:assert/strict");

async function portraitPixel(portrait) {
  const screenshot = await portrait.screenshot({animations:"disabled"});
  return portrait.evaluate(async (_, encoded) => {
    const image = new Image();
    image.src = "data:image/png;base64," + encoded;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    // Sample the lower background between the glyph and the rounded border.
    return [...context.getImageData(image.width / 2, image.height * .86, 1, 1).data].slice(0, 3);
  }, screenshot.toString("base64"));
}

function assertColor(pixel, expected, label) {
  assert(pixel.every((value, i) => Math.abs(value - expected[i]) < 22),
    `${label}: portrait pixel ${pixel}, expected ${expected}`);
}

async function checkProfileColors(browser, url, narrow) {
  const page = await browser.newPage({viewport:narrow ? {width:390,height:844} : {width:1280,height:800},
    colorScheme:narrow ? "dark" : "light", reducedMotion:"reduce"});
  try {
    const openEditor = async () => {
      await page.getByText("Profile and data", {exact:true}).click();
      await page.getByText("Edit local character", {exact:true}).click();
    };
    await page.goto(url);
    await openEditor();
    const card = page.locator(".profile-card");
    const portrait = card.locator(".profile-portrait");
    const colors = card.getByRole("group", {name:"Profile color"}).getByRole("button");
    assert.equal(await colors.count(), 6);
    const palette = new Set();
    let lastColor;
    for (const color of await colors.all()) {
      await color.focus();
      await color.press("Space");
      assert.equal(await color.getAttribute("aria-pressed"), "true");
      lastColor = await color.evaluate(node => getComputedStyle(node).backgroundColor.match(/\d+/g).map(Number));
      palette.add(lastColor.join(","));
      assertColor(await portraitPixel(portrait), lastColor, await color.getAttribute("aria-label"));
    }
    assert.equal(palette.size, 6);
    await card.getByLabel("Display name").fill("Palette");
    await card.getByRole("button", {name:"Done",exact:true}).click();
    await page.reload();
    await openEditor();
    assert.equal(await card.getByLabel("Display name").inputValue(), "Palette");
    assert.equal(await colors.last().getAttribute("aria-pressed"), "true");
    assertColor(await portraitPixel(portrait), lastColor, "saved portrait");

    // A one-pixel red PNG makes a custom portrait visibly distinct from every swatch.
    const red = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC";
    await card.locator('input[accept^="image/"]').setInputFiles({
      name:"red.png", mimeType:"image/png", buffer:Buffer.from(red,"base64")
    });
    await portrait.locator("canvas").waitFor();
    assertColor(await portraitPixel(portrait), [255,0,0], "custom picture");
    await page.reload();
    await openEditor();
    assertColor(await portraitPixel(portrait), [255,0,0], "saved custom picture");
  } finally { await page.close(); }
}

module.exports = { checkProfileColors };
