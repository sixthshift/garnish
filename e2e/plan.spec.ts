// A recipe planned for the week and the week sent to the shopping list: the
// plan, its search, and the list's aggregation into aisles.
import { createRecipe, expect, test, unique } from "./fixtures";

test("a planned week becomes a shopping list sorted into aisles", async ({ page, open }) => {
  const name = unique("Plan Dal");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["200 g red lentils", "1 onion"], steps: ["Simmer."] });

  // Monday, so the spec does not depend on what day it runs.
  await open("/plan");
  await page
    .getByRole("list", { name: /^Week of/ })
    .getByRole("button", { name: /^Add to Monday/ })
    .click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "Dinner" }).click();
  await sheet.getByRole("combobox", { name: "Search recipes, or type a note" }).fill(name);
  await sheet.getByRole("option", { name }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();

  const week = page.getByRole("list", { name: /^Week of/ });
  await expect(week.getByRole("link", { name })).toBeVisible();

  await page.getByRole("button", { name: "Add this week to the shopping list" }).click();
  await expect(page.getByRole("status").filter({ hasText: "items added" })).toBeVisible();

  await open("/shopping");
  await expect(page.getByRole("region", { name: "Pantry" }).getByRole("checkbox", { name: "200 g red lentils" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Fruit & veg" }).getByRole("checkbox", { name: "1 onion" })).toBeVisible();

  // A tick moves the line into the trolley, and is stored, not just drawn: it is still there after a cold reload.
  await page.getByRole("checkbox", { name: "1 onion" }).click();
  await expect(page.getByRole("region", { name: "Fruit & veg" }).getByRole("checkbox", { name: "1 onion" })).toHaveCount(0);
  const trolley = page.getByRole("dialog", { name: "In the trolley" });
  await page.getByRole("button", { name: /in the trolley/ }).click();
  await expect(trolley.getByRole("checkbox", { name: "1 onion" })).toBeChecked();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /in the trolley/ }).click();
  await expect(trolley.getByRole("checkbox", { name: "1 onion" })).toBeChecked();
});

test("the list shows each planned dish its own share of an ingredient they share, and one tick is for both", async ({ page, open }) => {
  const dal = unique("Meal Dal");
  const soup = unique("Meal Soup");
  await createRecipe(page, open, { name: dal, servings: 4, ingredients: ["200 g red lentils", "1 onion"], steps: ["Simmer."] });
  await createRecipe(page, open, { name: soup, servings: 4, ingredients: ["100 g red lentils", "1 carrot"], steps: ["Simmer."] });

  await open("/plan");
  for (const [day, name] of [
    ["Monday", dal],
    ["Tuesday", soup],
  ] as const) {
    await page
      .getByRole("list", { name: /^Week of/ })
      .getByRole("button", { name: new RegExp(`^Add to ${day}`) })
      .click();
    const sheet = page.getByRole("dialog");
    await sheet.getByRole("combobox", { name: "Search recipes, or type a note" }).fill(name);
    await sheet.getByRole("option", { name }).click();
    await sheet.getByRole("button", { name: "Done" }).click();
    await expect(sheet).toBeHidden();
  }
  await page.getByRole("button", { name: "Add this week to the shopping list" }).click();
  await expect(page.getByRole("status").filter({ hasText: "items added" })).toBeVisible();

  await open("/shopping");
  // By aisle, the lentils are one line, and behind its amount is each dish that asked, a link with its own share.
  const lentils = page.getByRole("region", { name: "Pantry" }).getByTestId("shopping-row").filter({ hasText: "Red lentils" });
  await lentils.getByRole("button", { name: /more about Red lentils/ }).click();
  await expect(lentils.getByRole("listitem").filter({ hasText: dal })).toContainText("200 g");
  await expect(lentils.getByRole("listitem").filter({ hasText: soup })).toContainText("100 g");
  await expect(lentils.getByRole("link", { name: dal })).toBeVisible();

  // By meal, the soup's card has its own share, and not the dal's onion.
  await page.getByRole("radio", { name: "Meal", exact: true }).click();
  const cardOf = async (name: string) => {
    const card = page.getByRole("region", { name });
    const head = card.getByRole("button", { name: new RegExp(`^${name}`) });
    if ((await head.getAttribute("aria-expanded")) === "false") await head.click();
    return { card, head };
  };
  const ofSoup = await cardOf(soup);
  const ofDal = await cardOf(dal);
  await expect(ofSoup.card.getByTestId("shopping-row")).toHaveCount(2);
  await expect(ofSoup.card.getByTestId("shopping-row").filter({ hasText: "Red lentils" })).toContainText("100 g");

  // Ticking the shared definition ticks it for both.
  await ofSoup.card.getByRole("checkbox", { name: /red lentils/ }).click();
  await expect(ofSoup.head).toContainText("1 to buy");
  await expect(ofDal.head).toContainText("1 to buy");
});

test("a line is rounded up to the sizes its ingredient is sold in, and its dish links back to the recipe", async ({ page, open }) => {
  const name = unique("Pack Bake");
  // Butter comes in 250 g and 500 g from the starter sizes.
  await createRecipe(page, open, { name, servings: 4, ingredients: ["150 g butter", "300 g red lentils"], steps: ["Bake."] });

  await open("/plan");
  await page
    .getByRole("list", { name: /^Week of/ })
    .getByRole("button", { name: /^Add to Wednesday/ })
    .click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("combobox", { name: "Search recipes, or type a note" }).fill(name);
  await sheet.getByRole("option", { name }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();
  await page.getByRole("button", { name: "Add this week to the shopping list" }).click();
  await expect(page.getByRole("status").filter({ hasText: "items added" })).toBeVisible();

  await open("/shopping");
  const butter = page
    .getByRole("region", { name: "Dairy & eggs" })
    .getByTestId("shopping-row")
    .filter({ hasText: /^Butter(\d+ × )?(250|500) g/ });
  await expect(butter).toBeVisible();

  // Behind its amount, the dish is a link to its recipe.
  await butter.getByRole("button", { name: /more about Butter/ }).click();
  await butter.getByRole("link", { name: new RegExp(`^${name}`) }).click();
  await expect(page).toHaveURL(/\/recipes\/pack-bake-/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
});
