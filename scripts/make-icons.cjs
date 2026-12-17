#!/usr/bin/env node
/* Renders the app icons and iPhone launch screens from icons/icon-source.svg.
   Run: npm run icons   (needs Playwright with Chromium) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "icons");
const svg = fs.readFileSync(path.join(OUT, "icon-source.svg"), "utf8");
const svgUrl = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
const fontCss = "file://" + path.join(ROOT, "fonts", "fonts.css");

const ICONS = [
  ["icon-192.png", 192], ["icon-512.png", 512], ["maskable-512.png", 512], ["apple-touch-icon.png", 180],
];
const SPLASH = [[750, 1334, 2], [1170, 2532, 3], [1179, 2556, 3], [1284, 2778, 3], [1290, 2796, 3]];

(async () => {
  const browser = await chromium.launch();
  for (const [name, size] of ICONS) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>html,body{margin:0}img{display:block}</style><img src="${svgUrl}" width="${size}" height="${size}">`, { waitUntil: "load" });
    await p.screenshot({ path: path.join(OUT, name) });
    await p.close();
    console.log("icon", name);
  }
  for (const [w, h, dpr] of SPLASH) {
    const p = await browser.newPage({ viewport: { width: w / dpr, height: h / dpr }, deviceScaleFactor: dpr });
    await p.goto("file://" + path.join(ROOT, "fonts", "fonts.css")); // a file:// origin so the local fonts load
    await p.setContent(`<!doctype html><link rel="stylesheet" href="${fontCss}">
      <style>html,body{margin:0;height:100%}body{background:#FAF7F2;color:#1C1917;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:Inter,sans-serif}
      img{width:96px;height:96px;border-radius:12px}h1{font:500 32px/1 Fraunces,serif;letter-spacing:-0.025em;margin:20px 0 0}h1 em{color:#0F766E}p{margin:0;font-size:15px;color:#57534E}</style>
      <img src="${svgUrl}" alt=""><h1>Hot <em>&amp;</em> Cold</h1><p>Food safety coach</p>`, { waitUntil: "load" });
    await p.evaluate(async () => { await document.fonts.load("500 32px Fraunces"); await document.fonts.load("italic 500 32px Fraunces"); await document.fonts.ready; });
    const name = `splash-${w}x${h}.png`;
    await p.screenshot({ path: path.join(OUT, name) });
    await p.close();
    console.log("splash", name);
  }
  await browser.close();
})();
