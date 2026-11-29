import type { Entry } from "../entry";

export const techniques: readonly Entry[] = [
  {
    slug: "braising",
    kind: "technique",
    name: "Braising",
    summary: "Browning, then cooking slowly, covered, part-submerged in liquid.",
    about: `To braise is to brown a tough cut, then cook it gently in a covered pot with a little liquid, stock, wine, tomatoes, coming partway up the meat. Hours later the meat is tender and the liquid has become a sauce. A stew is the same thing with the meat cut small and fully covered.`,
    why: `The connective tissue that makes a working muscle tough is collagen. Held below the boil for long enough, it slowly melts into gelatine, which loosens the meat's fibres and gives the sauce its body. The heat must stay gentle: a hard boil tightens the muscle fibres and squeezes them dry before the collagen has had time to melt.`,
    how: `1. Dry the meat and season it. Brown it well in batches in a heavy pot, then lift it out.
2. Soften the aromatics, onion, carrot, garlic, in the fat, and add tomato paste or spices if using.
3. Deglaze the pot with wine or stock, scraping up the brown bits stuck to the bottom.
4. Return the meat. Add liquid to come about halfway to two-thirds up it.
5. Bring to a bare simmer, cover, and cook on the lowest heat or in an oven at about 150 °C until a fork slides in with no resistance: usually two to four hours.
6. Skim off the fat. Reduce the liquid if it is thin.`,
    pitfalls: `**Tough after hours:** it is either not done yet, or it boiled. Turn it down and keep going; collagen needs time.

**Dry and stringy:** the heat was too high, or the cut was too lean to braise. Lean cuts from the loin or the leg have no collagen to melt.

**Thin, pale sauce:** the meat was not browned, or there was too much liquid. Reduce it with the lid off at the end.`,
    suits: ["beef-chuck", "beef-shin", "beef-brisket", "beef-short-rib", "beef-silverside"],
    related: ["searing", "fond", "deglaze", "pressure-cooker"],
  },
  {
    slug: "searing",
    kind: "technique",
    name: "Searing",
    summary: "Browning the surface hard in a very hot pan, for flavour and crust.",
    about: `Searing is browning the outside of meat, or anything else, over high heat until it forms a dark crust. It is the first step of a braise and the whole job for a steak.`,
    why: `Above about 140 °C, the proteins and sugars on a dry surface react and brown: the **Maillard reaction**, which makes hundreds of the compounds that taste roasted, meaty and savoury. Water stops it, because a wet surface cannot get hotter than 100 °C until the water has gone. That is why the meat must be dry and the pan uncrowded.

Searing does not "seal in the juices"; a seared steak loses as much moisture as an unseared one. It is done for flavour.`,
    how: `1. Take the meat out of the fridge a little ahead, and pat it completely dry. Salt it.
2. Heat a heavy pan until it is very hot, then add a thin film of an oil that takes high heat.
3. Lay the meat in, away from you, with space around each piece. Do not crowd the pan; work in batches.
4. Leave it alone until it releases from the pan by itself and the underside is deep brown.
5. Turn and brown the other sides.`,
    pitfalls: `**Grey and steaming:** the pan was not hot enough, the meat was wet, or the pan was crowded. Take some out and let the pan recover.

**Stuck fast:** it was moved too soon. A crust that has formed lets go on its own.

**Burnt, bitter crust:** the heat was too high for too long, or the oil was past its smoke point. Wipe the pan and start again lower.`,
    suits: ["beef-rib", "beef-striploin", "beef-tenderloin", "beef-rump", "beef-flank"],
    related: ["maillard-reaction", "resting-meat", "cast-iron-pan", "carbon-steel-pan", "fond"],
  },
  {
    slug: "resting-meat",
    kind: "technique",
    name: "Resting meat",
    summary: "Letting meat stand after cooking, so it finishes cooking and holds its juice.",
    about: `Resting is leaving cooked meat to stand, loosely covered, before carving. A steak wants about five minutes; a large roast fifteen to thirty.`,
    why: `The outside of a roast is much hotter than the middle when it comes off the heat. While it stands, that heat keeps moving inwards and the centre goes on cooking: **carryover cooking**, a few degrees for a steak and as much as 5 to 10 °C for a large roast. Take it off before the doneness you want.

As the meat cools a little, its juices thicken and less of them run out when it is cut.`,
    how: `1. Take the meat off the heat a few degrees short of the doneness you want.
2. Move it to a warm plate or board and cover it loosely with foil. Wrapping it tightly steams the crust soft.
3. Rest a steak about 5 minutes, a roast chicken 10 to 15, a large roast 15 to 30.
4. Pour the juices from the board into the sauce.`,
    pitfalls: `**Overcooked after resting:** it came off at the doneness you wanted rather than before it. Allow for the carryover next time.

**A soggy crust:** it was wrapped tightly, or rested too long. Sear a steak's crust again for a moment if you need to.`,
    suits: ["beef-rib", "beef-striploin", "beef-tenderloin", "beef-topside"],
    related: ["doneness-temperatures", "carryover-cooking"],
  },
];
