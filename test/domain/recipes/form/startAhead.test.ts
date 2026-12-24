import { describe, expect, test } from "vitest";
import { startAhead } from "../../../../src/domain/recipes/form";
import { leastMinutes } from "../../../../src/domain/recipes/form/startAhead";
import { action, FORMS } from "./fixtures";

describe("leastMinutes", () => {
  test.each([
    ["12 to 18 hours", 720],
    ["at least 2 hours", 120],
    ["at least 2 hours, up to 3 days", 120],
    ["30 minutes to 1 hour", 30],
    ["1 hr 30 mins", 90],
    ["1 1/2 hours", 90],
    ["half an hour", 30],
    ["an hour", 60],
    ["two to three hours", 120],
    ["a few hours", 180],
    ["overnight", 480],
    ["2 days", 2880],
    ["up to 3 days", 0],
    ["10 seconds", 0],
    ["", 0],
  ])("%s is %i", (time, minutes) => {
    expect(leastMinutes(time)).toBe(minutes);
  });
});

describe("startAhead", () => {
  const wait = (time: string, fields = {}) => action({ say: "Chill the dough", wait: "hands-off", time, ...fields });

  test("the four recipes", () => {
    expect(startAhead(FORMS.stirfry)).toBe("Start ahead: set the beef aside, 30 minutes to 1 hour.");
    expect(startAhead(FORMS.bread)).toBe("Start ahead: cover the bowl with a plate or a shower cap and leave the dough on the bench, 12–18 hours.");
    expect(startAhead(FORMS.curry)).toBeNull();
    expect(startAhead(FORMS.caramel)).toBeNull(); // it cools, but the author gave no time
  });

  test("30 minutes is long enough, 29 is not", () => {
    expect(startAhead([{ actions: [wait("30 minutes")] }])).toBe("Start ahead: chill the dough, 30 minutes.");
    expect(startAhead([{ actions: [wait("29 minutes")] }])).toBeNull();
  });

  test("only a wait the cook can walk away from counts", () => {
    expect(startAhead([{ actions: [wait("2 hours", { wait: "active" }), wait("2 hours", { wait: "none" })] }])).toBeNull();
  });

  test("the longest is said, the first of equals, and its condition with it", () => {
    const steps = [{ actions: [wait("1 hour")] }, { actions: [wait("overnight", { when: "If you have time" }), wait("8 hours")] }];
    expect(startAhead(steps)).toBe("Start ahead: if you have time, chill the dough, overnight.");
  });

  test("a step in its author's words, and no steps, say nothing", () => {
    expect(startAhead([{ actions: null }])).toBeNull();
    expect(startAhead([])).toBeNull();
  });
});
