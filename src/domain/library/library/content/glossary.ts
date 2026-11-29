import type { Entry } from "../entry";

export const glossary: readonly Entry[] = [
  {
    slug: "fond",
    kind: "term",
    name: "Fond",
    summary: "The brown bits stuck to the pan after searing.",
    definition: `The browned, caramelised residue left stuck to a pan after searing meat or vegetables. It is concentrated flavour, dissolved with liquid to make the base of a pan sauce, gravy or braise. Black, burnt residue is not fond, and makes a sauce bitter.`,
    see: "searing",
  },
  {
    slug: "deglaze",
    kind: "term",
    name: "Deglaze",
    summary: "Pouring liquid into a hot pan to lift the fond.",
    definition: `To pour a liquid, wine, stock, water, into a hot pan after searing, and scrape the bottom as it bubbles so the fond dissolves into it. The start of a pan sauce, and a step in most braises.`,
    see: "braising",
  },
  {
    slug: "mise-en-place",
    kind: "term",
    name: "Mise en place",
    summary: "Everything prepared and in its place before the cooking starts.",
    definition: `French for "put in place": weighing, chopping and laying out every ingredient, and having the equipment ready, before turning on the heat. Fast cooking, a stir-fry, a pan sauce, leaves no time to chop once it begins.`,
  },
  {
    slug: "maillard-reaction",
    kind: "term",
    name: "Maillard reaction",
    summary: "The browning of proteins and sugars that tastes roasted and savoury.",
    definition: `The reaction between amino acids and sugars on a dry surface at high heat, above about 140 °C, that browns seared meat, toast, roasted coffee and a bread crust, and gives them their roasted, savoury flavour. It is different from caramelisation, which is sugar alone browning.`,
    see: "searing",
  },
  {
    slug: "carryover-cooking",
    kind: "term",
    name: "Carryover cooking",
    summary: "Food going on cooking from its own heat after it leaves the pan.",
    definition: `The rise in temperature at the centre of meat after it comes off the heat, as the hotter outside keeps passing heat inwards. A few degrees for a steak, more for a large roast, so meat comes off the heat before it reaches the doneness wanted.`,
    see: "resting-meat",
  },
];
