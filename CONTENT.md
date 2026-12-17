# Content check list: FDA Food Code 2022

**Status: not yet checked against fda.gov.** This build environment blocks
www.fda.gov (both a direct request and a fetch helper were refused, in
milestone 1 and again in milestone 2), so I couldn't check the numbers against
the source text. Every number below is from my knowledge of the FDA Food Code
2022. Please tick each one against the official text before learners use the
app:

- Food Code 2022 page: https://www.fda.gov/food/fda-food-code/food-code-2022
- Chapter 3 (Food) has almost everything here. Chapter 4 has the thermometer
  rules. Chapter 1 (1-201.10(B)) has the definitions the glossary uses.

Where to change a number: `js/content.js`. Questions are in `questions`, the
printable card is in `reference`, and the About glossary is in `glossary`.
Look the number up by the question id below. `npm run check:app` fails if a
section used in the app is missing from this file.

> **Local codes win.** The Food Code is a model code. States and local health
> departments adopt it, sometimes an older edition, often with changes. The
> app says this on the practice screen, in About, and on the printed card.

## ⚠ NOT CHECKED: look at these first

Every number in this file is unchecked, but these are the ones I'm least sure
of. Each one is also marked **⚠ NOT CHECKED** in the tables below.

| # | Item | What to check |
|---|---|---|
| A | **155°F for 17 seconds** for ground meat, 3-401.11(A)(2) | Older Food Code editions (2013 and earlier) said **15 seconds**. I believe 2017 and later say 17. Many local codes still say 15. |
| B | **3-501.13(B)(4)**: thawed raw animal food not above 41°F for more than 4 hours | The paragraph number. The rule may sit at a different number inside (B). |
| C | **4-302.12(B)**: thin-probe thermometer for thin foods | The paragraph letter. |
| D | **3-501.19(B)**: time as a public health control, 4 hours | The paragraph letter for the 4-hour rule. |
| E | **3-501.19(C)**: 6 hours for cold food that starts at 41°F or below and never goes above 70°F | The paragraph letter, and the exact conditions (starts at 41°F or below; discard if above 70°F; 6-hour limit). |
| F | **Whole-roast table, 3-401.11(B)**: 130°F 112 min, 131°F 89 min, 133°F 56 min, 135°F 36 min, 136°F 28 min, 138°F 18 min, 140°F 12 min, 142°F 8 min, 144°F 5 min, 145°F 4 min | Every pair, and which subparagraph holds the table and which holds the oven chart. Milestone 2 cited (B)(1); the inspector review thinks the table is (B)(2). Since milestone 3 the app cites just 3-401.11(B). |
| G | **130°F roast hot holding**, 3-501.16(A)(1) | That the exception for roasts cooked under 3-401.11(B) is in (A)(1). |
| H | **3-501.17(B)** (opened commercial food, 7 days, not past the maker's date) and **3-501.17(C)** (combined foods keep the earliest date) | The paragraph letters. Milestone 2 cited (D) for combined foods; the inspector review and I both read it as (C), and (D) as the list of marking systems. |
| I | **3-501.18(A)**: discard after 7 days | The paragraph letter. |
| J | **Cooling that misses its deadline** (cool-missed): "reheat to 165°F and start cooling again, or throw it out" | I'm not sure the 2022 Food Code body says this in so many words; it's common in state codes and in Annex guidance. The app says "follow your kitchen's fix, usually …" and "check your local code". Confirm or rewrite. |
| K | **3-501.17(A)**: date marking, 7 days, day made counts as day 1 | That "day 1" is how the 2022 text words it. |
| M | **3-403.11(D)**: reheat within 2 hours; **3-501.13(C)(1), (C)(2)**: cook from frozen, microwave then cook right away | Corrected in milestone 3 from (E) and (D) after the inspector review. Please confirm. |
| N | **4-502.11(B)**: thermometers calibrated to stay accurate (new question cook-calibrate) | The paragraph letter. The ice-water check at 32°F is standard practice, not a Food Code number. |
| L | **1-201.10(B)** for glossary definitions (TCS food, ready-to-eat food, ground/comminuted, hermetically sealed) | That these terms are defined there. |

## Every number in the app

"Used in" lists question ids (in `js/content.js`). "Card" means the printable
Quick reference. "Glossary" means the About glossary.

### Cooking: 3-401.11, 3-401.12, 3-401.13

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 165°F, under 1 second (instant) | Poultry, stuffed fish/meat/pasta/poultry, stuffing containing fish, meat, or poultry | 3-401.11(A)(3) | cook-poultry, cook-stuffed, cook-match, cook-sort, Card |
| ☐ ⚠ NOT CHECKED | 155°F for 17 seconds | Ground (comminuted) meat and fish, injected meat, mechanically tenderized meat, raw eggs not for immediate service | 3-401.11(A)(2) | cook-ground, cook-match, cook-sort, Card |
| ☐ | 145°F for 15 seconds | Raw eggs for immediate service, fish, intact cuts of meat (beef, pork, lamb) | 3-401.11(A)(1) | cook-eggs, cook-fish, cook-match, Card |
| ☐ ⚠ NOT CHECKED (cited as 3-401.11(B)) | Whole-roast table: 130°F 112 min, 131°F 89 min, 133°F 56 min, 135°F 36 min, 136°F 28 min, 138°F 18 min, 140°F 12 min, 142°F 8 min, 144°F 5 min, 145°F 4 min | Whole roasts of beef, corned beef, lamb, pork, and cured pork (ham) | 3-401.11(B) | cook-roast (130), cook-roast-time (145°F → 4 min), Card, Glossary (whole roast, roast table) |
| ☐ | 165°F, covered, stirred or rotated, stand covered 2 minutes | Raw animal food cooked in a microwave | 3-401.12 | cook-microwave, Card, Glossary |
| ☐ | 135°F | Fruits and vegetables cooked for hot holding | 3-401.13 | Card |

The roast table's oven settings are not taught. Since milestone 3 the app says
the table only counts in an oven set up the way the roast rules say, and to ask
the manager first.

### Thermometers: 4-203.11, 4-302.12

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | Accurate to ±2°F | Food thermometer with a Fahrenheit scale (±1°C for Celsius) | 4-203.11(B) | cook-thermometer, Card |
| ☐ ⚠ NOT CHECKED | Small-diameter probe | Thin foods like patties and fillets | 4-302.12(B) | cook-sort, Card, Glossary (4-302.12) |
| ☐ ⚠ NOT CHECKED | Calibrate as needed to stay accurate; ice-water check reads 32°F (practice, not Code text) | Thermometer upkeep | 4-502.11(B) | cook-calibrate |

### Hot and cold holding: 3-501.16, 3-501.19

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 135°F or above | Hot holding of TCS food | 3-501.16(A)(1) | hot-min, hot-reading, hot-ok, hot-sort, Card, Glossary |
| ☐ ⚠ NOT CHECKED | 130°F or above | Hot holding of roasts cooked by the roast table in 3-401.11(B) | 3-501.16(A)(1) | hot-roast, hot-sort, Card |
| ☐ | 41°F or below | Cold holding of TCS food | 3-501.16(A)(2) | cold-max, cold-rail, cold-sort, Card, Glossary |
| ☐ | Range 41°F to 135°F | Kitchen name "danger zone", taught as the range between the two holding limits. The app says the Food Code doesn't use the name. | 3-501.16(A) | cold-zone, Glossary |
| ☐ ⚠ NOT CHECKED | 4 hours, then serve or discard; starts at 135°F+ or 41°F−; written procedures; marked with the time; unmarked food discarded; can't go back into holding | Time as a public health control, no temperature control | 3-501.19(B) | hot-time, Card, Glossary (3-501.19) |
| ☐ ⚠ NOT CHECKED | 6 hours; food starts at 41°F or below; discard if it goes above 70°F | Time as a public health control for cold food | 3-501.19(C) | cold-time6, cold-time70 (70), Card, Glossary |

### Date marking: 3-501.17, 3-501.18

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ ⚠ NOT CHECKED | 7 days at 41°F or below, day made = day 1 | Ready-to-eat TCS food made on site and held refrigerated more than 24 hours | 3-501.17(A) | cold-date, date-sort, Card, Glossary (3-501.17) |
| ☐ ⚠ NOT CHECKED | 7 days from opening, never past the maker's use-by date | Opened commercially made ready-to-eat TCS food | 3-501.17(B) | date-opened, date-sort, Card |
| ☐ ⚠ NOT CHECKED | Mixed food keeps the date of the earliest-made ingredient | Combining date-marked foods | 3-501.17(C) | date-combine, date-sort, Card |
| ☐ ⚠ NOT CHECKED | Discard when the 7 days are up, even if it looks fine | Discarding date-marked food | 3-501.18(A) | date-discard, date-sort, Card |

### Cooling: 3-501.14, 3-501.15

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 135°F to 70°F within 2 hours | Cooked TCS food, first stage | 3-501.14(A)(1) | cool-stage1 (70), cool-match, Card |
| ☐ ⚠ NOT CHECKED | Missed the 2-hour mark: tell the manager; usually reheat to 165°F and start cooling again, or discard | Cooling that misses its deadline (see item J above) | 3-501.14(A)(1) | cool-missed, Card |
| ☐ | 135°F to 41°F within 6 hours total | Cooked TCS food, whole cooling time | 3-501.14(A)(2) | cool-total, cool-left, cool-match, Card |
| ☐ | 41°F within 4 hours | TCS food made from ambient-temperature ingredients (for example, canned tuna) | 3-501.14(B) | cool-ambient, cool-match, Card |
| ☐ | Methods: shallow pans, separating into smaller portions, ice-water bath with stirring, ice wands (rapid-cooling equipment), adding ice as an ingredient; loosely covered or uncovered and arranged for heat transfer | Cooling methods | 3-501.15 | cool-sort, Card, Glossary |

`cool-left` is worked out from the table: 70°F at 1 hour 30 minutes leaves
4 hours 30 minutes of the 6-hour total.

### Reheating: 3-403.11

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 165°F for 15 seconds | TCS food cooked, cooled, and reheated for hot holding | 3-403.11(A) | reheat-temp, reheat-match, reheat-sort, hot-sort, Card |
| ☐ | 165°F, rotated or stirred, covered, stand 2 minutes | Microwave reheating for hot holding | 3-403.11(B) | reheat-microwave, reheat-match, Card |
| ☐ | 135°F | Ready-to-eat food from a commercially processed, hermetically sealed container | 3-403.11(C) | reheat-canned, reheat-match, Card |
| ☐ ⚠ NOT CHECKED | 2 hours or less between 41°F and 165°F | Reheating for hot holding must be rapid | 3-403.11(D) | reheat-time, reheat-sort, hot-sort, Card |

### Thawing: 3-501.13

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | Under refrigeration that keeps food at 41°F or below | Thawing in the cooler | 3-501.13(A) | thaw-best, thaw-match, thaw-sort, Card |
| ☐ | Fully submerged under running water at 70°F or below, enough flow to float off loose particles | Thawing under running water | 3-501.13(B)(1) | thaw-water (70), thaw-match, thaw-sort, Card |
| ☐ ⚠ NOT CHECKED | Thawed parts of raw animal food not above 41°F for more than 4 hours, including prep time | Running-water thawing | 3-501.13(B)(4) | thaw-hours, Card |
| ☐ ⚠ NOT CHECKED | As part of the cooking process | Cooking from frozen | 3-501.13(C)(1) | thaw-match, thaw-sort, Card |
| ☐ ⚠ NOT CHECKED | Microwave, then cooked right away with no break | Microwave thawing | 3-501.13(C)(2) | thaw-microwave, thaw-match, thaw-sort, Card |

### Glossary definitions: 1-201.10

| Checked | Term | Section | Note |
|---|---|---|---|
| ☐ ⚠ NOT CHECKED | TCS food (Time/Temperature Control for Safety food) | 1-201.10(B) | Shown the first time it appears in a question, on the Quick ref card, and in About. |
| ☐ ⚠ NOT CHECKED | Ready-to-eat food | 1-201.10(B) | |
| ☐ ⚠ NOT CHECKED | Ground meat ("comminuted") | 1-201.10(B) | |
| ☐ ⚠ NOT CHECKED | Hermetically sealed container | 1-201.10(B) | |

The other glossary terms (whole roast, hot holding, danger zone, time as a
public health control, date marking, standing time, ice wand, probe
thermometer) point to the sections already listed above.

## Wording that isn't a Food Code number

These sentences explain why a rule matters, or why a wrong answer is a common
mistake. They are general food-safety teaching, not Food Code text, so a
subject expert should read them too:

- **Cooling, first stage (reworded in milestone 2).** cool-stage1 used to say
  "germs grow fastest between 125°F and 70°F". That range isn't in the Food
  Code, so it now says: "The Food Code gives the first drop, from 135°F to
  70°F, the shortest limit: 2 hours. Getting through those warm temperatures
  fast gives germs the least time to grow."
- **"Danger zone".** The app says 41°F to 135°F is a common kitchen name and
  that the Food Code doesn't use it; it sets the two holding limits instead.
- **Why-not explanations.** Every wrong choice now says why it's wrong, based
  on mistakes kitchens really make (for example: 45°F was the cold-holding
  limit in older codes; "keep cooling, you still have 4 hours" after missing
  the 2-hour mark; using the 135°F holding number as a cooking number). Read
  these as teaching notes, not code text.
- The germs named for each food: Salmonella and Campylobacter (poultry),
  Salmonella (eggs), Listeria (cold foods), Bacillus cereus (rice), and
  spore-formers during cooling.
- Cut tomatoes, cut melons, and cut leafy greens need temperature control
  (the Food Code's definition of TCS food covers them).

## Fresh-eyes review (milestone 3)

Two reviewers who hadn't seen the work read every question: one as a new line
cook, one as a state food safety inspector (from memory of the Food Code;
fda.gov was still unreachable). Changes made because of the inspector review:

- Section letters corrected: reheat 2 hours to 3-403.11(D); microwave thawing
  to 3-501.13(C)(2); combined foods to 3-501.17(C); the roast table cited as
  3-401.11(B) until the subparagraph is confirmed (items F, H, M above).
- cold-max "why": Listeria grows slowly even at 41°F, so the app no longer
  says it only grows above 41°F.
- cook-roast-time: removed "only 165°F is instant".
- Roast questions say the table needs the roast-rule oven settings.
- hot-time (4-hour rule) now gives the starting temperatures, marking,
  discarding unmarked food, and "no going back into holding".
- cold-sort ice note ends with "check it with a thermometer"; cool-left says
  what to do if food isn't at 41°F by hour 6; date-sort uses "Monday to
  Sunday" instead of "7 days out"; the Quick ref cooling row says the
  reheat-or-discard fix is from local codes.
- The "hermetically sealed" glossary entry no longer says sealed means cooked.
- New question cook-calibrate (ice-water check, probing the thickest part).
- Thermometer feedback says hotter is also safe when the question asks for
  the lowest safe number.

Not changed, and why:

- What to do when hot-held food is found below 135°F (reheat if under
  2 hours, else discard) is house or state policy, not Food Code text. The
  app keeps saying "tell your manager" rather than teach one local rule.
- A cooling-log practice question: worth adding with a real log form, which
  is a bigger feature than this milestone.
- ±2°F applies to °F thermometers (±1°C for Celsius); kept as °F only for
  this audience.
