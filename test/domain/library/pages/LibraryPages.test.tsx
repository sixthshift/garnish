// The library's two pages through the real route tree: the shelves and the
// search, and an entry with its cut map and the household's recipes made with
// it, matched through the household's definitions.
import { expect, test, vi } from "vitest";
import { listDefinitions } from "../../../../src/api/rpc/ingredientDefinitions";
import { setDefinitionLink } from "../../../../src/api/rpc/library";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { byLetter } from "../../../../src/domain/library/components/desktop/DesktopLibrary";
import { MAPS } from "../../../../src/domain/library/components/diagrams/Diagram";
import { CONTENTS, library, loadEntry, PARTS, sectionsOf } from "../../../../src/domain/library/library";
import type { RecipeInput } from "../../../../src/domain/recipes/recipe";
import { renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/ingredientDefinitions", local);
vi.mock("../../../../src/api/rpc/library", local);

useTempDataDir();

const recipeWith = (name: string, definition: string) =>
  callServerFn(createRecipe, {
    name,
    parts: [{ name: "", ingredients: [{ quantity: 500, definition: { id: crypto.randomUUID(), name: definition } }], steps: [{ text: "Cook it." }] }],
  } as RecipeInput);

test("the library: its shelves, and a search across every entry", async () => {
  const html = await renderRoute("/library");
  expect(html).toContain("A cook&#x27;s education</h1>");
  for (const shelf of ["Ingredients", "Techniques", "Equipment", "Reference", "Glossary"]) expect(html).toContain(`>${shelf}</`);
  expect(html).toContain('href="/library/meat"');
  expect(html).toContain('href="/library/braising"');

  const found = await renderRoute("/library?q=gravy");
  expect(found).toContain('href="/library/beef-shin"');
  expect(found).not.toContain('href="/library/braising"');
});

test("every cut of a family with a map is on it, as a numbered part or in its key, named and shaded as the family groups it", () => {
  for (const family of library.all) {
    if (family.kind !== "family" || !family.diagram) continue;
    const map = MAPS[family.diagram];
    const linked = [...map.parts.flatMap((part) => (part.slug ? [{ slug: part.slug, name: part.name }] : [])), ...map.asides];
    expect(linked.map((cut) => cut.slug).sort()).toEqual(
      library
        .children(family.slug)
        .map((entry) => entry.slug)
        .sort()
    );
    for (const cut of linked) expect(library.get(cut.slug)?.name).toBe(cut.name);
    const tone = { "Fast and hot": "fast", Roast: "roast", "Low and slow": "slow" } as const;
    for (const part of map.parts) {
      expect(map.trace.regions[part.region], part.region).toBeTruthy();
      for (const mark of part.marks ?? [part.region]) expect(map.trace.marks[mark], mark).toBeTruthy();
      const group = family.groups?.find((g) => part.slug && g.members.includes(part.slug));
      if (group) expect(tone[group.title as keyof typeof tone], part.name).toBe(part.tone);
    }
  }
  expect(Object.keys(MAPS).sort()).toEqual(["beef-cuts", "lamb-cuts", "pork-cuts"]);
});

test("a family draws its cut map, each cut a link, and lists the recipes made with any of its cuts", async () => {
  await recipeWith("Ragu", "chuck steak");
  await recipeWith("Osso buco", "gravy beef");
  await recipeWith("Lemon tart", "lemon");
  const html = await renderRoute("/library/beef");
  expect(html).toContain(">Beef</h1>");
  expect(html).toContain("<title>The cuts of beef</title>");
  for (const cut of library.children("beef")) expect(html).toContain(`href="/library/${cut.slug}"`);
  expect(html).toContain("Your recipes");
  expect(html).toContain("Ragu");
  expect(html).toContain("Osso buco");
  expect(html).not.toContain("Lemon tart");
});

test("a cut marks itself on its family's map, says what else it is called, and finds only its own recipes", async () => {
  await recipeWith("Ragu", "chuck steak");
  await recipeWith("Osso buco", "gravy beef");
  const html = await renderRoute("/library/beef-shin");
  expect(html).toContain(">Shin</h1>");
  // On the map only Shin is the page (the nav marks Library as well).
  const marked = [...html.matchAll(/<a [^>]*aria-label="([^"]+)"[^>]*aria-current="page"|<a [^>]*aria-current="page"[^>]*aria-label="([^"]+)"/g)].map(
    (m) => m[1] ?? m[2]
  );
  expect(marked).toEqual(["Shin"]);
  expect(html.replaceAll("<!-- -->", "")).toContain("Also called</span> gravy beef");
  expect(html).toContain("Made with gravy beef");
  expect(html).toContain("Osso buco");
  expect(html).not.toContain("Ragu");
  expect(html).toContain('href="/library/meat"');
});

test("an ingredient the household linked by hand counts for the entry it chose, and not for the one its name found", async () => {
  await recipeWith("Stew", "stewing steak");
  await recipeWith("Osso buco", "gravy beef");
  const definitions = await callServerFn(listDefinitions, {});
  const id = (name: string) => definitions.find((definition) => definition.name === name)!.id;
  await callServerFn(setDefinitionLink, { definitionId: id("stewing steak"), link: { by: "entry", entry: "beef-shin" } });
  await callServerFn(setDefinitionLink, { definitionId: id("gravy beef"), link: { by: "none" } });
  const html = await renderRoute("/library/beef-shin");
  expect(html).toContain("Made with stewing steak");
  expect(html).toContain("Stew");
  expect(html).not.toContain("Osso buco");
});

test("an entry that is not an ingredient has no recipes to list; one no ingredient matches says so", async () => {
  expect(await renderRoute("/library/braising")).not.toContain("Your recipes");
  expect(await renderRoute("/library/roma-tomato")).toContain("None of your ingredients match this yet.");
});

test("a lesson ends with the recipes that put it into practice, each with what it shows, its ingredients and its steps", async () => {
  const html = await renderRoute("/library/braising");
  expect(html).toContain("Practice</h2>");
  expect(html).toContain("Beef shin in red wine");
  // The amount in its own column, the definition beside it, the preparation after.
  expect(html.replaceAll("<!-- -->", "")).toMatch(/>1\.5 kg<\/td><td[^>]*>beef shin<span[^>]*>, cut into 5 cm pieces<\/span>/);
  expect(html.indexOf("Beef shin in red wine")).toBeLessThan(html.indexOf('id="sources"'));
  expect(await renderRoute("/library/fond")).not.toContain("Practice</h2>");
});

test("an unknown entry is not found", async () => {
  expect(await renderRoute("/library/no-such-thing")).toContain(">Not found</h1>");
});

test("a desktop's library opens on the contents: the sixteen chapters as tiles under their parts, each opening its page", async () => {
  const html = await renderRoute("/library", "desktop");
  expect(html).toContain("A cook&#x27;s education</h1>");
  expect(html).toContain("Begin here");
  for (const part of PARTS) expect(html).toContain(`>${part.title}</h2>`);
  expect(html).toContain("16 lessons");
  expect(html).not.toContain('role="progressbar"');
  for (const chapter of CONTENTS) expect(html).toContain(`href="/library/chapters/${chapter.slug}"`);
  expect(html.indexOf("How cooking works")).toBeLessThan(html.indexOf("Food safety"));
});

test("the phone's library lists the chapters under their parts, after where to begin", async () => {
  const html = await renderRoute("/library");
  expect(html.indexOf("Begin here")).toBeLessThan(html.indexOf(">Foundations</h2>"));
  expect(html).toContain('href="/library/chapters/how-cooking-works"');
  expect(html).toContain("for looking up");
});

test("a chapter's page: its articles by what they are, each linked with its line", async () => {
  for (const layout of ["mobile", "desktop"] as const) {
    const html = await renderRoute("/library/chapters/heat-and-its-methods", layout);
    expect(html).toContain("Heat and its methods</h1>");
    expect(html.indexOf(">Theory</h2>")).toBeLessThan(html.indexOf(">Techniques</h2>"));
    expect(html.indexOf(">Techniques</h2>")).toBeLessThan(html.indexOf(">Terms</h2>"));
    expect(html).toContain('href="/library/braising"');
    expect(html).toContain(library.get("braising")?.summary);
    expect(html).toContain('href="/library/stewing"');
    expect(html).not.toContain("(to come)");
  }
  const desktop = await renderRoute("/library/chapters/meat", "desktop");
  // A written family lists what it holds; the chapters to step to sit beside.
  expect(desktop).toContain("Chuck, Rib");
  expect(desktop).toMatch(/aria-current="page"[^>]*href="\/library\/chapters\/meat"|href="\/library\/chapters\/meat"[^>]*aria-current="page"/);
});

test("an unknown chapter is not found", async () => {
  expect(await renderRoute("/library/chapters/no-such-chapter")).toContain(">Not found</h1>");
});

test("a desktop's A to Z: every entry under its letter, the letters to jump by", async () => {
  const html = await renderRoute("/library?view=az", "desktop");
  expect(html).toContain("Everything, A to Z");
  for (const entry of library.all) expect(html).toContain(`href="/library/${entry.slug}"`);
  expect(html).toContain('href="#letter-b"');
  expect(html).toContain('id="letter-b"');
  // Beef sits under B, after Barramundi would and before Braising.
  expect(html.indexOf(">Beef<")).toBeLessThan(html.indexOf(">Braising<"));
});

test("letters file every entry once, digits under # first", () => {
  const letters = byLetter([
    ...library.all.slice(0, 3),
    { slug: "x", kind: "term", name: "00 flour", summary: "s", body: "b", sources: [{ work: "mcgee" }] },
    { slug: "y", kind: "term", name: "Éclair", summary: "s", body: "b", sources: [{ work: "mcgee" }] },
  ]);
  expect(letters[0]?.[0]).toBe("#");
  expect(letters.flatMap(([, entries]) => entries)).toHaveLength(5);
  expect(letters.find(([letter]) => letter === "E")?.[1].map((entry) => entry.name)).toContain("Éclair");
});

test("a desktop's entry: the drawing large with the cut lit, then a standard article with what it points to beside, its recipes as photos", async () => {
  await recipeWith("Ragu", "chuck steak");
  const html = await renderRoute("/library/beef-chuck", "desktop");
  expect(html).toContain(">Chuck</h1>");
  expect(html).toContain("Also called");
  // The article's own sections in reading order, one after another, not set side by side, then its sources.
  const headings = sectionsOf((await loadEntry("beef-chuck"))?.body ?? "").flatMap((section) => (section.heading ? [section.heading] : []));
  expect(headings.length).toBeGreaterThan(1);
  const at = [...headings, "Sources"].map((title) => html.indexOf(`>${title}</h2>`));
  expect(at.every((i) => i > 0)).toBe(true);
  expect(at).toEqual([...at].sort((x, y) => x - y));
  expect(html).toContain('href="/library/sources/mcgee"');
  expect(html).not.toContain("auto-fit");
  // Drawn once, large, not again inside the article.
  expect(html.match(/Where it sits on the/g)).toBeNull();
  expect(html).toContain('aria-label="Beside it"');
  expect(html).toContain("Ragu");
  expect(html).toContain("Lit on the");
});

test("a work's page: who wrote it, the edition, and every entry that cites it", async () => {
  const html = await renderRoute("/library/sources/mcgee");
  expect(html).toContain("On Food and Cooking");
  expect(html).toContain("2nd edition, 2004");
  for (const entry of library.citing("mcgee")) expect(html).toContain(`href="/library/${entry.slug}"`);
  expect(await renderRoute("/library/sources/nobody")).toContain(">Not found</h1>");
});

test("a lesson says where it stands and how long it takes, shows its figures at a glance, and leads on to its neighbours", async () => {
  for (const layout of ["mobile", "desktop"] as const) {
    const html = await renderRoute("/library/braising", layout);
    expect(html).toContain("Lesson 3.13");
    expect(html).toContain("min read");
    expect(html).toContain("At a glance");
    // What it suits named with its animal, so the two shoulders are told apart.
    expect(html).toMatch(/Lamb: <a[^>]*>shoulder<\/a>/);
    expect(html).toMatch(/Pork: <a[^>]*>shoulder<\/a>/);
    expect(html).toContain("140–160 °C, the liquid barely trembling");
    // Its sections numbered after it, the article set in the reading face.
    expect(html).toContain(">3.13.1</span>");
    expect(html).toContain("reading-opening");
    expect(html).toContain('href="/library/steaming"');
    expect(html).toContain('href="/library/stewing"');
  }
  expect(await renderRoute("/library/braising", "desktop")).toContain('href="/library/chapters/heat-and-its-methods"');
});

test("a chapter's articles are numbered in reading order, each a lesson or what kind of reference it is, its terms a glossary", async () => {
  const html = (await renderRoute("/library/chapters/heat-and-its-methods", "desktop")).replaceAll("<!-- -->", "");
  expect(html).toContain("Start with Choosing a method");
  expect(html).toContain("Lesson · 2 recipes");
  expect(html).toContain(">Essay</span>");
  expect(html).toMatch(/>3\.13<\/span>[\s\S]*?Braising/);
  expect(html).toContain(library.get("fond")?.summary);
  expect(html).not.toContain('role="progressbar"');
});
