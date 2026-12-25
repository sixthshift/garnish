// What a save nobody reviews takes from a row (review.acceptUnattended): never a unit, and a food only
// where the parser read the line plainly, or the source named the food itself.
import { expect, test } from "vitest";
import { review } from "../../../../src/domain/recipes/import";
import { type ReviewRow, rowCommit } from "../../../../src/domain/recipes/ingredient";

type Row = ReviewRow<{ name: string }, { name: string }>;

const row = (patch: Partial<Row>): Row => ({
  key: "0",
  originalText: "",
  quantity: 1,
  quantityMax: null,
  fixed: false,
  note: "",
  unitText: "",
  foodText: "",
  unit: { kind: "none" },
  food: { kind: "none" },
  ...patch,
});

test("an unknown word in the unit's place is never made a unit: it stays in the note", () => {
  const taken = review.acceptUnattended(row({ originalText: "2 large eggs", unitText: "large", food: { kind: "existing", row: { name: "egg" } } }));
  expect(taken.unit).toEqual({ kind: "none" });
  expect(rowCommit(taken)).toMatchObject({ textOnly: false, unit: null, note: "large" });
  // The reviewed path still offers it, for a person to decide.
  expect(review.acceptProposals(row({ unitText: "large", food: { kind: "existing", row: { name: "egg" } } })).unit).toEqual({ kind: "create", name: "large" });
});

test.each([
  ["green peppercorns", "", true],
  ["gochugaru", "", true],
  ["crème fraîche", "", true],
  ["chilli", "green", false],
  ["brandy or cognac", "", false],
  ["salt and pepper", "", false],
  ["smoked beef brisket point", "", false],
  ["bread (day-old)", "", false],
  ["2 more", "", false],
  ["large eggs", "", false],
])("%j after %j is read confidently: %s", (foodText, unitText, confident) => {
  const subject = row({ foodText, unitText });
  expect(review.readConfidently(subject)).toBe(confident);
  expect(review.acceptUnattended(subject).food).toEqual(confident ? { kind: "create", name: foodText } : { kind: "none" });
});

test("a food the source named itself is made whatever it looks like, but its unit still is not", () => {
  const taken = review.acceptUnattended(row({ foodText: "smoked beef brisket point", unitText: "slab" }), "named");
  expect(taken.food).toEqual({ kind: "create", name: "smoked beef brisket point" });
  expect(taken.unit).toEqual({ kind: "none" });
});

test("a save that stands in for a better reading makes no food, however plainly the line reads", () => {
  expect(review.acceptUnattended(row({ foodText: "maltose" })).food).toEqual({ kind: "create", name: "maltose" });
  expect(review.acceptUnattended(row({ foodText: "maltose" }), "none").food).toEqual({ kind: "none" });
});
