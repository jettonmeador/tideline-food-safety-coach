# Content check list: FDA Food Code 2022

**Status: not yet checked against fda.gov.** This build environment blocks
www.fda.gov (both a direct request and a fetch helper were refused), so I
couldn't check the numbers against the source text. Every number below is
from my knowledge of the FDA Food Code 2022. Please tick each one against the
official text before learners use the app:

- Food Code 2022 page: https://www.fda.gov/food/fda-food-code/food-code-2022
- Chapter 3 (Food) has almost everything here. Chapter 4 has the thermometer rules.

Where to change a number: `js/content.js`. Questions are in `questions`, and
the printable card is in `reference`. Look the number up by the question id
below. `npm run check:app` fails if a section used in the app is missing from
this file.

> **Local codes win.** The Food Code is a model code. States and local health
> departments adopt it, sometimes an older edition, often with changes. The
> app says this on the practice screen, in Help, and on the printed card.

## Numbers to look at first

| # | Item | Why |
|---|---|---|
| A | **155°F for 17 seconds** for ground meat, 3-401.11(A)(2) | Older Food Code editions (2013 and earlier) said **15 seconds**. I believe 2017 and later say 17. Many local codes still say 15. |
| B | **3-501.13(B)(4)**: the 4-hour limit for thawed raw animal food above 41°F | Check the paragraph number. The rule might sit at a different number in (B). |
| C | **4-302.12(B)**: thin-probe thermometer for thin foods | Check the paragraph letter. |
| D | **3-501.19**: time as a public health control, 4 hours | The app cites the whole section. The 4-hour rule is a paragraph inside it, (B) as far as I know. |
| E | **3-501.17(A)**: date marking, 7 days, day of preparation counts as day 1 | Check that "day 1" is how the 2022 text words it. |

## Every number in the app

✔ = what the app says. "Used in" lists question ids (in `js/content.js`) and
"Card" means the printable Quick reference.

### Cooking: 3-401.11, 3-401.12, 3-401.13

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 165°F, under 1 second (instant) | Poultry, stuffed fish/meat/pasta/poultry, stuffing containing fish, meat, or poultry | 3-401.11(A)(3) | cook-poultry, cook-stuffed, cook-sort, Card |
| ☐ | 155°F for 17 seconds | Ground (comminuted) meat and fish, injected meat, mechanically tenderized meat, raw eggs not for immediate service | 3-401.11(A)(2) | cook-ground, cook-sort, Card |
| ☐ | 145°F for 15 seconds | Raw eggs for immediate service, fish, intact cuts of meat (beef, pork, lamb) | 3-401.11(A)(1) | cook-eggs, cook-fish, Card |
| ☐ | 165°F, covered, stirred or rotated, stand covered 2 minutes | Raw animal food cooked in a microwave | 3-401.12 | cook-microwave, Card |
| ☐ | 135°F | Fruits and vegetables cooked for hot holding | 3-401.13 | Card |

The app does not teach the whole-roast table in 3-401.11(B) (for example,
145°F for 4 minutes) or the 130°F roast hot-holding exception in
3-501.16(A)(1). Both are left for a later milestone.

### Thermometers: 4-203.11, 4-302.12

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | Accurate to ±2°F | Food thermometer with a Fahrenheit scale (±1°C for Celsius) | 4-203.11(B) | cook-thermometer, Card |
| ☐ | Small-diameter probe | Thin foods like patties and fillets | 4-302.12(B) | cook-sort, Card |

### Hot and cold holding: 3-501.16, 3-501.17, 3-501.19

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 135°F or above | Hot holding of TCS food | 3-501.16(A)(1) | hot-min, hot-reading, hot-ok, hot-sort, Card |
| ☐ | 41°F or below | Cold holding of TCS food | 3-501.16(A)(2) | cold-max, cold-rail, cold-sort, Card |
| ☐ | Range 41°F to 135°F | Teaching frame for "where germs grow fastest" (from the two limits above) | 3-501.16(A) | cold-zone, hot-reading |
| ☐ | 7 days at 41°F or below, day of prep = day 1 | Ready-to-eat TCS food held refrigerated more than 24 hours | 3-501.17(A) | cold-date, cold-sort, Card |
| ☐ | 4 hours, then serve or discard | Time as a public health control (written procedures), no temperature control | 3-501.19 | hot-time, Card |

The app doesn't teach the 6-hour cold option in 3-501.19 (food starting at
41°F or below, never above 70°F).

### Cooling: 3-501.14, 3-501.15

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 135°F to 70°F within 2 hours | Cooked TCS food, first stage | 3-501.14(A)(1) | cool-stage1, Card |
| ☐ | 135°F to 41°F within 6 hours total | Cooked TCS food, whole cooling time | 3-501.14(A)(2) | cool-total, cool-left, Card |
| ☐ | 41°F within 4 hours | TCS food made from ambient-temperature ingredients (for example, canned tuna) | 3-501.14(B) | cool-ambient, Card |
| ☐ | Methods: shallow pans, separating into smaller portions, ice-water bath with stirring, ice wands (rapid-cooling equipment), adding ice as an ingredient; loosely covered or uncovered and arranged for heat transfer | Cooling methods | 3-501.15 | cool-sort, Card |

`cool-left` is worked out from the table: 70°F at 1 hour 30 minutes leaves
4 hours 30 minutes of the 6-hour total.

### Reheating: 3-403.11

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | 165°F for 15 seconds | TCS food cooked, cooled, and reheated for hot holding | 3-403.11(A) | reheat-temp, reheat-sort, hot-sort, Card |
| ☐ | 165°F, rotated or stirred, covered, stand 2 minutes | Microwave reheating for hot holding | 3-403.11(B) | reheat-microwave, Card |
| ☐ | 135°F | Ready-to-eat food from a commercially processed, hermetically sealed container | 3-403.11(C) | reheat-canned, Card |
| ☐ | 2 hours or less between 41°F and 165°F | Reheating for hot holding must be rapid | 3-403.11(E) | reheat-time, reheat-sort, hot-sort, Card |

### Thawing: 3-501.13

| Checked | Number | Applies to | Section | Used in |
|---|---|---|---|---|
| ☐ | Under refrigeration that keeps food at 41°F or below | Thawing in the cooler | 3-501.13(A) | thaw-best, thaw-sort, Card |
| ☐ | Fully submerged under running water at 70°F or below, enough flow to float off loose particles | Thawing under running water | 3-501.13(B)(1) | thaw-water, thaw-sort, Card |
| ☐ | Thawed parts of raw animal food not above 41°F for more than 4 hours, including prep time | Running-water thawing | 3-501.13(B)(4) | thaw-hours, Card |
| ☐ | As part of the cooking process | Cooking from frozen | 3-501.13(C) | thaw-sort, Card |
| ☐ | Microwave, then cooked right away with no break | Microwave thawing | 3-501.13(D) | thaw-microwave, thaw-sort, Card |

## Wording that isn't a Food Code number

These sentences explain why a rule matters. They are general food-safety
teaching, not Food Code text, so a subject expert should read them too:

- The germs named for each food: Salmonella and Campylobacter (poultry),
  Salmonella (eggs), Listeria (cold foods), Bacillus cereus (rice), and
  spore-formers during cooling.
- "Germs grow fastest between about 125°F and 70°F" (cool-stage1), the usual
  reason given for the 2-hour first stage.
- Cut tomatoes, cut melons, and cut leafy greens need temperature control
  (the Food Code's definition of TCS food covers them).
