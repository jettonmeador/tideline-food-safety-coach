/* Hot & Cold: Food Safety Coach · app
   Screens: Practice, Progress, Quick reference, About (hash routes).
   Question types: choice (radio buttons), thermo (drag or arrow keys),
   sort (tap or swipe each practice into Safe or Unsafe), and match (pick the
   right temperature or time for each item). */
(function () {
  "use strict";

  var C = window.HC_CONTENT;
  var S = window.HC_SRS;
  var state = S.load();
  if (!state.terms) state.terms = {};
  var deferredInstall = null;
  var TOPIC = {}, QUESTION = {}, GLOSS = {};
  C.topics.forEach(function (t) { TOPIC[t.id] = t; });
  C.questions.forEach(function (q) { QUESTION[q.id] = q; });
  C.glossary.forEach(function (g) { GLOSS[g.id] = g; });
  var WIDE = window.matchMedia("(min-width: 900px)");
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Tiny DOM helpers ------------------------------------------ */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, kids) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs || {}) el.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function icon(name, cls) {
    var svg = s("svg", { "class": cls || "icon", "aria-hidden": "true", focusable: "false" });
    svg.appendChild(s("use", { href: "#i-" + name }));
    return svg;
  }
  function $(id) { return document.getElementById(id); }
  function announce(msg) {
    var a = $("announcer");
    a.textContent = "";
    window.setTimeout(function () { a.textContent = msg; }, 60);
  }
  function focusEl(el, noScroll) { if (el) el.focus({ preventScroll: !!noScroll }); }
  function scrollToEl(el, block) {
    if (el) el.scrollIntoView({ block: block || "start", behavior: REDUCED.matches ? "auto" : "smooth" });
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function day() { return S.today(); }
  function persist() { S.save(state); }
  function cssDuration(name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v.slice(-2) === "ms" ? parseFloat(v) : parseFloat(v) * 1000 || 0;
  }
  function cssLength(name) { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 80; }
  function topicIcon(t) { return t.id === "date" ? "calendar" : t.temp === "hot" ? "flame" : "snow"; }
  function topicTag(topicId) {
    var t = TOPIC[topicId];
    return h("span", { "class": "topic-tag topic-tag--" + t.temp }, [icon(topicIcon(t)), t.name]);
  }

  /* ---------- Glossary terms in text ------------------------------------ */
  // "{tcs}" shows the term's name; "{tcs|TCS food}" shows custom words.
  function parseTerms(str) {
    var ids = [];
    var text = String(str).replace(/\{(\w+)(?:\|([^}]+))?\}/g, function (_, id, label) {
      if (GLOSS[id] && ids.indexOf(id) < 0) ids.push(id);
      return label || (GLOSS[id] ? GLOSS[id].term : id);
    });
    return { text: text, ids: ids };
  }
  function plain(str) { return parseTerms(str).text; }
  // First meeting: explain the term inline. After that: a toggle.
  function termBlock(ids, shown) {
    var box = h("div", { "class": "terms" });
    ids.forEach(function (id) {
      if (shown[id]) return;
      shown[id] = true;
      var g = GLOSS[id];
      if (!state.terms[id]) {
        state.terms[id] = day();
        box.appendChild(h("p", { "class": "term-note" }, [icon("book"),
          h("span", null, [h("strong", null, ["New term: "]), h("dfn", null, [cap(g.term)]), ". " + g.def])]));
      } else {
        box.appendChild(h("details", { "class": "term-details" }, [
          h("summary", null, [icon("book"), "What does \u201C" + g.term + "\u201D mean?"]),
          h("p", null, [g.def])
        ]));
      }
    });
    persist();
    return box.children.length ? box : null;
  }

  /* ---------- Router ------------------------------------------------------ */
  var SCREENS = ["practice", "progress", "reference", "about"];
  var ALIASES = { help: "about" };
  var current = null;
  function route(fromUser) {
    var name = (location.hash || "").replace("#", "");
    if (name === "main") return; // skip link
    name = ALIASES[name] || name;
    if (SCREENS.indexOf(name) < 0) name = "practice";
    if (name === current) return;
    current = name;
    SCREENS.forEach(function (n) {
      var sec = $("screen-" + n);
      sec.hidden = n !== name;
      if (n === name) { sec.classList.remove("is-entering"); void sec.offsetWidth; sec.classList.add("is-entering"); }
    });
    document.querySelectorAll(".tabbar__tab").forEach(function (a) {
      if (a.getAttribute("data-tab") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (name === "progress") renderProgress();
    if (name === "about") renderAbout();
    if (name === "practice") renderPractice();
    var titles = { practice: "Practice", progress: "Your progress", reference: "Quick reference", about: "About" };
    document.title = titles[name] + " · Hot & Cold: Food Safety Coach";
    window.scrollTo(0, 0);
    if (fromUser) {
      var head = $("screen-" + name).querySelector("h1");
      if (head) { head.setAttribute("tabindex", "-1"); focusEl(head); }
    }
  }
  function go(hash) {
    if (location.hash === "#" + hash) { current = null; route(true); }
    else location.hash = hash;
  }

  /* ---------- Streak chip ----------------------------------------------- */
  function renderStreakChip(bump) {
    var n = S.currentStreak(state, day());
    $("streak-chip-text").textContent = n ? n + "-day streak" : "No streak yet";
    var chip = $("streak-chip");
    chip.classList.toggle("is-active", n > 0);
    if (bump) { chip.classList.remove("is-bump"); void chip.offsetWidth; chip.classList.add("is-bump"); }
  }

  /* ======================================================================
     Practice
     ====================================================================== */
  function ensureRound() {
    var d = day();
    if (state.round && state.round.date !== d) state.round = null; // a new day
    if (state.round && state.round.results.length > state.round.idx) state.round.idx = state.round.results.length;
    return state.round;
  }

  function renderPractice() {
    var r = ensureRound();
    if (r && !r.done && (r.idx > 0 || r.started)) {
      if (r.idx >= r.ids.length) return renderSummary();
      return renderQuestion();
    }
    renderHome();
  }

  function practiceRoot() {
    var root = $("practice-root");
    root.innerHTML = "";
    return root;
  }

  function weakButton(t, primary) {
    return h("button", { type: "button", "class": "tl-btn " + (primary ? "tl-btn--primary" : "tl-btn--secondary") + " weak-go",
      onclick: function () { startFocus(t.topic.id); } }, ["Review " + t.topic.name.toLowerCase()]);
  }

  function renderHome() {
    var root = practiceRoot();
    var d = day();
    var dailyDone = state.streak.last === d;
    var due = S.dueCount(C, state, d);
    var fresh = S.newCount(C, state);
    var first = state.answered === 0;
    var weak = S.weakTopics(C, state, 1);

    root.appendChild(h("h1", { "class": "tl-h3 screen__title", id: "practice-title" }, ["Today's practice"]));

    if (first) {
      root.appendChild(h("p", { "class": "tl-lede home-lede" }, [
        "Six quick questions a day on safe food temperatures and times. Miss one and it comes back tomorrow. Get it right and it comes back later."
      ]));
    }

    var card = h("div", { "class": "round-card" + (dailyDone ? " round-card--done" : "") });
    if (!dailyDone) {
      card.appendChild(h("p", { "class": "round-card__kicker" }, [icon("practice"), "Today's round"]));
      card.appendChild(h("h2", { "class": "round-card__title" }, [first ? "Start your first round" : "Your round is ready"]));
      var bits = [];
      if (due) bits.push(plural(Math.min(due, S.ROUND_SIZE), "review", "reviews") + " due");
      if (fresh && due < S.ROUND_SIZE) bits.push(plural(Math.min(fresh, S.ROUND_SIZE - due), "new question", "new questions"));
      card.appendChild(h("p", { "class": "round-card__meta" }, [
        "6 questions · about 3 minutes" + (bits.length ? " · " + bits.join(", ") : "")
      ]));
      card.appendChild(h("button", { type: "button", "class": "tl-btn tl-btn--primary round-card__go", onclick: function () { startRound(false); } },
        ["Start today's round", icon("arrow")]));
    } else {
      var tomorrow = C.questions.filter(function (q) { var c = state.cards[q.id]; return c && c.due <= S.addDays(d, 1); }).length;
      card.appendChild(h("p", { "class": "round-card__kicker" }, [icon("check"), "Done for today"]));
      card.appendChild(h("h2", { "class": "round-card__title" }, ["Today's round is done"]));
      card.appendChild(h("p", { "class": "round-card__meta" }, [
        "Come back tomorrow to keep your streak. " + (tomorrow ? plural(tomorrow, "question is", "questions are") + " due then." : "")
      ]));
      if (weak.length) {
        card.appendChild(h("p", { "class": "round-card__meta" }, [
          "Want more? Your weakest topic is " + weak[0].topic.name.toLowerCase() + " (" + Math.round(weak[0].accuracy * 100) + "% right so far)."
        ]));
      }
      card.appendChild(h("div", { "class": "round-card__btns" }, [
        weak.length ? weakButton(weak[0], true) : null,
        h("button", { type: "button", "class": "tl-btn tl-btn--secondary", onclick: function () { startRound(true); } }, ["Practice 6 more"])
      ]));
    }
    root.appendChild(card);

    var streak = S.currentStreak(state, d);
    var learned = S.topicStats(C, state).reduce(function (a, t) { return a + t.learned; }, 0);
    root.appendChild(h("ul", { "class": "mini-stats", "aria-label": "At a glance" }, [
      h("li", null, [h("span", { "class": "mini-stats__num" }, [String(streak)]), h("span", { "class": "mini-stats__label" }, ["day streak"])]),
      h("li", null, [h("span", { "class": "mini-stats__num" }, [String(learned)]), h("span", { "class": "mini-stats__label" }, ["of " + C.questions.length + " learned"])]),
      h("li", null, [h("span", { "class": "mini-stats__num" }, [String(state.answered)]), h("span", { "class": "mini-stats__label" }, ["answered"])])
    ]));

    if (!isStandalone() && !state.installTipDismissed && state.rounds > 0) {
      var tip = h("div", { "class": "install-nudge", role: "note" }, [
        icon("install"),
        h("p", null, !isPhoneLike()
          ? [h("strong", null, ["Install it on this device. "]), "Hot & Cold opens in its own window and works offline. For daily practice, a phone works best. ",
            h("a", { href: "#about" }, ["See how"])]
          : [h("strong", null, ["Keep it on your phone. "]), "Add Hot & Cold to your home screen so it works offline, even in the walk-in. ",
          h("a", { href: "#about" }, ["See how"])]),
        h("button", { type: "button", "class": "tl-btn tl-btn--text tl-btn--sm", onclick: function () {
          state.installTipDismissed = true; persist(); tip.remove();
        } }, ["Hide tip"])
      ]);
      root.appendChild(tip);
    }

    root.appendChild(h("p", { "class": "tl-caption home-source" }, [
      "Based on the FDA Food Code 2022. Your local health code can differ, and where it does, it wins. ",
      h("a", { href: "#about" }, ["About the rules"])
    ]));
  }

  function startRound(extra) {
    state.round = S.buildRound(C, state, day(), extra);
    state.round.started = true;
    persist();
    renderQuestion();
  }
  function startFocus(topicId) {
    state.round = S.buildFocusRound(C, state, day(), topicId);
    state.round.started = true;
    persist();
    if (current !== "practice") go("practice"); else renderQuestion();
  }

  /* ---------- Question screen ------------------------------------------- */
  var answerFn = null; // returns { ok, detail, whyNot } or null if nothing chosen
  var shownTerms = {};

  function roundName(r) {
    return r.focus ? "Review: " + TOPIC[r.focus].name.toLowerCase() : r.extra ? "Extra practice" : "Today's round";
  }

  function renderQuestion() {
    var r = state.round;
    var q = QUESTION[r.ids[r.idx]];
    if (!q) { r.idx += 1; persist(); return renderPractice(); }
    var root = practiceRoot();
    var n = r.idx + 1, total = r.ids.length;
    shownTerms = {};

    root.appendChild(h("h1", { "class": "tl-visually-hidden", id: "practice-title" }, [roundName(r)]));
    root.appendChild(h("div", { "class": "qbar" }, [
      h("p", { "class": "qbar__count" }, [(r.focus ? roundName(r) + " · " : "") + "Question " + n + " of " + total]),
      topicTag(q.topic)
    ]));
    var track = h("div", { "class": "qbar__track", "aria-hidden": "true" });
    var fill = h("div", { "class": "qbar__fill" });
    fill.style.width = ((n - 1) / total * 100) + "%";
    track.appendChild(fill);
    root.appendChild(track);
    window.requestAnimationFrame(function () { fill.style.width = (n / total * 100) + "%"; });

    var wrap = h("div", { "class": "qcard qcard--" + q.type + " is-entering" });
    root.appendChild(wrap);
    var promptId = "q-prompt";
    var builders = { choice: buildChoice, thermo: buildThermo, sort: buildSort, match: buildMatch };
    wrap.appendChild(builders[q.type](q, promptId));

    var msg = h("p", { "class": "tl-error-msg qmsg", id: "q-msg", role: "alert" });
    wrap.appendChild(msg);
    var check = h("button", { type: "button", "class": "tl-btn tl-btn--primary qcheck", id: "q-check", onclick: function () {
      var res = answerFn();
      if (!res) {
        msg.innerHTML = "";
        msg.appendChild(icon("info"));
        msg.appendChild(document.createTextNode(
          q.type === "sort" ? "Sort every card into Safe or Unsafe first." :
          q.type === "match" ? "Pick an answer for every item first." : "Choose an answer first."));
        return;
      }
      msg.textContent = "";
      check.remove();
      submit(q, res, wrap);
    } }, [q.type === "sort" ? "Check my sorting" : q.type === "match" ? "Check my matches" : "Check answer"]);
    wrap.appendChild(check);

    var head = $(promptId);
    if (head && current === "practice") focusEl(head);
  }

  function submit(q, res, wrap) {
    var r = state.round;
    var d = day();
    var card = S.grade(state, q.id, res.ok, d);
    r.results.push({ id: q.id, ok: res.ok, due: card.due });
    persist();
    var last = r.idx + 1 >= r.ids.length;
    var fb = buildFeedback(q, res, card, last);
    wrap.appendChild(fb);
    // Keep the answer and the feedback together in view. The thermometer
    // collapses to a compact strip on phones; on desktop the feedback sits
    // beside the full thermometer.
    focusEl(fb, true);
    var anchor = q.type === "thermo" ? (WIDE.matches ? $("q-prompt") : wrap.querySelector(".tstrip")) : fb;
    window.requestAnimationFrame(function () { scrollToEl(anchor, q.type === "thermo" ? "start" : "nearest"); });
  }

  function buildFeedback(q, res, card, last) {
    var ok = res.ok;
    var fb = h("section", { "class": "feedback " + (ok ? "feedback--correct" : "feedback--incorrect"), tabindex: "-1", "aria-labelledby": "fb-status" });
    fb.appendChild(h("h2", { "class": "feedback__status", id: "fb-status" }, [icon(ok ? "check" : "x"), ok ? "Correct" : "Not quite"]));
    if (res.detail) fb.appendChild(h("p", { "class": "feedback__answer" }, [res.detail]));
    if (res.whyNot) fb.appendChild(h("p", { "class": "feedback__whynot" }, [h("strong", null, ["Why not that one? "]), res.whyNot]));
    var rule = parseTerms(q.feedback.rule), why = parseTerms(q.feedback.why);
    fb.appendChild(h("dl", { "class": "feedback__list" }, [
      h("dt", null, ["The rule"]), h("dd", null, [rule.text]),
      h("dt", null, ["Why it matters"]), h("dd", null, [why.text]),
      h("dt", null, ["Food Code 2022"]), h("dd", null, ["Section " + q.feedback.section])
    ]));
    var terms = termBlock(rule.ids.concat(why.ids.filter(function (i) { return rule.ids.indexOf(i) < 0; })), shownTerms);
    if (terms) fb.appendChild(terms);
    var days = Math.round((Date.parse(card.due) - Date.parse(day())) / 864e5);
    fb.appendChild(h("p", { "class": "feedback__next" }, [
      ok ? "This one comes back in " + plural(days, "day", "days") + "." : "This one comes back tomorrow so you can try it again."
    ]));
    fb.appendChild(h("button", { type: "button", "class": "tl-btn tl-btn--primary feedback__go", onclick: next }, [
      last ? "See my results" : "Next question", icon("arrow")
    ]));
    return fb;
  }

  function next() {
    var r = state.round;
    r.idx += 1;
    if (r.idx >= r.ids.length) {
      S.finishRound(state, day());
      persist();
      renderStreakChip(!r.extra);
      return renderSummary();
    }
    persist();
    renderQuestion();
  }

  function renderSummary() {
    var r = state.round;
    var root = practiceRoot();
    var right = r.results.filter(function (x) { return x.ok; }).length;
    root.appendChild(h("h1", { "class": "tl-visually-hidden", id: "practice-title" }, ["Round results"]));
    var box = h("section", { "class": "summary is-entering", "aria-labelledby": "sum-title" });
    box.appendChild(h("p", { "class": "summary__kicker" }, [r.focus ? "Review done" : r.extra ? "Extra practice done" : "Round done"]));
    box.appendChild(h("h2", { "class": "summary__score", id: "sum-title", tabindex: "-1" }, [right + " of " + r.results.length + " right"]));
    var streak = S.currentStreak(state, day());
    if (!r.extra) {
      box.appendChild(h("p", { "class": "summary__streak" }, [icon("flame"),
        streak === 1 ? "You started a streak. Come back tomorrow to make it 2 days." : "Your streak is now " + streak + " days. Nice steady work."]));
    }
    var list = h("ul", { "class": "summary__list" });
    r.results.forEach(function (x) {
      var q = QUESTION[x.id];
      if (!q) return;
      var days = Math.round((Date.parse(x.due) - Date.parse(r.date)) / 864e5);
      list.appendChild(h("li", { "class": x.ok ? "is-correct" : "is-incorrect" }, [
        h("span", { "class": "summary__mark" }, [icon(x.ok ? "check" : "x"), x.ok ? "Correct" : "Not quite"]),
        h("span", { "class": "summary__q" }, [plain(q.prompt)]),
        h("span", { "class": "summary__when" }, [x.ok ? "Back in " + plural(days, "day", "days") : "Back tomorrow"])
      ]));
    });
    box.appendChild(list);
    box.appendChild(h("div", { "class": "tl-btn-group" }, [
      h("a", { "class": "tl-btn tl-btn--primary", href: "#progress" }, ["See my progress"]),
      h("button", { type: "button", "class": "tl-btn tl-btn--secondary", onclick: function () {
        if (state.round) state.round.started = false;
        persist(); renderHome(); focusEl($("practice-title"));
      } }, ["Back to today"])
    ]));
    root.appendChild(box);
    focusEl($("sum-title"));
    if (state.round) { state.round.started = false; persist(); }
  }

  function promptHeading(q, promptId, tag) {
    var p = parseTerms(q.prompt);
    var head = h(tag || "h2", { "class": "tl-quiz__question", id: promptId, tabindex: "-1" }, [p.text]);
    return { head: head, terms: termBlock(p.ids, shownTerms) };
  }

  /* ---------- Question type: multiple choice ---------------------------- */
  function buildChoice(q, promptId) {
    var outer = h("div", { "class": "choice-q" });
    var fs = h("fieldset", { "class": "tl-quiz" });
    var ph = promptHeading(q, promptId, "legend");
    fs.appendChild(ph.head);
    if (ph.terms) fs.appendChild(ph.terms);
    var letters = "ABCDEF";
    var name = "choice-" + q.id;
    var byIndex = [];
    optionOrder(q).forEach(function (i, pos) {
      var opt = q.options[i];
      fs.appendChild(byIndex[i] = h("label", { "class": "tl-quiz__option" }, [
        h("input", { type: "radio", name: name, value: String(i) }),
        h("span", { "class": "tl-quiz__letter", "aria-hidden": "true" }, [letters[pos]]),
        h("span", { "class": "tl-quiz__text" }, [plain(opt)]),
        h("span", { "class": "tl-quiz__status" }, [icon(i === q.answer ? "check" : "x"), i === q.answer ? "Correct" : "Not quite"])
      ]));
    });
    outer.appendChild(fs);
    answerFn = function () {
      var chosen = fs.querySelector("input:checked");
      if (!chosen) return null;
      var pick = +chosen.value, ok = pick === q.answer;
      var labels = byIndex;
      labels[q.answer].classList.add("is-correct");
      if (!ok) labels[pick].classList.add("is-incorrect");
      fs.querySelectorAll("input").forEach(function (inp) { inp.disabled = true; });
      fs.classList.add("is-answered");
      return {
        ok: ok,
        detail: ok ? null : "You chose \u201C" + plain(q.options[pick]) + "\u201D. The answer is \u201C" + plain(q.options[q.answer]) + "\u201D.",
        whyNot: ok || !q.whyNot ? null : q.whyNot[pick]
      };
    };
    return outer;
  }

  /* Options are shuffled per question and per day (stable on reload), so the
     right answer isn't always in the same spot. Values keep the original index. */
  function optionOrder(q) {
    var seed = 2166136261, key = q.id + "|" + day();
    for (var k = 0; k < key.length; k++) { seed ^= key.charCodeAt(k); seed = Math.imul(seed, 16777619) >>> 0; }
    var order = q.options.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      var j = seed % (i + 1), t = order[i]; order[i] = order[j]; order[j] = t;
    }
    return order;
  }

  /* ---------- Question type: thermometer -------------------------------- */
  var TH = { min: C.thermo.min, max: C.thermo.max, top: 40, bottom: 330, w: 150, hgt: 420, grip: 18 };
  function yFor(v) { return TH.bottom - (v - TH.min) * (TH.bottom - TH.top) / (TH.max - TH.min); }
  function vFor(y) { return TH.min + (TH.bottom - y) * (TH.max - TH.min) / (TH.bottom - TH.top); }
  function pct(v) { return (v - TH.min) / (TH.max - TH.min) * 100; }

  function buildThermo(q, promptId) {
    var temp = TOPIC[q.topic].temp;
    var value = 100;
    var locked = false;
    var wrap = h("div", { "class": "thermo-q" });
    var ph = promptHeading(q, promptId);
    wrap.appendChild(ph.head);
    if (ph.terms) wrap.appendChild(ph.terms);

    var row = h("div", { "class": "thermo thermo--" + temp });
    var slider = h("div", {
      "class": "thermo__slider", role: "slider", tabindex: "0",
      "aria-labelledby": promptId, "aria-describedby": "thermo-hint",
      "aria-valuemin": TH.min, "aria-valuemax": TH.max, "aria-orientation": "vertical"
    });
    var svg = s("svg", { "class": "thermo__svg", viewBox: "0 0 " + TH.w + " " + TH.hgt, "aria-hidden": "true", focusable: "false" });
    var scale = s("g", { "class": "thermo__scale" });
    var labels = [];
    for (var t = 30; t <= TH.max; t += 10) {
      var y = yFor(t), major = t % 20 === 0;
      scale.appendChild(s("line", { x1: major ? 30 : 36, x2: 46, y1: y, y2: y, "class": "thermo__tick" }));
      if (major) {
        var lab = s("text", { x: 26, y: y + 5, "text-anchor": "end", "class": "thermo__label" }, [String(t)]);
        lab.__v = t;
        labels.push(lab);
        scale.appendChild(lab);
      }
    }
    svg.appendChild(scale);
    svg.appendChild(s("path", { "class": "thermo__glass", d: "M52 " + (TH.top - 14) + " a13 13 0 0 1 26 0 V349 a30 30 0 1 1 -26 0 Z" }));
    var mercury = s("rect", { "class": "thermo__mercury", x: 58, width: 14, rx: 7 });
    svg.appendChild(mercury);
    svg.appendChild(s("circle", { "class": "thermo__bulb", cx: 65, cy: 375, r: 22 }));
    var reveal = s("g", { "class": "thermo__reveal" });
    svg.appendChild(reveal);
    var handle = s("g", { "class": "thermo__handle" }, [
      s("line", { x1: 78, x2: 100, y1: 0, y2: 0, "class": "thermo__handle-line" }),
      s("rect", { x: 100, y: -16, width: 44, height: 32, rx: 2, "class": "thermo__handle-grip" }),
      s("path", { d: "M114 -5 l8 -6 l8 6 M114 5 l8 6 l8 -6", "class": "thermo__handle-arrows" })
    ]);
    svg.appendChild(handle);
    slider.appendChild(svg);
    row.appendChild(slider);

    var readout = h("p", { "class": "thermo__readout", id: "thermo-readout", "aria-hidden": "true" });
    var side = h("div", { "class": "thermo__side" }, [
      readout,
      h("div", { "class": "thermo__steps" }, [
        h("button", { type: "button", "class": "tl-btn tl-btn--secondary thermo__step", "aria-label": "Lower by 1 degree", onclick: function () { nudge(-1); } }, [icon("minus")]),
        h("button", { type: "button", "class": "tl-btn tl-btn--secondary thermo__step", "aria-label": "Raise by 1 degree", onclick: function () { nudge(1); } }, [icon("plus")])
      ]),
      h("p", { "class": "tl-hint", id: "thermo-hint" }, ["Drag close, then tap minus or plus to land on the exact number. Arrow keys work too, and Page Up and Page Down move 10 degrees."])
    ]);
    row.appendChild(side);
    wrap.appendChild(row);

    // Compact result strip, shown in place of the tall thermometer on phones
    var strip = h("div", { "class": "tstrip thermo--" + temp, "aria-hidden": "true" });
    wrap.appendChild(strip);

    function set(v, fromButton) {
      if (locked) return;
      v = Math.max(TH.min, Math.min(TH.max, Math.round(v)));
      value = v;
      var yy = yFor(v);
      mercury.setAttribute("y", yy);
      mercury.setAttribute("height", Math.max(0, 375 - yy));
      handle.setAttribute("transform", "translate(0 " + yy + ")");
      readout.textContent = v + "°F";
      slider.setAttribute("aria-valuenow", v);
      slider.setAttribute("aria-valuetext", v + " degrees Fahrenheit");
      if (fromButton) announce(v + " degrees Fahrenheit");
    }
    function nudge(d) { set(value + d, true); }
    set(value);

    slider.addEventListener("keydown", function (e) {
      if (locked) return;
      var map = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
      if (e.key in map) { set(value + map[e.key]); e.preventDefault(); }
      else if (e.key === "Home") { set(TH.min); e.preventDefault(); }
      else if (e.key === "End") { set(TH.max); e.preventDefault(); }
    });

    // Pointer: grabbing the handle keeps its value until the pointer moves;
    // pressing elsewhere on the thermometer jumps there.
    function svgY(e) {
      var rect = svg.getBoundingClientRect();
      return (e.clientY - rect.top) * TH.hgt / rect.height;
    }
    var drag = null;
    slider.addEventListener("pointerdown", function (e) {
      if (locked) return;
      slider.setPointerCapture(e.pointerId);
      slider.classList.add("is-dragging");
      slider.focus({ preventScroll: true });
      var y0 = svgY(e), hy = yFor(value);
      var onHandle = Math.abs(y0 - hy) <= TH.grip;
      drag = { id: e.pointerId, startY: e.clientY, offset: onHandle ? hy - y0 : 0, moved: !onHandle };
      if (!onHandle) set(vFor(y0));
      e.preventDefault();
    });
    slider.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientY - drag.startY) < 4) return;
      drag.moved = true;
      set(vFor(svgY(e) + drag.offset));
    });
    function end(e) {
      if (slider.hasPointerCapture && slider.hasPointerCapture(e.pointerId)) slider.releasePointerCapture(e.pointerId);
      slider.classList.remove("is-dragging");
      drag = null;
    }
    slider.addEventListener("pointerup", end);
    slider.addEventListener("pointercancel", end);

    answerFn = function () {
      var ok = value === q.answer;
      locked = true;
      slider.setAttribute("aria-disabled", "true");
      side.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
      // Target marker. Scale labels near it step aside so nothing overlaps.
      var ty = yFor(q.answer);
      labels.forEach(function (l) { if (Math.abs(l.__v - q.answer) < 14) l.classList.add("is-cleared"); });
      reveal.appendChild(s("line", { x1: 30, x2: 100, y1: ty, y2: ty, "class": "thermo__target" }));
      reveal.appendChild(s("text", { x: 26, y: ty + 5, "text-anchor": "end", "class": "thermo__target-label" }, [q.answer + "°"]));
      row.classList.add(ok ? "is-correct" : "is-incorrect");
      buildStrip(strip, value, q.answer, ok);
      wrap.closest(".qcard").classList.add("is-thermo-answered");
      var detail = ok ? "You set " + value + "°F." : "You set " + value + "°F. The answer is " + q.answer + "°F.";
      if (!ok && value > q.answer && /lowest/i.test(q.prompt)) detail += " Hotter is safe too, but the question asks for the lowest safe number, the one to know.";
      return { ok: ok, detail: detail };
    };
    return wrap;
  }

  function buildStrip(strip, you, answer, ok) {
    var fill = h("div", { "class": "tstrip__fill" });
    fill.style.width = pct(you) + "%";
    var track = h("div", { "class": "tstrip__track" }, [fill]);
    function mark(cls, v) {
      var p = pct(v);
      var m = h("span", { "class": "tstrip__mark " + cls + (p < 12 ? " is-left" : p > 88 ? " is-right" : "") }, [v + "°"]);
      m.style.left = p + "%";
      return m;
    }
    strip.appendChild(h("p", { "class": "tstrip__title" }, ["On the thermometer"]));
    strip.appendChild(h("div", { "class": "tstrip__bar" }, [
      mark("tstrip__mark--answer", answer),
      track,
      ok ? null : mark("tstrip__mark--you", you)
    ]));
    strip.appendChild(h("p", { "class": "tstrip__legend" }, ok ? [
      h("span", { "class": "tstrip__key tstrip__key--answer" }, ["You set " + you + "°F, the right answer"])
    ] : [
      h("span", { "class": "tstrip__key tstrip__key--answer" }, ["Answer: " + answer + "°F (above the bar)"]),
      h("span", { "class": "tstrip__key tstrip__key--you" }, ["You: " + you + "°F (below the bar)"])
    ]));
  }

  /* ---------- Question type: sort it (tap or swipe) --------------------- */
  function buildSort(q, promptId) {
    var wrap = h("div", { "class": "sort-q" });
    var ph = promptHeading(q, promptId);
    wrap.appendChild(ph.head);
    if (ph.terms) wrap.appendChild(ph.terms);
    wrap.appendChild(h("p", { "class": "tl-hint sort-q__hint" }, [icon("swipe"), "Tap Safe or Unsafe for each card. On a phone you can also swipe right for safe, left for unsafe."]));
    var picks = q.items.map(function () { return null; });
    var list = h("ul", { "class": "sort-list" });
    var threshold = cssLength("--swipe-threshold");

    q.items.forEach(function (item, i) {
      var textId = "sort-item-" + i;
      var safeBtn = h("button", { type: "button", "class": "sort-btn sort-btn--safe", "aria-pressed": "false" }, [icon("check"), "Safe"]);
      var unsafeBtn = h("button", { type: "button", "class": "sort-btn sort-btn--unsafe", "aria-pressed": "false" }, [icon("x"), "Unsafe"]);
      var result = h("p", { "class": "sort-card__result", hidden: true });
      var cardEl = h("li", { "class": "sort-card" }, [
        h("p", { "class": "sort-card__text", id: textId }, [plain(item.text)]),
        h("div", { "class": "sort-card__btns", role: "group", "aria-labelledby": textId }, [safeBtn, unsafeBtn]),
        result
      ]);
      function choose(val) {
        if (wrap.classList.contains("is-answered")) return;
        picks[i] = val;
        safeBtn.setAttribute("aria-pressed", val === true ? "true" : "false");
        unsafeBtn.setAttribute("aria-pressed", val === false ? "true" : "false");
        cardEl.classList.remove("is-safe", "is-unsafe", "is-placed");
        void cardEl.offsetWidth;
        cardEl.classList.add(val ? "is-safe" : "is-unsafe", "is-placed");
      }
      safeBtn.addEventListener("click", function () { choose(true); });
      unsafeBtn.addEventListener("click", function () { choose(false); });

      var sx = 0, sy = 0, dx = 0, active = false, swiping = false, pid = null;
      cardEl.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button") || wrap.classList.contains("is-answered")) return;
        active = true; swiping = false; sx = e.clientX; sy = e.clientY; dx = 0; pid = e.pointerId;
      });
      cardEl.addEventListener("pointermove", function (e) {
        if (!active || e.pointerId !== pid) return;
        dx = e.clientX - sx;
        var dy = e.clientY - sy;
        if (!swiping && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { swiping = true; cardEl.setPointerCapture(pid); cardEl.classList.add("is-swiping"); }
        if (swiping) {
          cardEl.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 40) + "deg)";
          cardEl.classList.toggle("lean-safe", dx > threshold);
          cardEl.classList.toggle("lean-unsafe", dx < -threshold);
        }
      });
      function release() {
        if (!active) return;
        active = false;
        cardEl.classList.remove("is-swiping", "lean-safe", "lean-unsafe");
        cardEl.style.transform = "";
        if (swiping) {
          if (dx > threshold) choose(true);
          else if (dx < -threshold) choose(false);
        }
        swiping = false;
      }
      cardEl.addEventListener("pointerup", release);
      cardEl.addEventListener("pointercancel", release);
      cardEl._result = result;
      list.appendChild(cardEl);
    });
    wrap.appendChild(list);

    answerFn = function () {
      if (picks.some(function (p) { return p === null; })) return null;
      var right = 0;
      var cards = list.children;
      q.items.forEach(function (item, i) {
        var ok = picks[i] === item.safe;
        if (ok) right += 1;
        var el = cards[i];
        el.classList.add(ok ? "is-correct" : "is-incorrect");
        el._result.hidden = false;
        el._result.appendChild(h("span", { "class": "sort-card__mark" }, [icon(ok ? "check" : "x"), ok ? "Correct" : "Not quite"]));
        el._result.appendChild(document.createTextNode(" This one is " + (item.safe ? "safe. " : "unsafe. ") + plain(item.note)));
        el.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
      });
      wrap.classList.add("is-answered");
      var all = right === q.items.length;
      return { ok: all, detail: all ? "You sorted all " + q.items.length + " correctly." : "You sorted " + right + " of " + q.items.length + " correctly. The cards above show which ones and why." };
    };
    return wrap;
  }

  /* ---------- Question type: match -------------------------------------- */
  // Each item is a small radio group (fieldset + legend) of the shared
  // choices, shown as large chips.
  function buildMatch(q, promptId) {
    var wrap = h("div", { "class": "match-q", role: "group", "aria-labelledby": promptId });
    var ph = promptHeading(q, promptId);
    wrap.appendChild(ph.head);
    if (ph.terms) wrap.appendChild(ph.terms);
    var list = h("div", { "class": "match-list" });
    var sets = q.items.map(function (item, i) {
      var fs = h("fieldset", { "class": "match-item" });
      fs.appendChild(h("legend", { "class": "match-item__text" }, [plain(item.text)]));
      var opts = h("div", { "class": "match-item__opts" });
      q.choices.forEach(function (c, j) {
        opts.appendChild(h("label", { "class": "chip" }, [
          h("input", { type: "radio", name: "match-" + q.id + "-" + i, value: String(j), "class": "chip__input" }),
          icon("check", "icon chip__tick"),
          icon("x", "icon chip__cross"),
          h("span", null, [plain(c)])
        ]));
      });
      fs.appendChild(opts);
      var result = h("p", { "class": "match-item__result", hidden: true });
      fs.appendChild(result);
      list.appendChild(fs);
      return { fs: fs, result: result };
    });
    wrap.appendChild(list);

    answerFn = function () {
      var picks = sets.map(function (st) { var c = st.fs.querySelector("input:checked"); return c ? +c.value : null; });
      if (picks.some(function (p) { return p === null; })) return null;
      var right = 0;
      q.items.forEach(function (item, i) {
        var ok = picks[i] === item.answer;
        if (ok) right += 1;
        var st = sets[i];
        st.fs.classList.add(ok ? "is-correct" : "is-incorrect");
        st.fs.querySelectorAll("input").forEach(function (inp) { inp.disabled = true; });
        st.fs.querySelectorAll(".chip")[item.answer].classList.add("is-answer");
        st.result.hidden = false;
        st.result.appendChild(h("span", { "class": "sort-card__mark" }, [icon(ok ? "check" : "x"), ok ? "Correct" : "Not quite"]));
        st.result.appendChild(document.createTextNode(" " + (ok ? "" : "It's " + plain(q.choices[item.answer]) + ". ") + plain(item.note)));
      });
      wrap.classList.add("is-answered");
      var all = right === q.items.length;
      return { ok: all, detail: all ? "You matched all " + q.items.length + " correctly." : "You matched " + right + " of " + q.items.length + " correctly. Each item above shows the right answer." };
    };
    return wrap;
  }

  /* ======================================================================
     Progress
     ====================================================================== */
  function renderProgress() {
    var root = $("progress-root");
    root.innerHTML = "";
    var d = day();
    var stats = S.topicStats(C, state);
    var learned = stats.reduce(function (a, t) { return a + t.learned; }, 0);
    var streak = S.currentStreak(state, d);

    root.appendChild(h("ul", { "class": "tiles", "aria-label": "Totals" }, [
      tile(String(streak), "day streak", "flame"),
      tile(String(state.streak.best), "best streak", "progress"),
      tile(learned + "/" + C.questions.length, "questions learned", "check"),
      tile(String(state.answered), "answers given", "practice")
    ]));

    // Weakest topics, with a focused review for each
    root.appendChild(h("h2", { "class": "tl-h5 section-title" }, ["Needs more practice"]));
    var weak = S.weakTopics(C, state, 2);
    if (weak.length) {
      root.appendChild(h("p", { "class": "tl-small" }, ["Your weakest topics so far. A review round gives you 6 questions from one topic, starting with the ones you missed."]));
      root.appendChild(h("ul", { "class": "weak-list" }, weak.map(function (t) {
        return h("li", { "class": "weak-list__item" }, [
          h("div", null, [
            h("h3", { "class": "topics__name" }, [t.topic.name]),
            h("p", { "class": "topics__text" }, [Math.round(t.accuracy * 100) + "% of answers right · " + t.learned + " of " + t.total + " learned"])
          ]),
          weakButton(t, false)
        ]);
      })));
    } else {
      var unsure = S.topicStats(C, state).some(function (t) { return t.tries > 0 && t.right < t.tries; });
      root.appendChild(h("p", { "class": "tl-small" }, [state.answered ?
        (unsure ? "Answer a few more questions in each topic and your weak spots will show up here." :
          "No weak spots right now. A topic shows up here when you get fewer than 8 in 10 of its answers right.") :
        "Answer a few questions and your weakest topics will show up here."]));
    }

    root.appendChild(h("h2", { "class": "tl-h5 section-title" }, ["By topic"]));
    root.appendChild(h("p", { "class": "tl-small" }, ["A question counts as learned once you get it right twice in a row."]));
    var list = h("ul", { "class": "topics" });
    stats.forEach(function (st) {
      var p = Math.round(st.learned / st.total * 100);
      var acc = st.tries ? Math.round(st.right / st.tries * 100) : null;
      var meter = h("div", { "class": "topics__meter", "aria-hidden": "true" });
      var fill = h("div", { "class": "topics__fill topics__fill--" + st.topic.temp });
      fill.style.width = "0%";
      meter.appendChild(fill);
      window.requestAnimationFrame(function () { fill.style.width = p + "%"; });
      list.appendChild(h("li", { "class": "topics__item" }, [
        h("div", { "class": "topics__head" }, [
          h("h3", { "class": "topics__name" }, [st.topic.name]),
          topicTagTemp(st.topic)
        ]),
        meter,
        h("p", { "class": "topics__text" }, [
          st.seen === 0 ? "Not started yet · " + plural(st.total, "question", "questions")
            : st.learned + " of " + st.total + " learned · " + acc + "% of answers right"
        ])
      ]));
    });
    root.appendChild(list);

    var dueToday = S.dueCount(C, state, d);
    var dueTomorrow = C.questions.filter(function (q) { var c = state.cards[q.id]; return c && c.due === S.addDays(d, 1); }).length;
    root.appendChild(h("h2", { "class": "tl-h5 section-title" }, ["Coming up"]));
    root.appendChild(h("ul", { "class": "help-list" }, [
      h("li", null, [plural(dueToday, "review", "reviews") + " due today"]),
      h("li", null, [plural(dueTomorrow, "review", "reviews") + " due tomorrow"]),
      h("li", null, [plural(S.newCount(C, state), "question", "questions") + " you haven't seen yet"])
    ]));
  }
  function tile(num, label, ic) {
    return h("li", { "class": "tiles__item" }, [icon(ic), h("span", { "class": "tiles__num" }, [num]), h("span", { "class": "tiles__label" }, [label])]);
  }
  function topicTagTemp(t) {
    return h("span", { "class": "topic-tag topic-tag--" + t.temp }, [icon(topicIcon(t)), t.temp === "hot" ? "Hot" : "Cold"]);
  }

  /* ======================================================================
     Quick reference card
     ====================================================================== */
  function renderReference() {
    var grid = $("ref-grid");
    grid.innerHTML = "";
    // Jump list for phones (the card is long there); hidden in print and on wide screens.
    var old = $("ref-jump");
    if (old) old.remove();
    var jump = h("nav", { "class": "ref-jump no-print", id: "ref-jump", "aria-label": "Jump to a section" }, C.reference.map(function (sec, i) {
      return h("button", { type: "button", "class": "ref-jump__btn", onclick: function () {
        var head = $("ref-sec-" + i);
        head.setAttribute("tabindex", "-1");
        head.scrollIntoView({ block: "start", behavior: REDUCED.matches ? "auto" : "smooth" });
        head.focus({ preventScroll: true });
      } }, [sec.title === "Cook to at least" ? "Cook" : sec.title === "Reheat for hot holding" ? "Reheat" : sec.title === "Your thermometer" ? "Thermometer" : sec.title === "Date marking" ? "Dates" : sec.title]);
    }));
    grid.closest(".ref-card").parentNode.insertBefore(jump, grid.closest(".ref-card"));
    C.reference.forEach(function (sec, i) {
      var t = TOPIC[sec.topic];
      var id = "ref-sec-" + i;
      grid.appendChild(h("section", { "class": "ref-sec ref-sec--" + t.temp, "aria-labelledby": id }, [
        h("h3", { "class": "ref-sec__title", id: id }, [icon(sec.title === "Your thermometer" ? "thermo" : topicIcon(t)), sec.title]),
        h("dl", { "class": "ref-list" }, sec.rows.map(function (row) {
          return h("div", { "class": "ref-row" }, [
            h("dt", { "class": "ref-row__num" }, [row[0]]),
            h("dd", { "class": "ref-row__what" }, [row[1], h("span", { "class": "ref-row__sec" }, ["Food Code " + row[2]])])
          ]);
        }))
      ]));
    });
  }

  /* ======================================================================
     About: install tip, offline status, glossary, reset
     ====================================================================== */
  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  function isPhoneLike() {
    var ua = navigator.userAgent || "";
    return /iPhone|iPad|iPod|Android/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function platform() {
    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var android = /Android/.test(ua);
    if (isStandalone()) return "installed";
    if (ios) return /CriOS|FxiOS|EdgiOS/.test(ua) ? "ios-other" : "ios-safari";
    if (android) {
      if (deferredInstall) return "prompt";
      if (/SamsungBrowser/.test(ua)) return "android-samsung";
      if (/Firefox/.test(ua)) return "android-firefox";
      return "android-chrome";
    }
    if (deferredInstall) return "prompt";
    if (/Firefox/.test(ua)) return "desktop-firefox";
    if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return "mac-safari";
    return "desktop-chromium";
  }
  var TIPS = {
    "installed": { lead: "You're using the installed app. It works offline, so you can practice anywhere.", steps: [] },
    "ios-safari": { lead: "On iPhone or iPad, in Safari:", steps: [
      ["share", "Tap the Share button (the square with an arrow pointing up)."],
      ["install", "Scroll down and tap Add to Home Screen."],
      ["check", "Tap Add. Hot & Cold now opens from your home screen and works offline."]] },
    "ios-other": { lead: "On iPhone or iPad:", steps: [
      ["share", "Tap the Share button in your browser's menu or address bar."],
      ["install", "Tap Add to Home Screen. If you don't see it, open this page in Safari and try there."],
      ["check", "Tap Add. Hot & Cold now opens from your home screen and works offline."]] },
    "prompt": { lead: "Your browser can install Hot & Cold as an app. It will open from your home screen or app list and work offline.", steps: [], button: true },
    "android-chrome": { lead: "On Android, in Chrome:", steps: [
      ["info", "Tap the menu button (three dots) at the top right."],
      ["install", "Tap Add to Home screen, then Install."],
      ["check", "Hot & Cold now opens from your home screen and works offline."]] },
    "android-samsung": { lead: "On Android, in Samsung Internet:", steps: [
      ["info", "Tap the menu button (three lines) at the bottom right."],
      ["install", "Tap Add page to, then Home screen."],
      ["check", "Hot & Cold now opens from your home screen and works offline."]] },
    "android-firefox": { lead: "On Android, in Firefox:", steps: [
      ["info", "Tap the menu button (three dots)."],
      ["install", "Tap Add app to Home screen, or Install."],
      ["check", "Hot & Cold now opens from your home screen and works offline."]] },
    "desktop-chromium": { lead: "On a computer, in Chrome or Edge:", steps: [
      ["install", "Click the install icon at the right end of the address bar, or open the browser menu and choose Install Hot & Cold."],
      ["check", "It opens in its own window and works offline. For daily practice, a phone works best."]] },
    "mac-safari": { lead: "On a Mac, in Safari:", steps: [
      ["share", "Choose File, then Add to Dock."],
      ["check", "It opens from your Dock and works offline. For daily practice, a phone works best."]] },
    "desktop-firefox": { lead: "Firefox on a computer can't install web apps.", steps: [
      ["info", "Bookmark this page, or open it in Chrome or Edge to install it."],
      ["check", "For daily practice, open it on your phone and add it to your home screen."]] }
  };
  function renderAbout() {
    var root = $("install-root");
    root.innerHTML = "";
    var p = platform();
    var tip = TIPS[p];
    root.setAttribute("data-platform", p);
    root.appendChild(h("p", { "class": "tl-body" }, [tip.lead]));
    if (tip.steps.length) {
      root.appendChild(h("ol", { "class": "steps" }, tip.steps.map(function (st) {
        return h("li", null, [icon(st[0]), h("span", null, [st[1]])]);
      })));
    }
    if (tip.button) {
      root.appendChild(h("button", { type: "button", "class": "tl-btn tl-btn--primary", onclick: function () {
        if (!deferredInstall) return;
        deferredInstall.prompt();
        deferredInstall.userChoice.then(function () { deferredInstall = null; renderAbout(); });
      } }, [icon("install"), "Install Hot & Cold"]));
    }
    renderOffline();
  }
  function renderGlossary() {
    var dl = $("glossary-list");
    if (!dl) return;
    dl.innerHTML = "";
    C.glossary.slice().sort(function (a, b) { return a.term.localeCompare(b.term); }).forEach(function (g) {
      dl.appendChild(h("div", { "class": "gloss__row", id: "term-" + g.id }, [
        h("dt", null, [h("dfn", null, [cap(g.term)])]),
        h("dd", null, [g.def, h("span", { "class": "ref-row__sec" }, ["Food Code " + g.section])])
      ]));
    });
  }
  function renderOffline() {
    var el = $("offline-status");
    if (!el) return;
    el.innerHTML = "";
    var txt;
    if (!navigator.onLine) txt = "You're offline right now. Everything in the app still works.";
    else if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) txt = "Offline use starts once the app is opened from its web address.";
    else if (navigator.serviceWorker.controller) txt = "Ready to work offline. Every question and the Quick reference are saved on this device.";
    else txt = "Getting the app ready to work offline…";
    el.appendChild(icon("offline"));
    el.appendChild(document.createTextNode(txt));
  }

  /* ---------- "Update ready" message ------------------------------------ */
  var reloadOnUpdate = false;
  function showUpdate(reg) {
    if ($("update-toast")) return;
    var toast = h("div", { "class": "toast", id: "update-toast", role: "status" }, [
      icon("refresh"),
      h("p", { "class": "toast__text" }, [h("strong", null, ["Update ready. "]), "A new version of Hot & Cold is ready. Your progress is kept."]),
      h("div", { "class": "toast__btns" }, [
        h("button", { type: "button", "class": "tl-btn tl-btn--primary tl-btn--sm", id: "update-now", onclick: function () {
          reloadOnUpdate = true;
          if (reg.waiting) reg.waiting.postMessage({ type: "skip-waiting" });
          else window.location.reload();
        } }, ["Update now"]),
        h("button", { type: "button", "class": "tl-btn tl-btn--text tl-btn--sm", onclick: function () { toast.remove(); } }, ["Later"])
      ])
    ]);
    document.body.appendChild(toast);
  }
  function watchUpdates(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg);
    reg.addEventListener("updatefound", function () {
      var nw = reg.installing;
      if (!nw) return;
      nw.addEventListener("statechange", function () {
        if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdate(reg);
      });
    });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") reg.update().catch(function () {}); });
    window.HC_APP.checkForUpdate = function () { return reg.update(); };
  }

  /* ======================================================================
     Start-up
     ====================================================================== */
  function hideSplash() {
    var sp = $("splash");
    if (!sp) return;
    window.setTimeout(function () {
      sp.classList.add("is-leaving");
      window.setTimeout(function () { sp.remove(); }, cssDuration("--duration-slow"));
    }, cssDuration("--duration-splash"));
  }

  // Hook for automated checks (scripts/check-app.cjs). Not used by the app.
  window.HC_APP = { getState: function () { return state; }, optionOrder: optionOrder };

  function init() {
    renderReference();
    renderGlossary();
    renderStreakChip(false);
    route(false);
    window.addEventListener("hashchange", function () { route(true); });
    $("print-btn").addEventListener("click", function () { window.print(); });
    $("reset-btn").addEventListener("click", function () {
      if (!window.confirm("Reset your streak and all progress on this device? This can't be undone.")) return;
      state = S.reset();
      state.terms = {};
      renderStreakChip(false);
      $("reset-msg").textContent = "Your progress has been reset.";
    });
    window.addEventListener("online", renderOffline);
    window.addEventListener("offline", renderOffline);
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstall = e;
      if (current === "about") renderAbout();
    });
    window.addEventListener("appinstalled", function () { deferredInstall = null; if (current === "about") renderAbout(); });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && current === "practice" && state.round && state.round.date !== day()) renderPractice();
    });
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        watchUpdates(reg);
        // Version 2's service worker served index.html for every page. If an
        // update is waiting, apply it before leaving for another page.
        document.addEventListener("click", function (e) {
          var a = e.target.closest && e.target.closest('a[href$=".html"]');
          if (!a || !reg.waiting || !navigator.serviceWorker.controller) return;
          e.preventDefault();
          navigator.serviceWorker.addEventListener("controllerchange", function () { window.location.href = a.href; });
          reg.waiting.postMessage({ type: "skip-waiting" });
        });
        navigator.serviceWorker.ready.then(renderOffline);
      }).catch(function () { /* offline support unavailable */ });
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (reloadOnUpdate) window.location.reload();
        else renderOffline();
      });
    }
    hideSplash();
  }

  init();
})();
