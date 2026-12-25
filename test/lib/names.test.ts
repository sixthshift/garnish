import { expect, test } from "vitest";
import { cleanName, definitionNameOf, likePattern, slugify, uniqueSlug } from "../../src/lib/names";

test("definitionNameOf names a recipe's ingredient in lower case, as ingredients are, keeping an acronym", () => {
  expect(definitionNameOf("Ragù")).toBe("ragù");
  expect(definitionNameOf(" Chicken stock ")).toBe("chicken stock");
  expect(definitionNameOf("Nan's Christmas pudding")).toBe("nan's Christmas pudding");
  expect(definitionNameOf("XO sauce")).toBe("XO sauce");
  expect(definitionNameOf("A")).toBe("a");
});

test("cleanName trims and rejects blank", () => {
  expect(cleanName("  Butter ")).toBe("Butter");
  expect(() => cleanName("   ")).toThrow(/required/);
});

test("slugify lowercases, strips accents and joins with single hyphens", () => {
  expect(slugify("Crème Brûlée!")).toBe("creme-brulee");
  expect(slugify("  Week  Night -- Dinner ")).toBe("week-night-dinner");
  expect(slugify("Butter pasta")).toBe("butter-pasta");
  expect(slugify("$$$")).toBe("");
});

test("uniqueSlug suffixes from -2 until free, and names the nameless", () => {
  const taken = new Set(["pasta", "pasta-2"]);
  expect(uniqueSlug("pasta", (s) => taken.has(s))).toBe("pasta-3");
  expect(uniqueSlug("soup", (s) => taken.has(s))).toBe("soup");
  expect(uniqueSlug("", () => false)).toBe("untitled");
});

test("likePattern wraps in wildcards and escapes LIKE metacharacters", () => {
  expect(likePattern("salt")).toBe("%salt%");
  expect(likePattern("  salt ")).toBe("%salt%");
  expect(likePattern("100%_a\\b")).toBe("%100\\%\\_a\\\\b%");
});
