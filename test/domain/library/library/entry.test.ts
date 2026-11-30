// An article's body split into its sections: the opening, then each `## ` heading's.
import { expect, test } from "vitest";
import { sectionsOf } from "../../../../src/domain/library/library";

test("the opening, then a section a heading", () => {
  expect(sectionsOf("Opening line.\n\nMore.\n\n## How it works\n\nIt works.\n\n## Care\nKeep it dry.")).toEqual([
    { text: "Opening line.\n\nMore." },
    { heading: "How it works", text: "It works." },
    { heading: "Care", text: "Keep it dry." },
  ]);
});

test("no opening when the body starts with a heading, and an empty section kept so the check can name it", () => {
  expect(sectionsOf("## First\n\nA.\n\n## Empty\n")).toEqual([
    { heading: "First", text: "A." },
    { heading: "Empty", text: "" },
  ]);
});

test("a single # or a heading mid-line is text", () => {
  expect(sectionsOf("# Not this\nnor ## this")).toEqual([{ text: "# Not this\nnor ## this" }]);
});
