import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { type Breakdown, type PointsLine, pointsText } from "./fill";

/**
 * How the rules judged one night, in the order the planner decides (decisions.md
 * row 264): the must rules it keeps or breaks, then the score, then the
 * tie-breaks, each line with the rule's name, what it said and the points it
 * gave. The same in the phone's sheet and the desktop's panel.
 */
export function NightBreakdown({ breakdown }: { breakdown: Breakdown }) {
  const { rules, score, tiebreak } = breakdown;
  return (
    <div className="flex flex-col gap-5">
      <Group title="Rules" note="Kept before anything else; the lowest placed gives way first.">
        {rules.length === 0 && <li className="text-sm text-fg-subtle">Keeps every rule.</li>}
        {rules.map((rule) => (
          <li key={`${rule.name} ${rule.text}`} className="flex gap-2">
            <span aria-hidden className={cn("w-4 shrink-0 font-semibold", rule.broken ? "text-fg-warning" : "text-fg-success")}>
              {rule.broken ? "✗" : "✓"}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">
                <span className="sr-only">{rule.broken ? "Gave way: " : "Kept: "}</span>
                {rule.name}
              </span>
              <span className={cn("text-sm", rule.broken ? "text-fg-warning" : "text-fg-subtle")}>{rule.text}</span>
            </span>
          </li>
        ))}
      </Group>
      {score.lines.length > 0 && (
        <Group title="Score" total={score.total} note="Decides between weeks that keep the same rules.">
          {score.lines.map((line) => (
            <Line key={line.name} line={line} />
          ))}
        </Group>
      )}
      {tiebreak.lines.length > 0 && (
        <Group title="Tie-breaks" total={tiebreak.total} note="Count only between weeks level on the score.">
          {tiebreak.lines.map((line) => (
            <Line key={line.name} line={line} />
          ))}
        </Group>
      )}
    </div>
  );
}

function Group({ title, total, note, children }: { title: string; total?: number; note: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 border-b border-border-subtle pb-1">
        <h3 className="text-xs font-semibold tracking-wide text-fg-subtle uppercase">{title}</h3>
        {total !== undefined && <span className="text-sm font-semibold tabular-nums">{pointsText(total, false)}</span>}
      </div>
      <ul className="flex flex-col gap-2">{children}</ul>
      <Muted as="p" className="text-xs">
        {note}
      </Muted>
    </section>
  );
}

function Line({ line }: { line: PointsLine }) {
  return (
    <li className="flex items-start justify-between gap-3">
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium">{line.name}</span>
        <span className="text-sm text-fg-subtle">{line.text}</span>
      </span>
      <span className="shrink-0 text-sm tabular-nums">{pointsText(line.points)}</span>
    </li>
  );
}
