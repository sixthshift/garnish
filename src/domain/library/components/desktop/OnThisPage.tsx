import { cn } from "@sixthshift/design-system/utils";
import { sectionId } from "../EntryArticle";
import { useCurrentSection } from "../useCurrentSection";

/**
 * An article's own contents, beside it on a desktop: its headings, then its
 * sources, each jumping to its place, the one being read marked as the nav's
 * current place is (design-language rule 5). Fewer than two headings, nothing
 * drawn: a short article needs no map.
 */
export function OnThisPage({ headings }: { headings: readonly string[] }) {
  const items = [...headings.map((heading) => ({ id: sectionId(heading), label: heading })), { id: "sources", label: "Sources" }];
  const current = useCurrentSection(items.map((item) => item.id));

  if (headings.length < 2) return null;
  return (
    <nav aria-labelledby="on-this-page" className="flex flex-col gap-2">
      <h2 id="on-this-page" className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
        On this page
      </h2>
      <ol className="flex flex-col border-l border-border-subtle">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current === item.id ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", `#${item.id}`);
              }}
              className={cn(
                "-ml-px block border-l-2 py-1 pl-3 text-sm leading-snug transition-colors",
                current === item.id ? "border-fg-strong font-medium text-fg-strong" : "border-transparent text-fg-subtle hover:text-fg-normal"
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
