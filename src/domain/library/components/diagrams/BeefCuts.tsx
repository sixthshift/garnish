import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { useId } from "react";

/**
 * How long a cut wants, which is also how deep it is shaded: the longer it
 * cooks, the darker. Neutral steps only, so the drawing reads in light and
 * dark alike; brand is kept for the cut you are on (`current`).
 */
export type CutTone = "fast" | "roast" | "slow";

const TONE: Record<CutTone, string> = {
  fast: "fill-bg-subtle-hovered group-hover:fill-bg-subtle-pressed",
  roast: "fill-bg-subtle-pressed group-hover:fill-border-normal",
  slow: "fill-border-normal group-hover:fill-border-normal-hovered",
};

export const TONE_LABEL: Record<CutTone, string> = { fast: "Fast and hot", roast: "Roast", slow: "Low and slow" };

/** The swatch class for a tone, for the key under the drawing. */
export const TONE_SWATCH: Record<CutTone, string> = { fast: "bg-bg-subtle-hovered", roast: "bg-bg-subtle-pressed", slow: "bg-border-normal" };

type Region = {
  slug: string;
  name: string;
  tone: CutTone;
  /** Where the region is: a polygon cut out of the body by the clip, or a shape of its own. */
  shape: { points: string } | { d: string };
  /** Where its label sits, and whether it runs up the region rather than across. */
  label: { x: number; y: number; vertical?: boolean; size?: number };
};

// A steer side on, facing left, in a 400 × 230 box. The body is one outline;
// the cuts are polygons clipped to it, so their edges meet the outline exactly
// and only the lines between cuts are drawn here. The legs are the shin.
const BODY = "M84 66C112 50 160 48 200 50L296 48C334 46 360 62 364 92C368 122 356 146 336 156L136 160C104 162 76 150 70 124C66 104 72 80 84 66Z";
const HEAD = "M92 70C80 56 62 50 46 54C32 58 22 70 20 84C18 98 26 110 40 114C54 118 68 112 80 104Z";
const EAR = "M62 57C58 46 64 38 74 41C73 48 69 54 62 57Z";
const TAIL = "M363 86C376 104 378 132 373 160";
const FORELEG = "M96 148H128L126 205Q126 212 119 212H105Q98 212 98 205Z";
const HINDLEG = "M300 144H334L330 205Q330 212 323 212H309Q302 212 302 205Z";

// In drawing order: the legs first, so the body overlaps their tops; the
// tenderloin last, over the loin it lies under.
export const BEEF_REGIONS: readonly Region[] = [
  { slug: "beef-shin", name: "Shin", tone: "slow", shape: { d: `${FORELEG}${HINDLEG}` }, label: { x: 113, y: 192 } },
  { slug: "beef-chuck", name: "Chuck", tone: "slow", shape: { points: "30,0 152,0 148,108 30,100" }, label: { x: 112, y: 70 } },
  { slug: "beef-rib", name: "Rib", tone: "fast", shape: { points: "152,0 208,0 206,106 148,108" }, label: { x: 178, y: 70 } },
  { slug: "beef-striploin", name: "Striploin", tone: "fast", shape: { points: "208,0 266,0 266,104 206,106" }, label: { x: 236, y: 70 } },
  { slug: "beef-rump", name: "Rump", tone: "fast", shape: { points: "266,0 316,0 312,98 266,104" }, label: { x: 290, y: 70 } },
  {
    slug: "beef-topside",
    name: "Topside",
    tone: "roast",
    shape: { points: "316,0 338,0 336,240 300,240 300,150 266,104 312,98" },
    label: { x: 312, y: 128 },
  },
  { slug: "beef-silverside", name: "Silverside", tone: "slow", shape: { points: "338,0 420,0 420,240 336,240" }, label: { x: 352, y: 104, vertical: true } },
  { slug: "beef-brisket", name: "Brisket", tone: "slow", shape: { points: "30,100 148,108 150,240 30,240" }, label: { x: 110, y: 136 } },
  { slug: "beef-short-rib", name: "Short rib", tone: "slow", shape: { points: "148,108 206,106 210,240 150,240" }, label: { x: 178, y: 136 } },
  { slug: "beef-flank", name: "Flank", tone: "fast", shape: { points: "206,106 266,104 300,150 300,240 210,240" }, label: { x: 248, y: 138 } },
  // Inside, under the striploin: drawn over the loin as a dashed pill rather than cut from the outline.
  {
    slug: "beef-tenderloin",
    name: "Tenderloin",
    tone: "fast",
    shape: { d: "M220 84H294A7 7 0 0 1 294 98H220A7 7 0 0 1 220 84Z" },
    label: { x: 257, y: 94, size: 8 },
  },
];

/** A second label for the shin, on the hind leg: one region, two legs. */
const SHIN_HIND_LABEL = { x: 316, y: 192 };

/**
 * The beef cut map: each cut a region to press, opening its entry. `current`
 * marks the cut whose page it is drawn on. Every cut is also listed in words
 * on the page, so the drawing is a shortcut, not the only way in; each
 * region is a link named for its cut all the same. `still` draws it with no
 * links, for a drawing that sits inside a link of its own.
 */
export function BeefCuts({ current, still = false, className }: { current?: string; still?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const clip = `${id}-body`;
  return (
    <svg viewBox="10 30 380 188" className={cn("h-auto w-full select-none", className)}>
      <title>The cuts of beef</title>
      <defs>
        <clipPath id={clip}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* The tail behind everything, then the head, which is not a cut. */}
      <path d={TAIL} className="fill-none stroke-fg-subtle" strokeWidth="3" strokeLinecap="round" />
      <path d="M373 158c-4 4-5 12-1 18c4-6 6-13 1-18Z" className="fill-fg-subtle" />
      <path d={EAR} className="fill-bg-subtle stroke-fg-subtle" strokeWidth="1.5" strokeLinejoin="round" />
      <path d={HEAD} className="fill-bg-subtle stroke-fg-subtle" strokeWidth="1.5" strokeLinejoin="round" />
      {/* A short horn, the eye, and the muzzle a shade deeper than the face. */}
      <path d="M50 55C48 47 51 40 57 37C56 43 56 49 58 54Z" className="fill-bg-subtle-pressed stroke-fg-subtle" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M21 90C20 101 27 111 40 114C47 116 53 114 57 110C50 104 38 96 21 90Z" className="fill-bg-subtle-pressed" />
      <path d={HEAD} className="fill-none stroke-fg-subtle" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="44" cy="78" r="2.4" className="fill-fg-subtle" />
      <circle cx="28" cy="100" r="1.6" className="fill-fg-subtle" />

      {BEEF_REGIONS.map((region) => {
        const here = region.slug === current;
        const inside = region.slug === "beef-tenderloin";
        // The legs and the tenderloin draw their own outline; the cuts in the body are parted by gaps and outlined by the body.
        const outlined = inside || region.slug === "beef-shin";
        const fill = here ? "fill-bg-brand-subtle-pressed" : TONE[region.tone];
        const shapeClass = cn("transition-colors", fill, outlined ? "stroke-fg-subtle" : "stroke-bg-normal");
        const shape =
          "points" in region.shape ? (
            <polygon points={region.shape.points} className={shapeClass} strokeWidth="2.5" strokeLinejoin="round" clipPath={`url(#${clip})`} />
          ) : (
            <path
              d={region.shape.d}
              className={shapeClass}
              strokeWidth={outlined ? 1.5 : 2.5}
              strokeDasharray={inside ? "3 2.5" : undefined}
              strokeLinejoin="round"
            />
          );
        const labels: Region["label"][] = region.slug === "beef-shin" ? [region.label, SHIN_HIND_LABEL] : [region.label];
        const drawn = (
          <>
            {shape}
            {labels.map((label) => (
              <text
                key={`${label.x},${label.y}`}
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="middle"
                transform={label.vertical ? `rotate(-90 ${label.x} ${label.y})` : undefined}
                className={cn("pointer-events-none fill-fg-normal", here ? "font-semibold" : "font-medium")}
                style={{ fontSize: label.size ?? 10 }}
              >
                {region.name}
              </text>
            ))}
          </>
        );
        if (still) return <g key={region.slug}>{drawn}</g>;
        return (
          <Link
            key={region.slug}
            to="/library/$slug"
            params={{ slug: region.slug }}
            aria-label={region.name}
            aria-current={here ? "page" : undefined}
            className="group cursor-pointer outline-none [&:focus-visible>polygon]:stroke-fg-brand [&:focus-visible>path]:stroke-fg-brand"
          >
            {drawn}
          </Link>
        );
      })}

      {/* The body's outline over its cuts, so every outer edge is the same line. */}
      <path d={BODY} className="pointer-events-none fill-none stroke-fg-subtle" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
