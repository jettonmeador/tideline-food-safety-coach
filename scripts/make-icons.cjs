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
// iOS ignores the manifest splash and needs one launch image per screen size.
// [CSS width, CSS height, pixel ratio, devices]. Phones get portrait; iPads
// get portrait and landscape.
const DEVICES = [
  [375, 667, 2, "iPhone SE, 8"],
  [414, 736, 3, "iPhone 8 Plus"],
  [375, 812, 3, "iPhone X, XS, 11 Pro, 12 mini, 13 mini"],
  [414, 896, 2, "iPhone XR, 11"],
  [414, 896, 3, "iPhone XS Max, 11 Pro Max"],
  [390, 844, 3, "iPhone 12, 13, 14, 16e"],
  [428, 926, 3, "iPhone 12 Pro Max, 13 Pro Max, 14 Plus"],
  [393, 852, 3, "iPhone 14 Pro, 15, 15 Pro, 16"],
  [430, 932, 3, "iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus"],
  [402, 874, 3, "iPhone 16 Pro, 17, 17 Pro"],
  [420, 912, 3, "iPhone Air"],
  [440, 956, 3, "iPhone 16 Pro Max, 17 Pro Max"],
  [744, 1133, 2, "iPad mini 6 and later", true],
  [768, 1024, 2, "iPad mini 5, iPad 9.7-inch", true],
  [810, 1080, 2, "iPad 10.2-inch", true],
  [820, 1180, 2, "iPad Air 10.9-inch, iPad 10th gen", true],
  [834, 1112, 2, "iPad Air 10.5-inch", true],
  [834, 1194, 2, "iPad Pro 11-inch", true],
  [834, 1210, 2, "iPad Pro 11-inch (M4)", true],
  [1024, 1366, 2, "iPad Pro 12.9-inch", true],
  [1032, 1376, 2, "iPad Pro 13-inch (M4)", true],
];
const SPLASH = DEVICES.flatMap(([w, h, dpr, name, ipad]) => {
  const portrait = { w: w * dpr, h: h * dpr, dpr, cw: w, ch: h, orient: "portrait", name };
  return ipad ? [portrait, { w: h * dpr, h: w * dpr, dpr, cw: w, ch: h, orient: "landscape", name }] : [portrait];
});

(async () => {
  const browser = await chromium.launch();
  for (const [name, size] of ICONS) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>html,body{margin:0}img{display:block}</style><img src="${svgUrl}" width="${size}" height="${size}">`, { waitUntil: "load" });
    await p.screenshot({ path: path.join(OUT, name) });
    await p.close();
    console.log("icon", name);
  }
  // Remove launch screens from earlier runs, then render the current set.
  for (const f of fs.readdirSync(OUT)) if (/^splash-\d+x\d+\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  const links = [];
  for (const sp of SPLASH) {
    const p = await browser.newPage({ viewport: { width: sp.w / sp.dpr, height: sp.h / sp.dpr }, deviceScaleFactor: sp.dpr });
    await p.goto("file://" + path.join(ROOT, "fonts", "fonts.css")); // a file:// origin so the local fonts load
    await p.setContent(`<!doctype html><link rel="stylesheet" href="${fontCss}">
      <style>html,body{margin:0;height:100%}body{background:#FAF7F2;color:#1C1917;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:Inter,sans-serif}
      img{width:96px;height:96px;border-radius:12px}h1{font:500 32px/1 Fraunces,serif;letter-spacing:-0.025em;margin:20px 0 0}h1 em{color:#0F766E}p{margin:0;font-size:15px;color:#57534E}</style>
      <img src="${svgUrl}" alt=""><h1>Hot <em>&amp;</em> Cold</h1><p>Food safety coach</p>`, { waitUntil: "load" });
    await p.evaluate(async () => { await document.fonts.load("500 32px Fraunces"); await document.fonts.load("italic 500 32px Fraunces"); await document.fonts.ready; });
    const name = `splash-${sp.w}x${sp.h}.png`;
    await p.screenshot({ path: path.join(OUT, name) });
    await p.close();
    links.push(`  <link rel="apple-touch-startup-image" href="icons/${name}" media="(device-width: ${sp.cw}px) and (device-height: ${sp.ch}px) and (-webkit-device-pixel-ratio: ${sp.dpr}) and (orientation: ${sp.orient})"><!-- ${sp.name} -->`);
  }
  console.log("splash screens", SPLASH.length);
  // Write the <link> tags into index.html between the splash markers
  const indexPath = path.join(ROOT, "index.html");
  const html = fs.readFileSync(indexPath, "utf8");
  const out = html.replace(/(<!-- splash:start[^>]*-->\n)[\s\S]*?(  <!-- splash:end -->)/, `$1${links.join("\n")}\n$2`);
  fs.writeFileSync(indexPath, out);
  await browser.close();
})();
