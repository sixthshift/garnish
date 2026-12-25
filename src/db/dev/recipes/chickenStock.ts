import { act, cook, type DevRecipe, fixedId, formStep, ing, step, tag, unit } from "../build";

const STOCK = {
  recipe: fixedId("chicken-stock"),
  wings: fixedId("chicken-stock-wings"),
  onion: fixedId("chicken-stock-onion"),
  carrot: fixedId("chicken-stock-carrot"),
  celery: fixedId("chicken-stock-celery"),
  peppercorns: fixedId("chicken-stock-peppercorns"),
  bay: fixedId("chicken-stock-bay"),
  thyme: fixedId("chicken-stock-thyme"),
  water: fixedId("chicken-stock-water"),
  blanch: fixedId("chicken-stock-step-blanch"),
  start: fixedId("chicken-stock-step-start"),
  simmer: fixedId("chicken-stock-step-simmer"),
  strain: fixedId("chicken-stock-step-strain"),
};

const input: DevRecipe["input"] = {
  id: STOCK.recipe,
  name: "Chicken Stock",
  description:
    "A clear, gelatinous stock from chicken wings. The base the ragu and the weeknight braises start from; it freezes in the 500 ml a recipe asks for.",
  rating: 5,
  recipeServings: 8,
  recipeYieldQuantity: 2,
  yieldUnit: unit("litre"),
  recipeYield: "",
  prepTime: 15,
  performTime: 240,
  favourite: false,
  facets: { course: ["stock"], diet: ["gluten-free", "dairy-free"], mainIngredient: ["chicken"], method: ["stovetop", "pressure-cooker"] },
  tags: [tag("Basics"), tag("Freezer")],
  equipment: ["a large stockpot", "a fine sieve"],
  keeping: ["Makes about 2 litres.", "Keeps 4 days in the fridge or 6 months frozen."],
  notes: [
    {
      title: "Why wings",
      text: "Wings are mostly skin and joint, which is where the gelatine is. Frames or necks work as well; avoid breast meat, which gives flavour but no body.",
    },
  ],
  parts: [
    {
      name: "",
      ingredients: [
        ing(STOCK.wings, 1.5, "kilogram", "chicken wing"),
        ing(STOCK.onion, 1, null, "onion", { note: "halved, skin on" }),
        ing(STOCK.carrot, 2, null, "carrot", { note: "roughly chopped" }),
        ing(STOCK.celery, 2, null, "celery", { note: "stalks, roughly chopped" }),
        ing(STOCK.peppercorns, 1, "teaspoon", "black peppercorns", { fixed: true }),
        ing(STOCK.bay, 2, null, "bay leaf", { fixed: true }),
        ing(STOCK.thyme, 4, null, "thyme", { note: "sprigs" }),
        ing(STOCK.water, 3, "litre", "water", { note: "cold" }),
      ],
      steps: [
        formStep(STOCK.blanch, "Blanch the wings", [
          act("Put the chicken wings in the stockpot and cover them with cold water", { uses: [STOCK.wings] }),
          act("Bring the water to the boil"),
          act("Drain the wings, then rinse them and the pot", {
            notes: [
              { kind: "reason", text: "Blanching lifts off the grey scum that clouds a stock." },
              { kind: "alternative", text: "Skip it if clarity does not matter, and skim more often instead." },
            ],
          }),
        ]),
        // Left in words on purpose: a method may mix the two.
        step(
          STOCK.start,
          "Start the stock",
          "Return the chicken wings to the pot with the onion, carrot, celery, black peppercorns, bay leaf and thyme. Pour in the water and bring to a bare simmer over medium heat.",
          "Cold water and a slow start draw more out of the bones than a fast boil.",
          [STOCK.wings, STOCK.onion, STOCK.carrot, STOCK.celery, STOCK.peppercorns, STOCK.bay, STOCK.thyme, STOCK.water]
        ),
        formStep(STOCK.simmer, "Simmer gently", [
          act("Simmer the stock", {
            heat: "low",
            during: "uncovered, skimming now and then",
            until: "it tastes rich and the meat falls from the wings",
            time: "3 to 4 hours",
            wait: "active",
            notes: [
              { kind: "warning", text: "Do not let it boil: bubbles that break hard emulsify the fat and turn the stock cloudy." },
              { kind: "alternative", text: "In a pressure cooker, 1½ hours at high pressure does the same work." },
            ],
          }),
          act("top up with boiling water", { when: "If the wings poke out" }),
        ]),
        formStep(STOCK.strain, "Strain and chill", [
          act("Strain the stock through the sieve into a large bowl and discard the solids"),
          act("Cool the stock"),
          act("Refrigerate the stock", {
            time: "overnight",
            wait: "hands-off",
            notes: [{ kind: "expect", text: "It sets to a jelly when cold; that is the gelatine, and the sign of a good stock." }],
          }),
          act("Lift off the fat"),
        ]),
      ],
    },
  ],
};

export const chickenStock: DevRecipe = {
  input,
  createdDaysAgo: 40,
  updatedDaysAgo: 12,
  cooks: [cook(30, "Doubled it and froze eight tubs."), cook(12, "Frames from the butcher instead of wings; just as much body.")],
  image: "chickenStock.jpg",
  makesDefinition: "chicken stock",
  stepImages: [{ stepId: STOCK.strain, file: "chickenStock-strain.jpg" }],
};
