import { cn } from "@sixthshift/design-system/utils";
import { useEffect, useState } from "react";
import { sectionId } from "../EntryArticle";

/**
 * An article's own contents, beside it on a desktop: its headings, then its
 * sources, each jumping to its place, the one being read marked as the nav's
 * current place is (design-language rule 5). Fewer than two headings, nothing
 * drawn: a short article needs no map.
 */
export function OnThisPage({ headings }: { headings: readonly string[] }) {
  const items = [...headings.map((heading) => ({ id: sectionId(heading), label: heading })), { id: "sources", label: "Sources" }];
  const [current, setCurrent] = useState<string | undefined>(undefined);
  // The ids joined: the article's fixed text, so the observer is set up once per article.
  const key = items.map((item) => item.id).join("|");

  useEffect(() => {
    const targets = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((each): each is HTMLElement => each !== null);
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;
    // The section read is the last whose heading has passed the top third of the window.
    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight / 3;
        const passed = targets.filter((target) => target.getBoundingClientRect().top <= line);
        setCurrent(passed.at(-1)?.id);
      },
      { rootMargin: "0px 0px -66% 0px", threshold: [0, 1] }
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [key]);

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
