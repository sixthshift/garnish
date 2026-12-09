// Dates as the app shows them: the design system's formatters in en-AU, and
// the rule that nothing else in the app formats a date by hand.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { dayOf, formatDateStamp, formatDayMonth, formatDayTime, formatTimeOfDay, LOCALE } from "../../src/lib/dates";

// 3:04 pm on 11 September 2026 in Sydney; 5:04 am the same day in UTC.
const at = "2026-09-11T05:04:00.000Z";
const sydney = "Australia/Sydney";

describe("the formatters", () => {
  test("write en-AU: day before month, lower-case pm", () => {
    expect(LOCALE).toBe("en-AU");
    expect(formatTimeOfDay(at, sydney)).toBe("3:04 pm");
    expect(formatDayTime(at, sydney)).toMatch(/^11 Sept?, 3:04 pm$/);
    expect(formatDateStamp(at)).toMatch(/^11 Sept? 2026$/);
    expect(formatDayMonth(at)).toBe("11 September");
  });

  test("dayOf names the calendar day in the zone asked for", () => {
    expect(dayOf("2026-09-10T20:00:00.000Z", sydney)).toBe("2026-09-11");
    expect(dayOf("2026-09-10T20:00:00.000Z", "UTC")).toBe("2026-09-10");
  });

  test("render nothing for a missing or unparseable value", () => {
    for (const value of [null, "", "  ", "not a date"]) {
      expect(formatDateStamp(value)).toBe("");
      expect(formatDayMonth(value)).toBe("");
      expect(formatTimeOfDay(value)).toBe("");
      expect(formatDayTime(value)).toBe("");
      expect(dayOf(value)).toBe("");
    }
  });
});

describe("the rule", () => {
  const root = resolve(import.meta.dirname, "../..");
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path, out);
      else if (/\.(ts|tsx)$/.test(name)) out.push(path);
    }
    return out;
  };

  // The design system's guide: format through `/date-time`, never by hand.
  // `src/lib/dates.ts` is where garnish does that; the plan's day labels are
  // written out on purpose (decisions.md row 261). The rule reads line by line,
  // so `toLocaleString` counts too: no file in src/ calls it on a number, so
  // every call is a date's. One line is allowed by its exact text, a
  // Diagnostics event's full moment, which keeps its seconds as no formatter
  // does, and only once; a second call in that file still fails.
  const handFormatting = /toLocaleDateString|toLocaleTimeString|toLocaleString|Intl\.DateTimeFormat/;
  const allowed =
    "src/app/features/settings/components/tabs/DiagnosticsTab.tsx: {`${new Date(event.occurredAt).toLocaleString(LOCALE)} · Garnish ${event.version}`}";
  test("no date is formatted by hand outside src/lib/dates.ts", () => {
    const offenders = walk(join(root, "src"))
      .filter((path) => relative(root, path) !== "src/lib/dates.ts")
      .flatMap((path) =>
        readFileSync(path, "utf8")
          .split("\n")
          .filter((line) => handFormatting.test(line))
          .map((line) => `${relative(root, path)}: ${line.trim()}`)
      );
    expect(offenders.filter((line) => line !== allowed)).toEqual([]);
    expect(offenders.filter((line) => line === allowed).length).toBeLessThanOrEqual(1);
  });
});
