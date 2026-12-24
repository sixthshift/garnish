// The Style space's wait: a card being written, what the run does and how long it has taken.
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { StyleWait } from "../../../../../src/domain/recipes/components/style/StyleWait";

test("says what the run does with the recipe's steps, over a card being written, with the space's skip below", () => {
  const html = renderToString(<StyleWait startedAt={Date.now()} steps={4} actions={<button type="button">Save as written</button>} />);
  expect(html).toContain("Putting this in your house style…");
  expect(html).toContain("The 4 steps are sorted into one action a line, then checked against the original for anything lost.");
  expect(html).toContain("This can take a few minutes.");
  expect(html.match(/class="pen-line"/g)).toHaveLength(5);
  expect(html).toContain("Save as written");
});

test("counts the time as a clock, since it may run past a minute", () => {
  expect(renderToString(<StyleWait startedAt={Date.now() - 95_000} steps={1} />)).toMatch(/1:3[56]/);
  expect(renderToString(<StyleWait startedAt={Date.now()} steps={1} />)).not.toContain("0:0");
});
