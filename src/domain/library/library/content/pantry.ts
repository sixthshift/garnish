import type { Entry } from "../entry";

const MCGEE_SPICES = { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" } as const;
const MCGEE_MOLECULES = { work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" } as const;
const MCGEE_SUGARS = { work: "mcgee", where: "Chapter 12, Sugars, Chocolate, and Confectionery" } as const;
const MCGEE_SEEDS = { work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" } as const;
const MCGEE_DRINKS = { work: "mcgee", where: "Chapter 13, Wine, Beer, and Distilled Spirits" } as const;

export const pantry: readonly Entry[] = [
  {
    slug: "salts",
    kind: "family",
    name: "Salts",
    summary:
      "The salts sold for the kitchen, which are nearly all sodium chloride and differ chiefly in the size and shape of their crystals and in what is added to them.",
    body: `Every salt on the kitchen shelf, whether mined from an inland deposit or evaporated from the sea, is at least 97 per cent sodium chloride, and most are purer than that. The differences between them that a cook notices come from the way the crystals were formed and finished, and from what has been added. The science of salt, how it seasons and how it moves into food, is the subject of the essay on salt; this entry concerns the shelf, and how to choose among what is on it.

## A short history

Salt was among the first commodities to be traded over long distances, because it was needed to preserve meat and fish and could not be grown. It was won in three ways that are still used: by evaporating sea water in shallow pans or ponds, by boiling the brine of salt springs, and by mining the rock salt of ancient dried seas. Roads, towns and taxes grew around it. The Via Salaria, one of the oldest roads of Rome, carried salt from the mouth of the Tiber into the interior, and in France the salt tax, the *gabelle*, was among the most resented of the old regime's taxes; it was abolished in 1790, restored under Napoleon and not finally removed until 1945. In 1930 Gandhi's march to the sea at Dandi to make salt in defiance of the British monopoly became a turning point of the Indian independence movement. Only with industrial refining and cheap transport in the nineteenth century did salt become the inexpensive staple it is now.

Australia produces salt on a large scale by solar evaporation of sea water in the dry north-west of Western Australia, at Dampier, Port Hedland and Shark Bay, chiefly for export to industry. Smaller producers evaporate the saline groundwater of the Murray basin in north-western Victoria, the source of the pale pink Murray River flakes, and harvest sea salt in South Australia and Tasmania for the table.

## Crystal size and shape

Salt crystallises as cubes when brine is boiled or evaporated quickly in closed vessels, and fine table salt is made in this way. When brine evaporates slowly in an open pan, crystals form on the surface and grow outward and downward into hollow pyramids or thin plates, which are the flake salts. Mined salt, or salt from evaporating ponds, is crushed and screened to a chosen size.

The shape of the crystal governs how much salt a spoonful holds, since dense cubes pack closely and flakes trap air; a teaspoon of fine salt weighs about twice as much as a teaspoon of the lightest kosher salt. Shape also sets how fast the salt dissolves, which matters on the surface of a finished dish, where a flake dissolves slowly enough to be felt as a small crunch and a burst of saltiness. Flakes cling to the surface of meat better than hard, rounded grains, which bounce and roll off.

## What is added

Table salt in Australia commonly contains an anti-caking agent, which keeps it free-flowing in humid weather, and much of it is iodised, as described under cooking salt. The amounts of both additives are small and do not affect the taste of food, though anti-caking agents can cloud a pickling brine. Curing salts are a separate case: they contain sodium nitrite, and sometimes nitrate, in measured proportions, and are not interchangeable with ordinary salt.

The trace minerals of unrefined sea salts and of coloured rock salts, chiefly magnesium, calcium and iron compounds, are present in quantities too small to matter nutritionally. In large crystals tasted alone they can give a faintly bitter or mineral edge; dissolved in a dish they are imperceptible.

## Choosing among them

A household needs two salts for most cooking. The first is an inexpensive, free-flowing salt for salting pasta water, brines and doughs and for seasoning during cooking, where the salt dissolves and its form is lost: Australian cooking salt, fine sea salt or table salt all serve. The second is a flake salt for finishing, scattered over food at the table where its texture is felt. A cook who follows American recipes may want kosher salt as well, or may convert those recipes by weight. Curing salt is needed only for curing meat, and is kept apart from the others.

Whichever salt is used for everyday seasoning, the useful habit is to use the same one consistently, so that the hand learns how much a pinch contains. For brines, cures and baking, salt is weighed. Salt does not deteriorate, though it absorbs moisture and cakes in a humid kitchen; a closed container, or a few grains of rice in a shaker, keeps it dry.

## Containers and measures

Salt for cooking is best kept where the hand can reach into it: a wide, open dish or a salt pig, a glazed pot with a hooded opening that keeps out steam and splashes, placed beside the stove. A pinch taken from an open dish can be judged by eye and touch in a way that salt shaken from a shaker cannot. Flake salt is kept in its own small dish for the table. A set of digital scales that reads to the gram, and ideally a second that reads to a tenth of a gram, is needed for brines, cures and bread, where salt is measured as a percentage of weight; spoon measures are too uncertain between one salt and another to be relied on.`,
    sources: [{ work: "sfah", where: "Salt" }, MCGEE_MOLECULES, { work: "fsanz" }, { work: "food-lab" }],
    groups: [
      { title: "For cooking", members: ["cooking-salt", "kosher-salt", "rock-salt"] },
      { title: "For finishing", members: ["sea-salt-flakes"] },
      { title: "For curing", members: ["curing-salt"] },
    ],
    related: ["salt", "seasoning-a-dish", "brining-and-dry-brining", "curing"],
    practice: [
      {
        name: "Snapper baked in a salt crust",
        serves: 4,
        shows:
          "Salt used as an oven rather than a seasoning. The crust sets hard around the fish and holds its moisture in, and because the skin is left on, the flesh is seasoned lightly and evenly rather than made salty.",
        ingredients: [
          "1 whole snapper, about 1.5 kg, gutted but not scaled",
          "2 kg cooking salt",
          "3 egg whites",
          "125 ml water",
          "1 lemon, sliced",
          "4 sprigs thyme",
          "olive oil, to serve",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan). Rinse the cavity of the fish and pat the fish dry, then fill the cavity with the lemon and thyme.",
          "Mix the salt, egg whites and water in a large bowl until the salt has the feel of wet sand and holds together when squeezed.",
          "Spread about a third of the salt in a layer 1 cm thick on a baking tray lined with baking paper, a little longer and wider than the fish. Lay the fish on it and pack the remaining salt over and around it, pressing it firmly so that there are no gaps; the tail may be left showing.",
          "Bake for 30 to 35 minutes, until a thermometer pushed through the crust into the thickest part of the fish, beside the backbone, reads 55 °C.",
          "Rest the fish for 5 minutes, then crack the crust with the back of a heavy spoon and lift it away in pieces. Peel back the skin, which comes away with the scales, and lift the fillets from the bone. Brush away any loose salt and serve with olive oil.",
        ],
      },
      {
        name: "Salted cucumber salad",
        serves: 4,
        shows:
          "Salt drawing water out of a vegetable by osmosis. Salted and left to stand, the cucumber gives up a good deal of liquid, becomes crisp and pliant, and takes its dressing without diluting it.",
        ingredients: [
          "2 Lebanese cucumbers, thinly sliced",
          "1 tsp cooking salt",
          "1 tbsp rice vinegar",
          "1 tsp caster sugar",
          "1 tsp sesame oil",
          "2 tsp sesame seeds, toasted",
        ],
        steps: [
          "Toss the cucumber with the salt in a bowl and leave it to stand for 20 minutes, during which it will release several tablespoons of liquid.",
          "Tip the cucumber into a sieve, then squeeze it gently in handfuls to press out as much liquid as you can. Taste a slice; if it is too salty, rinse it briefly in cold water and squeeze it again.",
          "Stir the vinegar and sugar together until the sugar dissolves, add the sesame oil and toss the cucumber in the dressing. Scatter with the sesame seeds and serve within an hour.",
        ],
      },
    ],
  },
  {
    slug: "cooking-salt",
    kind: "ingredient",
    parent: "salts",
    name: "Cooking salt",
    summary: "The ordinary fine or medium-grained salt used for seasoning during cooking, including table salt and iodised salt.",
    aka: ["table salt", "iodised salt", "iodized salt", "fine salt", "fine sea salt"],
    body: `Cooking salt is the everyday salt of the Australian kitchen, the one kept by the stove for salting water and seasoning food as it cooks. In Australian supermarkets the name is used for a salt with crystals somewhat coarser than table salt, sold in large packets for little money, but in practice any fine or medium salt without a special purpose falls into the category: table salt, iodised salt and fine sea salt among them.

## Table salt and iodised salt

Table salt is the finest and densest, made of small cubic crystals that flow freely, usually with an anti-caking agent. Much of it is iodised. Iodine deficiency was re-emerging in parts of Australia in the early 2000s, and since 2009 the Food Standards Code has required bread to be made with iodised salt; salt sold as iodised must contain between 25 and 65 milligrams of iodine per kilogram. Iodised salt seasons food exactly as plain salt does. Writers on fermentation, Katz among them, generally prefer salt without iodine or anti-caking agents for pickles and ferments, and a cook who pickles keeps a packet of plain salt for the purpose.

## Using it

Because its grains are small and dense, a measure of cooking salt by volume contains more salt than the same measure of flakes or kosher salt, and a recipe written for one of those will be markedly saltier if made with cooking salt spoon for spoon. A level teaspoon of fine table salt weighs about 6 grams. Coarser cooking salt weighs a little less by volume, and the difference is the reason careful recipes give salt by weight.

Cooking salt is the right salt for salting pasta and vegetable water, for brines, for seasoning doughs and batters, and for any seasoning that will dissolve before the food is eaten. It keeps indefinitely in a closed container.`,
    sources: [{ work: "fsanz" }, { work: "sfah", where: "Salt" }, { work: "katz" }],
    substitutes: [
      { slug: "kosher-salt", name: "Kosher salt", note: "Lighter by volume; use more, or weigh it" },
      { slug: "sea-salt-flakes", name: "Sea salt flakes", note: "Much lighter by volume and dearer; better kept for finishing" },
    ],
    related: ["salt", "salts", "seasoning-a-dish", "boiling-and-simmering"],
  },
  {
    slug: "sea-salt-flakes",
    kind: "ingredient",
    parent: "salts",
    name: "Sea salt flakes",
    summary: "A salt of thin, hollow pyramidal crystals formed on the surface of slowly evaporating brine, used chiefly to finish food at the table.",
    aka: ["salt flakes", "flake salt", "flaky salt", "flaky sea salt", "maldon salt", "murray river salt", "pink salt flakes"],
    body: `Flake salt forms when brine is evaporated slowly in shallow open pans. Crystals begin at the surface, held there by surface tension, and as more salt deposits around their edges they grow into hollow inverted pyramids or flat plates. The result is light, brittle and irregular, with a large surface for its weight.

## Character

Flakes dissolve quickly once wet but slowly enough on the surface of dry or oily food that they can still be felt, as small crisp fragments that give a sharp, brief saltiness. Their purity and mineral content differ little from those of good fine salt, and it is this texture for which they are bought.

The best known in Australia are the English Maldon salt, from Essex, and Murray River salt, an Australian flake salt with a pale apricot-pink colour, made from saline groundwater in the Murray–Darling Basin, whose colour comes from carotene produced by a salt-tolerant alga. Several smaller Australian producers make flake salt from sea water.

## Using it

Flake salt is a finishing salt. It is scattered over sliced steak or roast meat, tomatoes, eggs, buttered bread and salads just before serving, over caramel, chocolate and biscuits, and over anything where a cook wants the salt to be noticed as well as tasted. It is crushed lightly between the fingers as it is added, which gives control over the size of the pieces. Used for salting water or seasoning a sauce it is wasted, since its form is lost as it dissolves and it costs many times as much as cooking salt.

A teaspoon of flakes holds much less salt by weight than a teaspoon of fine salt, often less than half, and a pinch of flakes less than a pinch of fine grains. Flakes keep indefinitely, but absorb moisture and soften in a humid kitchen; a closed container or salt pig in a dry place keeps them crisp.`,
    sources: [{ work: "sfah", where: "Salt" }, { work: "alexander" }, MCGEE_MOLECULES],
    substitutes: [
      { slug: "kosher-salt", name: "Kosher salt", note: "Coarse enough to be felt, with less crunch" },
      { slug: "rock-salt", name: "Rock salt, coarsely ground", note: "Harder and denser grains" },
    ],
    related: ["salts", "salt", "seasoning-a-dish"],
  },
  {
    slug: "kosher-salt",
    kind: "ingredient",
    parent: "salts",
    name: "Kosher salt",
    summary: "A coarse, light salt widely used in American kitchens and recipes, named for its use in koshering meat.",
    aka: ["diamond crystal", "diamond crystal kosher salt", "morton kosher salt", "koshering salt"],
    body: `Kosher salt takes its name not from any religious certification, though much of it is certified, but from its traditional use in koshering, the Jewish practice of salting freshly slaughtered meat to draw out blood. For that purpose a coarse salt that sits on the surface of the meat without dissolving into it quickly is wanted. The same qualities have made it the standard cooking salt of American restaurants and of most American recipe writers.

## Two kinds

There are two principal brands, and they are not interchangeable by volume. Diamond Crystal is made by evaporating brine in open pans, which produces hollow, flaky crystals that pack loosely; a teaspoon weighs about 2.8 grams. Morton kosher salt is made by rolling cubic crystals flat into dense flakes; a teaspoon weighs about 4.8 grams. A teaspoon of fine table salt weighs about 6 grams. A recipe that calls for a tablespoon of kosher salt may therefore intend anything from about 8 to 15 grams, and American writers such as López-Alt and Nosrat specify which brand they mean.

## Why cooks prefer it

The large crystals are easy to pick up and to scatter evenly, and a cook can see where the salt has fallen on meat or vegetables. Because a pinch holds less salt than a pinch of fine salt, it is harder to oversalt by hand. It contains no iodine and, in the case of Diamond Crystal, no anti-caking agent.

## In Australia

Kosher salt is sold in some Australian delicatessens, specialist grocers and online, and at higher prices than local cooking salt, but an Australian cook has no need of it. Recipes that call for it can be followed with Australian cooking salt or fine sea salt by converting the quantity to weight, or by using about half the volume when Diamond Crystal is specified and a little more than half to two-thirds when Morton is, then tasting and adjusting.`,
    sources: [{ work: "food-lab" }, { work: "sfah", where: "Salt" }],
    substitutes: [
      { slug: "cooking-salt", name: "Cooking salt", note: "Use by weight, or about half the volume for Diamond Crystal" },
      { slug: "sea-salt-flakes", name: "Sea salt flakes", note: "Similar weight by volume to Diamond Crystal, at a much higher price" },
    ],
    related: ["salts", "salt", "brining-and-dry-brining"],
  },
  {
    slug: "rock-salt",
    kind: "ingredient",
    parent: "salts",
    name: "Rock salt",
    summary: "Salt mined from underground deposits left by ancient seas, sold in coarse crystals for grinders, salt crusts and the freezing of ice cream.",
    aka: ["coarse salt", "coarse rock salt", "grinder salt", "himalayan salt", "himalayan pink salt", "pink himalayan salt"],
    body: `Rock salt is halite, the mineral form of sodium chloride, mined from beds laid down when ancient seas and salt lakes dried out. Most of the world's food salt begins this way, the rock being dissolved and recrystallised into fine salt; what is sold as rock salt is the mined mineral merely crushed and screened, in hard, glassy crystals from a few millimetres to a centimetre or more across.

## Himalayan salt

The pink rock salt sold as Himalayan salt comes chiefly from the Khewra mine and neighbouring deposits in the Salt Range of Punjab, in Pakistan, some distance from the Himalaya itself. Its colour comes from traces of iron oxide. It is marketed on its mineral content, but the minerals are present in quantities too small to be of nutritional account, and like other unrefined salts it supplies little or no iodine. It is sold in coarse crystals for grinders, finely ground, and as blocks on which food is cured or briefly cooked.

## Uses

Coarse rock salt is used in a salt grinder, where it gives freshly crushed grains of a size the cook can set. In larger quantities it is the salt for a salt crust, in which a whole fish, a beetroot or a piece of beef is buried in salt moistened with egg white or water and baked; the crust seals in moisture and seasons only the surface. It is used as a bed to hold oysters or clams steady on the plate. Mixed with ice in an old-fashioned churn, it lowers the melting point of the ice and produces a bath well below 0 °C that freezes ice cream; salt for this purpose is sold in hardware stores as well as grocers and need not be food grade if it does not touch the food.

For seasoning in cooking, rock salt is slow to dissolve and awkward to measure; once ground or dissolved it behaves as any other salt.`,
    sources: [MCGEE_MOLECULES, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "sea-salt-flakes", name: "Sea salt flakes", note: "For finishing, where a grinder is not needed" }],
    related: ["salts", "salt", "fish"],
  },
  {
    slug: "curing-salt",
    kind: "ingredient",
    parent: "salts",
    name: "Curing salt",
    summary: "Salt mixed with a measured proportion of sodium nitrite, and sometimes nitrate, used to cure meat; toxic if mistaken for ordinary salt.",
    aka: [
      "pink curing salt",
      "curing salt #1",
      "curing salt #2",
      "prague powder",
      "prague powder #1",
      "prague powder #2",
      "cure #1",
      "cure #2",
      "nitrite salt",
    ],
    body: `Curing salt is ordinary salt to which sodium nitrite, and in one form sodium nitrate as well, has been added in a fixed proportion, so that the very small quantity of nitrite a cure requires can be measured with kitchen scales. It is usually dyed pink so that it cannot be mistaken for table salt.

## What nitrite does

Nitrite has three effects on meat. It reacts with the muscle pigment myoglobin to form a stable pink compound, and ham, bacon and corned beef stay pink when cooked where unsalted pork would turn grey. It gives the sharp, savoury flavour that distinguishes cured from merely salted meat. And it inhibits the growth of *Clostridium botulinum*, the bacterium whose toxin causes botulism, which is the reason nitrite is used in sausages and in meats cured slowly at temperatures where the bacterium could otherwise grow. It also slows the development of rancid flavours in the fat.

## The two kinds

The two common formulations follow American practice. Curing salt number 1, also called Prague powder number 1, is 6.25 per cent sodium nitrite and the rest salt. It is used for cures that are completed in days or weeks and for meat that will be cooked or smoked: bacon, ham, corned beef, pastrami and fresh or cooked sausages. Curing salt number 2 adds sodium nitrate, which bacteria in the meat convert to nitrite gradually; it is used for long, dry cures such as salami, prosciutto and coppa, which hang for months. Products sold in Australia may use other proportions, and the rate printed on the packet, given in grams per kilogram of meat, governs. For number 1 the usual rate is around 2.5 grams per kilogram of meat.

## Caution

Sodium nitrite is toxic in quantities of a few grams, and deaths have occurred where it was used in place of salt. It is controlled under Australia's Poisons Standard, and curing salts carry a warning that substituting them for table or cooking salt may be dangerous, particularly for young children. Curing salt is kept in its labelled packet, away from other salts and out of reach of children, and is always weighed rather than measured by the spoon. It is never used to season food at the table or in cooking.

Nitrite in cured meat is regulated by the Food Standards Code, and commercial cures are formulated to stay within its limits; a home cure made at the manufacturer's rate does the same.`,
    sources: [MCGEE_MOLECULES, { work: "river-cottage" }, { work: "fsanz" }, { work: "modernist" }],
    related: ["curing", "cured-meats", "salts", "brining-and-dry-brining"],
  },
  {
    slug: "oils-and-fats",
    kind: "family",
    name: "Oils and fats",
    summary: "The plant oils and animal fats used for cooking, which differ in flavour, in the heat they will stand and in how long they keep.",
    body: `Oils and fats are chemically one class of substance, mixtures of triglycerides, and the names separate them only by whether they are liquid or solid at room temperature. Plant oils are mostly liquid because their fatty acids are mostly unsaturated; animal fats are mostly solid because theirs are more saturated, with the tropical oils, coconut and palm, as the solid exceptions among plants and poultry fats as the soft exceptions among animals. The essay on fat describes their chemistry and the three things they do in cooking. This entry concerns what a cook keeps, and why one fat is chosen over another for a given task.

## A short history

For most of history the fat a cook used was decided by where they lived. The lands around the Mediterranean cooked in olive oil, pressed since at least the Bronze Age; northern Europe cooked in butter and lard; China and India in pressed seed oils and, in India, in ghee. Oil was costly to extract from small seeds with presses worked by hand or by animals, and the bland, cheap vegetable oils that fill supermarket shelves are a product of industrial pressing, solvent extraction and refining, which spread from the late nineteenth century. Hydrogenation, which hardens a liquid oil into a solid fat, made vegetable shortening and margarine possible early in the twentieth century; the trans fats it created have since been largely removed from the Australian food supply. Canola is a recent invention, bred in Canada in the 1970s from rapeseed to remove most of its erucic acid and bitter glucosinolates, and its name was coined from Canada and oil. Australia is now one of the largest exporters of canola seed, and its olive industry, small before the 1990s, has grown to supply most of the extra virgin olive oil sold in its shops.

## Refined and unrefined

Most oils are either pressed or extracted. Pressing, with or without gentle warmth, gives an oil that keeps much of the flavour, colour and aroma of the seed or fruit, along with small amounts of proteins, free fatty acids and other compounds. Industrial refining removes these by degumming, neutralising, bleaching and deodorising, and leaves a pale oil of little flavour. Refining raises the smoke point, the temperature at which the oil gives off visible smoke as it begins to break down, often from below 200 °C to above 230 °C, and lengthens its shelf life. Unrefined oils are chosen for flavour, refined oils for heat and neutrality. The table of oils and their smoke points gives figures, which vary considerably between samples and should be read as approximate.

## Choosing a fat

The choice turns on three questions. The first is temperature. Deep frying, stir-frying and searing need a fat that stands high heat for some time, usually a refined vegetable or peanut oil, or clarified animal fat. Gentle sautéing, sweating and dressing allow anything. The second is flavour. Olive oil, butter, sesame oil and duck fat all taste of themselves and identify a dish with a cuisine; a neutral oil lets other flavours lead. The third is texture. Fats that are solid at room temperature, such as butter, lard and dripping, make flaky pastry and crisp roast potatoes, and set in a cold dish, which matters in anything served at room temperature.

## Buying

Olive oil is sold in grades. *Extra virgin* is the unrefined oil of the first pressing, judged free of defects by taste; it is the oil for dressings, for finishing and for general cooking. Oil labelled simply *olive oil*, or *light* olive oil, which is light in flavour and not in fat, is mostly refined olive oil with a little virgin oil added for flavour, and stands higher heat at a lower price. Australian extra virgin oil is usually sold within a year or so of pressing and often carries a harvest date, which is the best guide to freshness; an oil is at its best within about eighteen months of harvest. For a neutral oil, canola, sunflower, rice bran and peanut oils are all sold widely, and canola is the usual blended vegetable oil in Australia. Dark bottles or tins protect oil from light, and an oil bought in a two- or four-litre tin is decanted into a small bottle for daily use so that the rest stays closed. Lard, dripping and duck fat are sold in tubs or blocks, and good butchers sell their own rendered dripping.

## Keeping

Fats spoil by oxidation, in which oxygen attacks the double bonds of unsaturated fatty acids and produces the stale, paint-like or cardboard flavours called rancidity. Light, heat and contact with air speed it, and the more unsaturated an oil, the faster it turns: a polyunsaturated oil such as sunflower or grapeseed goes rancid sooner than olive oil, and olive oil sooner than coconut oil. Oils are bought in quantities that will be used within a few months of opening, kept closed in a cool, dark cupboard away from the stove, and smelled before use. Animal fats keep longest in the refrigerator, and for many months in the freezer. Oil used for deep frying breaks down further with each use, darkening, smoking at lower temperatures and foaming, and is discarded when it shows those signs.`,
    sources: [MCGEE_MOLECULES, { work: "sfah", where: "Fat" }, { work: "food-lab" }, { work: "alexander" }],
    groups: [
      { title: "Plant oils", members: ["olive-oil", "vegetable-oil", "peanut-oil", "sesame-oil", "coconut-oil"] },
      { title: "Animal fats", members: ["ghee", "lard", "duck-fat", "dripping"] },
    ],
    related: ["fat", "oils-and-their-smoke-points", "deep-frying", "shallow-frying", "butter"],
    practice: [
      {
        name: "Roast potatoes in dripping",
        serves: 4,
        shows:
          "A solid animal fat chosen for heat and flavour. Dripping stands the high oven for an hour without smoking, and its saturated fat crisps the roughened surfaces of the potatoes into a glassy crust.",
        ingredients: [
          "1.2 kg floury potatoes, such as Coliban or King Edward, peeled and cut into 5 cm pieces",
          "2 tsp salt",
          "80 g beef dripping",
          "flaked salt, to serve",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan) and put the dripping in a heavy roasting tin on the middle shelf to melt and heat for at least 10 minutes.",
          "Put the potatoes in a pan of cold water with the salt, bring to the boil and simmer for 8 to 10 minutes, until the outsides are soft and a knife meets resistance at the centre.",
          "Drain the potatoes, leave them in the colander for 2 minutes to steam dry, then shake the colander firmly to rough up their surfaces.",
          "Take the tin from the oven and tip the potatoes into the hot fat, which should sizzle at once. Turn them to coat them and spread them out with space between them.",
          "Roast for 45 to 60 minutes, turning them once after 30 minutes, until they are deep golden and crisp all over. Season with flaked salt and serve at once.",
        ],
      },
      {
        name: "Olive oil and orange cake",
        serves: 10,
        shows:
          "A liquid fat in place of a solid one. Oil cannot be creamed to hold air, so the rise comes from whisked eggs and baking powder, and the oil, which coats the flour and stays liquid when cool, gives a cake that is tender and moist for days.",
        ingredients: [
          "3 eggs",
          "200 g caster sugar",
          "2 tsp finely grated orange zest",
          "200 ml extra virgin olive oil",
          "150 ml milk",
          "60 ml orange juice",
          "250 g plain flour",
          "2 tsp baking powder",
          "0.5 tsp salt",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Grease a 22 cm round cake tin and line the base with baking paper.",
          "Whisk the eggs, sugar and orange zest with an electric mixer for 4 to 5 minutes, until the mixture is pale, thick and has roughly doubled in volume.",
          "With the mixer on low, pour in the oil in a thin stream, then the milk and orange juice.",
          "Sift the flour, baking powder and salt over the mixture and fold them in with a large spoon until no dry flour remains.",
          "Pour the batter into the tin and bake for 40 to 45 minutes, until the top is golden and a skewer pushed into the centre comes out clean.",
          "Cool in the tin for 10 minutes, then turn out onto a rack. The cake keeps, covered, for three or four days at room temperature.",
        ],
      },
    ],
  },
  {
    slug: "olive-oil",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Olive oil",
    summary:
      "The oil pressed from olives, sold as extra virgin oil, which is unrefined and keeps the fruit's flavour, or as refined and blended grades of milder taste.",
    aka: ["extra virgin olive oil", "evoo", "virgin olive oil", "light olive oil", "pure olive oil", "extra light olive oil"],
    body: `Olive oil is the only common cooking oil pressed from a fruit rather than a seed, and the only one widely eaten without refining. The olives are crushed to a paste, the paste is mixed slowly to let the droplets of oil gather, and the oil is separated from the water and solids, now almost always by centrifuge. Oil made in this way, by mechanical means and without heat or solvents, is *virgin* olive oil, and the best of it is *extra virgin*.

## The grades

Extra virgin olive oil must meet chemical limits, most importantly a free acidity of no more than 0.8 per cent, and must pass a tasting panel as free of defects and with some fruitiness. Free acidity rises when olives are bruised, diseased or left too long before pressing, so it is a measure of the care taken with the fruit. Virgin olive oil meets looser limits. Oil that fails them is refined, which removes its faults and most of its flavour; *refined olive oil* is pale and nearly tasteless, and what is sold simply as *olive oil*, or sometimes *pure olive oil*, is refined oil with some virgin oil blended in for flavour. *Light* olive oil is light in colour and taste, not in fat or kilojoules. *Olive pomace oil* is extracted with solvents from the residue of pressing and refined.

## The Australian standard

Australia has a voluntary standard for olive oils, AS 5264-2011, developed with the Australian Olive Association. It adopts limits close to those of the International Olive Council and adds tests intended to show whether an oil is fresh and has not been mixed with refined or deodorised oil, measures of pyropheophytins and diacylglycerols that change as an oil ages or is treated. Oils certified under the industry's code of practice may carry its triangle mark. Surveys in Australia and elsewhere have repeatedly found imported oils labelled extra virgin that did not meet the grade, usually because they were old or poorly stored.

## Character and cooking

Extra virgin oils vary with the variety of olive, the ripeness of the fruit and the region, from green, grassy and peppery oils made from early-harvested fruit to soft, buttery ones from ripe fruit. The bitterness and the catch in the throat of a young oil come from phenolic compounds that are also antioxidants. A fruity extra virgin oil is used raw, for dressing salads, vegetables and bread, and is also a good cooking oil for most purposes. Its smoke point is lower than that of refined oils, but its antioxidants and its largely monounsaturated fat make it more stable under heat than its smoke point alone suggests, and Mediterranean cooks fry in it routinely. Refined olive oil is used where the flavour of extra virgin is not wanted.

## Buying and storing

Australian olives are harvested in autumn and early winter, and the oil is at its best within about a year of pressing. A harvest or best-before date, a dark bottle or tin and a local or clearly identified origin are the most useful guides. Oil is stored closed, away from light and heat, and used within a few months of opening.`,
    sources: [MCGEE_MOLECULES, { work: "alexander" }, { work: "sfah", where: "Fat" }, { work: "hazan" }],
    substitutes: [{ slug: "vegetable-oil", name: "Vegetable oil", note: "For cooking where the olive flavour is not wanted" }],
    related: ["oils-and-fats", "fat", "vinaigrette", "mayonnaise-and-aioli", "oils-and-their-smoke-points"],
  },
  {
    slug: "vegetable-oil",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Vegetable oil",
    summary: "The refined, neutral seed oils, chiefly canola, sunflower and rice bran, used for frying and wherever an oil should not taste of itself.",
    aka: [
      "vegetable oils",
      "canola oil",
      "sunflower oil",
      "rice bran oil",
      "neutral oil",
      "cooking oil",
      "grapeseed oil",
      "safflower oil",
      "high oleic sunflower oil",
    ],
    body: `What Australian shops sell as vegetable oil is usually canola oil or a blend of seed oils, refined until it is pale and nearly flavourless. The name covers a group of oils that a cook uses interchangeably for most purposes: canola, sunflower, rice bran, safflower, grapeseed and soybean among them.

## The common oils

Canola is the most widely used. It was bred in Canada in the 1970s from rapeseed, whose oil had been high in erucic acid and whose meal carried bitter glucosinolates; the new varieties were low in both, and the name was coined for them. Australia is among the world's largest growers. Canola oil is low in saturated fat, largely monounsaturated, and contains a useful proportion of omega-3 fatty acids, which also make it somewhat prone to fishy off-flavours when heated repeatedly.

Sunflower oil in its traditional form is high in polyunsaturated linoleic acid and oxidises readily. *High-oleic* sunflower and safflower oils, from varieties bred to be rich in monounsaturated oleic acid, are much more stable and are favoured for frying.

Rice bran oil is extracted from the bran layer removed in milling rice. It has a mild, slightly nutty flavour and a high smoke point, around 230 °C or more when refined, and is popular in Japan for tempura. Grapeseed oil, from wine-making residues, is very pale and neutral but high in polyunsaturated fat and best used soon after opening.

## Using them

Refined vegetable oils are the oils for deep frying and stir-frying, where a high smoke point and neutral flavour are wanted, for greasing tins, for mayonnaise when the flavour of olive oil would dominate, and for baking cakes made with oil. They are interchangeable in most recipes. For deep frying, the more stable high-oleic oils and rice bran oil last longer before they darken and smoke.

## Buying and storing

Bottles are best kept closed and out of the light. A neutral oil that smells of paint, crayon or old fish has oxidised and will pass the smell to food. Polyunsaturated oils keep for a few months once opened; the others somewhat longer.`,
    sources: [MCGEE_MOLECULES, { work: "food-lab" }, { work: "alexander" }],
    substitutes: [
      { slug: "peanut-oil", name: "Peanut oil", note: "Refined peanut oil behaves the same; mind allergies" },
      { slug: "olive-oil", name: "Olive oil", note: "Refined olive oil is neutral enough; extra virgin adds its flavour" },
    ],
    related: ["oils-and-fats", "deep-frying", "stir-frying", "oils-and-their-smoke-points"],
  },
  {
    slug: "peanut-oil",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Peanut oil",
    summary: "Oil pressed from peanuts, neutral and heat-stable when refined, nutty when roasted, and a traditional oil for stir-frying and deep frying.",
    aka: ["peanut oils", "groundnut oil", "roasted peanut oil"],
    body: `Peanut oil, called groundnut oil in Britain, is pressed or extracted from the seeds of the peanut plant. It is roughly half monounsaturated fat, with a moderate amount of polyunsaturated fat and a little more saturated fat than most seed oils, a composition that makes it stable at high temperatures and slow to break down in a fryer.

## Refined and unrefined

Most peanut oil sold in Australia is refined: pale, almost without flavour and with a smoke point around 230 °C. It is the classic oil for deep frying in American and Chinese cooking and for stir-frying in a wok, where the oil is heated close to smoking before the food goes in, and many Chinese cooks prefer it for this.

Unrefined or roasted peanut oil, pressed from roasted nuts and common in Chinese and some West African cooking, is darker and tastes clearly of peanuts. Its smoke point is lower. It is used where its flavour is wanted, in stir-fries, noodles and dressings.

## Allergy

Peanut allergy is common and can be severe. Highly refined peanut oil contains very little of the proteins responsible for allergic reactions, but cold-pressed and roasted oils contain more, and the cook who feeds a person with a peanut allergy avoids peanut oil unless that person's doctor has advised otherwise. Restaurants and households that cook for others often use a different neutral oil for this reason.

## Keeping

Refined peanut oil keeps well and can be strained and reused for deep frying several times, so long as it has not been overheated or used for fish. It is discarded when it darkens, foams or smokes at a lower temperature than before. Roasted oils are best kept cool and used within a few months.`,
    sources: [{ work: "young" }, MCGEE_MOLECULES, { work: "food-lab" }],
    substitutes: [{ slug: "vegetable-oil", name: "Vegetable oil", note: "Rice bran or high-oleic sunflower behave much the same" }],
    related: ["oils-and-fats", "stir-frying", "deep-frying", "wok"],
  },
  {
    slug: "sesame-oil",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Sesame oil",
    summary:
      "Oil from sesame seeds, in the dark, strongly flavoured toasted form a seasoning of East Asian cooking, and in the pale form a frying oil of South Asia.",
    aka: ["sesame oils", "toasted sesame oil", "asian sesame oil", "light sesame oil", "gingelly oil"],
    body: `Sesame oil is made in two quite different forms, and a recipe that does not say which usually means the first.

## Toasted sesame oil

The sesame oil of Chinese, Korean and Japanese cooking is pressed from seeds that have been roasted until brown. It is amber to dark brown, with a powerful aroma of toasted sesame, and it is used as a seasoning rather than a cooking medium: a few drops, or a teaspoon or two, added to dressings, marinades, dipping sauces, soups and stir-fries at the end of cooking, or tossed through noodles, rice and blanched greens. Heated for long or at high temperature its aroma fades and it can turn bitter. Korean cooking uses it more freely than Chinese, in namul and in the seasoning of bibimbap and bulgogi.

## Untoasted sesame oil

Oil pressed from raw seeds is pale gold and mild. In southern India it is called gingelly oil and is the everyday cooking oil of Tamil Nadu and neighbouring regions, used for tempering spices and for frying; it is also used in some Middle Eastern and Japanese cooking, the latter for tempura. It is not a substitute for toasted oil in an East Asian recipe, nor the toasted oil for it.

## Keeping

Sesame oil contains antioxidants of its own, the lignans sesamin and sesamolin, and in the toasted oil sesamol, formed from them during roasting; it resists rancidity better than most oils high in polyunsaturated fat. Toasted oil nonetheless loses its aroma over months once opened and is best bought in small bottles. Sesame is a declared allergen in Australia and must be listed on labels.`,
    sources: [MCGEE_SEEDS, { work: "young" }, { work: "tsuji" }],
    related: ["oils-and-fats", "stir-frying", "sauces-of-the-pantry"],
  },
  {
    slug: "coconut-oil",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Coconut oil",
    summary: "The fat of the coconut's flesh, solid below about 24 °C, sold virgin with the flavour of coconut or refined without it.",
    aka: ["virgin coconut oil", "refined coconut oil", "coconut fat"],
    body: `Coconut oil is extracted from the white flesh of mature coconuts, either fresh or dried as copra. It is unusual among plant oils in being more than 80 per cent saturated, most of it lauric and other medium-length fatty acids, so that it is a hard white solid in a cool kitchen and melts to a clear oil at around 24 °C. In much of Australia it is solid for half the year and liquid in summer.

## Virgin and refined

*Virgin* coconut oil is pressed from fresh coconut flesh or coconut milk without refining. It smells and tastes clearly of coconut. *Refined* coconut oil, made mostly from copra, has been deodorised and is neutral, with a higher smoke point. The saturated fat makes both very resistant to oxidation, and they keep for a year or more at room temperature.

## Cooking with it

Coconut oil is the traditional cooking fat of Kerala, Sri Lanka and parts of Southeast Asia and the Pacific, where its flavour belongs to the food, and virgin oil is used for tempering spices in South Indian curries and for frying. Refined oil is used for frying where a neutral flavour is wanted. In baking, solid coconut oil can replace butter or shortening in vegan pastry and biscuits, though it is harder when cold and softer when warm than butter, and contains no water, so recipes behave differently. Melted, it sets again on contact with cold ingredients, which can make a batter lumpy if the eggs or milk come straight from the refrigerator.

## Health claims

Coconut oil has been promoted as a health food. The Heart Foundation and other national bodies continue to advise that it be used in place of unsaturated oils only sparingly, because of its saturated fat, and the evidence for its particular benefits is weak.`,
    sources: [MCGEE_MOLECULES, { work: "alexander" }],
    substitutes: [{ slug: "ghee", name: "Ghee", note: "For tempering spices, where coconut flavour is not essential" }],
    related: ["oils-and-fats", "fat", "toasting-and-blooming-spices"],
  },
  {
    slug: "ghee",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Ghee",
    summary:
      "Butter cooked until its water has evaporated and its milk solids have browned, then strained, giving a nutty fat that stands high heat and keeps well.",
    aka: ["ghi", "desi ghee", "cow ghee"],
    body: `Ghee is the clarified butter of South Asia. Butter is heated until its water boils away and its milk solids sink and brown lightly in the fat, and the fat is then strained off. The browning gives ghee its nutty, faintly caramel flavour and distinguishes it from the French *beurre clarifié*, in which the solids are skimmed and drained before they colour.

## Why it behaves as it does

Butter is about 80 per cent fat, with the rest mostly water and a small proportion of milk proteins and sugars. The solids are what burn when butter is heated for long or hot; once they are removed the remaining fat can be heated to around 250 °C before it smokes, which allows ghee to be used for frying and searing. With no water left in it, microbes cannot grow, and the fat is protected from rancidity in part by antioxidants formed in the browning. Ghee keeps for months at room temperature in a closed jar and longer in the refrigerator.

## In cooking

Ghee is the fat of much North Indian cooking: for frying onions and spices, for the *tadka* of whole spices poured over dal, for parathas and rice, and in sweets such as halwa and laddoo. It is also a good general frying fat wherever the flavour of butter is wanted at a temperature butter will not stand, for frying eggs, potatoes or fish.

## Making and buying

Ghee is sold in tins and jars in supermarkets and Indian grocers. To make it, unsalted butter is melted in a heavy saucepan over low to moderate heat and left to simmer. It foams and crackles as the water boils off; when the crackling quietens, the foam subsides and the solids on the bottom turn golden brown and smell of toasted nuts, it is taken off the heat and strained through muslin or a fine sieve. A kilogram of butter gives about 800 grams of ghee.`,
    sources: [{ work: "mcgee", where: "Chapter 1, Milk and Dairy Products" }, { work: "larousse" }, { work: "sfah", where: "Fat" }],
    substitutes: [
      { slug: "butter", name: "Butter", note: "Burns at a much lower temperature" },
      { slug: "vegetable-oil", name: "Vegetable oil", note: "Stands the heat, without the flavour" },
    ],
    related: ["butter", "oils-and-fats", "toasting-and-blooming-spices", "legumes"],
  },
  {
    slug: "lard",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Lard",
    summary: "Rendered pig fat, a soft white fat valued for flaky pastry and for frying.",
    aka: ["leaf lard", "pork fat", "rendered pork fat", "pork lard"],
    body: `Lard is pork fat that has been rendered, melted out of the fatty tissue by gentle heat and strained. It was the principal cooking fat of much of Europe and the Americas before vegetable oils and shortenings displaced it in the twentieth century, and it remains so in parts of Mexico, China, Spain and Central Europe.

## Kinds

The quality depends on where the fat came from. *Leaf lard*, rendered from the soft fat around the kidneys, is the whitest and mildest, with almost no porky flavour, and is prized for pastry. Fat from the back, under the skin, gives a good all-purpose lard. Fat from around the organs and from trimmings gives a lard with a stronger taste. Commercial lard is usually refined and sometimes hydrogenated to make it firm and stable; home-rendered lard is softer and tastes more of pork.

## In cooking

Lard is about 40 per cent saturated fat and nearly half monounsaturated, with a crystalline structure that makes it plastic over a wide range of temperatures. In shortcrust pastry it coats flour particles and forms thin layers that give a tender, flaky result, flakier than butter though without butter's flavour, and many traditional recipes use a mixture of the two. It is the fat of English hot-water crust pastry for pork pies, of Mexican tamales and refried beans, and of Chinese flaky pastries. For frying it has a smoke point around 190 °C and gives crisp, well-browned results.

## Buying, rendering and storing

Lard is sold in blocks in some Australian supermarkets, usually in the refrigerated section or beside the dripping, and butchers will often sell back fat or leaf fat for rendering at home. The fat is cut small or minced, heated slowly with a little water in a heavy pan or a low oven until the fat has run and the solids are crisp and golden, then strained; the crisp pieces are cracklings. Lard keeps for some weeks in the refrigerator and for a year frozen.`,
    sources: [MCGEE_MOLECULES, { work: "river-cottage" }, { work: "larousse" }],
    substitutes: [
      { slug: "dripping", name: "Dripping", note: "Firmer and more strongly flavoured" },
      { slug: "butter", name: "Butter", note: "For pastry, less flaky but better flavoured" },
    ],
    related: ["oils-and-fats", "pastry", "render", "pork"],
  },
  {
    slug: "duck-fat",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Duck fat",
    summary: "The rendered fat of duck, soft and well flavoured, used for confit and for roasting potatoes.",
    aka: ["duck fats", "rendered duck fat"],
    body: `Duck fat is rendered from the thick layer of fat beneath a duck's skin and from the fat inside the cavity. Ducks carry much more fat than chickens, insulation for a bird that spends its time on cold water, and a single roast duck may yield a cup or more. Goose fat is very similar, is used in the same ways and can replace it.

## Character

Duck fat is largely unsaturated, about half monounsaturated, and is soft and spoonable at room temperature and semi-liquid in a warm kitchen. It has a rich, savoury flavour that carries into food cooked in it, without the porky or beefy notes of lard and dripping. Its smoke point is around 190 °C.

## In cooking

It is the fat of the cooking of south-west France. Duck legs are salted and then cooked slowly submerged in duck fat to make *confit de canard*, and stored in it afterwards. Potatoes are fried in it as *pommes sarladaises*. In Australia and Britain it is best known for roast potatoes, which are parboiled, roughened and roasted in hot duck fat until deeply browned and crisp. It is also used to fry eggs and bread, to roast root vegetables and to make rillettes.

## Buying and storing

Duck fat is sold in jars and tins in delicatessens and many supermarkets, both imported from France and produced in Australia. Fat rendered from a roast duck can be poured off during cooking, strained through a fine sieve and kept. It keeps for several months in the refrigerator and for longer frozen. After being used for roasting it can be strained and used again, though it gradually takes on the flavours of what has been cooked in it.`,
    sources: [{ work: "larousse" }, { work: "alexander" }, { work: "food-lab" }],
    substitutes: [
      { slug: "dripping", name: "Dripping", note: "Beefier and firmer" },
      { slug: "lard", name: "Lard", note: "Milder, with a porky note" },
    ],
    related: ["duck", "roasting-vegetables", "oils-and-fats", "render"],
  },
  {
    slug: "dripping",
    kind: "ingredient",
    parent: "oils-and-fats",
    name: "Dripping",
    summary: "The fat rendered from roasting beef, or sold in blocks as beef dripping, firm and strongly flavoured and used for roasting and frying.",
    aka: ["beef dripping", "tallow", "beef tallow", "beef fat", "lamb dripping"],
    body: `Dripping is, in its first sense, the fat that drips from meat as it roasts and collects in the tin, along with the brown juices beneath it. In Australia and Britain the word also means the beef fat sold in solid white blocks for cooking, which is rendered beef suet and other fat. *Tallow*, strictly, is beef or mutton fat rendered and clarified to a pure, hard fat; in kitchen use the two words now overlap.

## Character

Beef fat is roughly half saturated, the most saturated of the common animal fats, and is hard and brittle when cold. It melts at a higher temperature than lard or duck fat and has a pronounced beefy flavour. Its smoke point, when clarified, is somewhat above 200 °C, and it is stable in the fryer.

## In cooking

Dripping was the frying fat of British and Australian fish and chip shops for most of the twentieth century, and chips fried in it have a flavour and crispness that many cooks prefer, though most shops changed to vegetable oils from the 1990s. It is the traditional fat for roast potatoes and for Yorkshire puddings, which are baked in smoking-hot dripping, and the fat in which to sear beef for a braise. Dripping from a roast, set in a bowl with the jelly of meat juices beneath it, was spread on toast with salt, a dish within living memory in many Australian households.

## Making and keeping

Fat from a roast is poured off into a heatproof bowl and left to set; the jellied juices underneath are used for gravy and the fat lifted off and kept. Butchers will sell beef fat or suet to render at home, by the same slow method as for lard. Dripping keeps for weeks in the refrigerator and for months frozen, and can be strained and reused for roasting.`,
    sources: [{ work: "river-cottage" }, MCGEE_MOLECULES, { work: "alexander" }],
    substitutes: [
      { slug: "duck-fat", name: "Duck fat", note: "Softer and milder" },
      { slug: "lard", name: "Lard", note: "Milder and softer" },
    ],
    related: ["oils-and-fats", "beef", "render", "gravy", "roasting-vegetables"],
  },
  {
    slug: "vinegars",
    kind: "family",
    name: "Vinegars",
    summary:
      "The sour liquids made by fermenting an alcoholic liquid to acetic acid, which take their flavour from the wine, cider, beer or rice wine they began as.",
    aka: ["vinegar", "white vinegar", "distilled vinegar", "spirit vinegar"],
    body: `Vinegar is made in two fermentations. Yeasts first turn the sugars of fruit juice or a grain mash into alcohol, giving wine, cider, beer or rice wine; then bacteria of the genus *Acetobacter*, given air, oxidise the alcohol to acetic acid. Any liquid that can be made into an alcoholic drink can be made into vinegar, and each vinegar keeps something of the flavour of what it was made from, along with aromas formed in the second fermentation and, for some, in long ageing in wood.

## A short history

Vinegar is as old as wine, since wine left open to the air turns to it of its own accord, and its name is the French *vin aigre*, sour wine. It was used in the ancient Near East, Egypt and China for preserving, for medicine and as a drink: Roman soldiers were issued *posca*, vinegar diluted with water. Its nature was not understood until 1864, when Louis Pasteur showed that the souring was the work of a living organism, the film on the surface of the wine, rather than a purely chemical change. By then the vinegar makers of Orléans, on the Loire, where wine spoilt on its way up-river to Paris was turned to profit, had been organised in a guild for some three centuries, and their slow method still bears the town's name. Each region made vinegar from its own drink: wine vinegar in France and Italy, malt vinegar from ale in England, cider vinegar in Normandy and New England, rice vinegars in China and Japan, and the cooked-must vinegar of Modena that became balsamic.

## Strength

The Food Standards Code requires anything sold as vinegar to contain at least 40 grams of acetic acid per kilogram, about 4 per cent. Most table vinegars contain between 4 and 7 per cent, with Japanese rice vinegar near the bottom of the range and sherry and some wine vinegars near the top. The difference is enough to matter in a dressing or a pickle, and a cook changing from one vinegar to another tastes and adjusts. Pickling recipes that depend on acidity for safety specify a vinegar of known strength, usually at least 4 per cent, and should not be made with a weaker one or one diluted further than the recipe says. *Imitation vinegar*, acetic acid diluted with water, is sold under that name and must meet the same minimum strength.

## Methods of making

In the traditional *Orléans* method, wine is left in partly filled barrels for weeks or months, with a film of bacteria, the *mother of vinegar*, growing on its surface. The slowness allows the formation of aromatic compounds and the mellowing of the vinegar's harshness. Industrial vinegar is made by the submerged method, with air bubbled through the liquid, which completes the conversion in a day or two and gives a cleaner but simpler flavour. Many good vinegars are then aged in wood.

## Choosing a vinegar

A household that keeps three vinegars, a wine vinegar, a mild rice vinegar and either sherry or cider vinegar, can cook most recipes, with balsamic, malt and Chinese black vinegar added as a cook's interests require. White vinegar, distilled from fermented cane or grain spirit, is sharp and flavourless and is used for pickling where the colour and taste of the pickle should be its own, and for cleaning. The choice of vinegar follows the cuisine: rice vinegar for Japanese and Korean food, black vinegar for Chinese, sherry vinegar for Spanish, wine vinegar for French and Italian, cider and malt vinegar for English and American.

## Keeping

Vinegar is too acid for spoilage organisms and keeps indefinitely. An unpasteurised vinegar may develop a cloudy, jelly-like mother in the bottle, which is harmless and can be strained out or used to start a vinegar at home. Because it is acid, vinegar reacts with aluminium, copper and unlined cast iron, and is reduced or stored in stainless steel, enamel or glass.`,
    sources: [MCGEE_DRINKS, { work: "fsanz" }, { work: "sfah", where: "Acid" }, { work: "katz" }],
    groups: [
      { title: "From grapes", members: ["wine-vinegar", "sherry-vinegar", "balsamic-vinegar"] },
      { title: "From grain and fruit", members: ["rice-vinegar", "chinkiang-vinegar", "malt-vinegar", "apple-cider-vinegar"] },
    ],
    related: ["acid", "vinaigrette", "quick-pickles", "seasoning-a-dish"],
    practice: [
      {
        name: "Chicken braised with vinegar",
        serves: 4,
        shows:
          "Vinegar cooked rather than raw. Reduced with the pan juices, its harshness boils away and its acidity balances the richness of the chicken and the cream, which shows why a sauce finished with a splash of vinegar tastes brighter rather than sour.",
        ingredients: [
          "8 chicken thigh cutlets, skin on",
          "1 tsp salt",
          "1 tbsp olive oil",
          "20 g butter",
          "4 French shallots, finely sliced",
          "2 cloves garlic, crushed",
          "125 ml red wine vinegar",
          "250 ml chicken stock",
          "1 tbsp tomato paste",
          "60 ml thickened cream",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Season the chicken with the salt. Heat the oil and butter in a wide, heavy pan with a lid over a medium-high heat and brown the chicken, skin side down first, for about 6 minutes, until the skin is deep golden, then 2 minutes on the other side. Lift it out and pour off all but 2 tablespoons of the fat.",
          "Lower the heat to medium and cook the shallots for 3 to 4 minutes, until soft, then add the garlic for a minute.",
          "Pour in the vinegar, which will hiss and smell sharp, and scrape up the browned residue. Boil until it has reduced by half, about 3 minutes; the smell will soften as it does.",
          "Stir in the stock and the tomato paste, return the chicken skin side up, cover and simmer gently for 25 to 30 minutes, until the thickest piece reads 75 °C beside the bone.",
          "Lift the chicken onto a warm dish. Boil the sauce for a few minutes until it coats a spoon, stir in the cream, taste for salt and pour it around the chicken. Scatter with parsley.",
        ],
      },
    ],
  },
  {
    slug: "wine-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Wine vinegar",
    summary: "Vinegar made from red or white wine, the everyday vinegar of French and Italian cooking.",
    aka: ["red wine vinegar", "white wine vinegar", "champagne vinegar", "wine vinegars"],
    body: `Wine vinegar is the oldest of vinegars and the standard one of the European kitchen; the French word *vinaigre* means sour wine. It is made from red or white wine, or occasionally from a particular wine such as Champagne, and keeps something of the colour and character of its source.

## Red and white

Red wine vinegar is fuller, fruitier and more tannic, with a pink to garnet colour that tints what it touches. It suits robust salads of bitter leaves, lentils and beans, marinades for red meat, and the deglazing of a pan after beef or liver. White wine vinegar is lighter and more neutral and is used where colour matters: in beurre blanc and béarnaise, where it is reduced with shallots to make the base of the sauce, in pale dressings and mayonnaise, in pickling fruit and vegetables, and with fish. Champagne vinegar is paler and more delicate still.

## Quality

Good wine vinegar is made from sound wine by the slow Orléans method and aged, and has a rounded, winey aroma; cheap wine vinegar made quickly by the submerged method is sharper and thinner. Acidity is usually 6 to 7 per cent. Australian producers make wine vinegars from local wine, some of them aged in barrels, and these are widely available. A cook can also make wine vinegar at home from leftover wine and a piece of mother, though wine containing much sulphite ferments slowly.

## Using it

Wine vinegar is the vinegar of the French vinaigrette, made with about three parts oil to one of vinegar, and of the Italian dressing of oil, vinegar and salt. It is used to deglaze, to finish a braise or a pan sauce with a splash for brightness, and in sauces such as salsa verde. It keeps indefinitely.`,
    sources: [MCGEE_DRINKS, { work: "larousse" }, { work: "sfah", where: "Acid" }],
    substitutes: [
      { slug: "sherry-vinegar", name: "Sherry vinegar", note: "Stronger and nuttier; use a little less" },
      { slug: "apple-cider-vinegar", name: "Apple cider vinegar", note: "Fruitier and softer" },
    ],
    related: ["vinegars", "vinaigrette", "beurre-blanc", "hollandaise-and-bearnaise", "deglaze"],
  },
  {
    slug: "sherry-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Sherry vinegar",
    summary: "A strong, nutty vinegar aged in oak casks in the sherry country of southern Spain.",
    aka: ["sherry vinegars", "vinagre de jerez", "jerez vinegar"],
    body: `Sherry vinegar is made from sherry wines in the triangle of towns around Jerez de la Frontera in Andalusia, and is protected there as the denomination of origin Vinagre de Jerez. Like sherry itself, it is aged in oak casks, usually in a *solera*, a stack of casks from which vinegar is drawn from the oldest and replaced from the next oldest, so that each bottle is a blend of many years.

## Grades

Vinegar sold under the denomination must be aged in wood for at least six months. *Reserva* must have a minimum average age of two years and *Gran Reserva* of ten. Most is made from the Palomino grape that gives fino sherry; vinegars made from Pedro Ximénez or Moscatel grapes are sweeter and darker and say so on the label. Sherry vinegar is among the strongest of vinegars, often 7 to 8 per cent acidity, and the older grades are higher still.

## Character

Ageing in oak gives sherry vinegar a deep amber colour and a complex flavour, nutty, woody and faintly sweet, with something of the oxidised character of the wine. Its intensity means that less is needed than of wine vinegar.

## Using it

It is the vinegar of Spanish cooking, used in gazpacho and salmorejo, in escabeche, in dressings for tomatoes, beans and roasted capsicum, and to finish lentil and chickpea stews. In French and modern cooking it is valued for vinaigrettes with nut oils, for deglazing pans after duck, pork, chicken livers or mushrooms, and for a few drops to sharpen a rich sauce or a soup. It keeps indefinitely and improves no further once bottled.`,
    sources: [MCGEE_DRINKS, { work: "larousse" }, { work: "food-lab" }],
    substitutes: [
      { slug: "wine-vinegar", name: "Wine vinegar", note: "Thinner in flavour; a little more may be needed" },
      { slug: "balsamic-vinegar", name: "Balsamic vinegar", note: "Much sweeter; use for its own character" },
    ],
    related: ["vinegars", "vinaigrette", "deglaze", "acid"],
  },
  {
    slug: "balsamic-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Balsamic vinegar",
    summary: "A sweet, dark vinegar of Modena and Reggio Emilia, made from cooked grape must, in its traditional form aged for twelve years or more.",
    aka: ["balsamic vinegars", "balsamic", "aceto balsamico", "white balsamic", "white balsamic vinegar", "balsamic glaze", "balsamic reduction"],
    body: `Balsamic vinegar comes from the provinces of Modena and Reggio Emilia in northern Italy, and the name covers products of very different kinds and prices.

## Traditional balsamic

*Aceto balsamico tradizionale*, protected as a denomination of origin in both provinces, is made not from wine but from grape must, the fresh juice of local grapes such as Trebbiano and Lambrusco, cooked down in open pans to a concentrated syrup. The cooked must ferments slowly to alcohol and acetic acid in a series of barrels of decreasing size, of oak, chestnut, cherry, mulberry, juniper and other woods, and each year a portion is drawn from the smallest and each barrel is topped up from the next. Evaporation through the wood concentrates it further. It must be aged at least twelve years, and *extravecchio* at least twenty-five, and the result is a dark, glossy, syrupy liquid of great complexity, sweet and sour at once, sold in small bottles at high prices. It is used by the drop, over parmesan, strawberries, grilled meat or risotto, and is never cooked.

## Balsamic vinegar of Modena

What most shops sell is *aceto balsamico di Modena*, protected under a geographical indication. It is wine vinegar blended with concentrated or cooked grape must, sometimes coloured with caramel, and aged in wood for at least sixty days, or three years if labelled *invecchiato*, aged. Quality varies widely; the better ones have a higher proportion of must and less added caramel, and are thicker and sweeter. *Condimento* products, sold outside either scheme, range from cheap imitations to vinegars made by the traditional method but not certified. Balsamic glaze is balsamic vinegar reduced and often thickened, and is very sweet. White balsamic is made from white must cooked without browning.

## Using it

Everyday balsamic is used in dressings, often with olive oil alone, on tomatoes and roasted vegetables, in marinades, and reduced to a glaze for meat. It is sweet as well as sour, and a dressing made with it needs less oil and less sugar. Its colour darkens pale food. In Italian cooking it was long a condiment of its own region rather than a general vinegar, and Hazan warns against its indiscriminate use; where an Italian recipe asks for vinegar it means wine vinegar.`,
    sources: [{ work: "hazan" }, MCGEE_DRINKS, { work: "larousse" }],
    substitutes: [
      { slug: "sherry-vinegar", name: "Sherry vinegar", note: "With a little honey or brown sugar" },
      { slug: "wine-vinegar", name: "Red wine vinegar", note: "Sharper and not sweet" },
    ],
    related: ["vinegars", "vinaigrette", "acid", "reduce"],
  },
  {
    slug: "rice-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Rice vinegar",
    summary: "A mild, pale vinegar made from rice wine, the vinegar of Japanese and Korean cooking and of light Chinese dishes.",
    aka: ["rice vinegar", "rice vinegars", "rice wine vinegar", "seasoned rice vinegar", "sushi vinegar", "komezu", "white rice vinegar"],
    body: `Rice vinegar is made by fermenting rice to a rice wine, as for sake, and then fermenting the wine to vinegar. The Japanese kind, *komezu* or simply *su*, is pale gold, clean and gentle, with a mild sweetness and an acidity usually around 4 to 4.5 per cent, lower than most Western vinegars.

## Kinds

Japanese rice vinegar is the most widely sold in Australia. *Seasoned* rice vinegar, also sold as sushi vinegar, has sugar and salt dissolved in it and is ready to fold through rice for sushi; it is not a substitute for plain rice vinegar in other recipes without allowing for the sugar and salt it carries. Chinese white rice vinegar is clearer and noticeably sharper than Japanese, and is used for pickles and sweet-and-sour dishes. Chinese red rice vinegar, coloured by red yeast rice, is a dipping vinegar. Chinese black vinegars made from glutinous rice are a different product, described under Chinkiang vinegar.

## Using it

In Japanese cooking rice vinegar seasons sushi rice, with sugar and salt, and dresses *sunomono*, the small vinegared salads of cucumber, seaweed and seafood; it is combined with soy and citrus in dipping sauces, and used in quick pickles. In Korean cooking it sharpens cold noodle dishes, dipping sauces and side dishes. Its mildness makes it a useful vinegar in any cooking where a sharp acidity would be too strong, such as dressings for delicate leaves and Southeast Asian-style dressings for salads.

## Keeping

It keeps indefinitely in the cupboard, though its delicate aroma fades over a year or two once open.`,
    sources: [{ work: "tsuji" }, MCGEE_DRINKS, { work: "young" }],
    substitutes: [
      { slug: "apple-cider-vinegar", name: "Apple cider vinegar", note: "Fruitier; diluted a little with water" },
      { slug: "wine-vinegar", name: "White wine vinegar", note: "Sharper; use less, or dilute" },
    ],
    related: ["vinegars", "quick-pickles", "rice", "sauces-of-the-pantry"],
  },
  {
    slug: "apple-cider-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Apple cider vinegar",
    summary: "A fruity, golden vinegar made from fermented apple juice, used in dressings, pickles, slaws and barbecue sauces.",
    aka: ["cider vinegar", "apple vinegar", "acv"],
    body: `Apple cider vinegar is made from apple juice fermented first to cider and then to vinegar. It is pale to deep gold, with a soft, fruity, faintly sweet acidity, usually around 4 to 5 per cent, milder and rounder than wine vinegar. The name is American, where cider means unfermented apple juice; in Australia and Britain, where cider is alcoholic, the same product is often labelled cider vinegar.

## Filtered and unfiltered

Most cider vinegar is filtered and pasteurised, and clear. Unfiltered, unpasteurised vinegar, sold as raw or *with the mother*, is cloudy and may form strands or a disc of mother in the bottle. The two cook the same way. Unfiltered cider vinegar has been widely promoted as a health tonic; the claims made for it are largely unsupported, and drinking it undiluted can damage the teeth and throat.

## Using it

Cider vinegar is a natural partner for pork, apples and cabbage, and is the vinegar of American and English country cooking: coleslaw dressings, the vinegar sauces of Carolina barbecue, chutneys, relishes and pickles, and a dressing for bitter leaves with mustard and honey. It is used to deglaze a pan after pork chops, in braises of pork shoulder and red cabbage, and in quick pickles of onion and cucumber, where its fruitiness softens the sharpness. A spoonful added to milk to sour it stands in for buttermilk in baking.

## Keeping

It keeps indefinitely. Unpasteurised vinegar may continue to grow its mother, which is harmless.`,
    sources: [MCGEE_DRINKS, { work: "katz" }, { work: "alexander" }],
    substitutes: [
      { slug: "wine-vinegar", name: "White wine vinegar", note: "Sharper and less fruity" },
      { slug: "rice-vinegar", name: "Rice vinegar", note: "Milder and less fruity" },
    ],
    related: ["vinegars", "quick-pickles", "pork", "apples-and-pears"],
  },
  {
    slug: "malt-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Malt vinegar",
    summary: "A brown vinegar made from malted barley brewed into ale, the vinegar of fish and chips and of English pickles.",
    aka: ["malt vinegars", "brown vinegar", "brown malt vinegar"],
    body: `Malt vinegar is the vinegar of the beer-brewing countries of northern Europe, made where wine was scarce. Barley is malted, mashed and fermented into an unhopped ale, historically called *alegar*, which is then fermented to vinegar. Brown malt vinegar is usually coloured with caramel; *distilled malt vinegar* is made by distilling the vinegar, which removes the colour and most of the flavour and leaves a clear, sharp liquid used for pickling.

## Character

Brown malt vinegar has a robust, yeasty, slightly bready flavour and a sharp acidity of around 5 per cent. It is coarser than wine or cider vinegar, and its flavour is assertive enough to stand up to fried food and strongly spiced pickles.

## Using it

In Australia and Britain malt vinegar is sprinkled over fish and chips, where its sharpness cuts the fat of the batter and the salt brings out its malty flavour. It is the vinegar of English pickled onions, of piccalilli, of pickled walnuts, beetroot and eggs, and of many chutneys, and of mint sauce for lamb, made with chopped mint, sugar and vinegar. It is rarely used in dressings or sauces, where wine or cider vinegar is gentler.

Because it is made from barley, malt vinegar is a grain product, and people avoiding gluten generally check the label or choose another vinegar. It keeps indefinitely.`,
    sources: [MCGEE_DRINKS, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "apple-cider-vinegar", name: "Apple cider vinegar", note: "Fruitier and softer" }],
    related: ["vinegars", "quick-pickles", "deep-frying", "fish"],
  },
  {
    slug: "chinkiang-vinegar",
    kind: "ingredient",
    parent: "vinegars",
    name: "Chinkiang vinegar",
    summary: "A dark, malty Chinese vinegar made from fermented glutinous rice in the city of Zhenjiang, mellow and slightly sweet.",
    aka: ["black vinegar", "chinese black vinegar", "chinkiang", "zhenjiang vinegar", "chinkiang black vinegar"],
    body: `Chinkiang vinegar is the best known of the Chinese black vinegars. It is named for Zhenjiang, in Jiangsu province on the lower Yangtze, whose older romanised name was Chinkiang, and it has been made there for many centuries.

## How it is made

Unlike Western vinegars, it is made by solid-state fermentation. Glutinous rice is steamed and fermented to alcohol with a starter culture, then mixed with wheat bran and rice husks into a damp mass in which the acetic fermentation takes place, the mass being turned regularly over several weeks. The vinegar is leached from the solids with water, sometimes coloured with roasted rice, boiled and aged. The process produces a vinegar nearly black in colour, with a complex, malty, faintly smoky flavour and a mellow acidity, less sharp than its strength would suggest, and a slight sweetness.

## Other black vinegars

Shanxi mature vinegar, from the north of China, is made chiefly from sorghum and aged longer; it is darker, sharper and more intense, and is the vinegar of Shanxi's noodles and dumplings. Taiwanese black vinegars are often sweetened and spiced. Chinkiang is the one most widely sold in Australia, in Asian grocers and supermarkets.

## Using it

Black vinegar is the classic dipping vinegar for dumplings and xiaolongbao, served with fine shreds of fresh ginger. It is used in the sauce for Sichuan fish-fragrant dishes and in hot and sour soup, in cold dressed dishes such as smashed cucumber and wood-ear salad, in braises of pork, and in sweet and sour sauces, often with sugar and soy. A splash finishes noodle soups and stir-fried greens. It keeps indefinitely.`,
    sources: [{ work: "young" }, MCGEE_DRINKS],
    substitutes: [
      { slug: "balsamic-vinegar", name: "Balsamic vinegar", note: "Sweeter, but similar in depth; with a little rice vinegar" },
      { slug: "rice-vinegar", name: "Rice vinegar", note: "Lacks the malty depth" },
    ],
    related: ["vinegars", "sauces-of-the-pantry", "stir-frying", "noodles"],
  },
  {
    slug: "sauces-of-the-pantry",
    kind: "family",
    name: "Sauces of the pantry",
    summary:
      "The bottled and jarred seasonings, most of them fermented, that give a dish salt and savoury depth: soy sauce, fish sauce, miso, the chilli bean pastes and the cooking wines.",
    body: `A few bottles and jars in the cupboard or the refrigerator door do more for the flavour of everyday cooking than almost anything else a cook buys. Most of them are products of long fermentation, in which moulds, yeasts and bacteria, or the fish's own enzymes, break down proteins into amino acids and peptides, glutamate prominent among them. They are salty and savoury, and are used less as sauces in their own right than as seasonings, a spoonful at a time, in place of or alongside salt.

## The members

Most of the family comes from East and Southeast Asia. The bean ferments are the largest group: soy sauce, the liquid; miso, the Japanese paste; gochujang, the Korean paste of chilli, rice and fermented soybean; and doubanjiang, the Sichuan paste of broad beans and chilli. Fish sauce and oyster sauce come from the sea. Worcestershire sauce is England's contribution, a fermented sauce of vinegar, tamarind and anchovies made in the nineteenth century from ideas brought back from India. Shaoxing wine and mirin are not sauces but rice wines, kept beside them because they are used with them, the first in Chinese cooking and the second in Japanese.

## What they do

All of them carry salt, in quantities that must be allowed for. A tablespoon of soy sauce holds roughly the salt of a third to half a teaspoon of fine salt, and a tablespoon of fish sauce rather more, so that a dish seasoned with them may need no salt at all. They also bring savoury depth, the taste called umami, which the essay on building savoury depth describes, and the aromas of their fermentation, roasted and caramel in soy, meaty and cheesy in fish sauce, fruity and alcoholic in the wines, which define the flavour of their cuisines. Soy, ginger and Shaoxing wine together are as recognisably Chinese as garlic, tomato and olive oil are Italian.

## Choosing and keeping

The labels to look for are those that say *naturally brewed* or *traditionally fermented*, and that list few ingredients. Cheaper versions of soy and oyster sauce are made quickly by chemical hydrolysis, with colour and flavour added, and taste harsher. Soy sauce, fish sauce, Worcestershire sauce and the wines keep for a year or more in a cool cupboard, though they darken and lose aroma once open, and many cooks refrigerate soy and fish sauce to slow this. Oyster sauce, miso, gochujang and doubanjiang are refrigerated once opened, where they keep for months.`,
    sources: [MCGEE_SEEDS, { work: "young" }, { work: "tsuji" }, { work: "katz" }],
    groups: [
      { title: "From fermented beans", members: ["soy-sauce", "miso", "gochujang", "doubanjiang"] },
      { title: "From the sea", members: ["fish-sauce", "oyster-sauce"] },
      { title: "From England", members: ["worcestershire-sauce"] },
      { title: "Rice wines", members: ["shaoxing-wine", "mirin"] },
    ],
    related: ["savoury-depth", "umami", "condiments", "tofu-and-soy", "stir-frying"],
  },
  {
    slug: "soy-sauce",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Soy sauce",
    summary:
      "The salty, savoury liquid pressed from a fermented mash of soybeans, wheat and brine, made in Chinese and Japanese styles that differ in colour, strength and use.",
    aka: ["soy", "soya sauce", "light soy sauce", "dark soy sauce", "tamari", "shoyu", "japanese soy sauce", "usukuchi", "koikuchi"],
    body: `Soy sauce has been made in China for some two thousand years and in Japan since the Middle Ages. Soybeans are cooked and mixed with roasted, cracked wheat, inoculated with the mould *Aspergillus oryzae*, the *koji* mould, and left for a few days while the mould grows through them and produces enzymes. The mass is then mixed with brine into a mash, *moromi*, and left to ferment for months, during which the enzymes break proteins and starches down into amino acids and sugars, and yeasts and lactic bacteria add their own aromas. The mash is pressed, and the liquid is pasteurised and bottled.

## Chinese soy sauces

Chinese cooking uses two. *Light* soy sauce, *sheng chou*, is the thinner, paler and saltier, and is the everyday seasoning, used in marinades, stir-fries, dressings and dipping sauces. *Dark* soy sauce, *lao chou*, is aged longer and usually has caramel or molasses added; it is thicker, darker, slightly sweet and tastes less salty, and is used for colour, in red-braised dishes, in fried rice and noodles, and in marinades for roast meats. Light here means light in colour, not low in salt; reduced-salt soy sauces are labelled as such. Recipes in Chinese cookbooks that say simply soy sauce generally mean light.

## Japanese soy sauces

Japanese soy sauce, *shoyu*, is made with a higher proportion of wheat, which gives it a sweeter, more alcoholic aroma. *Koikuchi*, the standard dark soy sauce, accounts for most of what is made and is the all-purpose kind. *Usukuchi*, from the Kansai region, is lighter in colour but saltier, used where a dish should keep its pale colour, as in clear soups and simmered vegetables. *Tamari* is made with little or no wheat, originally the liquid that gathered on fermenting miso; it is thick, dark and rich, and those made without wheat suit people avoiding gluten, though labels must be checked.

## Other soy sauces

Indonesian *kecap manis* is a thick soy sauce sweetened with palm sugar, used in nasi goreng, satay sauce and marinades. Cheap soy sauces made quickly by chemical hydrolysis of soy protein, often labelled with caramel colour and corn syrup, taste flat and harsh; *naturally brewed* on the label indicates fermentation.

## Using and keeping

Soy sauce is salty enough that a dish seasoned with it is salted with care, as the family entry explains. It keeps for a year or more, but darkens and loses its aroma once opened, and refrigeration slows both.`,
    sources: [MCGEE_SEEDS, { work: "tsuji" }, { work: "young" }, { work: "katz" }],
    substitutes: [
      { slug: "fish-sauce", name: "Fish sauce", note: "Saltier and fishier; use about half" },
      { slug: "miso", name: "Miso", note: "Thinned with water, in soups and glazes" },
    ],
    related: ["sauces-of-the-pantry", "savoury-depth", "stir-frying", "umami"],
  },
  {
    slug: "fish-sauce",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Fish sauce",
    summary: "The clear amber liquid drawn from anchovies fermented in salt for a year or more, the essential seasoning of Thai and Vietnamese cooking.",
    aka: ["nam pla", "nuoc mam", "patis", "fish sauces"],
    body: `Fish sauce is made by layering small fish, usually anchovies, with salt in large vats, in proportions of about three parts fish to one of salt, and leaving them to ferment for twelve months or longer. The fish's own enzymes, and salt-tolerant bacteria, digest the flesh into a salty liquid rich in amino acids, which is drawn off from the bottom of the vat. The first drawing gives the finest sauce; later extractions, made by adding brine to the residue, are weaker.

It is the principal salt of mainland Southeast Asian cooking, called *nam pla* in Thailand, *nuoc mam* in Vietnam and *patis* in the Philippines. The Romans made a similar sauce, *garum*, on an industrial scale.

## Character

Straight from the bottle fish sauce smells strongly of fish and ferment. In cooking and in combination with lime, sugar and chilli the smell recedes, and what remains is a deep, rounded saltiness and savouriness without an obvious taste of fish. It is among the richest of all seasonings in glutamate.

## Using it

In Thai cooking it seasons curries, stir-fries, soups and the dressings of salads such as som tam and larb, balanced against lime juice, palm sugar and chilli. In Vietnam it is the base of *nuoc cham*, the dipping sauce of fish sauce, lime, sugar, water, garlic and chilli served with almost everything, and seasons pho and caramelised braises. Western cooks use a few drops in stews, gravies, dressings and tomato sauces in place of anchovy, where it adds depth without being identified.

## Buying and keeping

The better sauces are clear and reddish-brown, not murky, and list only anchovy, salt and perhaps sugar. Thai and Vietnamese brands are sold in every Asian grocer and most supermarkets in Australia. Fish sauce keeps for a year or more in a cool cupboard; it darkens with age and salt crystals may form in the bottle, which are harmless. Many cooks refrigerate it after opening to preserve its flavour.`,
    sources: [{ work: "mcgee", where: "Chapter 4, Fish and Shellfish" }, { work: "katz" }, { work: "food-lab" }],
    substitutes: [
      { slug: "soy-sauce", name: "Light soy sauce", note: "Less pungent; for a vegetarian dish" },
      { name: "Anchovies, mashed", note: "In Western cooking, where texture does not matter" },
    ],
    related: ["sauces-of-the-pantry", "savoury-depth", "umami", "fish"],
  },
  {
    slug: "oyster-sauce",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Oyster sauce",
    summary: "A thick, dark, sweet and savoury Cantonese sauce made from oyster extract, sugar and salt, used to season stir-fries and blanched greens.",
    aka: ["oyster sauces", "oyster flavoured sauce"],
    body: `Oyster sauce is a Cantonese invention of the late nineteenth century, credited to Lee Kum Sheung, who sold it from 1888 and whose company, Lee Kum Kee, remains its best-known maker. It was originally the liquid in which oysters had been cooked, simmered down until thick and caramelised. Modern oyster sauce is made from oyster extract, sugar, salt and water, thickened with cornflour or modified starch and coloured with caramel.

## Character

It is thick, glossy and dark brown, sweeter and less salty than soy sauce, with a rich savoury taste and only a faint briny note of the sea. The proportion of oyster extract varies widely: premium sauces contain much more than cheap ones, and taste deeper and less sugary.

## Using it

Oyster sauce is the seasoning of many Cantonese stir-fries, beef with broccoli or gai lan among the best known, where its starch gives the sauce body and gloss. It is poured over blanched Asian greens with a little oil, used in marinades for meat, and added to noodle dishes and fried rice. It is generally added towards the end of cooking, as its sugar scorches over long, high heat. Thai and Vietnamese cooks use it freely in stir-fries.

## Variants and keeping

Vegetarian oyster sauce, made from shiitake or other mushrooms, is used in Buddhist cooking and by vegetarians, and behaves in the same way. Oyster sauce is refrigerated after opening and keeps for several months.`,
    sources: [{ work: "young" }, { work: "larousse" }],
    substitutes: [{ slug: "soy-sauce", name: "Dark soy sauce with a little sugar", note: "Thinner, without the oyster's depth" }],
    related: ["sauces-of-the-pantry", "stir-frying", "savoury-depth"],
  },
  {
    slug: "worcestershire-sauce",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Worcestershire sauce",
    summary:
      "A thin, dark English sauce of malt vinegar, molasses, tamarind, anchovies and spices, aged before bottling and used to season meat, gravies and drinks.",
    aka: ["worcestershire", "worcester sauce", "worcestershire sauces"],
    body: `Worcestershire sauce was first sold in the late 1830s by the chemists John Lea and William Perrins in Worcester, England. The story told by the company is that they made it to a recipe brought back from India, found it unpalatable, and rediscovered the barrel some time later to find that it had matured. Whatever its truth, ageing remains part of the method. The ingredients of the original include malt vinegar, spirit vinegar, molasses, sugar, salt, anchovies, tamarind, onions, garlic and spices; the exact recipe is not published.

## Character

It is thin and dark brown, sour, sweet, salty and savoury at once, with the fruity sourness of tamarind, the depth of fermented anchovy and the warmth of its spices. It is used in small quantities, a few dashes to a tablespoon, as a seasoning rather than a sauce.

## Using it

In Australian and British kitchens it goes into meat pies, shepherd's pie, rissoles and meatloaf, gravies, casseroles and marinades for barbecued meat; it seasons Welsh rarebit and cheese on toast, devilled kidneys and eggs, and is a standard ingredient of the Bloody Mary and of Caesar salad dressing. In Japan a related family of thicker, fruitier sauces descends from it and is eaten with tonkatsu and okonomiyaki. Its anchovies make it unsuitable for vegetarians, though vegetarian versions are sold.

## Keeping

It keeps for years in the cupboard. The sediment that settles in the bottle is part of the sauce and is shaken back in.`,
    sources: [{ work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "soy-sauce", name: "Soy sauce with a little vinegar", note: "Lacks the tamarind and spice" }],
    related: ["sauces-of-the-pantry", "savoury-depth", "gravy"],
  },
  {
    slug: "miso",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Miso",
    summary: "A Japanese paste of soybeans fermented with salt and koji, ranging from pale, sweet and mild to dark, salty and strong.",
    aka: ["miso paste", "white miso", "shiro miso", "red miso", "aka miso", "yellow miso", "awase miso", "hatcho miso"],
    body: `Miso is made by mixing cooked soybeans with salt and *koji*, a grain or bean on which the mould *Aspergillus oryzae* has been grown, and leaving the mash to ferment for weeks, months or years. The koji's enzymes break down the proteins of the beans to amino acids and the starches to sugars, and yeasts and bacteria add further aromas. The result is a thick paste, used throughout Japanese cooking, that is salty, savoury and, in the lighter kinds, sweet.

## Kinds

Misos are distinguished by the koji, the proportion of salt and koji, and the length of fermentation. Rice koji gives most miso; barley koji gives *mugi* miso, and miso made with soybean koji alone gives *mame* miso, of which the dark, dense *hatcho* miso of Aichi prefecture is the most famous. *Shiro*, white, miso is pale and sweet, high in rice koji and low in salt, and fermented for a short time. *Aka*, red, miso is fermented longer, is reddish-brown, saltier and more intense. Blended miso, *awase*, mixes the two and is the most versatile. Darker generally means longer-fermented, saltier and stronger.

## Using it

The best-known use is miso soup, in which miso is dissolved into dashi just before serving; Japanese cooks take care that it does not boil once added, since boiling dulls its aroma. Miso is mixed with sake, mirin and sugar for glazes, as for grilled eggplant (*nasu dengaku*) and the marinated fish *saikyo yaki*; it dresses vegetables, seasons stir-fries and marinades, and is used in Western cooking to deepen dressings, gravies and braises and with butter on corn or roast vegetables.

## Buying and keeping

Miso is sold in tubs and bags in Asian grocers and supermarkets. Unpasteurised miso contains live cultures. Refrigerated after opening, it keeps for many months; its colour may darken, and a thin dark layer on the surface is normal.`,
    sources: [{ work: "tsuji" }, MCGEE_SEEDS, { work: "katz" }],
    substitutes: [
      { slug: "soy-sauce", name: "Soy sauce", note: "Thin and saltier; for seasoning, not texture" },
      { slug: "doubanjiang", name: "Doubanjiang", note: "Hot and coarser; in braises" },
    ],
    related: ["sauces-of-the-pantry", "dashi", "soups", "savoury-depth", "lacto-fermentation"],
  },
  {
    slug: "gochujang",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Gochujang",
    summary: "A thick, sweet, hot and savoury Korean paste of red chilli, glutinous rice and fermented soybean.",
    aka: ["korean chilli paste", "korean chili paste", "korean red pepper paste", "kochujang"],
    body: `Gochujang is one of the three fermented pastes, *jang*, at the foundation of Korean cooking, alongside *doenjang*, a soybean paste, and *ganjang*, soy sauce. It is made from *gochugaru*, Korean red chilli powder, glutinous rice, powdered *meju*, the dried blocks of fermented soybean from which Korean soy products begin, and salt, often with barley malt or rice syrup. Traditionally it was fermented for months in earthenware jars outdoors; most is now made industrially.

## Character

It is a thick, sticky, deep red paste. Its flavour is at once sweet, from the starch converted to sugar in fermentation and from added syrup, savoury from the soybean, and hot, though the heat is rounded rather than sharp. Packaging in Korea and Australia often indicates the heat on a scale from mild to very hot.

## Using it

Gochujang seasons stews, *jjigae*, and soups; it is the base of the sauce for *tteokbokki*, rice cakes simmered in a sweet, hot sauce; it is mixed with sesame oil, vinegar and sugar into the sauce served with *bibimbap*; and it is used in marinades for pork and chicken, as in spicy *bulgogi* and *dakgalbi*. Because it contains sugar, a marinade or glaze made with it scorches readily over high heat. Diluted with vinegar, honey or soy, it makes dipping sauces and dressings, and Western cooks use it in glazes, mayonnaise and barbecue sauces.

## Keeping

Gochujang is sold in plastic tubs in Asian grocers and supermarkets. Refrigerated after opening, it keeps for many months and gradually darkens.`,
    sources: [{ work: "katz" }, MCGEE_SEEDS],
    substitutes: [
      { slug: "doubanjiang", name: "Doubanjiang", note: "Saltier and less sweet; add a little sugar" },
      { slug: "miso", name: "Miso with chilli flakes", note: "A rough stand-in" },
    ],
    related: ["sauces-of-the-pantry", "chillies-and-their-heat", "savoury-depth"],
  },
  {
    slug: "doubanjiang",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Doubanjiang",
    summary: "A Sichuan paste of fermented broad beans and chillies, salty, savoury and hot, the foundation of many Sichuan dishes.",
    aka: ["chilli bean paste", "chili bean paste", "broad bean paste", "toban djan", "toban jiang", "pixian doubanjiang", "spicy bean paste"],
    body: `Doubanjiang, chilli bean paste, is made from broad beans that are fermented with a little wheat flour, then mixed with chopped fresh red chillies and salt and left to mature, traditionally in open jars in the sun, for months or years. The most prized comes from Pixian, now part of Chengdu, in Sichuan, and Pixian doubanjiang is sold under that name. Long-matured pastes are a deep reddish-brown; younger ones are brighter red.

## Character

Sichuan doubanjiang is coarse, with pieces of bean and chilli skin, and is very salty, savoury, and moderately hot, with a deep, fermented flavour. Cantonese and Taiwanese chilli bean pastes, including those sold under the name *toban djan*, are smoother, often contain soybeans, and are milder and less complex; they serve, but differ.

## Using it

Doubanjiang is fried in oil over moderate heat at the start of cooking, before liquids are added, until the oil turns red and the paste smells rich and toasted. The frying draws its colour and flavour into the oil, as described under toasting and blooming spices, and the red oil then carries them through the dish. It is the base of mapo tofu, twice-cooked pork, fish-fragrant eggplant and many Sichuan braises and hot pots. Pixian paste is often chopped finer before use. Because it is so salty, a dish built on it needs little or no other salt.

## Keeping

It is sold in jars and bags in Asian grocers. Refrigerated after opening, it keeps for many months, and the long-matured pastes are very stable.`,
    sources: [{ work: "young" }, MCGEE_SEEDS],
    substitutes: [
      { slug: "gochujang", name: "Gochujang", note: "Sweeter and less salty" },
      { slug: "miso", name: "Red miso with chilli flakes", note: "A rough stand-in" },
    ],
    related: ["sauces-of-the-pantry", "toasting-and-blooming-spices", "stir-frying", "chillies-and-their-heat"],
  },
  {
    slug: "shaoxing-wine",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Shaoxing wine",
    summary: "An amber Chinese rice wine from Shaoxing in Zhejiang, with a nutty flavour like dry sherry, used in marinades, stir-fries and braises.",
    aka: ["shaoxing", "shao hsing wine", "shaoxing rice wine", "chinese cooking wine", "chinese rice wine", "huangjiu"],
    body: `Shaoxing wine is the best known of China's *huangjiu*, yellow wines, brewed from glutinous rice in and around the city of Shaoxing, in Zhejiang province, for many centuries. The rice is fermented with a starter of wheat cultures and aged, sometimes for many years, in earthenware jars. It is amber to brown, with an alcohol content usually of about 14 to 18 per cent, and tastes nutty, slightly sweet and faintly caramel, rather like a dry or medium sherry, which is its closest Western equivalent.

## Drinking and cooking grades

Fine Shaoxing wine is drunk, often warmed, in China. Most sold in Australia is cooking wine, to which salt has been added; it is used only in cooking, and dishes made with it need correspondingly less salt. Unsalted Shaoxing, sold in Asian grocers and liquor shops, has the better flavour.

## Using it

Shaoxing wine is one of the defining seasonings of Chinese cooking, especially of the eastern and southern regions. A spoonful goes into marinades for meat and seafood with soy sauce and cornflour; it is splashed around the hot sides of the wok during stir-frying, where it sizzles and evaporates and leaves its aroma; it is a principal liquid of red-braised pork and of drunken chicken, in which poached chicken is steeped in the wine; and it goes into dumpling fillings and steamed fish. Its alcohol also helps to dispel strong odours in fish and offal.

## Keeping

It keeps for months in a cool cupboard once opened, longer refrigerated, and loses aroma slowly.`,
    sources: [{ work: "young" }, MCGEE_DRINKS],
    substitutes: [
      { name: "Dry sherry", note: "The closest substitute; add a little salt if replacing cooking wine" },
      { slug: "mirin", name: "Mirin", note: "Much sweeter; reduce other sugar" },
    ],
    related: ["sauces-of-the-pantry", "stir-frying", "wok", "braising"],
  },
  {
    slug: "mirin",
    kind: "ingredient",
    parent: "sauces-of-the-pantry",
    name: "Mirin",
    summary: "A sweet Japanese rice wine used as a seasoning, which gives sauces and glazes sweetness, gloss and a mild alcoholic aroma.",
    aka: ["hon mirin", "aji mirin", "mirin seasoning", "sweet rice wine", "mirin-style seasoning"],
    body: `Mirin is a sweet rice wine made by mixing steamed glutinous rice and rice koji with *shochu*, a distilled spirit, and leaving the mixture to mature for some weeks or months. The koji's enzymes convert the rice starch to sugars, but the alcohol of the shochu prevents yeasts from fermenting them, so that the liquid stays sweet. True mirin, *hon mirin*, contains about 14 per cent alcohol and a large proportion of sugar, and is pale gold and syrupy.

## Mirin and mirin-style seasonings

Much of what is sold as mirin outside Japan, and some within it, is a *mirin-style seasoning*, made largely from glucose or corn syrup with rice and flavourings; Kikkoman's *aji-mirin* is a widely sold example. Some contain almost no alcohol, and others contain alcohol with salt added. They are cheaper and serve in most recipes, but lack the rounded flavour of hon mirin, and a salted one needs allowing for. Labels show which is which.

## Using it

Mirin is one of the basic seasonings of the Japanese kitchen, used with soy sauce, sake and dashi. It sweetens and gives a glossy finish to *teriyaki* sauce and the glazes of grilled fish and chicken; it is an ingredient of the dipping sauce and broth for soba and tempura; and it balances the saltiness of soy in simmered dishes, *nimono*, where it also helps fish and vegetables hold their shape. When mirin is used uncooked, in a dressing or dipping sauce, its alcohol is often first burnt off by bringing it to the boil, a step called *nikiri*.

## Keeping

Hon mirin keeps for months in a cool cupboard; mirin-style seasonings are better refrigerated once opened.`,
    sources: [{ work: "tsuji" }, MCGEE_DRINKS],
    substitutes: [
      { name: "Sake with sugar", note: "About three parts sake to one part sugar" },
      { slug: "shaoxing-wine", name: "Shaoxing wine with sugar", note: "A different aroma" },
    ],
    related: ["sauces-of-the-pantry", "dashi", "soy-sauce"],
  },
  {
    slug: "savoury-depth",
    kind: "essay",
    name: "Building savoury depth",
    summary:
      "How cooks use foods rich in glutamate and in the nucleotides inosinate and guanylate, alone and in combination, to give a dish a full, savoury taste.",
    body: `Some dishes taste complete and others, though correctly salted, taste thin. Much of the difference lies in the savoury taste called umami, and in the related sense of fullness and persistence that cooks describe as depth. It can be built deliberately. Cooks in every tradition have done so for centuries without the vocabulary, with anchovies in a Roman sauce, kombu in a Japanese broth, parmesan grated over pasta and a spoon of Vegemite stirred into an Australian stew. This essay describes the substances responsible, the foods that supply them, and how they are combined.

## A short history

Cooks were building savoury depth deliberately long before its chemistry was known, and very often with fermented fish. The Romans made *garum*, also called *liquamen*, by salting small fish and leaving them in the sun for months until they dissolved into an amber liquid, and they used it as a seasoning much as fish sauce is used now; it was produced on an industrial scale around the Mediterranean, and the recipes collected under the name of Apicius call for it constantly. South-East Asian fish sauces are made in the same way today. The English *ketchup* is generally traced to a Hokkien word for a fermented fish sauce, and the British ketchups of the eighteenth century were made from mushrooms, walnuts and anchovies before tomato came to dominate. Worcestershire sauce, first sold by the chemists Lea and Perrins in Worcester in 1837, is in the same line: anchovies fermented with tamarind, vinegar and spices. In Japan, dashi of kombu and dried bonito was the base of the cuisine for centuries before Ikeda asked why it tasted as it did.

## The substances

Umami is produced chiefly by three substances. The first is glutamate, the salt of the amino acid glutamic acid. Glutamic acid is one of the commonest amino acids in proteins, but bound into a protein it has no taste; it becomes tasteable only when it is free, released by the breakdown of protein. Kikunae Ikeda isolated it from kombu in 1908, named the taste, and patented monosodium glutamate as a seasoning. The second is inosinate, a nucleotide identified as the savoury compound of dried bonito in 1913 by Shintaro Kodama, a student of Ikeda. It forms in muscle after death from the breakdown of the molecule that supplies energy to the cells, and is abundant in meat and fish. The third is guanylate, found in 1957 by Akira Kuninaka and most plentiful in dried shiitake mushrooms.

The receptors on the tongue that respond to glutamate were described around 2000, confirming what Japanese researchers had argued for most of the century, that umami is a basic taste alongside sweet, sour, salty and bitter.

## Synergy

The nucleotides on their own have only a weak taste. Combined with glutamate, they intensify it greatly: the nucleotide binds to the glutamate receptor in a way that holds the glutamate in place, and a mixture of the two tastes many times stronger than either. Experiments by Shizuko Yamaguchi in the 1960s showed that small quantities of inosinate could multiply the perceived intensity of glutamate several-fold. This is the principle of dashi, in which kombu supplies glutamate and *katsuobushi*, dried bonito, supplies inosinate, and it explains why so many of the world's savoury dishes pair a plant ingredient rich in glutamate with meat or fish. Tomato and beef, cheese and ham, kombu and bonito, anchovy and parmesan, mushrooms and chicken: each joins a glutamate source to a nucleotide source.

The practical lesson is that depth is built from two directions. A meat braise is already rich in inosinate and gains most from a glutamate source, such as tomato paste, soy sauce or parmesan rind. A vegetable stock is already rich in glutamate from onions, tomatoes and celery and gains most from a nucleotide source, such as dried shiitake.

## How savouriness develops

Because free glutamate comes from the breakdown of protein, foods are richest in it after something has broken their proteins down. Ripening does so in fruit: a ripe tomato has many times the free glutamate of a green one, concentrated in the jelly around the seeds. Ageing does so in cheese, where enzymes from milk and microbes work for months or years; parmesan, aged at least twelve months and often two or three years, is among the richest of all foods in free glutamate. Fermentation does so in soy sauce, miso, fish sauce and the fermented pastes. Curing and drying do so in anchovies, ham and dried mushrooms. Long cooking does so in stocks and braises, where proteins slowly break down in hot liquid.

Concentration matters as well. Tomato paste contains the glutamate of many tomatoes in a spoonful, and dried mushrooms, dried tomatoes and reduced stocks gain in proportion as they lose water. The Maillard reaction, the browning of proteins and sugars together, contributes savoury and roasted flavours of its own, which is one reason browned meat and caramelised tomato paste taste deeper than their raw counterparts.

## The sources in practice

*Parmesan* and other long-aged hard cheeses, Grana Padano and pecorino among them, are used grated, but the rind, which is too hard to eat, can be simmered in soups, stocks and tomato sauces and removed before serving, giving depth without obvious cheese. Hazan uses it in minestrone.

*Anchovies*, salted and cured for months, melt when warmed in oil, and a few fillets dissolved at the start of a braise, a sauce or a lamb roast vanish as fish and leave a deep savouriness. They are the basis of the Provençal anchoïade, of Caesar salad dressing and of puttanesca.

*Tomato paste* is fried in the fat before liquid is added, stirred until it darkens from bright red to brick red, which both develops its flavour by browning and removes its raw, tinny edge. It is used in this way in ragù, in braises of beef and lamb, and in many curries.

*Mushrooms*, and above all dried shiitake and dried porcini, supply guanylate, which forms when the dried mushroom is soaked and heated. The soaking water, strained of grit, is as valuable as the mushrooms.

*Soy sauce*, *fish sauce* and *miso*, the fermented sauces of East and Southeast Asia, bring salt and glutamate together, and are used outside their own cuisines in small amounts: a few drops of fish sauce in a tomato sauce or a beef stew, soy in a gravy, miso in a butter sauce or a dressing.

*Vegemite*, the Australian yeast extract, was developed in Melbourne in 1922 by the chemist Cyril Callister from brewer's yeast left over from beer making. Like Britain's Marmite, it is a concentrate of yeast broken down by its own enzymes, salty and rich in glutamate and nucleotides. A teaspoon dissolved in the liquid of a beef stew, a gravy or a vegetable soup gives a meaty depth without tasting of itself. López-Alt uses Marmite in the same way in his beef stew, with fish sauce and soy, in quantities too small to be identified.

*Monosodium glutamate* is the pure seasoning. It has been the subject of much suspicion since the late 1960s, when the so-called Chinese restaurant syndrome was proposed; controlled studies since have not found that it causes the symptoms attributed to it in ordinary amounts, and FSANZ regards it as safe. It is used freely in Chinese, Japanese and Southeast Asian cooking. Its glutamate is chemically the same as the glutamate of tomatoes or parmesan.

## Balance

Most umami sources are salty, and a cook who adds soy sauce, anchovies, miso, parmesan and Vegemite to a dish has also added a good deal of salt. They are used in place of part of the salt rather than in addition to it, and the dish is tasted before any further salt goes in. Umami also makes a dish taste more fully seasoned at a given salt level, which is one reason why stocks and braises built on these ingredients need less salt than water-based dishes.

A dish rich in savoury flavour is balanced by acid, such as a squeeze of lemon, a splash of vinegar or wine, or the brightness of fresh tomato, and often by fresh herbs, both of which lift what would otherwise be dense and monotonous. Nosrat's account of seasoning treats acid as the partner of salt in this sense. Too many umami sources together can also make a dish taste muddy, with no single flavour distinct; restraint, two or three well-chosen sources rather than every one in the cupboard, usually gives a cleaner result.

## Vegetarian cooking

Cooking without meat or fish loses the main sources of inosinate, and vegetarian traditions have developed their own ways of building depth. Japanese Buddhist temple cooking makes its dashi from kombu and dried shiitake, joining glutamate to guanylate. Western vegetarian cooks combine mushrooms, tomato paste, soy or miso, aged cheese, nutritional yeast and slowly caramelised onions. Each step that browns, concentrates or ferments adds something, and together they can give a vegetable dish the fullness that meat would otherwise supply.`,
    sources: [MCGEE_MOLECULES, { work: "food-lab" }, { work: "sfah", where: "Salt" }, { work: "tsuji" }, { work: "hazan" }, { work: "fsanz" }],
    related: ["umami", "taste-and-flavour", "sauces-of-the-pantry", "seaweed-and-dried-mushrooms", "dashi", "seasoning-a-dish"],
    practice: [
      {
        name: "Kombu and shiitake dashi",
        serves: 4,
        shows:
          "Synergy without meat or fish. Kombu supplies glutamate and dried shiitake guanylate, and the two together give a stock far more savoury than either would alone.",
        ingredients: ["1.2 l cold water", "15 g kombu, about a 10 by 15 cm piece", "6 dried shiitake mushrooms"],
        steps: [
          "Wipe the kombu with a damp cloth, leaving the white bloom on its surface, which carries flavour. Put the kombu and the shiitake in a saucepan with the cold water and leave to soak for at least 4 hours, or overnight in the refrigerator.",
          "Set the pan over a low heat and bring it slowly towards a simmer over about 15 minutes. Lift out the kombu just before the water boils, when small bubbles form on its surface; boiled, it turns slimy and bitter.",
          "Simmer the shiitake gently for 10 minutes, then strain the stock. Keep the mushrooms, sliced, for a soup or a stir-fry.",
          "Use the dashi at once for miso soup, noodle broths and braised vegetables, or refrigerate it for up to three days.",
        ],
      },
      {
        name: "Mushroom and lentil ragù",
        serves: 6,
        shows:
          "Depth built from several sources in a sauce with no meat. Browned mushrooms and caramelised tomato paste supply savoury flavours of their own, soy sauce and a parmesan rind add glutamate, and porcini soaking liquid adds guanylate.",
        ingredients: [
          "15 g dried porcini",
          "250 ml boiling water",
          "3 tbsp olive oil",
          "500 g Swiss brown mushrooms, finely chopped",
          "1 brown onion, finely diced",
          "1 carrot, finely diced",
          "1 stick celery, finely diced",
          "3 cloves garlic, crushed",
          "2 tbsp tomato paste",
          "125 ml dry red wine",
          "400 g tinned crushed tomatoes",
          "100 g brown lentils, rinsed",
          "500 ml vegetable stock",
          "1 tbsp soy sauce",
          "1 piece parmesan rind",
          "salt, to taste",
        ],
        steps: [
          "Soak the porcini in the boiling water for 20 minutes. Lift them out, chop them finely and strain the soaking liquid through a sieve lined with paper towel to remove the grit.",
          "Heat 2 tablespoons of the oil in a wide, heavy pot over a high heat. Cook the chopped mushrooms, stirring now and then, for 12 to 15 minutes, until their liquid has boiled away and they are well browned. Tip them out.",
          "Lower the heat to medium, add the remaining oil and cook the onion, carrot and celery for 10 minutes, until soft and lightly coloured. Add the garlic and the tomato paste and stir for 2 to 3 minutes, until the paste has darkened from bright red to brick red.",
          "Pour in the wine and scrape the base of the pot, then boil until it has nearly evaporated.",
          "Add the browned mushrooms, porcini and their liquid, the tomatoes, lentils, stock, soy sauce and parmesan rind. Simmer gently, partly covered, for 40 to 45 minutes, stirring now and then, until the lentils are tender and the sauce is thick.",
          "Remove the rind and taste before adding any salt, since the soy and cheese have brought their own. Serve with pappardelle or rigatoni and grated parmesan.",
        ],
      },
    ],
  },
  {
    slug: "spices",
    kind: "family",
    name: "Spices",
    summary: "The dried seeds, fruits, bark, roots, buds and stigmas of aromatic plants, bought whole where possible and ground as they are needed.",
    body: `A spice is the dried part of an aromatic plant other than its leaves, which are herbs: a seed, as cumin and coriander; a fruit, as pepper, star anise and sumac; bark, as cinnamon; a rhizome, as turmeric; a flower bud, as cloves; a seed and its covering, as nutmeg and mace; or a stigma, as saffron. Most come from tropical and subtropical plants, and their trade shaped the history of the world for centuries. Their flavours come largely from volatile aromatic compounds, many of them produced by the plant to deter insects and grazing animals, held in oil glands or cells within the dried tissue.

## A short history

Spices were the first luxury goods of long-distance trade. Pepper, cinnamon, cloves and nutmeg grew only in South and South-East Asia, and for centuries they reached Europe by sea to the Red Sea and the Persian Gulf and overland to the Mediterranean, passing through Arab and then Venetian hands and gaining in price at every stage. The wish to reach their sources directly drove the European voyages of the fifteenth and sixteenth centuries: Vasco da Gama reached Calicut, on the pepper coast of south-western India, in 1498, and the Portuguese, then the Dutch and the English, fought for control of the trade. The Dutch East India Company held the Banda Islands, then the world's only source of nutmeg and mace, by force for most of the seventeenth and eighteenth centuries, until the plants were smuggled out and grown elsewhere. As cultivation spread and prices fell, heavy spicing went out of fashion in the kitchens of the European elite, and by the eighteenth century French cooking had turned towards herbs and the flavours of the main ingredient. Spices kept their place in the cooking of India, the Middle East, North Africa and South-East Asia, from which Australian cooks learnt most of their present use of them.

## Whole and ground

Whole spices keep their aroma for a year or more, protected by the intact structure of the seed or bark, and longer still for hard spices such as nutmeg and cloves. Grinding breaks open the oil cells and exposes the aromatic compounds to the air, and they begin at once to evaporate and oxidise; a ground spice loses much of its character in months. A spice ground in the kitchen immediately before use is noticeably stronger and more complex than the same spice bought ground. For this reason cooks who use spices often buy them whole and grind them, by mortar and pestle or in an electric grinder kept for the purpose, a blade coffee grinder serving well.

Some spices are sold almost only ground, among them turmeric, paprika and sumac, because they are hard to grind fine at home or because their whole form is rarely available; for these, freshness depends on buying small quantities and using them.

## Buying and storing

Spices are best bought in small quantities from a shop with a quick turnover. In Australia the Indian, Middle Eastern and Asian grocers usually sell whole spices more cheaply, and fresher, than supermarkets do, though in larger bags. A ground spice that has lost its colour, or smells faintly or of dust, is past use. All spices are kept in closed containers, away from light and from the heat and steam of the stove; a rack above the cooktop, though convenient, shortens their life. Labelling jars with the date of purchase helps.

## Grinding

A mortar and pestle of granite or heavy stone grinds small quantities of toasted seeds and crushes them with garlic, ginger or chilli into a paste, and it is the better tool for a coarse grind or a wet one. An electric blade grinder, of the kind sold for coffee, grinds hard spices such as cinnamon, cloves and cardamom to a fine powder in seconds; one kept for spices alone, and wiped out with a piece of bread or a spoonful of raw rice ground to a powder, does not taint coffee or carry one spice into the next. A pepper mill is worth having for pepper only, and a fine rasp grater does for whole nutmeg. Spice sets of matched jars and racks for the bench add nothing to the spices and expose them to light; plain jars in a dark drawer or cupboard keep them better.

## Using spices

Spice flavours are released and changed by heat and are carried by fat. Whole spices are often toasted in a dry pan before grinding, or fried in oil or ghee at the start of cooking, to develop their aroma, as described under toasting and blooming spices. Whole spices added at the start of a braise or a pot of rice infuse slowly and are removed or left whole; ground spices are added to the fat after the onions or aromatics, and fried briefly before liquid goes in. Delicate spices and finishing blends such as garam masala are added near the end, when their aroma would otherwise be lost. A spice that has been simply stirred into liquid without frying often tastes raw and dusty.

## Blends

Many cuisines combine spices into standard mixtures: garam masala and panch phoron in India, five-spice in China, ras el hanout and baharat in North Africa and the Middle East, mixed spice in Britain and Australia for cakes and puddings. Commercial blends are convenient; blends made at home from freshly toasted and ground whole spices are much more aromatic, and can be adjusted to taste.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "alexander" }, { work: "larousse" }],
    groups: [
      { title: "Bought whole", members: ["black-pepper", "cumin", "coriander-seed", "fennel-seed", "cardamom", "cloves", "nutmeg", "star-anise", "cinnamon"] },
      { title: "Bought ground or flaked", members: ["paprika", "turmeric", "chilli-flakes", "sumac", "saffron"] },
      { title: "Blends", members: ["garam-masala", "five-spice"] },
    ],
    related: ["toasting-and-blooming-spices", "herbs", "pairing-flavours", "chillies-and-their-heat", "mortar-and-pestle", "curry-pastes-and-spice-pastes"],
    practice: [
      {
        name: "Mixed spice",
        serves: 12,
        shows:
          "The difference between spices bought ground and spices ground in the kitchen. Ground just before use, the whole spices give a blend far more aromatic than the bought mixture, and it can be made in a quantity small enough to use while it is fresh.",
        ingredients: [
          "2 cinnamon sticks, about 10 cm each, broken into pieces",
          "1 tbsp coriander seeds",
          "1 tsp allspice berries",
          "1 tsp whole cloves",
          "1 whole nutmeg",
          "2 tsp ground ginger",
        ],
        steps: [
          "Put the cinnamon, coriander, allspice and cloves in a dry frying pan over a medium-low heat and shake the pan for 2 to 3 minutes, until the coriander is a shade darker and the spices smell warm. Tip them onto a cold plate and leave them to cool.",
          "Grind the cooled spices to a fine powder in a spice grinder, in two or three bursts of 10 seconds, shaking the grinder between them.",
          "Grate the nutmeg finely and add half of it, about 2 teaspoons, with the ginger. Sift the mixture through a fine sieve and grind any coarse pieces again.",
          "Keep it in a small, airtight jar away from light and use it within three months, in fruit cakes, hot cross buns, puddings and spiced biscuits.",
        ],
      },
      {
        name: "Spiced lamb kofta",
        serves: 4,
        shows:
          "Ground spices carried in fat. The spices are mixed through the lamb, whose fat takes up their aroma as it renders on the grill, so that the kofta are spiced throughout rather than on the surface.",
        ingredients: [
          "600 g lamb mince",
          "1 small brown onion, grated",
          "2 cloves garlic, crushed",
          "2 tsp ground cumin",
          "2 tsp ground coriander",
          "1 tsp sweet paprika",
          "0.5 tsp ground cinnamon",
          "0.5 tsp ground black pepper",
          "1 tsp salt",
          "3 tbsp flat-leaf parsley, finely chopped",
          "1 tbsp olive oil",
        ],
        steps: [
          "Squeeze the grated onion in a clean cloth to remove most of its juice.",
          "Put all the ingredients except the oil in a bowl and knead with one hand for 2 to 3 minutes, until the mixture is evenly mixed and slightly sticky. Cover and refrigerate for 30 minutes.",
          "Divide the mixture into 12 pieces and shape each into a sausage about 10 cm long around a flat metal skewer, or simply as a log, pressing it firmly.",
          "Heat a barbecue grill or a ridged grill pan to a medium-high heat and brush the kofta with the oil. Grill them for 8 to 10 minutes, turning every 2 minutes, until well browned and the centre of the thickest reads 75 °C.",
          "Rest for 2 minutes and serve with flatbread, yoghurt and a chopped salad.",
        ],
      },
    ],
  },
  {
    slug: "black-pepper",
    kind: "ingredient",
    parent: "spices",
    name: "Black pepper",
    summary: "The dried berries of a tropical vine, the most widely used spice, pungent with piperine and aromatic when freshly ground.",
    aka: ["black peppercorns", "peppercorns", "ground black pepper", "cracked black pepper", "white pepper", "white peppercorns", "green peppercorns"],
    body: `Black pepper is the fruit of *Piper nigrum*, a climbing vine native to the Malabar coast of south-western India, now grown across the tropics, with Vietnam the largest producer. It was the most valuable spice of the ancient and medieval trade, and remains the most widely used.

## Black, white and green

The berries grow in long spikes. For black pepper they are picked green, just before ripening, and dried in the sun; enzymes in the skin brown it as it dries, and the berry shrivels into a wrinkled black peppercorn. For white pepper, ripe red berries are soaked until the outer layer softens and can be rubbed off, and the inner seed is dried; white pepper is hotter and less aromatic than black, with a musty, slightly fermented note, and is used in Chinese and Thai cooking and in pale sauces where black specks are unwanted. Green peppercorns are unripe berries preserved in brine or freeze-dried, fresher and milder. Pink peppercorns and Sichuan pepper are not pepper at all, but the fruits of other plants.

## Character

Pepper's pungency comes from piperine, which is stable and lasts. Its aroma, woody, citrus and floral, comes from volatile terpenes that begin to escape as soon as it is ground, and pre-ground pepper tastes flat and harsh beside freshly ground. Tellicherry pepper, from larger berries left longer on the vine, is particularly aromatic.

## Using it

Pepper is ground over food at the table and stirred into dishes near the end of cooking, since long cooking diminishes its aroma and can make it bitter. Some dishes are built on it: steak au poivre, with crushed peppercorns pressed into the meat; cacio e pepe, where toasted coarsely ground pepper seasons pasta with pecorino; and the black pepper crab of Singapore. Whole peppercorns go into stocks, brines and pickling liquids. Peppercorns keep their character for a year or more; a mill set coarse or fine gives control over texture.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    related: ["spices", "seasoning-a-dish", "toasting-and-blooming-spices"],
  },
  {
    slug: "cumin",
    kind: "ingredient",
    parent: "spices",
    name: "Cumin",
    summary:
      "The small ridged seed of a plant of the parsley family, warm, earthy and slightly bitter, central to Indian, Middle Eastern, North African and Mexican cooking.",
    aka: ["cumin seed", "cumin seeds", "ground cumin", "jeera", "cummin"],
    body: `Cumin is the dried seed, strictly the fruit, of *Cuminum cyminum*, a small annual of the parsley family native to the eastern Mediterranean and western Asia. India grows and uses by far the most. The seeds are slender, ridged and greyish-brown, a little like caraway, for which they are sometimes mistaken.

## Character

Cumin's aroma is warm, earthy and penetrating, with a slight bitterness, and comes chiefly from cuminaldehyde. Toasted or fried, it becomes nuttier and rounder, and loses some of the harsh, almost sweaty note it has raw.

## Using it

It is among the most important spices of Indian cooking, where whole seeds, *jeera*, are fried in hot ghee or oil at the start of a dish or in a *tadka* poured over dal, and ground roasted cumin is sprinkled over raita and chaat. It is essential in the spice mixtures of North Africa and the Middle East, in falafel, in Moroccan tagines and with grilled lamb, in Mexican and Tex-Mex cooking, in the chilli con carne of Texas, and in the cooking of western China, where it seasons lamb skewers. It pairs closely with coriander seed, the two being ground together in many blends, and with lamb, carrots, chickpeas, lentils and eggplant. Segnit notes its long partnership with lamb across cuisines.

## Related spices

Black cumin, *shahi jeera*, from a different plant, is smaller, darker and sweeter, used in North Indian biryanis. Nigella seed, sometimes misleadingly sold as black cumin or kalonji, is another plant again.

## Buying and storing

Whole cumin keeps for a year or more; ground cumin fades within months. Toasting seeds and grinding them as needed gives a much stronger flavour.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "alexander" }],
    substitutes: [{ name: "Caraway seed", note: "Similar in appearance, sweeter and more anise-like" }],
    related: ["spices", "coriander-seed", "toasting-and-blooming-spices", "garam-masala"],
  },
  {
    slug: "coriander-seed",
    kind: "ingredient",
    parent: "spices",
    name: "Coriander seed",
    summary: "The round dried fruit of the coriander plant, with a mild, citrus and floral flavour quite unlike that of the leaves.",
    aka: ["coriander seeds", "ground coriander", "whole coriander", "dhania"],
    body: `Coriander seed is the dried fruit of *Coriandrum sativum*, the same plant whose leaves and roots are used fresh as a herb. The seeds are small, round and pale brown, easily crushed, and quite different in flavour from the leaves. Their aroma comes chiefly from linalool, a compound also found in lavender, citrus peel and many flowers, which gives them a warm, gentle, orange-like and floral character. The soapy taste that some people perceive in coriander leaves belongs to other compounds, and is absent from the seed.

## Using it

Coriander seed is among the mildest of the major spices, and is used in quantity: it is the bulk of many Indian curry powders and spice pastes, ground with cumin in the North Indian pair *dhania-jeera*, and gives body to a blend as well as aroma. It seasons Middle Eastern and North African dishes, Georgian cooking and Ethiopian berbere; it is a principal spice of the pickling spices and sausages of Europe, of Cypriot and Greek cooking, and of the Belgian wheat beers brewed with orange peel. In French cooking it is used in *à la grecque* vegetables cooked in oil, lemon and spice. It pairs naturally with orange, pork, lamb, carrots and mushrooms.

## Preparing it

The seeds toast quickly in a dry pan, becoming fragrant and a shade darker in a minute or two, and then grind easily, giving a much stronger flavour than ground coriander bought ready-made. Crushed coarsely, they give a pleasant texture as a crust for meat and fish.

## Keeping

Whole seeds keep for a year or more. Ground coriander loses its citrus note quickly and is best bought in small quantities.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    related: ["spices", "cumin", "herbs", "toasting-and-blooming-spices"],
  },
  {
    slug: "paprika",
    kind: "ingredient",
    parent: "spices",
    name: "Paprika",
    summary: "The ground dried flesh of red capsicums, sweet, hot or smoked, used for its colour and its gentle, fruity warmth.",
    aka: ["sweet paprika", "hot paprika", "smoked paprika", "pimenton", "pimentón", "spanish paprika", "hungarian paprika"],
    body: `Paprika is made by drying and grinding varieties of the red capsicum, *Capsicum annuum*, chosen for their colour and flavour and, in most cases, their mildness. The capsicum came to Europe from the Americas in the sixteenth century, and Hungary and Spain became the two great paprika countries.

## Hungarian and Spanish

Hungarian paprika, from the regions around Szeged and Kalocsa, is graded by colour and pungency from the delicate, bright red *special* grade through sweet and semi-sweet to hot. It is the spice of goulash, paprikash and the pörkölt stews, used in quantity and fried gently in lard or oil with onions.

Spanish paprika, *pimentón*, is made in two main regions. In the Vera valley of Extremadura the capsicums are dried slowly over smouldering oak fires, which gives *pimentón de la Vera*, a protected designation, its deep smoky flavour; it is made sweet, *dulce*, bittersweet, *agridulce*, and hot, *picante*. Murcia produces unsmoked pimentón. Smoked paprika is the flavour of chorizo, of many paella and patatas bravas recipes, and of Spanish stews of beans and pork.

## Character and cooking

Paprika's red colour comes from carotenoid pigments, which dissolve in fat rather than water, so that a dish of oil or fat cooked with paprika turns red throughout. Its sugars scorch easily: paprika added to very hot oil turns brown and bitter in seconds. It is stirred into fat over gentle heat, or off the heat, and liquid is added soon after. Sprinkled raw, it is used to colour devilled eggs, potato salad and hummus, though its flavour is then slight. Most supermarket paprika labelled simply paprika is sweet and unsmoked.

## Keeping

Paprika loses both colour and flavour quickly, turning brownish and dull; it is bought in small tins and kept closed and away from light. Some cooks refrigerate it.`,
    sources: [MCGEE_SPICES, { work: "larousse" }, { work: "thesaurus" }],
    substitutes: [{ slug: "chilli-flakes", name: "Chilli flakes or cayenne", note: "Much hotter; for heat, not colour" }],
    related: ["spices", "chillies-and-their-heat", "toasting-and-blooming-spices"],
  },
  {
    slug: "cinnamon",
    kind: "ingredient",
    parent: "spices",
    name: "Cinnamon",
    summary: "The dried inner bark of trees of the genus Cinnamomum, sold as true Ceylon cinnamon or, more often, as the stronger cassia.",
    aka: ["cinnamon sticks", "cinnamon stick", "ground cinnamon", "cassia", "cassia bark", "ceylon cinnamon", "cinnamon quills"],
    body: `Cinnamon is the inner bark of several species of evergreen tree of the laurel family. The bark is stripped from young shoots, scraped and dried, and curls as it dries into quills, the cinnamon sticks of the shop.

## A short history

Cinnamon and cassia are among the oldest spices in trade, and both appear in the Hebrew Bible among the ingredients of the holy anointing oil. Their sources were kept obscure by the merchants who sold them: Herodotus, in the fifth century BC, reported that cinnamon sticks were gathered from the nests of great birds in Arabia, a story that served to explain the price. True cinnamon grew in the forests of Sri Lanka, and control of the island was largely control of the spice. The Portuguese took the trade in the sixteenth century, the Dutch from the middle of the seventeenth, who began to cultivate the trees in plantations rather than strip them from the wild, and the British from the end of the eighteenth. Cassia, grown in southern China and later in Indonesia and Vietnam, was always the cheaper of the two, and in the English-speaking world it has largely displaced true cinnamon under its name.

## True cinnamon and cassia

*Ceylon* or true cinnamon, *Cinnamomum verum*, comes chiefly from Sri Lanka. Its quills are made of many thin, papery layers rolled one inside another, pale tan and brittle, and its flavour is delicate, sweet and complex. *Cassia*, from *Cinnamomum cassia* of southern China and related species from Indonesia and Vietnam, is a thicker, harder, single layer of darker bark, with a stronger, sweeter and more pungent flavour. Both owe their character mainly to cinnamaldehyde. Most ground cinnamon and many sticks sold in Australia, as in North America, are cassia, though the label rarely says so; true cinnamon is the usual kind in Mexico and Sri Lanka and is easier to find in parts of Europe.

Cassia contains much more coumarin than true cinnamon, a compound that in large regular doses can harm the liver. The quantities in ordinary cooking are of no concern; people who take cinnamon daily in large amounts as a supplement are advised to use the Ceylon kind.

## Buying

In Australian shops, sticks and ground cinnamon labelled simply as cinnamon are nearly always cassia, which is thick, dark and hard, and Indonesian cassia, sometimes sold as Korintje, is the commonest. Ceylon cinnamon is sold by spice merchants and some Indian and Sri Lankan grocers, labelled as such; its quills are pale, thin-layered and crumble when pressed. Vietnamese cassia, sometimes sold as Saigon cinnamon, is the strongest and most pungent. For baking, either serves, though cassia gives the familiar flavour of the Australian apple pie; for Mexican, Sri Lankan and many Middle Eastern dishes, and for custards and poached fruit where a delicate flavour is wanted, Ceylon is better. Ground cinnamon is bought in small packets and replaced within the year.

## Using it

In Australian and British kitchens cinnamon is chiefly a sweet spice, for apple pies, scrolls, rice puddings, spiced biscuits and fruit cakes, and with sugar on toast. Elsewhere it is equally savoury. It goes into the lamb tagines of Morocco, the stews and rice of Iran and the Levant, the moussaka and pastitsio of Greece, Indian garam masala and biryani, Mexican mole and chocolate, and the Chinese five-spice blend and red-braised dishes, where cassia is the usual form. Sticks are infused whole in braises, rice and syrups and removed; ground cinnamon is used in baking and spice mixtures.

## Keeping

Sticks keep their aroma for a year or more and can be ground as needed in a spice grinder, cassia being much easier to grind than true cinnamon's soft layers. Ground cinnamon fades within months.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    related: ["spices", "five-spice", "garam-masala", "pairing-flavours"],
    practice: [
      {
        name: "Apple and cinnamon crumble",
        serves: 6,
        shows:
          "Cinnamon as the sweet spice of Australian and British baking. Ground cassia in the fruit and in the topping carries the flavour through, and its aroma is strongest when the dish is eaten warm.",
        ingredients: [
          "1 kg Granny Smith apples, peeled, cored and cut into 2 cm pieces",
          "50 g caster sugar",
          "1 tbsp lemon juice",
          "1.5 tsp ground cinnamon",
          "120 g plain flour",
          "50 g rolled oats",
          "80 g brown sugar",
          "100 g butter, chilled and diced",
          "1 pinch salt",
        ],
        steps: [
          "Heat the oven to 190 °C (170 °C fan).",
          "Toss the apples with the caster sugar, lemon juice and 1 teaspoon of the cinnamon and spread them in a 2 litre baking dish.",
          "Mix the flour, oats, brown sugar, salt and the remaining cinnamon in a bowl. Rub in the butter with the fingertips until the mixture forms rough clumps the size of peas.",
          "Scatter the topping evenly over the apples without pressing it down.",
          "Bake for 35 to 40 minutes, until the topping is golden and the fruit juices are bubbling at the edges. Rest for 10 minutes and serve warm with custard or cream.",
        ],
      },
      {
        name: "Lamb with cinnamon, onions and apricots",
        serves: 6,
        shows:
          "Cinnamon as a savoury spice, as it is used in North Africa and the Middle East. A whole stick infused through a long braise gives warmth without sweetness, and the dried apricots make the bridge between the spice and the lamb.",
        ingredients: [
          "1.2 kg boneless lamb shoulder, cut into 4 cm pieces",
          "2 tsp salt",
          "2 tbsp olive oil",
          "2 brown onions, sliced",
          "3 cloves garlic, crushed",
          "1 tsp ground cumin",
          "1 tsp ground ginger",
          "1 cinnamon stick",
          "400 g tinned diced tomatoes",
          "500 ml chicken stock",
          "150 g dried apricots",
          "1 tbsp honey",
          "2 tbsp coriander, chopped",
          "2 tbsp flaked almonds, toasted",
        ],
        steps: [
          "Season the lamb with the salt. Heat the oil in a heavy pot over a medium-high heat and brown the lamb in batches, about 6 minutes a batch, then lift it out.",
          "Lower the heat to medium and cook the onions for 10 minutes, until soft and golden. Add the garlic, cumin and ginger and stir for a minute, until fragrant.",
          "Return the lamb with the cinnamon stick, tomatoes and stock. Bring to a bare simmer, cover and cook over a low heat, or in an oven at 160 °C (140 °C fan), for 1 hour 15 minutes.",
          "Add the apricots and honey and cook, uncovered, for 30 to 45 minutes more, until the lamb is tender when pierced with a fork and the sauce has thickened.",
          "Remove the cinnamon stick, taste for salt and scatter with the coriander and almonds. Serve with couscous.",
        ],
      },
    ],
  },
  {
    slug: "turmeric",
    kind: "ingredient",
    parent: "spices",
    name: "Turmeric",
    summary: "The bright orange rhizome of a plant of the ginger family, dried and ground, used for its colour and its earthy, slightly bitter flavour.",
    aka: ["ground turmeric", "fresh turmeric", "turmeric root", "haldi"],
    body: `Turmeric is the rhizome of *Curcuma longa*, a tropical plant of the ginger family native to South and Southeast Asia, with India by far the largest producer and consumer. For the dried spice the rhizomes are boiled or steamed, dried until hard, and ground to a fine yellow-orange powder.

## Character

Turmeric's colour comes from curcumin, a yellow pigment that dissolves well in fat and alcohol but poorly in water. Its flavour is earthy, musky and slightly bitter, with a faint resemblance to ginger and orange, and it is used more for colour and a grounding warmth than for any dominant taste. It stains hands, boards and cloth persistently, and its colour turns reddish in alkaline conditions.

## Using it

Turmeric is in nearly every Indian curry and dal, in most curry powders, in the yellow curries and spice pastes of Thailand, Malaysia and Indonesia, and in North African and Persian stews. It colours rice, pickles such as piccalilli, and mustard. Ground turmeric tastes raw and chalky unless cooked; it is fried briefly in fat with the other ground spices, or simmered in the dish. A little goes a long way, usually half to one teaspoon in a dish for four, and too much makes a dish bitter and medicinal.

Fresh turmeric, sold in Australian Asian grocers and some greengrocers, looks like a small, slender piece of ginger with bright orange flesh. It is grated or pounded into Southeast Asian spice pastes and has a fresher, more aromatic flavour than the dried spice. It keeps for a couple of weeks refrigerated and can be frozen.

## Keeping

Ground turmeric keeps its colour well but loses its aroma over a year. Curcumin is widely promoted for health; the evidence is limited, and it is poorly absorbed when eaten.`,
    sources: [MCGEE_SPICES, { work: "alexander" }],
    related: ["spices", "toasting-and-blooming-spices", "garam-masala"],
  },
  {
    slug: "cardamom",
    kind: "ingredient",
    parent: "spices",
    name: "Cardamom",
    summary:
      "The seed pods of plants of the ginger family, green and intensely aromatic or black and smoky, used in Indian, Middle Eastern and Scandinavian cooking.",
    aka: ["cardamom pods", "green cardamom", "black cardamom", "ground cardamom", "cardamom seeds", "elaichi"],
    body: `Cardamom is the fruit of two related plants of the ginger family, sold as dried pods containing small dark seeds. It is among the most expensive spices by weight, after saffron and vanilla, because the pods must be picked by hand as they ripen.

## Green and black

*Green cardamom*, *Elettaria cardamomum*, is native to the forests of southern India, and Guatemala is now the largest producer. Its pods are small, pale green and papery, and the seeds within are intensely aromatic, with a fresh, eucalyptus-like, floral and citrus character from cineole and terpinyl acetate. *Black cardamom*, from *Amomum* species grown in the eastern Himalaya, has large, dark, wrinkled pods that are dried over open fires, which gives them a smoky, resinous, camphor-like flavour. The two are not interchangeable.

## Using it

Green cardamom is used in sweet and savoury cooking across India and the Middle East: whole pods, lightly crushed, are fried in ghee for biryanis, pilafs and kormas, infused in milk for kheer and masala chai, and ground in garam masala and sweets. In the Arab world it is brewed with coffee. In Scandinavia, especially Finland and Sweden, it is the characteristic spice of sweet yeast breads and buns. It pairs with rose, saffron, pistachio, coffee, chocolate and orange.

Black cardamom is a spice of savoury North Indian and Himalayan cooking, used whole in meat curries, dal and rice, and in some garam masalas; one or two pods suffice.

## Buying and storing

The aroma of cardamom is held in the seeds, protected by the pod, and lost quickly once they are ground. Whole pods keep for a year or more; ground cardamom fades within weeks, and it is better to remove the seeds from the pods and grind them as needed. Pods should be green, not bleached or brown.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }],
    related: ["spices", "garam-masala", "toasting-and-blooming-spices", "pairing-flavours"],
  },
  {
    slug: "cloves",
    kind: "ingredient",
    parent: "spices",
    name: "Cloves",
    summary: "The dried, unopened flower buds of a tropical tree, the most powerfully flavoured of the common spices.",
    aka: ["clove", "whole cloves", "ground cloves"],
    body: `Cloves are the flower buds of *Syzygium aromaticum*, an evergreen tree of the myrtle family native to the Maluku Islands of eastern Indonesia, once called the Spice Islands. The buds are picked by hand while still closed and dried until they turn dark brown and hard, each with a rounded head on a tapering stem, shaped like a small nail, from which the name derives through the French *clou*.

## Character

Cloves owe their pungent, warm, medicinal aroma chiefly to eugenol, which makes up most of their essential oil and which numbs the mouth slightly; clove oil was long used for toothache. Their flavour is the strongest of the common spices, and a single clove can dominate a dish.

## Using it

Cloves are used whole and sparingly. In European cooking they are pressed into a baked ham, stuck into an onion to flavour a béchamel or the bread sauce served with roast poultry, and infused in mulled wine, poached pears and stocks. Ground, they appear in Christmas puddings, gingerbread and spiced biscuits, in mixed spice and in many pickles. In India they are among the whole spices fried at the start of a biryani or pilaf and a component of garam masala; in China, of five-spice. Indonesia grows most of the world's cloves, and most of its crop is smoked in *kretek* cigarettes.

Whole cloves are counted, and removed before serving, since biting one is unpleasant. Ground cloves are measured in pinches.

## Keeping

Whole cloves keep their potency for years; good ones are oily and release a trace of oil when pressed with a fingernail. Ground cloves lose aroma more quickly.`,
    sources: [MCGEE_SPICES, { work: "larousse" }, { work: "thesaurus" }],
    related: ["spices", "five-spice", "garam-masala"],
  },
  {
    slug: "nutmeg",
    kind: "ingredient",
    parent: "spices",
    name: "Nutmeg",
    summary: "The seed of a tropical evergreen tree, grated for its warm, sweet aroma; mace is the lacy covering of the same seed.",
    aka: ["ground nutmeg", "whole nutmeg", "mace", "ground mace", "blade mace"],
    body: `Nutmeg and mace both come from *Myristica fragrans*, an evergreen tree native to the Banda Islands of eastern Indonesia, whose monopoly the Dutch held by force in the seventeenth century. The fruit, like a small apricot, splits when ripe to show a dark brown seed wrapped in a bright red, lacy covering, the aril. The aril, dried, is mace; the seed, dried and shelled, is nutmeg.

## Character

Nutmeg is warm, sweet and woody, and mace similar but finer and more delicate, with a hint of pepper. Their aroma comes from a mixture of volatile compounds including myristicin, which in large quantities is toxic: a whole nutmeg or more, eaten at once, can cause nausea, palpitations and hallucinations. The quantities used in cooking, a few gratings, are harmless.

## Using it

Nutmeg is grated directly into food from a whole seed on a fine grater, since its aroma fades rapidly once ground. It is a classic seasoning of white sauces, béchamel and the dishes made with it such as lasagne, moussaka and cauliflower cheese, and of spinach, mashed potato, pumpkin and cheese soufflés. In sweet cooking it seasons custards, egg nog, rice puddings, spiced biscuits and fruit cakes, and is part of mixed spice. In the Middle East and India it is used in meat dishes and in some garam masalas. It pairs well with dairy, eggs and leafy greens.

Mace, sold as whole blades or ground, is used in potted shrimps and meat, pâtés, sausages and pale sauces where its colour and finer flavour suit.

## Keeping

Whole nutmegs keep for years and are the only sensible form to buy; ground nutmeg loses most of its aroma in months.`,
    sources: [MCGEE_SPICES, { work: "larousse" }, { work: "thesaurus" }],
    related: ["spices", "the-mother-sauces", "custards"],
  },
  {
    slug: "star-anise",
    kind: "ingredient",
    parent: "spices",
    name: "Star anise",
    summary: "The star-shaped dried fruit of a Chinese evergreen tree, strongly flavoured of anise, used in Chinese braises, five-spice and pho.",
    aka: ["star anise pods", "star aniseed", "ground star anise", "badian"],
    body: `Star anise is the fruit of *Illicium verum*, an evergreen tree native to southern China and northern Vietnam. The fruit is a rust-brown star of usually eight boat-shaped segments, each holding a single glossy seed, and is picked before it ripens and dried.

## Character

Its flavour comes chiefly from anethole, the same compound that gives anise seed and fennel their sweet liquorice character, but star anise is stronger, warmer and slightly more bitter. Both the husk and the seed carry flavour, the husk more.

## Using it

Star anise is the dominant spice of Chinese red-braising, in which pork belly, beef or chicken is simmered slowly in soy sauce, Shaoxing wine, sugar and spices, and of the master stocks of Cantonese cooking, reused from one braise to the next. It is the leading flavour in five-spice powder, and with cinnamon, cloves and charred ginger and onion seasons the broth of Vietnamese pho. In Western cooking it is used with poached fruit, especially pears and quinces, in syrups and mulled wine, and with pork, duck and beef. One or two stars season a dish for four; more becomes medicinal. Whole stars are removed before serving.

## Caution

Japanese star anise, *Illicium anisatum*, a related tree, has similar-looking fruit that is toxic and has caused poisonings when mixed with or sold as Chinese star anise, including in herbal teas. Star anise bought from food suppliers for cooking is safe; it is not gathered from garden plants or bought from uncertain sources.

## Keeping

Whole star anise keeps its aroma for a year or more. Ground star anise fades more quickly and is best ground as needed.`,
    sources: [MCGEE_SPICES, { work: "young" }, { work: "thesaurus" }],
    substitutes: [{ slug: "fennel-seed", name: "Fennel seed", note: "Milder and sweeter; use more" }],
    related: ["spices", "five-spice", "braising"],
  },
  {
    slug: "fennel-seed",
    kind: "ingredient",
    parent: "spices",
    name: "Fennel seed",
    summary: "The dried fruit of the fennel plant, sweet and anise-flavoured, used with pork and fish and in Indian, Italian and Chinese cooking.",
    aka: ["fennel seeds", "ground fennel", "saunf", "sweet fennel seed"],
    body: `Fennel seed is the dried fruit of *Foeniculum vulgare*, the plant whose swollen leaf bases are eaten as the vegetable bulb fennel, though the seed is usually taken from varieties grown for the purpose. The seeds are oval, ridged and pale greenish-brown, and larger than those of cumin, which they resemble.

## Character

Fennel's flavour comes chiefly from anethole, the sweet liquorice compound of anise and star anise, but it is milder, sweeter and fresher than either, with a slight bitterness and warmth. Indian *Lucknow* fennel is smaller, greener and sweeter.

## Using it

In Italy fennel seed is the characteristic seasoning of pork: of the fresh sausages of the south, of *finocchiona*, the Tuscan salami, and of *porchetta*, the roast pork of central Italy. It goes with fish, in the stocks and soups of Provence, and with tomatoes, oranges and olives. In India the seeds, *saunf*, are used whole in pickles and in the Bengali five-spice *panch phoron*, toasted and ground in Kashmiri meat dishes, and candied or roasted as *mukhwas*, the digestive chewed after a meal. Fennel is one of the components of Chinese five-spice. Seeds are toasted briefly or fried in oil to bring out their sweetness, and are crushed coarsely for crusts and rubs.

## Keeping

Whole seeds keep for a year or more and grind easily; ground fennel loses its aroma within months.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "hazan" }],
    substitutes: [{ slug: "star-anise", name: "Star anise", note: "Stronger; a little goes a long way" }],
    related: ["spices", "pork", "five-spice", "toasting-and-blooming-spices"],
  },
  {
    slug: "chilli-flakes",
    kind: "ingredient",
    parent: "spices",
    name: "Chilli flakes",
    summary: "Dried red chillies crushed with their seeds into coarse flakes, which vary in heat and flavour with the chilli used.",
    aka: [
      "dried chilli flakes",
      "red pepper flakes",
      "crushed red pepper",
      "crushed chilli",
      "chili flakes",
      "chilli flake",
      "aleppo pepper",
      "pul biber",
      "urfa biber",
      "gochugaru",
      "peperoncino",
    ],
    body: `Chilli flakes are dried red chillies, *Capsicum* species, crushed into coarse pieces, usually with their seeds and the pale inner membranes. The supermarket product, sold in Australia as chilli flakes and in North America as red pepper flakes, is made from a variety of moderately hot chillies and is fairly uniform; the flakes of particular regions differ markedly.

## Kinds

Italian *peperoncino* is fiery and simple. Turkish *pul biber*, sold in the West as Aleppo pepper after the Syrian city whose chillies it resembles, is a semi-dried, oily, deep red flake, moderately hot, fruity and slightly salty. *Urfa biber*, from south-eastern Turkey, is dried in a way that makes it dark purple-black, with smoky, raisin-like flavours. Korean *gochugaru* is a flake or coarse powder of sun-dried chillies, bright red, fruity and of moderate heat, the chilli of kimchi and of gochujang. Sichuan chilli flakes, often toasted, are the base of the chilli oil of western China.

## Character and cooking

The heat of chillies comes from capsaicin, which is concentrated in the pale membranes around the seeds and dissolves in fat and alcohol but hardly in water. Chilli flakes cooked gently in oil, as at the start of a pasta sauce of garlic, oil and chilli, release their colour and heat into the oil, which carries it through the dish. Hot oil poured over flakes and other aromatics in a heatproof bowl makes chilli oil, the flakes sizzling briefly and colouring the oil. Flakes scorched at too high a heat turn black and bitter. Sprinkled raw over pizza, pasta, eggs or noodles, they add spots of heat.

## Keeping

Chilli flakes lose their colour and aroma over months, browning and tasting dusty, though the heat persists. They are kept closed, away from light. The essay on chillies and their heat describes capsaicin and how heat is measured.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }],
    substitutes: [{ slug: "paprika", name: "Hot paprika", note: "Finer and milder" }],
    related: ["spices", "chillies-and-their-heat", "toasting-and-blooming-spices", "gochujang"],
  },
  {
    slug: "saffron",
    kind: "ingredient",
    parent: "spices",
    name: "Saffron",
    summary: "The dried stigmas of a crocus, the most expensive of spices, which colours food golden and gives it a honeyed, hay-like aroma.",
    aka: ["saffron threads", "saffron strands", "ground saffron", "saffron powder"],
    body: `Saffron is the stigma of *Crocus sativus*, an autumn-flowering crocus. Each flower has three red stigmas, the threads of the spice, which are picked by hand on the morning the flower opens and dried, losing about four-fifths of their weight. Something of the order of 150 flowers are needed for a gram of dried saffron, and the labour of picking them makes it the most expensive spice by weight. Iran grows most of the world's crop; Spain, Kashmir, Greece and Morocco grow smaller amounts, and it is grown commercially on a small scale in Tasmania and elsewhere in Australia.

## Character

Saffron's colour comes from crocin, an unusual carotenoid that dissolves in water rather than fat, so that a few threads stain a pot of rice or broth a vivid golden yellow. Its bitter taste comes from picrocrocin, which breaks down in drying to safranal, the main source of its aroma: honeyed, floral, hay-like and slightly metallic. Too much tastes medicinal and bitter.

## Using it

Saffron is used in tiny quantities, a pinch of threads, perhaps 0.1 to 0.2 grams, flavouring a paella or risotto for four to six. Its flavour and colour are extracted by steeping the threads in a few tablespoons of warm water, stock or milk for fifteen minutes or more before adding them, with the liquid, to the dish; some cooks first toast the threads lightly and crush them. It is essential to Spanish paella, Milanese risotto, Provençal bouillabaisse, Persian rice and stews, Indian biryanis and sweets, Moroccan tagines, and the saffron buns and cakes of Cornwall and Sweden. It pairs well with seafood, rice, chicken, cardamom, rose and almond.

## Buying and storing

Saffron has been adulterated for as long as it has been sold, with safflower petals, marigold, dyed fibres and the yellow styles of the flower itself. Ground saffron is the easiest to adulterate and the hardest to check, and threads from a reputable supplier are the safer choice. Good threads are uniformly deep red, with perhaps a little orange at the narrow end, and smell strongly. Kept airtight and dark, they hold their quality for a year or two.`,
    sources: [MCGEE_SPICES, { work: "thesaurus" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "turmeric", name: "Turmeric", note: "Colour only; a very different, earthier flavour" }],
    related: ["spices", "risotto", "rice", "pairing-flavours"],
  },
  {
    slug: "sumac",
    kind: "ingredient",
    parent: "spices",
    name: "Sumac",
    summary: "The dried and ground berries of a Mediterranean shrub, deep red and pleasantly sour, used in Middle Eastern cooking in place of lemon.",
    aka: ["sumach", "ground sumac", "sumac powder"],
    body: `Sumac is the dried fruit of *Rhus coriaria*, a shrub native to the eastern Mediterranean, Turkey and Iran. The small berries grow in dense clusters and ripen to a deep red, and are dried and coarsely ground to a moist, purple-red powder, often with a little salt added.

## Character

Its taste is fruity, tart and astringent, from malic acid and other organic acids and from tannins, rather like lemon without its sharpness or its aroma. Before lemons reached the Mediterranean, sumac was one of the main sources of sourness in cooking there, and it remains so in parts of the Middle East.

## Using it

Sumac is sprinkled over food rather than cooked for long. It dresses the fattoush salad of Lebanon and Syria; it is rubbed with salt into thinly sliced onions served with kebabs and grilled meats in Turkey and Iran; it seasons the Persian rice dish chelow kabab at the table; it is a principal component, with thyme and sesame seeds, of *za'atar*; and it is the flavour of *musakhan*, the Palestinian dish of chicken roasted with onions and sumac on flatbread. It goes well with lamb, chicken, fish, eggs, yoghurt, tomatoes, cucumbers and roasted vegetables, and its colour brightens hummus and labneh.

## Buying and storing

Sumac is sold in Middle Eastern grocers and supermarkets. It should be deep red and taste clearly sour; a brownish colour indicates age. Some brands contain salt, which the cook allows for. It keeps for some months in a closed jar. The culinary sumac is a different plant from the ornamental and wild sumacs, some of which, such as the rhus tree grown as an ornamental in Australia, cause severe skin reactions and are not food.`,
    sources: [{ work: "thesaurus" }, MCGEE_SPICES],
    substitutes: [{ name: "Lemon zest with a little salt", note: "Brighter and more aromatic; no colour" }],
    related: ["spices", "acid", "pairing-flavours", "zest"],
  },
  {
    slug: "garam-masala",
    kind: "ingredient",
    parent: "spices",
    name: "Garam masala",
    summary: "A North Indian blend of warm, aromatic spices, usually added near the end of cooking to finish a dish.",
    aka: ["garam masala powder"],
    body: `Garam masala is a spice blend of northern India and Pakistan; the name means roughly warm, or heating, spice mixture, referring to the warming effect attributed to its spices in traditional medicine rather than to chilli heat. There is no fixed recipe. Families, regions and manufacturers each have their own, and the blend varies from the delicate, fragrant mixtures of Mughal cooking to robust Punjabi versions.

## What it contains

Most versions are built on green cardamom, cinnamon or cassia, cloves and black pepper, and many add cumin and coriander seed, black cardamom, bay leaves, nutmeg and mace, and sometimes fennel or star anise. Garam masala differs from the curry powders of British invention in usually containing no turmeric or chilli, and from the spice mixtures that begin a curry in being, for the most part, a finishing seasoning.

## Using it

Because its aromas are volatile, garam masala is usually added towards the end of cooking, stirred into a curry, dal or braise in the last few minutes, or sprinkled over the finished dish, so that its fragrance is fresh when the food is served. Some recipes also use it earlier, with the other ground spices, for a deeper, more cooked flavour. It seasons meat curries, chicken dishes such as butter chicken, kebabs and koftas, and rice and lentil dishes. A teaspoon or two is usual for a dish for four.

## Making it

Garam masala made at home from whole spices, toasted lightly in a dry pan, cooled and ground finely, is much more aromatic than most commercial blends and can be balanced to taste. It is made in small quantities and kept airtight, and loses its brightness within a few months; bought blends are best used within a few months of opening.`,
    sources: [MCGEE_SPICES, { work: "larousse" }, { work: "thesaurus" }],
    related: ["spices", "toasting-and-blooming-spices", "cardamom", "cumin", "cinnamon"],
  },
  {
    slug: "five-spice",
    kind: "ingredient",
    parent: "spices",
    name: "Five-spice",
    summary: "A Chinese blend dominated by star anise and cassia, warm, sweet and aromatic, used with roast and braised meats.",
    aka: ["five spice", "five-spice powder", "five spice powder", "chinese five spice", "chinese five-spice"],
    body: `Five-spice powder is the best-known spice blend of Chinese cooking, especially of the south. The usual five are star anise, cloves, cassia, Sichuan pepper and fennel seed, though there is no fixed formula, and some blends replace one with ginger, liquorice root, cardamom or dried orange peel, or contain more than five.

## Character

The blend is dominated by the liquorice warmth of star anise and the sweetness of cassia, with the pungency of cloves, the citrus tingle of Sichuan pepper and the sweetness of fennel beneath. It is strong, and is used sparingly; half a teaspoon to a teaspoon seasons a dish for four.

## Using it

Five-spice is used chiefly with fatty meats and poultry. It seasons the marinades for Cantonese roast duck, crisp-skinned roast pork belly and *char siu*, the red roast pork, and the dry rub for salt and pepper squid, prawns and tofu. It goes into red-braised dishes, into the coating of fried chicken in Taiwanese and Vietnamese cooking, and into marinades for grilled meat throughout Southeast Asia. Mixed with salt, it makes a dipping seasoning for fried food. It pairs well with pork, duck, beef, chicken, soy sauce, honey and orange, and in modern Western cooking with plums, pears and chocolate.

## Making and keeping

A blend made by toasting the whole spices lightly and grinding them finely is more aromatic than most bought powders. Five-spice loses its fragrance over a few months and is best bought in small jars.`,
    sources: [{ work: "young" }, MCGEE_SPICES, { work: "thesaurus" }],
    related: ["spices", "star-anise", "cinnamon", "duck", "pork"],
  },
  {
    slug: "toasting-and-blooming-spices",
    kind: "technique",
    name: "Toasting and blooming spices",
    summary: "Heating spices dry in a pan, or briefly in hot fat, to develop their aroma and carry it into a dish.",
    body: `Raw spices, stirred straight into a liquid, often taste flat, dusty or harsh. Two related techniques make them taste fuller. *Toasting* heats whole spices in a dry pan before they are ground or used. *Blooming*, or tempering, fries whole or ground spices briefly in hot fat, which is then used to begin a dish or poured over it to finish. The tempering of Indian cooking, called *tadka*, *tarka*, *chhaunk* or *baghar* in different regions, is the most developed form of the second.

## Why it works

Heat changes spices in three ways. It drives volatile aromatic compounds out of the oil cells, so that a toasted spice smells much stronger than a raw one. It dries the spice, which makes seeds brittle and easy to grind finely. And at the surface of a seed heated well above the boiling point of water, browning reactions produce new roasted, nutty flavours that the raw spice did not have, so that toasted cumin or coriander tastes not only stronger but different.

Fat adds a further effect. Most of the aromatic compounds of spices dissolve much more readily in fat than in water, as do the colouring pigments of paprika, turmeric and chilli and the heat of capsaicin. When spices are fried in oil or ghee, these compounds pass into the fat, which then coats the other ingredients and carries the flavour evenly through the dish and across the palate. Fat also holds aromas that would otherwise evaporate, and releases them slowly as the food is eaten. A spice simmered only in water leaves much of its flavour locked in the solid particles, and so many cuisines begin by frying their aromatics and spices in fat: the onions and cumin of an Indian curry, the doubanjiang of a Sichuan braise fried until the oil turns red, the paprika stirred into the lard of a goulash.

## The gear

A small, heavy frying pan of cast iron, carbon steel or thick stainless steel, about 16 to 20 cm across, toasts spices evenly, since its mass keeps the heat steady and a thin pan has hot spots that scorch some seeds before others colour. Indian kitchens use a small, deep tempering pan with a long handle, sold in Indian grocers as a *tadka* pan, which holds a few spoonfuls of ghee at a depth in which the spices fry evenly and can be poured cleanly over a dish; a small saucepan does the same. Toasted spices are ground in a mortar or a blade grinder. Non-stick pans are best avoided for dry-toasting, since the coating is not intended to be heated empty.

## Dry-toasting whole spices

1. Heat a heavy, dry frying pan over medium heat for a minute or two. Use no oil.
2. Add the whole spices in a single layer. Toast spices that take different times separately, or add the larger and harder ones first.
3. Stir or shake the pan constantly, so that the seeds colour evenly.
4. Take the pan off the heat as soon as the spices are fragrant and a shade darker, usually after one to three minutes; mustard seeds will begin to pop, and coriander and cumin to crackle faintly.
5. Tip the spices at once onto a cold plate, since the hot pan will continue to cook them, and let them cool.
6. Grind them in a mortar or a spice grinder, and use them soon.

## Tempering in fat

1. Heat ghee or oil in a small pan or at the start of the dish over medium to medium-high heat, until it shimmers. A few seeds dropped in should sizzle immediately.
2. Add the spices in order of how long each needs, the hardest first: mustard seeds until they pop, then cumin until it darkens a shade, then dried chillies and curry leaves, which crackle and darken in seconds. Asafoetida, if used, goes in last and for only a few seconds.
3. Keep the pan moving, and watch and smell continuously; the whole process takes well under a minute.
4. When the spices are fragrant and lightly coloured, pour the fat and spices over the finished dish, as over dal, raita or a soup, or add the next ingredients, usually onions or a liquid, to stop the cooking.

Ground spices are bloomed in the same way but at a gentler heat, since they burn far faster than whole ones. They are usually added to the pan after onions and aromatics have softened, when the moisture of the onions moderates the temperature, and are stirred in the fat for thirty seconds to a minute until fragrant and slightly darker, before tomatoes, stock or other liquid is added.

## Judging when they are ready

The cook judges by smell, colour and sound together. The aroma rises suddenly and strongly; the spices darken by a shade, but should not turn black; seeds crackle and pop. The interval between toasted and burnt can be a few seconds for small seeds and ground spices, and a cook tempers with every ingredient ready to hand.

## Faults and their causes

Spices that taste acrid, bitter or burnt have been toasted too hot or too long; they cannot be rescued, and are thrown out and the process started again, since their bitterness will run through the whole dish. Ground spices dry-toasted in a pan burn very easily, and are better bloomed in fat or toasted only over low heat. Spices that taste raw and dusty have not been heated enough, or have been added to cool fat. Spices that spit violently have gone into fat that is too hot or are damp. Paprika and chilli powder scorch, turn brown and become bitter in fat that is merely hot rather than very hot, and are best added off the heat or just before liquid. Spices that have toasted unevenly were crowded in the pan or not stirred.

## Variations

The South Indian tempering adds split urad dal and chana dal, which fry to a golden crunch, with mustard seeds and curry leaves. Bengali *panch phoron*, an equal mixture of cumin, fennel, fenugreek, nigella and mustard seed, is tempered whole. Sichuan chilli oil is made by pouring oil heated with whole spices over a bowl of chilli flakes, so that they sizzle and colour it. Mexican cooks toast whole dried chillies on a dry *comal* until they blister and smell roasted, then soak and blend them. Middle Eastern cooks warm Aleppo pepper or paprika in butter to pour over yoghurt dishes and soups. Garam masala and other finishing blends are generally not toasted again, since they are already ground and are added for their fresh aroma at the end.`,
    sources: [MCGEE_SPICES, { work: "sfah", where: "Fat" }, { work: "young" }, { work: "food-lab" }],
    suits: ["cumin", "coriander-seed", "fennel-seed", "black-pepper", "cardamom", "chilli-flakes", "paprika", "legumes"],
    related: ["spices", "fat", "ghee", "doubanjiang", "garam-masala"],
    practice: [
      {
        name: "Red lentil dal with a cumin tadka",
        serves: 4,
        shows:
          "Blooming in fat as a finish. The lentils are simmered with ground turmeric only, and the whole of their aroma comes from the spices fried in ghee for well under a minute and poured over at the end.",
        ingredients: [
          "250 g red lentils, rinsed",
          "1 l water",
          "0.5 tsp ground turmeric",
          "1 tsp salt",
          "2 tbsp ghee",
          "1 tsp cumin seeds",
          "0.5 tsp brown mustard seeds",
          "2 dried red chillies",
          "1 small brown onion, finely sliced",
          "2 cloves garlic, finely sliced",
          "1 tbsp lemon juice",
          "2 tbsp coriander, chopped",
        ],
        steps: [
          "Put the lentils, water and turmeric in a saucepan, bring to the boil and skim off the foam. Simmer, partly covered and stirring now and then, for 20 to 25 minutes, until the lentils have collapsed into a thick purée. Stir in the salt and keep the dal warm; add a little hot water if it has thickened beyond a pouring consistency.",
          "For the tadka, heat the ghee in a small pan over a medium-high heat until a cumin seed dropped in sizzles at once. Add the mustard seeds and, as soon as they begin to pop, the cumin and the chillies. Stir for 10 to 15 seconds, until the cumin darkens a shade and the chillies puff.",
          "Add the onion and cook, stirring, for 3 to 4 minutes, until golden at the edges, then the garlic for 30 seconds, until pale gold.",
          "Pour the hot ghee and spices over the dal, which will sizzle. Stir in the lemon juice, taste for salt and scatter with coriander.",
        ],
      },
    ],
  },
  {
    slug: "sugars-and-sweeteners",
    kind: "family",
    name: "Sugars and sweeteners",
    summary: "The refined and unrefined sugars of cane and palm, and the syrups and honey that sweeten, brown, tenderise and preserve food.",
    aka: ["sugar", "sugars", "sweetener", "sweeteners"],
    body: `Sugars give sweetness, but in cooking they do much more. They brown when heated, alone by caramelisation and with proteins in the Maillard reaction. They hold water, keeping cakes moist and making them keep. They tenderise doughs and batters by interfering with gluten and with the setting of eggs and starch. They stabilise whipped egg whites. In high concentrations they preserve, by binding water so that microbes cannot use it. The essay on sugar describes the chemistry; this entry concerns the products a cook keeps.

## Sucrose and the other sugars

Table sugar is sucrose, a molecule made of one unit each of glucose and fructose joined together. Australian sugar is made from sugarcane grown in Queensland and northern New South Wales; much of the world's sugar is made from sugar beet, which gives a chemically identical product. Raw cane juice is boiled down and crystallised; the crystals are separated from the dark syrup that remains, the *molasses*, and further refined to white sugar. Brown sugars are white sugar with some molasses left in or added back.

Syrups and honey are made largely of glucose and fructose as separate molecules, called *invert sugar* when they come from sucrose split in two. Invert sugar is sweeter than sucrose by weight, holds water more strongly, resists crystallisation, and browns at lower temperatures. These properties explain why golden syrup and honey make chewier, moister biscuits than white sugar, and why baked goods made with honey colour so quickly.

## A short history

Sugarcane was domesticated in New Guinea and carried through South-East Asia to India, where by the middle of the first millennium AD cooks had learnt to boil its juice down and crystallise it; the English word *sugar* descends, through Arabic and Persian, from the Sanskrit *śarkarā*, gravel or grit. Arab growers spread the cane around the Mediterranean, and for medieval Europe sugar was a costly spice, kept with the pepper. It became a staple through the plantations of the Atlantic islands, Brazil and the Caribbean from the sixteenth century, worked by enslaved Africans, and by the nineteenth century the British drank it in tea and ate it in jam by the kilogram. Beet sugar arose in Prussia, where Andreas Marggraf identified sugar in beet in 1747 and his pupil Franz Achard opened the first beet sugar factory around 1801, and it grew when Napoleonic France was cut off from Caribbean cane.

The Australian industry began in Queensland in the 1860s, and for its first forty years it was built largely on the labour of some sixty thousand South Sea Islanders, many recruited by deception or force, a trade known as blackbirding; most were deported after Federation under the Pacific Island Labourers Act of 1901. The industry was then rebuilt on white labour, small farms and central mills, and it remains concentrated on the Queensland coast from Mossman to the Tweed. The Colonial Sugar Refining Company, founded in Sydney in 1855, gave Australian kitchens CSR sugar and golden syrup.

## Choosing among them

White sugar is the neutral standard, for sweetness without flavour. Brown sugars, palm sugar, molasses and the syrups add flavours of caramel, toffee and their sources. Liquid sweeteners also add water, roughly a fifth of their weight in honey and golden syrup, and replacing sugar with one in baking changes the texture as well as the taste. Molasses and the brown sugars are slightly acidic, which matters in baking because acid reacts with bicarbonate of soda; many biscuit and gingerbread recipes depend on that reaction for their rise and spread, the Anzac biscuit among them.

## Keeping

Sugars keep indefinitely if kept dry and closed; white sugar cakes in humidity, brown sugar dries and hardens, and syrups and honey are too concentrated for microbes to grow in, though honey crystallises and maple syrup, being less concentrated, can grow mould once opened.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "alexander" }],
    groups: [
      { title: "Sugars", members: ["white-sugar", "brown-sugar", "palm-sugar"] },
      { title: "Syrups and honey", members: ["honey", "golden-syrup", "maple-syrup", "molasses"] },
    ],
    related: ["sugar", "caramelisation", "baking-is-chemistry", "jam-and-pectin"],
    practice: [
      {
        name: "Anzac biscuits",
        serves: 24,
        shows:
          "What a syrup does that a crystal sugar cannot. Golden syrup, an invert sugar, keeps the biscuits chewy and browns them deeply, and its slight acidity, with the boiling water, sets the bicarbonate of soda foaming so that the biscuits spread and turn open-textured.",
        ingredients: [
          "90 g rolled oats",
          "150 g plain flour",
          "150 g brown sugar",
          "70 g desiccated coconut",
          "125 g butter",
          "2 tbsp golden syrup",
          "1 tsp bicarbonate of soda",
          "2 tbsp boiling water",
        ],
        steps: [
          "Heat the oven to 170 °C (150 °C fan) and line two baking trays with baking paper.",
          "Mix the oats, flour, sugar and coconut in a large bowl.",
          "Melt the butter and golden syrup together in a saucepan over a low heat. Dissolve the bicarbonate of soda in the boiling water and stir it into the butter; it will foam up at once.",
          "Pour the foaming mixture into the dry ingredients and stir until evenly moistened.",
          "Roll level tablespoons of the mixture into balls, set them 5 cm apart on the trays and flatten each slightly with the palm of the hand.",
          "Bake for 12 to 15 minutes, swapping the trays halfway, until deep golden. They will be soft when they come out; leave them on the trays for 5 minutes to firm, then cool on a rack. For crisper biscuits, bake 2 to 3 minutes longer.",
        ],
      },
      {
        name: "Golden syrup dumplings",
        serves: 4,
        shows:
          "Sugar as a cooking medium. The dumplings simmer in a buttery golden syrup sauce, which thickens and darkens as it reduces around them while they steam under the lid.",
        ingredients: [
          "150 g self-raising flour",
          "30 g butter, chilled and diced",
          "1 egg",
          "60 ml milk",
          "375 ml water",
          "100 g brown sugar",
          "3 tbsp golden syrup",
          "30 g butter",
          "1 tsp lemon juice",
        ],
        steps: [
          "For the sauce, put the water, sugar, golden syrup and 30 g butter in a wide saucepan with a lid, about 24 cm across, and bring to the boil, stirring until the sugar dissolves.",
          "For the dumplings, rub the chilled butter into the flour with the fingertips until it resembles breadcrumbs. Beat the egg with the milk and stir it in with a knife to make a soft, sticky dough; do not overwork it.",
          "Lower the heat so the sauce simmers. Drop in heaped tablespoons of the dough, about 12 in all, leaving room between them, as they will double in size.",
          "Cover and simmer gently for 20 minutes without lifting the lid, until the dumplings are risen and a skewer pushed into one comes out clean.",
          "Stir the lemon juice into the sauce, which should be thick and glossy, and serve the dumplings with the sauce spooned over and cream or ice cream.",
        ],
      },
    ],
  },
  {
    slug: "white-sugar",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "White sugar",
    summary: "Refined cane sugar, nearly pure sucrose, sold as granulated white sugar, finer caster sugar and powdered icing sugar.",
    aka: [
      "granulated sugar",
      "caster sugar",
      "castor sugar",
      "superfine sugar",
      "icing sugar",
      "pure icing sugar",
      "icing sugar mixture",
      "powdered sugar",
      "confectioners sugar",
      "white sugars",
    ],
    body: `White sugar is sucrose refined to more than 99 per cent purity, with all of the molasses washed and filtered away. It tastes only sweet. In Australia it is made from sugarcane and sold in three principal forms, which differ only in the size of their crystals.

## The forms

*White sugar*, called granulated sugar elsewhere, has medium crystals and is the everyday sugar for sweetening drinks, making syrups and jams, and most cooking. *Caster sugar*, known in North America as superfine sugar, has much smaller crystals that dissolve quickly. It is preferred for meringues, where undissolved sugar weeps as beads of syrup; for creaming with butter in cakes, where the many small crystals cut more air into the fat; and for sweetening cold drinks, dressings and whipped cream. White sugar can be ground briefly in a blender as a substitute.

*Icing sugar* is sugar ground to a fine powder. In Australia it is sold in two forms that are not always interchangeable. *Pure icing sugar* is sugar alone; it sets hard and is used for royal icing, fondant and decorations. *Icing sugar mixture* contains a small proportion of starch, usually tapioca or cornflour, to keep it free-flowing; it suits dusting, buttercream and glacé icing, but makes royal icing that sets less firmly. Both are sifted before use, as they form lumps.

## Using it

Beyond sweetness, white sugar holds moisture in cakes, tenderises them and helps them brown, stabilises whipped egg whites, and in jams and preserves binds water so that microbes cannot grow. Heated alone it caramelises, melting and browning from about 160 °C, as described under caramelisation. Recipes for cakes and biscuits are balanced for the sugar they specify, and reducing it markedly changes their texture as well as their sweetness.

## Keeping

White sugar keeps indefinitely in a closed container. It cakes in humid weather, and lumps are broken up or sifted. In the Australian tropics a tight lid keeps out ants.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "alexander" }],
    substitutes: [
      { slug: "brown-sugar", name: "Brown sugar", note: "Adds moisture and a caramel flavour" },
      { slug: "honey", name: "Honey", note: "Use about three-quarters the weight and reduce the liquid" },
    ],
    related: ["sugars-and-sweeteners", "sugar", "meringue", "cake-methods", "caramelisation"],
  },
  {
    slug: "brown-sugar",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Brown sugar",
    summary:
      "Sugar crystals coated with molasses, soft and moist, with a caramel and toffee flavour; raw, demerara and muscovado sugars are its less refined relations.",
    aka: [
      "brown sugars",
      "light brown sugar",
      "dark brown sugar",
      "soft brown sugar",
      "raw sugar",
      "demerara sugar",
      "demerara",
      "muscovado sugar",
      "muscovado",
    ],
    body: `Brown sugar is white sugar with molasses left in it or added back. The molasses coats the crystals in a thin film, which makes the sugar soft and moist, causes it to clump, and gives it a flavour of caramel and toffee and a slight acidity. The more molasses, the darker the sugar and the stronger its taste. Australian supermarkets sell brown sugar and dark brown sugar; the darker contains roughly twice as much molasses.

## Raw, demerara and muscovado

Several sugars are made with less refining rather than by adding molasses back. Australian *raw sugar* is a light golden sugar with large, free-flowing crystals that keep some molasses; it is used in drinks, on porridge and sprinkled over baking before it goes into the oven, where its crystals stay crunchy. *Demerara*, named for a region of Guyana, is similar, with large golden crystals. *Muscovado*, made by boiling cane juice and drying the result with little or no separation of molasses, is dark, sticky and strongly flavoured, with something of liquorice and bitterness; it is sold in light and dark forms.

## Using it

Brown sugar is chosen for flavour and for moisture. Its molasses holds water, making biscuits chewier and cakes moister than white sugar does, and its flavour suits gingerbread, sticky date pudding, fruit cakes, crumbles, glazes for ham and barbecue sauces. Its acidity reacts with bicarbonate of soda, contributing to the spread and rise of biscuits. In recipes it is measured packed firmly into the cup, unless the recipe says otherwise, since its clumps hold air. Light and dark brown sugars are interchangeable with a difference in flavour; brown sugar can replace white with some change in texture and colour.

## Keeping

Brown sugar dries and sets hard when exposed to air, as the molasses film loses moisture. It is kept in an airtight container. Hardened sugar is softened by sealing it overnight with a slice of bread or a piece of apple, or by warming it briefly in a microwave with a damp paper towel and using it at once.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "alexander" }],
    substitutes: [
      { slug: "white-sugar", name: "White sugar with molasses", note: "About one tablespoon of molasses to a cup of sugar" },
      { slug: "palm-sugar", name: "Palm sugar", note: "In Southeast Asian dishes; a different caramel note" },
    ],
    related: ["sugars-and-sweeteners", "molasses", "sugar", "leaveners"],
  },
  {
    slug: "palm-sugar",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Palm sugar",
    summary: "Sugar made by boiling down the sap of palms, sold in cakes or soft pastes, with a rich caramel and butterscotch flavour.",
    aka: ["gula melaka", "gula jawa", "coconut sugar", "jaggery", "nam tan pip", "palm sugars", "grated palm sugar"],
    body: `Palm sugar is made by tapping the flower stalks of various palms for their sweet sap, which is boiled down in open pans until thick and then poured into moulds or left as a soft paste to set. The palms used differ by country: the coconut palm, the palmyra palm and the sugar palm, *Arenga pinnata*, among them. The products are known by many local names: *nam tan pip* in Thailand, *gula melaka* in Malaysia and Singapore, *gula jawa* in Indonesia. The coconut sugar sold in health-food shops is palm sugar from the coconut palm, granulated.

## Character

Palm sugar ranges in colour from pale cream to dark brown, according to the palm, the length of boiling and the maker, and in texture from soft and fudgy to hard. Its flavour is less purely sweet than cane sugar, with notes of caramel, butterscotch and sometimes smoke, and the darker kinds are richer. Much commercial palm sugar is blended with cane sugar, which makes it harder and less distinctive; better kinds are softer and list palm sap alone.

## Using it

It is the usual sugar of Thai, Malaysian, Indonesian and Vietnamese savoury cooking, where sweetness is one of the tastes balanced in a dish: it rounds the salt of fish sauce, the sourness of lime and tamarind and the heat of chilli in dressings, curries and dipping sauces, as in a som tam or a pad thai. In desserts it is melted into syrups, as in the gula melaka syrup poured over sago pudding with coconut milk, and used in coconut custards and cakes. Hard cakes are shaved with a knife or grated before measuring; soft palm sugar is spooned.

## Jaggery

Indian *jaggery*, or *gur*, is a similar unrefined sugar made mainly from sugarcane juice, though also from palm sap. It is used in Indian sweets and in some savoury dishes, and can be used in place of palm sugar.

## Keeping

Palm sugar keeps for a year or more in a closed container, though it hardens with time.`,
    sources: [MCGEE_SUGARS, { work: "alexander" }],
    substitutes: [{ slug: "brown-sugar", name: "Dark brown sugar", note: "The usual substitute; less caramel depth" }],
    related: ["sugars-and-sweeteners", "fish-sauce", "seasoning-a-dish", "tropical-fruit"],
  },
  {
    slug: "honey",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Honey",
    summary:
      "The concentrated nectar of flowers made by honey bees, mostly fructose and glucose, whose flavour and colour vary with the flowers the bees worked.",
    aka: ["honeys", "raw honey", "creamed honey", "leatherwood honey", "manuka honey"],
    body: `Honey is made by bees from the nectar of flowers. They collect it, add enzymes that split its sucrose into glucose and fructose, and evaporate it in the hive until it is thick enough not to ferment. The result is about four-fifths sugars, mainly fructose and glucose, with most of the remainder water and small amounts of acids, minerals, proteins and aromatic compounds from the flowers. Under the Food Standards Code, honey must contain at least 60 per cent reducing sugars and no more than 21 per cent moisture; honey from Australia's native stingless bees, which is thinner, more acidic and higher in moisture, has had a standard of its own, Standard 2.8.3, since 2024.

## A short history

People took honey from wild bees long before they kept them. A rock painting in the Cuevas de la Araña near Valencia in Spain, several thousand years old, shows a figure on ropes or vines gathering honey from a nest in a cliff, and bees were kept in hives of clay and straw in ancient Egypt. Until sugar became cheap, honey was the chief sweetener of Europe and the Middle East, and it was fermented into mead. Aboriginal Australians harvested the honey of the native stingless bees, *sugarbag* in Australian English, by cutting into the hollow trees and logs where they nest, and some communities still do.

The European honey bee, *Apis mellifera*, was brought to New South Wales in 1822, and beekeeping spread with settlement. The bees found an unusually rich source in the eucalypts, whose flowering, though irregular, is heavy, and Australian beekeepers move their hives across country to follow it, which is why so many Australian honeys are named for a single eucalypt.

## Floral honeys

Because bees work particular plants in particular seasons, honey takes its colour and flavour from its source, and Australia, with its eucalypts and other native flora, produces many distinctive honeys. Leatherwood, from the rainforests of western Tasmania, is pale and strongly floral. Yellow box is light, mild and slow to crystallise. Stringybark and ironbark are darker and stronger. Jarrah, from Western Australia, is dark and caramel-flavoured. Blended supermarket honeys are milder and more uniform.

## Buying

Honey sold in Australia must declare its country of origin, and blends that include imported honey say so on the label. A single-source honey named for a tree is more distinctive and more expensive than a blend, and is best bought from a beekeeper or a market stall, where it can be tasted. *Raw* honey has been strained but not heated; most supermarket honey has been warmed and finely filtered so that it stays liquid on the shelf longer, which does little to its taste in cooking. Creamed honey is honey crystallised under control to a fine, spreadable texture. For baking and glazes, an inexpensive mild honey does well, since heat drives off much of the aroma that distinguishes the costly ones; leatherwood, yellow box and the other fine honeys are kept for the table, for drizzling on cheese, yoghurt and toast.

## Crystallisation

Most honey eventually crystallises, as glucose separates out in crystals; honeys high in glucose, such as canola and clover honeys, crystallise quickly, and those high in fructose, such as yellow box, slowly. Crystallised honey is not spoiled. It is returned to liquid by standing the jar in warm water, or deliberately crystallised fine as creamed honey.

## Cooking with honey

Honey is sweeter than sugar by weight and brings water and acid. Replacing sugar with honey in baking, cooks use somewhat less honey than sugar, reduce the other liquids, and often lower the oven a little, since fructose browns faster. Honey glazes on roast meat and vegetables colour quickly and are applied late. It dissolves easily in dressings and marinades, and its acidity balances well with soy sauce, mustard and citrus.

## Caution and keeping

Honey can contain spores of *Clostridium botulinum*, harmless to adults and older children but able to cause infant botulism, and it is not given to babies under twelve months. Honey keeps indefinitely in a closed jar at room temperature.`,
    sources: [MCGEE_SUGARS, { work: "fsanz" }, { work: "alexander" }, { work: "bakewise" }],
    substitutes: [
      { slug: "golden-syrup", name: "Golden syrup", note: "Similar texture, a caramel rather than floral flavour" },
      { slug: "maple-syrup", name: "Maple syrup", note: "Thinner and less sweet" },
    ],
    related: ["sugars-and-sweeteners", "sugar", "pairing-flavours"],
    practice: [
      {
        name: "Honey joys",
        serves: 24,
        shows:
          "How quickly honey browns. Fructose colours at a lower temperature than sucrose, so a brief bake in a cool oven is enough to set the honey and butter into a crisp, golden coating.",
        ingredients: ["90 g butter", "75 g caster sugar", "1 tbsp honey", "120 g cornflakes"],
        steps: [
          "Heat the oven to 150 °C (130 °C fan) and line two 12-hole patty pans with paper cases.",
          "Melt the butter, sugar and honey together in a large saucepan over a low heat, stirring, until the mixture is frothy and the sugar has dissolved, about 3 minutes.",
          "Take the pan off the heat, add the cornflakes and fold them through gently until evenly coated, taking care not to crush them.",
          "Spoon the mixture into the paper cases and bake for 10 minutes, until golden; watch them in the last few minutes, as the honey colours quickly.",
          "Leave them to cool in the tins, during which the coating sets crisp. Keep them in an airtight container for up to a week.",
        ],
      },
      {
        name: "Honey and lemon roast chicken thighs",
        serves: 4,
        shows:
          "A honey glaze applied late. Brushed on in the last stage of roasting, the honey colours to a deep lacquer without burning, and its sweetness is balanced by the acid of lemon and the salt of soy.",
        ingredients: [
          "8 chicken thigh cutlets, skin on",
          "1 tsp salt",
          "1 tbsp olive oil",
          "3 tbsp honey",
          "2 tbsp lemon juice",
          "1 tbsp soy sauce",
          "1 clove garlic, crushed",
          "1 tsp thyme leaves",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan). Season the chicken with the salt, rub it with the oil and arrange it skin side up in a roasting tin.",
          "Roast for 25 minutes, until the skin is golden and much of the fat has rendered.",
          "Meanwhile, warm the honey, lemon juice, soy sauce, garlic and thyme in a small saucepan, stirring, until combined.",
          "Brush half the glaze over the chicken and roast for 8 minutes. Brush with the rest and roast for 5 to 8 minutes more, until the skin is a deep glossy brown and the thickest piece reads 75 °C beside the bone.",
          "Rest for 5 minutes and spoon the juices from the tin over the chicken.",
        ],
      },
    ],
  },
  {
    slug: "golden-syrup",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Golden syrup",
    summary:
      "A thick, amber syrup of partly inverted cane sugar, with a buttery caramel flavour, essential to Anzac biscuits and British and Australian puddings.",
    aka: ["golden syrups", "light treacle"],
    body: `Golden syrup was first sold in London in the 1880s by the sugar refiner Abram Lyle, made from a by-product of refining cane sugar. It is a syrup of sucrose partly split into glucose and fructose, either by acid or by enzymes, which prevents it from crystallising. In Australia CSR's golden syrup is the familiar brand and a fixture of the pantry.

## Character

It is thick, clear and golden amber, with a mild, buttery caramel flavour quite unlike the harsh taste of molasses. About a fifth of it is water. Its invert sugar makes it sweeter than sucrose, very effective at holding moisture, and quick to brown.

## Using it

Golden syrup is an ingredient of many traditional Australian, New Zealand and British baked goods and puddings. It is essential to Anzac biscuits, where it is heated with butter and bicarbonate of soda, which froths in the hot syrup and gives the biscuits their texture; to honeycomb, or hokey pokey, in which bicarbonate is whisked into boiling syrup and sugar; to golden syrup dumplings, cooked in a syrup sauce; to treacle tart, flapjacks, ginger cakes and steamed puddings. It is poured over pancakes and porridge. Its ability to hold moisture keeps biscuits chewy and cakes moist.

It is difficult to measure: a spoon or cup oiled or warmed first lets it slide off, and weighing it directly into the mixing bowl on the scales avoids the problem.

## Substitutes and keeping

American light corn syrup is often suggested as a substitute but has almost no flavour; honey is closer in use but tastes of honey. Golden syrup keeps indefinitely at room temperature; refrigeration only makes it harder to pour.`,
    sources: [MCGEE_SUGARS, { work: "alexander" }],
    substitutes: [
      { slug: "honey", name: "Honey", note: "A floral flavour, and browns faster" },
      { slug: "maple-syrup", name: "Maple syrup", note: "Thinner; for pouring rather than baking" },
    ],
    related: ["sugars-and-sweeteners", "molasses", "leaveners", "sugar"],
  },
  {
    slug: "maple-syrup",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Maple syrup",
    summary: "The sap of the North American sugar maple boiled down to a syrup, with a distinctive woody, caramel flavour.",
    aka: ["pure maple syrup", "maple syrups", "maple"],
    body: `Maple syrup is made in north-eastern North America, Quebec above all, from the sap of the sugar maple, *Acer saccharum*. In late winter and early spring, when freezing nights alternate with thawing days, the trees are tapped and their thin, faintly sweet sap is collected and boiled down. About forty litres of sap make one litre of syrup. Heating during boiling produces the browning reactions that give maple syrup its colour and its characteristic woody, vanilla and caramel flavour.

## Grades

Syrup from early in the season is pale and delicate; as the season goes on it darkens and grows stronger. Since the 2010s Canada and the United States have used a common grading of Grade A syrup by colour and taste, from *golden, delicate taste* through *amber, rich taste* and *dark, robust taste* to *very dark, strong taste*. Darker syrups are preferred for cooking and baking, where their flavour persists; the paler ones for pouring.

## Imitations

Pancake syrup or maple-flavoured syrup, sold beside it in Australian supermarkets at a fraction of the price, is glucose or sugar syrup with flavouring and colouring, and contains little or no maple. Only syrup labelled pure maple syrup is the real product.

## Using it

Maple syrup is poured over pancakes, waffles, porridge and French toast. It sweetens and glazes roast pumpkin, carrots, sweet potato and Brussels sprouts, bacon and ham, salmon and pork. It is used in dressings, granola, ice cream and baking, though its delicate flavour is partly lost in long baking. It is less sweet than sugar and contains about a third water.

## Keeping

Unlike honey, maple syrup is not concentrated enough to keep indefinitely once opened, and mould can grow on its surface. Opened bottles are kept in the refrigerator.`,
    sources: [MCGEE_SUGARS, { work: "larousse" }],
    substitutes: [
      { slug: "honey", name: "Honey", note: "Sweeter and floral" },
      { slug: "golden-syrup", name: "Golden syrup", note: "Thicker, with a caramel flavour" },
    ],
    related: ["sugars-and-sweeteners", "sugar"],
  },
  {
    slug: "molasses",
    kind: "ingredient",
    parent: "sugars-and-sweeteners",
    name: "Molasses",
    summary: "The dark, thick syrup left after sugar has been crystallised from cane juice, bittersweet and strongly flavoured.",
    aka: ["treacle", "black treacle", "blackstrap molasses", "blackstrap", "cane molasses"],
    body: `Molasses is the syrup that remains when sugar is crystallised out of boiled cane juice. In refining, the juice is boiled and crystallised repeatedly, and each round leaves a darker, less sweet and more strongly flavoured molasses. The first, light molasses, is the sweetest; *blackstrap* molasses, from the last boiling, is very dark, thick and bitter, with the highest content of minerals, and is used more for animal feed and industry than in the kitchen.

## Treacle

In Australia and Britain the cook's product is often sold as *treacle*. Australian treacle, made by CSR, and British black treacle are blends of molasses with sugar syrup, a little milder and sweeter than straight molasses; they are used in the same way. American recipes that call for unsulphured molasses mean a mild, cooking-grade molasses, for which Australian treacle serves.

## Character

Molasses is bittersweet, with strong flavours of burnt sugar, liquorice and coffee, and a mineral, slightly acrid edge. It is markedly less sweet than sugar, and slightly acidic.

## Using it

A little molasses gives depth and colour to gingerbread and ginger cakes, dark fruit cakes and Christmas puddings, rye and other dark breads, Boston baked beans, barbecue sauces and glazes for ham and pork. Its acidity reacts with bicarbonate of soda, which many of these recipes use as their raising agent. Added to white sugar, it makes brown sugar. Too much makes a dish bitter.

Pomegranate molasses, the thick, tart syrup of reduced pomegranate juice used in Middle Eastern cooking, is a different product, named for its appearance.

## Keeping

Molasses keeps indefinitely at room temperature in a closed container, though it may thicken with age.`,
    sources: [MCGEE_SUGARS, { work: "alexander" }, { work: "bakewise" }],
    substitutes: [
      { slug: "golden-syrup", name: "Golden syrup", note: "Much milder; colour and depth are lost" },
      { slug: "brown-sugar", name: "Dark brown sugar", note: "For flavour; adjust the liquid" },
    ],
    related: ["sugars-and-sweeteners", "brown-sugar", "leaveners"],
  },
  {
    slug: "pairing-flavours",
    kind: "essay",
    name: "Pairing flavours",
    summary: "Why certain flavours combine well, by contrast, by shared aroma or by long regional habit, and how a cook uses those principles to build a dish.",
    body: `Lamb and rosemary, tomato and basil, pork and apple, strawberries and cream, chocolate and orange: some combinations of flavours are so familiar that they seem inevitable, and a cook who departs from them is aware of doing so. Others are regional, unremarkable in one cuisine and startling in another. There is no complete theory of why flavours go together, but cooks, writers and food scientists have identified several principles that account for most good pairings, and a cook who understands them can judge a new combination before tasting it.

## A short history

The earliest European cookery books paired flavours by a theory now abandoned. Medieval physicians held, after Galen, that each food had a temperament, hot or cold, moist or dry, and that a dish was wholesome when its sauce corrected its ingredient, so that cold, moist fish was served with hot, dry spices and mustard. Many pairings that survive began in that way, though the reasons given for them have gone. Later writers treated pairing as a matter of taste and habit. The term *flavour principle* comes from Elisabeth Rozin's cookbook of 1973, and the systematic study of shared aroma compounds from the food-pairing work of the early 2000s and the network analysis of recipes that followed it. Segnit's *Flavour Thesaurus*, published in 2010, gathered the practical knowledge of cooks into a reference organised by ingredient.

## Taste and flavour

The tongue detects a handful of basic tastes, sweet, sour, salty, bitter and savoury; most of what is called flavour is aroma, detected in the nose, including by air drawn up from the mouth during chewing. The essay on taste and flavour describes the distinction. A pairing works on both levels. At the level of taste, contrasting tastes balance one another. At the level of aroma, flavours combine by affinity or by contrast, and the effect is more varied and harder to predict.

## Contrast

Many classic pairings join a rich ingredient with one that cuts it. Fat is balanced by acid: pork with apple, duck with orange or cherries, oily fish with lemon or vinegar, cream sauces with a squeeze of lemon, cheese with pickles and chutney. Sweet is balanced by salt, as in prosciutto with melon, salted caramel and blue cheese with honey, and by sourness, as in sweet and sour sauces and the lime and palm sugar of Thai dressings. Bitterness is softened by sweetness and fat, as in chicory with orange or bitter leaves with a dressing of honey and walnut oil. Heat is cooled by fat, dairy and sugar, as in a curry with yoghurt or a chilli with sour cream.

Contrast extends to texture and temperature: crisp with soft, as in crackling on pork; cold with hot, as in ice cream on a warm pudding. Nosrat's book is built on the idea that a dish is balanced when its salt, fat and acid are in proportion, and that most corrections a cook makes at the end are adjustments of one against the others.

## Affinity

Other pairings join flavours that share something. Food chemists have found that many successful combinations share aromatic compounds: coriander seed and orange peel both contain linalool; basil and tomato share several green and floral compounds; cooked pork and some cheeses share savoury, sulphurous notes. In the early 2000s the chef Heston Blumenthal and the flavour scientist François Benzi popularised the idea that ingredients sharing major aroma compounds would pair well, leading to combinations such as white chocolate with caviar.

The idea has limits. A study of tens of thousands of recipes by Yong-Yeol Ahn and colleagues, published in 2011, found that Western European and North American cuisines do tend to combine ingredients that share aroma compounds, but that East Asian cuisines tend to avoid such combinations, joining ingredients with few compounds in common. Shared aroma is one route to a good pairing, not the only one, and contrast of aroma, as of taste, works as well.

## Bridges

Between two flavours that do not obviously belong together, a third may act as a bridge. Segnit's *Flavour Thesaurus* is organised around this kind of connection: she groups ninety-nine flavours into families of related character, such as the roasted, the meaty, the earthy and the marine, and describes for each its affinities with the others, so that a cook can trace a path from one ingredient through a second to a third. Lamb goes with cumin and with apricot; cumin and apricot then go together in a tagine. Many of the best compound dishes work by such chains.

## Regional families

Every cuisine has its characteristic combinations, which the food writer Elisabeth Rozin called flavour principles: soy sauce, ginger and rice wine in much Chinese cooking; fish sauce, lime, chilli and palm sugar in Thai; tomato, olive oil, garlic and basil or oregano in southern Italian; olive oil, lemon and oregano in Greek; cumin, coriander, garlic and chilli in North African; butter, cream, wine and shallots in French; chilli, lime and coriander in Mexican. These sets grew from what was grown together, what kept and what was traded, and they are reliable precisely because generations of cooks refined them. A dish is recognisably of a place largely because of them, and a cook who mixes elements of several in one dish needs a reason for each.

The old observation that what grows together goes together, that ingredients in season at the same time and place combine well, is a version of the same principle: tomatoes, basil, eggplant and capsicum in late summer; apples, pork and cabbage in autumn; lamb, mint and peas in spring. Australian cooking, built from British, Mediterranean, Asian and native traditions, has developed its own habits: lemon myrtle with fish and chicken, wattleseed with coffee and chocolate, lamb with Middle Eastern spice, and barbecued seafood with chilli, lime and herbs.

## Using the principles

A cook building a dish starts from its principal ingredient and asks what it needs. A rich ingredient needs contrast, of acid, freshness or bitterness. A mild one needs support, often from an aromatic affinity, or a seasoning that brings out its own character. The number of strong flavours is limited, usually to two or three that lead, since many competing flavours blur into none. The regional families give tested starting points. And the result is tasted, since the balance of any pairing depends on proportion: a little orange with chocolate is a classic, a great deal of it is a different dish.

## When a pairing fails

Combinations go wrong in a few recognisable ways. Two strong flavours of the same kind, such as rosemary and sage together in quantity, or two pungent spices with nothing to temper them, compete rather than combine, and the dish tastes harsh. Delicate ingredients are overwhelmed by assertive partners: a fine piece of white fish loses its character under a heavy spice crust or a strong sauce that would suit lamb. Contrast without a link can feel arbitrary, as when a sweet fruit is set against a savoury dish with nothing, such as an acid, a spice or a shared cooking method, to connect them. And a combination that works raw may fail cooked, or the reverse, since heat changes aromas: garlic and basil are sharp raw and mellow cooked, and their partners change with them. In each case the remedy is the same as the principle: reduce the number of leading flavours, give the weaker one room, and supply a bridge or a contrast where one is missing.`,
    sources: [
      { work: "thesaurus" },
      { work: "sfah" },
      { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" },
      { work: "food-lab" },
    ],
    related: ["taste-and-flavour", "seasoning-a-dish", "savoury-depth", "spices", "herbs"],
    practice: [
      {
        name: "Pork cutlets with apple and cider",
        serves: 4,
        shows:
          "Pairing by contrast. The acid of the apple and the cider cuts the fat of the pork, and the sage, which shares its resinous, savoury notes with both, ties them together.",
        ingredients: [
          "4 pork cutlets, about 2.5 cm thick",
          "1 tsp salt",
          "1 tbsp olive oil",
          "20 g butter",
          "2 Pink Lady apples, cored and each cut into 8 wedges",
          "1 French shallot, finely diced",
          "6 sage leaves",
          "250 ml dry apple cider",
          "1 tsp Dijon mustard",
          "black pepper, to taste",
        ],
        steps: [
          "Season the pork with the salt at least 30 minutes ahead and pat it dry before cooking.",
          "Heat the oil in a heavy frying pan over a medium-high heat and cook the cutlets for 4 to 5 minutes a side, until well browned and the centre reads 70 °C. Lift them onto a warm plate to rest.",
          "Lower the heat to medium, add the butter and the apple wedges and cook for 3 to 4 minutes, turning once, until golden and just tender. Add the shallot and sage for the last minute.",
          "Pour in the cider and scrape up the browned residue. Boil for 4 to 5 minutes, until reduced by about two-thirds and syrupy, then stir in the mustard and any juices from the rested pork.",
          "Taste for salt, season with pepper and spoon the apples and sauce over the pork.",
        ],
      },
      {
        name: "Strawberries with balsamic and black pepper",
        serves: 4,
        shows:
          "Pairing by affinity and by a bridge. Aged balsamic shares the fruity, caramel notes of ripe strawberries, and black pepper, unexpected with fruit, adds a warmth that makes the sweetness seem fuller.",
        ingredients: [
          "500 g strawberries, hulled and halved",
          "1 tbsp caster sugar",
          "1 tbsp balsamic vinegar",
          "0.25 tsp freshly ground black pepper",
          "4 leaves basil, torn",
        ],
        steps: [
          "Toss the strawberries with the sugar and vinegar in a bowl and leave them at room temperature for 20 to 30 minutes, until they have released a little syrup.",
          "Grind the pepper over them, scatter with the basil and toss once more.",
          "Taste and add a few drops more vinegar if the strawberries were very sweet. Serve with thick cream or vanilla ice cream.",
        ],
      },
    ],
  },
  {
    slug: "stocking-a-pantry",
    kind: "essay",
    name: "Stocking a pantry",
    summary: "What a sensible Australian household pantry holds, how long its contents keep and how to store and rotate them so that little is wasted.",
    body: `A well-stocked pantry makes it possible to cook a reasonable meal without a trip to the shop, to follow most recipes with only the fresh ingredients bought for them, and to make use of what is in the refrigerator before it spoils. It is not a large collection. The aim is a set of staples, chosen for the way a household actually cooks, that keep well and are replaced before they run out.

## A short history

The words record what was stored. *Pantry* comes through French from the Latin *panis*, bread, and was once the room where bread was kept, and *larder* was the store for lard and salted meat. Before refrigeration a household's keeping depended on salt, sugar, vinegar, smoke, drying and a cool room, and the larder of a large house faced away from the sun. In colonial and rural Australia, where summer heat made this hard, the Coolgardie safe, a wooden or metal frame hung with wet hessian that cooled its contents by evaporation, was devised on the Western Australian goldfields in the 1890s and was common in houses into the middle of the twentieth century, giving way to the ice chest and then the electric refrigerator. The modern pantry of tinned, dried and bottled goods, kept on shelves at room temperature, depends on industrial canning and packaging and is largely a twentieth-century arrangement.

## What a pantry holds

The foundation is dry goods: flour, usually plain and self-raising, with bread flour for a household that bakes bread; rice, usually a long-grain white such as jasmine or basmati, with arborio or another risotto rice and a medium-grain for sushi or puddings where they are cooked; dried pasta in a long and a short shape; rolled oats; dried legumes, red lentils especially, which cook quickly without soaking; cornflour; and breadcrumbs or panko. Many households keep a few noodles, rice or egg, and couscous, which is ready in minutes.

Tins and jars come next: whole or crushed tomatoes and tomato paste, which between them underlie a great many sauces, soups and braises; chickpeas, cannellini or other beans and lentils for when there is no time to cook dried ones; coconut milk; tuna, salmon or sardines; and stock, though a cook who makes stock and freezes it needs little. A jar of anchovies, capers and olives keeps for months once opened if refrigerated.

The flavourings are the subjects of this chapter. A neutral oil and an olive oil, with butter in the refrigerator; cooking salt and flakes; black peppercorns; two or three vinegars; soy sauce and fish sauce; a small collection of spices chosen for the cuisines the household cooks, bought whole where possible; white, brown and caster sugar, honey and golden syrup; baking powder and bicarbonate of soda; and mustard, Worcestershire sauce and stock concentrate or Vegemite. Brown onions, garlic and potatoes, which keep for weeks in a cool, dark, airy place, are the fresh staples that bridge pantry and refrigerator.

The freezer extends the pantry: frozen peas, broad beans, corn and spinach, stock, breadcrumbs, bread, butter, nuts, puff pastry and portions of cooked sauces and braises all keep for months. A list of what is in it, kept on the door, prevents both waste and duplication.

## How long things keep

Under the Food Standards Code, packaged foods carry either a *use-by* date, after which they may be unsafe and should not be eaten, or a *best-before* date, after which they remain safe but may have lost some quality. Pantry staples nearly all carry best-before dates, and most are perfectly usable for some time after, though flavour fades and fats grow rancid. The date is for unopened food stored as the label directs; once opened, many foods keep for much less time.

Some foods keep almost indefinitely: salt, sugar, white rice, honey, vinegar, golden syrup, dried pasta and spirits. Others keep for a year or two: tinned foods, dried legumes, whole spices, soy and fish sauce. Dried legumes do not spoil, but beans several years old may never soften however long they are cooked. Plain white flour keeps for many months in a cool, dry place. Foods that contain fats or oils keep for less: wholemeal flour, wheatgerm, oats, nuts, seeds and their flours turn rancid within months at room temperature, faster in warm weather, and are better kept in the refrigerator or freezer. Ground spices lose most of their aroma within six months to a year. Oils keep for some months once opened, the more unsaturated for less. Baking powder and bicarbonate of soda lose their strength over a year or so, and a spoonful dropped into hot water, or vinegar for bicarbonate, should fizz vigorously.

Tinned food keeps for years, but FSANZ advises against using tins that are badly dented, especially along the seams, bulging or leaking, rusted or that spurt when opened. Food left over from an opened tin is moved to a clean, covered container in the refrigerator rather than left in the tin.

## Storage

The enemies of pantry food are heat, light, moisture, air and pests. A pantry is best on a cool internal wall, away from the oven, the refrigerator's exhaust and direct sun. Most of Australia is warm enough in summer for kitchen temperatures to exceed 25 °C, which shortens the life of flours, nuts, oils and spices considerably, and in the humid north, flour, rice and spices are often kept in the refrigerator for part of the year.

Dry goods are moved from their paper and thin plastic packets into containers with tight-fitting lids, glass or rigid plastic, which keep out moisture, weevils and pantry moths. Pantry moths and weevils commonly arrive in flour, rice, grains, nuts and dried fruit from the shop; once established they spread from packet to packet. Many cooks freeze new flour and grains for two or three days to kill any eggs before storing them. An infestation is dealt with by discarding affected food, cleaning the shelves and containers thoroughly, and checking new purchases.

Labelling containers with their contents and the date of purchase or opening, and keeping the original packet's cooking instructions, saves guesswork.

## Rotation and restocking

Rotation is the shop's rule of first in, first out, applied at home: new packets go behind old ones, and the old are used first. A pantry that is reviewed every month or two, with older items brought forward and used in the following week's meals, wastes very little. A running list on the refrigerator, to which anything is added when it runs low rather than when it runs out, keeps staples in stock without overbuying.

Buying in bulk saves money only on what will be used before it deteriorates: rice, sugar, tinned tomatoes and pasta, yes; ground spices, nuts and wholemeal flour, rarely. A household that cooks mainly Italian food needs a different set of spices and sauces from one that cooks mainly Indian or Chinese, and the pantry is best built gradually from the recipes the household actually makes, each new ingredient bought for a particular dish and kept if it is used again.`,
    sources: [{ work: "fsanz" }, { work: "alexander" }, MCGEE_SPICES],
    related: ["tins-and-jars", "baking-pantry", "spices", "why-food-spoils", "freezing", "cooling-and-storing-leftovers"],
    practice: [
      {
        name: "Spaghetti with garlic, chilli and anchovies",
        serves: 4,
        shows:
          "A meal made entirely from the pantry. Dried pasta, olive oil, garlic, a few anchovies and chilli flakes, bound with the starchy cooking water, give a complete dish with nothing bought for the day.",
        ingredients: [
          "400 g spaghetti",
          "80 ml extra virgin olive oil",
          "4 cloves garlic, thinly sliced",
          "6 anchovy fillets",
          "0.5 tsp chilli flakes",
          "40 g dried breadcrumbs",
          "2 tbsp flat-leaf parsley, chopped",
          "salt, to taste",
        ],
        steps: [
          "Bring a large pan of water to the boil and salt it at about 10 g a litre. Cook the spaghetti, stirring in the first two minutes, until a minute short of al dente.",
          "Meanwhile, toast the breadcrumbs in 1 tablespoon of the oil in a large frying pan over a medium heat, stirring, for 3 to 4 minutes until golden. Tip them out and wipe the pan.",
          "Warm the remaining oil in the pan over a medium-low heat with the garlic, anchovies and chilli flakes. Cook gently, pressing the anchovies with a spoon, for 3 to 4 minutes, until they have melted into the oil and the garlic is pale gold.",
          "Scoop out a cup of the pasta water, then drain the spaghetti and add it to the pan with about 80 ml of the water. Toss over a medium heat for 1 to 2 minutes, adding more water if needed, until the oil and water have come together into a light sauce that coats the strands.",
          "Toss through the parsley, taste for salt and serve scattered with the breadcrumbs.",
        ],
      },
      {
        name: "Chickpea, tomato and spinach soup",
        serves: 4,
        shows:
          "Tinned and frozen staples working together. Tinned chickpeas and tomatoes, frozen spinach and a few spices from the cupboard make a substantial soup in half an hour, and blending part of the chickpeas thickens it without cream or flour.",
        ingredients: [
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "3 cloves garlic, crushed",
          "1 tsp ground cumin",
          "1 tsp sweet paprika",
          "400 g tinned crushed tomatoes",
          "800 g tinned chickpeas, drained and rinsed",
          "1 l chicken stock",
          "250 g frozen chopped spinach",
          "1 tbsp lemon juice",
          "salt, to taste",
        ],
        steps: [
          "Heat the oil in a large saucepan over a medium heat and cook the onion for 8 minutes, until soft and lightly golden. Add the garlic, cumin and paprika and stir for a minute, until fragrant.",
          "Add the tomatoes, chickpeas and stock, bring to the boil and simmer for 15 minutes.",
          "Ladle about a third of the soup into a jug and blend it until smooth with a stick blender, then return it to the pan.",
          "Add the spinach and simmer for 5 minutes, until it has thawed and the soup is hot through. Stir in the lemon juice and taste for salt before serving.",
        ],
      },
    ],
  },
];
