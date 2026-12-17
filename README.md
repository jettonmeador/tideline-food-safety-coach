# Hot & Cold: Food Safety Coach

A pocket practice app for new restaurant hires in their first two weeks.
A Tideline Learning Studio sample (milestone 1 of 3).

- **Daily round of 6 questions** with simple spaced practice: a missed
  question comes back the next day, and a right answer comes back in 2, 4, 8,
  16, then 32 days.
- **Three question types:** a thermometer you drag (or move with the arrow
  keys) to the right temperature, **Sort it** (tap or swipe practices into
  Safe and Unsafe), and multiple choice.
- **Instant feedback** after every answer: the rule, why it matters, and the
  FDA Food Code 2022 section.
- **Streak and progress by topic**, saved in this browser on this phone only.
- **Printable Quick reference card** (Quick ref tab, then Print the card).
  Fits one Letter or A4 page.
- **Installable PWA** with a manifest, icons, iPhone launch screens, an
  in-app splash, a service worker that caches the whole app for offline use,
  and install steps that match the learner's phone and browser.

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
  - thermometer keyboard control, swipe sorting, and reduced motion
  - Chrome's installability check
  - every screen with the network turned off

## Files

| Path | What it is |
|---|---|
| `index.html` | The app shell: four tabs (Practice, Progress, Quick ref, Help) |
| `app.css` | Project CSS, built only from tokens |
| `js/content.js` | Questions, feedback, and the reference card (all the Food Code numbers) |
| `js/practice.js` | Spaced practice schedule, daily round, streak, local storage |
| `js/app.js` | Screens, the three question types, install tips, offline status |
| `sw.js`, `manifest.webmanifest` | Offline cache and install manifest |
| `icons/`, `screenshots/` | App icons, iPhone launch screens, install screenshots (`npm run icons`, `npm run screenshots`) |
| `fonts/` | Self-hosted Fraunces and Inter (SIL Open Font License) so the brand type works offline |
| `CLAUDE.md`, `tokens.css`, `components.css`, `scripts/check-a11y.cjs` | From the Tideline brand kit. `tokens.css` adds the temperature pair, app-shell sizes, and motion tokens |
| `CONTENT.md` | Every number, its Food Code section, and where it's used |
