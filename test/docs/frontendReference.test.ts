// docs/reference/frontend.md copies two tables from the code, and says the code
// wins. These hold them to it: the routes table's search parameters against
// each route's `validateSearch`, and the storage-key table against the keys
// written in `src/`. Either way round, so a parameter or key added, renamed or
// dropped in one place and not the other fails here.
import { expect, test } from "vitest";
import type { z } from "zod";
import { SettingsSearch } from "../../src/app/features/settings/routes/settings";
import { PanelSearch } from "../../src/app/model/panel";
import { LibrarySearch } from "../../src/domain/library/routes/libraryIndex";
import { PlanFillSearch } from "../../src/domain/plan/routes/fill";
import { PlanSearch } from "../../src/domain/plan/routes/planIndex";
import { EditRecipeSearch } from "../../src/domain/recipes/routes/edit";
import { NewRecipeSearch } from "../../src/domain/recipes/routes/new";
import { RecipeViewSearch } from "../../src/domain/recipes/routes/recipeIndex";
import { RecipeListSearch } from "../../src/domain/recipes/routes/recipesIndex";
import { filesUnder, fromRoot } from "../helpers/source";

const PAGE = await Bun.file("docs/reference/frontend.md").text();

/** The rows of the table under `heading`, each a list of its cells. Pure. */
function table(markdown: string, heading: string): string[][] {
  const from = markdown.indexOf(`\n## ${heading}\n`);
  const section = markdown.slice(from + 1).split(/\n## /)[0]!;
  return section
    .split("\n")
    .filter((line) => line.startsWith("| ") && !/^\|\s*-/.test(line))
    .slice(1)
    .map((line) => line.split(" | ").map((cell) => cell.replace(/^\|\s*|\s*\|$/g, "")));
}

/** The backticked words in `cell`: a code path or an object written out is not a name. Pure. */
function names(cell: string): string[] {
  return [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]!).filter((name) => !/[\s/{]/.test(name));
}

/** The fixed values a search field takes, through its optional and catch wrappers. */
function enumValues(schema: unknown): string[] {
  let current = schema as { options?: unknown; _zod?: { def?: { innerType?: unknown } } } | undefined;
  for (let depth = 0; current && depth < 5; depth++) {
    if (Array.isArray(current.options)) return current.options.map(String);
    current = current._zod?.def?.innerType as typeof current;
  }
  return [];
}

/** Code a routes cell names in passing. */
const CODE_WORDS = new Set(["beforeLoad"]);

/** Each address in the table and the search schema its route validates with. */
const ROUTES: [address: string, schema: z.ZodObject][] = [
  ["`/recipes`", RecipeListSearch],
  ["`/recipes/new`", NewRecipeSearch],
  ["`/recipes/$slug`", RecipeViewSearch],
  ["`/recipes/$slug/edit`", EditRecipeSearch],
  ["`/plan`", PlanSearch],
  ["`/plan/fill`", PlanFillSearch],
  ["`/library`", LibrarySearch],
  ["`/settings`", SettingsSearch],
  ["any", PanelSearch],
];

test("the routes table names every search parameter each route validates, and no other", () => {
  const rows = table(PAGE, "Routes");
  const wrong: string[] = [];
  for (const [address, schema] of ROUTES) {
    const row = rows.find((cells) => cells[0] === address);
    if (!row) {
      wrong.push(`${address}: no row`);
      continue;
    }
    const keys = Object.keys(schema.shape);
    // The cell's prose may name code (`beforeLoad`), which is no parameter.
    const said = names(row[2] ?? "").filter((name) => !CODE_WORDS.has(name));
    const values = new Set(keys.flatMap((key) => enumValues(schema.shape[key])));
    for (const key of keys) if (!said.includes(key)) wrong.push(`${address}: \`${key}\` is validated but not in the table`);
    for (const name of said) if (!keys.includes(name) && !values.has(name)) wrong.push(`${address}: \`${name}\` is in the table but not validated`);
  }
  // A route the table says takes nothing must not validate anything either.
  const validated = new Set(ROUTES.map(([address]) => address));
  for (const row of rows) if (!validated.has(row[0]!) && row[2] !== "—") wrong.push(`${row[0]}: params in the table, no schema here to check them by`);
  expect(wrong).toEqual([]);
});

/** Literals that look like keys and are not storage: files, a push's tag, a message between windows, a Symbol's name. */
const NOT_STORAGE = new Set([
  "garnish.json",
  "garnish.db",
  "garnish.format",
  "garnish:timer",
  "garnish:planned",
  "garnish:service-worker",
  "garnish:ready",
  "garnish:page",
  "garnish.rememberedLoader",
]);

/** Every key a `src/` file writes as a literal, with a `${…}` or a trailing `.` read as "anything after". */
async function sourceKeys(): Promise<Set<string>> {
  const keys = new Set<string>();
  for (const path of filesUnder("src").map(fromRoot)) {
    // Comments name keys that are gone (`garnish.shoppingView`); only code counts.
    const code = (await Bun.file(path).text()).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    for (const match of code.matchAll(/["'`](garnish[.:][A-Za-z0-9_.:-]*)(\$\{)?/g)) {
      const key = match[1]!;
      if (NOT_STORAGE.has(key)) continue;
      keys.add(match[2] || key.endsWith(".") ? `${key.replace(/\.$/, "")}.*` : key);
    }
  }
  // The theme shares the design system's own key (src/lib/prefs.ts).
  if ((await Bun.file("src/lib/prefs.ts").text()).includes('oneOf<Theme>("theme"')) keys.add("theme");
  return keys;
}

/** The keys the table lists, a `<placeholder>` read as "anything after". Pure. */
function tableKeys(markdown: string): Set<string> {
  return new Set(table(markdown, "On the device").flatMap((row) => [...row[0]!.matchAll(/`([^`]+)`/g)].map((m) => m[1]!.replace(/\.<[^>]+>$/, ".*"))));
}

/** Whether `pattern` (a key, or one ending `.*`) covers `key`. Pure. */
const covers = (pattern: string, key: string) =>
  pattern === key || (pattern.endsWith(".*") && (key.startsWith(pattern.slice(0, -1)) || key === `${pattern.slice(0, -2)}.*`));

test("the storage-key table lists every key the code keeps on a device, and no key the code has dropped", async () => {
  const code = await sourceKeys();
  const listed = tableKeys(PAGE);
  const unlisted = [...code].filter((key) => ![...listed].some((pattern) => covers(pattern, key) || covers(key, pattern)));
  const gone = [...listed].filter((key) => ![...code].some((pattern) => covers(pattern, key) || covers(key, pattern)));
  expect({ unlisted, gone }).toEqual({ unlisted: [], gone: [] });
});
