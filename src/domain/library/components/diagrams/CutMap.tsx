import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import type { CutMapSpec, CutTone } from "./cutMaps";

const TONE: Record<CutTone, string> = {
  fast: "fill-bg-subtle-hovered",
  roast: "fill-border-normal-hovered",
  slow: "fill-border-normal-pressed",
};

export const TONE_LABEL: Record<CutTone, string> = { fast: "Fast and hot", roast: "Roast", slow: "Low and slow" };

/** The swatch class for a tone, for the key under the drawing. */
export const TONE_SWATCH: Record<CutTone, string> = { fast: "bg-bg-subtle-hovered", roast: "bg-border-normal-hovered", slow: "bg-border-normal-pressed" };

/** The drawing's height on screen; the numbers are sized against it so they read the same on every map. */
const SHOWN = 384;

/**
 * A family's cut map: a traced engraving, each numbered part a region to press
 * that opens its entry, and beside it the key, number to name, with the cuts
 * the engraving does not part out listed under it with where they lie.
 * `current` marks the cut whose page it is drawn on. Every cut is in the key in
 * words, so the drawing is a shortcut, not the only way in.
 */
export function CutMap({ map, current, className }: { map: CutMapSpec; current?: string; className?: string }) {
  const { trace } = map;
  const r = (9 * trace.height) / SHOWN;
  return (
    <div className={cn("flex items-center justify-center gap-5", className)}>
      <svg viewBox={`0 0 ${trace.width} ${trace.height}`} className="h-96 w-auto shrink-0 select-none">
        <title>{map.title}</title>
        {map.parts.map((part) => {
          const here = part.slug !== undefined && part.slug === current;
          const shape = (
            <path
              key="region"
              d={trace.regions[part.region]}
              className={cn("transition-opacity", here ? "fill-bg-brand-subtle-pressed" : TONE[part.tone], part.slug && "group-hover:opacity-75")}
            />
          );
          return part.slug ? (
            <Link
              key={part.region}
              to="/library/$slug"
              params={{ slug: part.slug }}
              aria-label={part.name}
              aria-current={here ? "page" : undefined}
              className="group cursor-pointer outline-none [&:focus-visible>path]:fill-bg-brand-subtle-hovered"
            >
              {shape}
            </Link>
          ) : (
            <g key={part.region}>
              <title>{part.name}</title>
              {shape}
            </g>
          );
        })}
        <path d={trace.ink} fillRule="evenodd" className="pointer-events-none fill-fg-subtle" />
        {map.parts.flatMap((part, i) =>
          (part.marks ?? [part.region]).map((mark) => {
            const at = trace.marks[mark];
            if (!at) return null;
            const [x, y] = at;
            return (
              <g key={mark} className="pointer-events-none">
                <circle cx={x} cy={y} r={r} className="fill-bg-normal stroke-fg-subtle" strokeWidth={r / 8} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-fg-normal font-semibold" style={{ fontSize: r * 1.15 }}>
                  {i + 1}
                </text>
              </g>
            );
          })
        )}
      </svg>
      <div className="flex min-w-0 flex-col gap-3 text-sm">
        <ol className="flex flex-col gap-1">
          {map.parts.map((part, i) => {
            const here = part.slug !== undefined && part.slug === current;
            return (
              <li key={part.region} className="flex items-center gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full border border-fg-subtle text-[0.6875rem] font-semibold">{i + 1}</span>
                {part.slug ? (
                  <Link
                    to="/library/$slug"
                    params={{ slug: part.slug }}
                    className={cn("underline-offset-2 hover:underline", here && "font-semibold text-fg-brand")}
                  >
                    {part.name}
                  </Link>
                ) : (
                  <span className="text-fg-subtle">{part.name}</span>
                )}
              </li>
            );
          })}
        </ol>
        {map.asides.length > 0 && (
          <ul className="flex flex-col gap-1 text-xs text-fg-subtle">
            {map.asides.map((aside) => (
              <li key={aside.slug}>
                <Link
                  to="/library/$slug"
                  params={{ slug: aside.slug }}
                  className={cn("font-medium text-fg-normal underline-offset-2 hover:underline", aside.slug === current && "font-semibold text-fg-brand")}
                >
                  {aside.name}
                </Link>
                , {aside.where}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
