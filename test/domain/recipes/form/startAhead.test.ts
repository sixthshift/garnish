import { describe, expect, test } from "vitest";
import { startAhead } from "../../../../src/domain/recipes/form";
import { leastMinutes, mostMinutes } from "../../../../src/domain/recipes/form/startAhead";
import { action, FORMS } from "../../../helpers/form";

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

describe("mostMinutes", () => {
  test.each([
    ["12 to 18 hours", 1080],
    ["30 minutes to 1 hour", 60],
    ["45 to 60 minutes", 60],
    ["1 to 1 1/2 hours", 90],
    ["two to three hours", 180],
    ["half an hour to an hour", 60],
    ["at least 2 hours, up to 3 days", 4320],
    ["1 hr 30 mins", 90],
    ["an hour or so", 60],
    ["overnight", 480],
    ["30 minutes", 30],
    ["", 0],
  ])("%s is %i", (time, minutes) => {
    expect(mostMinutes(time)).toBe(minutes);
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

  test("a wait that may take an hour is long enough, one that cannot is not", () => {
    expect(startAhead([{ actions: [wait("1 hour")] }])).toBe("Start ahead: chill the dough, 1 hour.");
    expect(startAhead([{ actions: [wait("30 minutes to 1 hour")] }])).toBe("Start ahead: chill the dough, 30 minutes to 1 hour.");
    expect(startAhead([{ actions: [wait("45 to 60 minutes")] }])).toBe("Start ahead: chill the dough, 45–60 minutes.");
    expect(startAhead([{ actions: [wait("30 minutes")] }])).toBeNull();
    expect(startAhead([{ actions: [wait("45 to 55 minutes")] }])).toBeNull();
  });

  test("the longest is the one that asks for most at the least, and a limit alone asks for nothing", () => {
    expect(startAhead([{ actions: [wait("30 minutes to 3 hours"), wait("1 to 2 hours", { say: "Prove the loaf" })] }])).toBe(
      "Start ahead: prove the loaf, 1–2 hours."
    );
    expect(startAhead([{ actions: [wait("up to 3 days")] }])).toBeNull();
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
