import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { type Breakdown, pointsText } from "./fill";

/**
 * How the rules judged one night (decisions.md row 264), plainly: each rule
 * that said something, with what it said and its points (a rule broken, what
 * it cost; one kept that gives no points, Kept), and the total. The same in the phone's sheet
 * and the desktop's panel.
 */
export function NightBreakdown({ breakdown }: { breakdown: Breakdown }) {
  const { lines, total } = breakdown;
  if (lines.length === 0) return <Muted as="p">No rule had anything to say about this night.</Muted>;
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">The rules applied to this night, with their points</caption>
      <tbody>
        {lines.map((line) => (
          <tr key={`${line.name} ${line.text}`} className="border-b border-border-subtle align-top">
            <th scope="row" className="py-2 pr-3 text-left font-normal">
              <span className="block font-medium">{line.name}</span>
              <span className={cn("block", line.broken ? "text-fg-warning" : "text-fg-subtle")}>{line.text}</span>
            </th>
            <td className={cn("py-2 text-right whitespace-nowrap tabular-nums", line.points !== null && line.points < 0 && "text-fg-warning")}>
              {line.points !== null ? (
                pointsText(line.points)
              ) : line.broken ? (
                <span className="text-fg-warning">Gave way</span>
              ) : (
                <span className="text-fg-success">Kept</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" className="pt-2 text-left font-semibold">
            Total
          </th>
          <td className="pt-2 text-right font-semibold tabular-nums">{pointsText(total, false)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
