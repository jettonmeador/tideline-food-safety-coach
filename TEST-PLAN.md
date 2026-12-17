# Test plan: Hot & Cold, version 3

What was tested, how, and what still needs a real phone. Run everything with:

```bash
npm install
```

```bash
npm test
```

`npm test` runs the Tideline brand check (`scripts/check-a11y.cjs`, 51 checks)
and the app check (`scripts/check-app.cjs`, 186 checks). Both passed with no
failures for version 3. They need Playwright with Chromium (see README).

## 1. Automated checks

| Area | What is checked | How |
|---|---|---|
| Brand | Every token contrast pair (including Cool Blue and Warm Ember); no raw hex, `px` sizes, shadows, gradients, or emoji in project CSS; tokens, then components, then project CSS; fonts self-hosted | `check-a11y.cjs` contrast math; `check-app.cjs` brand lint |
| Accessibility | axe-core WCAG 2.2 A/AA on Practice, Progress, Quick ref, About, and the manager guide at 1280px and 390px; on every question type before and after Check at 360, 390, and 1280px; on the update message | Playwright + axe |
| Layout | No sideways scrolling at 360, 390, and 1280px; controls at least 44px tall; match chips at least 44px | Measured in the browser |
| Content | 4 question types; 7 topics; every question has a rule, a why, and a Food Code section; every wrong choice has a "why not"; match items are valid; every marked term is in the glossary; every section used is listed in CONTENT.md; the retired "125°F to 70°F" wording is gone | `check-app.cjs`, reading `js/content.js` |
| Answer order | Choice answers spread across A–D (11/3/9/4 today); order stable within a day; the right answer is rarely the longest | Browser, `HC_APP.optionOrder` |
| Spaced practice | Missed: back tomorrow. Right: 2, 4, 8 days. Streak counts days in a row and breaks after a missed day. Weakest-topic list and 6-question review rounds that start with misses | `practice.js` in a Node sandbox |
| Thermometer | Labelled slider with spoken value; Tab reaches it; arrows, Page Up/Down, Home, End; a click on the handle doesn't move the value; after Check, the thermometer and feedback (desktop) or the strip and feedback (phone) are in view; the answer label doesn't overlap a tick label | Keyboard and mouse in the browser |
| Other question types | Sort by tap and by swipe in both directions; match by click and arrow keys; clear messages when something is left unanswered; Correct or Not quite in words on every item | Browser |
| Reduced motion | Splash skipped, entrance and motion tokens drop to 0 | `reducedMotion: "reduce"` |
| Install | Manifest fields, icon sizes, screenshots, maskable icon; Chrome's own installability check and manifest parser; 30 iPhone and iPad launch screens exist | CDP `Page.getInstallabilityErrors` |
| Offline | With the network off: the app opens, a round starts, every tab and the manager guide open, fonts and images load, About says it works offline, and the app still opens after visiting the guide | `context.setOffline(true)` |
| **Upgrade from the live version 2** | The exact version 2 commit (`dbda558`) is served and installed. Then version 3 goes live. Version 2's own code shows "Update ready", version 3 waits instead of switching mid-round, Update now reloads, and version 3 runs from its own cache with version 2's cache removed | The test server serves the v2 folder, then the v3 folder |
| Update message (v3 onward) | A newer service worker shows the message; Update now reloads into it | A modified `sw.js` is served |
| Sharing and footer | noindex on both pages; Open Graph title, description, and image; `share.png` is 1200x630; studio footer with the Tideline mark on both pages; the version in the footer, `sw.js`, and `package.json` agree | Static checks |

## 2. Checked by eye

- Screenshots of every question type (thermometer, choice, Sort it, Match)
  at 360px and 1280px, before and after Check, right and wrong.
- Every tab at 360px and 1280px, the manager guide at 360px and 1280px.
- Print to PDF: the Quick reference card fits one Letter page; the manager
  guide fits one page on Letter and on A4.
- The share image, and the QR code in the manager guide (decoded back to the
  live address).
- Two fresh reviewers who hadn't seen the work: a new line cook and a food
  safety inspector. What changed because of them is in CONTENT.md and the
  milestone 3 report.

## 3. Still needs a real phone

The checks run in desktop Chromium, emulating phone sizes. These can only be
confirmed on real devices:

| Device | What to try |
|---|---|
| iPhone, Safari | Add to Home Screen; the launch screen matches the phone; the app opens full screen; it works in airplane mode; the update message appears after the next release |
| iPhone, Chrome | The install tip points to Safari (iOS only installs from Safari) |
| Android, Chrome | The Install prompt appears; the installed app opens from the home screen and works in airplane mode |
| Android, Samsung Internet | The install steps match its menus |
| Any phone | Dragging the thermometer with a thumb, swiping Sort it cards without the page scrolling, and the bottom tab bar clearing the home indicator (safe area) |
| Any phone | VoiceOver (iOS) and TalkBack (Android): the thermometer reads its value and moves with swipe up and down; feedback is announced |
| Any phone | Text size set to the largest: nothing cut off |
| A real kitchen | Readable at arm's length, with wet or gloved hands, in bright light |
| Link previews | The share image shows when the link is pasted into Messages, Slack, or Teams (the image uses the live address, so check after it's live) |

Also not tested here: the live GitHub Pages site itself (this environment
can't reach it), and Safari's own handling of the update flow (Playwright's
WebKit isn't installed here).

## 4. Content accuracy

The numbers come from the FDA Food Code 2022 but were not checked against
fda.gov, which this environment can't reach. **CONTENT.md marks every number
that needs checking (⚠ NOT CHECKED).** Check those, and the local health
code, before learners use the app.
