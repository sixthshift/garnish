// The works the library draws on (`docs/development/library-contents.md`, The
// bibliography). Every entry cites at least one, by key; each has a page of
// its own listing the entries that draw on it.

export type Work = {
  /** As it is cited: the author, or the body that publishes it. */
  author: string;
  title: string;
  /** The edition cited, and its year. */
  edition: string;
  /** A book, or a body whose standards and guidance are the authority. */
  kind: "book" | "authority";
  /** Why the library leans on it, in a sentence or two. */
  about: string;
};

export const WORKS = {
  mcgee: {
    author: "Harold McGee",
    title: "On Food and Cooking: The Science and Lore of the Kitchen",
    edition: "2nd edition, 2004",
    kind: "book",
    about: "The standard account of the chemistry and physics of food and cooking, written for cooks rather than scientists.",
  },
  "food-lab": {
    author: "J. Kenji López-Alt",
    title: "The Food Lab: Better Home Cooking Through Science",
    edition: "2015",
    kind: "book",
    about: "Home cooking examined by controlled experiment: what each step contributes, and which received wisdom holds up.",
  },
  sfah: {
    author: "Samin Nosrat",
    title: "Salt, Fat, Acid, Heat",
    edition: "2017",
    kind: "book",
    about: "Cooking organised around four elements rather than recipes, and how a cook uses each to judge and correct a dish.",
  },
  "pro-chef": {
    author: "The Culinary Institute of America",
    title: "The Professional Chef",
    edition: "9th edition, 2011",
    kind: "book",
    about: "The CIA's textbook for professional training: methods, equipment, stocks, sauces and the classical foundations.",
  },
  escoffier: {
    author: "Auguste Escoffier",
    title: "Le Guide Culinaire",
    edition: "1903; English translation by H. L. Cracknell and R. J. Kaufmann, 1979",
    kind: "book",
    about: "The codification of French classical cookery, the source of the mother sauces and the kitchen brigade.",
  },
  pepin: {
    author: "Jacques Pépin",
    title: "Complete Techniques",
    edition: "2001, combining La Technique (1976) and La Méthode (1979)",
    kind: "book",
    about: "The classical techniques of the French kitchen, each shown step by step in photographs.",
  },
  ratio: {
    author: "Michael Ruhlman",
    title: "Ratio: The Simple Codes Behind the Craft of Everyday Cooking",
    edition: "2009",
    kind: "book",
    about: "The proportions by weight that underlie doughs, batters, custards, sauces and stocks.",
  },
  thesaurus: {
    author: "Niki Segnit",
    title: "The Flavour Thesaurus",
    edition: "2010",
    kind: "book",
    about: "Ninety-nine flavours and the pairings between them, arranged as a reference.",
  },
  larousse: {
    author: "Larousse",
    title: "Larousse Gastronomique",
    edition: "English edition, 2009",
    kind: "book",
    about: "The encyclopaedia of French and international gastronomy: ingredients, dishes, techniques and their history.",
  },
  alexander: {
    author: "Stephanie Alexander",
    title: "The Cook's Companion",
    edition: "2nd edition, 2004",
    kind: "book",
    about: "The Australian kitchen reference, organised by ingredient, with Australian names, seasons and produce.",
  },
  modernist: {
    author: "Nathan Myhrvold, Chris Young and Maxime Bilet",
    title: "Modernist Cuisine: The Art and Science of Cooking",
    edition: "2011",
    kind: "book",
    about: "Five volumes on the science of cooking, from heat transfer and food safety to traditional and modern methods.",
  },
  peterson: {
    author: "James Peterson",
    title: "Sauces: Classical and Contemporary Sauce Making",
    edition: "4th edition, 2017",
    kind: "book",
    about: "The comprehensive treatment of stocks and sauces, classical and modern.",
  },
  goldwyn: {
    author: "Meathead Goldwyn",
    title: "Meathead: The Science of Great Barbecue and Grilling",
    edition: "2016",
    kind: "book",
    about: "American barbecue and grilling examined by experiment, from the physics of the smoker and the stall to the chemistry of smoke and meat.",
  },
  cookwise: {
    author: "Shirley O. Corriher",
    title: "CookWise: The Secrets of Cooking Revealed",
    edition: "1997",
    kind: "book",
    about: "A food scientist's explanations of why recipes work and how to correct them when they fail.",
  },
  bakewise: {
    author: "Shirley O. Corriher",
    title: "BakeWise: The Hows and Whys of Successful Baking",
    edition: "2008",
    kind: "book",
    about: "The science of baking: flour, leavening, eggs, sugar and fat, and what each does in a cake, bread or pastry.",
  },
  hamelman: {
    author: "Jeffrey Hamelman",
    title: "Bread: A Baker's Book of Techniques and Recipes",
    edition: "2nd edition, 2012",
    kind: "book",
    about: "The professional baker's reference: baker's percentages, fermentation, mixing, shaping and baking.",
  },
  hazan: {
    author: "Marcella Hazan",
    title: "Essentials of Classic Italian Cooking",
    edition: "1992",
    kind: "book",
    about: "The authoritative English-language account of Italian home cooking: pasta, risotto, sauces and their principles.",
  },
  tsuji: {
    author: "Shizuo Tsuji",
    title: "Japanese Cooking: A Simple Art",
    edition: "1980",
    kind: "book",
    about: "The classic introduction to Japanese technique: dashi, rice, knife work and the methods of the Japanese kitchen.",
  },
  young: {
    author: "Grace Young",
    title: "The Breath of a Wok",
    edition: "2004",
    kind: "book",
    about: "The wok and its techniques, stir-frying above all, as practised in Chinese home and restaurant kitchens.",
  },
  katz: {
    author: "Sandor Ellix Katz",
    title: "The Art of Fermentation",
    edition: "2012",
    kind: "book",
    about: "The practice and microbiology of fermenting vegetables, dairy, grains, beverages and more.",
  },
  "river-cottage": {
    author: "Hugh Fearnley-Whittingstall",
    title: "The River Cottage Meat Book",
    edition: "2004",
    kind: "book",
    about: "Meat from the animal to the table: rearing, butchery, the cuts and how each is best cooked.",
  },
  fsanz: {
    author: "Food Standards Australia New Zealand",
    title: "Australia New Zealand Food Standards Code and consumer food safety guidance",
    edition: "current",
    kind: "authority",
    about: "The statutory food standards for Australia and New Zealand, and the official guidance on handling food safely.",
  },
  mla: {
    author: "Meat & Livestock Australia and AUS-MEAT",
    title: "Handbook of Australian Meat and Meat Standards Australia guidance",
    edition: "current",
    kind: "authority",
    about: "The Australian industry's naming of cuts and its eating-quality grading of beef and lamb.",
  },
  afns: {
    author: "Fisheries Research and Development Corporation",
    title: "Australian Fish Names Standard (AS SSA 5300)",
    edition: "current",
    kind: "authority",
    about: "The standard names for fish and seafood sold in Australia.",
  },
  acmf: {
    author: "Australian Chicken Meat Federation",
    title: "Guidance on the Australian chicken meat industry",
    edition: "current",
    kind: "authority",
    about: "The industry's account of how chickens are raised in Australia and what the cuts and labels mean.",
  },
  accc: {
    author: "Australian Competition and Consumer Commission",
    title: "Free range egg labelling information standard",
    edition: "2017",
    kind: "authority",
    about: "The national standard for what may be sold as free-range eggs.",
  },
  anfab: {
    author: "Australian Native Food and Botanicals",
    title: "Guidance and species information on Australian native foods",
    edition: "current",
    kind: "authority",
    about: "The peak body for Australia's native food industry: the commercial species, their uses and how they are grown and harvested.",
  },
  unl: {
    author: "Shelley A. Curry and Dustin T. Yates, University of Nebraska–Lincoln Extension",
    title: "The Big Fat Comparison: Tallow, Butter, & Seed Oils as Culinary Options (NebGuide G2369)",
    edition: "April 2026",
    kind: "authority",
    about: "A peer-reviewed extension guide comparing animal fats, butter and seed oils: their smoke points, composition and keeping.",
  },
  csiro: {
    author: "CSIRO",
    title: "Research on Australian native foods",
    edition: "current",
    kind: "authority",
    about: "The national science agency's studies of native food plants: their composition, safety and the species that are eaten.",
  },
} as const satisfies Record<string, Work>;

export type WorkKey = keyof typeof WORKS;

/** A work's key, if `key` names one. */
export const isWorkKey = (key: string): key is WorkKey => Object.hasOwn(WORKS, key);
