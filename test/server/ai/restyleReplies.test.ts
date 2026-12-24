// Two forms stand-in models filled for the household's real recipes, a middling model's and a small one's, each held to
// its author's recipe: what the check says of a real answer, so that a rule changed for one case is seen against a whole
// recipe. The fixtures leave out the boxes a reply left empty.
import { expect, test } from "vitest";
import { checkRestyle, type OriginalPart } from "../../../src/domain/recipes/style";
import { parseRestyleAnswer, placeLines, type StylablePart } from "../../../src/server/ai/restylePrompt";
import curry from "../../fixtures/restyle/curry-mid.json";
import eggplant from "../../fixtures/restyle/eggplant-small.json";

function verdict({ author, reply }: { author: OriginalPart[]; reply: unknown }, spoil: (reply: string) => string = (same) => same) {
  const answer = parseRestyleAnswer(spoil(JSON.stringify(reply)));
  // Placing the lines reads each row's note and no more.
  return checkRestyle(author, placeLines(author as unknown as StylablePart[], answer.parts), answer);
}

test("the middling model's curry lost nothing: quantities on their lines, two conditions said another way", () => {
  const check = verdict(curry);
  expect(check).toMatchObject({ ok: true, missingFacts: [], missingFoods: [], missingConditions: [], addedConditions: [] });
  expect(check.issues.filter((issue) => issue.kind !== "imperial")).toEqual([]);
});

test("and with a cue, a warning's reason and a time taken out of it, each is found", () => {
  const spoil = (reply: string) =>
    reply
      .replace("until no longer pink on the outside", "")
      .replace(", or it may burn", "")
      .replace('"time":"15 minutes"', '"time":""')
      .replace("about 5 minutes", "");
  expect(verdict(curry, spoil)).toMatchObject({ ok: false, missingConditions: ["until no longer pink on the outside", "otherwise , it may burn"] });
});

test("the small model's eggplant lost the eggplant's weight, and none of what the author's summary says again", () => {
  const check = verdict(eggplant);
  expect(check).toMatchObject({ ok: false, missingFacts: ["450 to 500g"], missingFoods: [], missingConditions: [], addedConditions: [] });
  expect(check.issues.map((issue) => issue.kind)).toEqual(["prep"]);
});
