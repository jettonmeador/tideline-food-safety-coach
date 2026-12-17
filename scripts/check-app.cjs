#!/usr/bin/env node
/*
 * Hot & Cold app check (run after npm run check).
 *   1. Brand lint: project CSS uses tokens only (no raw hex, px sizes outside
 *      media queries, shadows or gradients); no emoji in the app.
 *   2. Content: every question has a rule, a why, and a Food Code section;
 *      at least three question types.
 *   3. Spaced practice engine: missed comes back tomorrow, right answers come
 *      back later and later, the streak counts days in a row.
 *   4. In Chromium over http: a full round at 360, 390 and 1280px with axe
 *      WCAG A/AA on every question type before and after feedback, and no
 *      horizontal scrolling; thermometer keyboard control; sort by swipe;
 *      reduced motion.
 *   5. Install and offline: manifest fields and icon sizes, Chrome's own
 *      installability check, service worker control, then every screen with
 *      the network off.
 * Exit code is 1 if anything fails.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { start, ROOT } = require("./serve.cjs");

let failures = 0;
function check(ok, label, extra) {
  if (!ok) failures++;
  console.log(`  ${ok ? "pass" : "FAIL"}  ${label}${extra ? "  " + extra : ""}`);
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* ---------- 1. Brand lint ---------------------------------------------- */
console.log("Brand lint");
{
  const css = read("app.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const noMedia = css.replace(/@media[^{]*\{/g, "{");
  const hex = css.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  check(hex.length === 0, "app.css has no raw hex colors", hex.join(" "));
  const px = (noMedia.match(/[^\w-]\d+(\.\d+)?px/g) || []);
  check(px.length === 0, "app.css has no raw px values (media queries aside)", px.join(" "));
  const shadows = (css.match(/box-shadow\s*:[^;]+/g) || []).filter((d) => !/var\(--shadow-/.test(d));
  check(shadows.length === 0, "no box-shadows except shadow tokens", shadows.join(" | "));
  check(!/gradient\(/.test(css), "no gradients");
  const appFiles = ["index.html", "app.css", "js/app.js", "js/content.js", "js/practice.js"];
  const emoji = appFiles.filter((f) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(read(f)));
  check(emoji.length === 0, "no emoji in app files", emoji.join(", "));
  const order = read("index.html");
  check(order.indexOf("tokens.css") < order.indexOf("components.css") && order.indexOf("components.css") < order.indexOf("app.css"),
    "CSS loads tokens, then components, then project CSS");
  check(/<body class="tl-base/.test(order), "body has class tl-base");
  check(!/fonts\.googleapis/.test(read("tokens.css")), "fonts are self-hosted (work offline)");
}

/* ---------- 2. Content ------------------------------------------------- */
console.log("\nContent");
const sandbox = { window: {}, Math, JSON, Date, Object, Array };
vm.createContext(sandbox);
vm.runInContext(read("js/content.js"), sandbox);
const C = sandbox.window.HC_CONTENT;
{
  const types = new Set(C.questions.map((q) => q.type));
  check(types.size >= 3 && types.has("thermo") && types.has("sort"), "at least three question types incl. thermometer and sort", [...types].join(", "));
  const bad = C.questions.filter((q) => !q.feedback || !q.feedback.rule || !q.feedback.why || !/^\d-\d{3}\.\d{2}/.test(q.feedback.section));
  check(bad.length === 0, `all ${C.questions.length} questions have rule, why, and Food Code section`, bad.map((q) => q.id).join(", "));
  const ids = new Set(C.questions.map((q) => q.id));
  check(ids.size === C.questions.length, "question ids are unique");
  const thermoBad = C.questions.filter((q) => q.type === "thermo" && (q.answer < C.thermo.min || q.answer > C.thermo.max));
  check(thermoBad.length === 0, "thermometer answers are on the scale");
  const topics = C.topics.map((t) => t.id);
  const missingTopic = ["cook", "hot", "cold", "cool", "reheat", "thaw"].filter((t) => !topics.includes(t) || !C.questions.some((q) => q.topic === t));
  check(missingTopic.length === 0, "cooking, hot and cold holding, cooling, reheating, and thawing all covered");
  const md = read("CONTENT.md");
  const sections = new Set(C.questions.map((q) => q.feedback.section).concat(C.reference.flatMap((r) => r.rows.map((x) => x[2])))
    .flatMap((s) => s.match(/\d-\d{3}\.\d{2}/g)));
  const undocumented = [...sections].filter((s) => !md.includes(s));
  check(undocumented.length === 0, "every Food Code section used is listed in CONTENT.md", undocumented.join(", "));
  check(/local/i.test(read("index.html")) && /local code wins/i.test(read("index.html")), "local-code note is in the app");
}

/* ---------- 3. Spaced practice engine ----------------------------------- */
console.log("\nSpaced practice engine");
{
  const store = {};
  const sb = { window: { localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } } }, Math, JSON, Date, Object, Array };
  vm.createContext(sb);
  vm.runInContext(read("js/practice.js"), sb);
  const S = sb.window.HC_SRS;
  let st = S.load();
  const d1 = "2027-01-04";
  st.round = S.buildRound(C, st, d1, false);
  check(st.round.ids.length === 6, "a daily round has 6 questions");
  const types = new Set(st.round.ids.map((id) => C.questions.find((q) => q.id === id).type));
  check(types.size === 3, "the first round mixes all three question types", [...types].join(", "));
  const [miss, hit] = st.round.ids;
  st.round.ids.forEach((id) => S.grade(st, id, id !== miss, d1));
  S.finishRound(st, d1);
  check(st.cards[miss].due === S.addDays(d1, 1), "a missed question is due the next day", st.cards[miss].due);
  check(st.cards[hit].due === S.addDays(d1, 2), "a right answer comes back in 2 days", st.cards[hit].due);
  S.grade(st, hit, true, S.addDays(d1, 2));
  check(st.cards[hit].due === S.addDays(d1, 6), "right again: back 4 days later", st.cards[hit].due);
  S.grade(st, hit, true, S.addDays(d1, 6));
  check(st.cards[hit].due === S.addDays(d1, 14), "right again: back 8 days later", st.cards[hit].due);
  S.grade(st, hit, false, S.addDays(d1, 14));
  check(st.cards[hit].box === 0 && st.cards[hit].due === S.addDays(d1, 15), "missed after that: back to tomorrow");
  const d2 = S.addDays(d1, 1);
  st.round = S.buildRound(C, st, d2, false);
  check(st.round.ids.includes(miss), "the next day's round includes yesterday's miss");
  st.round.ids.forEach((id) => S.grade(st, id, true, d2));
  S.finishRound(st, d2);
  check(S.currentStreak(st, d2) === 2, "two days in a row: 2-day streak", String(S.currentStreak(st, d2)));
  check(S.currentStreak(st, S.addDays(d2, 1)) === 2, "streak still shows the next day before practice");
  check(S.currentStreak(st, S.addDays(d2, 2)) === 0, "a missed day breaks the streak");
  S.save(st);
  check(S.load().answered === 15, "progress saves and loads (localStorage)");
}

/* ---------- 4 & 5. Browser checks -------------------------------------- */
(async () => {
  let chromium;
  try { ({ chromium } = require("playwright")); }
  catch { console.error("\nPlaywright not found. Run: npm i --no-save playwright && npx playwright install chromium"); process.exit(1); }
  const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  const { server, url } = await start();
  const browser = await chromium.launch();
  const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

  async function settle(p) {
    await p.waitForTimeout(50);
    await p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
  }
  async function axe(p, label) {
    await settle(p);
    await p.addScriptTag({ content: axeSource }).catch(() => {});
    const res = await p.evaluate((tags) => axe.run(document, { runOnly: { type: "tag", values: tags } }), AXE_TAGS);
    const width = p.viewportSize().width;
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(res.violations.length === 0 && overflow <= 0, `${label} @ ${width}px`,
      res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`).join("; ") +
      (overflow > 0 ? ` horizontal overflow ${overflow}px` : ""));
  }
  const qType = (p) => p.evaluate(() => document.querySelector(".thermo") ? "thermo" : document.querySelector(".sort-list") ? "sort" : "choice");

  console.log("\nA full round in the browser (axe WCAG A/AA + no sideways scrolling)");
  for (const width of [360, 390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.waitForSelector("#splash", { state: "detached" });
    await axe(p, "practice home");
    await p.click("text=Start today's round");
    const seen = new Set();
    for (let i = 0; i < 6; i++) {
      const t = await qType(p);
      if (!seen.has(t)) await axe(p, `question: ${t}`);
      if (t === "choice") await p.click(".tl-quiz__option >> nth=0");
      if (t === "thermo") { await p.focus(".thermo__slider"); await p.keyboard.press("PageUp"); }
      if (t === "sort") { const n = await p.locator(".sort-card").count(); for (let j = 0; j < n; j++) await p.click(`.sort-card >> nth=${j} >> .sort-btn--safe`); }
      await p.click("#q-check");
      await p.waitForSelector(".feedback");
      if (!seen.has(t)) {
        const fb = await p.evaluate(() => { const f = document.querySelector(".feedback"); return { focused: document.activeElement === f, text: f.textContent }; });
        check(fb.focused && /The rule/.test(fb.text) && /Why it matters/.test(fb.text) && /Section \d-\d{3}/.test(fb.text),
          `feedback for ${t} shows the rule, why, and section, and gets focus`);
        await axe(p, `feedback: ${t}`);
        seen.add(t);
      }
      await p.click(".feedback__go");
    }
    await p.waitForSelector(".summary");
    await axe(p, "round summary");
    const chip = await p.textContent("#streak-chip-text");
    check(/1-day streak/.test(chip), "finishing the round starts a streak", chip);
    await p.click(".tabbar__tab[data-tab=progress]");
    await axe(p, "progress after a round");
    await p.click(".tabbar__tab[data-tab=practice]");
    await axe(p, "practice home, round done");
    check(errors.length === 0, "no script errors", errors.join(" | "));
    await ctx.close();
  }

  console.log("\nKeyboard and screen reader");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    // Seed a round that starts with a thermometer question.
    await p.addInitScript(() => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      const d = new Date(); const pad = (n) => (n < 10 ? "0" : "") + n;
      const day = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
      localStorage.setItem("hotcold.v1", JSON.stringify({ v: 1, cards: {}, streak: { count: 0, best: 0, last: null }, answered: 0, rounds: 0,
        round: { date: day, ids: ["cook-poultry", "cold-sort", "hot-ok", "thaw-water", "cool-total", "reheat-sort"], idx: 0, results: [], extra: false, done: false, started: true } }));
    });
    await p.goto(url);
    await p.waitForSelector(".thermo__slider");
    await p.waitForSelector("#splash", { state: "detached" });
    const s = ".thermo__slider";
    const attrs = () => p.$eval(s, (el) => ({ role: el.getAttribute("role"), now: +el.getAttribute("aria-valuenow"), text: el.getAttribute("aria-valuetext"), label: el.getAttribute("aria-labelledby"), tab: el.tabIndex }));
    let a = await attrs();
    check(a.role === "slider" && a.label && a.tab === 0 && /degrees Fahrenheit/.test(a.text), "thermometer is a labelled, focusable slider with a spoken value", a.text);
    // Tab from the question heading reaches the slider
    await p.focus("#q-prompt");
    await p.keyboard.press("Tab");
    check(await p.evaluate(() => document.activeElement.classList.contains("thermo__slider")), "Tab reaches the thermometer");
    const start = a.now;
    await p.keyboard.press("ArrowUp"); await p.keyboard.press("ArrowUp");
    check((await attrs()).now === start + 2, "Arrow Up raises 1 degree");
    await p.keyboard.press("ArrowDown");
    check((await attrs()).now === start + 1, "Arrow Down lowers 1 degree");
    await p.keyboard.press("PageUp");
    check((await attrs()).now === start + 11, "Page Up raises 10 degrees");
    await p.keyboard.press("End");
    check((await attrs()).now === C.thermo.max, "End jumps to the top of the scale");
    await p.keyboard.press("Home");
    check((await attrs()).now === C.thermo.min, "Home jumps to the bottom of the scale");
    // Reach 165 with the keyboard, then answer with Enter on the check button
    for (let i = 0; i < 13; i++) await p.keyboard.press("PageUp");
    for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowUp");
    check((await attrs()).now === 165, "keyboard alone can set 165°F", String((await attrs()).now));
    await p.focus("#q-check"); await p.keyboard.press("Enter");
    await p.waitForSelector(".feedback");
    check(/Correct/.test(await p.textContent(".feedback__status")), "a keyboard answer is graded Correct (icon and word)");
    // Drag with a pointer
    await p.keyboard.press("Tab"); // to Next
    await p.keyboard.press("Enter");
    await p.waitForSelector(".sort-list");
    // Sort: swipe the first card right, tap the rest
    await p.locator(".sort-card").first().scrollIntoViewIfNeeded();
    const card = await p.locator(".sort-card").first().boundingBox();
    const y = card.y + 12;
    await p.mouse.move(card.x + card.width / 2, y);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) await p.mouse.move(card.x + card.width / 2 + i * 14, y);
    await p.mouse.up();
    check(await p.$eval(".sort-card .sort-btn--safe", (b) => b.getAttribute("aria-pressed")) === "true", "swiping a card right sorts it as Safe");
    await p.locator(".sort-card").last().scrollIntoViewIfNeeded();
    const lastCard = await p.locator(".sort-card").last().boundingBox();
    await p.mouse.move(lastCard.x + lastCard.width / 2, lastCard.y + 12);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) await p.mouse.move(lastCard.x + lastCard.width / 2 - i * 14, lastCard.y + 12);
    await p.mouse.up();
    check(await p.locator(".sort-card").last().locator(".sort-btn--unsafe").getAttribute("aria-pressed") === "true", "swiping a card left sorts it as Unsafe");
    await p.click("#q-check");
    check(/Sort every card/.test(await p.textContent("#q-msg")), "checking before sorting everything gives a clear message");
    const btns = await p.$$eval(".sort-btn", (bs) => bs.every((b) => b.tagName === "BUTTON" && b.hasAttribute("aria-pressed")));
    check(btns, "Safe and Unsafe are real toggle buttons (aria-pressed)");
    const tabs = await p.$$eval(".tabbar__tab", (as) => as.map((a) => a.getBoundingClientRect().height));
    check(tabs.every((h) => h >= 44), "tab bar targets are at least 44px tall", tabs.join(","));
    await settle(p);
    const small = await p.$$eval("button, a, [role=slider], input[type=radio]", (els) => els.filter((e) => {
      const r = (e.closest("label") || e).getBoundingClientRect();
      return r.width > 0 && (r.height < 44 && !e.closest("p") && !e.classList.contains("tl-skip"));
    }).map((e) => e.className || e.tagName));
    check(small.length === 0, "every control outside running text is at least 44px tall", small.join(", "));
    await ctx.close();
  }

  console.log("\nReduced motion");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" });
    const p = await ctx.newPage();
    const t0 = Date.now();
    await p.goto(url);
    await p.waitForSelector("#splash", { state: "detached", timeout: 3000 });
    check(Date.now() - t0 < 2500, "splash is skipped right away");
    await p.click("text=Start today's round");
    const d = await p.evaluate(() => {
      const q = document.querySelector(".qcard");
      return [getComputedStyle(q).animationDuration, getComputedStyle(document.documentElement).getPropertyValue("--duration-slow").trim()];
    });
    check(parseFloat(d[0]) === 0 && parseFloat(d[1]) === 0, "entrances and motion tokens drop to 0", d.join(" / "));
    await ctx.close();
  }

  console.log("\nInstall and offline");
  {
    const man = JSON.parse(read("manifest.webmanifest"));
    check(man.name && man.short_name && man.start_url && man.display === "standalone" && man.background_color && man.theme_color, "manifest has name, start_url, standalone display, and colors");
    const pngSize = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return b.readUInt32BE(16) + "x" + b.readUInt32BE(20); };
    for (const ic of man.icons.filter((i) => i.type === "image/png")) check(pngSize(ic.src) === ic.sizes, `icon ${ic.src} is ${ic.sizes}`, pngSize(ic.src));
    check(man.icons.some((i) => i.purpose === "maskable"), "manifest has a maskable icon");
    for (const sc of man.screenshots || []) check(fs.existsSync(path.join(ROOT, sc.src)) && pngSize(sc.src) === sc.sizes, `screenshot ${sc.src} is ${sc.sizes}`);
    const html = read("index.html");
    const splashes = [...html.matchAll(/apple-touch-startup-image" href="([^"]+)"/g)].map((m) => m[1]);
    check(splashes.length >= 3 && splashes.every((f) => fs.existsSync(path.join(ROOT, f))), `iPhone launch screens exist (${splashes.length})`);
    const swSrc = read("sw.js");
    const shell = [...swSrc.matchAll(/^\s+"([^"]+)",?$/gm)].map((m) => m[1]).filter((f) => f !== "./");
    const missing = shell.filter((f) => !fs.existsSync(path.join(ROOT, f)));
    check(missing.length === 0, `all ${shell.length} precached files exist`, missing.join(", "));
    const needed = ["index.html", "app.css", "tokens.css", "components.css", "js/app.js", "js/content.js", "js/practice.js", "fonts/fonts.css"];
    check(needed.every((f) => shell.includes(f)), "the service worker precaches the whole app shell");

    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await ctx.newPage();
    await p.goto(url);
    const cdp = await ctx.newCDPSession(p);
    const inst = await cdp.send("Page.getInstallabilityErrors").catch((e) => ({ error: e.message }));
    check(inst.installabilityErrors && inst.installabilityErrors.length === 0, "Chrome's installability check passes",
      inst.error || (inst.installabilityErrors || []).map((e) => e.errorId).join(", "));
    const appMan = await cdp.send("Page.getAppManifest").catch(() => ({}));
    check(appMan.errors && appMan.errors.length === 0, "Chrome parses the manifest with no errors", JSON.stringify((appMan.errors || []).slice(0, 2)));
    await cdp.detach();
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    check(await p.evaluate(() => !!navigator.serviceWorker.controller), "service worker controls the page");
    await p.click(".tabbar__tab[data-tab=help]");
    await p.waitForFunction(() => /offline/.test(document.getElementById("offline-status").textContent));
    check(/Ready to work offline/.test(await p.textContent("#offline-status")), "Help says the app is ready offline");

    await ctx.setOffline(true);
    await p.goto(url + "?offline-test#practice");
    await p.waitForSelector("#splash", { state: "detached" });
    check(await p.isVisible("text=Start today's round"), "offline: the app opens");
    await p.click("text=Start today's round");
    await p.waitForSelector(".qcard");
    check(true, "offline: a practice round starts");
    for (const t of ["progress", "reference", "help"]) {
      await p.click(`.tabbar__tab[data-tab=${t}]`);
      const ok = await p.waitForSelector(`#screen-${t}:not([hidden])`, { timeout: 3000 }).then(() => true, () => false);
      check(ok, `offline: ${t} screen works`);
    }
    check(await p.evaluate(() => document.fonts.check("500 20px Fraunces") && document.fonts.check("16px Inter")), "offline: brand fonts load from the cache");
    const offMsg = await p.waitForFunction(() => /offline right now/.test(document.getElementById("offline-status").textContent), null, { timeout: 3000 }).then(() => true, () => false);
    check(offMsg, "offline: Help says you're offline and it still works", offMsg ? "" : await p.textContent("#offline-status"));
    const images = await p.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    check(images, "offline: images load");
    await ctx.close();
  }

  await browser.close();
  server.close();
  console.log(failures ? `\n${failures} check(s) failed.` : "\nAll app checks passed.");
  process.exit(failures ? 1 : 0);
})();
