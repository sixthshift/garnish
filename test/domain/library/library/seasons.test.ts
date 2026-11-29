import { describe, expect, test } from "vitest";
import { monthName, monthsLabel, seasonOf } from "../../../../src/domain/library/library";

describe("seasons", () => {
  test("a run of months reads the way a person says it, across December too", () => {
    expect(monthsLabel([])).toBe("");
    expect(monthsLabel([6])).toBe("June");
    expect(monthsLabel([1, 2, 3])).toBe("January to March");
    expect(monthsLabel([12, 1, 2, 3])).toBe("December to March");
    expect(monthsLabel([3, 12, 1])).toBe("March, December to January");
    expect(monthsLabel([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe("all year");
  });

  test("Australian seasons: summer is December to February", () => {
    expect(seasonOf(12)).toBe("summer");
    expect(seasonOf(2)).toBe("summer");
    expect(seasonOf(3)).toBe("autumn");
    expect(seasonOf(7)).toBe("winter");
    expect(seasonOf(11)).toBe("spring");
    expect(monthName(11)).toBe("November");
  });
});
