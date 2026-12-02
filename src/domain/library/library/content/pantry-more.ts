import type { Entry } from "../entry";

const MCGEE_VEG = { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" } as const;
const MCGEE_FISH = { work: "mcgee", where: "Chapter 4, Fish and Shellfish" } as const;
const MCGEE_SPICES = { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" } as const;
const MCGEE_SEEDS = { work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" } as const;
const MCGEE_DOUGHS = { work: "mcgee", where: "Chapter 10, Cereal Doughs and Batters: Bread, Cakes, Pastry, Pasta" } as const;
const MCGEE_SAUCES = { work: "mcgee", where: "Chapter 11, Sauces" } as const;
const MCGEE_SUGARS = { work: "mcgee", where: "Chapter 12, Sugars, Chocolate, and Confectionery" } as const;

export const pantryMore: readonly Entry[] = [
  {
    slug: "tins-and-jars",
    kind: "family",
    name: "Tins and jars",
    summary:
      "The preserved foods a cook keeps on the shelf to build a meal on: tomatoes in their several forms, cured fish, capers and olives, coconut milk and stock.",
    body: `Tinned and bottled foods are preserved by heat, by salt, by acid or by a combination of them, and a well-chosen few of them carry a large share of everyday cooking. Tomatoes in a tin, a jar of anchovies and another of capers, a tin of coconut milk and a packet of stock between them supply the base of a great many sauces, braises, soups and curries, and they keep for months or years until wanted. Most are made when their raw materials are at their best and processed in ways a home kitchen cannot easily reproduce, and a cook treats them as ingredients with their own character rather than as stand-ins for fresh food.

## How they are preserved

A tin or a sealed jar of low-acid food is preserved by heating it, after sealing, to a temperature high enough to destroy the spores of *Clostridium botulinum*, the bacterium whose toxin causes botulism. For fish, coconut milk and other low-acid foods that means pressure-cooking the sealed tins at around 115 to 121 °C. Tomatoes are acidic enough, with a little added citric acid, to be processed at the boiling point of water. The heat cooks the contents: tinned tomatoes taste cooked, and the bones of tinned salmon and sardines become soft enough to eat. Anchovies, capers and olives are preserved chiefly by salt, brine or acid before they are packed, and their character comes from that curing rather than from the heat.

## The members

The tomato products form the largest group. Whole peeled and diced tomatoes are the fruit itself, cooked in its own juice; passata is the fruit sieved to a smooth purée; tomato paste is the fruit concentrated by long evaporation. Each has its own use, and a sauce may call for two of them. The cured goods, anchovies, capers and olives, are used in small quantities for their salt, savour and sharpness, and are as much seasonings as ingredients; Mediterranean cooking, from the puttanesca of Naples to the tapenade of Provence, depends on them. Coconut milk supplies fat and body to the curries and soups of South and Southeast Asia. Stock cubes, powders and cartons stand in for the stock that most households no longer make every week. Tinned fish, tuna, salmon and sardines, is a ready source of protein for sandwiches, salads, pasta and fishcakes.

## Choosing among them

Quality varies more among tinned goods than their uniform shelves suggest. A good tin of tomatoes, packed from fruit picked ripe in late summer, makes a better sauce than poor fresh tomatoes out of season. Anchovies are best in olive oil from Spain or Italy; capers keep more of their own flavour salted than brined; olives are better bought with their stones in. Coconut milk with few additives behaves differently in the pan from one stabilised with gums. Stock products differ greatly in salt, and a cook who uses them learns one brand and seasons around it. In every case the ingredient list is the most reliable guide, and a short one generally means a product close to the thing itself.

## Keeping them

Unopened tins of low-acid foods such as fish and coconut milk keep their quality for years in a cool, dry cupboard; tomatoes and other acidic foods slowly take up metal from the tin and are best used within their best-before date. Australian food safety advice is to discard any tin that is bulging, leaking, badly rusted or deeply dented along a seam, since the seal may have failed. Once a tin is opened, what is left is moved to a clean, covered container and refrigerated, and used within a few days. Jars of anchovies, capers and olives keep for months in the refrigerator once opened, provided the contents stay covered by their oil or brine and are taken out with a clean spoon.`,
    sources: [{ work: "fsanz" }, { work: "hazan" }, { work: "alexander" }, MCGEE_VEG],
    groups: [
      { title: "Tomatoes", members: ["tinned-tomatoes", "passata", "tomato-paste"] },
      { title: "Cured and pickled", members: ["anchovies", "capers", "olives"] },
      { title: "For the base of a dish", members: ["coconut-milk", "stock-cubes-and-powders", "tinned-fish"] },
    ],
    related: ["stocking-a-pantry", "savoury-depth", "tomato-sauce", "why-food-spoils"],
  },
  {
    slug: "tinned-tomatoes",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Tinned tomatoes",
    summary:
      "Ripe tomatoes peeled, packed in their own juice and heat-processed in the tin, whole or cut, the base of most tomato sauces made outside high summer.",
    aka: [
      "canned tomatoes",
      "tinned tomato",
      "canned tomato",
      "whole peeled tomatoes",
      "peeled tomatoes",
      "crushed tomatoes",
      "diced tomatoes",
      "chopped tomatoes",
      "tinned diced tomatoes",
      "tinned crushed tomatoes",
      "tinned whole tomatoes",
      "tinned cherry tomatoes",
    ],
    body: `Tomatoes for the tin are grown for the purpose, mostly plum varieties with dense flesh, few seeds and little juice, and harvested by machine when fully ripe in late summer. They are washed, peeled with steam or hot water, packed with tomato juice or purée, usually with a little citric acid to keep the acidity reliably high and sometimes salt, sealed and heated. Italy supplies almost all the tinned tomatoes Australia imports, and Italian tins fill much of the supermarket shelf, store brands especially; the rest is packed in Australia from processing tomatoes grown mainly in northern Victoria and southern New South Wales.

## Whole, diced and crushed

Whole peeled tomatoes are the least processed and the most versatile, and many cooks buy only these, crushing them by hand or breaking them up in the pan. Diced tomatoes are usually firmed with calcium chloride, which strengthens the pectin in their cell walls so that the cubes keep their shape; the same firming means they break down slowly and incompletely, so they suit dishes where pieces are wanted rather than a smooth sauce. Crushed or chopped tomatoes lie between the two. Tins of cherry tomatoes give a sweeter, brighter sauce. San Marzano tomatoes from the protected area near Naples carry a DOP seal; tins labelled San Marzano without it, or labelled San Marzano style, are often another variety.

## Cooking with them

Tinned tomatoes are already cooked, and a sauce made from them needs time to lose its tinny, flat edge and concentrate, usually 20 to 45 minutes of gentle simmering, during which a little sugar or butter may soften any harshness. For a quick sauce the juice may be strained off and the flesh cooked briefly in hot oil, which concentrates it fast; the juice can go into a soup or braise. Outside the fresh tomato's season, roughly January to March in most of Australia, a good tin is the better choice for sauce, as the entry on tomato sauce explains.

## Buying and keeping

A good tin holds firm, deep red tomatoes in a thick juice, with few ingredients listed besides tomato and juice. Tins that are dented, bulging or rusted are left on the shelf. Unopened tins are used within their best-before date, since the acid slowly attacks the lining. Leftovers are moved to a covered container and refrigerated for up to five days, or frozen.`,
    sources: [{ work: "hazan" }, MCGEE_VEG, { work: "alexander" }],
    substitutes: [
      { slug: "passata", name: "Passata", note: "Smoother and quicker to cook; no pieces" },
      { slug: "roma-tomato", name: "Fresh roma tomatoes", note: "In late summer, peeled; about 1 kg for two 400 g tins" },
    ],
    related: ["tomatoes", "san-marzano-tomato", "tomato-sauce", "passata", "tomato-paste"],
  },
  {
    slug: "passata",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Passata",
    summary: "Raw or lightly cooked ripe tomatoes puréed and sieved free of skin and seeds, sold in bottles as a smooth, pourable base for sauces and soups.",
    aka: ["tomato passata", "passata di pomodoro", "sieved tomatoes", "tomato puree", "tomato purée"],
    body: `*Passata* is Italian for something passed through a sieve, and *passata di pomodoro* is ripe tomato pressed through a food mill or sieve so that the skins and seeds stay behind and only the flesh and juice pass through. Industrially the tomatoes are heated briefly to soften them and to inactivate the enzymes that would otherwise thin the purée, then sieved, bottled and heat-processed. The result is a smooth, uniform liquid, thicker than juice but much thinner than paste, with a fresh, lightly cooked taste.

## Names

In Australia passata is sold in tall glass bottles, usually 700 ml, and in tetra packs. Tins labelled *tomato purée* in Australian supermarkets are a similar product, sometimes cooked a little longer. British recipes use *tomato purée* to mean tomato paste, which is many times more concentrated, and the two must not be confused. American *tomato sauce* in a tin is a seasoned purée closer to passata than to the Australian bottled condiment.

## Using it

Passata is the quickest base for a smooth tomato sauce: a pizza sauce needs no more than passata, olive oil, garlic, salt and perhaps oregano, briefly cooked or not at all. It suits soups, braises and ragù where the tomato should melt into the liquid, and the many Italian dishes, such as the Sunday *sugo* of southern Italian families, in which meat is cooked slowly in tomato. Many Italian-Australian households still make their own each summer, on *passata day* in late February or March, bottling enough of the season's tomatoes to last the year. Where a recipe wants pieces of tomato, or the texture of a hand-crushed sauce, whole tinned tomatoes are better.

## Keeping

Unopened bottles keep for a year or more in a cool, dark cupboard. Once opened, passata is refrigerated and used within five days, or frozen in portions.`,
    sources: [{ work: "hazan" }, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "tinned-tomatoes", name: "Tinned whole tomatoes, blended and sieved", note: "Slightly more cooked in taste" },
      { slug: "tomato-paste", name: "Tomato paste diluted with water", note: "About one part paste to three of water; duller and more cooked" },
    ],
    related: ["tinned-tomatoes", "tomato-paste", "tomato-sauce", "tomatoes"],
  },
  {
    slug: "tomato-paste",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Tomato paste",
    summary: "Tomatoes cooked down until most of their water has gone, a thick, dark red concentrate used in small amounts for depth, colour and body.",
    aka: [
      "tomato concentrate",
      "double concentrated tomato paste",
      "triple concentrated tomato paste",
      "concentrato di pomodoro",
      "tomato pastes",
      "tubed tomato paste",
    ],
    body: `Tomato paste is made by cooking sieved tomato pulp, usually under vacuum to keep the temperature down, until it has lost most of its water and become a thick, dense paste. Concentrating the tomato concentrates its sugars, acids and glutamate, and the long cooking develops cooked and caramel flavours that fresh or tinned tomatoes lack. A spoonful contributes savoury depth and colour out of proportion to its size, and it is used as a seasoning in stews, braises, soups and sauces as much as for tomato flavour.

## Strengths

Italian tomato paste is sold in tubes and tins labelled *doppio concentrato*, double concentrated, and *triplo concentrato*, triple concentrated, the second thicker and stronger. Australian supermarket paste in small tins and jars is generally of the double strength. *Sun-dried tomato paste* is a different product, made from dried tomatoes with oil and seasonings.

## Frying the paste

Tomato paste tastes raw and slightly metallic if it is simply stirred into liquid. Professional kitchens cook it first in the fat with the aromatic vegetables, stirring over moderate heat for two or three minutes until it darkens from bright red to brick red and begins to catch on the pan, a step French cooks call *pincé*. The browning develops its flavour through the Maillard reaction and caramelisation and removes the raw edge; it must stop before the paste scorches, which makes it bitter. Only then is the liquid added. In brown stocks and demi-glace the paste is roasted with the bones and mirepoix for the same reason.

## Keeping

An opened tin should be emptied into a small jar, covered with a film of olive oil and refrigerated, where it keeps for a week or two. Tubes keep for some weeks in the refrigerator once opened. A tin's worth of paste can also be frozen in tablespoons on a tray and stored in a bag, each portion ready for a single dish.`,
    sources: [{ work: "pro-chef" }, { work: "hazan" }, { work: "food-lab" }],
    substitutes: [
      { slug: "passata", name: "Passata, reduced", note: "About three times the volume, simmered down; less depth" },
      { name: "Sun-dried tomato paste", note: "Sweeter and oilier, with herbs" },
    ],
    related: ["tinned-tomatoes", "browning", "brown-stock", "savoury-depth", "maillard-reaction"],
  },
  {
    slug: "anchovies",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Anchovies",
    summary:
      "Small oily sea fish cured for months in salt, sold as fillets in oil or whole in salt, used to give sauces and dressings a deep savoury taste rather than a fishy one.",
    aka: [
      "anchovy",
      "anchovy fillets",
      "anchovy fillet",
      "anchovies in oil",
      "salted anchovies",
      "salt-packed anchovies",
      "anchovy paste",
      "white anchovies",
      "boquerones",
    ],
    body: `The European anchovy, *Engraulis encrasicolus*, is a small, silvery fish of the Mediterranean and the eastern Atlantic, caught in vast numbers off Spain, Italy and North Africa. A related species, the Australian anchovy, *Engraulis australis*, is common in southern Australian waters, though little of it is cured. For curing, the heads and guts are removed and the fish are packed in layers with salt and weighted for several months. During that time the fish's own enzymes and salt-tolerant bacteria break down proteins and fats, the flesh turns from white to a reddish brown and the flavour becomes rich, meaty and savoury. The cured fish are sold whole in salt, or filleted and packed in olive or sunflower oil.

## In cooking

Cured anchovies are among the richest sources of glutamate and inosinate in the European kitchen, and in small quantities they add savoury depth to a dish without a recognisably fishy taste. Warmed gently in oil, a fillet dissolves within a minute or two. They are the base of the Piedmontese *bagna càuda*, of tapenade, of Caesar dressing and of *pasta puttanesca*, and are cooked into lamb, beef braises, tomato sauces and salsa verde. Where they are eaten as they are, on pizza, in salads or on buttered toast, their quality matters most.

## Salted and in oil

Anchovies packed whole in salt are generally better in flavour and texture than tinned fillets, but must be rinsed, soaked briefly in water or milk, and filleted by hand, pulling the backbone away. Fillets in oil are ready to use; the best, from Spain's Cantabrian coast or from Sicily, are plump, pinkish brown and firm, not grey, mushy or excessively salty. *Boquerones*, white anchovies, are a different preparation: raw fillets marinated in vinegar, pale, soft and mild, eaten as a tapa rather than cooked.

## Keeping

Opened jars and tins are kept in the refrigerator with the fillets covered in oil, where they last for several weeks. Salt-packed anchovies keep for months in the refrigerator, provided the fish remain buried in salt.`,
    sources: [MCGEE_FISH, { work: "thesaurus" }, { work: "hazan" }, { work: "sfah" }],
    substitutes: [
      { slug: "fish-sauce", name: "Fish sauce", note: "About 1 teaspoon for 2 fillets, where the anchovy is to melt in" },
      { slug: "worcestershire-sauce", name: "Worcestershire sauce", note: "Milder, sweet and spiced" },
    ],
    related: ["savoury-depth", "umami", "fish-sauce", "salsa-verde-and-chimichurri", "capers"],
  },
  {
    slug: "capers",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Capers",
    summary:
      "The unopened flower buds of a Mediterranean shrub, pickled in brine or vinegar or cured in salt, giving a sharp, salty, faintly mustardy savour to sauces and dressings.",
    aka: ["caper", "baby capers", "salted capers", "capers in brine", "capers in salt", "nonpareil capers", "caperberries", "caper berries", "caperberry"],
    body: `The caper bush, *Capparis spinosa*, is a sprawling shrub that grows wild on rocky ground and old walls around the Mediterranean, and is cultivated on the Italian islands of Pantelleria and Salina, and in Spain, Morocco and Turkey. Its flower buds are picked by hand before they open, sorted by size and cured. Raw, they taste only bitter and grassy. Curing in salt or brine for some weeks develops their flavour: the buds contain a glucosinolate, the same class of compound that gives mustard and horseradish their pungency, which breaks down into a sharp, mustard-like aroma.

## Sizes and cures

Capers are graded by size, the smallest, *nonpareil*, being the most prized for their firmness and delicacy; larger buds are cheaper and have a stronger, coarser flavour. They are sold in two ways. Capers in brine or vinegar are the more common in Australian supermarkets, and taste chiefly of the pickling liquid. Capers in salt keep more of their own floral, mustardy flavour; they must be rinsed and soaked for ten minutes or so before use, or they will oversalt a dish. Caperberries, the elongated fruit that follows the flower, are pickled whole on their stalks and served with drinks or with cured meats.

## In cooking

Capers are used where a dish needs sharpness and salt to cut its richness: in tartare sauce, salsa verde, tapenade and *vitello tonnato*, with smoked salmon, in the sauce of veal or chicken *piccata*, in *pasta puttanesca* and in brown butter with fish. Drained, dried and fried in hot oil for a minute, they open like small flowers and turn crisp, and are scattered over salads and fish. As their flavour fades with long cooking, they are usually added towards the end.

## Keeping

Brined capers keep for months in the refrigerator once opened, provided they stay covered by their liquid. Salted capers keep for a year or more in a cool place.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "alexander" }],
    substitutes: [
      { slug: "olives", name: "Green olives, chopped", note: "Milder and oilier" },
      { name: "Chopped cornichons or dill pickles", note: "In tartare sauce and dressings; sharper and sweeter" },
    ],
    related: ["anchovies", "olives", "salsa-verde-and-chimichurri", "mayonnaise-and-aioli"],
  },
  {
    slug: "olives",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Olives",
    summary:
      "The fruit of the olive tree, inedibly bitter when picked and made palatable by curing in lye, brine or salt, green when picked unripe and black when picked ripe.",
    aka: [
      "olive",
      "kalamata olives",
      "kalamata olive",
      "green olives",
      "black olives",
      "ligurian olives",
      "sicilian olives",
      "pitted olives",
      "manzanilla olives",
      "castelvetrano olives",
      "nicoise olives",
      "niçoise olives",
      "stuffed olives",
    ],
    body: `The olive tree, *Olea europaea*, has been cultivated around the Mediterranean for some six thousand years, and its fruit is eaten as well as pressed for oil. A fresh olive cannot be eaten from the tree: it contains a bitter phenolic compound, oleuropein, in quantities that make it unpalatable. Every table olive has been cured to remove or break down that bitterness, and the method of curing, together with the variety and the ripeness at picking, determines its character. Green olives are picked unripe, firm and pale; black olives are picked fully ripe, when they have turned purple or black on the tree.

## How olives are cured

There are three principal methods. In the Spanish method, green olives are soaked for some hours in a dilute solution of lye, sodium hydroxide, which breaks down the oleuropein quickly, then rinsed and fermented in brine for some months; Spanish Manzanilla olives and the bright green, buttery Castelvetrano olives of Sicily are cured with lye. In the Greek or natural method, olives are fermented in brine alone for months, losing their bitterness slowly and keeping more of it, with a fuller, winey flavour; Kalamatas are cured this way and finished in vinegar. Dry-salt curing packs ripe black olives in salt until they shrivel, giving wrinkled, intense, slightly bitter olives. The uniformly black, mild olives sold in tins and on pizza are green olives cured in lye and darkened by exposure to air, their colour fixed with an iron salt.

## Varieties

The olives most often seen in Australian delicatessens are the large, purple-black Kalamata of Greece, the small, brown-purple Ligurian or Taggiasca and the French Niçoise, the green Sicilian and Castelvetrano and the Spanish Manzanilla, often stuffed. Australia has an olive industry of its own in South Australia, Victoria, Western Australia and New South Wales, much of it for oil, and Australian-grown Kalamatas and other table olives are widely available. Olives are harvested in autumn and winter, from about April to July, and are cured for months before sale.

## In cooking

Olives are eaten as they are, with drinks; dressed with oil, citrus zest, garlic and herbs; and cooked into braises of chicken, lamb and rabbit, Provençal and Moroccan dishes especially, in *pasta puttanesca* and on pizza. Tapenade is olives pounded with capers, anchovies and oil. Olives bought with their stones in have better flavour and texture than pitted ones; the stone is removed by pressing the olive under the flat of a knife.

## Keeping

Olives in brine or oil keep for months in the refrigerator, covered by their liquid. A white film on the surface of the brine is usually a harmless yeast, but olives that are soft, smell off or show coloured mould are discarded.`,
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "larousse" }],
    substitutes: [{ slug: "capers", name: "Capers", note: "Sharper and saltier; use fewer" }],
    related: ["olive-oil", "capers", "anchovies", "lacto-fermentation"],
  },
  {
    slug: "coconut-milk",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Coconut milk",
    summary:
      "The rich white liquid pressed from grated coconut flesh and water, sold in tins as cream and milk, the fat and body of many South and Southeast Asian curries and desserts.",
    aka: ["coconut cream", "coconut milks", "light coconut milk", "lite coconut milk", "light coconut cream", "coconut milk powder", "tinned coconut milk"],
    body: `Coconut milk is not the clear liquid inside a coconut, which is coconut water. It is made by grating the white flesh of a mature coconut, mixing it with hot water and squeezing it through cloth. The first pressing gives a thick, rich liquid; the same flesh pressed again with more water gives a thinner one. Traditionally the first is the cream and the second the milk, and Thai cooks use them separately, the cream to fry curry paste and enrich a dish, the milk to make up its liquid.

## Cream and milk in tins

Tinned coconut products are labelled cream or milk by their richness, coconut cream having the higher proportion of coconut and fat. Light versions are diluted with water. Left to stand, the fat rises to the top of the tin as a thick cream over a thin liquid; many brands add gums such as guar to keep the two together, and tins without additives separate more. A tin labelled coconut milk may be used as cream by spooning off the thick top layer from an unshaken tin. Coconut milk powder, dried and reconstituted with water, is useful in small quantities.

## Cracking the cream

In Thai curries the coconut cream is simmered in a wok until most of its water has evaporated and its fat separates in a shining layer, which Thai cooks call *cracking* the cream; the curry paste is then fried in that oil until fragrant before the meat and the rest of the milk go in. Tins stabilised with gums resist cracking, and cooks who want it buy brands without them or add a spoonful of oil. In Indian, Malaysian and Sri Lankan cooking coconut milk is generally added after the spices have been fried, and simmered gently, as hard boiling can make it curdle and grainy.

## Other uses

Coconut milk enriches soups such as *tom kha* and laksa, sticky rice, rice puddings and the custards and sweets of Southeast Asia, and stands in for dairy cream in vegan cooking. Coconut cream can be whipped when well chilled, using only the solid fat.

## Keeping

Unopened tins keep for a year or more. Once opened, coconut milk is moved to a covered container, refrigerated and used within three or four days, as it sours quickly; it freezes well, though it may need whisking when thawed.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }, { work: "thesaurus" }],
    substitutes: [
      { name: "Cream or evaporated milk", note: "In a pinch for richness, without the coconut flavour" },
      { slug: "desiccated-coconut", name: "Desiccated coconut, soaked and squeezed", note: "Blended with hot water and strained; thinner" },
    ],
    related: ["curry-pastes-and-spice-pastes", "coconut-oil", "desiccated-coconut", "emulsions"],
  },
  {
    slug: "stock-cubes-and-powders",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Stock cubes and powders",
    summary: "Concentrated, mostly salt-based flavourings sold as cubes, powders, pastes and ready-made liquids to stand in for homemade stock.",
    aka: [
      "stock cube",
      "stock cubes",
      "stock powder",
      "stock powders",
      "liquid stock",
      "boxed stock",
      "bouillon cube",
      "bouillon cubes",
      "bouillon powder",
      "stock concentrate",
      "chicken stock powder",
      "chicken stock cube",
      "beef stock cube",
      "beef stock powder",
      "vegetable stock powder",
      "vegetable stock cube",
      "chicken style stock",
    ],
    body: `Commercial stocks descend from the meat extract that the German chemist Justus von Liebig devised in the 1840s, a concentrate of beef boiled down to a paste, which was manufactured on a large scale in South America from the 1860s. The stock cube followed early in the twentieth century. Today they come in several forms: hard cubes, granulated powders, gels and pastes in tubs, and ready-to-use liquid stock in cartons.

## What they contain

Cubes and powders are made largely of salt, with flavour enhancers, sugars, fat, starch, dried vegetables and herbs, and yeast extract. Their savoury taste comes chiefly from monosodium glutamate (621) or glutamate-rich yeast extract, often with the nucleotides inosinate and guanylate (627, 631 or 635), which strengthen it. Many contain little or no meat; vegetarian stocks labelled *chicken style* or *beef style*, made popular in Australia by the brand Massel, are made entirely from vegetable products. Liquid stocks in cartons, now the form most often bought, are closer to a real stock, cooked from bones or vegetables, but are usually weak and well salted, and contain too little gelatine to give a sauce body or to set when chilled.

## Using them

They are best used at lower strength than the packet suggests, and the dish seasoned at the end, since salt is their main ingredient. A liquid made from them should never be reduced much: reduction concentrates the salt along with the flavour, so that a pan sauce or a risotto made with a full-strength cube can become inedibly salty. For the same reason a sauce that depends on body from gelatine, a jus or a glossy reduction, cannot be made with them; that requires stock made from bones. For soups, braises, risotto and gravy at moderate strength they are a reasonable convenience, and a little powder dissolved directly into a braise works as a seasoning.

## Choosing and keeping

Brands vary greatly in salt, reduced-salt kinds holding much less than regular ones, and in the strength of their flavour enhancers; the sodium per 100 ml on the nutrition panel allows them to be compared. Cubes and powders keep for a year or more in a dry cupboard. Opened cartons are refrigerated and used within about four days, and pastes in tubs keep for some weeks in the refrigerator.`,
    sources: [{ work: "pro-chef" }, { work: "larousse" }, { work: "food-lab" }],
    substitutes: [
      { slug: "stock", name: "Homemade stock", note: "Better in every respect where there is time" },
      { slug: "dashi", name: "Dashi", note: "Made in minutes from kombu and katsuobushi; a different flavour" },
      { name: "Water with soy sauce or miso", note: "For a quick savoury liquid; season with care" },
    ],
    related: ["stock", "white-chicken-stock", "vegetable-stock", "savoury-depth", "umami"],
  },
  {
    slug: "tinned-fish",
    kind: "ingredient",
    parent: "tins-and-jars",
    name: "Tinned fish",
    summary: "Tuna, salmon, sardines and other fish cooked in the sealed tin, a shelf-stable source of protein for salads, sandwiches, pasta and fishcakes.",
    aka: [
      "canned fish",
      "tinned tuna",
      "canned tuna",
      "tuna in oil",
      "tuna in olive oil",
      "tuna in springwater",
      "tuna in brine",
      "tinned salmon",
      "canned salmon",
      "red salmon",
      "pink salmon",
      "tinned sardines",
      "canned sardines",
      "sardines in oil",
      "tinned mackerel",
    ],
    body: `Fish is tinned by packing it raw or briefly precooked into the tin with oil, brine, water or a sauce, sealing it and cooking it under pressure at around 115 to 121 °C, which makes it safe to keep at room temperature for years. The long heating cooks the fish through and firms it, and softens the bones of salmon and sardines until they can be crushed with a fork and eaten, a useful source of calcium. Tinned fish tastes and behaves quite differently from fresh fish of the same species, and has its own dishes.

## Tuna

Most tinned tuna is skipjack, *Katsuwonus pelamis*, a small, fast-growing species with darker, softer flesh, labelled in some countries as *light* tuna. Albacore, sold as *white* tuna, is paler, firmer and milder, and yellowfin is also tinned. Tuna packed in olive oil, the Italian and Spanish style, is moister and richer than tuna in springwater or brine, and is the one called for in *vitello tonnato*, salade niçoise and pasta with tuna. Tuna in jars, often ventresca, the belly, is a delicacy. The species tinned are smaller and shorter-lived than the large tuna sold fresh and carry less mercury, and FSANZ places tinned tuna among the fish that pregnant women and young children may eat two to three serves of a week.

## Salmon and sardines

Tinned salmon is Pacific salmon, not the Atlantic salmon farmed in Tasmania: deep red sockeye, sold as red salmon, which is richer and dearer, and the paler, milder pink salmon. It is packed with its skin and soft bones, which are usually mashed in. It is the salmon of Australian fishcakes, salmon patties and mornay. Sardines are tinned whole or as fillets, in oil, tomato or brine; Portuguese, Spanish and Moroccan sardines in olive oil are the best regarded, and in France some are sold as vintage sardines, kept for years in the tin as the oil and fish mellow together. Mackerel is tinned in the same way and is similar in character.

## Using and keeping

Oil-packed fish can be drained, but its oil carries flavour and can be used in the dressing. Tinned fish needs no further cooking and is better heated gently, if at all; long cooking in a sauce dries it. Unopened tins keep for years. Leftovers are moved to a covered container, refrigerated and eaten within two days.`,
    sources: [MCGEE_FISH, { work: "fsanz" }, { work: "alexander" }],
    substitutes: [
      { slug: "tuna", name: "Fresh tuna, poached in oil", note: "The Italian way of making tonno sott'olio at home" },
      { slug: "salmon", name: "Fresh salmon, poached or roasted", note: "Flaked when cool; without the soft bones" },
    ],
    related: ["fish", "tuna", "salmon", "sardine", "food-safety-in-pregnancy"],
  },
  {
    slug: "condiments",
    kind: "family",
    name: "Condiments",
    summary:
      "The prepared sauces, pastes and spreads kept in the refrigerator door and put on the table, from mustard and tahini to chilli sauce, tomato sauce and Vegemite.",
    body: `A condiment, in the strict sense, is a seasoning added at the table rather than in the kitchen: salt and pepper, mustard beside a roast, tomato sauce with a pie. The word has come to cover the whole range of prepared sauces, pastes and spreads that a household buys ready-made and uses both ways, a spoonful at the table and a spoonful in the pan. They differ in origin and in what they bring, but each concentrates one or two strong flavours, heat, sharpness, sweetness, savour or richness, into a form that keeps and that can be added in small quantities to finish or correct a dish.

## The members

The family gathers condiments from many cuisines that now sit side by side in an Australian refrigerator. Mustard, the oldest of them, comes in the styles of France, England and the United States, and is as much a cooking ingredient as a condiment. Tahini, the sesame paste of the eastern Mediterranean, gives body and a nutty bitterness to hummus and dressings. The chilli sauces, sriracha, sambal oelek, sweet chilli sauce and the vinegar-based hot sauces of the Americas, and harissa, the chilli paste of Tunisia, supply heat in different forms and strengths. Kecap manis, the sweet soy sauce of Indonesia, is thick, dark and syrupy. Bought mayonnaise is the commercial form of an emulsion sauce better known made by hand. Tomato sauce, what most of the world calls ketchup, and Vegemite are the two condiments most nearly national in Australia.

## What they bring

Most condiments are built on one or more of the elements a cook uses to balance a dish. Mustard and hot sauce bring acidity from vinegar as well as pungency. Tomato sauce, sweet chilli sauce and kecap manis bring sugar, which rounds out salt and acid and helps a glaze to brown. Vegemite, tahini and the fermented chilli pastes bring savoury depth. A dish that tastes flat can often be corrected with a condiment rather than with salt alone: mustard in a dressing, a little harissa in a braise, Vegemite in a gravy.

## A short history

The word comes from the Latin *condimentum*, a seasoning, from *condire*, to season or preserve, and the two senses belong together, since most condiments began as ways of keeping a food. The Romans seasoned at the table with *garum*, a sauce of fermented fish, and with mustard ground in must. The history of ketchup shows how such sauces travel and change. The word is generally traced to a fermented fish sauce of southern China and South-East Asia, whose name appears in Malay as *kecap*, now the word for soy sauce; English cooks of the eighteenth century made ketchups of mushrooms, walnuts and oysters, thin, dark and salty, and tomato ketchup, sweetened and thickened, became an American bottled sauce in the nineteenth century. Australia's own contribution, Vegemite, was developed in Melbourne in 1922 from the yeast left over from brewing, as a local answer to the British Marmite.

## Choosing and keeping

Within each kind, quality and composition vary widely, and the ingredient list is the guide: a mustard of seeds, vinegar and salt, a tahini of sesame alone, a sambal of chillies, salt and vinegar. Most condiments are acidic, salty or sugary enough to keep well; the label's instruction to refrigerate after opening is followed for mayonnaise and for anything with fresh ingredients or little acid, and is advisable for the rest, which otherwise lose colour and aroma within some weeks. Tahini and other nut and seed pastes separate on standing and are stirred back together before use.`,
    sources: [{ work: "thesaurus" }, { work: "alexander" }, { work: "larousse" }],
    groups: [
      { title: "Sharp and pungent", members: ["mustard", "tomato-sauce-and-ketchup", "mayonnaise-bought"] },
      { title: "Hot", members: ["chilli-sauces", "harissa"] },
      { title: "Sweet and savoury", members: ["kecap-manis", "vegemite", "tahini"] },
    ],
    related: ["sauces-of-the-pantry", "seasoning-a-dish", "taste-and-flavour", "chillies-and-their-heat"],
  },
  {
    slug: "mustard",
    kind: "ingredient",
    parent: "condiments",
    name: "Mustard",
    summary:
      "The pungent seeds of plants of the cabbage family, used whole, ground to a powder or mixed with liquid into the prepared mustards of France, England and America.",
    aka: [
      "dijon mustard",
      "dijon",
      "wholegrain mustard",
      "seeded mustard",
      "english mustard",
      "hot english mustard",
      "american mustard",
      "yellow mustard",
      "mustard powder",
      "dry mustard",
      "mustard seeds",
      "mustard seed",
      "brown mustard seeds",
      "yellow mustard seeds",
      "black mustard seeds",
      "moutarde de meaux",
    ],
    body: `Mustard comes from the seeds of three plants of the cabbage family. White or yellow mustard, *Sinapis alba*, has pale, larger seeds and a mild heat felt on the tongue. Brown mustard, *Brassica juncea*, and black mustard, *Brassica nigra*, have smaller, darker seeds and a sharper, volatile pungency that rises into the nose; brown has largely replaced black in commerce because it can be harvested by machine. Black and brown seeds are the ones fried whole in oil at the start of many Indian dishes.

## Where the heat comes from

Dry mustard seed has almost no smell or heat. The seeds contain glucosinolates and, separately, an enzyme, myrosinase; when the seed is crushed and wetted, the enzyme converts the glucosinolates into the pungent isothiocyanates, in brown and black mustard chiefly allyl isothiocyanate, the same compound that makes horseradish and wasabi sting. The reaction takes about ten minutes and is best in cold water. Hot water and acid both slow or stop the enzyme, so mustard powder is mixed with cold water and left to stand before any vinegar goes in. The pungent compounds are volatile, and heat drives them off: mustard cooked into a sauce or added at the start of a braise loses most of its bite and contributes flavour and acidity instead.

## A short history

Mustard seed has been used as a spice since antiquity in India, the Mediterranean and China. The Romans ground it and mixed it with *mustum*, the unfermented juice of grapes, and the English word, through the French *moutarde*, comes from that must. The prepared mustard of medieval Europe was made in this way, with must, verjuice or vinegar, and Dijon, in a wine-growing region of Burgundy, had a guild of mustard-makers by the seventeenth century. English mustard took a different course. It was sold as a fine dry flour, to be mixed with water at the table, and Jeremiah Colman, a miller of Norwich, began making it in 1814; the firm's yellow tins became the standard form. Indian cooking kept the whole seed, fried in oil until it pops, and the pungent oil pressed from brown mustard seed, which is the cooking fat of Bengal.

## Prepared mustards

*Dijon* mustard is made from brown seeds with their husks removed, mixed with white wine, verjuice or vinegar and salt, smooth, pale and hot; the name describes a method, not an origin, and most of the seed now comes from Canada. *Wholegrain* or seeded mustard, in the style of Meaux, keeps the seeds partly whole and is milder. *English* mustard, sold as a powder and as a paste, is a blend of yellow and brown seed, fiercely hot when freshly mixed. *American* yellow mustard is made from white seed with vinegar and turmeric, mild and sharp.

## In cooking

Besides its place beside roast beef, ham and sausages, mustard is a stabiliser: the mucilage of its seed coat and its fine particles help hold an emulsion, and a teaspoon of Dijon is whisked into vinaigrettes and mayonnaise for that reason as well as for flavour. It seasons cheese sauces and Welsh rarebit, coats lamb racks and pork before roasting, and finishes pan sauces for steak and chicken. Since cooking drives off its heat, mustard that should be tasted as mustard is stirred into a sauce at the end, off the boil.

## Buying and keeping

Australian supermarkets stock Dijon, wholegrain, English and American mustards, mustard powder and yellow and brown seed; Indian grocers sell brown and black seed in larger, cheaper packets, and mustard oil. A good prepared mustard lists seed, vinegar or wine, and salt, with little else. Mustard powder keeps for a year or more in a sealed tin. Prepared mustards lose their pungency steadily once opened, as the volatile compounds escape, and keep their flavour best in the refrigerator, where a jar remains good for some months.

## Making mustard

Mustard is easily made at home, and the method follows from the chemistry. The seed is cracked or ground, wetted with cold water and left for ten to fifteen minutes while the enzyme develops the heat, and only then is vinegar added, which stops the reaction and fixes the strength. Vinegar added at the start gives a milder mustard; the longer the wet seed stands before the acid goes in, the hotter the result, up to the point at which the reaction is complete. Fresh mustard is harsh and somewhat bitter, and is left for a day or two in the refrigerator to mellow. A mortar and pestle or an electric spice grinder cracks the seed; a small food processor does not grind it finely but gives a coarse, wholegrain texture. No other equipment is needed.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    practice: [
      {
        name: "Wholegrain mustard",
        serves: 12,
        shows:
          "The order of water and acid. Half the seed is ground and left wet with cold water so that the enzyme can develop the heat, and the vinegar that follows fixes it; the whole seed, soaked in the vinegar, stays mild and gives the texture.",
        ingredients: ["50 g yellow mustard seeds", "50 g brown mustard seeds", "80 ml cold water", "125 ml white wine vinegar", "1 tsp salt", "2 tsp honey"],
        steps: [
          "Grind half of each kind of seed to a coarse powder in a mortar or a spice grinder. Put the whole seeds in a small bowl with the vinegar and leave them to soak.",
          "Stir the cold water into the ground seed to make a thick paste and leave it for 15 minutes. Its smell will sharpen noticeably as the heat develops.",
          "Stir the soaked whole seeds and their vinegar into the paste with the salt and the honey. The mixture will look loose and will thicken as the seeds absorb the liquid.",
          "Spoon it into a clean jar, cover and refrigerate for at least 2 days before using, stirring it once a day; it will be bitter and harsh at first and mellow as it stands. Add a spoonful of water if it becomes too stiff. It keeps for 2 to 3 months in the refrigerator.",
        ],
      },
      {
        name: "Chicken thighs with a mustard cream sauce",
        serves: 4,
        shows:
          "Mustard cooked and mustard tasted. The wholegrain mustard simmered in the sauce gives body and acidity but little heat, and the Dijon stirred in off the boil keeps its bite.",
        ingredients: [
          "8 chicken thigh fillets, trimmed",
          "1 tsp salt",
          "1 tbsp olive oil",
          "2 French shallots, finely chopped",
          "125 ml dry white wine",
          "125 ml chicken stock",
          "150 ml thickened cream",
          "1 tbsp wholegrain mustard",
          "1 tbsp Dijon mustard",
          "1 tbsp chopped tarragon or parsley",
          "black pepper, to taste",
        ],
        steps: [
          "Season the chicken with the salt. Heat the oil in a wide, heavy frying pan over a medium-high heat and cook the thighs, smooth side down, for 5 to 6 minutes, until well browned. Turn them and cook for 4 to 5 minutes more, until the centre of the thickest piece reads 75 °C. Lift them onto a warm plate.",
          "Pour off all but a spoonful of the fat and lower the heat to medium. Cook the shallots for 2 minutes, until soft, then pour in the wine and scrape up the browned residue. Boil until the wine has almost gone.",
          "Add the stock and boil until it has reduced by half, then add the cream and the wholegrain mustard and simmer for 2 to 3 minutes, until the sauce lightly coats a spoon.",
          "Take the pan off the heat and stir in the Dijon mustard and the herbs; do not let the sauce boil again. Taste it for salt and pepper, return the chicken and its juices to the pan, turn the pieces in the sauce and serve.",
        ],
      },
    ],
    substitutes: [
      { name: "Horseradish", note: "With roast beef; a similar sting without the acidity" },
      { name: "Wasabi", note: "In small amounts; a similar volatile heat" },
    ],
    related: ["vinaigrette", "mayonnaise-and-aioli", "emulsions", "spices", "toasting-and-blooming-spices", "mortar-and-pestle", "pan-sauces"],
  },
  {
    slug: "tahini",
    kind: "ingredient",
    parent: "condiments",
    name: "Tahini",
    summary: "A smooth paste of lightly roasted, ground sesame seeds, the base of hummus, baba ghanoush and the sesame sauces of the eastern Mediterranean.",
    aka: ["tahina", "tahini paste", "hulled tahini", "unhulled tahini", "hulled tahini paste"],
    body: `Tahini is made by soaking sesame seeds, removing their husks, roasting them lightly and grinding them to a paste as smooth and pourable as a thick cream. It is about half fat, and the oil separates on standing into a layer on top of a dense paste, which is stirred back in before use. Its flavour is nutty, rich and faintly bitter; well-made tahini, the best of it from Lebanon, Israel and Palestine and often from Ethiopian seed, is pale, runny and sweet, while poor tahini is thick, grey and harsh. Tahini made from unhulled seeds is darker, more bitter and more nutritious. It is not the same as the Chinese sesame paste of fully toasted, unhulled seeds, which is darker and more strongly flavoured.

## Seizing and loosening

When lemon juice or a little water is first stirred into tahini, the paste thickens and seizes into a stiff, grainy mass, as the seeds' proteins and carbohydrates absorb the water. Further water, added gradually while stirring, loosens it again into a smooth, creamy, pale sauce, an emulsion of sesame oil in water. Cooks who know this add the water in stages and do not mistake the stiff stage for failure. Iced water gives a particularly light, pale sauce.

## In cooking

Tahini is the binding of hummus and of baba ghanoush and the base of *tarator*, the sauce of tahini, lemon, garlic and water served with falafel, fish and roast vegetables. It dresses salads, enriches dressings and is used in sweet things: halva is made from tahini and sugar, and a spoonful gives cookies, brownies and caramel a savoury depth.

## Keeping

Tahini keeps for some months in the cupboard and longer in the refrigerator, where it becomes stiffer. It turns rancid in time, as all seed oils do, and a jar that smells of paint or old nuts is discarded. Because tahini is eaten without further cooking and has been linked to outbreaks of *Salmonella*, and hummus to *Listeria*, FSANZ advises pregnant women and other vulnerable people to avoid tahini and dips made with it unless the product is pasteurised.`,
    sources: [MCGEE_SEEDS, { work: "thesaurus" }, { work: "alexander" }],
    substitutes: [
      { name: "Smooth peanut butter or cashew butter", note: "Sweeter and less bitter; thin with water" },
      { name: "Chinese sesame paste", note: "Darker and more toasted" },
    ],
    related: ["emulsions", "dressings-and-dipping-sauces", "legumes", "nuts-and-seeds", "food-safety-in-pregnancy"],
  },
  {
    slug: "chilli-sauces",
    kind: "ingredient",
    parent: "condiments",
    name: "Chilli sauces",
    summary:
      "The bottled sauces and pastes of fresh or fermented chillies, from sriracha and sambal oelek to sweet chilli sauce and the vinegary hot sauces of the Americas.",
    aka: [
      "chilli sauce",
      "chili sauce",
      "hot chilli sauce",
      "hot sauce",
      "hot sauces",
      "sriracha",
      "sriracha sauce",
      "sambal oelek",
      "sambal ulek",
      "sweet chilli sauce",
      "sweet chili sauce",
      "thai sweet chilli sauce",
      "tabasco",
      "tabasco sauce",
      "chilli garlic sauce",
    ],
    body: `Almost every cuisine that took up the chilli after it arrived from the Americas in the sixteenth century developed a way of keeping it as a sauce or paste. They differ in whether the chillies are fresh, dried or fermented, in what accompanies them, vinegar, garlic, sugar or salt, and in how hot they are. Their heat comes from capsaicin, which the essay on chillies and their heat describes; the sauces made from small, hot varieties are hotter, and the sweet ones are mostly sugar.

## The principal kinds

*Sriracha* takes its name from Si Racha, a coastal town in Thailand, where a sauce of fermented red chillies, garlic, vinegar, sugar and salt is made as a dipping sauce for seafood and omelettes. The best-known sriracha internationally, in the bottle with the rooster, is made by Huy Fong Foods, founded in Los Angeles in 1980, and is thicker and more garlicky than the Thai sauces. *Sambal oelek* is the plain Indonesian and Malaysian chilli paste of fresh red chillies ground with salt and sometimes vinegar, its name from the *ulek*, the pestle with which it is made; it is a cooking ingredient as much as a condiment, adding clean heat to stir-fries, soups and marinades. *Sweet chilli sauce*, the Thai *nam chim kai*, was made to be eaten with grilled chicken; it is a thin syrup of sugar, vinegar, garlic and mild red chilli, and in Australia is served with spring rolls, fishcakes and almost anything fried. The *hot sauces* of Louisiana, the Caribbean and Mexico are mostly chillies and vinegar; Tabasco, made on Avery Island in Louisiana since 1868, is a mash of tabasco peppers and salt aged in oak barrels for up to three years, then mixed with vinegar.

## A short history

The chilli is native to the Americas, where it had been cultivated for several thousand years before Columbus, and the peoples of Mexico ground it with salt, tomatoes and other ingredients into the sauces the Spanish recorded as *salsas*. Portuguese and Spanish traders carried it to Africa, India and South-East Asia within decades of its arrival in Europe, and it was taken up so completely that the chilli pastes of Indonesia, Thailand, Korea and Sichuan now seem native to them. The bottled sauce of vinegar and chillies is a later, largely American form. Edmund McIlhenny's Tabasco, first sold after the American Civil War, set the pattern of a salted, aged mash finished with vinegar, which most commercial hot sauces still follow in some form.

## Why the methods keep

A chilli sauce must be kept safe as well as hot, and each traditional method does so in its own way. A fermented sauce is made by salting chillies, usually at 2 to 3 per cent of their weight, and leaving them for one to several weeks. The salt holds back spoilage organisms while the lactic acid bacteria naturally present on the chillies multiply and turn their sugars into lactic acid, which sours the mash and deepens its flavour, as in any vegetable ferment. Vinegar added at the end makes the sauce more acid still and stops the fermentation. A cooked sweet sauce relies on vinegar and a heavy load of sugar. Fresh chillies and garlic are low in acid, and a sauce of them blended raw with oil or water and no vinegar keeps only a few days in the refrigerator. Garlic or chilli kept in oil at room temperature carries a risk of botulism and is not made at home for keeping.

## Choosing

Supermarkets stock sriracha, sambal oelek, sweet chilli sauce and several American hot sauces; Asian grocers carry the wider range of Thai, Vietnamese, Malaysian and Chinese sauces, often at better prices. For a homemade sauce, long red chillies give colour, body and moderate heat, and a few bird's eye chillies added to them raise the heat without thinning the flavour. Red chillies ripen in late summer and autumn, when they are cheapest. Gloves are worn to cut a large quantity, since capsaicin on the skin burns for hours and is easily carried to the eyes.

## The gear

A blender gives the smoothest sauce and a food processor a coarser one; a fine sieve removes seeds and skins for a pouring sauce. A ferment needs a glass jar, a weight to keep the chillies under the brine, such as a small jar or a zip-lock bag of brine, and a loose lid that lets gas escape. Bottles and jars are washed in hot soapy water and rinsed well, or run through a dishwasher.

## Using them

Chilli sauces are added at the end of cooking or at the table, since long cooking dulls their aroma, though sambal oelek is fried with the aromatics at the start. A teaspoon of sriracha or sambal sharpens mayonnaise, marinades and noodle dishes. Vinegar-based hot sauces add acidity as well as heat and are used a few drops at a time on eggs, oysters, soups and in a Bloody Mary.

## Keeping

Their acidity, salt or sugar keeps them well. Opened bottles are best kept in the refrigerator, where they hold their colour and aroma for months; at room temperature they darken. Homemade sauces are kept in the refrigerator from the start.`,
    sources: [MCGEE_SPICES, { work: "katz" }, { work: "thesaurus" }, { work: "alexander" }],
    practice: [
      {
        name: "Fermented red chilli sauce",
        serves: 20,
        shows:
          "A hot sauce made in the manner of the bottled ones. Salt lets the chillies sour by lactic fermentation over a week or two, and the vinegar added at the end stops it and makes the sauce more acid still.",
        ingredients: [
          "500 g long red chillies, stems removed, roughly chopped",
          "4 bird's eye chillies, stems removed",
          "4 cloves garlic, peeled",
          "15 g salt",
          "125 ml white vinegar",
          "1 tbsp caster sugar",
        ],
        steps: [
          "Wearing gloves, pulse the chillies, the garlic and the salt in a food processor to a coarse mash. Weigh it: the salt should be about 2.5 per cent of the total, so add a little more if the mash weighs much more than 600 g.",
          "Pack the mash into a clean glass jar of about 1 litre, pressing it down so that liquid rises over the top. Lay a zip-lock bag filled with water on the surface as a weight, so that no mash is exposed to the air, and cover the jar loosely.",
          "Leave it at room temperature, out of the sun, for 7 to 14 days. After 2 or 3 days it will bubble and smell pleasantly sour. Press it down daily. A white film on the surface can be skimmed off; any fuzzy or coloured mould means the batch is discarded.",
          "When it tastes clearly sour and the bubbling has slowed, blend the mash with the vinegar and the sugar until smooth. For a pouring sauce, press it through a fine sieve.",
          "Pour it into clean bottles or jars and keep it in the refrigerator, where it keeps for 3 months or more. Shake it before use, since it settles.",
        ],
      },
      {
        name: "Sweet chilli sauce",
        serves: 16,
        shows:
          "The cooked, sweet form, kept by sugar and vinegar rather than fermentation. The syrup thickens as it cools, so it is taken off the heat while it still looks thin.",
        ingredients: [
          "200 g long red chillies, stems removed, roughly chopped",
          "4 cloves garlic, peeled",
          "250 ml rice vinegar",
          "125 ml water",
          "220 g caster sugar",
          "1 tsp salt",
          "2 tsp fish sauce",
        ],
        steps: [
          "Pulse the chillies and the garlic in a food processor until finely chopped but not puréed.",
          "Put the vinegar, the water, the sugar and the salt in a saucepan and stir over a medium heat until the sugar has dissolved. Add the chilli and garlic and bring to the boil.",
          "Simmer for 12 to 15 minutes, stirring occasionally, until the sauce has reduced by about a third and the bubbles have become larger and slower. A drop on a cold saucer should be syrupy but still run.",
          "Stir in the fish sauce and let the sauce cool in the pan, where it will thicken further. Pour it into a clean jar and keep it in the refrigerator for up to a month.",
        ],
      },
    ],
    substitutes: [
      { slug: "chillies", name: "Fresh chillies, pounded with salt", note: "For sambal oelek, a near equivalent" },
      { slug: "gochujang", name: "Gochujang", note: "Thicker, sweeter and fermented" },
      { slug: "chilli-flakes", name: "Chilli flakes", note: "Heat without the sauce's acidity or garlic" },
    ],
    related: ["chillies-and-their-heat", "chillies", "harissa", "dressings-and-dipping-sauces", "lacto-fermentation", "food-processor-and-blender"],
  },
  {
    slug: "harissa",
    kind: "ingredient",
    parent: "condiments",
    name: "Harissa",
    summary:
      "The Tunisian paste of dried red chillies pounded with garlic, caraway, coriander seed and olive oil, hot and smoky, used as a condiment and to season stews and couscous.",
    aka: ["harissa paste", "rose harissa", "tunisian harissa"],
    body: `Harissa is the essential seasoning of Tunisia, made throughout the country and across the rest of the Maghreb. Its name comes from the Arabic for to pound or break up. Dried red chillies, in Tunisia often the local *baklouti*, are soaked, then pounded or ground with garlic, salt, caraway, coriander seed and olive oil into a thick, deep red paste; some versions add cumin, smoked chillies, tomato or lemon. It is moderately to very hot, with an earthy, smoky depth from the dried chillies and a warm, slightly anise note from the caraway. In 2022 UNESCO inscribed harissa, with the knowledge and practices of making it, on its list of the intangible cultural heritage of humanity.

## Rose harissa

*Rose harissa*, with dried rose petals or rosewater, is a gentler, perfumed version that became widely known in Britain and Australia through the cookbooks of Yotam Ottolenghi, who uses it often. It is used in the same ways, a little more freely.

## In cooking

In Tunisia harissa is put on the table with bread and olive oil, stirred into the broth of couscous, and cooked into stews, soups such as *lablabi*, a chickpea soup, egg dishes such as *shakshuka* and the merguez sausage. Elsewhere it seasons roast vegetables, carrots and pumpkin especially, marinades for lamb and chicken, and yoghurt or mayonnaise for a quick sauce. Fried briefly in oil before the liquid goes in, it develops a deeper flavour, as a spice paste does.

## Buying, making and keeping

Harissa is sold in tins, tubes and jars, and brands vary greatly in heat; tubes and tins from Tunisia are generally hotter and plainer than jars made for Western shops. It is easily made at home from dried chillies and toasted, ground spices. Once opened it is refrigerated with a thin layer of olive oil on top, and keeps for a month or more.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    substitutes: [
      { slug: "chilli-sauces", name: "Sambal oelek with ground caraway and cumin", note: "Brighter and less smoky" },
      { slug: "gochujang", name: "Gochujang", note: "Sweeter and fermented; a different cuisine" },
    ],
    related: ["chilli-sauces", "chillies-and-their-heat", "curry-pastes-and-spice-pastes", "toasting-and-blooming-spices"],
  },
  {
    slug: "kecap-manis",
    kind: "ingredient",
    parent: "condiments",
    name: "Kecap manis",
    summary: "Indonesian sweet soy sauce, a thick, dark syrup of soy sauce cooked with palm sugar, used in fried rice and noodles, satay and marinades.",
    aka: ["ketjap manis", "kicap manis", "indonesian sweet soy sauce", "indonesian soy sauce"],
    body: `In Indonesian, *kecap*, pronounced roughly *ketchap*, means a fermented sauce, and *manis* means sweet. Kecap manis is soy sauce, traditionally made in Java from black soybeans, cooked with a large quantity of palm sugar until it is thick, almost black and syrupy, often with aromatics such as star anise, galangal or bay leaf. It is sweet first, then salty and savoury, with a caramel and molasses depth. *Kecap asin*, salty kecap, is the plain soy sauce beside it.

## In cooking

Kecap manis is the defining flavour of *nasi goreng* and *mie goreng*, the fried rice and fried noodles of Indonesia, and is used in the glaze of *sate*, in the peanut sauce served with it, in *ayam kecap*, chicken braised in sweet soy, and in the dipping sauces of chillies and shallots served at the table. It is popular in Australia as a glaze for barbecued meats and in stir-fries, and appears in many Malaysian and Singaporean dishes. Its sugar makes it caramelise and burn readily, so dishes glazed with it are cooked over moderate heat, and it is often added towards the end.

## Buying and keeping

Indonesian brands, ABC the most widespread, are sold in supermarkets and Asian grocers in Australia. Kecap manis keeps for months in the cupboard and longer in the refrigerator. A serviceable substitute can be made by simmering equal volumes of soy sauce and grated palm or dark brown sugar until syrupy.`,
    sources: [{ work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "soy-sauce", name: "Soy sauce simmered with palm or brown sugar", note: "Equal volumes, until syrupy" },
      { name: "Dark soy sauce with a little honey", note: "Thinner and less sweet" },
    ],
    related: ["soy-sauce", "sauces-of-the-pantry", "palm-sugar", "stir-frying"],
  },
  {
    slug: "mayonnaise-bought",
    kind: "ingredient",
    parent: "condiments",
    name: "Bought mayonnaise",
    summary: "Commercial mayonnaise in jars and squeeze bottles, an emulsion of oil, egg and acid made shelf-stable by pasteurised egg and enough vinegar.",
    aka: [
      "mayonnaise",
      "mayo",
      "whole egg mayonnaise",
      "whole-egg mayonnaise",
      "egg mayonnaise",
      "japanese mayonnaise",
      "kewpie mayonnaise",
      "kewpie",
      "bought aioli",
    ],
    body: `Commercial mayonnaise is made on the same principle as mayonnaise made by hand, which the entry on mayonnaise and aïoli explains: oil dispersed in tiny droplets through a little water-based liquid, held there by the emulsifiers in egg yolk. Factories use pasteurised egg, often with stabilisers such as modified starch or gums, and enough vinegar or lemon juice to make it acidic enough to keep unopened in the cupboard. The result is firmer, more uniform and blander than mayonnaise made at home.

## Kinds

In Australia, *whole-egg* mayonnaise, made with whole eggs rather than yolks alone, is the richer of the common supermarket kinds, and is closer in taste to homemade. Cheaper mayonnaises contain less oil and egg and more water, starch and sugar, and some are labelled as dressings. Japanese mayonnaise, of which Kewpie is the best known, is made with yolks only, rice vinegar and, in its Japanese form, a little monosodium glutamate, and is richer, tangier and more savoury; it is used on okonomiyaki, in sushi rolls and in many Australian kitchens as a general mayonnaise.

## Using and keeping

Bought mayonnaise serves well in sandwiches, coleslaw, potato salad and as a base for quick sauces, a tartare or a garlic aïoli made by stirring in crushed garlic, capers or herbs. It is refrigerated once opened and used by the date on the label. Being made with pasteurised egg, it is safe for pregnant women and others advised against raw egg. It lacks the flavour of a mayonnaise made with good olive oil, and where the sauce carries the dish, as in a bowl of aïoli with vegetables or a rémoulade, a homemade one is better.`,
    sources: [MCGEE_SAUCES, { work: "food-lab" }],
    substitutes: [{ slug: "mayonnaise-and-aioli", name: "Homemade mayonnaise", note: "Better flavour; keeps only a few days" }],
    related: ["mayonnaise-and-aioli", "emulsions", "raw-and-lightly-cooked-eggs"],
  },
  {
    slug: "tomato-sauce-and-ketchup",
    kind: "ingredient",
    parent: "condiments",
    name: "Tomato sauce and ketchup",
    summary:
      "The sweet, sharp bottled condiment of cooked tomato, vinegar, sugar and spices, called tomato sauce in Australia and ketchup in most of the world.",
    aka: ["tomato sauce", "ketchup", "tomato ketchup", "catsup", "bottled tomato sauce", "squeeze tomato sauce"],
    body: `What Australians call tomato sauce, and Americans and most of the world call ketchup, is a smooth condiment of tomato paste or pulp cooked with vinegar, sugar, salt, onion and spices, commonly clove, allspice and cinnamon. It balances sweetness, acidity, salt and the savouriness of concentrated tomato, which accounts for its appeal on so many foods. This entry concerns the bottled condiment; the cooked Italian sauce of tomatoes for pasta is described in its own entry, tomato sauce.

## History

The word ketchup is thought to come from a fermented fish sauce of southern China, *kê-tsiap* in the Hokkien language, which British traders met in Southeast Asia in the late seventeenth century. English cooks of the eighteenth century made ketchups of mushrooms, walnuts, oysters and anchovies, thin and salty, of which Worcestershire sauce is a surviving relative. Tomato ketchup appeared in the United States early in the nineteenth century, and the thick, sweet bottled version made by Heinz from 1876 set the form that is now universal.

## In Australia

Tomato sauce is the condiment of the meat pie, the sausage roll and the sausage sizzle. Recipes vary from brand to brand in sweetness, thickness and spice. *Barbecue sauce* is a related condiment, darker, sweeter and often smoked. Low-sugar and no-added-salt versions are common.

## In cooking

Beyond the table, tomato sauce is used in glazes for meatloaf and ribs, in the sweet and sour dishes of Chinese-Australian cooking, in seafood cocktail sauce mixed with mayonnaise, and in the Singapore chilli crab sauce, where its sweetness and acidity are wanted. Its sugar makes it brown and burn quickly under the grill.

## Keeping

Its acidity, sugar and salt keep it well. Unopened bottles last a year or more; once opened, most makers recommend the refrigerator, where it keeps its colour and flavour for months.`,
    sources: [{ work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "tomato-paste", name: "Tomato paste with vinegar and sugar", note: "In cooking; simmered briefly" },
      { slug: "passata", name: "Passata", note: "In a glaze or sauce, with sugar and vinegar to taste" },
    ],
    related: ["tomato-sauce", "tomato-paste", "worcestershire-sauce", "sugar"],
  },
  {
    slug: "vegemite",
    kind: "ingredient",
    parent: "condiments",
    name: "Vegemite",
    summary: "Australia's dark, salty yeast-extract spread, made from the yeast left over from brewing, eaten thinly on toast and used as a savoury seasoning.",
    aka: ["yeast extract", "yeast spread", "marmite", "promite", "vegemite spread"],
    body: `Vegemite was developed in Melbourne in 1922 by the chemist Cyril Callister for the food company Fred Walker & Co., which wanted an Australian alternative to the British Marmite, then imported and in short supply after the First World War. It went on sale in 1923. Over the following decades it became a fixture of Australian breakfasts and school lunches, and in 2017 the brand returned to Australian ownership when Bega Cheese bought it from Mondelēz.

## How it is made

Yeast extracts are made from the spent brewer's yeast that collects in the bottom of beer vats. The yeast is mixed with salt and warmed so that its own enzymes break down its cells and proteins, a process called autolysis. The soluble part is separated from the cell walls and concentrated by evaporation into a dark, sticky paste, to which Vegemite adds salt, malt extract and vegetable extract. Autolysis releases large quantities of free glutamic acid and nucleotides, which give yeast extract its intense savoury taste. Yeast extracts are also rich in B vitamins, thiamin, riboflavin, niacin and folate, and Vegemite was promoted for them from the late 1930s.

## Relatives

British Marmite, made since 1902 in Burton upon Trent, is runnier and sweeter. The Marmite sold in New Zealand is a different product, made by Sanitarium to its own recipe. Promite, made in Australia, is sweeter and milder.

## In cooking

Vegemite is eaten spread very thinly on hot buttered toast; spread thickly, it is overwhelmingly salty. As a seasoning it does for a dish what anchovy or soy sauce does: a teaspoon dissolved into a gravy, a beef stew, a bolognese or a vegetable stock adds depth and colour without an identifiable taste of its own. It is also used in cheese scrolls and savoury scones. Because it is very salty, other salt in the dish is reduced.

## Keeping

Vegemite keeps for many months in the cupboard once opened, and does not need refrigeration.`,
    sources: [{ work: "alexander" }, { work: "food-lab" }, { work: "larousse" }],
    substitutes: [
      { slug: "miso", name: "Miso", note: "As a seasoning in stews and gravies; milder" },
      { slug: "soy-sauce", name: "Soy sauce", note: "As a seasoning; thinner, less malty" },
    ],
    related: ["savoury-depth", "umami", "yeast-and-fermentation", "gravy"],
  },
  {
    slug: "baking-pantry",
    kind: "family",
    name: "Baking pantry",
    summary:
      "The flavourings, setting agents and raising agents a baker keeps beside the flour and sugar: vanilla, cocoa, gelatine, the chemical leaveners, cream of tartar, dried yeast and coconut.",
    body: `Flour, sugar, butter and eggs make the structure of most baking, and they are treated in their own entries. Around them sits a smaller set of ingredients used in teaspoons and grams rather than cups, each with a particular job: to flavour, to set, to raise or to stabilise. Because they are used in small quantities, their effect is easy to underestimate and their failures are easy to misattribute. A cake that fails to rise is more often the fault of old baking powder than of the method; a mousse that will not set may be the gelatine's strength or the fresh pineapple folded into it.

## The members

The family falls into three groups. Vanilla, cocoa and desiccated coconut are flavourings, each with a long history in Australian baking; vanilla is the most widely used flavouring in sweet cooking, cocoa the most practical way to give a cake the taste of chocolate, and coconut the ingredient of the lamington and the Anzac biscuit. Baking powder, bicarbonate of soda, cream of tartar and dried yeast are raising agents or their helpers, the chemical leaveners giving off carbon dioxide by reaction and yeast by fermentation. Gelatine, alone in the family, is a setting agent, the protein that turns liquids into jellies, mousses, panna cotta and cheesecakes.

## Measuring them

These ingredients are measured with particular care, because small differences matter. A level teaspoon is meant unless the recipe says otherwise, scraped flat with the back of a knife. Australian recipes use a 20 ml tablespoon, where British and American recipes use 15 ml, so a tablespoon of gelatine or cocoa from an overseas recipe is three quarters of an Australian one; teaspoons are 5 ml everywhere. Weighing is more reliable still for gelatine and yeast, whose strength varies by type, and the conversions between leaf and powder gelatine, or between fresh, active dried and instant yeast, are given in their entries.

## Keeping them

Most of the family keeps well, but not indefinitely, and their failures are quiet. Baking powder and bicarbonate of soda lose strength over a year or so, faster in a humid kitchen, and should fizz vigorously when tested. Dried yeast weakens once opened unless sealed and refrigerated. Desiccated coconut, being mostly fat, turns rancid in warm weather. Cocoa and vanilla lose aroma slowly. Gelatine and cream of tartar keep almost indefinitely if dry. Everything is stored airtight, away from the oven's heat and the steam of the kettle, and a date written on the packet when it is opened saves guessing.`,
    sources: [{ work: "bakewise" }, MCGEE_DOUGHS, { work: "alexander" }],
    groups: [
      { title: "Flavourings", members: ["vanilla", "cocoa", "desiccated-coconut"] },
      { title: "Raising agents", members: ["baking-powder-and-bicarbonate-of-soda", "cream-of-tartar", "dried-yeast"] },
      { title: "Setting", members: ["gelatine"] },
    ],
    related: ["baking-is-chemistry", "leaveners", "gels-and-thickening", "scales-and-measuring", "conversions"],
  },
  {
    slug: "vanilla",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Vanilla",
    summary:
      "The cured seed pod of a tropical climbing orchid, sold whole, as an alcoholic extract or a paste, and imitated by the cheaper essences of synthetic vanillin.",
    aka: [
      "vanilla bean",
      "vanilla beans",
      "vanilla pod",
      "vanilla pods",
      "vanilla extract",
      "pure vanilla extract",
      "vanilla essence",
      "imitation vanilla essence",
      "imitation vanilla",
      "vanilla bean paste",
      "vanilla paste",
      "vanilla sugar",
    ],
    body: `Vanilla is the fruit of *Vanilla planifolia*, a climbing orchid of the forests of Mexico and Central America, where the Totonac and later the Aztecs used it to flavour chocolate. Outside Mexico the flower has no natural pollinator, and the plant became a commercial crop elsewhere only after 1841, when Edmond Albius, a twelve-year-old enslaved boy on the island of Réunion, devised the method of hand-pollination still used today. Each flower must be pollinated by hand on the one morning it opens. Madagascar now grows most of the world's vanilla; Indonesia, Mexico, Uganda, India and Papua New Guinea grow much of the rest. In Australia a few small plantations in the rainforest country of far north Queensland grow, cure and sell their own pods.

## Curing

The green pods are picked unripe and have no aroma; their vanillin is bound to sugar as an odourless compound. They are cured over several months: killed by a dip in hot water or by sun, then sweated in blankets and boxes and slowly dried in the sun and shade. During curing the pods' enzymes free the vanillin and many other aromatic compounds, and the pods turn dark brown, supple and fragrant. Well-cured pods may show a frosting of vanillin crystals. Vanillin is the dominant note, but the other compounds, some two hundred of them, give real vanilla its depth.

## Kinds

*Bourbon* vanilla, from Madagascar, Réunion and the Comoros, is rich and creamy, the classic flavour. *Tahitian* vanilla, a different species, *V. tahitensis*, has plumper pods and a floral, almost anise perfume. Mexican vanilla is spicier and woodier.

## A short history

The Spanish brought vanilla to Europe in the sixteenth century, at first as a flavouring for drinking chocolate in the Aztec manner, and it came into its own as a flavour for creams, ices and sweets in France in the seventeenth and eighteenth centuries. For three centuries Mexico held a near monopoly, since the plants taken to Europe's botanical gardens and colonies flowered but bore no fruit. Albius's method broke that monopoly, and within a few decades Réunion, and then Madagascar and the Comoros, became the principal growers, which is why their vanilla is still called Bourbon, after the island's former name. Vanillin was identified as the main aromatic compound in the mid-nineteenth century and first synthesised in Germany in 1874, and synthetic vanillin, far cheaper than the cured pod, now supplies nearly all the vanilla flavour eaten in the world.

## Pods, extract and essence

A pod is split lengthwise and the tiny seeds scraped out with the knife; both seeds and pod are infused in warm milk or cream for custards, ice cream and panna cotta, and the used pod, rinsed and dried, flavours a jar of sugar. *Vanilla extract* is made by macerating chopped pods in alcohol and water. *Vanilla bean paste* is extract thickened with the seeds, useful where the specks are wanted. *Imitation vanilla essence* is synthetic vanillin, made from petrochemicals or wood pulp, in water and colouring; it gives the dominant note without the depth. In blind tastings of baked cakes and biscuits, where much of extract's subtler aroma is lost to the oven's heat, tasters have often found little difference; in custards and ice cream the real thing is clearly better. In Australia the word essence is used loosely for both, and the label must be read.

## Buying and keeping

Pods should be supple, oily and fragrant, not dry and brittle. Prices have swung widely with Madagascar's harvests and cyclones. Supermarkets sell pods singly or in pairs in glass tubes, which is the dearest way to buy them; specialist spice shops and online growers sell them by the 10 or 25, at a much lower price per pod. A bottle labelled *pure vanilla extract* is made from pods; one labelled *essence* or *flavouring* is usually synthetic, and the ingredient list settles it. Pods keep for months wrapped tightly in a sealed jar in a cool cupboard, not the refrigerator, where they may grow mould. Extract keeps for years.

## Using a pod

A pod gives up its flavour to fat and to warm liquid. It is split lengthwise with the point of a small knife, the seeds are scraped out with the back of the blade, and both go into the milk or cream, which is brought to a simmer and left off the heat, covered, for fifteen to thirty minutes before the pod is lifted out. The aromatic compounds dissolve readily in the milk fat, and a longer infusion gives more flavour, though a pod boiled hard for a long time loses some of its aroma. One pod flavours about 500 ml of milk or cream for a custard. A spent pod still holds some flavour, and buried in a jar of caster sugar for a week or two it makes vanilla sugar.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "bakewise" }, { work: "food-lab" }],
    practice: [
      {
        name: "Vanilla extract",
        serves: 50,
        shows:
          "Why extract is made with alcohol. The aromatic compounds of the cured pod dissolve far better in a mixture of alcohol and water than in water alone, and the extract grows stronger and darker over two months.",
        ingredients: ["6 vanilla pods", "250 ml vodka"],
        steps: [
          "Split each pod lengthwise with the point of a small knife, leaving the seeds in, and cut the pods in half across so that they fit a jar or bottle of about 300 ml.",
          "Put the pods in the clean jar and pour over the vodka, which should cover them completely. Seal it.",
          "Keep it in a dark cupboard for at least 8 weeks, shaking it once or twice a week. It will darken within days, but its flavour is thin until it has stood for two months or more.",
          "Use it as bought extract. As it is used, it can be topped up with a little more vodka and a fresh pod now and then; the pods can stay in the bottle.",
        ],
      },
      {
        name: "Vanilla custard",
        serves: 6,
        shows:
          "A pod infused in milk, where its flavour is clearest. The seeds give the custard its specks and the pod most of its aroma, and the custard is cooked only until it thickens, well short of the boil.",
        ingredients: ["500 ml full-cream milk", "1 vanilla pod", "5 egg yolks", "90 g caster sugar"],
        steps: [
          "Split the vanilla pod lengthwise and scrape out the seeds. Put the seeds and the pod in a saucepan with the milk, bring it to a simmer over a medium heat, then cover it and leave it off the heat for 20 minutes.",
          "Whisk the egg yolks and the sugar in a bowl for a minute, until pale. Lift the pod out of the milk, reheat the milk until it steams, and pour it slowly onto the yolks, whisking all the time.",
          "Return the mixture to the pan and cook it over a low heat, stirring constantly with a spatula and scraping the base, for 5 to 8 minutes, until it thickens enough to coat the spatula and a finger drawn across it leaves a clear line, at about 80 °C. Do not let it approach a simmer, or it will curdle.",
          "Strain it at once into a cold jug and stir for a minute to stop the cooking. Serve it warm, or cover the surface with baking paper and chill it.",
        ],
      },
    ],
    substitutes: [{ name: "Vanilla bean paste or extract", note: "About 1 teaspoon of paste or 2 of extract for one pod" }],
    related: ["custards", "ice-cream-and-frozen-desserts", "spices", "pairing-flavours"],
  },
  {
    slug: "cocoa",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Cocoa",
    summary:
      "The powder left when roasted cocoa beans are ground and pressed free of most of their fat, sold natural or alkalised as Dutch-processed, the baker's most concentrated form of chocolate flavour.",
    aka: [
      "cocoa powder",
      "dutch cocoa",
      "dutch-processed cocoa",
      "dutch processed cocoa",
      "dutched cocoa",
      "alkalised cocoa",
      "natural cocoa",
      "unsweetened cocoa",
      "cacao powder",
      "raw cacao powder",
    ],
    body: `Cocoa beans, the seeds of the tropical tree *Theobroma cacao*, are fermented in their pulp for some days, dried, roasted and ground into a thick paste called cocoa liquor, which is about half fat. In 1828 the Dutch chemist Coenraad van Houten patented a press that squeezed out most of this fat, the cocoa butter, leaving a hard cake that could be ground to a fine powder. Cocoa powder generally retains between about 10 and 24 per cent fat. Weight for weight it carries more chocolate flavour than chocolate, which is diluted with sugar and cocoa butter.

## Natural and Dutch-processed

Van Houten also devised the treatment of cocoa with an alkali, potassium carbonate, which became known as Dutch processing or *dutching*. Natural cocoa is acidic, with a pH of about 5 to 6, light reddish brown and sharp, fruity and slightly astringent in flavour. Dutch-processed cocoa is neutral or slightly alkaline, darker, often nearly black when heavily treated, milder and more mellow, and disperses more readily in liquid. Both are sold in Australia, and the ingredient list shows which: Dutch-processed cocoa lists an acidity regulator or alkali.

## In baking

The difference matters in recipes leavened chemically. Natural cocoa's acid reacts with bicarbonate of soda, and recipes developed for natural cocoa, many American chocolate cakes among them, rely on that reaction; Dutch-processed cocoa provides no acid, and recipes for it use baking powder. Substituting one for the other can leave a cake flat or with a soapy, alkaline taste, and changes its colour. Where a recipe uses no chemical leavening, in brownies, sauces and drinks, either may be used, and the choice is one of flavour and colour.

Cocoa's flavour develops more fully when it is mixed with hot liquid before being added to a batter, a step called blooming. Drinking chocolate is not cocoa but cocoa mixed with sugar, and is not used in its place. *Cacao* powder is a name used for cocoa processed with less heat, sold at a higher price; it behaves as natural cocoa.

## Keeping

Cocoa keeps for a year or more in an airtight container in a cool, dry cupboard.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "larousse" }],
    substitutes: [
      { slug: "chocolate", name: "Dark or unsweetened chocolate, melted", note: "Adds fat and, if dark, sugar; reduce the butter and sugar to suit" },
    ],
    related: ["chocolate", "leaveners", "baking-powder-and-bicarbonate-of-soda", "cake-methods"],
  },
  {
    slug: "gelatine",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Gelatine",
    summary:
      "A protein extracted from the collagen of animal skin and bones, sold as leaves of graded strength and as powder, which sets liquids into jellies that melt in the mouth.",
    aka: [
      "gelatin",
      "gelatine leaves",
      "gelatine leaf",
      "gelatine sheets",
      "leaf gelatine",
      "sheet gelatine",
      "powdered gelatine",
      "gelatine powder",
      "titanium gelatine leaves",
      "gold gelatine leaves",
    ],
    body: `Gelatine is made from collagen, the connective-tissue protein of skin, bones and hide, mainly of pigs and cattle and to a lesser extent of fish. The raw material is treated with acid or alkali and then with hot water, which unravels the collagen's triple helices and breaks them into shorter chains; the extract is purified, dried and sold. It is the same substance that a long-simmered stock draws from bones and that sets it to a jelly when cold. Dissolved in a warm liquid and then cooled, the protein chains begin to wind back together into helical junctions and form a network that traps the water, which is a gel. Gelatine gels set as they cool, firmly in the refrigerator, and melt again a little below body temperature, so a good jelly melts in the mouth.

## Bloom strength

The strength of a gelatine is measured by its *Bloom* number, the force in grams needed to press a plunger a set distance into a standard gel; the higher the number, the firmer the set from a given weight. Leaf gelatine is graded by metal names. In the European system, bronze, silver, gold and platinum leaves rise in Bloom strength, roughly from 140 to 230 or more, and fall in weight, from about 3.3 g to about 1.7 g, so that one leaf of any of these grades sets about the same volume of liquid; a gold leaf weighs about 2 g. Australian supermarkets sell mainly *titanium* leaves, which stand outside that scheme: each leaf weighs about 5 g, so that one titanium leaf sets a good deal more than one gold. Powdered gelatine weighs about 3 g to the level teaspoon; its Bloom is rarely stated on Australian packets.

## Converting

The equivalents are approximate, and the gelatine a recipe names is best used where possible. As a working guide, one titanium leaf is about equivalent to two level teaspoons of powdered gelatine. Stephanie Alexander, testing them, found that one titanium leaf set 250 ml of liquid where three gold leaves were needed for the same; by weight the ratio is nearer two and a half, and the difference is within the variation between brands. A moulded jelly that must stand on a plate wants more gelatine than this; a panna cotta that should tremble wants less. Australian recipes are written for titanium leaves or Australian powder; British and European recipes usually mean gold or platinum leaves, and American recipes mean powder in 7 g envelopes.

## Using it

Leaves are soaked in cold water for about five minutes until soft, squeezed and stirred into a warm liquid until dissolved. Powder is sprinkled over a little cold water and left for five minutes to swell, then dissolved over gentle heat or in the warm liquid. Gelatine is never boiled, which weakens it. Acid weakens a set a little, and sugar and milk proteins firm it. Fresh pineapple, kiwifruit, papaya, fig and ginger contain protein-digesting enzymes that prevent gelatine from setting; they must be cooked first, or the tinned fruit used.

## Alternatives

Gelatine is an animal product and is not suitable for vegetarians, and pork gelatine is avoided in halal and kosher cooking; beef and fish gelatines are made for those markets. Agar, extracted from red seaweeds, is the usual vegetarian alternative, but it behaves differently. It must be boiled to dissolve, sets at about 32 to 42 °C, quickly and at room temperature, and does not melt again until it is heated above 85 °C, so its jellies are firm, clean-cutting and slightly brittle and do not melt in the mouth. It sets at a far smaller weight than gelatine, and since powders vary, the quantity given on its packet or in a recipe written for it is safer than a conversion.

## Keeping

Kept dry, gelatine lasts for years.`,
    sources: [MCGEE_SAUCES, { work: "alexander" }, { work: "modernist" }, { work: "cookwise" }],
    substitutes: [{ name: "Agar", note: "Far less by weight; firmer and does not melt in the mouth" }],
    related: ["gels-and-thickening", "proteins-and-heat", "stock", "custards"],
  },
  {
    slug: "baking-powder-and-bicarbonate-of-soda",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Baking powder and bicarbonate of soda",
    summary:
      "The two chemical leaveners of the pantry: bicarbonate of soda, an alkali that releases carbon dioxide when it meets an acid, and baking powder, which carries its own acid with it.",
    aka: ["baking powder", "bicarbonate of soda", "bicarb soda", "bi-carb soda", "bicarb", "baking soda", "sodium bicarbonate", "gluten-free baking powder"],
    body: `Bicarbonate of soda and baking powder both raise cakes, scones, biscuits and quick breads by releasing carbon dioxide into a batter or dough, where the gas inflates the tiny bubbles of air already mixed in. How each works, how much to use and how they compare with eggs, steam and yeast is the subject of the essay on leaveners; this entry concerns them as products on the shelf.

## Bicarbonate of soda

Bicarbonate of soda is sodium bicarbonate, a fine white alkaline powder, sold in Australia in small boxes and tubs beside the baking powder and called baking soda in American recipes. It releases its gas when it meets an acid in the mixture, so a recipe that uses it includes one, buttermilk, yoghurt, golden syrup, brown sugar or natural cocoa among them, and the batter is baked promptly. Used to excess, it leaves a soapy, metallic taste and a darker colour, since alkalinity speeds browning; in gingerbread and Anzac biscuits that darkening is part of the character. Outside baking, a pinch is added to the water for dried chickpeas to soften their skins, and some cooks add it to green vegetables to keep their colour, at a cost to texture and vitamins. It is also a household cleaner, and a box kept for the oven and sink is not used for baking.

## Baking powder

Baking powder is bicarbonate of soda mixed with a powdered acid salt and a dry starch, cornflour or rice flour, which keeps the two apart by absorbing moisture and makes the powder easy to measure. It needs no acid in the recipe. The acid is named on the label by its additive number: in Australian powders it is commonly sodium acid pyrophosphate (450), which reacts partly when wetted and mostly once heated, and gluten-free powders differ only in using a starch other than wheat. Self-raising flour is plain flour with baking powder already in it, at about two teaspoons to 150 g. A quick baking powder can be mixed at home from bicarbonate and cream of tartar, in the proportions the essay on leaveners gives.

## Using the two together

Many recipes use both: enough bicarbonate to neutralise the acid ingredients, and baking powder for the rest of the lift. Because bicarbonate gives several times as much gas as the same weight of baking powder, which is mostly starch and acid, the two cannot simply be swapped; the essay on leaveners gives the proportions.

## Keeping and testing

Both lose strength slowly once opened, baking powder especially in humid weather. A teaspoon of baking powder stirred into hot water should fizz vigorously; bicarbonate is tested with a little vinegar. Each is kept airtight in a dry cupboard and replaced after a year or so.`,
    sources: [{ work: "bakewise" }, MCGEE_DOUGHS, { work: "alexander" }],
    substitutes: [
      { slug: "cream-of-tartar", name: "Bicarbonate of soda with cream of tartar", note: "One part to two, for baking powder; mix fresh" },
      { name: "Self-raising flour", note: "In place of plain flour and baking powder together" },
    ],
    related: ["leaveners", "baking-is-chemistry", "cream-of-tartar", "scones", "cake-methods"],
  },
  {
    slug: "cream-of-tartar",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Cream of tartar",
    summary:
      "Potassium bitartrate, a mild acid powder recovered from winemaking, used to stabilise beaten egg whites, keep sugar syrups from crystallising and make baking powder.",
    aka: ["potassium bitartrate", "cream of tartar powder"],
    body: `Cream of tartar is potassium bitartrate, the potassium salt of tartaric acid, the principal acid of grapes. As wine ferments and ages, this salt crystallises out of solution and forms a hard crust, *argol*, on the inside of vats and barrels, and the small glassy crystals sometimes found on the cork or in the bottom of a bottle of white wine, called wine diamonds, are the same substance. The crust is collected, purified and ground to a fine white powder. It is weakly acidic and has a mildly sour taste.

## Egg whites

Its most common use in the kitchen is in beaten egg whites for meringue, soufflés and sponges. A small amount of acid, about an eighth of a teaspoon per white, makes the foam more stable: it slows the formation of the bonds between proteins that cause overbeaten whites to turn grainy, weep and collapse, so that the whites can be beaten to a full volume with a greater margin for error. A copper bowl does a similar job by another mechanism. Lemon juice or white vinegar, in somewhat greater quantity, can be used instead.

## Sugar work and baking

In boiled sugar syrups, fondant and some icings, a pinch of cream of tartar breaks part of the sucrose into glucose and fructose, which interfere with crystallisation and keep the syrup smooth. It is the acid in homemade baking powder, mixed with two parts to one of bicarbonate of soda, and gives the American snickerdoodle biscuit its tang and chew.

## Keeping

Kept dry and airtight, cream of tartar lasts indefinitely.`,
    sources: [{ work: "mcgee", where: "Chapter 2, Eggs" }, MCGEE_SUGARS, { work: "bakewise" }],
    substitutes: [
      { name: "Lemon juice or white vinegar", note: "For egg whites, about three times the volume" },
      { slug: "baking-powder-and-bicarbonate-of-soda", name: "Baking powder", note: "Where it is paired with bicarbonate for leavening" },
    ],
    related: ["meringue", "baking-powder-and-bicarbonate-of-soda", "sugar", "the-egg"],
  },
  {
    slug: "dried-yeast",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Dried yeast",
    summary:
      "Baker's yeast dried to dormancy, sold as instant yeast to mix straight into flour or as active dried yeast to dissolve first, the leavening of most home bread.",
    aka: [
      "yeast",
      "dry yeast",
      "dried yeast sachets",
      "instant yeast",
      "instant dried yeast",
      "instant dry yeast",
      "active dry yeast",
      "active dried yeast",
      "bread machine yeast",
      "rapid rise yeast",
    ],
    body: `Dried yeast is baker's yeast, *Saccharomyces cerevisiae*, grown in a nutrient solution, filtered, and dried until the cells are dormant. How yeast leavens bread, and how fresh, active dried and instant yeast compare, is explained in the essay on yeast and fermentation; this entry concerns dried yeast as a product.

## Instant and active dried

*Active dried yeast* is dried in larger granules, with an outer layer of dead cells, and is traditionally dissolved in warm water until it foams before it is added to the flour. *Instant yeast*, also sold as rapid-rise or bread-machine yeast, is dried more gently into fine particles, contains more live cells per gram and is mixed straight into the dry ingredients. Most of the dried yeast in Australian supermarkets, in 7 g sachets and in tins, is instant, and the label says whether it needs dissolving; a sachet is the usual quantity for 500 g of flour in a standard loaf. The weights to use when a recipe names another form are in the essay on yeast and fermentation.

## Handling

Yeast is killed by heat above about 55 to 60 °C, so the water it meets is warm to the touch, not hot. Concentrated salt draws water from yeast cells and slows them, so many bakers mix the two into the flour separately, though brief contact does little harm. Too much yeast gives a fast rise and a beery, yeasty taste; many bakers use less than a recipe states and allow a longer rise for a better flavour.

## Keeping and testing

Unopened sachets keep until their date in a cool cupboard. An opened tin is sealed and refrigerated or frozen, where it keeps for some months. Yeast of uncertain age is tested by stirring a teaspoon into lukewarm water with a pinch of sugar; if it has not foamed within ten minutes it is too weak to use.`,
    sources: [MCGEE_DOUGHS, { work: "hamelman" }, { work: "bakewise" }],
    substitutes: [{ name: "Fresh yeast", note: "About three times the weight of instant yeast, twice that of active dried" }],
    related: ["yeast-and-fermentation", "making-bread", "proof", "sourdough-starter", "pizza-dough"],
  },
  {
    slug: "desiccated-coconut",
    kind: "ingredient",
    parent: "baking-pantry",
    name: "Desiccated coconut",
    summary: "The white flesh of the mature coconut, finely grated and dried, unsweetened, the coconut of the lamington, the Anzac biscuit and coconut ice.",
    aka: [
      "shredded coconut",
      "flaked coconut",
      "coconut flakes",
      "coconut chips",
      "toasted coconut",
      "dried coconut",
      "coconut threads",
      "fine desiccated coconut",
    ],
    body: `Desiccated coconut is made from the white flesh, or meat, of mature coconuts, which is pared of its brown skin, finely grated and dried at low temperature to a moisture content of a few per cent. It is about two thirds fat, mostly saturated, with a mild, sweet, nutty flavour. Most desiccated coconut sold in Australia comes from Sri Lanka, the Philippines and Indonesia. In Australia it is unsweetened; the *sweetened shredded* coconut of American recipes is moister and sweet, and American recipes using it need more sugar or a little liquid if Australian coconut is used.

## Forms

Desiccated coconut is the finest cut. *Shredded* coconut is cut in longer, thicker threads, and *flaked* coconut, or coconut chips, in broad shavings, which toast to a crisp golden curl and are used to decorate cakes and on muesli. They can be used in place of one another where texture allows.

## In baking and cooking

Desiccated coconut is the coating of the lamington, the sponge squares dipped in thin chocolate icing and rolled in coconut, and an ingredient of the Anzac biscuit, coconut ice, macaroons and many slices. It absorbs moisture in a batter and makes cakes denser and moister. In South and Southeast Asian cooking it stands in for fresh grated coconut: soaked in hot water it can be blended into a sambal or chutney, and toasted in a dry pan and pounded it becomes *kerisik*, the toasted coconut paste that thickens and flavours a beef rendang.

## Toasting and keeping

Coconut toasts quickly, in a dry frying pan over moderate heat or on a tray at about 160 °C for a few minutes, and must be stirred and watched, since it turns from golden to burnt in moments. Its high fat content makes it turn rancid, giving a soapy or stale taste; it is kept airtight in a cool cupboard for a few months, or in the freezer for longer, particularly in summer.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { name: "Fresh grated coconut", note: "Moister and sweeter; frozen grated coconut is sold in Asian grocers" },
      { name: "Ground almonds", note: "In cakes, where a nutty richness rather than coconut is wanted" },
    ],
    related: ["coconut-milk", "biscuits", "toasting-nuts-and-seeds", "nuts-and-seeds"],
  },
  {
    slug: "seaweed-and-dried-mushrooms",
    kind: "family",
    name: "Seaweed and dried mushrooms",
    summary:
      "Dried seaweeds and dried mushrooms, foods that keep for a year or more and are prized above all for the deep savoury taste they give to stocks, soups and braises.",
    aka: ["seaweed", "dried seaweed", "dried mushrooms", "sea vegetables"],
    body: `Seaweeds and mushrooms have little in common as living things. Seaweeds are algae, large, many-celled organisms of the sea that make their food from sunlight; mushrooms are the fruiting bodies of fungi, which feed on decaying matter. In the pantry they belong together. Both are sold dried, both keep for a year or more and are brought back to life by soaking, and both are among the richest natural sources of the compounds that give the savoury taste called umami. They are the foundation of the Japanese kitchen, where dashi is made from kombu and a vegetarian stock from kombu and dried shiitake, and dried porcini do a similar service in the cooking of Italy and France.

## Savoury depth

Kombu holds more free glutamate than almost any other food; it was in a broth of kombu that the Japanese chemist Kikunae Ikeda identified glutamate as the source of a distinct taste, in 1908. Dried shiitake are rich in guanylate, a nucleotide that greatly intensifies the savouriness of glutamate when the two are combined, so that kombu and shiitake together taste far stronger than either alone. Drying itself deepens the flavour of mushrooms: as they dry, their cells break down and enzymes release free amino acids and nucleotides, and new aroma compounds form, so that dried shiitake and porcini have a flavour that fresh ones lack. The essay on building savoury depth explains the chemistry and its use.

## The members

The seaweeds of the family are the three most used in Japanese cooking, each from a different group of algae. Nori is a red alga, pressed into thin sheets; kombu is a large brown kelp, sold in thick, leathery pieces for stock; wakame is a smaller brown seaweed, eaten as a vegetable in soups and salads. The dried mushrooms are shiitake, the mushroom of East Asian cooking, and porcini, the wild bolete of Europe.

## Iodine

Brown seaweeds concentrate iodine from seawater, kombu above all, sometimes to levels many times the safe daily intake in a few grams. In 2009 FSANZ coordinated the recall of a brand of soy milk whose kombu extract had made it so rich in iodine that a number of people who drank it developed thyroid illness. FSANZ's surveys have found most seaweed products safe, a few dangerously high, and its advice is that pregnant and breastfeeding women, and children, eat no more than one serve of brown seaweed a week, kombu, wakame, hijiki and arame included. Kombu steeped for dashi and removed gives up only part of its iodine to the stock, but the stock still carries some, and people with thyroid conditions are best guided by their doctor. Nori, a red seaweed, is much lower in iodine and is not covered by the advice.

## Buying and keeping

All are sold in Asian grocers and many Australian supermarkets, and a small Tasmanian industry harvests wakame and other seaweeds. They are stored airtight in a cool, dry, dark place. Damp is the principal enemy: nori turns limp and stale within hours in humid air, and dried mushrooms can grow mould or attract pests if not sealed.`,
    sources: [{ work: "tsuji" }, MCGEE_VEG, { work: "fsanz" }],
    groups: [
      { title: "Seaweeds", members: ["nori", "kombu", "wakame"] },
      { title: "Dried mushrooms", members: ["dried-shiitake", "dried-porcini"] },
    ],
    related: ["dashi", "umami", "savoury-depth", "mushrooms", "food-safety-in-pregnancy"],
  },
  {
    slug: "nori",
    kind: "ingredient",
    parent: "seaweed-and-dried-mushrooms",
    name: "Nori",
    summary:
      "Red seaweed chopped and pressed into thin, paper-like sheets, toasted to crispness and used to wrap sushi and rice balls and to garnish noodles and rice.",
    aka: ["nori sheets", "sushi nori", "yaki nori", "yakinori", "roasted seaweed", "roasted seaweed sheets", "seaweed sheets", "laver", "gim", "kim"],
    body: `Nori is made from red algae of the genus *Pyropia*, formerly classed as *Porphyra*, which are farmed on nets strung across sheltered bays in Japan, Korea and China. The young fronds are harvested in winter, washed, chopped and spread on frames in a thin layer, in a process derived from papermaking, then dried into sheets. A standard sheet measures about 21 by 19 cm. Farming nori was precarious until 1949, when the British phycologist Kathleen Drew-Baker worked out its life cycle, showing that it spends part of the year as a tiny phase living in shells; the discovery made seeding the nets reliable, and she is commemorated in Japan for it.

## Toasting

Untoasted nori is dark purple-black. Toasted over a flame or heat until it turns green and crisp, it develops a richer, nuttier and more marine aroma; most sheets sold for sushi are already toasted, labelled *yaki-nori*. Even so, they are often passed briefly over a gas flame before use to refresh them. Korean *gim* is brushed with sesame oil and salted before toasting, and is eaten as a snack or with rice.

## In cooking

Nori wraps *maki* sushi, rolled with the shiny side outward, and *onigiri*, rice balls, wrapped just before eating so that it stays crisp. It is cut into fine strips, *kizami-nori*, to scatter over noodles, rice bowls and salads, and crumbled into seasonings such as *furikake*. It softens quickly when it touches moisture, so rolls and rice balls are assembled shortly before serving. *Aonori*, the bright green flakes sprinkled on okonomiyaki and takoyaki, is a different, green seaweed.

## Buying and keeping

Nori should be glossy, evenly coloured and crisp. It absorbs moisture from the air within hours and goes limp and stale, so opened packets are sealed tightly, with the desiccant sachet they come with, and stored in a cool place or the freezer.`,
    sources: [{ work: "tsuji" }, MCGEE_VEG],
    substitutes: [{ name: "Soy paper or thin omelette", note: "As a wrapper for sushi rolls, without the flavour" }],
    related: ["kombu", "wakame", "cooking-rice", "rice"],
  },
  {
    slug: "kombu",
    kind: "ingredient",
    parent: "seaweed-and-dried-mushrooms",
    name: "Kombu",
    summary:
      "A broad, thick brown kelp from the cold seas of northern Japan, dried in leathery sheets and steeped in water as the base of dashi and the richest of all sources of savoury glutamate.",
    aka: ["konbu", "dried kelp", "dashi kombu", "kelp", "dasima", "haidai"],
    body: `Kombu is the Japanese name for several species of large brown kelp, chiefly *Saccharina japonica*, formerly *Laminaria japonica*, which grow in the cold waters around Hokkaido, where most Japanese kombu is gathered and farmed. The long fronds are harvested in summer, dried in the sun, cut and graded. They are sold as stiff, olive-black sheets, often with a fine white powder on the surface. That powder is largely mannitol, a sweet sugar alcohol, with glutamate, and is part of the flavour; kombu is wiped lightly with a damp cloth to remove grit, never washed.

## Grades

The Japanese recognise kombu by the coast it comes from. *Ma-kombu* gives a clear, sweet, refined stock and is the classic choice for dashi in Osaka and Kyoto; *Rishiri* kombu gives a clear, fragrant stock favoured in Kyoto; *Rausu* kombu is rich and strong; *Hidaka* kombu is softer and cooks tender, and is used as much for eating as for stock. Outside Japan it is usually sold simply as dashi kombu, and Korean *dasima* is used in the same way.

## Making stock

Kombu yields its glutamate to water at well below boiling point. It is steeped in cold water for half an hour or longer, or overnight in the refrigerator, and then heated gently, and is removed just before the water boils. Boiled, it releases its mucilaginous alginates, which make the stock slimy, and strong, bitter and marine flavours. The method of dashi is given in its own entry. A cold infusion, *mizudashi*, needs no heat at all.

## Other uses

Kombu is laid in the pot when cooking rice for sushi, added to dried beans as they simmer, in the belief that it helps them soften and makes them more digestible, and used to cure raw fish in *kombu-jime*, in which fillets are pressed between moistened sheets for some hours and take on its flavour. Spent kombu from dashi is sliced and simmered in soy sauce and mirin as a relish, *tsukudani*.

## Iodine and keeping

Kombu is extremely high in iodine, and is used in the quantities a stock needs rather than eaten in large amounts, as the family entry explains. It keeps for a year or more in an airtight container in a cool, dry place.`,
    sources: [{ work: "tsuji" }, MCGEE_VEG, { work: "fsanz" }],
    substitutes: [{ name: "A pinch of MSG", note: "For the glutamate alone, without kombu's aroma" }],
    related: ["dashi", "umami", "dried-shiitake", "savoury-depth", "miso"],
  },
  {
    slug: "wakame",
    kind: "ingredient",
    parent: "seaweed-and-dried-mushrooms",
    name: "Wakame",
    summary: "A tender brown seaweed, sold dried and swelling many times its size when soaked, eaten as a vegetable in miso soup and dressed salads.",
    aka: ["dried wakame", "wakame seaweed", "cut wakame", "miyeok", "seaweed salad"],
    body: `Wakame, *Undaria pinnatifida*, is a brown seaweed of the cool coasts of Japan, Korea and China, where it is farmed on ropes and is one of the most commonly eaten seaweeds. It has a soft, silky frond on a firmer central rib, and a mild, sweet, lightly briny flavour. It is sold mostly dried and cut into small pieces, sometimes salted, and occasionally fresh. In Australia it is also an introduced marine pest: first found in Tasmania in 1988, it is now common along the east coast of the state, where licensed divers harvest it, and some of it is dried and sold as Tasmanian wakame.

## Preparing it

Dried wakame is soaked in cold water for five to ten minutes, during which it swells to many times its dry volume; a tablespoon of the dry pieces is enough for a bowl or two of soup. It is drained and squeezed, and any tough rib is cut away. Long cooking makes it slippery and dissolves it, so it is added to soups at the end and heated only briefly. Salted wakame is rinsed well before soaking.

## In cooking

Wakame is the seaweed of miso soup, with tofu and spring onion, and of *sunomono*, a lightly vinegared salad with cucumber, dressed with rice vinegar, soy sauce and sugar. The bright green, sesame-dressed seaweed salad sold in Japanese restaurants and supermarkets is often made from wakame, though usually coloured and seasoned commercially. In Korea it is cooked into *miyeok-guk*, a beef or seafood soup eaten by new mothers and on birthdays. Its sprouting base, *mekabu*, is sold separately and is thicker and more mucilaginous.

## Keeping

Dried wakame keeps for a year or more in a sealed bag in a cool, dry place. Like other brown seaweeds it is high in iodine, and FSANZ's limit of one serve a week for pregnant and breastfeeding women and children, described in the family entry, applies to it.`,
    sources: [{ work: "tsuji" }, MCGEE_VEG],
    substitutes: [{ slug: "kombu", name: "Hidaka kombu, soaked and sliced", note: "Firmer and stronger" }],
    related: ["kombu", "nori", "miso", "rice-vinegar"],
  },
  {
    slug: "dried-shiitake",
    kind: "ingredient",
    parent: "seaweed-and-dried-mushrooms",
    name: "Dried shiitake",
    summary:
      "Shiitake mushrooms dried until hard, which on soaking develop a deeper, smokier flavour than fresh ones and give a savoury soaking liquid prized in Chinese and Japanese cooking.",
    aka: [
      "dried shiitake mushrooms",
      "dried shiitake mushroom",
      "dried chinese mushrooms",
      "chinese dried mushrooms",
      "dried black mushrooms",
      "dried black chinese mushrooms",
      "donko",
      "flower mushrooms",
    ],
    body: `Shiitake, *Lentinula edodes*, is a mushroom of East Asia that grows on dead hardwood, traditionally oak and chestnut, and has been cultivated on logs in China and Japan for many centuries; most is now grown on blocks of sawdust. It is eaten fresh, but in Chinese and Japanese cooking the dried mushroom is the more important ingredient, and is treated as a different one.

## What drying does

Drying transforms the shiitake's flavour. As the mushroom dries and is later soaked, enzymes break down its nucleic acids into guanylate, a nucleotide that greatly intensifies the savoury taste of glutamate, and produce lenthionine, a sulphur compound responsible for the deep, smoky, almost meaty aroma of the soaked mushroom. Dried shiitake thus taste stronger and more savoury than fresh. Sun-dried mushrooms also gain vitamin D from the sun's ultraviolet light.

## Grades

Japanese and Chinese grades distinguish thick-capped mushrooms picked before the cap opens fully, *donko*, which are meaty and the most valued, especially *hana-donko*, flower mushrooms, whose caps crack into a pale, flower-like pattern in cold, dry weather; and thin, flat, open caps, *koshin*, which soak more quickly and suit stocks and dishes where they are sliced.

## Soaking

Dried shiitake are rinsed and soaked in cold water, in the refrigerator, for several hours or overnight, which gives the fullest flavour and texture; in a hurry they are soaked in warm water for 30 minutes or more, with a small plate to keep them submerged. The tough stems are cut off and kept for stock. The soaking liquid, strained of any grit, is a savoury stock in itself, and is used in the dish or combined with kombu as a vegetarian dashi.

## In cooking

Soaked shiitake are braised whole with soy sauce and sugar for Chinese banquet dishes and New Year vegetarian dishes, sliced into stir-fries, hot and sour soup, dumpling fillings, sticky rice and *chawanmushi*, and simmered in Japanese *nimono*. They keep for a year or more in an airtight container in a cool, dry place.`,
    sources: [{ work: "tsuji" }, { work: "young" }, MCGEE_VEG],
    substitutes: [
      { slug: "mushrooms", name: "Fresh shiitake", note: "Milder; no soaking liquid" },
      { slug: "dried-porcini", name: "Dried porcini", note: "Earthier, a European flavour" },
    ],
    related: ["mushrooms", "kombu", "dashi", "umami", "dried-porcini"],
  },
  {
    slug: "dried-porcini",
    kind: "ingredient",
    parent: "seaweed-and-dried-mushrooms",
    name: "Dried porcini",
    summary:
      "Slices of the wild cep, Boletus edulis, dried to concentrate their rich, nutty, woodland flavour, used in small quantities in risotto, sauces, braises and soups.",
    aka: ["porcini", "dried porcini mushrooms", "porcini mushrooms", "cep", "ceps", "dried ceps", "penny bun", "boletus", "dried boletus"],
    body: `Porcini, Italian for piglets, is the name for *Boletus edulis* and a few close relatives, the large, fleshy wild mushrooms with a brown cap and a sponge of fine pores beneath it rather than gills, known in France as *cèpes* and in Britain as penny buns. They grow in association with the roots of oak, chestnut, pine and spruce, in Europe, North America and parts of Asia, and cannot be cultivated, so every porcino is gathered in the wild. Fresh porcini are a short autumn treat in Europe and rarely seen in Australia. Dried, they are available everywhere and are one of the most useful of all flavourings.

## Flavour

Drying concentrates porcini's flavour and changes it, developing a deep, nutty, meaty, slightly smoky character. A small quantity, 10 to 20 g, flavours a risotto or a sauce for four. Italian cooks, Hazan among them, use a few soaked porcini with their liquid to give a sauté of cultivated mushrooms, button or Swiss brown, something of the depth of wild ones.

## Soaking

Dried porcini are soaked in warm water for 20 to 30 minutes, then lifted out by hand and squeezed, leaving behind the sand and grit that settle in the bowl. They are rinsed if gritty and chopped. The soaking liquid, which holds much of the flavour, is poured off carefully and strained through a paper towel or coffee filter, then added to the dish. Porcini can also be ground to a powder in a spice grinder and used, unsoaked, as a seasoning for meat, a rub for steak or an addition to a stock or gravy.

## In cooking

Their classic uses are Italian: *risotto ai funghi*, sauces for fresh pasta and polenta, ragù, braised veal and beef, and soups. They suit game, chicken and eggs, and add depth to a vegetarian stock.

## Buying and keeping

Good dried porcini are large, pale, creamy brown slices with few crumbs, few dark pieces and few worm holes, and a strong smell. Italian and French packets are dearest; much of what is sold is gathered in China and Eastern Europe and is variable in quality, sometimes including related boletes. They keep for a year or more in an airtight container, and can be frozen against moths.`,
    sources: [{ work: "hazan" }, MCGEE_VEG, { work: "larousse" }],
    substitutes: [
      { slug: "dried-shiitake", name: "Dried shiitake", note: "Smokier, with an Asian character" },
      { slug: "mushrooms", name: "Fresh field or Swiss brown mushrooms, well browned", note: "Milder; use far more" },
    ],
    related: ["mushrooms", "risotto", "dried-shiitake", "savoury-depth", "umami"],
  },
];
