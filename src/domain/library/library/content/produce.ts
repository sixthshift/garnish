import type { Entry } from "../entry";

const summer = [12, 1, 2, 3] as const;

export const produce: readonly Entry[] = [
  {
    slug: "produce",
    kind: "family",
    name: "Fruit and vegetables",
    summary: "What grows, what it is called, and when it is at its best.",
    about: `Produce is at its best in season, when it is grown outdoors near where it is sold and picked ripe. Out of season it is grown under glass or carried a long way, and picked early to survive the trip.

The seasons here are Australia's: summer runs from December to February.`,
    related: ["seasons"],
  },
  {
    slug: "tomatoes",
    kind: "family",
    parent: "produce",
    name: "Tomatoes",
    summary: "From sweet cherries to meaty oxhearts: which tomato for which job.",
    aka: ["tomato", "tomatoes"],
    about: `Tomatoes divide roughly by how much flesh they have against seeds and juice. **Fleshy** ones, the plum tomatoes like roma, cook down quickly into a thick sauce. **Juicy** ones are for eating raw. Small ones carry the most sugar.

Never keep a tomato in the fridge unless it is cut or past ripe: the cold stops it ripening and dulls its flavour and texture for good. Keep them stalk side down at room temperature, out of the sun.

Field-grown tomatoes are a summer fruit. Out of season, tinned tomatoes, picked and packed ripe, often make a better sauce than fresh.`,
    groups: [
      { title: "For sauce", members: ["roma-tomato", "san-marzano-tomato"] },
      { title: "For eating raw", members: ["cherry-tomato", "oxheart-tomato", "heirloom-tomatoes"] },
    ],
  },
  {
    slug: "roma-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Roma",
    summary: "An oval plum tomato: fleshy, with few seeds. The everyday sauce tomato.",
    aka: ["roma tomato", "roma tomatoes", "plum tomato", "plum tomatoes", "egg tomato", "egg tomatoes"],
    about: `Roma is the most common plum tomato: oval, firm, with thick walls of flesh and little seed or juice.`,
    cooking: `Because there is less water to cook off, romas make a thick sauce quickly. They also roast and slow-dry well, and hold their shape when diced into a salsa. Raw, they are milder and less juicy than a slicing tomato.`,
    buying: `Deep, even red, heavy for their size, giving slightly to a gentle press. Pale, hard romas will ripen on the bench in a day or two.`,
    substitutes: [
      { slug: "san-marzano-tomato", name: "San Marzano", note: "Sweeter, the classic for Italian sauce" },
      { name: "Tinned whole tomatoes", note: "Better than fresh out of season" },
    ],
    months: summer,
  },
  {
    slug: "san-marzano-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "San Marzano",
    summary: "A long Italian plum tomato, prized for sauce. Mostly bought tinned.",
    aka: ["san marzano tomato", "san marzano tomatoes", "san marzano"],
    about: `San Marzano is a variety of plum tomato, longer and more pointed than a roma, with dense flesh and few seeds. Tins labelled *San Marzano dell'Agro Sarnese-Nocerino DOP* are grown in a protected area near Naples; others are the same variety grown elsewhere.`,
    cooking: `The tomato for a Neapolitan pizza sauce or a simple Italian tomato sauce: sweet, with a deep flavour, breaking down into a smooth sauce. Crush tinned ones by hand in the pan for a sauce with some texture.`,
    buying: `Fresh ones turn up from home growers and farmers' markets in late summer. Tinned, buy whole peeled tomatoes rather than diced, which are treated to stay firm and break down less.`,
    substitutes: [{ slug: "roma-tomato", name: "Roma", note: "A little more acidic" }],
    months: [1, 2, 3],
  },
  {
    slug: "cherry-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Cherry",
    summary: "Small, sweet and thin-skinned. The sweetest tomato, raw or roasted whole.",
    aka: ["cherry tomato", "cherry tomatoes", "grape tomato", "grape tomatoes", "cherry truss tomatoes"],
    about: `Cherry tomatoes are small round tomatoes, red, yellow or near black; grape tomatoes are their oval cousins. They are higher in sugar than larger tomatoes, and grown under glass they are reasonably good all year.`,
    cooking: `Halved in salads, roasted whole until they split, or blistered in a hot pan until they burst into a quick pasta sauce. Too small and seedy to peel or to make a smooth sauce from.`,
    buying: `Glossy, taut skins and a strong tomato smell. On the vine they keep a little longer.`,
    months: [11, 12, 1, 2, 3],
  },
  {
    slug: "oxheart-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Oxheart",
    summary: "A big, heart-shaped, meaty tomato for slicing.",
    aka: ["oxheart tomato", "oxheart tomatoes", "ox heart tomato", "bullsheart tomato"],
    about: `Oxhearts are large, pointed, often ribbed tomatoes with dense, meaty flesh and few seeds or juice. They are an old variety, pink to deep red.`,
    cooking: `For eating raw: thick slices with salt and olive oil, in a sandwich, or in a tomato salad where the flesh holds up. Their low juice makes them good for a raw sauce too.`,
    buying: `Heavy, fragrant, giving a little at the shoulders. Uneven shapes and small cracks near the stalk are normal, not a fault.`,
    substitutes: [{ slug: "heirloom-tomatoes", name: "Heirloom", note: "Any large slicing variety" }],
    months: summer,
  },
  {
    slug: "heirloom-tomatoes",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Heirloom",
    summary: "Old open-pollinated varieties, in every colour: grown for flavour, not for travel.",
    aka: ["heirloom tomato", "heirloom tomatoes", "heritage tomatoes"],
    about: `*Heirloom* means an old variety whose seed is saved and grows true, rather than a modern hybrid bred for yield and shelf life. They come striped, green, yellow, purple and near black, in odd shapes, and each tastes different.`,
    cooking: `Best raw and barely dressed, where their differences show: a plate of mixed colours sliced with salt, oil and basil. Cooking hides what you paid for.`,
    buying: `Soft, irregular and often cracked: they are fragile, so buy them ripe and eat them within a day or two. Farmers' markets in late summer have the most.`,
    substitutes: [{ slug: "oxheart-tomato", name: "Oxheart", note: "The easiest heirloom to find" }],
    months: [1, 2, 3],
  },
];
