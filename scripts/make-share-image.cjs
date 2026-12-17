#!/usr/bin/env node
/* Renders share.png (1200x630), the link preview image (Open Graph and
   Twitter cards), from tokens.css so it stays on brand. Run: npm run share */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
const u = (f) => "file://" + path.join(ROOT, f);

// Thermometer: 30–180°F scale; cold band up to 41°F, hot band from 135°F.
const top = 40, bottom = 470, min = 30, max = 180;
const y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top);
const thermo = `
<svg class="th" viewBox="0 0 260 560" aria-hidden="true">
  <rect x="96" y="${top - 20}" width="48" height="${bottom - top + 40}" rx="24" class="glass"/>
  <rect x="110" y="${y(135)}" width="20" height="${bottom - y(135) + 30}" class="hot"/>
  <circle cx="120" cy="${bottom + 40}" r="40" class="hot"/>
  <circle cx="120" cy="${bottom + 40}" r="40" class="ring"/>
  <line x1="150" x2="214" y1="${y(135)}" y2="${y(135)}" class="mark-hot"/>
  <text x="220" y="${y(135) + 9}" class="lbl lbl-hot">135°</text>
  <line x1="150" x2="214" y1="${y(41)}" y2="${y(41)}" class="mark-cold"/>
  <text x="220" y="${y(41) + 9}" class="lbl lbl-cold">41°</text>
  ${[60, 80, 100, 120, 160].map((v) => `<line x1="150" x2="168" y1="${y(v)}" y2="${y(v)}" class="tick"/>`).join("")}
</svg>`;

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="${u("tokens.css")}"><link rel="stylesheet" href="${u("components.css")}">
<style>
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; background: var(--color-bg); color: var(--color-text); font-family: var(--font-body); }
  .card { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 300px; padding: 64px 80px 64px; border-top: 10px solid var(--tl-gold); }
  .kicker { font-size: 22px; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 600; color: var(--color-action); margin: 0 0 18px; }
  h1 { font-family: var(--font-heading); font-weight: 500; font-size: 112px; line-height: 1; margin: 0; letter-spacing: -0.01em; }
  h1 em { color: var(--color-action); }
  .sub { font-family: var(--font-heading); font-weight: 500; font-size: 44px; margin: 10px 0 26px; }
  .rule { width: 72px; height: 6px; background: var(--tl-gold); margin: 0 0 28px; }
  .lede { font-size: 28px; line-height: 1.4; max-width: 700px; margin: 0; color: var(--color-text); }
  .foot { position: absolute; left: 80px; bottom: 56px; display: flex; align-items: center; gap: 16px; font-size: 22px; color: var(--color-text-muted); }
  .foot img { height: 34px; }
  .th { width: 270px; height: 504px; margin-top: -24px; }
  .glass { fill: var(--color-surface); stroke: var(--color-text); stroke-width: 4; }
  .hot { fill: var(--color-hot); }
  .ring { fill: none; stroke: var(--color-text); stroke-width: 4; }
  .tick { stroke: var(--color-text-muted); stroke-width: 3; }
  .mark-hot { stroke: var(--color-hot); stroke-width: 5; }
  .mark-cold { stroke: var(--color-cold); stroke-width: 5; }
  .lbl { font-family: var(--font-body); font-weight: 600; font-size: 28px; }
  .lbl-hot { fill: var(--color-hot); } .lbl-cold { fill: var(--color-cold); }
</style></head><body>
<div class="card">
  <div>
    <p class="kicker">Food safety coach</p>
    <h1>Hot <em>&amp;</em> Cold</h1>
    <p class="sub">Safe temperatures, 3 minutes a day</p>
    <div class="rule"></div>
    <p class="lede">Six quick questions a day for new restaurant hires. Based on the FDA Food Code 2022. Works offline.</p>
  </div>
  ${thermo}
  <div class="foot"><img src="${u("assets/logo/tideline-wordmark.svg")}" alt=""><span>· A studio sample</span></div>
</div></body></html>`;

(async () => {
  const tmp = path.join(os.tmpdir(), "hc-share.html");
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto("file://" + tmp);
  await p.evaluate(() => Promise.all([document.fonts.load('500 112px Fraunces'), document.fonts.load('italic 500 112px Fraunces'), document.fonts.load('600 22px Inter')]).then(() => document.fonts.ready));
  await p.screenshot({ path: path.join(ROOT, "share.png") });
  await b.close();
  fs.unlinkSync(tmp);
  console.log("share.png written");
})();
