// An import's lines in the household's terms, on lines from the library's own sources.
import { describe, expect, test } from "vitest";
import { houseLines, metricText, splitCombined, splitEach } from "../../../../src/domain/recipes/import/houseLines";

describe("metricText", () => {
  test("an imperial amount with no metric twin is converted, rounded as a cook would", () => {
    expect(metricText("3 pounds beef chuck (cut into large chunks)")).toBe("1.4 kg beef chuck (cut into large chunks)");
    expect(metricText("1½ lb boneless, skinless chicken thighs")).toBe("680 g boneless, skinless chicken thighs");
    expect(metricText("1 pound daikon")).toBe("450 g daikon");
    expect(metricText("4 (6-ounce) boneless skinless chicken breasts")).toBe("4 (170 g) boneless skinless chicken breasts");
    expect(metricText("1/2 oz dried mushrooms")).toBe("15 g dried mushrooms");
    expect(metricText("8 fl oz milk")).toBe("240 ml milk");
  });

  test("sizes and oven temperatures in a method are converted too, and a range converts both ends", () => {
    expect(metricText("cut into ¼-inch thick slices, with each slice quartered")).toBe("cut into 6 mm thick slices, with each slice quartered");
    expect(metricText("Arrange the cookies 3 inches apart.")).toBe("Arrange the cookies 7.5 cm apart.");
    expect(metricText("cut into 2-inch pieces")).toBe("cut into 5 cm pieces");
    expect(metricText("Preheat the oven to 325°F.")).toBe("Preheat the oven to 163°C.");
    expect(metricText("Bake at 425 degrees F")).toBe("Bake at 218°C");
    expect(metricText("1.2 - 1.5 lb chicken breasts")).toBe("540–680 g chicken breasts");
  });

  test("a size converts every side, and a count of tins is no side", () => {
    expect(metricText("Grease a 9x13-inch pan.")).toBe("Grease a 23 x 33 cm pan.");
    expect(metricText("a 9-by-13-inch dish")).toBe("a 23 x 33 cm dish");
    expect(metricText('a 9" x 5" loaf tin')).toBe("a 23 x 12.5 cm loaf tin");
    expect(metricText("a 9 x 5 x 3 inch tin")).toBe("a 23 x 12.5 x 7.5 cm tin");
    expect(metricText("Grease 2 x 8-inch cake tins.")).toBe("Grease 2 x 20.5 cm cake tins.");
    expect(metricText("9x13-inch (23x33 cm) pan")).toBe("9x13-inch (23x33 cm) pan");
  });

  test("pounds and ounces are one amount, a choice converts both, and a mixed number is read whole", () => {
    expect(metricText("1 lb 2 oz beef mince")).toBe("510 g beef mince");
    expect(metricText("a 2- to 3-quart saucepan")).toBe("a 1.9–2.8 l saucepan");
    expect(metricText("one 8- or 9-inch tin")).toBe("one 20.5 or 23 cm tin");
    expect(metricText("8 oz. pasta")).toBe("230 g pasta");
    expect(metricText("Add 8 oz. Stir.")).toBe("Add 230 g. Stir.");
    expect(metricText("1 package (1/4 ounce) dried yeast")).toBe("1 package (7 g) dried yeast");
    expect(metricText("two 9″ round tins")).toBe("two 23 cm round tins");
    expect(metricText('say "add 2" and stop')).toBe('say "add 2" and stop');
    expect(metricText("2-3/4 inch dice")).toBe("7 cm dice");
    expect(metricText("Cut 4 - 3/4-inch slices")).toBe("Cut 4 - 19 mm slices");
  });

  test("a temperature is one without its degree sign, and a change of one is not a temperature", () => {
    expect(metricText("Bake at 350F.")).toBe("Bake at 177°C.");
    expect(metricText("Lower the oven by 25°F.")).toBe("Lower the oven by 14°C.");
    expect(metricText("Lower the oven by 25F.")).toBe("Lower the oven by 14°C.");
    expect(metricText("Bake at 350F (180C).")).toBe("Bake at 350F (180C).");
  });

  test("an amount beside its metric twin is left for the house style, which keeps the metric one", () => {
    for (const line of [
      "450 g flank steak (sliced into ¼-inch/6mm thick pieces)",
      "100g / 3.5 oz pork mince",
      "2 carrots (6.7 oz, 190 g)",
      "Preheat the oven to 163°C (325°F).",
      "600-750g / 1.2 - 1.5 lb chicken breasts",
    ])
      expect(metricText(line)).toBe(line);
  });

  test("what is already metric, or not a measure at all, is untouched, and a second run changes nothing", () => {
    for (const line of ["2 cups water", "1 tbsp fish sauce", "Simmer for 90 minutes.", "2 and 1/4 cups (281g) all-purpose flour", "salt, to taste"])
      expect(metricText(line)).toBe(line);
    const once = metricText("3 pounds beef chuck, cut into 2-inch pieces");
    expect(metricText(once)).toBe(once);
  });
});

describe("splitCombined", () => {
  test("two ingredients joined by + are two lines, the note after the second said of both", () => {
    expect(splitCombined("1 large egg + 1 egg yolk, at room temperature")).toEqual(["1 large egg, at room temperature", "1 egg yolk, at room temperature"]);
    expect(splitCombined("2 tsp cornflour plus 2 tbsp water")).toEqual(["2 tsp cornflour", "2 tbsp water"]);
  });

  test("one amount said in two measures is one line, and so is more of the same ingredient for the tin", () => {
    for (const line of [
      "1 cup plus 2 tablespoons all-purpose flour",
      "1/4 cup + 1 teaspoon olive oil",
      "1 cup (240 ml) plus 2 tbsp water",
      "1 stick + 2 tbsp butter",
      "1 cup flour plus 2 tablespoons",
      "1 cup flour, plus 1/4 cup for dusting",
    ])
      expect(splitCombined(line)).toEqual([line]);
  });

  test("ingredients given one amount each are a line each, and anything but a list of names is left", () => {
    expect(splitEach("1/2 tsp EACH salt and baking soda")).toEqual(["1/2 tsp salt", "1/2 tsp baking soda"]);
    expect(splitEach("1 cup each: carrots, celery and onion, diced")).toEqual(["1 cup carrots, diced", "1 cup celery, diced", "1 cup onion, diced"]);
    expect(splitEach("a pinch each of salt and pepper")).toEqual(["a pinch salt", "a pinch pepper"]);
    for (const line of [
      "4 chicken breasts, each cut in two and trimmed",
      "2 carrots each peeled and diced",
      "1/4 cup each soy sauce or tamari and water",
      "salt and pepper",
    ])
      expect(splitEach(line)).toEqual([line]);
  });

  test("one amount, or a + with no amount after it, stays one line", () => {
    for (const line of ["2 and 1/4 cups (281g) all-purpose flour", "salt + pepper", "1 tsp ginger + garlic paste", "1 egg"])
      expect(splitCombined(line)).toEqual([line]);
  });
});

test("houseLines splits and converts every line, and converts every step", () => {
  const recipe = houseLines({
    name: "Cookies",
    description: "",
    image: null,
    servings: null,
    yieldText: "",
    prepMinutes: null,
    cookMinutes: null,
    tags: [],
    facets: {},
    parts: [{ name: "", ingredients: ["1 large egg + 1 egg yolk", "4 oz chocolate"], steps: ["Heat the oven to 325°F.", "Space them 3 inches apart."] }],
  } as never);
  expect(recipe.parts[0]).toEqual({
    name: "",
    ingredients: ["1 large egg", "1 egg yolk", "110 g chocolate"],
    steps: ["Heat the oven to 163°C.", "Space them 7.5 cm apart."],
  });
});
