#!/usr/bin/env node
/* Captures the two install screenshots listed in manifest.webmanifest. */
const path = require("path");
const { chromium } = require("playwright");
const { start, ROOT } = require("./serve.cjs");
(async () => {
  const { server, url } = await start();
  const b = await chromium.launch();
  const phone = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block" });
  await phone.addInitScript(() => {
    const d = new Date(); const pad = (n) => (n < 10 ? "0" : "") + n;
    const day = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    localStorage.setItem("hotcold.v1", JSON.stringify({ v: 1, cards: {}, streak: { count: 3, best: 3, last: day }, answered: 14, rounds: 3,
      round: { date: day, ids: ["cook-poultry", "cold-sort", "hot-ok", "thaw-water", "cool-total", "reheat-sort"], idx: 0, results: [], extra: false, done: false, started: true } }));
  });
  await phone.goto(url);
  await phone.waitForSelector("#splash", { state: "detached" });
  await phone.focus(".thermo__slider");
  for (let i = 0; i < 5; i++) await phone.keyboard.press("PageUp");
  await phone.evaluate(() => document.activeElement.blur());
  await phone.waitForTimeout(600);
  await phone.screenshot({ path: path.join(ROOT, "screenshots/practice-phone.png") });
  const wide = await b.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  await wide.goto(url + "#reference");
  await wide.waitForSelector("#splash", { state: "detached" });
  await wide.screenshot({ path: path.join(ROOT, "screenshots/reference-wide.png") });
  await b.close(); server.close();
  console.log("screenshots done");
})();
