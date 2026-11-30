import { beefTrace } from "./traced/beef";
import { lambTrace } from "./traced/lamb";
import { porkTrace } from "./traced/pork";

/**
 * How long a cut wants, which is also how deep it is shaded: the longer it
 * cooks, the darker. A cut's tone is its group's in the family (the test holds
 * them to it).
 */
export type CutTone = "fast" | "roast" | "slow";

/** An engraving traced from its scan (`traced/`): the ink, the regions its lines enclose, where its numbers were. */
export type Trace = {
  readonly width: number;
  readonly height: number;
  readonly ink: string;
  readonly regions: Readonly<Record<string, string>>;
  readonly marks: Readonly<Record<string, readonly [number, number]>>;
};

/**
 * A numbered part of the drawing: one traced region, named, opening its entry.
 * A part the library has no entry for (Beeton's breast of lamb) is drawn and
 * keyed but opens nothing. `marks` are where its number goes, more than one
 * where the engraving numbers it twice.
 */
export type CutPart = { region: string; name: string; slug?: string; tone: CutTone; marks?: readonly string[] };

/** A cut the engraving has no region for, keyed under it with where it lies. */
export type CutAside = { slug: string; name: string; where: string };

export type CutMapSpec = { title: string; trace: Trace; parts: readonly CutPart[]; asides: readonly CutAside[] };

// Beeton's London joints, read in Australian names. His sirloin is the
// striploin, aitch-bone and rump together the rump, buttock the topside,
// mouse-round the silverside, hock and shin the shin; fore, middle and chuck
// ribs the rib and the chuck, with the neck, clod and leg-of-mutton piece.
export const BEEF_MAP: CutMapSpec = {
  title: "The cuts of beef",
  trace: beefTrace,
  parts: [
    { region: "striploin", name: "Striploin", slug: "beef-striploin", tone: "fast" },
    { region: "rump", name: "Rump", slug: "beef-rump", tone: "fast" },
    { region: "topside", name: "Topside", slug: "beef-topside", tone: "roast" },
    { region: "silverside", name: "Silverside", slug: "beef-silverside", tone: "slow" },
    { region: "shin", name: "Shin", slug: "beef-shin", tone: "slow", marks: ["shin", "shin2"] },
    { region: "thickflank", name: "Knuckle", tone: "roast" },
    { region: "flank", name: "Flank", slug: "beef-flank", tone: "fast" },
    { region: "rib", name: "Rib", slug: "beef-rib", tone: "fast" },
    { region: "chuck", name: "Chuck", slug: "beef-chuck", tone: "slow" },
    { region: "brisket", name: "Brisket", slug: "beef-brisket", tone: "slow" },
  ],
  asides: [
    { slug: "beef-tenderloin", name: "Tenderloin", where: "inside, under the striploin" },
    { slug: "beef-short-rib", name: "Short rib", where: "the lower ends of the ribs, toward the brisket" },
  ],
};

// Beeton's side of lamb: leg, loin, ribs (numbered twice), breast and shoulder.
export const LAMB_MAP: CutMapSpec = {
  title: "The cuts of lamb",
  trace: lambTrace,
  parts: [
    { region: "leg", name: "Leg", slug: "lamb-leg", tone: "roast" },
    { region: "loin", name: "Loin", slug: "lamb-loin", tone: "fast" },
    { region: "rack", name: "Rack", slug: "lamb-rack", tone: "fast", marks: ["rack", "rack2"] },
    { region: "breast", name: "Breast", tone: "slow" },
    { region: "shoulder", name: "Shoulder", slug: "lamb-shoulder", tone: "slow" },
  ],
  asides: [
    { slug: "lamb-rump", name: "Rump", where: "where the leg meets the loin" },
    { slug: "lamb-backstrap", name: "Backstrap", where: "the eye of the loin, off the bone" },
    { slug: "lamb-shank", name: "Shank", where: "the lower end of the leg or the shoulder" },
    { slug: "lamb-neck", name: "Neck", where: "beyond the shoulder, at the foot of the side as it hangs" },
    { slug: "lamb-forequarter-chops", name: "Forequarter chops", where: "the shoulder, cut through the bone" },
    { slug: "lamb-mince", name: "Mince", where: "trimmings from any of these" },
  ],
};

// Beeton's side of a pig: leg, loin, spring or belly, hand, fore-loin, cheek.
export const PORK_MAP: CutMapSpec = {
  title: "The cuts of pork",
  trace: porkTrace,
  parts: [
    { region: "leg", name: "Leg", slug: "pork-leg", tone: "roast" },
    { region: "loin", name: "Loin", slug: "pork-loin", tone: "roast" },
    { region: "belly", name: "Belly", slug: "pork-belly", tone: "slow" },
    { region: "foreloin", name: "Cutlets", slug: "pork-cutlets", tone: "fast" },
    { region: "hand", name: "Shoulder", slug: "pork-shoulder", tone: "slow" },
    { region: "cheek", name: "Cheek", tone: "slow" },
  ],
  asides: [
    { slug: "pork-fillet", name: "Fillet", where: "inside, under the loin" },
    { slug: "pork-ribs", name: "Ribs", where: "the rib bones, from the belly side" },
    { slug: "pork-hock", name: "Hock", where: "the lower end of the leg or the shoulder" },
    { slug: "pork-mince", name: "Mince", where: "trimmings from any of these" },
  ],
};
