import type { AnyEntry, EntryKind } from "./entry";

/** What an article in the contents is: the kind of entry it is or will be. */
export type ContentsKind = EntryKind;

/**
 * One article in the contents, at the address it has or will have: written
 * when the library holds an entry at its `slug`, planned until then. A
 * planned family lists the `members` it will hold; a written one has its
 * children. `drawing` marks one that will be drawn, "moving" one whose
 * drawing moves.
 */
export interface ContentsItem {
  name: string;
  kind: ContentsKind;
  slug: string;
  drawing?: "still" | "moving";
  members?: readonly string[];
}

/** A chapter of the library read as a textbook (`docs/library-contents.md`). */
export interface Chapter {
  slug: string;
  number: number;
  title: string;
  intro: string;
  items: readonly ContentsItem[];
}

type Extra = Partial<Omit<ContentsItem, "name" | "kind">>;
/** An address from a name: "Sautéing" is `sauteing`, "Free range, barn and caged" `free-range-barn-and-caged`. */
const slugOf = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const item = (name: string, kind: ContentsKind, extra: Extra = {}): ContentsItem => ({ name, kind, ...extra, slug: extra.slug ?? slugOf(name) });
const essay = (name: string, extra?: Extra) => item(name, "essay", extra);
const technique = (name: string, extra?: Extra) => item(name, "technique", extra);
const equipment = (name: string, extra?: Extra) => item(name, "equipment", extra);
const table = (name: string, extra?: Extra) => item(name, "table", extra);
const family = (name: string, members: readonly string[], extra?: Extra) => item(name, "family", { members, ...extra });
const ingredient = (name: string, extra?: Extra) => item(name, "ingredient", extra);
const terms = (...names: string[]) => names.map((name) => item(name, "term"));
const written = (name: string, kind: ContentsKind, slug: string, extra?: Extra) => item(name, kind, { ...extra, slug });

/**
 * The library's table of contents: sixteen chapters, every article planned,
 * those written linked to their entries. Mirrors `docs/library-contents.md`,
 * which carries each article's sources; `contentsProblems` keeps the two
 * sets honest with each other.
 */
export const CONTENTS: readonly Chapter[] = [
  {
    slug: "how-cooking-works",
    number: 1,
    title: "How cooking works",
    intro: "The theory the rest leans on: why food changes when it is heated, salted, soured or stirred.",
    items: [
      written("What heat does", "essay", "what-heat-does", { drawing: "moving" }),
      written("Water in cooking", "essay", "water-in-cooking"),
      written("Salt", "essay", "salt"),
      written("Fat", "essay", "fat"),
      written("Acid", "essay", "acid"),
      written("Browning: the Maillard reaction and caramelisation", "essay", "browning", { drawing: "still" }),
      written("Proteins and heat", "essay", "proteins-and-heat", { drawing: "still" }),
      written("Starch", "essay", "starch"),
      written("Emulsions", "essay", "emulsions", { drawing: "moving" }),
      written("Gels and thickening", "essay", "gels-and-thickening"),
      written("Taste and flavour", "essay", "taste-and-flavour"),
      written("Seasoning a dish", "technique", "seasoning-a-dish"),
      written("Maillard reaction", "term", "maillard-reaction"),
      written("Caramelisation", "term", "caramelisation"),
      written("Denature", "term", "denature"),
      written("Emulsion", "term", "emulsion"),
      written("Gelatinise", "term", "gelatinise"),
      written("Umami", "term", "umami"),
      written("Osmosis", "term", "osmosis"),
      written("Foams", "essay", "foams"),
    ],
  },
  {
    slug: "the-kitchen",
    number: 2,
    title: "The kitchen",
    intro: "What the cook works with, and how to set up to cook.",
    items: [
      written("Mise en place", "term", "mise-en-place"),
      equipment("Knives"),
      technique("Holding and using a knife", { drawing: "still" }),
      table("The classic cuts", { drawing: "still" }),
      technique("Dicing an onion", { drawing: "still" }),
      technique("Sharpening and honing"),
      essay("Pans and what they are made of"),
      written("Cast-iron pan", "equipment", "cast-iron-pan"),
      written("Carbon-steel pan", "equipment", "carbon-steel-pan"),
      equipment("Stainless-steel pan"),
      equipment("Non-stick pan"),
      equipment("Dutch oven"),
      equipment("Wok"),
      written("Pressure cooker", "equipment", "pressure-cooker"),
      equipment("Roasting tin"),
      equipment("Saucepan"),
      equipment("Thermometers"),
      equipment("Scales and measuring"),
      equipment("Ovens"),
      equipment("Slow cooker"),
      equipment("Air fryer"),
      equipment("Microwave oven"),
      equipment("Food processor and blender"),
      equipment("Stand mixer"),
      equipment("Mortar and pestle"),
      equipment("Chopping boards"),
      equipment("Rice cooker"),
      ...terms("Brigade", "À la minute"),
      written("Equipping a small kitchen", "equipment", "equipping-a-small-kitchen"),
      written("Graters and mandolines", "equipment", "graters-and-mandolines"),
    ],
  },
  {
    slug: "heat-and-its-methods",
    number: 3,
    title: "Heat and its methods",
    intro: "The ways of applying heat, sorted as the textbooks sort them: dry, moist and combined.",
    items: [
      essay("Choosing a method", { drawing: "still" }),
      written("Searing", "technique", "searing"),
      technique("Sautéing"),
      technique("Stir-frying"),
      technique("Shallow frying"),
      technique("Deep frying"),
      technique("Roasting"),
      technique("Grilling and barbecuing"),
      technique("Grilling under the oven grill"),
      technique("Boiling and simmering", { drawing: "still" }),
      technique("Poaching"),
      technique("Steaming"),
      written("Braising", "technique", "braising"),
      technique("Stewing"),
      technique("Low and slow, and sous vide"),
      technique("Smoking"),
      written("Resting meat", "technique", "resting-meat"),
      technique("Reverse searing"),
      table("Oils and their smoke points", { drawing: "still" }),
      written("Carryover cooking", "term", "carryover-cooking"),
      written("Fond", "term", "fond"),
      written("Deglaze", "term", "deglaze"),
      ...terms("Sweat", "Blanch", "Refresh", "Baste", "Render", "Reduce", "Nappe"),
    ],
  },
  {
    slug: "stocks-sauces-and-soups",
    number: 4,
    title: "Stocks, sauces and soups",
    intro: "Escoffier's foundations and what has grown from them.",
    items: [
      essay("Stock"),
      technique("Brown stock"),
      technique("White chicken stock"),
      technique("Fish stock"),
      technique("Vegetable stock"),
      technique("Dashi"),
      essay("The mother sauces", { drawing: "still" }),
      technique("Roux"),
      table("Thickening a sauce"),
      technique("Pan sauces"),
      technique("Mayonnaise and aïoli"),
      technique("Hollandaise and béarnaise"),
      technique("Beurre blanc"),
      technique("Vinaigrette"),
      technique("Gravy"),
      essay("Soups"),
      essay("Sauces beyond the classics"),
      technique("Pesto"),
      technique("Salsa verde and chimichurri"),
      technique("Tomato sauce"),
      technique("Curry pastes and spice pastes"),
      technique("Marinades"),
      technique("Dressings and dipping sauces"),
      ...terms("Mirepoix", "Bouquet garni", "Sachet", "Monter au beurre", "Glace", "Demi-glace", "Jus", "Coulis"),
      written("Chicken soup", "technique", "chicken-soup"),
      written("French onion soup", "technique", "french-onion-soup"),
      written("Chowder", "technique", "chowder"),
    ],
  },
  {
    slug: "meat",
    number: 5,
    title: "Meat",
    intro: "How muscle becomes meat, and the Australian animals cut by cut.",
    items: [
      essay("What meat is", { drawing: "still" }),
      essay("Buying meat in Australia"),
      essay("Dry and wet ageing"),
      technique("Brining and dry-brining"),
      written("Doneness temperatures", "table", "doneness-temperatures"),
      written("Meat", "family", "meat"),
      written("Beef", "family", "beef", { drawing: "still" }),
      family("Lamb", ["Shoulder", "Rack", "Loin", "Backstrap", "Leg", "Rump", "Shank", "Neck", "Forequarter chops", "Mince"], { drawing: "still" }),
      family("Pork", ["Shoulder", "Belly", "Loin", "Cutlets", "Fillet", "Leg", "Hock", "Ribs", "Mince"], { drawing: "still" }),
      family("Offal", ["Liver", "Kidney", "Cheek", "Tongue", "Marrow"]),
      family("Cured meats", ["Bacon", "Pancetta", "Prosciutto", "Ham", "Guanciale"]),
      technique("Cooking a steak"),
      technique("Slow-cooking tough cuts"),
      technique("Carving", { drawing: "still" }),
      family("Game and other meats", ["Kangaroo", "Venison", "Rabbit", "Goat", "Veal", "Quail"]),
      written("Mince", "technique", "mince"),
      written("Sausages", "technique", "sausages"),
      written("Ribs", "technique", "ribs"),
      written("Jerky", "technique", "jerky"),
      written("Pot roasting", "technique", "pot-roasting"),
    ],
  },
  {
    slug: "poultry",
    number: 6,
    title: "Poultry",
    intro: "The chicken, whole and in parts, and the birds beside it.",
    items: [
      family("Chicken", ["Breast", "Thigh", "Drumstick", "Wing", "Whole", "Maryland", "Tenderloin"], { drawing: "still" }),
      technique("Breaking down a chicken", { drawing: "still" }),
      technique("Roasting a whole bird"),
      technique("Spatchcocking", { drawing: "still" }),
      ingredient("Duck"),
      essay("Free range, barn and caged in Australia"),
      ...terms("Maryland", "Supreme", "Crown"),
      written("Fried chicken", "technique", "fried-chicken"),
      written("Cooking chicken wings", "technique", "cooking-chicken-wings"),
    ],
  },
  {
    slug: "fish-and-shellfish",
    number: 7,
    title: "Fish and shellfish",
    intro: "Why fish cooks in minutes, how to buy it, and the Australian catch by how it cooks.",
    items: [
      essay("What makes fish different"),
      essay("Buying fresh fish"),
      family("Fish", [
        "Snapper",
        "Flathead",
        "Barramundi",
        "Ling",
        "Blue-eye trevalla",
        "Salmon",
        "Ocean trout",
        "Mackerel",
        "Sardine",
        "Kingfish",
        "Flounder",
        "Tuna",
      ]),
      family("Shellfish", ["Prawns", "Mussels", "Clams", "Oysters", "Scallops", "Squid", "Octopus", "Crab", "Bugs", "Rock lobster"]),
      technique("Filleting a round fish", { drawing: "moving" }),
      technique("Cooking fish through"),
      technique("Cleaning squid"),
      technique("Cleaning mussels"),
      ...terms("Pin bones", "En papillote", "Ceviche"),
      written("Fish cakes", "technique", "fish-cakes"),
      written("Cooking a whole fish", "technique", "cooking-a-whole-fish"),
    ],
  },
  {
    slug: "eggs-and-dairy",
    number: 8,
    title: "Eggs and dairy",
    intro: "The egg and how it sets, the custards it makes, and milk in its forms.",
    items: [
      essay("The egg", { drawing: "still" }),
      table("Boiled eggs", { drawing: "still" }),
      technique("Poached eggs"),
      technique("Scrambled eggs"),
      technique("Fried eggs"),
      technique("The French omelette"),
      essay("Custards"),
      technique("Meringue"),
      ingredient("Milk and cream"),
      ingredient("Butter"),
      family("Cheese", ["Fresh", "Soft-ripened", "Washed-rind", "Semi-hard", "Hard", "Blue"]),
      ingredient("Yoghurt and cultured cream"),
      ...terms("Tempering", "Ribbon stage", "Curdle", "Crème fraîche"),
      written("Soufflés", "technique", "souffles"),
      written("Cheesecake", "technique", "cheesecake"),
      written("Melting cheese", "essay", "melting-cheese"),
    ],
  },
  {
    slug: "vegetables-fruit-and-herbs",
    number: 9,
    title: "Vegetables, fruit and herbs",
    intro: "How plants cook, the vegetables and fruit by family, and when each is at its best.",
    items: [
      essay("Plants in the kitchen"),
      written("Fruit and vegetables", "family", "produce"),
      written("Tomatoes", "family", "tomatoes"),
      family("Alliums", ["Brown onion", "Red onion", "White onion", "Shallot", "Spring onion", "Leek", "Garlic"]),
      family("Brassicas", ["Broccoli", "Cauliflower", "Cabbage", "Brussels sprouts", "Kale", "Bok choy"]),
      family("Roots and tubers", ["Potatoes", "Sweet potato", "Carrot", "Beetroot", "Parsnip"]),
      family("Nightshades", ["Capsicum", "Eggplant", "Chillies"]),
      family("Squash", ["Pumpkin", "Zucchini", "Cucumber"]),
      family("Leaves", ["Lettuces", "Rocket", "Spinach", "Silverbeet"]),
      ingredient("Green beans"),
      ingredient("Peas"),
      ingredient("Sweet corn"),
      ingredient("Mushrooms"),
      ingredient("Asparagus"),
      essay("Potatoes: waxy and floury", { drawing: "still" }),
      essay("Chillies and their heat"),
      family("Fruit", ["Citrus", "Stone fruit", "Apples and pears", "Berries", "Tropical"]),
      essay("Ripening"),
      family("Herbs", ["Parsley", "Coriander", "Basil", "Mint", "Dill", "Chives", "Rosemary", "Thyme", "Oregano", "Bay", "Sage"]),
      family("Stalks and bulbs", ["Celery", "Fennel", "Globe artichoke", "Radish", "Bean sprouts"]),
      family("More fruit", ["Grapes", "Melons", "Figs", "Kiwifruit", "Pomegranate", "Rhubarb", "Lychee", "Persimmon", "Feijoa"]),
      essay("Australian native foods"),
      family("Native ingredients", [
        "Lemon myrtle",
        "Wattleseed",
        "Pepperberry",
        "Davidson plum",
        "Quandong",
        "Saltbush",
        "Warrigal greens",
        "Bush tomato",
        "Riberry",
        "Desert lime",
      ]),
      written("The seasons", "calendar", "seasons"),
      technique("Roasting vegetables"),
      ...terms("Concasse", "Chiffonade", "Zest"),
      written("Salads", "technique", "salads"),
      written("Cooking green vegetables", "technique", "cooking-green-vegetables"),
    ],
  },
  {
    slug: "grains-pasta-and-legumes",
    number: 10,
    title: "Grains, pasta and legumes",
    intro: "Rice, pasta, noodles, beans and the other grains, and how each is cooked.",
    items: [
      family("Rice", ["Jasmine", "Basmati", "Arborio", "Carnaroli", "Sushi rice", "Glutinous", "Brown"]),
      technique("Cooking rice"),
      technique("Risotto"),
      family("Pasta", ["Dried", "Fresh", "The shapes"], { drawing: "still" }),
      technique("Cooking pasta"),
      technique("Fresh egg pasta"),
      family("Noodles", ["Udon", "Ramen", "Egg", "Rice", "Soba", "Glass"]),
      family("Legumes", ["Lentils", "Chickpeas", "Beans"]),
      family("Other grains", ["Couscous", "Polenta", "Quinoa", "Barley", "Freekeh", "Burghul"]),
      family("Nuts and seeds", [
        "Almonds",
        "Walnuts",
        "Macadamias",
        "Cashews",
        "Pine nuts",
        "Pistachios",
        "Hazelnuts",
        "Peanuts",
        "Sesame seeds",
        "Pepitas",
        "Chia",
      ]),
      family("Tofu and soy", ["Tofu", "Tempeh", "Soy milk", "Edamame"]),
      technique("Toasting nuts and seeds"),
      ...terms("Al dente", "Mantecatura", "Pilaf"),
      written("Porridge and oats", "technique", "porridge-and-oats"),
      written("Popcorn", "technique", "popcorn"),
    ],
  },
  {
    slug: "bread-pastry-and-baking",
    number: 11,
    title: "Bread, pastry and baking",
    intro: "Baking as chemistry: flour, gluten, yeast and the ratios that hold it together.",
    items: [
      essay("Baking is chemistry"),
      family("Flour", ["Plain", "Self-raising", "Bread", "Cake", "00", "Wholemeal", "Rye"]),
      essay("Gluten", { drawing: "moving" }),
      essay("Yeast and fermentation"),
      technique("Making bread", { drawing: "still" }),
      essay("Leaveners"),
      technique("Cake methods"),
      family("Pastry", ["Shortcrust", "Sweet", "Rough puff", "Puff", "Choux", "Filo"], { drawing: "still" }),
      essay("Sugar", { drawing: "still" }),
      essay("Chocolate"),
      technique("Sourdough starter"),
      technique("Pizza dough"),
      technique("Batters: pancakes, crêpes and Yorkshire puddings", { slug: "batters" }),
      technique("Scones"),
      technique("Biscuits"),
      essay("Ice cream and frozen desserts"),
      table("Ratios"),
      ...terms("Autolyse", "Proof", "Knock back", "Blind bake", "Crumb", "Oven spring"),
      written("Pound cake and butter cakes", "technique", "butter-cakes"),
      written("Doughnuts", "technique", "doughnuts"),
      written("Cornbread and quick breads", "technique", "quick-breads"),
      written("Brownies", "technique", "brownies"),
      written("Flatbreads", "technique", "flatbreads"),
      written("Bagels and pretzels", "technique", "bagels-and-pretzels"),
      written("Fudge and toffee", "technique", "fudge-and-toffee"),
      written("Crumbles and cobblers", "technique", "crumbles-and-cobblers"),
    ],
  },
  {
    slug: "flavour-and-the-pantry",
    number: 12,
    title: "Flavour and the pantry",
    intro: "What the cupboard holds and what each brings to a dish.",
    items: [
      family("Salts", ["Cooking salt", "Sea salt flakes", "Kosher", "Curing salt"]),
      family("Oils and fats", ["Olive", "Vegetable", "Peanut", "Sesame", "Coconut", "Ghee", "Lard", "Duck fat"]),
      family("Vinegars", ["Wine", "Sherry", "Balsamic", "Rice", "Apple cider", "Malt", "Black"]),
      family("Sauces of the pantry", ["Soy", "Fish sauce", "Oyster sauce", "Worcestershire", "Miso", "Gochujang"]),
      essay("Building savoury depth", { slug: "savoury-depth" }),
      family("Spices", ["Whole", "Ground", "Blends"]),
      technique("Toasting and blooming spices"),
      family("Sugars and sweeteners", ["Caster", "Brown", "Palm", "Honey", "Golden syrup", "Maple"]),
      essay("Pairing flavours"),
      essay("Stocking a pantry"),
      family("Tins and jars", ["Tinned tomatoes", "Passata", "Tomato paste", "Anchovies", "Capers", "Olives", "Coconut milk", "Stock cubes and powders"]),
      family("Condiments", ["Mustard", "Tahini", "Chilli sauces", "Harissa", "Kecap manis"]),
      family("Baking pantry", ["Vanilla", "Cocoa", "Gelatine", "Baking powder and bicarbonate of soda"]),
      family("Seaweed and dried mushrooms", ["Nori", "Kombu", "Wakame", "Dried shiitake", "Dried porcini"]),
    ],
  },
  {
    slug: "preserving",
    number: 13,
    title: "Preserving",
    intro: "Keeping food: salt, acid, sugar, fermentation and cold.",
    items: [
      essay("Why food spoils"),
      technique("Quick pickles"),
      technique("Lacto-fermentation"),
      technique("Curing"),
      technique("Jam and pectin"),
      technique("Preserved lemons"),
      essay("Freezing"),
      written("Drying", "technique", "drying"),
      written("Bottling and canning", "technique", "bottling-and-canning"),
      written("Chutneys and relishes", "technique", "chutneys-and-relishes"),
      written("Flavoured vinegars and oils", "technique", "flavoured-vinegars-and-oils"),
    ],
  },
  {
    slug: "food-safety",
    number: 14,
    title: "Food safety",
    intro: "Written against Food Standards Australia New Zealand, not memory.",
    items: [
      essay("The temperature danger zone", { drawing: "still" }),
      technique("Cooling and storing leftovers"),
      technique("Thawing"),
      essay("Cross-contamination"),
      essay("Raw and lightly cooked eggs"),
      essay("Rice and Bacillus cereus"),
      table("Safe internal temperatures"),
      essay("Food allergens"),
      essay("Food safety in pregnancy"),
      essay("Kitchen hygiene"),
    ],
  },
  {
    slug: "reference",
    number: 15,
    title: "Reference",
    intro: "The tables a cook looks something up in.",
    items: [
      table("Oven temperatures"),
      table("Rice ratios"),
      table("Conversions"),
      table("Substitutions"),
      table("Roasting times"),
      table("Vegetable cooking times"),
      table("Pasta shapes and their sauces"),
    ],
  },
  {
    slug: "drinks",
    number: 16,
    title: "Drinks",
    intro: "Coffee, tea and cocoa, and the drinks made in a kitchen: cordials, ginger beer, milkshakes, eggnog and mulled wine.",
    items: [
      written("Coffee", "family", "coffee"),
      written("Brewing coffee", "technique", "brewing-coffee"),
      written("Steaming milk", "technique", "steaming-milk"),
      written("Tea", "family", "tea"),
      written("Brewing tea", "technique", "brewing-tea"),
      written("Cocoa and hot chocolate", "technique", "hot-chocolate"),
      written("Lemonade, cordials and syrups", "technique", "lemonade-and-cordials"),
      written("Ginger beer and fermented soft drinks", "technique", "ginger-beer"),
      written("Milkshakes and smoothies", "technique", "milkshakes-and-smoothies"),
      written("Eggnog and custard drinks", "technique", "eggnog-and-custard-drinks"),
      written("Mulled wine and punch", "technique", "mulled-wine-and-punch"),
    ],
  },
];

/**
 * What is wrong between the contents and the entries, one line each: an
 * address the contents give twice, an entry written as a different kind
 * from the one the contents plan, and an entry the contents never reach,
 * neither by its own slug nor through a family above it. An address with no
 * entry yet is planned, not wrong. Pure.
 */
const article = (kind: string) => `${/^[aeiou]/.test(kind) ? "an" : "a"} ${kind}`;

export function contentsProblems(chapters: readonly Chapter[], entries: readonly AnyEntry[]): string[] {
  const problems: string[] = [];
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const named = new Set<string>();
  for (const chapter of chapters)
    for (const each of chapter.items) {
      if (named.has(each.slug)) problems.push(`${chapter.slug}: "${each.slug}" is in the contents twice`);
      named.add(each.slug);
      const entry = bySlug.get(each.slug);
      if (entry && entry.kind !== each.kind)
        problems.push(`${chapter.slug}: "${each.slug}" is planned as ${article(each.kind)} but written as ${article(entry.kind)}`);
    }
  for (const entry of entries) {
    let at: AnyEntry | undefined = entry;
    while (at && !named.has(at.slug)) at = "parent" in at && at.parent ? bySlug.get(at.parent) : undefined;
    if (!at) problems.push(`${entry.slug}: not in the contents`);
  }
  return problems;
}

/** A chapter's articles as its page lists them: by what they are, theory first and the terms last. Empty groups are left out. */
const GROUPS: readonly { title: string; kinds: readonly ContentsKind[] }[] = [
  { title: "Theory", kinds: ["essay"] },
  { title: "Techniques", kinds: ["technique"] },
  { title: "Ingredients", kinds: ["family", "ingredient"] },
  { title: "Equipment", kinds: ["equipment"] },
  { title: "Tables", kinds: ["table", "calendar"] },
  { title: "Terms", kinds: ["term"] },
];

export function chapterGroups(chapter: Chapter): { title: string; items: ContentsItem[] }[] {
  return GROUPS.map(({ title, kinds }) => ({ title, items: chapter.items.filter((each) => kinds.includes(each.kind)) })).filter(
    (group) => group.items.length > 0
  );
}

/** The chapter at an address, or undefined. */
export const chapterOf = (slug: string) => CONTENTS.find((chapter) => chapter.slug === slug);

/** How many of a chapter's articles are written, `has` saying which addresses the library holds. */
export const writtenCount = (chapter: Chapter, has: (slug: string) => boolean) => chapter.items.filter((each) => has(each.slug)).length;
