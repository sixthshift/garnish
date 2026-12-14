import { Button } from "@sixthshift/design-system/button";
import { Link } from "@tanstack/react-router";
import { addDays } from "../../plan";
import { suggestedIn, useSuggested } from "./suggested";

/**
 * "Plan the week": the week's empty nights, filled by the household's rules
 * (decisions.md rows 192, 264); "Review the suggestion" when a week planned on
 * its own is waiting to be added (row 272). Gone once the week is over.
 */
export function PlanWeekButton({ monday, today }: { monday: string; today: string }) {
  const suggested = suggestedIn(useSuggested(), monday, addDays(monday, 6));
  if (addDays(monday, 6) < today) return null;
  return (
    <Button asChild variant={suggested > 0 ? "solid" : "outline"} intent={suggested > 0 ? "brand" : "neutral"} size="sm">
      <Link to="/plan/fill" search={{ week: monday }}>
        {suggested > 0 ? `Review the suggestion (${suggested})` : "Plan the week"}
      </Link>
    </Button>
  );
}
