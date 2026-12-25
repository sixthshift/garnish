// The question put to the reader of a form, and how its answer is read. No model is asked; how well one reads was measured
// by hand (docs/design/recipes.md).
import { expect, test } from "vitest";
import { formFindingSchema } from "../../../src/domain/recipes/style";
import { FORM_CHECK_JSON_SCHEMA, formCheckPrompt, parseFormCheck } from "../../../src/server/ai/formCheck";
import { finding } from "../../helpers/restyle";

const author = {
  parts: [
    { name: "Marinade", ingredients: ["2 tbsp soy sauce"], steps: [{ title: "", text: "Marinate 3 hours at least.", summary: "" }] },
    { name: "", ingredients: ["1 kg pork, sliced"], steps: [{ title: "", text: "Roast at 160°C.", summary: "Cover if it chars." }] },
  ],
  lists: ["Keeps 3 days."],
};

test("both versions are sent whole, each with its steps numbered through the recipe, and the rewrite's lines too, so a finding can name one", () => {
  const prompt = formCheckPrompt(author, { ...author, lists: [] }, []);
  const [, mine, theirs] = prompt.split(/=== THE (?:AUTHOR'S VERSION|REWRITE) ===/);
  for (const version of [mine!, theirs!]) {
    expect(version).toContain("Step 1.\nMarinate 3 hours at least.");
    expect(version).toContain("Step 2.\nRoast at 160°C.\n(Cover if it chars.)");
  }
  expect(mine).toContain("INGREDIENTS (Marinade)\n- 2 tbsp soy sauce");
  expect(theirs).toContain("INGREDIENTS (Marinade)\nLine 1: 2 tbsp soy sauce");
  expect(mine).toContain("- Keeps 3 days.");
  expect(theirs).not.toContain("Keeps 3 days.");
});

test("the numbers code could not find are the reader's to weigh, and with none it is not told of any", () => {
  expect(formCheckPrompt(author, author, ["3 hours", "160°C"])).toContain("could not find these numbers of the author's in the rewrite: 3 hours; 160°C.");
  expect(formCheckPrompt(author, author, [])).not.toContain("could not find");
});

test("the JSON Schema names exactly the fields the zod schema does, and requires all of them", () => {
  const item = FORM_CHECK_JSON_SCHEMA.properties.findings.items;
  const names = Object.keys(formFindingSchema.shape).sort();
  expect(Object.keys(item.properties).sort()).toEqual(names);
  expect([...item.required].sort()).toEqual(names);
  expect([...item.properties.kind.enum]).toEqual(formFindingSchema.shape.kind.options);
});

test("an answer is its findings; one without them, or of a kind there is not, is malformed and never a pass", () => {
  const found = finding("The time is gone.", { quote: "3 hours", step: 1 });
  expect(parseFormCheck(JSON.stringify({ findings: [found], wrongLabels: ["diet: vegan"] }))).toEqual({ findings: [found], wrongLabels: ["diet: vegan"] });
  expect(parseFormCheck('{"findings": []}')).toEqual({ findings: [], wrongLabels: [] });
  for (const content of ["Looks good to me!", "{}", JSON.stringify({ findings: [{ ...found, kind: "fine" }] })])
    expect(() => parseFormCheck(content)).toThrow(expect.objectContaining({ kind: "malformed" }));
});

test("a rewrite with no labels is asked nothing of them", () => {
  const author = { parts: [], lists: [] };
  expect(formCheckPrompt(author, author, [])).not.toContain("wrongLabels");
  expect(formCheckPrompt(author, author, [], ["diet: vegan"])).toMatch(/`wrongLabels`[\s\S]+=== THE LABELS ===\ndiet: vegan/);
});
