/* Hot & Cold: Food Safety Coach · content
   Every temperature and time comes from the FDA Food Code 2022.
   CONTENT.md lists each number with its section so a reviewer can check it.
   Local health codes can differ, and the local code wins. */
(function () {
  "use strict";

  var topics = [
    { id: "cook",   name: "Cooking",      temp: "hot",  blurb: "Final cook temperatures" },
    { id: "hot",    name: "Hot holding",  temp: "hot",  blurb: "Keeping hot food hot" },
    { id: "cold",   name: "Cold holding", temp: "cold", blurb: "Keeping cold food cold" },
    { id: "cool",   name: "Cooling",      temp: "cold", blurb: "Bringing hot food down fast" },
    { id: "reheat", name: "Reheating",    temp: "hot",  blurb: "Bringing leftovers back up" },
    { id: "thaw",   name: "Thawing",      temp: "cold", blurb: "Safe ways to defrost" }
  ];

  var questions = [
    /* ---------- Cooking ------------------------------------------------- */
    {
      id: "cook-poultry", topic: "cook", type: "thermo",
      prompt: "Drag the thermometer to the lowest safe final cook temperature for chicken.",
      answer: 165,
      feedback: {
        rule: "Cook poultry to 165°F or above. At 165°F the time is instant (less than 1 second).",
        why: "Raw chicken often carries Salmonella and Campylobacter. At 165°F they die almost at once.",
        section: "3-401.11(A)(3)"
      }
    },
    {
      id: "cook-ground", topic: "cook", type: "thermo",
      prompt: "Drag the thermometer to the lowest safe final cook temperature for a ground beef burger.",
      answer: 155,
      feedback: {
        rule: "Cook ground meat to 155°F and hold it there for 17 seconds.",
        why: "Grinding spreads germs from the outside of the meat all through it, so the middle needs more heat than a steak does.",
        section: "3-401.11(A)(2)"
      }
    },
    {
      id: "cook-eggs", topic: "cook", type: "thermo",
      prompt: "A guest orders two eggs cooked to order, served right away. Drag to the lowest safe final cook temperature.",
      answer: 145,
      feedback: {
        rule: "Raw eggs cracked for one order and served right away: 145°F for 15 seconds.",
        why: "Eggs can carry Salmonella inside the shell. 145°F for 15 seconds kills it in an egg cooked to order.",
        section: "3-401.11(A)(1)"
      }
    },
    {
      id: "cook-fish", topic: "cook", type: "choice",
      prompt: "A guest orders a salmon fillet. What is the lowest safe final cook temperature?",
      options: ["135°F", "145°F for 15 seconds", "155°F for 17 seconds", "165°F, instant"],
      answer: 1,
      feedback: {
        rule: "Fish fillets and whole cuts of beef, pork, and lamb: 145°F for 15 seconds.",
        why: "Germs on these foods sit mostly on the surface, so 145°F for 15 seconds is enough to kill them.",
        section: "3-401.11(A)(1)"
      }
    },
    {
      id: "cook-stuffed", topic: "cook", type: "choice",
      prompt: "Which of these must reach 165°F?",
      options: ["A plain pork chop", "A pork chop stuffed with bread stuffing", "A salmon fillet", "A beef steak"],
      answer: 1,
      feedback: {
        rule: "Stuffed meat, fish, poultry, and pasta, and stuffing that contains them, must reach 165°F.",
        why: "Stuffing packs germs from raw meat juices into the middle of the food, where heat reaches last.",
        section: "3-401.11(A)(3)"
      }
    },
    {
      id: "cook-microwave", topic: "cook", type: "choice",
      prompt: "You cook a raw chicken breast in the microwave. What does the Food Code ask you to do?",
      options: [
        "Heat it to 145°F and serve it",
        "Heat it to 165°F, cover it, stir or turn it, and let it stand covered for 2 minutes",
        "Heat it on high for 5 minutes, whatever the reading",
        "Heat it to 155°F and hold it for 17 seconds"
      ],
      answer: 1,
      feedback: {
        rule: "Raw animal food cooked in a microwave: reach 165°F, cover it, stir or turn it during cooking, and let it stand covered for 2 minutes.",
        why: "Microwaves heat unevenly and leave cold spots. Standing time lets the heat even out.",
        section: "3-401.12"
      }
    },
    {
      id: "cook-thermometer", topic: "cook", type: "choice",
      prompt: "How accurate must a food thermometer that reads in °F be?",
      options: ["Within 2°F", "Within 5°F", "Within 10°F", "Any digital thermometer is accurate enough"],
      answer: 0,
      feedback: {
        rule: "A food thermometer that reads in Fahrenheit must be accurate to within 2°F.",
        why: "Cooking and holding rules leave little room. A thermometer that is 5°F off can make unsafe food look safe.",
        section: "4-203.11(B)"
      }
    },
    {
      id: "cook-sort", topic: "cook", type: "sort",
      prompt: "Sort it: safe or unsafe cooking practice?",
      items: [
        { text: "Use a thin-tip probe to check a burger patty", safe: true, note: "Thin foods like patties and fillets need a small-diameter probe." },
        { text: "Call a burger done when the middle turns brown", safe: false, note: "Color is not a temperature. Check for 155°F." },
        { text: "Cook chicken wings to 165°F", safe: true, note: "All poultry: 165°F." },
        { text: "Cook ground beef to 145°F, the same as a steak", safe: false, note: "Ground meat needs 155°F for 17 seconds." }
      ],
      feedback: {
        rule: "Check cooked food with a probe thermometer, using a thin probe for thin foods, and cook each food to its own temperature.",
        why: "You can't see or smell the germs that cause foodborne illness. Only a thermometer tells you the food is safe.",
        section: "3-401.11 and 4-302.12(B)"
      }
    },

    /* ---------- Hot holding --------------------------------------------- */
    {
      id: "hot-min", topic: "hot", type: "thermo",
      prompt: "Drag the thermometer to the lowest temperature for holding hot food on the line.",
      answer: 135,
      feedback: {
        rule: "Hold hot food at 135°F or above.",
        why: "Below 135°F, germs that survived cooking, and the toxins some of them make, can start to build up.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-reading", topic: "hot", type: "choice",
      prompt: "You check four pans on the steam table. Which reading is too cold for hot holding?",
      options: ["165°F", "150°F", "138°F", "128°F"],
      answer: 3,
      feedback: {
        rule: "Hot-held food must stay at 135°F or above. 128°F is too cold.",
        why: "Food between 41°F and 135°F sits in the range where germs grow fastest.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-ok", topic: "hot", type: "choice",
      prompt: "The chili in the hot well reads 140°F. Is it being held safely?",
      options: ["Yes, it is at 135°F or above", "No, hot food must be at 165°F", "No, hot food must be at 155°F", "Only if it was made today"],
      answer: 0,
      feedback: {
        rule: "Hot holding needs 135°F or above, so 140°F is safe. 165°F is the target for reheating, not holding.",
        why: "Mixing up holding and reheating temperatures is common. Holding keeps food out of the danger range. Reheating kills germs that grew while it cooled.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-time", topic: "hot", type: "choice",
      prompt: "Your kitchen has written approval to use time, not temperature, for a tray of fried rice. When must it be served or thrown out?",
      options: ["Within 2 hours", "Within 4 hours", "Within 8 hours", "By the end of the shift"],
      answer: 1,
      feedback: {
        rule: "Food held with time as the control (no temperature control) must be served or thrown out within 4 hours. Mark the time it must go.",
        why: "Without heat or cold, germs start to grow. Four hours is the limit before they can reach unsafe levels.",
        section: "3-501.19"
      }
    },
    {
      id: "hot-sort", topic: "hot", type: "sort",
      prompt: "Sort it: safe or unsafe hot holding practice?",
      items: [
        { text: "Hold mac and cheese at 140°F", safe: true, note: "135°F or above is safe." },
        { text: "Heat cold leftover soup back up in the steam table", safe: false, note: "Steam tables heat too slowly. Reheat on the stove to 165°F within 2 hours, then hold." },
        { text: "Hold cooked green beans at 130°F", safe: false, note: "Too cold. Hot holding is 135°F or above." },
        { text: "Check the soup with a probe, not by touching the pan", safe: true, note: "A hot pan can hide cool food. Only a probe tells you." }
      ],
      feedback: {
        rule: "Hold hot food at 135°F or above, and reheat on equipment that gets food to 165°F within 2 hours.",
        why: "Hot holding equipment is built to keep food hot, not to heat it quickly. Slow heating leaves food in the danger range.",
        section: "3-501.16(A)(1) and 3-403.11(A), (E)"
      }
    },

    /* ---------- Cold holding -------------------------------------------- */
    {
      id: "cold-max", topic: "cold", type: "thermo",
      prompt: "Drag the thermometer to the warmest temperature allowed for holding cold food.",
      answer: 41,
      feedback: {
        rule: "Hold cold food at 41°F or below.",
        why: "Cold slows germ growth. Above 41°F, germs like Listeria can grow, even in the cooler.",
        section: "3-501.16(A)(2)"
      }
    },
    {
      id: "cold-rail", topic: "cold", type: "choice",
      prompt: "Sliced tomatoes in the salad rail read 45°F. Are they being held safely?",
      options: ["Yes, anything under 50°F is fine", "No, cold food must be 41°F or colder", "Yes, tomatoes don't need to be kept cold", "Yes, cold food only needs to feel cold"],
      answer: 1,
      feedback: {
        rule: "Cold-held food, including cut tomatoes, must be 41°F or below.",
        why: "Cut tomatoes, cut melons, and cut leafy greens support germ growth once they are cut, so they need temperature control.",
        section: "3-501.16(A)(2)"
      }
    },
    {
      id: "cold-date", topic: "cold", type: "choice",
      prompt: "You make chicken salad on Monday and keep it at 41°F or colder. Monday counts as day 1. What is the last day you can serve it?",
      options: ["Wednesday", "Friday", "Sunday", "Next Monday"],
      answer: 2,
      feedback: {
        rule: "Ready-to-eat food kept cold for more than 24 hours can be kept for up to 7 days at 41°F or below. The day you make it is day 1.",
        why: "Listeria grows slowly even in the cooler. The 7-day limit stops it before it reaches unsafe levels.",
        section: "3-501.17(A)"
      }
    },
    {
      id: "cold-zone", topic: "cold", type: "choice",
      prompt: "Between which two temperatures do germs grow fastest in food?",
      options: ["0°F and 32°F", "41°F and 135°F", "135°F and 165°F", "165°F and 212°F"],
      answer: 1,
      feedback: {
        rule: "Keep food out of the range between 41°F and 135°F: cold at 41°F or below, hot at 135°F or above.",
        why: "This range is where bacteria multiply fastest. Every minute food spends there counts.",
        section: "3-501.16(A)"
      }
    },
    {
      id: "cold-sort", topic: "cold", type: "sort",
      prompt: "Sort it: safe or unsafe cold holding practice?",
      items: [
        { text: "Label chicken salad with the day it was made and the day to throw it out", safe: true, note: "Date marking keeps the 7-day limit visible." },
        { text: "Leave cut melon on the prep counter between orders", safe: false, note: "Cut melon needs to stay at 41°F or below." },
        { text: "Hold cut lettuce at 50°F because it's just a vegetable", safe: false, note: "Cut leafy greens need 41°F or below." },
        { text: "Keep deli meat in the cooler at 38°F", safe: true, note: "41°F or below is safe." }
      ],
      feedback: {
        rule: "Keep cold food at 41°F or below and date-mark ready-to-eat food you keep more than 24 hours.",
        why: "Some of the most common outbreak foods are cold foods: cut produce, deli meat, and salads.",
        section: "3-501.16(A)(2) and 3-501.17"
      }
    },

    /* ---------- Cooling ------------------------------------------------- */
    {
      id: "cool-stage1", topic: "cool", type: "thermo",
      prompt: "Cooling, step 1: a pot of soup starts at 135°F. Drag to the temperature it must reach within 2 hours.",
      answer: 70,
      feedback: {
        rule: "Cool cooked food from 135°F to 70°F within 2 hours.",
        why: "Germs grow fastest between about 125°F and 70°F, so this first drop has to happen quickly.",
        section: "3-501.14(A)(1)"
      }
    },
    {
      id: "cool-total", topic: "cool", type: "choice",
      prompt: "How much total time do you have to cool cooked food from 135°F down to 41°F?",
      options: ["2 hours", "4 hours", "6 hours", "Overnight"],
      answer: 2,
      feedback: {
        rule: "Cool from 135°F to 41°F or below within a total of 6 hours. The first 2 hours must get it to 70°F.",
        why: "Spores that survive cooking can wake up and grow while food cools. Fast cooling stops them.",
        section: "3-501.14(A)(2)"
      }
    },
    {
      id: "cool-left", topic: "cool", type: "choice",
      prompt: "Your chili reached 70°F after 1 hour and 30 minutes. How much time is left to get it to 41°F?",
      options: ["30 minutes", "2 hours", "4 hours", "4 hours and 30 minutes"],
      answer: 3,
      feedback: {
        rule: "The 6-hour limit is the total from 135°F. After 1 hour 30 minutes, 4 hours 30 minutes are left to reach 41°F.",
        why: "Track cooling from when the food starts at 135°F. A cooling log with times keeps the count honest.",
        section: "3-501.14(A)(2)"
      }
    },
    {
      id: "cool-ambient", topic: "cool", type: "choice",
      prompt: "You make tuna salad from canned tuna and other room-temperature ingredients. How fast must it reach 41°F?",
      options: ["Within 2 hours", "Within 4 hours", "Within 6 hours", "It doesn't need to be cooled"],
      answer: 1,
      feedback: {
        rule: "Food made from room-temperature ingredients must cool to 41°F or below within 4 hours.",
        why: "Mixing ingredients can spread germs from hands and tools. Getting it cold within 4 hours keeps them from growing.",
        section: "3-501.14(B)"
      }
    },
    {
      id: "cool-sort", topic: "cool", type: "sort",
      prompt: "Sort it: safe or unsafe way to cool food?",
      items: [
        { text: "Split a big batch of chili into shallow pans", safe: true, note: "Thin layers lose heat faster." },
        { text: "Put a full stockpot of soup straight into the walk-in", safe: false, note: "The middle stays warm for hours. Divide it first." },
        { text: "Stir soup in an ice-water bath", safe: true, note: "Ice baths and stirring pull heat out fast." },
        { text: "Cover hot pans tightly and stack them in the cooler", safe: false, note: "Tight lids and stacking trap heat. Leave pans loosely covered and spaced." },
        { text: "Leave rice on the counter overnight to cool", safe: false, note: "Room air is far too slow. Rice can grow Bacillus cereus." }
      ],
      feedback: {
        rule: "Cool food fast: shallow pans, smaller portions, ice baths, ice wands, or rapid-cooling equipment. Leave food loosely covered and spaced so heat can escape.",
        why: "Big, deep, covered batches cool so slowly that germs have hours to grow.",
        section: "3-501.15"
      }
    },

    /* ---------- Reheating ----------------------------------------------- */
    {
      id: "reheat-temp", topic: "reheat", type: "thermo",
      prompt: "Yesterday's soup is going back on the hot line. Drag to the temperature it must be reheated to.",
      answer: 165,
      feedback: {
        rule: "Food that was cooked, cooled, and reheated for hot holding must reach 165°F for 15 seconds.",
        why: "Germs can grow while food cools and sits. Reheating to 165°F kills them before the food goes back on the line.",
        section: "3-403.11(A)"
      }
    },
    {
      id: "reheat-time", topic: "reheat", type: "choice",
      prompt: "How fast must leftovers get from 41°F up to 165°F when you reheat them for hot holding?",
      options: ["Within 30 minutes", "Within 2 hours", "Within 4 hours", "There's no time limit"],
      answer: 1,
      feedback: {
        rule: "Reheat quickly: the food can't spend more than 2 hours between 41°F and 165°F.",
        why: "Slow reheating keeps food in the range where germs grow fastest.",
        section: "3-403.11(E)"
      }
    },
    {
      id: "reheat-canned", topic: "reheat", type: "choice",
      prompt: "You open a sealed commercial can of chili to hold on the hot line. What temperature must you heat it to?",
      options: ["135°F", "145°F", "155°F", "165°F"],
      answer: 0,
      feedback: {
        rule: "Ready-to-eat food from a sealed commercial container (like a can) is heated to at least 135°F for hot holding.",
        why: "The factory already cooked it safely and sealed it. You just bring it up to hot holding temperature.",
        section: "3-403.11(C)"
      }
    },
    {
      id: "reheat-microwave", topic: "reheat", type: "choice",
      prompt: "You reheat a portion of leftover pasta in the microwave for hot holding. What does the Food Code ask?",
      options: [
        "Heat it to 135°F",
        "Heat it to 165°F, stir or turn it, cover it, and let it stand covered for 2 minutes",
        "Heat it for 1 minute on high",
        "Heat it until it steams"
      ],
      answer: 1,
      feedback: {
        rule: "Microwave reheating for hot holding: 165°F, stirred or turned, covered, then 2 minutes standing time.",
        why: "Microwaves leave cold spots. Stirring, covering, and standing time even out the heat.",
        section: "3-403.11(B)"
      }
    },
    {
      id: "reheat-sort", topic: "reheat", type: "sort",
      prompt: "Sort it: safe or unsafe reheating practice?",
      items: [
        { text: "Reheat soup on the stove to 165°F, then move it to the steam table", safe: true, note: "Reheat first, then hold at 135°F or above." },
        { text: "Warm leftover gravy in the steam table for 3 hours", safe: false, note: "Too slow. It must reach 165°F within 2 hours." },
        { text: "Reheat yesterday's chili to 140°F and hold it", safe: false, note: "Reheated leftovers need 165°F for 15 seconds." },
        { text: "Bring leftover rice to 165°F before it goes on the line", safe: true, note: "165°F for 15 seconds is the rule for reheating." }
      ],
      feedback: {
        rule: "Reheat leftovers for hot holding to 165°F for 15 seconds, within 2 hours, on equipment made for heating.",
        why: "Reheating is your chance to kill germs that grew while the food was cooled and stored.",
        section: "3-403.11(A), (E)"
      }
    },

    /* ---------- Thawing ------------------------------------------------- */
    {
      id: "thaw-water", topic: "thaw", type: "thermo",
      prompt: "You thaw frozen shrimp under running water. Drag to the warmest the water can be.",
      answer: 70,
      feedback: {
        rule: "Thaw food fully under running water at 70°F or below, with enough flow to wash loose bits away.",
        why: "Warm water heats the outside of the food into the danger range while the inside is still frozen.",
        section: "3-501.13(B)(1)"
      }
    },
    {
      id: "thaw-best", topic: "thaw", type: "choice",
      prompt: "You need a case of frozen chicken thawed for tomorrow. What's the best way?",
      options: ["On a sheet pan on the counter", "In the walk-in cooler, holding food at 41°F or below", "In a sink of warm water", "In the dish machine"],
      answer: 1,
      feedback: {
        rule: "Thaw in a cooler that keeps food at 41°F or below. Other safe ways: running water at 70°F or below, the microwave right before cooking, or as part of cooking.",
        why: "The cooler keeps every part of the food out of the danger range while it thaws.",
        section: "3-501.13(A)"
      }
    },
    {
      id: "thaw-microwave", topic: "thaw", type: "choice",
      prompt: "You thaw chicken thighs in the microwave. What must happen next?",
      options: ["Put them back in the cooler for later", "Cook them right away", "Leave them on the counter until the rush", "Rinse them in warm water"],
      answer: 1,
      feedback: {
        rule: "Food thawed in a microwave must be cooked right away, with no break in between.",
        why: "Microwave thawing warms parts of the food into the danger range. Cooking right away kills any germs that start to grow.",
        section: "3-501.13(D)"
      }
    },
    {
      id: "thaw-hours", topic: "thaw", type: "choice",
      prompt: "Raw chicken is thawing under running water. How long can its thawed outer parts be above 41°F?",
      options: ["No more than 1 hour", "No more than 4 hours, counting prep time", "No more than 8 hours", "As long as the water keeps running"],
      answer: 1,
      feedback: {
        rule: "Thawed parts of raw meat, fish, or poultry that will be cooked can't be above 41°F for more than 4 hours, including prep time.",
        why: "The outside thaws first and warms up while the middle is still frozen. The 4-hour limit stops germs on the outside from building up.",
        section: "3-501.13(B)(4)"
      }
    },
    {
      id: "thaw-sort", topic: "thaw", type: "sort",
      prompt: "Sort it: safe or unsafe way to thaw food?",
      items: [
        { text: "Thaw a turkey on the counter overnight", safe: false, note: "The outside warms into the danger range for hours." },
        { text: "Thaw steaks in the walk-in cooler", safe: true, note: "The cooler keeps food at 41°F or below." },
        { text: "Thaw shrimp in a sink of standing warm water", safe: false, note: "Use running water at 70°F or below." },
        { text: "Cook frozen burger patties straight from the freezer", safe: true, note: "Thawing as part of cooking is safe." },
        { text: "Thaw chicken in the microwave, then leave it for the dinner rush", safe: false, note: "Microwave-thawed food must be cooked right away." }
      ],
      feedback: {
        rule: "Four safe ways to thaw: in the cooler at 41°F or below, under running water at 70°F or below, in the microwave right before cooking, or as part of cooking.",
        why: "Every safe method keeps the outside of the food from sitting warm while the inside thaws.",
        section: "3-501.13"
      }
    }
  ];

  /* The printable Quick Reference card. Same numbers as the questions. */
  var reference = [
    {
      topic: "cook", title: "Cook to at least",
      rows: [
        ["165°F, instant", "Poultry, stuffed foods, and stuffing with meat, fish, or poultry", "3-401.11(A)(3)"],
        ["155°F for 17 seconds", "Ground meat and fish, injected or mechanically tenderized meat, eggs held hot", "3-401.11(A)(2)"],
        ["145°F for 15 seconds", "Fish, whole cuts of beef, pork, and lamb, eggs cooked to order", "3-401.11(A)(1)"],
        ["135°F", "Fruits and vegetables cooked for hot holding", "3-401.13"],
        ["165°F + 2 min standing", "Raw meat, fish, poultry, or eggs cooked in a microwave. Cover and stir", "3-401.12"]
      ]
    },
    {
      topic: "hot", title: "Hold",
      rows: [
        ["135°F or above", "Hot holding", "3-501.16(A)(1)"],
        ["41°F or below", "Cold holding", "3-501.16(A)(2)"],
        ["7 days", "Ready-to-eat food kept cold over 24 hours. Day made = day 1", "3-501.17(A)"],
        ["4 hours", "Time as the control (written procedures). Then serve or throw out", "3-501.19"]
      ]
    },
    {
      topic: "cool", title: "Cool",
      rows: [
        ["135°F to 70°F in 2 hours", "Step 1 for cooked food", "3-501.14(A)(1)"],
        ["135°F to 41°F in 6 hours total", "Step 2 for cooked food", "3-501.14(A)(2)"],
        ["41°F in 4 hours", "Food made from room-temperature ingredients", "3-501.14(B)"],
        ["Shallow pans, ice bath, ice wand", "Loosely covered, spaced so heat escapes", "3-501.15"]
      ]
    },
    {
      topic: "reheat", title: "Reheat for hot holding",
      rows: [
        ["165°F for 15 seconds", "Food you cooked, cooled, and are reheating", "3-403.11(A)"],
        ["Within 2 hours", "Time allowed between 41°F and 165°F", "3-403.11(E)"],
        ["165°F + 2 min standing", "Reheating in a microwave. Cover and stir", "3-403.11(B)"],
        ["135°F", "Ready-to-eat food from a sealed commercial can or package", "3-403.11(C)"]
      ]
    },
    {
      topic: "thaw", title: "Thaw",
      rows: [
        ["41°F or below", "In the cooler", "3-501.13(A)"],
        ["70°F or below", "Under running water, fully submerged", "3-501.13(B)"],
        ["4 hours max", "Thawed raw meat parts above 41°F, prep time included", "3-501.13(B)(4)"],
        ["Cook right away", "After thawing in the microwave, or thaw as part of cooking", "3-501.13(C), (D)"]
      ]
    },
    {
      topic: "cold", title: "Your thermometer",
      rows: [
        ["Within 2°F", "Accuracy of a food thermometer that reads in °F", "4-203.11(B)"],
        ["Thin probe", "For thin foods like burger patties and fish fillets", "4-302.12(B)"]
      ]
    }
  ];

  window.HC_CONTENT = {
    version: 1,
    source: "FDA Food Code 2022",
    thermo: { min: 30, max: 180, zoneLow: 41, zoneHigh: 135 },
    topics: topics,
    questions: questions,
    reference: reference
  };
})();
