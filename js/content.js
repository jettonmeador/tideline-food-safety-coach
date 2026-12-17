/* Hot & Cold: Food Safety Coach · content
   Every temperature and time comes from the FDA Food Code 2022.
   CONTENT.md lists each number with its section so a reviewer can check it.
   Local health codes can differ, and the local code wins.

   Text can name a glossary term as {id} or {id|shown words}. The first time a
   learner meets a term, the app explains it right there; after that it offers
   a "What does … mean?" toggle. Every term is also in the About glossary.

   Choice questions give a reason for each wrong option (whyNot), written
   around mistakes real kitchens make, so a wrong pick teaches something. */
(function () {
  "use strict";

  var topics = [
    { id: "cook",   name: "Cooking",      temp: "hot",  blurb: "Final cook temperatures" },
    { id: "hot",    name: "Hot holding",  temp: "hot",  blurb: "Keeping hot food hot" },
    { id: "cold",   name: "Cold holding", temp: "cold", blurb: "Keeping cold food cold" },
    { id: "cool",   name: "Cooling",      temp: "cold", blurb: "Bringing hot food down fast" },
    { id: "reheat", name: "Reheating",    temp: "hot",  blurb: "Bringing leftovers back up" },
    { id: "thaw",   name: "Thawing",      temp: "cold", blurb: "Safe ways to defrost" },
    { id: "date",   name: "Date marking", temp: "cold", blurb: "How long cold food keeps" }
  ];

  var glossary = [
    { id: "tcs", term: "TCS food", def: "Short for Time/Temperature Control for Safety food: food that needs time or temperature control so germs can't grow or make toxins. Meat, poultry, fish, eggs, dairy, cooked rice, beans, and potatoes, cut melons, cut tomatoes, cut leafy greens, and sprouts are all TCS food.", section: "1-201.10(B)" },
    { id: "rte", term: "ready-to-eat food", def: "Food you can eat as it is, without more cooking or washing. Deli meat, salads, cut fruit, and cooked leftovers are ready-to-eat.", section: "1-201.10(B)" },
    { id: "ground", term: "ground meat", def: "Meat or fish that has been ground, chopped, or flaked, like burgers, sausage, and fish cakes. The Food Code calls it comminuted. Grinding spreads germs from the surface all through the meat.", section: "1-201.10(B)" },
    { id: "roast", term: "whole roast", def: "A whole, unsliced cut of beef, corned beef, lamb, pork, or cured pork (like ham), cooked in one piece. Whole roasts have their own cooking table of temperatures and hold times.", section: "3-401.11(B)" },
    { id: "hold", term: "hot holding", def: "Keeping cooked food hot, at 135°F or above, until you serve it. Cold holding is keeping food at 41°F or below.", section: "3-501.16(A)" },
    { id: "zone", term: "temperature danger zone", def: "A common kitchen name for 41°F to 135°F, where germs can grow in TCS food. The Food Code doesn't use the name. It sets the cold holding limit (41°F) and the hot holding limit (135°F) instead.", section: "3-501.16(A)" },
    { id: "tphc", term: "time as a public health control", def: "Using time instead of temperature to keep food safe, with written procedures your kitchen keeps on file. Food is marked with the time it must be served or thrown out: 4 hours, or 6 hours for cold food that starts at 41°F or below and never goes above 70°F.", section: "3-501.19" },
    { id: "datemark", term: "date marking", def: "A label on ready-to-eat TCS food kept cold for more than 24 hours, showing the day it must be eaten or thrown out. The limit is 7 days at 41°F or below, and the day it's made counts as day 1.", section: "3-501.17" },
    { id: "rtable", term: "roast table", def: "A chart in the Food Code for whole roasts: the lower the temperature in the middle, the longer it must stay there, from 130°F for 112 minutes to 145°F for 4 minutes. It only applies with the oven settings the rules give.", section: "3-401.11(B)" },
    { id: "final", term: "final cook temperature", def: "The temperature in the thickest part of the food when it's done cooking. Check it with a probe thermometer, not by color or juices.", section: "3-401.11" },
    { id: "sealed", term: "hermetically sealed", def: "Sealed airtight at the factory, like a can or a retort pouch. Ready-to-eat food from a sealed can or an unopened factory package only needs reheating to 135°F for hot holding.", section: "1-201.10(B)" },
    { id: "standing", term: "standing time", def: "After microwaving, letting food sit covered for 2 minutes so the heat spreads to any cold spots.", section: "3-401.12" },
    { id: "wand", term: "ice wand", def: "A plastic paddle you fill with water and freeze, then stir into hot food to cool it from the inside.", section: "3-501.15" },
    { id: "probe", term: "probe thermometer", def: "A thermometer with a metal stem you push into the food. For thin foods like burger patties and fish fillets, use one with a thin tip.", section: "4-302.12" }
  ];

  var questions = [
    /* ================= Cooking ================= */
    {
      id: "cook-poultry", topic: "cook", type: "thermo",
      prompt: "Drag the thermometer to the lowest safe {final} for chicken.",
      answer: 165,
      feedback: {
        rule: "Cook poultry to 165°F or above. At 165°F the time is instant (less than 1 second).",
        why: "Raw chicken often carries Salmonella and Campylobacter. At 165°F they die almost at once.",
        section: "3-401.11(A)(3)"
      }
    },
    {
      id: "cook-ground", topic: "cook", type: "thermo",
      prompt: "Drag the thermometer to the lowest safe final cook temperature for a {ground|ground beef} burger.",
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
      whyNot: [
        "135°F is the hot holding temperature. It's for keeping cooked food hot, not for cooking raw fish.",
        null,
        "155°F is for ground or flaked fish, like fish cakes. A whole fillet is safe at 145°F.",
        "165°F is for poultry and stuffed foods. Fish is safe at 145°F, and it won't dry out."
      ],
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
      options: ["A thick, bone-in pork chop", "A pork chop with bread stuffing", "A ground beef burger", "A salmon fillet"],
      whyNot: [
        "A plain pork chop is a whole cut: 145°F for 15 seconds.",
        null,
        "Ground beef needs 155°F for 17 seconds. 165°F would be safe, but it isn't the rule.",
        "Fish fillets need 145°F for 15 seconds."
      ],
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
        "Heat it to 165°F, then serve it right away",
        "Heat it covered to 165°F, stir, then let it stand 2 minutes",
        "Cook it on high for the time printed on the box",
        "Cook it until the juices run clear, then serve it"
      ],
      whyNot: [
        "The temperature is right, but microwaves leave cold spots. Cover it, stir or turn it, and give it 2 minutes of standing time.",
        null,
        "Package times don't prove a temperature. Microwaves vary. Check for 165°F with a thermometer.",
        "Clear juices are a kitchen myth. Only a thermometer reading of 165°F tells you it's safe."
      ],
      answer: 1,
      feedback: {
        rule: "Raw animal food cooked in a microwave: reach 165°F, cover it, stir or turn it during cooking, and give it 2 minutes of {standing}.",
        why: "Microwaves heat unevenly and leave cold spots. Standing time lets the heat even out.",
        section: "3-401.12"
      }
    },
    {
      id: "cook-thermometer", topic: "cook", type: "choice",
      prompt: "How accurate must a food thermometer that reads in °F be?",
      options: ["Within 2°F", "Within 5°F", "Within 10°F", "Accuracy only matters for dial thermometers"],
      whyNot: [
        null,
        "5°F off could make 160°F chicken read 165°F. The limit is 2°F.",
        "10°F off could make undercooked food look done. The limit is 2°F.",
        "Digital thermometers drift too, and batteries run low. Every food thermometer must be within 2°F."
      ],
      answer: 0,
      feedback: {
        rule: "A food thermometer that reads in Fahrenheit must be accurate to within 2°F.",
        why: "Cooking and holding rules leave little room. A thermometer that is 5°F off can make unsafe food look safe.",
        section: "4-203.11(B)"
      }
    },
    {
      id: "cook-calibrate", topic: "cook", type: "choice",
      prompt: "How do you check that your {probe} reads right?",
      options: ["Hold it in a glass of ice and water: it should read 32°F", "Hold it under the hot tap: it should read 165°F", "Compare it with the thermometer on the cooler wall", "Shake it and see if the reading settles"],
      whyNot: [
        null,
        "Tap water isn't a fixed temperature, so it can't tell you if the thermometer is off.",
        "The cooler's thermometer reads the air, and it can be off too. You need a fixed point.",
        "Shaking doesn't test anything. A thermometer can settle on a wrong number."
      ],
      answer: 0,
      feedback: {
        rule: "Check your thermometer often, and after it's dropped. In a glass packed with ice and a little water it should read 32°F. If it doesn't, adjust it or use another one. When you probe food, check the thickest part, away from bone and the pan.",
        why: "A thermometer that reads 5°F high can make undercooked chicken look done.",
        section: "4-502.11(B)"
      }
    },
    {
      id: "cook-roast", topic: "cook", type: "thermo",
      prompt: "A {roast|whole beef roast} can be cooked to a lower temperature if it's held there long enough. Drag to the lowest temperature in the {rtable|roast table}.",
      answer: 130,
      feedback: {
        rule: "Whole roasts of beef, corned beef, lamb, pork, and cured pork can be cooked to 130°F and held there for 112 minutes. The hotter the roast, the shorter the hold: 135°F for 36 minutes, 140°F for 12 minutes, 145°F for 4 minutes. This only counts in an oven set up the way the roast rules say. Ask your manager before you use it.",
        why: "Killing germs takes heat and time together. A long hold at a lower temperature kills them as well as a short hold at a higher one.",
        section: "3-401.11(B)"
      }
    },
    {
      id: "cook-roast-time", topic: "cook", type: "choice",
      prompt: "Your prime rib roast reaches 145°F in the middle. How long must it stay at 145°F or above?",
      options: ["15 seconds, like a steak", "4 minutes", "112 minutes", "No time at all, 145°F is instant"],
      whyNot: [
        "15 seconds is the rule for steaks and other whole cuts. A whole roast follows the roast table: 4 minutes at 145°F.",
        null,
        "112 minutes is the hold at 130°F, the lowest temperature in the roast table.",
        "No hold time is a rule for hotter temperatures, like 165°F for poultry. A roast at 145°F needs 4 minutes."
      ],
      answer: 1,
      feedback: {
        rule: "In the roast table, 145°F needs a 4-minute hold. Lower temperatures need longer holds, down to 112 minutes at 130°F.",
        why: "Heat and time work together. Pulling a roast the moment it hits 145°F skips the hold that makes it safe.",
        section: "3-401.11(B)"
      }
    },
    {
      id: "cook-match", topic: "cook", type: "match",
      prompt: "Match each food to its lowest safe final cook temperature.",
      choices: ["145°F for 15 seconds", "155°F for 17 seconds", "165°F, instant"],
      items: [
        { text: "Chicken thighs", answer: 2, note: "All poultry: 165°F." },
        { text: "Pork chops", answer: 0, note: "Whole cuts of pork: 145°F for 15 seconds." },
        { text: "Ground beef burger", answer: 1, note: "Ground meat: 155°F for 17 seconds." },
        { text: "Salmon stuffed with crab", answer: 2, note: "Anything stuffed: 165°F." }
      ],
      feedback: {
        rule: "Poultry and stuffed foods: 165°F. Ground meat: 155°F for 17 seconds. Whole cuts and fish: 145°F for 15 seconds.",
        why: "The more a food's germs can hide inside it, the more heat it needs.",
        section: "3-401.11(A)"
      }
    },
    {
      id: "cook-sort", topic: "cook", type: "sort",
      prompt: "Sort it: safe or unsafe cooking practice?",
      items: [
        { text: "Use a thin-tip probe to check a burger patty", safe: true, note: "Thin foods like patties and fillets need a small-diameter probe." },
        { text: "Call a burger done when the middle turns brown", safe: false, note: "Color is not a temperature. Ground beef can brown before it reaches 155°F." },
        { text: "Cook chicken wings to 165°F", safe: true, note: "All poultry: 165°F." },
        { text: "Cook ground beef to 145°F, the same as a steak", safe: false, note: "Ground meat needs 155°F for 17 seconds." }
      ],
      feedback: {
        rule: "Check cooked food with a {probe}, using a thin probe for thin foods, and cook each food to its own temperature.",
        why: "You can't see or smell the germs that cause foodborne illness. Only a thermometer tells you the food is safe.",
        section: "3-401.11 and 4-302.12(B)"
      }
    },

    /* ================= Hot holding ================= */
    {
      id: "hot-min", topic: "hot", type: "thermo",
      prompt: "Drag the thermometer to the lowest temperature for {hold|hot holding} on the line.",
      answer: 135,
      feedback: {
        rule: "Hold hot {tcs} at 135°F or above.",
        why: "Below 135°F, germs that survived cooking can start to grow, and some make toxins that reheating won't destroy.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-reading", topic: "hot", type: "choice",
      prompt: "You check four pans on the steam table. Which reading is too cold for hot holding?",
      options: ["165°F", "150°F", "138°F", "128°F"],
      whyNot: [
        "165°F is well above the 135°F minimum.",
        "150°F is above 135°F, so it's being held safely.",
        "138°F is close to the line, but it's still at or above 135°F.",
        null
      ],
      answer: 3,
      feedback: {
        rule: "Hot-held food must stay at 135°F or above. 128°F is too cold.",
        why: "Between 41°F and 135°F, germs can grow in the food. Tell your manager about any pan that reads below 135°F.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-ok", topic: "hot", type: "choice",
      prompt: "The chili in the hot well reads 140°F. Is it being held safely?",
      options: ["Yes, it is at 135°F or above", "No, hot food must stay at 165°F", "No, hot food must stay at 155°F", "Only if it was made today"],
      whyNot: [
        null,
        "165°F is the target for reheating leftovers, not for holding. People mix these up all the time.",
        "155°F is the cooking temperature for ground meat, not a holding temperature.",
        "Hot-held food is safe at 135°F or above, whatever day it was made."
      ],
      answer: 0,
      feedback: {
        rule: "Hot holding needs 135°F or above, so 140°F is safe. 165°F is the target for reheating, not holding.",
        why: "Holding keeps food out of the range where germs grow. Reheating kills germs that grew while the food cooled.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-roast", topic: "hot", type: "choice",
      prompt: "A beef roast cooked by the roast table is on the carving station. What's the lowest temperature you can hold it at?",
      options: ["120°F", "130°F", "135°F", "145°F"],
      whyNot: [
        "120°F is too low for any hot holding.",
        null,
        "135°F is the rule for other hot food. Roasts cooked by the roast table may be held at 130°F.",
        "145°F is a cooking temperature. Holding these roasts needs only 130°F."
      ],
      answer: 1,
      feedback: {
        rule: "Hot food is held at 135°F or above, except roasts cooked by the roast table, which may be held at 130°F or above.",
        why: "A roast cooked by the table has already had a long, germ-killing hold. 130°F keeps it safe without overcooking it.",
        section: "3-501.16(A)(1)"
      }
    },
    {
      id: "hot-time", topic: "hot", type: "choice",
      prompt: "Your kitchen has written procedures to use {tphc|time instead of temperature} for a tray of fried rice. When must it be served or thrown out?",
      options: ["Within 2 hours", "Within 4 hours", "Within 6 hours", "By the end of the shift"],
      whyNot: [
        "2 hours is a home-kitchen rule of thumb. The Food Code limit for time control is 4 hours.",
        null,
        "6 hours applies only to cold food that starts at 41°F or below and never goes above 70°F.",
        "A shift can run 8 hours or more. The limit is 4 hours from when the food left temperature control."
      ],
      answer: 1,
      feedback: {
        rule: "Food held with time as the control must start at 135°F or above (or 41°F or below), be marked with the time it must go, and be served or thrown out within 4 hours. Unmarked food goes in the trash, and the food can't go back into hot or cold holding to restart the clock.",
        why: "Without heat or cold, germs start to grow. Four hours is the limit before they can reach unsafe levels.",
        section: "3-501.19(B)"
      }
    },
    {
      id: "hot-sort", topic: "hot", type: "sort",
      prompt: "Sort it: safe or unsafe hot holding practice?",
      items: [
        { text: "Hold mac and cheese at 140°F", safe: true, note: "135°F or above is safe." },
        { text: "Heat cold leftover soup back up in the steam table", safe: false, note: "Steam tables heat too slowly. Reheat on the stove to 165°F within 2 hours, then hold." },
        { text: "Hold cooked green beans at 130°F", safe: false, note: "Too cold. Only roasts cooked by the roast table may be held at 130°F." },
        { text: "Check the soup with a probe, not by touching the pan", safe: true, note: "A hot pan can hide cool food. Only a probe tells you." }
      ],
      feedback: {
        rule: "Hold hot food at 135°F or above, and reheat on equipment that gets food to 165°F within 2 hours.",
        why: "Hot holding equipment is built to keep food hot, not to heat it quickly. Slow heating leaves food too warm for too long.",
        section: "3-501.16(A)(1) and 3-403.11(A), (D)"
      }
    },

    /* ================= Cold holding ================= */
    {
      id: "cold-max", topic: "cold", type: "thermo",
      prompt: "Drag the thermometer to the warmest temperature allowed for holding cold food.",
      answer: 41,
      feedback: {
        rule: "Hold cold {tcs} at 41°F or below.",
        why: "Cold slows germs down. Above 41°F they grow much faster, and a few, like Listeria, still grow slowly even in the cooler.",
        section: "3-501.16(A)(2)"
      }
    },
    {
      id: "cold-rail", topic: "cold", type: "choice",
      prompt: "Sliced tomatoes in the salad rail read 45°F. Are they being held safely?",
      options: ["Yes, 45°F is cold enough", "No, they must be 41°F or colder", "Yes, because they were sliced this morning", "Yes, as long as they feel cold"],
      whyNot: [
        "45°F was the limit in some older codes, and you'll still hear it. The Food Code limit is 41°F.",
        null,
        "Cutting them this morning doesn't stop germs from growing. Cut tomatoes need 41°F or below right away.",
        "Food can feel cold and still be above 41°F. Check with a thermometer."
      ],
      answer: 1,
      feedback: {
        rule: "Cold-held food, including cut tomatoes, must be 41°F or below.",
        why: "Once they're cut, tomatoes, melons, and leafy greens become {tcs}, so they need temperature control like meat and dairy do.",
        section: "3-501.16(A)(2)"
      }
    },
    {
      id: "cold-zone", topic: "cold", type: "choice",
      prompt: "Hot and cold holding keep {tcs} out of which temperature range?",
      options: ["32°F to 41°F", "41°F to 135°F", "135°F to 165°F", "70°F to 165°F"],
      whyNot: [
        "32°F to 41°F is safe cold holding.",
        null,
        "135°F to 165°F is hot enough to hold food safely.",
        "This mixes up the cooling and reheating numbers. The holding limits are 41°F and 135°F."
      ],
      answer: 1,
      feedback: {
        rule: "Keep TCS food cold at 41°F or below, or hot at 135°F or above. Kitchens often call the range in between the {zone}.",
        why: "Between 41°F and 135°F, germs can grow in TCS food. Every minute it spends there counts.",
        section: "3-501.16(A)"
      }
    },
    {
      id: "cold-time6", topic: "cold", type: "choice",
      prompt: "A caterer uses time instead of temperature for cold sandwiches that start at 41°F. Under the Food Code's 6-hour option, what are the limits?",
      options: [
        "Up to 6 hours, as long as they look and smell fine",
        "Up to 6 hours, and the food must never go above 70°F",
        "Up to 6 hours at any temperature",
        "Until the event ends, since they started cold"
      ],
      whyNot: [
        "Food can look and smell fine and still make people sick. The limits are 6 hours and 70°F.",
        null,
        "Temperature still matters: if the food goes above 70°F, it must be thrown out.",
        "Events run long. The limit is 6 hours, and the food can't go above 70°F."
      ],
      answer: 1,
      feedback: {
        rule: "Cold food that starts at 41°F or below can be held without temperature control for up to 6 hours if it never goes above 70°F. Throw it out at 6 hours, or as soon as it goes above 70°F. Your kitchen needs written procedures to use this.",
        why: "Starting cold slows germs down and buys extra time, but only while the food stays at 70°F or below.",
        section: "3-501.19(C)"
      }
    },
    {
      id: "cold-time70", topic: "cold", type: "thermo",
      prompt: "Cold food held under the 6-hour time rule must be thrown out if it gets warmer than what temperature? Drag to it.",
      answer: 70,
      feedback: {
        rule: "Under the 6-hour option, cold food must never go above 70°F. Above 70°F, throw it out.",
        why: "Above 70°F, germs grow quickly enough that the extra 2 hours are no longer safe.",
        section: "3-501.19(C)"
      }
    },
    {
      id: "cold-sort", topic: "cold", type: "sort",
      prompt: "Sort it: safe or unsafe cold holding practice?",
      items: [
        { text: "Keep deli meat in the cooler at 38°F", safe: true, note: "41°F or below is safe." },
        { text: "Leave cut melon on the prep counter between orders", safe: false, note: "Cut melon needs to stay at 41°F or below." },
        { text: "Hold cut lettuce at 50°F because it's just a vegetable", safe: false, note: "Cut leafy greens need 41°F or below." },
        { text: "Pack the cold well with ice up to the level of the food", safe: true, note: "Ice around the food, up to its level, helps keep it at 41°F or below. Check it with a thermometer." }
      ],
      feedback: {
        rule: "Keep cold TCS food at 41°F or below, including cut melons, cut tomatoes, and cut leafy greens.",
        why: "Some of the most common outbreak foods are cold foods: cut produce, deli meat, and salads.",
        section: "3-501.16(A)(2)"
      }
    },

    /* ================= Cooling ================= */
    {
      id: "cool-stage1", topic: "cool", type: "thermo",
      prompt: "Cooling, step 1: a pot of soup starts at 135°F. Drag to the temperature it must reach within 2 hours.",
      answer: 70,
      feedback: {
        rule: "Cool cooked food from 135°F to 70°F within 2 hours, then to 41°F or below within a total of 6 hours.",
        why: "The Food Code gives the first drop, from 135°F to 70°F, the shortest limit: 2 hours. Getting through those warm temperatures fast gives germs the least time to grow.",
        section: "3-501.14(A)(1)"
      }
    },
    {
      id: "cool-total", topic: "cool", type: "choice",
      prompt: "How much total time do you have to cool cooked food from 135°F down to 41°F?",
      options: ["2 hours", "4 hours", "6 hours", "Overnight, as long as it's in the walk-in"],
      whyNot: [
        "2 hours is only the first stage, down to 70°F.",
        "4 hours is the limit for food made from room-temperature ingredients, like tuna salad.",
        null,
        "Overnight is usually more than 6 hours, and a walk-in alone can't cool a big batch fast enough."
      ],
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
      whyNot: [
        "30 minutes is what was left of the first 2 hours. You already met that limit.",
        "2 hours is the first-stage limit, not the time left.",
        "4 hours would be right if the first stage had taken the full 2 hours. You finished early, so you keep that time.",
        null
      ],
      answer: 3,
      feedback: {
        rule: "The 6-hour limit counts from 135°F. After 1 hour 30 minutes, 4 hours 30 minutes are left to reach 41°F.",
        why: "Track cooling from when the food starts at 135°F. A cooling log with times keeps the count honest. Not at 41°F by hour 6? Tell your manager. Most local codes say it must be thrown out.",
        section: "3-501.14(A)(2)"
      }
    },
    {
      id: "cool-missed", topic: "cool", type: "choice",
      prompt: "Your chili has been cooling for 2 hours and reads 90°F. What do you do?",
      options: [
        "Keep cooling it. You still have 4 hours to reach 41°F",
        "Tell your manager now: it missed the 2-hour limit",
        "Move it to the freezer so it catches up on time",
        "Cover it tightly and leave it in the walk-in to finish"
      ],
      whyNot: [
        "This is the most common cooling mistake. The 6-hour total only counts if the food reached 70°F within the first 2 hours.",
        null,
        "The freezer cools faster from now on, but it can't undo the time the chili already spent too warm.",
        "A tight cover traps heat and slows cooling even more."
      ],
      answer: 1,
      feedback: {
        rule: "Cooked food must reach 70°F within 2 hours. If it doesn't, it wasn't cooled safely. Most health codes say to reheat it to 165°F right away and start cooling again, or throw it out. Check your local code and ask your manager.",
        why: "The 6-hour total can't rescue food that missed the first 2 hours. Germs have already had too long at warm temperatures.",
        section: "3-501.14(A)(1)"
      }
    },
    {
      id: "cool-ambient", topic: "cool", type: "choice",
      prompt: "You make tuna salad from canned tuna and other room-temperature ingredients. How fast must it reach 41°F?",
      options: ["Within 2 hours", "Within 4 hours", "Within 6 hours", "It doesn't need cooling, because nothing was cooked"],
      whyNot: [
        "2 hours is the first stage for cooked food, from 135°F to 70°F.",
        null,
        "6 hours is the total for cooked food starting at 135°F. Room-temperature ingredients get 4 hours.",
        "Room-temperature ingredients still need to get cold. Mixing spreads germs from hands and tools."
      ],
      answer: 1,
      feedback: {
        rule: "Food made from room-temperature ingredients must cool to 41°F or below within 4 hours.",
        why: "Mixing ingredients can spread germs from hands and tools. Getting it cold within 4 hours keeps them from growing.",
        section: "3-501.14(B)"
      }
    },
    {
      id: "cool-match", topic: "cool", type: "match",
      prompt: "Match each cooling job to its time limit.",
      choices: ["2 hours", "4 hours", "6 hours"],
      items: [
        { text: "Soup from 135°F down to 70°F", answer: 0, note: "First stage: 2 hours." },
        { text: "Soup from 135°F all the way to 41°F", answer: 2, note: "Whole job: 6 hours total." },
        { text: "Tuna salad made from room-temperature ingredients, down to 41°F", answer: 1, note: "Room-temperature ingredients: 4 hours." }
      ],
      feedback: {
        rule: "Cooked food: 135°F to 70°F in 2 hours, and to 41°F in 6 hours total. Food made from room-temperature ingredients: 41°F in 4 hours.",
        why: "Each limit keeps food from sitting warm long enough for germs to build up.",
        section: "3-501.14(A), (B)"
      }
    },
    {
      id: "cool-sort", topic: "cool", type: "sort",
      prompt: "Sort it: safe or unsafe way to cool food?",
      items: [
        { text: "Split a big batch of chili into shallow pans", safe: true, note: "Thin layers lose heat faster." },
        { text: "Put a full stockpot of soup straight into the walk-in", safe: false, note: "The middle stays warm for hours. Divide it first." },
        { text: "Stir soup with an ice wand", safe: true, note: "Ice wands pull heat out from the inside." },
        { text: "Cover hot pans tightly and stack them in the cooler", safe: false, note: "Tight lids and stacking trap heat. Leave pans loosely covered and spaced." },
        { text: "Leave rice on the counter overnight to cool", safe: false, note: "Room air is far too slow. Cooked rice can grow Bacillus cereus." }
      ],
      feedback: {
        rule: "Cool food fast: shallow pans, smaller portions, ice baths, {wand|ice wands}, or rapid-cooling equipment. Leave food loosely covered and spaced so heat can escape.",
        why: "Big, deep, covered batches cool so slowly that germs have hours to grow.",
        section: "3-501.15"
      }
    },

    /* ================= Reheating ================= */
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
      options: ["Within 30 minutes", "Within 2 hours", "Within 4 hours", "No limit, as long as it reaches 165°F"],
      whyNot: [
        "Faster is great, but the Food Code limit is 2 hours.",
        null,
        "4 hours is the time-control limit, not the reheating limit.",
        "Slow reheating keeps food warm for too long. It must reach 165°F within 2 hours."
      ],
      answer: 1,
      feedback: {
        rule: "Reheat quickly: the food can't spend more than 2 hours between 41°F and 165°F.",
        why: "Slow reheating keeps food at temperatures where germs grow.",
        section: "3-403.11(D)"
      }
    },
    {
      id: "reheat-canned", topic: "reheat", type: "choice",
      prompt: "You open a {sealed|sealed} commercial can of chili to hold on the hot line. What's the lowest temperature you must heat it to?",
      options: ["135°F", "145°F", "155°F", "165°F"],
      whyNot: [
        null,
        "145°F is a cooking temperature for fish and steaks.",
        "155°F is the cooking temperature for ground meat.",
        "165°F is for leftovers your kitchen cooked and cooled. Heating canned chili hotter is fine, but the rule is 135°F."
      ],
      answer: 0,
      feedback: {
        rule: "{rte|Ready-to-eat} food from a sealed commercial container (like a can) is heated to at least 135°F for hot holding.",
        why: "The factory already cooked it safely and sealed it. You just bring it up to hot holding temperature.",
        section: "3-403.11(C)"
      }
    },
    {
      id: "reheat-microwave", topic: "reheat", type: "choice",
      prompt: "You reheat a portion of leftover pasta in the microwave for hot holding. What does the Food Code ask?",
      options: [
        "Heat it to 135°F and put it on the line",
        "Heat it covered to 165°F, stir, then let it stand 2 minutes",
        "Heat it until it's steaming hot all the way through",
        "Heat it for the same time it took last time"
      ],
      whyNot: [
        "135°F is for holding, and for factory-sealed food. Your own leftovers need 165°F.",
        null,
        "Steam can rise from the hot edges while the middle is still cold. Check for 165°F.",
        "Portion size and microwaves change. Check the temperature every time."
      ],
      answer: 1,
      feedback: {
        rule: "Microwave reheating for hot holding: 165°F, stirred or turned, covered, then 2 minutes of standing time.",
        why: "Microwaves leave cold spots. Stirring, covering, and standing time even out the heat.",
        section: "3-403.11(B)"
      }
    },
    {
      id: "reheat-match", topic: "reheat", type: "match",
      prompt: "Match each food to how you reheat it for hot holding.",
      choices: ["135°F", "165°F for 15 seconds", "Microwave: 165°F, then 2 minutes standing"],
      items: [
        { text: "Yesterday's house-made soup, on the stove", answer: 1, note: "Your own leftovers: 165°F for 15 seconds." },
        { text: "Canned chili, just opened", answer: 0, note: "Factory-sealed, ready-to-eat food: 135°F." },
        { text: "Leftover rice, in the microwave", answer: 2, note: "Microwave: 165°F, then cover and stand 2 minutes." }
      ],
      feedback: {
        rule: "Leftovers: 165°F for 15 seconds, within 2 hours. Microwave: 165°F plus 2 minutes standing. Factory-sealed ready-to-eat food: 135°F.",
        why: "Food your kitchen cooled may have grown germs. Factory-sealed food was cooked safely and sealed.",
        section: "3-403.11(A), (B), (C)"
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
        section: "3-403.11(A), (D)"
      }
    },

    /* ================= Thawing ================= */
    {
      id: "thaw-water", topic: "thaw", type: "thermo",
      prompt: "You thaw frozen shrimp under running water. Drag to the warmest the water can be.",
      answer: 70,
      feedback: {
        rule: "Thaw food fully under running water at 70°F or below, with enough flow to wash loose bits away.",
        why: "Warm water heats the outside of the food while the inside is still frozen.",
        section: "3-501.13(B)(1)"
      }
    },
    {
      id: "thaw-best", topic: "thaw", type: "choice",
      prompt: "You need a case of frozen chicken thawed for tomorrow. What's the best way?",
      options: ["On a sheet pan on the counter overnight", "In the walk-in cooler, at 41°F or below", "In a prep sink of warm water", "On a speed rack next to the ovens"],
      whyNot: [
        "Overnight on the counter lets the outside warm up for hours while the middle is still frozen.",
        null,
        "Standing warm water warms the outside fast. Running water must be 70°F or below.",
        "Oven heat warms the outside of the chicken while the middle is still frozen."
      ],
      answer: 1,
      feedback: {
        rule: "Thaw in a cooler that keeps food at 41°F or below. Other safe ways: running water at 70°F or below, the microwave right before cooking, or as part of cooking.",
        why: "The cooler keeps every part of the food cold while it thaws.",
        section: "3-501.13(A)"
      }
    },
    {
      id: "thaw-microwave", topic: "thaw", type: "choice",
      prompt: "You thaw chicken thighs in the microwave. What must happen next?",
      options: ["Put them back in the cooler for later", "Cook them right away", "Leave them on the prep table until the rush", "Hold them in the steam table until you need them"],
      whyNot: [
        "Parts of the chicken are already warm. Cooling them again gives germs time to grow.",
        null,
        "Partly warm raw chicken on a prep table is exactly what lets germs grow.",
        "A steam table won't cook raw chicken safely. It must be cooked right away."
      ],
      answer: 1,
      feedback: {
        rule: "Food thawed in a microwave must be cooked right away, with no break in between.",
        why: "Microwave thawing warms parts of the food. Cooking right away kills any germs that start to grow.",
        section: "3-501.13(C)(2)"
      }
    },
    {
      id: "thaw-hours", topic: "thaw", type: "choice",
      prompt: "Raw chicken is thawing under running water. How long can its thawed outer parts be above 41°F?",
      options: ["No more than 1 hour", "No more than 4 hours, counting prep time", "No more than 8 hours", "As long as the water keeps running"],
      whyNot: [
        "Less is better, but the Food Code limit is 4 hours, including prep time.",
        null,
        "8 hours is far too long for raw chicken above 41°F.",
        "Running water helps, but the thawed outside still warms. The limit is 4 hours."
      ],
      answer: 1,
      feedback: {
        rule: "Thawed parts of raw meat, fish, or poultry that will be cooked can't be above 41°F for more than 4 hours, including prep time.",
        why: "The outside thaws first and warms up while the middle is still frozen. The 4-hour limit stops germs on the outside from building up.",
        section: "3-501.13(B)(4)"
      }
    },
    {
      id: "thaw-match", topic: "thaw", type: "match",
      prompt: "Match each job to a safe way to thaw.",
      choices: ["In the cooler at 41°F or below", "Under running water at 70°F or below", "Cook it straight from frozen"],
      items: [
        { text: "A case of chicken for tomorrow's lunch (a full day to plan)", answer: 0, note: "Plenty of time: the cooler is safest." },
        { text: "Shrimp for a cold shrimp cocktail, needed in an hour", answer: 1, note: "It won't be cooked, and you're short on time: cold running water." },
        { text: "Thin frozen burger patties, going straight on the grill", answer: 2, note: "Thawing as part of cooking is safe." }
      ],
      feedback: {
        rule: "Safe ways to thaw: in the cooler at 41°F or below, under running water at 70°F or below, in the microwave right before cooking, or as part of cooking.",
        why: "Each method keeps the outside of the food from sitting warm while the inside thaws.",
        section: "3-501.13"
      }
    },
    {
      id: "thaw-sort", topic: "thaw", type: "sort",
      prompt: "Sort it: safe or unsafe way to thaw food?",
      items: [
        { text: "Thaw a turkey on the counter overnight", safe: false, note: "The outside warms up for hours while the inside thaws." },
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
    },

    /* ================= Date marking ================= */
    {
      id: "cold-date", topic: "date", type: "choice",
      prompt: "You make chicken salad on Monday and keep it at 41°F or colder. Monday counts as day 1. What is the last day you can serve it?",
      options: ["Wednesday", "Friday", "Sunday", "Next Monday"],
      whyNot: [
        "3 days is a common house rule, and your kitchen may use it. The Food Code limit is 7 days.",
        "Friday is only day 5. The limit is 7 days.",
        null,
        "Next Monday would be day 8. The day you make it counts as day 1."
      ],
      answer: 2,
      feedback: {
        rule: "{rte|Ready-to-eat} {tcs} kept cold for more than 24 hours can be kept for up to 7 days at 41°F or below. The day you make it is day 1.",
        why: "Listeria grows slowly, even in the cooler. The 7-day limit stops it before it reaches unsafe levels.",
        section: "3-501.17(A)"
      }
    },
    {
      id: "date-combine", topic: "date", type: "choice",
      prompt: "On Thursday you make chicken salad with chicken you cooked on Monday. Which date does the chicken salad keep?",
      options: ["Thursday, the day you made the salad", "Monday, the date of the earliest ingredient", "Friday, the next day", "No date, because it was just made"],
      whyNot: [
        "This is a common mistake: it gives the chicken 3 extra days. Mixed food keeps the earliest ingredient's date.",
        null,
        "There's no rule that adds a day. Use the earliest ingredient's date.",
        "Chicken salad kept more than 24 hours needs a date mark, and it keeps Monday's date."
      ],
      answer: 1,
      feedback: {
        rule: "When you combine date-marked foods, the new food keeps the date of the earliest-made ingredient.",
        why: "Germs in the chicken started growing on Monday. Mixing it into a salad doesn't reset that clock.",
        section: "3-501.17(C)"
      }
    },
    {
      id: "date-opened", topic: "date", type: "choice",
      prompt: "You open a package of commercially made deli ham on Monday. How long can you keep it at 41°F or below?",
      options: [
        "Until the maker's use-by date on the package, even if that's weeks away",
        "7 days, counting Monday as day 1, never past the maker's date",
        "3 days from opening",
        "Until it looks or smells off"
      ],
      whyNot: [
        "The maker's date is for the sealed package. Once it's open, the 7-day clock starts.",
        null,
        "Your kitchen may use a shorter house rule. The Food Code limit is 7 days.",
        "Listeria doesn't change how food looks or smells. Go by the date mark."
      ],
      answer: 1,
      feedback: {
        rule: "Opened commercial ready-to-eat TCS food: mark it for 7 days from opening, with the day you open it as day 1, and never past the maker's use-by date.",
        why: "Opening the package lets germs in. The 7-day limit keeps them from building up.",
        section: "3-501.17(B)"
      }
    },
    {
      id: "date-discard", topic: "date", type: "choice",
      prompt: "It's day 8 for a tray of cooked pasta in the walk-in. It looks and smells fine. What do you do?",
      options: ["Use it today, then throw out the rest", "Throw it out", "Reheat it to 165°F to reset the date", "Freeze it to use later"],
      whyNot: [
        "Day 8 is past the limit, even for one more service.",
        null,
        "Reheating doesn't reset a date mark. Germs like Listeria have had too long to grow.",
        "Freezing after day 7 is too late. It must be thrown out."
      ],
      answer: 1,
      feedback: {
        rule: "Ready-to-eat TCS food past its 7-day date mark must be thrown out.",
        why: "Food past its date can make people sick even when it looks and smells fine.",
        section: "3-501.18(A)"
      }
    },
    {
      id: "date-sort", topic: "date", type: "sort",
      prompt: "Sort it: safe or unsafe date marking practice?",
      items: [
        { text: "Label the chili with the day it was made and the day to throw it out", safe: true, note: "That's a complete date mark." },
        { text: "Give leftovers a new date when you move them to a clean container", safe: false, note: "A new container doesn't reset the date. Copy the original date." },
        { text: "Skip the label on chili you'll keep in the cooler until Friday", safe: false, note: "Ready-to-eat TCS food kept more than 24 hours needs a date mark." },
        { text: "Open deli turkey on Monday and label it: use by Sunday", safe: true, note: "Opened commercial deli meat: 7 days, and the day you open it is day 1. Monday to Sunday is 7 days. Never go past the maker's date." }
      ],
      feedback: {
        rule: "Date-mark ready-to-eat TCS food you keep more than 24 hours, and keep the original date when food moves or is mixed.",
        why: "The date mark is the only way the next cook knows how long the food has been in the cooler.",
        section: "3-501.17"
      }
    }
  ];

  /* The printable Quick reference card. Same numbers as the questions. */
  var reference = [
    {
      topic: "cook", title: "Cook to at least",
      rows: [
        ["165°F, instant", "Poultry, stuffed foods, and stuffing with meat, fish, or poultry", "3-401.11(A)(3)"],
        ["155°F for 17 seconds", "Ground meat and fish, injected or tenderized meat, eggs held hot", "3-401.11(A)(2)"],
        ["145°F for 15 seconds", "Fish, whole cuts of beef, pork, and lamb, eggs cooked to order", "3-401.11(A)(1)"],
        ["130°F for 112 min to 145°F for 4 min", "Whole roasts. Hotter roast, shorter hold: 135°F 36 min, 140°F 12 min", "3-401.11(B)"],
        ["135°F", "Fruits and vegetables cooked for hot holding", "3-401.13"],
        ["165°F + 2 min standing", "Raw meat, fish, poultry, or eggs cooked in a microwave. Cover and stir", "3-401.12"]
      ]
    },
    {
      topic: "hot", title: "Hold",
      rows: [
        ["135°F or above", "Hot holding (whole roasts cooked by the roast table: 130°F)", "3-501.16(A)(1)"],
        ["41°F or below", "Cold holding", "3-501.16(A)(2)"],
        ["4 hours", "Time instead of temperature, with written procedures. Then serve or throw out", "3-501.19(B)"],
        ["6 hours, never above 70°F", "Time control for cold food that starts at 41°F or below", "3-501.19(C)"]
      ]
    },
    {
      topic: "cool", title: "Cool",
      rows: [
        ["135°F to 70°F in 2 hours", "First stage for cooked food. Missed it? Tell your manager. Most local codes: reheat to 165°F and restart, or throw it out", "3-501.14(A)(1)"],
        ["135°F to 41°F in 6 hours total", "Whole cooling time for cooked food", "3-501.14(A)(2)"],
        ["41°F in 4 hours", "Food made from room-temperature ingredients", "3-501.14(B)"],
        ["Shallow pans, ice bath, ice wand", "Loosely covered and spaced so heat escapes", "3-501.15"]
      ]
    },
    {
      topic: "reheat", title: "Reheat for hot holding",
      rows: [
        ["165°F for 15 seconds", "Food you cooked, cooled, and are reheating", "3-403.11(A)"],
        ["Within 2 hours", "Time allowed between 41°F and 165°F", "3-403.11(D)"],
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
        ["Cook right away", "After thawing in the microwave, or thaw as part of cooking", "3-501.13(C)"]
      ]
    },
    {
      topic: "date", title: "Date marking",
      rows: [
        ["7 days at 41°F", "Ready-to-eat TCS food kept over 24 hours. Day made = day 1", "3-501.17(A)"],
        ["7 days from opening", "Opened commercial ready-to-eat food, never past the maker's date", "3-501.17(B)"],
        ["Earliest date", "Mixed foods keep the date of the earliest ingredient", "3-501.17(C)"],
        ["Day 8: throw out", "Past the date mark, even if it looks fine", "3-501.18(A)"]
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
    version: 2,
    source: "FDA Food Code 2022",
    thermo: { min: 30, max: 180, zoneLow: 41, zoneHigh: 135 },
    topics: topics,
    glossary: glossary,
    questions: questions,
    reference: reference
  };
})();
