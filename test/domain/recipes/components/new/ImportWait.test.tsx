// The wait while an import runs: the steps it names by what it was made from,
// what it has found, and the Skip it offers while the model works.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { ImportWait } from "../../../../../src/domain/recipes/components/new/ImportWait";
import { type ImportProgress, previewOf } from "../../../../../src/domain/recipes/components/new/useRecipeSource";
import type { ImportedRecipe } from "../../../../../src/domain/recipes/import";

const progress = (over: Partial<ImportProgress>): ImportProgress => ({ from: "page", phase: "get", found: null, startedAt: Date.now(), ...over });
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("previewOf", () => {
  const recipe = (url: string): ImportedRecipe =>
    ({
      from: "schema",
      url,
      pageText: "",
      recipe: {
        name: "Anzac biscuits",
        image: "https://example.com/a.jpg",
        parts: [
          { name: "", ingredients: ["1 cup oats", "125 g butter"], steps: ["Mix.", "Bake."] },
          { name: "Icing", ingredients: ["1 cup icing sugar"], steps: ["Ice."] },
        ],
      },
    }) as unknown as ImportedRecipe;

  test("counts every part's lines and names the site without its www", () => {
    expect(previewOf(recipe("https://www.recipetineats.com/anzac/"))).toEqual({
      name: "Anzac biscuits",
      image: "https://example.com/a.jpg",
      host: "recipetineats.com",
      ingredients: 3,
      steps: 3,
      ingredientLines: ["1 cup oats", "125 g butter", "1 cup icing sugar"],
      stepLines: ["Mix.", "Bake.", "Ice."],
    });
  });

  test("a paste has no site", () => {
    expect(previewOf(recipe("")).host).toBeNull();
  });
});

describe("ImportWait", () => {
  test("a page names the reading of the whole recipe only when a model is there to do it", () => {
    expect(text(renderToString(<ImportWait progress={progress({})} aiAvailable />))).toContain(
      "Getting the page Reading the recipe Checking it against the original"
    );
    expect(text(renderToString(<ImportWait progress={progress({})} aiAvailable={false} />))).toContain("Getting the page Matching your ingredients");
  });

  test("a page with no recipe data names the read of it", () => {
    expect(text(renderToString(<ImportWait progress={progress({ phase: "read", stub: true })} aiAvailable onSkip={() => {}} />))).toContain(
      "Getting the page (done) Finding the recipe on the page Reading the recipe Checking it against the original"
    );
  });

  test("a paste is read whole too; a file, which says what it is itself, is not", () => {
    expect(text(renderToString(<ImportWait progress={progress({ from: "text" })} aiAvailable />))).toContain(
      "Reading your text Reading the recipe Checking it against the original"
    );
    expect(text(renderToString(<ImportWait progress={progress({ from: "file" })} aiAvailable />))).toContain("Reading the file Matching your ingredients");
  });

  test("a paste and a file name their own first step", () => {
    expect(renderToString(<ImportWait progress={progress({ from: "text" })} aiAvailable />)).toContain("Reading your text…");
    expect(renderToString(<ImportWait progress={progress({ from: "file" })} aiAvailable={false} />)).toContain("Reading the file…");
  });

  test("while the model works, the steps before it are done, the pot boils, and what was found shows with Skip", () => {
    const found = {
      name: "Anzac biscuits",
      image: null,
      host: "recipetineats.com",
      ingredients: 8,
      steps: 1,
      ingredientLines: [
        "1 cup plain flour",
        "1 cup rolled oats",
        "1 cup coconut",
        "3/4 cup brown sugar",
        "125 g butter",
        "2 tbsp golden syrup",
        "1/2 tsp bicarb",
        "2 tbsp water",
      ],
      stepLines: ["Mix and bake."],
    };
    const html = renderToString(<ImportWait progress={progress({ phase: "interpret", found })} aiAvailable onSkip={() => {}} />);
    expect(html).toContain("Reading the recipe…");
    expect(html).toMatch(/data-state="done"[^>]*>.*Getting the page/);
    expect(html).toContain('data-boil="hard"');
    expect(text(html)).toContain("recipetineats.com · 8 ingredients · 1 step");
    expect(html).toContain("Skip, and keep the author’s words");
  });

  test("the check has its own step, and what it finds a step more, checked again before it ends", () => {
    const at = (phase: ImportProgress["phase"]) => renderToString(<ImportWait progress={progress({ phase })} aiAvailable onSkip={() => {}} />);
    expect(at("check")).toContain("Checking it against the original…");
    expect(at("check")).not.toContain("Fixing what it found");
    expect(at("fix")).toContain("Fixing what it found…");
    expect(at("recheck")).toContain("Checking it once more…");
    for (const phase of ["check", "fix", "recheck"] as const) {
      expect(at(phase)).toContain("Skip, and keep the author’s words");
      expect(at(phase)).toContain('data-boil="hard"');
    }
    expect(text(at("recheck"))).toContain("Checking it against the original (done) Fixing what it found");
  });

  test("getting the page simmers over a card of shimmering bars, with nothing found and no Skip yet", () => {
    const html = renderToString(<ImportWait progress={progress({})} aiAvailable />);
    expect(html).toContain('data-boil="low"');
    expect(html).toContain('data-testid="import-sketch"');
    expect(html).toContain("sketch-bar");
    expect(html).not.toContain('data-testid="import-found"');
    expect(html).not.toContain("Skip, and keep the author’s words");
  });

  test("the found card lands its first six ingredients in turn and says how many more", () => {
    const found = {
      name: "Anzac biscuits",
      image: "https://example.com/a.jpg",
      host: null,
      ingredients: 8,
      steps: 1,
      ingredientLines: ["a", "b", "c", "d", "e", "f", "g", "h"].map((x) => `line ${x}`),
      stepLines: ["Mix and bake."],
    };
    const working = renderToString(<ImportWait progress={progress({ phase: "interpret", found })} aiAvailable />);
    expect(working).toContain("line f");
    expect(working).not.toContain("line g");
    expect(text(working)).toContain("and 2 more");
    expect(working).toContain("Mix and bake.");
    expect(working).toContain("sketch-photo");
    expect(working).toMatch(/--i:\s*7/);
  });
});
