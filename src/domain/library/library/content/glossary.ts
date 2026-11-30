import type { Entry } from "../entry";

export const glossary: readonly Entry[] = [
  {
    slug: "fond",
    kind: "term",
    name: "Fond",
    summary: "The browned residue left on the base of a pan after searing meat or vegetables.",
    body: `Fond is the layer of browned residue that remains stuck to the base of a pan after meat, poultry or vegetables have been seared or roasted in it. It forms from the juices and fragments of protein that escape from the food, dry against the hot metal and brown by the Maillard reaction. Because it is both concentrated and browned, it carries a large share of the flavour developed during searing. Dissolved in a liquid by deglazing, it becomes the base of a pan sauce, a gravy or the liquid of a braise.

The word is French for "base" or "bottom", and in classical French cookery it also means a stock, the foundation of a sauce, as in *fond brun*, brown stock. In the pan, fond should be a deep golden to dark brown. Residue that has turned black has burnt, and it gives a sauce a bitter, acrid taste; such a pan is better wiped out before any liquid is added. Fond forms most readily in pans of stainless steel, cast iron or carbon steel, and very little forms in a non-stick pan.`,
    sources: [{ work: "pro-chef" }, { work: "peterson" }, { work: "larousse" }],
    see: "searing",
    related: ["deglaze", "pan-sauces", "searing", "stainless-steel-pan", "maillard-reaction"],
  },
  {
    slug: "deglaze",
    kind: "term",
    name: "Deglaze",
    summary: "To dissolve the fond from the base of a pan by adding liquid and scraping it while the liquid boils.",
    body: `To deglaze is to add a liquid to a hot pan in which food has been seared or roasted, and to scrape the base as the liquid boils so that the browned residue, the fond, dissolves into it. Wine, stock, water, vinegar and spirits are all used, alone or in sequence. Excess fat is usually poured off first, since it would otherwise make the sauce greasy.

The deglazing liquid is generally reduced, which concentrates its flavour and, in the case of wine or spirits, drives off much of the alcohol and the harshness that accompanies it. It is then finished as a pan sauce, enriched with stock, cream or cold butter, or used as the liquid for a braise. In a braise, deglazing follows the browning of the meat and the softening of the aromatic vegetables, so that the flavour developed in the pot passes into the sauce.`,
    sources: [{ work: "pro-chef" }, { work: "peterson" }, { work: "pepin" }],
    see: "braising",
    related: ["fond", "pan-sauces", "reduce", "gravy", "braising"],
  },
  {
    slug: "mise-en-place",
    kind: "term",
    name: "Mise en place",
    summary: "The preparation of every ingredient and item of equipment before cooking begins.",
    body: `*Mise en place*, French for "putting in place", is the preparation and arrangement of everything a dish requires before the cooking starts. Ingredients are weighed or measured, washed, peeled and cut; stocks and sauces that will be needed are made or brought to hand; and pans, utensils and serving dishes are set out. In a professional kitchen the term covers all the preparation a cook completes before service, and the organisation of the station on which it is laid out.

The practice matters most where the cooking is fast. In a stir-fry, a sauté or a pan sauce, each stage follows the last within seconds or minutes, and there is no opportunity to chop or measure once the pan is hot. It also allows a cook to read through the recipe in full before beginning, to confirm that nothing is missing, and to keep the work surface clear while cooking.`,
    sources: [{ work: "pro-chef" }, { work: "larousse" }],
    related: ["brigade", "a-la-minute", "stir-frying", "scales-and-measuring", "the-classic-cuts"],
  },
  {
    slug: "maillard-reaction",
    kind: "term",
    name: "Maillard reaction",
    summary: "The reaction of amino acids with sugars under heat that browns food and gives it roasted, savoury flavours.",
    body: `The Maillard reaction is a complex series of chemical reactions between amino acids, the building blocks of proteins, and reducing sugars such as glucose and fructose. It produces brown pigments and several hundred aromatic compounds, and it accounts for the colour and much of the flavour of seared meat, bread crust, toast, roasted coffee and roasted nuts. It is named for the French chemist Louis-Camille Maillard, who described it in 1912.

The reaction takes place slowly at moderate temperatures, and it becomes rapid only when the surface of a food is dry and well above the boiling point of water, from about 140 °C. For this reason food cooked in water or steam, which cannot rise above 100 °C at normal pressure, browns little or not at all, and food must be dried before it is seared. Alkaline conditions accelerate the reaction, and acidity slows it.

The Maillard reaction is distinct from caramelisation, the browning of sugar on its own, which needs no protein and, for sucrose and glucose, a higher temperature. In most foods the two occur together, and the essay on browning treats both.`,
    sources: [{ work: "mcgee" }, { work: "modernist" }, { work: "food-lab" }],
    see: "browning",
    related: ["browning", "caramelisation", "searing", "fond", "water-in-cooking"],
  },
  {
    slug: "carryover-cooking",
    kind: "term",
    name: "Carryover cooking",
    summary: "The continued rise in a food's internal temperature after it has been taken from the heat.",
    body: `Carryover cooking is the rise in temperature at the centre of a food after it has been removed from the heat. At the end of cooking the outer layers are hotter than the centre, and heat continues to pass inward until the temperature through the piece evens out, after which the whole begins to cool.

The rise depends on the size and shape of the piece, the temperature at which it was cooked and the temperature reached at its centre. A thin steak may rise by only one or two degrees, while a large roast cooked in a hot oven may rise by 5 to 10 °C. Meat cooked at a low temperature, in a slow oven or a water bath, carries over very little because its outside is barely hotter than its centre. Meat, poultry and fish are therefore taken from the heat a few degrees short of the intended doneness and allowed to reach it while they rest. The same effect continues the cooking of eggs, custards and vegetables left in a hot pan.`,
    sources: [{ work: "food-lab" }, { work: "modernist" }],
    see: "resting-meat",
    related: ["resting-meat", "doneness-temperatures", "thermometers", "reverse-searing", "what-heat-does"],
  },
];
