// The definition sheet's "In the library": a link that says only what the names say is no link.
import { expect, test } from "vitest";
import { choiceOf, sameChoice, settled } from "../../../../../../src/app/features/settings/components/definition/definitionLink";
import type { Entry } from "../../../../../../src/domain/library/library";

const chuck = { slug: "beef-chuck", kind: "ingredient", name: "Chuck", summary: "s", body: "b", sources: [{ work: "mcgee" }] } as Entry;

test("the household's link as a choice", () => {
  expect(choiceOf(undefined)).toEqual({ by: "names" });
  expect(choiceOf({ definitionId: "1", entry: null })).toEqual({ by: "none" });
  expect(choiceOf({ definitionId: "1", entry: "beef-chuck" })).toEqual({ by: "entry", entry: "beef-chuck" });
});

test("picking what the names already find, or none when they find nothing, is the names", () => {
  expect(settled({ by: "entry", entry: "beef-chuck" }, chuck)).toEqual({ by: "names" });
  expect(settled({ by: "entry", entry: "beef-shin" }, chuck)).toEqual({ by: "entry", entry: "beef-shin" });
  expect(settled({ by: "none" }, null)).toEqual({ by: "names" });
  expect(settled({ by: "none" }, chuck)).toEqual({ by: "none" });
});

test("two choices are the same only when they say the same", () => {
  expect(sameChoice({ by: "names" }, { by: "names" })).toBe(true);
  expect(sameChoice({ by: "entry", entry: "a" }, { by: "entry", entry: "a" })).toBe(true);
  expect(sameChoice({ by: "entry", entry: "a" }, { by: "entry", entry: "b" })).toBe(false);
  expect(sameChoice({ by: "none" }, { by: "names" })).toBe(false);
});
