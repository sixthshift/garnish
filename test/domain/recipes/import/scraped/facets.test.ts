import { describe, expect, test } from "vitest";
import { facetsFromWords, wordKey } from "../../../../../src/domain/recipes/import/scraped/facets";
import { type FacetLayer, type Facets, noFacets } from "../../../../../src/domain/recipes/recipe";

/** One value on one layer, and nothing else. */
const only = (layer: FacetLayer, value: string): Facets => ({ ...noFacets(), [layer]: [value] });

/** Each value's words, by layer. Dinner is a meal, not a course. */
const WORDS: { [Layer in FacetLayer]?: Record<string, readonly string[]> } = {
  course: {
    main: ["Main", "Mains", "Main Course", "main courses", "Main Dish", "main dishes", "Entree", "Entrée", "Entrees"],
    soup: ["Soup", "Soups"],
    salad: ["Salad", "Salads"],
    side: ["Side", "Sides", "Side Dish", "side dishes"],
    starter: ["Starter", "Starters", "Appetiser", "Appetisers", "Appetizer", "Appetizers"],
    dessert: ["Dessert", "Desserts", "Sweets"],
    baking: ["Baking"],
    snack: ["Snack", "Snacks"],
    drink: ["Drink", "Drinks", "Beverage", "Beverages"],
    sauce: ["Sauce", "Sauces", "Dressing", "Dressings"],
    condiment: ["Condiment", "Condiments", "Preserve", "Preserves"],
    "spice-mix": ["Spice Mix", "Spice blend", "Marinade", "Marinades"],
    stock: ["Stock"],
  },
  meal: {
    breakfast: ["Breakfast", "Brunch"],
    lunch: ["Lunch"],
    dinner: ["Dinner", "Supper"],
  },
  cuisine: {
    australian: ["Australian", "Australia"],
    british: ["British"],
    french: ["French", "France"],
    italian: ["Italian", "Italy"],
    spanish: ["Spanish", "Spain"],
    greek: ["Greek", "Greece"],
    "eastern-european": ["Eastern European", "Polish", "Russian", "Ukrainian", "Hungarian"],
    "middle-eastern": ["Middle Eastern", "Lebanese", "Turkish", "Persian"],
    "north-african": ["North African", "Moroccan"],
    american: ["American"],
    "latin-american": ["Latin American", "Mexican", "Mexico", "Brazilian", "Peruvian"],
    indian: ["Indian", "India"],
    "sri-lankan": ["Sri Lankan", "Sri Lanka"],
    chinese: ["Chinese", "China"],
    japanese: ["Japanese", "Japan"],
    korean: ["Korean", "Korea"],
    thai: ["Thai", "Thailand"],
    vietnamese: ["Vietnamese", "Vietnam"],
    "southeast-asian": ["Southeast Asian", "South-East Asian", "Malaysian", "Indonesian", "Filipino"],
  },
  diet: {
    vegetarian: ["Vegetarian", "https://schema.org/VegetarianDiet"],
    vegan: ["Vegan", "http://schema.org/VeganDiet"],
    pescatarian: ["Pescatarian", "Pescetarian"],
    "gluten-free": ["Gluten Free", "gluten-free", "GlutenFreeDiet"],
    "dairy-free": ["Dairy-Free"],
    "nut-free": ["Nut free"],
  },
  mainIngredient: {
    chicken: ["Chicken"],
    beef: ["Beef"],
    lamb: ["Lamb"],
    pork: ["Pork"],
    fish: ["Fish"],
    seafood: ["Seafood"],
    tofu: ["Tofu"],
    pasta: ["Pasta", "Noodles"],
  },
  method: {
    stovetop: ["Stovetop", "Stove top"],
    bbq: ["BBQ", "Barbecue", "Barbeque"],
    "slow-cooker": ["Slow Cooker", "Crockpot", "Crock-Pot"],
    "pressure-cooker": ["Pressure Cooker", "Instant Pot"],
    "air-fryer": ["Air Fryer", "Airfryer"],
    "no-cook": ["No-Cook"],
  },
  season: {
    summer: ["Summer"],
    autumn: ["Autumn", "Fall"],
    winter: ["Winter"],
    spring: ["Spring"],
  },
};

describe("facetsFromWords (M49.5)", () => {
  test.each(Object.entries(WORDS))("every word for a %s, as a source would spell it", (layer, values) => {
    for (const [value, words] of Object.entries(values)) {
      for (const word of words) expect.soft(facetsFromWords([word]), word).toEqual(only(layer as FacetLayer, value));
    }
  });

  test("case, accents and punctuation do not matter", () => {
    for (const word of ["MAIN COURSE", "main-course", "  Main   Course! ", "main_course", "ENTRÉE"]) {
      expect(facetsFromWords([word])).toEqual(only("course", "main"));
    }
  });

  const UNKNOWN = [
    "Asian", // too broad: Chinese, Thai, Indian and Japanese are all Asian
    "Lactose free",
    "https://schema.org/LowLactoseDiet",
    "https://schema.org/HalalDiet",
    "Easy",
    "Quick dinner", // matched whole, never word by word
    "Chicken thighs",
    "Baked",
    "Eggs",
    "Rice",
    "Oven",
    "Asian-inspired",
    "",
  ];
  test("a word too broad, or that no layer has, says nothing", () => {
    for (const word of UNKNOWN) expect.soft(facetsFromWords([word]), word).toEqual(noFacets());
  });

  test("many words, each layer a set in its list's order, once each", () => {
    expect(facetsFromWords(["Dinner", "Thai", "Mains, Salad", "Main Course", "Vegetarian", "Easy", "Vietnamese"])).toEqual({
      ...noFacets(),
      course: ["main", "salad"],
      meal: ["dinner"],
      cuisine: ["thai", "vietnamese"],
      diet: ["vegetarian"],
    });
  });
});

describe("wordKey", () => {
  test("a word's key", () => {
    expect(wordKey("Entrée")).toBe("entree");
    expect(wordKey("https://schema.org/GlutenFreeDiet")).toBe("glutenfreediet");
    expect(wordKey(" Gluten-Free ")).toBe("gluten free");
  });
});

test("grill says nothing of the method: the barbecue to an American page, the oven's grill to an Australian one", () => {
  expect(facetsFromWords(["Grill", "grilling"]).method).toEqual([]);
});
