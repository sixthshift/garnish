import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";

/**
 * How long it keeps and how much it makes, a line each, after the last step;
 * nothing for a recipe that does not say. `plain` is the editor's preview: a
 * step down in headings, and no card, since the preview is one already.
 */
export function Keeping({ lines, plain = false }: { lines: readonly string[]; plain?: boolean }) {
  if (lines.length === 0) return null;
  const list = (
    <ul className="flex flex-col gap-1.5">
      {lines.map((line, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the lines are the recipe's own list, in its order, and carry no id.
        <li key={index}>{line}</li>
      ))}
    </ul>
  );
  return (
    <section className="flex flex-col gap-3" aria-label="Keeping" data-testid="keeping">
      <SectionTitle as={plain ? "h3" : "h2"}>Keeping</SectionTitle>
      {plain ? list : <Card variant="elevated">{list}</Card>}
    </section>
  );
}
