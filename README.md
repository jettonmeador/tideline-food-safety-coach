# Hot & Cold: Food Safety Coach

A pocket practice app for new restaurant hires in their first two weeks:
6 quick questions a day on safe food temperatures and times, based on the
FDA Food Code 2022. Works offline once installed. A Tideline Learning Studio
sample, version 3.

**Live:** https://jettonmeador.github.io/tideline-food-safety-coach/
· **For managers:** [Kitchen manager guide](https://jettonmeador.github.io/tideline-food-safety-coach/manager-guide.html)

![Three phone screens: dragging the thermometer, the feedback after a wrong answer, and a Sort it question](screenshots/readme.png)

- **Four question types:** a thermometer to drag, multiple choice with a
  reason for every wrong answer, Sort it (tap or swipe), and Match.
- **Spaced practice:** a miss comes back tomorrow; a right answer comes back
  in 2, 4, 8, 16, then 32 days. Streaks, progress by topic, and a review of
  your weakest topic.
- **Quick reference card** that prints on one page, a glossary, and a
  one-page **manager guide** with a rollout plan and a 5-minute pre-shift.
- **Installable and offline,** with an "Update ready" message for new versions.
- **Accessible:** WCAG 2.2 AA, keyboard and screen reader, reduced motion,
  360px to desktop.

> **Your local health code wins.** The Food Code is a model code. Where your
> state or local code differs, follow it. The numbers were not checked against
> fda.gov from this build; [CONTENT.md](CONTENT.md) marks each one to verify.

## Run and check

```bash
node scripts/serve.cjs 8080
```

```bash
npm install && npm i --no-save playwright && npx playwright install chromium
```

```bash
npm test
```

`npm test` runs the brand check and the app check, including a real upgrade
from version 2. See [TEST-PLAN.md](TEST-PLAN.md) for what is covered and what
still needs a real phone.

## Files

| Path | What it is |
|---|---|
| `index.html`, `app.css`, `js/` | The app. Questions, the Quick reference and the glossary are in `js/content.js` |
| `manager-guide.html`, `manager-guide.css` | The printable kitchen manager guide |
| `sw.js`, `manifest.webmanifest` | Offline support and install. Bump `VERSION` in `sw.js` (and the footer and `package.json`) for each release |
| `tokens.css`, `components.css`, `CLAUDE.md` | From the Tideline brand kit, plus the cold and hot colors |
| `CONTENT.md` | Every number with its Food Code section, and what to verify |
| `TEST-PLAN.md` | What was tested, how, and what needs a real phone |
| `scripts/` | Checks, a local server, and image makers: `npm run icons`, `npm run screenshots`, `npm run share`, `npm run qr` |
| `share.png`, `icons/`, `screenshots/` | Link preview, app icons and launch screens, install and README screenshots |

The pages are marked `noindex` because this is a sample.
