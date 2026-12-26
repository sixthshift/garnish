// The house style with a model: a page imported through its Review and
// saved as a form, the recipe page drawing it, and Restore bringing the
// author's steps back. The model and the web page are this spec's own server,
// so nothing leaves the machine and no real model is asked.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { Page } from "@playwright/test";
import { createRecipe, expect, test, unique } from "./fixtures";
import { MODEL_BASE_URL } from "./playwright.config";

test.use({ baseURL: MODEL_BASE_URL });

const PROVE = "Leave the dough on the bench for 12 to 18 hours.";
const BAKE = "Bake in a Dutch oven for 30 minutes. Be careful, the pot is very hot. Keeps for 3 days.";

/** The form a good model fills for that loaf; it answers an import, a restyle and a reading alike, its one line read and nothing lost. */
const REPLY = {
  findings: [],
  equipment: ["a Dutch oven"],
  keeping: ["Keeps for 3 days."],
  parts: [
    {
      name: "",
      ingredients: [
        {
          id: 1,
          line: 1,
          text: "500 g plain flour",
          amount: 500,
          amountMax: 0,
          unit: "gram",
          ingredient: "plain flour",
          isNew: true,
          note: "",
          alternatives: [{ items: [{ amount: 0, unit: "", ingredient: "spelt flour", isNew: true }], note: "" }],
        },
      ],
      steps: [
        { title: "Prove the dough", actions: [{ say: "Leave the dough on the bench", time: "12 to 18 hours", wait: "hands-off", uses: [{ id: 1, line: 1 }] }] },
        {
          title: "Bake the loaf",
          actions: [{ say: "Bake in the Dutch oven", time: "30 minutes", notes: [{ kind: "warning", text: "Be careful, the pot is very hot" }] }],
        },
      ],
    },
  ],
};

let servers: Server[] = [];
/** The questions about a recipe called "Held", which get no answer, and how many of them were called off. */
let held: { asked: string[]; calledOff: number };
let web = "";
/** The fake model's address, typed into Settings › AI model. */
let endpoint = "";

/** Starts it on a free port, and answers with its address. */
const listen = (server: Server) =>
  new Promise<string>((resolve) => server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`)));

test.beforeAll(async () => {
  held = { asked: [], calledOff: 0 };
  const model = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    if (body.includes("Held loaf") || (body.includes('"restyle"') && body.includes("held flour"))) {
      held.asked.push(JSON.parse(body).response_format.json_schema.name);
      response.on("close", () => {
        held.calledOff += 1;
      });
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    const models = { data: [{ id: "fake" }] };
    response.end(JSON.stringify(request.url?.endsWith("/models") ? models : { choices: [{ message: { content: JSON.stringify(REPLY) } }] }));
  });
  const pages = createServer((request, response) => {
    const name = new URL(request.url ?? "/", "http://localhost").searchParams.get("name");
    const recipe = {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name,
      recipeYield: "4",
      recipeIngredient: [name?.startsWith("Slow") ? "500 g plain flour" : "500 g held flour"],
      recipeInstructions: [PROVE, BAKE].map((text) => ({ "@type": "HowToStep", text })),
    };
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(`<!doctype html><title>Loaf</title><script type="application/ld+json">${JSON.stringify(recipe)}</script><h1>Loaf</h1>`);
  });
  servers = [model, pages];
  endpoint = await listen(model);
  web = await listen(pages);
});

test.afterAll(async () => {
  for (const server of servers) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

/**
 * The household sets the provider up in Settings › AI model — the spec's fake
 * model and a made-up key, typed in the page — and chooses the one model every
 * feature asks. When another test already has, Change puts the form back.
 */
async function setUpTheModel(page: Page, open: (path: string) => Promise<void>) {
  await open("/settings?section=ai");
  await expect(page.getByRole("heading", { name: "Provider" })).toBeVisible();
  const change = page.getByRole("button", { name: "Change", exact: true });
  if (await change.isVisible()) await change.click();
  await page.getByRole("textbox", { name: "Endpoint" }).fill(endpoint);
  await page.getByLabel("API key").fill("a-made-up-key-7k3q");
  await page.getByRole("button", { name: "Connect", exact: true }).click();
  // The key is never shown back: only that one is set, and how it ends.
  await expect(page.getByText("Set, ending in 7k3q")).toBeAttached();
  await expect(page.getByText("a-made-up-key")).toHaveCount(0);
  await expect(page.getByText("Connected", { exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Model for every feature" }).click();
  await page.getByRole("option", { name: "fake" }).click();
  await expect(page.getByRole("combobox", { name: "Model for every feature" })).toContainText("fake");
}

test("a Style page whose recipe was changed elsewhere is refused, and run again over the recipe as it is now", async ({ page, open, context }) => {
  await setUpTheModel(page, open);

  const name = unique("Changed loaf");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["500 g plain flour"], steps: [PROVE, BAKE] });
  const recipe = new URL(page.url()).pathname;

  await page.getByRole("button", { name: "Recipe actions" }).click();
  await page.getByRole("menuitem", { name: "Restyle steps" }).click();
  await expect(page.getByRole("region", { name: "In your house style" })).toBeVisible();

  // Someone else saves the recipe while this page is open.
  const other = await context.newPage();
  await other.goto(`${recipe}/edit`);
  await other.getByRole("textbox", { name: "Name", exact: true }).fill(`${name} again`);
  await other.getByRole("button", { name: /^Save/ }).click();
  await expect(other.getByRole("heading", { level: 1, name: `${name} again` })).toBeVisible();
  await other.close();

  await page.getByRole("button", { name: "Save in house style" }).click();
  await expect(page.getByText("This recipe changed elsewhere — reload")).toBeVisible();
  await page.getByRole("button", { name: "Run it again" }).click();
  await expect(page.getByRole("region", { name: "In your house style" })).toBeVisible();
  await page.getByRole("button", { name: "Save in house style" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `${name} again` })).toBeVisible();
});

test("an import is saved in the house style, drawn as a form, and restored to the author's steps", async ({ page, open }) => {
  await setUpTheModel(page, open);

  const name = unique("Slow loaf");
  await open("/recipes/new");
  await page.getByRole("textbox", { name: "Import from a web page" }).fill(`${web}/loaf?name=${encodeURIComponent(name)}`);
  await page.getByRole("button", { name: "Import", exact: true }).click();

  // Review, the one stop before saving: the author's words in one version, the form in the other, as the recipe page will draw it.
  const house = page.getByRole("region", { name: "In your house style" });
  await expect(house.getByRole("note")).toHaveText("Start ahead: leave the dough on the bench, 12–18 hours.");
  await expect(house).toContainText("You'll need: a Dutch oven");
  await expect(house.getByRole("listitem").filter({ hasText: /^Warning: Be careful, the pot is very hot\.$/ })).toBeVisible();
  await expect(house.getByRole("region", { name: "Keeping" })).toContainText("Keeps for 3 days.");
  // What the author says can be used instead is on its ingredient, at the same amount.
  await expect(house).toContainText("or 500 g spelt flour");
  await expect(house).not.toContainText("to check");
  await expect(page.getByRole("region", { name: "As written" })).toContainText(PROVE);
  // To the editor for the name and back: the form is still there.
  await page.getByRole("button", { name: "Edit details" }).click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(`${name} loaf`);
  await page.getByRole("button", { name: "Done", exact: true }).first().click();
  await expect(house).toContainText("You'll need: a Dutch oven");
  // An amount put right in the finished recipe: the author's side keeps the page's, and the form is not filled again.
  await house.getByRole("button", { name: "Edit 500 g plain flour" }).click();
  const line = page.getByRole("dialog", { name: "Edit ingredient" });
  await line.getByRole("textbox", { name: /quantity/i }).fill("550");
  await line.getByRole("button", { name: "Save" }).click();
  await expect(house.getByRole("button", { name: "Edit 550 g plain flour" })).toBeVisible();
  await expect(page.getByRole("region", { name: "As written" })).toContainText("500 g plain flour");
  await page.getByRole("button", { name: "Save recipe" }).click();

  // The recipe page draws the same form.
  await expect(page.getByRole("heading", { level: 1, name: `${name} loaf` })).toBeVisible();
  await expect(page.getByRole("list", { name: "Ingredients", exact: true }).first()).toContainText("550");
  await expect(page.getByTestId("ingredient-alternatives").first()).toHaveText("or 550 g spelt flour");
  await page.getByRole("tab", { name: /^Method/ }).click();
  await expect(page.getByRole("note")).toContainText("Start ahead: leave the dough on the bench, 12–18 hours.");
  await expect(page.getByText("Be careful, the pot is very hot.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Keeping" })).toBeVisible();

  // Restyled again, the same answer has nothing new to say, and Restore is there.
  await page.getByRole("button", { name: "Recipe actions" }).click();
  await page.getByRole("menuitem", { name: "Restyle steps" }).click();
  await expect(page.getByText("The house style changes nothing here.")).toBeVisible();
  await page.getByRole("button", { name: "Restore original steps" }).click();
  await page.getByRole("button", { name: "Restore", exact: true }).click();

  await expect(page.getByRole("heading", { level: 1, name: `${name} loaf` })).toBeVisible();
  await page.getByRole("tab", { name: /^Method/ }).click();
  await expect(page.getByText(PROVE)).toBeVisible();
  await expect(page.getByText(BAKE)).toBeVisible();
  await expect(page.getByRole("note")).toHaveCount(0);
  await expect(page.getByText("You'll need:")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Keeping" })).toHaveCount(0);
});

test("Skip and Back call off the questions nobody waits for, so a provider that answers one at a time is free for the next", async ({ page, open }) => {
  await setUpTheModel(page, open);
  await open("/recipes/new");
  await page.getByRole("textbox", { name: "Import from a web page" }).fill(`${web}/loaf?name=${encodeURIComponent(unique("Held loaf"))}`);
  await page.getByRole("button", { name: "Import", exact: true }).click();
  // The recipe gets no answer; Skip ends the wait and the question, and Review opens on the author's words with nothing more asked.
  await expect.poll(() => held.asked).toEqual(["interpret"]);
  await page.getByRole("button", { name: /^Skip/ }).click();
  await expect.poll(() => held.calledOff).toBe(1);
  await expect(page.getByRole("button", { name: "Save as written" })).toBeEnabled();
  await expect(page.getByText(PROVE)).toBeVisible();

  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Discard" }).click();

  // Back, while the next one is read, ends its question too.
  await page.getByRole("textbox", { name: "Import from a web page" }).fill(`${web}/loaf?name=${encodeURIComponent(unique("Held loaf"))}`);
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await expect.poll(() => held.asked).toEqual(["interpret", "interpret"]);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect.poll(() => held.calledOff).toBe(2);
});
