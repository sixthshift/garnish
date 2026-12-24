// tidy: each rule's shapes, and beside them the ordinary prose that looks like
// one and must come through untouched.
import { describe, expect, test } from "vitest";
import { tidy } from "../../../../src/domain/recipes/form";

/** Every case is also tidied twice: a second pass changes nothing. */
function table(cases: [text: string, expected: string][]) {
  for (const [text, expected] of cases) {
    test(text === expected ? `"${text}" stays` : `"${text}" is "${expected}"`, () => {
      expect(tidy(text)).toBe(expected);
      expect(tidy(expected)).toBe(expected);
    });
  }
}

describe("ranges", () => {
  table([
    ["3 to 5 minutes", "3–5 minutes"],
    ["3-5 minutes", "3–5 minutes"],
    ["3 - 5 minutes", "3–5 minutes"],
    ["Add 1-2 cubes", "Add 1–2 cubes"],
    ["1 to 1 1/2 hours", "1–1½ hours"],
    ["1.5 to 2 kg", "1.5–2 kg"],
    ["1,000 to 1,500 g", "1,000–1,500 g"],
    ["30 minutes to 1 hour", "30 minutes to 1 hour"],
    ["Turn it up from 220 to 240", "Turn it up from 220 to 240"],
    ["a ratio of 1 to 2", "a ratio of 1 to 2"],
    ["a 1 to 2 ratio", "a 1 to 2 ratio"],
    ["2 to 1", "2 to 1"],
    ["Step 1 - 20 minutes", "Step 1 - 20 minutes"],
    ["Ring 1-800-555", "Ring 1-800-555"],
    ["between 10:00-10:30", "between 10:00-10:30"],
    ["a well-floured bench", "a well-floured bench"],
  ]);
});

describe("fractions", () => {
  table([
    ["1/2 cup", "½ cup"],
    ["1/4, 3/4, 1/3 and 1/8", "¼, ¾, ⅓ and ⅛"],
    ["2 1/2 hours", "2½ hours"],
    ["2-1/2 cups", "2½ cups"],
    ["2 1/2-inch pieces", "2 ½-inch pieces"], // one size or two pieces: not ours to say
    ["1/16 tsp", "1/16 tsp"],
    ["24/7", "24/7"],
    ["1/2/2024", "1/2/2024"],
  ]);
});

describe("spoons, minutes and hours", () => {
  table([
    ["1 tablespoon oil", "1 tbsp oil"],
    ["2-3 Tablespoons", "2–3 tbsp"],
    ["1 heaped teaspoon", "1 heaped tsp"],
    ["1 Tbsp. oil", "1 tbsp oil"],
    ["1 tbsp., heaped", "1 tbsp, heaped"],
    ["Rest it 10 mins. (it firms up)", "Rest it 10 minutes (it firms up)"],
    // A full stop that ends a sentence stays, whatever the abbreviation before it.
    ["Rest it for 10 mins. Then slice it.", "Rest it for 10 minutes. Then slice it."],
    ["Wait 1 hr. Serve.", "Wait 1 hour. Serve."],
    ["Use 1 tsp. Do not add more.", "Use 1 tsp. Do not add more."],
    ["Rest it 10 mins. (Do not cut it.)", "Rest it 10 minutes. (Do not cut it.)"],
    ["Drop tablespoons of batter", "Drop tablespoons of batter"],
    ["Stir with a teaspoon", "Stir with a teaspoon"],
    ["5 mins", "5 minutes"],
    ["1 min", "1 minute"],
    ["21 min.", "21 minutes."],
    ["1-1.5 hrs", "1–1.5 hours"],
    ["1 hr 30 min", "1 hour 30 minutes"],
    ["a 10-min rest", "a 10-minute rest"],
    ["a few mins", "a few minutes"],
    ["min temperature", "min temperature"],
    ["15 second bursts", "15 second bursts"],
  ]);
});

describe("temperatures", () => {
  table([
    ["175C", "175°C"],
    ["96-98C inside", "96–98°C inside"],
    ["180 degrees C", "180°C"],
    ["about 175C / 350F on a thermometer", "about 175°C on a thermometer"],
    ["175C/350F", "175°C"],
    ["350°F (180°C)", "180°C"],
    ["160-170C / 320-340F", "160–170°C"],
    ["240C / 220C fan / 465F", "240°C (220°C fan)"],
    ["465F/240C/220C fan", "240°C (220°C fan)"],
    ["220C / 200C fan", "220°C (200°C fan)"],
    ["350F", "350F"],
    ["350°F", "350°F"],
    ["180C fan / 400F", "180°C fan / 400F"], // not the same heat, so neither is the other's twin
    ["100C / 400F", "100°C / 400F"],
    ["2 C flour", "2 C flour"],
    ["vitamin C", "vitamin C"],
  ]);
});

describe("metric beside imperial", () => {
  table([
    ["sliced into ¼-inch/6mm thick pieces", "sliced into 6 mm thick pieces"],
    ["1/8-inch/3mm thick", "3 mm thick"],
    ['cut into 2"/5cm pieces', "cut into 5 cm pieces"],
    ["2 pounds/900g is 4 to 5 tomatoes", "900 g is 4–5 tomatoes"],
    ["900g/2 lb", "900 g"],
    ["1 lb (450g) beef", "450 g beef"],
    ["7–8 oz or 200–230 g", "200–230 g"],
    ["8 fl oz/240ml", "240 ml"],
    ["1cm deep", "1 cm deep"],
    ["2 lb beef", "2 lb beef"],
    ["a 2-inch piece", "a 2-inch piece"],
    ["1 lb or 2 kg", "1 lb or 2 kg"],
    ["cut 2 ¼-inch/6mm slices", "cut 2 ¼-inch/6 mm slices"],
    ["a 9 x 13-inch/23 x 33cm tin", "a 9 x 13-inch/23 x 33 cm tin"],
    ["a 1 litre jar", "a 1 litre jar"],
  ]);
});

describe("shouting and exclamation marks", () => {
  table([
    ["STOP STIRRING once it dissolves", "Stop stirring once it dissolves"],
    ["Dust it REALLY generously", "Dust it really generously"],
    ["Seam side UP", "Seam side up"],
    ["Leave it. DON'T TOUCH IT", "Leave it. Don't touch it"],
    ["LEAVE IT FOR A MINUTE", "Leave it for a minute"],
    ["over MEDIUM-HIGH heat", "over medium-high heat"],
    ["MEDIUM HIGH heat", "Medium high heat"],
    ["over LOW-MEDIUM heat", "over low-medium heat"],
    ["Turn it to HIGH, NOT LOW", "Turn it to HIGH, not LOW"],
    ["ADD SALT", "Add salt"],
    ["add the KEWPIE mayo", "add the KEWPIE mayo"], // a name in capitals, not a shout
    ["1 tbsp KEWPIE MAYO", "1 tbsp KEWPIE MAYO"],
    ["Cook on LOW or HIGH, then WARM", "Cook on LOW or HIGH, then WARM"],
    ["the BBQ, the MSG and the AP flour", "the BBQ, the MSG and the AP flour"],
    ["a T-bone, and I like it", "a T-bone, and I like it"],
    ["Season well. Taste it", "Season well. Taste it"],
    ["Serve!", "Serve."],
    ["Oven gloves!!! I have scars", "Oven gloves. I have scars"],
    ["Stop! don't touch it", "Stop, don't touch it"],
    ["(that's all!)", "(that's all)"],
    ["Really?!", "Really?"],
  ]);
});
