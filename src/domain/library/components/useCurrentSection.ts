import { useEffect, useState } from "react";

/**
 * The section being read, of those with these ids: the last whose heading
 * has passed the top third of the window. Shared by a desktop's "On this
 * page" and a phone's reading bar. Undefined before the first heading.
 */
export function useCurrentSection(ids: readonly string[]): string | undefined {
  const [current, setCurrent] = useState<string | undefined>(undefined);
  // The ids joined: the article's fixed text, so the observer is set up once per article.
  const key = ids.join("|");

  useEffect(() => {
    const targets = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((each): each is HTMLElement => each !== null);
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;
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

  return current;
}
