/* Hot & Cold · spaced practice engine
   A simple Leitner schedule, saved in localStorage on this device only.
   - New question: box 0, due now.
   - Missed: back to box 0, due tomorrow.
   - Right: up one box, due in 2, 4, 8, 16, then 32 days.
   A daily round is 6 questions: due reviews first (oldest first), then new
   questions mixed across topics, then the next ones coming up. */
(function () {
  "use strict";

  var KEY = "hotcold.v1";
  var ROUND_SIZE = 6;
  var MAX_BOX = 5;
  var LEARNED_BOX = 2; // right at least twice in a row

  /* ---------- Dates (local calendar days, "YYYY-MM-DD") ---------------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayString(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return dayString(new Date()); }
  function addDays(day, n) {
    var p = day.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12);
    return dayString(d);
  }
  function intervalFor(box) { return box <= 0 ? 1 : Math.pow(2, box); }

  /* ---------- Storage ---------------------------------------------------- */
  function blank() {
    return { v: 1, cards: {}, streak: { count: 0, best: 0, last: null }, round: null, answered: 0, rounds: 0, terms: {} };
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw);
      if (!s || s.v !== 1) return blank();
      var b = blank();
      for (var k in b) if (!(k in s)) s[k] = b[k];
      return s;
    } catch (e) { return blank(); }
  }
  function save(s) {
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); return true; }
    catch (e) { return false; }
  }
  function reset() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ }
    return blank();
  }

  /* ---------- Small seeded shuffle so a day's round is stable ----------- */
  function seeded(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5; var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* New questions, interleaved across topics and question types so the
     first rounds mix cooking, holding, cooling, reheating, and thawing, and
     mix thermometer, multiple choice, and sort-it questions. */
  var TYPES = ["thermo", "choice", "sort", "match"];
  function newQueue(content, state) {
    var byTopic = content.topics.map(function (t) {
      return content.questions.filter(function (q) { return q.topic === t.id && !state.cards[q.id]; });
    });
    var out = [], k = 0, left = byTopic.reduce(function (a, l) { return a + l.length; }, 0);
    while (left > 0) {
      byTopic.forEach(function (list) {
        if (!list.length) return;
        var want = TYPES[k % TYPES.length];
        var i = list.findIndex(function (q) { return q.type === want; });
        if (i < 0) i = 0;
        out.push(list.splice(i, 1)[0].id);
        k += 1; left -= 1;
      });
    }
    return out;
  }

  function buildRound(content, state, day, extra) {
    var known = {};
    content.questions.forEach(function (q) { known[q.id] = true; });
    var seen = Object.keys(state.cards).filter(function (id) { return known[id]; });
    var byDue = function (a, b) {
      var ca = state.cards[a], cb = state.cards[b];
      return ca.due < cb.due ? -1 : ca.due > cb.due ? 1 : ca.box - cb.box;
    };
    var due = seen.filter(function (id) { return state.cards[id].due <= day; }).sort(byDue);
    var later = seen.filter(function (id) { return state.cards[id].due > day; }).sort(byDue);
    var pick = due.concat(newQueue(content, state), later).slice(0, ROUND_SIZE);
    var ids = shuffle(pick, seeded(day + (extra ? ":extra" + state.rounds : "")));
    return { date: day, ids: ids, idx: 0, results: [], extra: !!extra, done: false };
  }

  /* A focused review of one topic: missed and least-known questions first.
     Doesn't count toward the streak. */
  function buildFocusRound(content, state, day, topicId) {
    var ids = content.questions.filter(function (q) { return q.topic === topicId; }).map(function (q) { return q.id; });
    var score = function (id) {
      var c = state.cards[id];
      if (!c) return 1.5;                      // unseen sits between missed and learning
      return c.box + (c.seen ? c.right / c.seen : 0);
    };
    ids.sort(function (a, b) { return score(a) - score(b); });
    var pick = shuffle(ids.slice(0, ROUND_SIZE), seeded(day + ":focus:" + topicId + state.rounds));
    return { date: day, ids: pick, idx: 0, results: [], extra: true, focus: topicId, done: false };
  }

  /* Topics the learner finds hardest: lowest share of right answers, then
     least learned. Only topics with at least MIN_TRIES answers and under
     80% right count. */
  var MIN_TRIES = 2;
  function weakTopics(content, state, limit) {
    return topicStats(content, state)
      .filter(function (t) { return t.tries >= MIN_TRIES && t.learned < t.total; })
      .map(function (t) { t.accuracy = t.right / t.tries; return t; })
      .filter(function (t) { return t.accuracy < 0.8; })
      .sort(function (a, b) { return a.accuracy - b.accuracy || a.learned / a.total - b.learned / b.total; })
      .slice(0, limit || 2);
  }

  /* Record one answer and reschedule that question. */
  function grade(state, id, correct, day) {
    var c = state.cards[id] || { box: 0, due: day, seen: 0, right: 0 };
    c.seen += 1;
    if (correct) {
      c.right += 1;
      c.box = Math.min(c.box + 1, MAX_BOX);
      c.due = addDays(day, intervalFor(c.box));
    } else {
      c.box = 0;
      c.due = addDays(day, 1);
    }
    c.last = day;
    state.cards[id] = c;
    state.answered += 1;
    return c;
  }

  /* Call when a daily (not extra) round is finished. */
  function finishRound(state, day) {
    var r = state.round;
    if (!r || r.done) return state;
    r.done = true;
    state.rounds += 1;
    if (!r.extra) {
      var s = state.streak;
      if (s.last === day) { /* already counted today */ }
      else if (s.last === addDays(day, -1)) s.count += 1;
      else s.count = 1;
      s.last = day;
      s.best = Math.max(s.best, s.count);
    }
    return state;
  }

  /* The streak shown today: it stays alive until the end of the day after
     the last finished round. */
  function currentStreak(state, day) {
    var s = state.streak;
    if (!s.last) return 0;
    if (s.last === day || s.last === addDays(day, -1)) return s.count;
    return 0;
  }

  function topicStats(content, state) {
    return content.topics.map(function (t) {
      var qs = content.questions.filter(function (q) { return q.topic === t.id; });
      var seen = 0, learned = 0, tries = 0, right = 0;
      qs.forEach(function (q) {
        var c = state.cards[q.id];
        if (!c) return;
        seen += 1; tries += c.seen; right += c.right;
        if (c.box >= LEARNED_BOX) learned += 1;
      });
      return { topic: t, total: qs.length, seen: seen, learned: learned, tries: tries, right: right };
    });
  }

  function dueCount(content, state, day) {
    return content.questions.filter(function (q) { var c = state.cards[q.id]; return c && c.due <= day; }).length;
  }
  function newCount(content, state) {
    return content.questions.filter(function (q) { return !state.cards[q.id]; }).length;
  }

  window.HC_SRS = {
    KEY: KEY, ROUND_SIZE: ROUND_SIZE, LEARNED_BOX: LEARNED_BOX,
    today: today, addDays: addDays, intervalFor: intervalFor,
    load: load, save: save, reset: reset,
    buildRound: buildRound, buildFocusRound: buildFocusRound, weakTopics: weakTopics, grade: grade, finishRound: finishRound,
    currentStreak: currentStreak, topicStats: topicStats, dueCount: dueCount, newCount: newCount
  };
})();
