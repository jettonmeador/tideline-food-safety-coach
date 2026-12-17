# Hot & Cold: Food Safety Coach

A pocket practice app for new restaurant hires in their first two weeks.
A Tideline Learning Studio sample (milestone 2 of 3).

- **Daily round of 6 questions** with simple spaced practice: a missed
  question comes back the next day, and a right answer comes back in 2, 4, 8,
  16, then 32 days.
- **Four question types:** a thermometer you drag (or move with the arrow
  keys) to the right temperature, **Sort it** (tap or swipe practices into
  Safe and Unsafe), **Match** (pick the right number for each food), and
  multiple choice.
- **Instant feedback** after every answer: the rule, why it matters, and the
  FDA Food Code 2022 section. A wrong choice also says why that answer is a
  common kitchen mistake. On phones a compact strip shows your answer against
  the right one; on desktop the thermometer stays beside the feedback.
- **New words explained** the first time they appear (TCS food and others),
  and a glossary in About.
- **Seven topics:** cooking (with the whole-roast table), hot holding, cold
  holding (with the 4- and 6-hour time rules), cooling (with what to do when
  it misses its deadline), reheating, thawing, and date marking.
- **Weakest-topic review:** after the daily round, practice 6 questions from
  the topic you miss most.
- **Streak and progress by topic**, saved in this browser on this device only.
- **Printable Quick reference card** (Quick ref tab, then Print the card).
  Fits one Letter or A4 page.
- **Installable PWA** with a manifest, icons, 30 iPhone and iPad launch
  screens, an in-app splash, a service worker that caches the whole app for
  offline use, install steps that match the learner's device and browser, and
  an "Update ready" message when a new version is out.

Every temperature and time comes from the **FDA Food Code 2022**. Local
health codes can differ, and the local code wins. **`CONTENT.md` lists every
number with its Food Code section. Check it against fda.gov before learners
use the app.**

## Run it

Service workers need http, so serve the folder:

```bash
node scripts/serve.cjs 8080
```

Then open http://127.0.0.1:8080/. Opening `index.html` as a file also works,
but without offline support.

## Check it

```bash
npm install
```

```bash
npm i --no-save playwright && npx playwright install chromium
```

```bash
npm test
```

`npm test` runs both checks:

- `npm run check` is the Tideline brand check (`scripts/check-a11y.cjs` from the
  brand kit). It checks token contrast pairs, including the new Cool Blue and
  Warm Ember pairs, and runs axe on every tab at 1280px and 390px.
- `npm run check:app` (`scripts/check-app.cjs`) runs:
  - a brand lint (tokens only, no shadows, gradients, or emoji)
  - content checks
  - tests of the spaced-practice engine and streak
  - a full round at 360, 390, and 1280px with axe on every question type and
    feedback state
  - thermometer keyboard control, a handle click that doesn't move the value,
    thermometer and feedback in view after Check, no label overlap
  - match chips, first-use term notes, why-not feedback, weakest-topic review
  - swipe sorting and reduced motion
  - Chrome's installability check
  - every screen with the network turned off
  - the "Update ready" message reloading into a new service worker

## Files

| Path | What it is |
|---|---|
| `index.html` | The app shell: four tabs (Practice, Progress, Quick ref, About) |
| `app.css` | Project CSS, built only from tokens |
| `js/content.js` | Questions, feedback, and the reference card (all the Food Code numbers) |
| `js/practice.js` | Spaced practice schedule, daily round, streak, local storage |
| `js/app.js` | Screens, the four question types, glossary notes, install tips, offline status, update message |
| `sw.js`, `manifest.webmanifest` | Offline cache and install manifest |
| `icons/`, `screenshots/` | App icons, iPhone and iPad launch screens, install screenshots (`npm run icons` renders and then shrinks them with `scripts/shrink-splash.py`, which needs Pillow; `npm run screenshots`) |
| `fonts/` | Self-hosted Fraunces and Inter (SIL Open Font License) so the brand type works offline |
| `CLAUDE.md`, `tokens.css`, `components.css`, `scripts/check-a11y.cjs` | From the Tideline brand kit. `tokens.css` adds the temperature pair, app-shell sizes, and motion tokens |
| `CONTENT.md` | Every number, its Food Code section, and where it's used |
