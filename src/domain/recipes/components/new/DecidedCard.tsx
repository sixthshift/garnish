import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { Decided } from "./decided";
import type { ImportedCheck } from "./reviewFlows";

/** One thing decided: what it is about, and what was decided. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 desktop:grid desktop:grid-cols-[9rem_minmax(0,1fr)] desktop:gap-3">
      <dt className="text-sm">
        <Muted as="span">{label}</Muted>
      </dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </div>
  );
}

/**
 * Above an import's Review: what Garnish decided by itself, so that reviewing
 * is looking at these few things and the recipe, not rereading the page.
 */
export function DecidedCard({ decided, note, duplicate }: { decided: Decided; note: string | null; duplicate: ImportedCheck["duplicate"] }) {
  const { labels, newDefinitions, matched, text } = decided;
  if (note === null && duplicate === null && labels.length + newDefinitions.length + matched.length + text.length === 0) return null;
  return (
    <Card variant="elevated" size="md" className="flex flex-col gap-3" data-testid="import-decided">
      {duplicate !== null && (
        <p className="text-sm" data-testid="duplicate-note">
          Already in your recipes:{" "}
          <Link to="/recipes/$slug" params={{ slug: duplicate.slug }} className="font-medium underline underline-offset-2">
            {duplicate.name}
          </Link>
        </p>
      )}
      {note !== null && <p className="text-sm">{note}</p>}
      <dl className="flex flex-col gap-3 desktop:gap-2">
        {labels.length > 0 && <Row label="What it is">{labels.join(" · ")}</Row>}
        {newDefinitions.length > 0 && <Row label="New ingredients">{newDefinitions.join(", ")}</Row>}
        {matched.length > 0 && (
          <Row label="Read for you">
            <ul className="flex flex-col gap-1">
              {matched.map(({ id, line, reads }) => (
                <li key={id}>
                  {line} <span className="text-fg-subtle">is</span> <span className="font-medium">{reads}</span>
                </li>
              ))}
            </ul>
          </Row>
        )}
        {text.length > 0 && (
          <Row label="No ingredient found">
            <ul className="flex flex-col gap-1">
              {text.map(({ id, line }) => (
                <li key={id}>{line}</li>
              ))}
            </ul>
          </Row>
        )}
      </dl>
    </Card>
  );
}
