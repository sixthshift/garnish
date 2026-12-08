import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { library, MONTHS, type Month, monthName } from "../library";
import { EntryChips } from "./EntryRows";

/** The twelve months from this one on, each with what is at its best: the year ahead, now first. A desktop lays the months out as a grid. */
export function SeasonCalendar({ now }: { now: Month }) {
  const ahead = MONTHS.map((_, step) => (((now - 1 + step) % 12) + 1) as Month);
  return (
    <Card
      variant="elevated"
      size="md"
      className="flex flex-col divide-y divide-border-subtle py-1 desktop:grid desktop:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] desktop:gap-x-8 desktop:divide-y-0 desktop:py-2"
    >
      {ahead.map((month) => {
        const found = library.inSeason(month);
        return (
          <section key={month} aria-label={monthName(month)} className="flex flex-col gap-2 py-3">
            <SectionTitle as="h2">
              {monthName(month)}
              {month === now && <span className="ml-2 normal-case tracking-normal text-fg-subtle">now</span>}
            </SectionTitle>
            {found.length > 0 ? <EntryChips entries={found} /> : <p className="text-sm text-fg-subtle">Nothing in the library yet.</p>}
          </section>
        );
      })}
    </Card>
  );
}
