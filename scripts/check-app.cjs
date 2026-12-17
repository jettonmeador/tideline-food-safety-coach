#!/usr/bin/env node
/*
 * Hot & Cold app check (run after npm run check).
 *   1. Brand lint: project CSS uses tokens only (no raw hex, px sizes outside
 *      media queries, shadows or gradients); no emoji in the app.
 *   2. Content: every question has a rule, a why, and a Food Code section;
 *      four question types; every wrong choice explains itself; glossary
 *      terms resolve; every section is listed in CONTENT.md.
 *   3. Spaced practice engine: missed comes back tomorrow, right answers come
 *      back later and later, the streak counts days in a row.
 *   4. In Chromium over http: a full round at 360, 390 and 1280px with axe
 *      WCAG A/AA on every question type before and after feedback, and no
 *      horizontal scrolling; thermometer keyboard control; sort by swipe;
 *      match chips; a click on the handle doesn't move it; the thermometer
 *      and feedback stay in view; weakest-topic review; reduced motion.
 *   5. Install and offline: manifest fields and icon sizes, Chrome's own
 *      installability check, service worker control, then every screen with
 *      the network off; the "Update ready" message reloads into a new version.
 * Exit code is 1 if anything fails.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { start, ROOT, overrides, site } = require("./serve.cjs");
const { execSync } = require("child_process");
const os = require("os");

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
  check(["thermo", "choice", "sort", "match"].every((t) => types.has(t)), "four question types: thermometer, choice, sort it, and match", [...types].join(", "));
  const noWhy = C.questions.filter((q) => q.type === "choice" && (!q.whyNot || q.options.some((c, i) => i !== q.answer && !(q.whyNot[i] || "").trim())));
  check(noWhy.length === 0, "every wrong choice explains the real mistake behind it (whyNot)", noWhy.map((q) => q.id).join(", "));
  const badMatch = C.questions.filter((q) => q.type === "match" && (q.items.length < 3 || q.items.some((it) => !(it.answer >= 0 && it.answer < q.choices.length) || !it.note)));
  check(badMatch.length === 0, "match questions have 3+ items, valid answers, and notes", badMatch.map((q) => q.id).join(", "));
  const gloss = new Set(C.glossary.map((g) => g.id));
  const allText = JSON.stringify(C.questions) + JSON.stringify(C.reference);
  const unknownTerms = [...allText.matchAll(/\{(\w+)(?:\|[^}]+)?\}/g)].map((m) => m[1]).filter((id) => !gloss.has(id));
  check(unknownTerms.length === 0, `every marked term is in the glossary (${C.glossary.length} terms)`, unknownTerms.join(", "));
  check(/\{tcs/.test(allText) && gloss.has("tcs"), "TCS food is a glossary term explained in the questions");
  check(C.questions.some((q) => q.id === "cook-roast") && C.questions.some((q) => q.feedback.section === "3-501.19(C)"), "whole-roast table and 6-hour cold time rule are covered");
  check(C.questions.some((q) => q.id === "cool-missed") && C.questions.filter((q) => q.topic === "date").length >= 3, "missed cooling deadline and date marking are covered");
  check(!/fastest between 125/.test(allText), "no 'grow fastest between 125 and 70' wording");
  const bad = C.questions.filter((q) => !q.feedback || !q.feedback.rule || !q.feedback.why || !/^\d-\d{3}\.\d{2}/.test(q.feedback.section));
  check(bad.length === 0, `all ${C.questions.length} questions have rule, why, and Food Code section`, bad.map((q) => q.id).join(", "));
  const ids = new Set(C.questions.map((q) => q.id));
  check(ids.size === C.questions.length, "question ids are unique");
  const thermoBad = C.questions.filter((q) => q.type === "thermo" && (q.answer < C.thermo.min || q.answer > C.thermo.max));
  check(thermoBad.length === 0, "thermometer answers are on the scale");
  const topics = C.topics.map((t) => t.id);
  const missingTopic = ["cook", "hot", "cold", "cool", "reheat", "thaw", "date"].filter((t) => !topics.includes(t) || !C.questions.some((q) => q.topic === t));
  check(missingTopic.length === 0, "cooking, hot and cold holding, cooling, reheating, thawing, and date marking all covered");
  const md = read("CONTENT.md");
  const sections = new Set(C.questions.map((q) => q.feedback.section).concat(C.reference.flatMap((r) => r.rows.map((x) => x[2]))).concat(C.glossary.map((g) => g.section))
    .flatMap((s) => s.match(/\d-\d{3}\.\d{2}/g)));
  const undocumented = [...sections].filter((s) => !md.includes(s));
  check(undocumented.length === 0, "every Food Code section used is listed in CONTENT.md", undocumented.join(", "));
  check(/local/i.test(read("index.html")) && /local code wins/i.test(read("index.html")), "local-code note is in the app");
}

/* ---------- 2b. Sharing, studio footer, version ------------------------- */
console.log("\nSharing, studio footer, and version");
{
  const html = read("index.html"), guide = read("manager-guide.html");
  check(/<meta name="robots" content="noindex/.test(html) && /<meta name="robots" content="noindex/.test(guide), "app and manager guide are noindex (it's a sample)");
  const og = (k) => (html.match(new RegExp(`<meta property="og:${k}" content="([^"]+)"`)) || [])[1];
  check(og("title") && og("description") && og("image") && /twitter:card" content="summary_large_image/.test(html), "share preview has title, description, image, and a large card");
  const img = og("image") || "";
  const file = img.split("/").pop();
  const b = fs.existsSync(path.join(ROOT, file)) && fs.readFileSync(path.join(ROOT, file));
  check(/^https:\/\//.test(img) && b && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630, `share image is an absolute URL to a 1200x630 PNG (${file})`);
  check([html, guide].every((x) => /class="studio-footer"[\s\S]*tideline-mark\.svg[\s\S]*Tideline Learning Studio sample/.test(x)), "studio footer with the Tideline mark on the app and the guide");
  const swVersion = (read("sw.js").match(/VERSION = "hotcold-v(\d+)"/) || [])[1];
  const shown = [...new Set([...(html + guide).matchAll(/Version (\d+)/g)].map((m) => m[1]))];
  check(swVersion && shown.length === 1 && shown[0] === swVersion && JSON.parse(read("package.json")).version.startsWith(swVersion + "."),
    `the version shown, the service worker, and package.json agree (v${swVersion})`, shown.join(","));
  check(/manager-guide\.html/.test(read("sw.js")), "the manager guide is precached for offline use");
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
  check(types.size >= 3, "the first round mixes at least three question types", [...types].join(", "));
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
  // Weakest-topic review
  const st2 = S.load();
  const coolIds = C.questions.filter((q) => q.topic === "cool").map((q) => q.id);
  const cookIds = C.questions.filter((q) => q.topic === "cook").map((q) => q.id);
  coolIds.slice(0, 3).forEach((id) => S.grade(st2, id, false, d1));
  cookIds.slice(0, 3).forEach((id) => S.grade(st2, id, true, d1));
  const weak = S.weakTopics(C, st2, 2);
  check(weak.length >= 1 && weak[0].topic.id === "cool" && !weak.some((t) => t.topic.id === "cook"), "weakest topics: missed topics listed, strong ones left out", weak.map((t) => t.topic.id).join(", "));
  const focus = S.buildFocusRound(C, st2, d1, "cool");
  check(focus.ids.length === 6 && focus.ids.every((id) => coolIds.includes(id)) && focus.focus === "cool" && focus.extra, "a review round has 6 questions, all from that topic");
  check(coolIds.slice(0, 3).every((id) => focus.ids.indexOf(id) < 3), "a review round starts with the questions you missed");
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
  const qType = (p) => p.evaluate(() => document.querySelector(".thermo") ? "thermo" : document.querySelector(".sort-list") ? "sort" : document.querySelector(".match-list") ? "match" : "choice");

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
      if (t === "match") { const n = await p.locator(".match-item").count(); for (let j = 0; j < n; j++) await p.click(`.match-item >> nth=${j} >> .chip >> nth=0`); }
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
    const prog = await p.textContent("#screen-progress");
    check(/this device/.test(prog) && !/this phone/.test(prog), "progress says it's saved on this device");
    await p.click(".tabbar__tab[data-tab=practice]");
    await axe(p, "practice home, round done");
    if (width === 1280) check(!/on your phone/.test(await p.textContent("#screen-practice")), "desktop install tip doesn't say 'phone'");
    await p.click(".tabbar__tab[data-tab=about]");
    await axe(p, "about and glossary");
    const gl = await p.$$eval("#glossary-list dt", (d) => d.length);
    check(gl === C.glossary.length, `About lists the glossary (${gl} terms)`);
    await p.click(".tabbar__tab[data-tab=practice]");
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

  const seedRound = (ids) => () => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    const d = new Date(); const pad = (n) => (n < 10 ? "0" : "") + n;
    const day = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    localStorage.setItem("hotcold.v1", JSON.stringify({ v: 1, cards: {}, streak: { count: 0, best: 0, last: null }, answered: 0, rounds: 0, terms: {},
      round: { date: day, ids, idx: 0, results: [], extra: false, done: false, started: true } }));
  };

  console.log("\nThermometer: clicks, labels, and staying in view");
  for (const width of [360, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.addInitScript(`(${seedRound.toString()})(["cool-stage1","cook-match","cold-rail","cold-sort","cook-fish","cool-missed"])()`);
    await p.goto(url);
    await p.waitForSelector(".thermo__slider");
    await p.waitForSelector("#splash", { state: "detached" });
    const now = () => p.$eval(".thermo__slider", (el) => +el.getAttribute("aria-valuenow"));
    const before = await now();
    await p.locator(".thermo__handle").scrollIntoViewIfNeeded();
    const hb = await p.locator(".thermo__handle").boundingBox();
    await p.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await p.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2 + 2);
    check(await now() === before, `@${width}px clicking the handle doesn't change the value`, `${before} -> ${await now()}`);
    await p.focus(".thermo__slider");
    await p.keyboard.press("Home");
    for (let i = 0; i < 4; i++) await p.keyboard.press("PageUp");
    check(await now() === 70, `@${width}px keyboard sets 70°F`);
    await p.click("#q-check");
    await p.waitForSelector(".feedback");
    await p.waitForTimeout(900);
    const v = await p.evaluate(() => {
      const vh = window.innerHeight;
      const head = document.querySelector(".appbar, header").getBoundingClientRect().bottom;
      const tabs = document.querySelector(".tabbar").getBoundingClientRect();
      const bottom = tabs.top > vh / 2 ? tabs.top : vh;
      const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= head - 1 && r.bottom <= bottom + 1; };
      const svg = document.querySelector(".thermo__svg");
      const thermoShown = svg && svg.getBoundingClientRect().height > 0;
      const strip = document.querySelector(".tstrip");
      const target = document.querySelector(".thermo__target-label");
      const t = target && target.getBoundingClientRect();
      const overlaps = t ? [...document.querySelectorAll(".thermo__label")].filter((l) => {
        if (getComputedStyle(l).opacity === "0" || getComputedStyle(l).visibility === "hidden") return false;
        const r = l.getBoundingClientRect();
        return r.width > 0 && !(r.right <= t.left || r.left >= t.right || r.bottom <= t.top || r.top >= t.bottom);
      }).map((l) => l.textContent) : [];
      return { thermoShown, thermoIn: thermoShown && inView(svg), stripIn: inView(strip), status: inView(document.querySelector(".feedback__status")), overlaps };
    });
    if (width >= 900) {
      check(v.thermoIn && v.status, "@1280px after Check the whole thermometer and the feedback are both in view", JSON.stringify(v));
      check(v.overlaps.length === 0, "@1280px the 70° answer label doesn't overlap a tick label", v.overlaps.join(","));
    } else {
      check(v.stripIn && v.status, `@${width}px after Check a compact strip and the feedback are in view`, JSON.stringify(v));
    }
    await axe(p, "thermometer answered");
    // Match chips: real radios in a fieldset per item, 44px targets, clear message
    await p.click(".feedback__go");
    await p.waitForSelector(".match-list");
    const m = await p.evaluate(() => [...document.querySelectorAll(".match-item")].every((f) => f.tagName === "FIELDSET" && f.querySelector("legend") && f.querySelectorAll("input[type=radio]").length >= 2));
    check(m, `@${width}px each match item is a fieldset with a legend and radio buttons`);
    await settle(p);
    const chipH = await p.$$eval(".chip", (cs) => Math.min(...cs.map((c) => c.getBoundingClientRect().height)));
    check(chipH >= 44, `@${width}px match chips are at least 44px tall`, String(chipH));
    await p.click("#q-check");
    check(/every item/.test(await p.textContent("#q-msg")), `@${width}px checking an unfinished match gives a clear message`);
    await p.focus(".match-item >> nth=0 >> input >> nth=0");
    await p.keyboard.press("ArrowRight");
    check(await p.$eval(".match-item input:checked", (i) => i.value) === "1", `@${width}px arrow keys move between match choices`);
    const n = await p.locator(".match-item").count();
    for (let j = 1; j < n; j++) await p.click(`.match-item >> nth=${j} >> .chip >> nth=0`);
    await p.click("#q-check");
    await p.waitForSelector(".feedback");
    const res = await p.evaluate(() => [...document.querySelectorAll(".match-item")].every((f) => /Correct|Not quite/.test(f.textContent)));
    check(res, `@${width}px every match item says Correct or Not quite in words`);
    await axe(p, "match answered");
    // First use of a term gets a note; the next use is a toggle
    await p.click(".feedback__go");
    const rail = C.questions.find((q) => q.id === "cold-rail");
    const wrong = rail.answer === 0 ? 1 : 0;
    await p.click(`.tl-quiz__option:has(input[value="${wrong}"])`);
    await p.click("#q-check");
    await p.waitForSelector(".feedback");
    const fbt = await p.textContent(".feedback");
    const marked = await p.evaluate((a) => document.querySelector(`.tl-quiz__option:has(input[value="${a}"])`).classList.contains("is-correct"), rail.answer);
    check(marked, `@${width}px with shuffled options, the right answer is still the one marked Correct`);
    check(/New term: TCS food/.test(fbt) && /Why not that one\?/.test(fbt), `@${width}px first TCS mention is explained, and a wrong pick says why not`);
    await ctx.close();
  }

  console.log("\nAnswer order");
  {
    const p = await browser.newPage();
    await p.goto(url);
    const pos = await p.evaluate((qs) => qs.map((q) => window.HC_APP.optionOrder(q).indexOf(q.answer)), C.questions.filter((q) => q.type === "choice"));
    const counts = [0, 0, 0, 0]; pos.forEach((i) => counts[i]++);
    check(Math.max(...counts) <= pos.length * 0.5, "choice answers are spread across A–D, not stuck in one spot", counts.join("/"));
    const same = await p.evaluate((q) => JSON.stringify(window.HC_APP.optionOrder(q)) === JSON.stringify(window.HC_APP.optionOrder(q)), C.questions.find((q) => q.type === "choice"));
    check(same, "the order stays the same within a day (a reload doesn't reshuffle)");
    const lens = C.questions.filter((q) => q.type === "choice").filter((q) => { const L = q.options.map((o) => o.length); return L[q.answer] > 1.3 * Math.max(...L.filter((_, i) => i !== q.answer)); });
    check(lens.length <= 2, "the right answer is rarely the longest by far", lens.map((q) => q.id).join(", "));
    await p.close();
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
    check(splashes.length >= 20 && splashes.every((f) => fs.existsSync(path.join(ROOT, f))), `iPhone and iPad launch screens exist (${splashes.length})`);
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
    await p.click(".tabbar__tab[data-tab=about]");
    await p.waitForFunction(() => /offline/.test(document.getElementById("offline-status").textContent));
    check(/Ready to work offline/.test(await p.textContent("#offline-status")), "About says the app is ready offline");

    await ctx.setOffline(true);
    await p.goto(url + "?offline-test#practice");
    await p.waitForSelector("#splash", { state: "detached" });
    check(await p.isVisible("text=Start today's round"), "offline: the app opens");
    await p.click("text=Start today's round");
    await p.waitForSelector(".qcard");
    check(true, "offline: a practice round starts");
    for (const t of ["progress", "reference", "about"]) {
      await p.click(`.tabbar__tab[data-tab=${t}]`);
      const ok = await p.waitForSelector(`#screen-${t}:not([hidden])`, { timeout: 3000 }).then(() => true, () => false);
      check(ok, `offline: ${t} screen works`);
    }
    check(await p.evaluate(() => document.fonts.check("500 20px Fraunces") && document.fonts.check("16px Inter")), "offline: brand fonts load from the cache");
    const offMsg = await p.waitForFunction(() => /offline right now/.test(document.getElementById("offline-status").textContent), null, { timeout: 3000 }).then(() => true, () => false);
    check(offMsg, "offline: About says you're offline and it still works", offMsg ? "" : await p.textContent("#offline-status"));
    const images = await p.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    check(images, "offline: images load");
    await p.goto(url + "#help");
    check(await p.isVisible("#screen-about"), "offline: old #help links open About");
    await p.goto(url + "manager-guide.html");
    check(/Hot & Cold in your kitchen/.test(await p.textContent("h1")), "offline: the manager guide opens");
    await p.goto(url + "#practice");
    await p.waitForSelector("#splash", { state: "detached" });
    check(await p.isVisible(".tabbar"), "offline: after the guide, the app still opens (pages don't overwrite each other in the cache)");
    await ctx.close();
  }

  console.log("\nUpgrade from the live version 2");
  {
    const V2 = "dbda558"; // the milestone 2 commit that is live now
    let v2dir = null;
    try {
      v2dir = fs.mkdtempSync(path.join(os.tmpdir(), "hc-v2-"));
      execSync(`git -C "${ROOT}" archive ${V2} | tar -x -C "${v2dir}"`, { stdio: "pipe" });
    } catch (e) { v2dir = null; }
    if (!v2dir) {
      console.log("  skip  version 2 isn't in this checkout's git history (shallow clone?)");
    } else {
      site.root = v2dir;
      const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
      const p = await ctx.newPage();
      await p.goto(url);
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.reload();
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await p.waitForSelector("#splash", { state: "detached" });
      const before = await p.evaluate(() => caches.keys());
      check(before.includes("hotcold-v2") && /Version 2/.test(await p.textContent("body")), "version 2 is installed and running", before.join(","));
      site.root = ROOT; // version 3 goes live
      await p.evaluate(() => window.HC_APP.checkForUpdate());
      const shown = await p.waitForSelector("#update-toast", { timeout: 15000 }).then(() => true, () => false);
      check(shown, "a version 2 user sees \"Update ready\" when version 3 goes live");
      const stillV2 = await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => !!r.waiting));
      check(stillV2, "version 3 waits for the user instead of switching mid-round");
      if (shown) {
        const nav = p.waitForEvent("framenavigated", { timeout: 15000 }).then(() => true, () => false);
        await p.click("#update-now");
        check(await nav, "Update now reloads the page");
        await p.waitForSelector("#splash", { state: "detached" });
        await p.waitForFunction(() => !!navigator.serviceWorker.controller);
        const after = await p.evaluate(() => caches.keys());
        const v3 = await p.evaluate(() => !!document.querySelector(".studio-footer") && /Version 3/.test(document.body.textContent));
        check(v3 && after.includes("hotcold-v3") && !after.includes("hotcold-v2"), "after the reload, version 3 runs from its own cache and version 2's cache is gone", after.join(","));
      }
      await ctx.close();
      fs.rmSync(v2dir, { recursive: true, force: true });
    }
  }

  console.log("\nUpdate ready");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await ctx.newPage();
    await p.goto(url);
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.waitForSelector("#splash", { state: "detached" });
    const v1 = await p.evaluate(() => caches.keys());
    overrides["/sw.js"] = read("sw.js").replace(/VERSION = "([^"]+)"/, 'VERSION = "$1-test"');
    await p.evaluate(() => window.HC_APP.checkForUpdate());
    const shown = await p.waitForSelector("#update-toast", { timeout: 10000 }).then(() => true, () => false);
    check(shown, "a new service worker shows an \"Update ready\" message instead of switching silently");
    if (shown) {
      await axe(p, "update message");
      const nav = p.waitForEvent("framenavigated", { timeout: 10000 }).then(() => true, () => false);
      await p.click("#update-now");
      check(await nav, "Update now reloads into the new version");
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      const keys = await p.evaluate(() => caches.keys());
      check(keys.some((k) => /-test$/.test(k)), "the new version's cache is in use", `${v1.join(",")} -> ${keys.join(",")}`);
    }
    delete overrides["/sw.js"];
    await ctx.close();
  }

  await browser.close();
  server.close();
  console.log(failures ? `\n${failures} check(s) failed.` : "\nAll app checks passed.");
  process.exit(failures ? 1 : 0);
})();
