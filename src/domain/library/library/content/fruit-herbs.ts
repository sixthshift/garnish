import type { Entry } from "../entry";

const MCGEE_PLANTS = { work: "mcgee", where: "Chapter 5, Edible Plants: An Introduction to Fruits and Vegetables, Herbs and Spices" } as const;
const MCGEE_VEG = { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" } as const;
const MCGEE_FRUIT = { work: "mcgee", where: "Chapter 7, A Survey of Common Fruits" } as const;
const MCGEE_HERBS = { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" } as const;

export const fruitHerbs: readonly Entry[] = [
  {
    slug: "squash",
    kind: "family",
    parent: "produce",
    name: "Squash",
    summary: "The fruits of the gourd family eaten as vegetables, from the hard-skinned pumpkins of autumn to the zucchini and cucumbers of summer.",
    aka: ["squashes", "gourds"],
    body: `The squashes belong to the Cucurbitaceae, the gourd family, a group of climbing and trailing plants native to the warmer parts of the Americas, Africa and Asia. Pumpkins, zucchini and the other true squashes are species of *Cucurbita*, domesticated in the Americas some thousands of years before European contact; the cucumber, *Cucumis sativus*, comes from the foothills of the Himalaya, and the melons are its close relatives. All are botanically fruits, each a large berry with a firm rind, and all are eaten in the kitchen as vegetables.

## Eaten young and eaten mature

Cooks divide the family by the age at which it is picked. **Summer squash**, among them zucchini, scallopini (the small, scalloped pattypan) and the cucumber, are harvested a week or so after the flower is pollinated, while the skin is thin and edible, the seeds are soft and the flesh is pale, watery and mild. They keep for days rather than weeks and are at their best in the warm months.

**Winter squash**, which in Australia are simply called pumpkins, are left on the vine until the fruit is fully mature, the rind has hardened and the seeds are ripe. By then the flesh has filled with starch, much of which converts to sugar in the weeks after harvest, and it has taken on the orange colour of its carotenoid pigments. A sound pumpkin with its stalk intact will keep for months in a cool, airy place, and it is this keeping quality that gives the name "winter squash" to a crop harvested in autumn.

## Structure and cooking

A young squash is about 95 per cent water held in large, thin-walled cells, with little to give it body. It softens within minutes of heating and collapses to a watery mush if cooked long, so it is cooked briefly at high heat (grilled, sautéed or roasted in a hot oven) or salted beforehand to draw out some of its water. Cucumbers are almost always eaten raw, or lightly pickled.

Mature pumpkin flesh is denser, drier and starchy. It behaves in cooking much as a root vegetable does: it roasts to a caramelised surface, steams or boils to a purée, and thickens a soup or a curry as its starch gelatinises. The drier varieties are the better for roasting and for scones and gnocchi, the moister for soups.

## Flowers and seeds

The flowers of zucchini and pumpkin are edible. The male flowers, borne on a thin stalk, are picked for stuffing and frying; the female flower sits at the end of the young fruit and is sold attached to it as a baby zucchini with its flower. Pumpkin seeds, roasted, are eaten as a snack, and the hulled green seeds of certain varieties are sold as pepitas.

## Choosing among them

For roasting, pumpkin of a dense, dry variety such as Jap or Queensland Blue gives the best browning; butternut is the most convenient to peel and the most even in texture. For quick summer dishes, small zucchini are firmer and less seedy than large ones. A cucumber's role is crispness and coolness, and its variety matters chiefly for the thickness of its skin and the size of its seeds.`,
    groups: [
      { title: "Mature, with hard rinds", members: ["pumpkin"] },
      { title: "Picked young, with tender skins", members: ["zucchini", "cucumber"] },
    ],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "larousse" }],
    related: ["pumpkin", "zucchini", "cucumber", "roasting-vegetables", "osmosis", "soups"],
  },
  {
    slug: "pumpkin",
    kind: "ingredient",
    parent: "squash",
    name: "Pumpkin",
    summary: "The mature, hard-skinned squash, with dense orange flesh that roasts, mashes and thickens soups.",
    aka: [
      "pumpkins",
      "butternut pumpkin",
      "butternut pumpkins",
      "butternut",
      "butternut squash",
      "jap pumpkin",
      "kent pumpkin",
      "kabocha",
      "kabocha squash",
      "queensland blue",
      "queensland blue pumpkin",
    ],
    body: `In Australia the word pumpkin covers every mature, hard-skinned squash, where an American cook would say winter squash and reserve pumpkin for the round orange kind carved at Halloween. Roast pumpkin, pumpkin soup and pumpkin scones have been fixtures of Australian home cooking since the nineteenth century, and the country grows a range of varieties not much seen elsewhere.

## A short history

The squashes are American plants, and among the first the Americas domesticated: seeds of cultivated squash found in caves in Oaxaca, in Mexico, are thought to be around ten thousand years old. With maize and beans they formed the "three sisters" grown together across much of North and Central America. They reached Europe in the sixteenth century and spread quickly through the Mediterranean, where Italian cooks fill pasta with pumpkin and make it into risotto, and to Asia, where the dense kabocha became a staple of Japanese simmered dishes and tempura. In Australia the pumpkin was a reliable crop for settlers, keeping through the winter in a dry shed, and it became a fixture of the roast dinner and of soup. Pumpkin scones were made in country kitchens long before Florence Bjelke-Petersen, wife of the Queensland premier, made her recipe famous in the 1970s and 1980s.

## Varieties

**Butternut** (*Cucurbita moschata*) is long, with a bulbous base and a smooth beige skin that is easily peeled. Its flesh is fine, sweet and moderately moist, and the long neck is solid, without seeds, which makes it the most convenient pumpkin for cutting into even dice. **Jap**, also sold as **Kent** (*C. maxima*), is a squat pumpkin with a mottled green and tan skin and dense, dry, nutty yellow flesh; it is the Australian name for the Japanese type called kabocha. Its skin softens enough in roasting to be eaten. **Queensland Blue** (*C. maxima*) is a large, deeply ribbed pumpkin with a hard blue-grey skin and firm, dry, deep orange flesh. It is often sold in wedges, and it is the traditional choice for roasting. Golden nugget, a small, round, orange pumpkin, is usually halved and baked.

## Preparing

A whole pumpkin is hard and round, and it is cut on a damp cloth or towel laid under the board so that it cannot roll. A slice is first taken off one side to give the pumpkin a flat base, and it is then cut through with a heavy knife, pushed down from the spine by the flat of the other hand rather than forced in a sawing motion. A few minutes in a microwave oven softens a very hard skin enough to make the job easier. The seeds and stringy fibres are scraped out with a metal spoon. Butternut is peeled with a vegetable peeler; Jap and Queensland Blue have thicker, harder skins, cut away with a knife, though the skin of Jap softens enough in roasting to be eaten and is often left on.

## Cooking

The drier varieties, Jap and Queensland Blue, roast best. Cut into wedges or chunks, tossed in oil and salt and roasted at 200 to 220 °C for 30 to 45 minutes, they brown at the edges and turn tender within. Butternut, a little moister, roasts more evenly and makes a smoother purée. For soup, pumpkin is simmered in stock until soft and blended, usually with onion and perhaps nutmeg, cumin or ginger; roasting the pumpkin first gives a deeper flavour. Boiled pumpkin absorbs water, and is drained well and dried over a low heat before it is mashed. Steamed or roasted pumpkin, being drier, is the better base for scones and gnocchi. The scraped seeds, rinsed of fibre, dried and roasted with oil and salt at about 160 °C until crisp, make a snack.

A pumpkin picked immature, or one from a poor season, may be pale, watery and bland whatever the variety, and no cooking improves it; a deep orange colour in the cut flesh is the best sign of a good one.

## Buying and storing

A whole pumpkin should feel heavy, with a hard, unblemished skin and a dry, firmly attached stalk. Kept whole in a cool, dry, airy place, a mature pumpkin keeps for one to three months. Once cut, it should be wrapped, refrigerated and used within a week; the seeds and fibres are scraped out first, since they are where it begins to spoil. Allow about 200 g of unpeeled pumpkin for each person as a roast vegetable, and a little more for soup.

## The gear

A heavy cook's knife of 20 cm or more is the one essential, with a damp cloth under the board to keep it still; a light or flexible knife can bend or snap in a hard pumpkin. A sturdy Y-shaped peeler copes with butternut skin, and a metal spoon with a thin edge, or an ice-cream scoop, scrapes out the seeds. For soup, a stick blender purées it in the pot and does the same for any soup, sauce or mayonnaise. A jug blender gives a smoother result but must be filled no more than halfway with hot liquid, and its lid vented, since the steam can force the lid off.

## Season

Pumpkins are harvested in late summer and autumn and stored through the winter, and are at their best from about March to August. Queensland growers supply butternut through most of the year.`,
    substitutes: [
      { name: "Sweet potato", note: "Sweeter and moister; similar in roasting and soup" },
      { name: "Carrot", note: "For soup, with a lighter body" },
    ],
    months: [3, 4, 5, 6, 7, 8],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "thesaurus" }],
    related: ["squash", "roasting-vegetables", "soups", "sage", "scones", "gnocchi"],
    practice: [
      {
        name: "Roast pumpkin soup",
        serves: 6,
        shows:
          "Pumpkin roasted before it is simmered. The browned edges carry a depth of flavour that boiled pumpkin lacks, and the flesh's own starch and pectin give the purée its body without any flour.",
        ingredients: [
          "1.5 kg butternut pumpkin, peeled, seeded and cut into 4 cm pieces",
          "2 tbsp olive oil",
          "1 tsp salt",
          "30 g butter",
          "1 brown onion, chopped",
          "2 cloves garlic, crushed",
          "¼ tsp ground nutmeg",
          "1 l chicken stock",
          "80 ml thickened cream",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan). Toss the pumpkin with the oil and the salt, spread it on a large rimmed baking tray in a single layer and roast for 35 to 40 minutes, turning once, until tender and browned at the edges.",
          "Meanwhile melt the butter in a large saucepan over a medium heat and cook the onion for about 8 minutes, until soft. Add the garlic and the nutmeg and cook for a minute.",
          "Add the roasted pumpkin and the stock, bring to the boil and simmer for 10 minutes.",
          "Blend until smooth, with a stick blender or in batches in a jug blender with the lid vented. Stir in the cream, thin with a little stock or water if it is too thick, and taste for salt.",
        ],
      },
    ],
  },
  {
    slug: "zucchini",
    kind: "ingredient",
    parent: "squash",
    name: "Zucchini",
    summary: "A summer squash picked young, with a thin edible skin and mild, watery flesh.",
    aka: ["zucchinis", "courgette", "courgettes", "baby zucchini", "zucchini flowers", "zucchini flower"],
    body: `Zucchini (*Cucurbita pepo*) is the immature fruit of a bushy squash plant developed in northern Italy in the nineteenth century, and the Italian name is the one used in Australia and North America; in Britain and France it is the courgette. Most are dark green, though yellow and pale green striped varieties are also grown, along with round types for stuffing.

## Character

A zucchini is mostly water, held in soft flesh with a core of small, tender seeds, and its flavour is mild and slightly sweet. Small zucchini, no more than about 15 centimetres long, are firm and fine-textured; larger ones become seedy and watery and their flavour thins. One missed at picking can swell in a few days into a marrow, the English name for a summer squash left to grow large; its flesh is coarse, and it is usually stuffed and baked.

A zucchini should never taste markedly bitter. Bitterness comes from cucurbitacins, compounds the plant's wild relatives make in defence, and in rare fruit, usually from home gardens and often from plants stressed by heat or drought or crossed with ornamental gourds, they reach levels that cause severe stomach upset. A bitter zucchini is spat out and the whole fruit thrown away; cooking does not destroy the compounds.

## Cooking

Because of its water content, zucchini is cooked either very briefly or with something to take up the moisture. It is sliced and sautéed over high heat, so that it browns before it releases its liquid; halved or cut in thick slices lengthwise and grilled; or roasted in a hot oven. For fritters and for slices, grated zucchini is salted, left for 15 to 30 minutes and squeezed dry, which removes much of the water and stops the mixture being sodden. Raw, it is shaved into ribbons for salads. Stewed slowly with olive oil, it collapses into a soft, sweet sauce for pasta.

## Flowers

Zucchini flowers are sold in spring and summer, either alone (the male flowers) or attached to baby zucchini (the female). They are stuffed, often with ricotta, and dipped in a light batter and fried. They wilt within a day of picking and are best used the day they are bought; the stamen or pistil inside is pinched out first.

## Buying and storing

Zucchini should be firm, glossy and unblemished, and heavy for their size. They are refrigerated in a bag and used within about five days; they are sensitive to chilling and soften and pit if kept very cold for long.

## Season

Zucchini is available all year from Queensland, but is at its best and cheapest from November to March.`,
    substitutes: [
      { name: "Yellow squash or scallopini", note: "Interchangeable in most dishes" },
      { slug: "cucumber", name: "Cucumber", note: "Only raw, in salads" },
    ],
    months: [11, 12, 1, 2, 3],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "hazan" }],
    related: ["squash", "sauteing", "grilling-and-barbecuing", "osmosis", "batters"],
  },
  {
    slug: "cucumber",
    kind: "ingredient",
    parent: "squash",
    name: "Cucumber",
    summary: "A crisp, watery fruit of the gourd family eaten raw or pickled, sold in Australia chiefly as the Lebanese and the telegraph.",
    aka: [
      "cucumbers",
      "lebanese cucumber",
      "lebanese cucumbers",
      "telegraph cucumber",
      "telegraph cucumbers",
      "continental cucumber",
      "english cucumber",
      "baby cucumbers",
    ],
    body: `India has grown the cucumber, *Cucumis sativus*, for at least three thousand years, and from there it spread west to the Mediterranean in antiquity. It is picked well before maturity, while the seeds are still soft, and at that stage it is about 96 per cent water held in crisp, turgid cells. Its mild, green flavour, a little like melon, comes from aldehydes that enzymes form when the flesh is cut or chewed.

## Kinds sold in Australia

The **Lebanese cucumber** is short, about 15 centimetres long, smooth and thin-skinned, with small seeds, and needs no peeling. It is the most commonly sold. The **telegraph** or **continental cucumber**, called the English cucumber elsewhere, is long and slender, usually sold wrapped in plastic film to keep it from drying out; it is grown in glasshouses, is nearly seedless and has a thin skin. **Apple cucumbers**, round and pale yellow, are an older variety with a mild flavour and a slightly prickly skin. Small pickling cucumbers, the gherkin types, are seen mainly in summer, and snacking cucumbers a few centimetres long are sold all year under brand names.

## In the kitchen

Most cucumbers are eaten raw: sliced in salads, in tzatziki and raita, or in sandwiches. When their water would dilute a dressing or a sauce, they are halved lengthwise, the seeds scraped out with a spoon, and the flesh salted for 20 to 30 minutes and patted dry. Thin slices salted in this way and dressed with vinegar and sugar make the quick pickle served with many Asian dishes. Cucumbers can also be cooked briefly, stir-fried or braised in butter, when they become translucent and tender.

A mild bitterness near the stem end and in the skin of some cucumbers comes from cucurbitacins, the compounds described under zucchini. Modern varieties are bred to be nearly free of them; a cucumber that is strongly bitter throughout is discarded.

## Buying and storing

A cucumber should be firm along its whole length, with no soft or shrivelled ends. It is a warm-climate fruit and suffers chilling injury, becoming pitted and watery, if kept below about 10 °C for more than a few days; it keeps best in the warmest part of the refrigerator, wrapped, for up to a week.

## Season

Cucumbers are grown in glasshouses throughout the year. Field-grown fruit is at its best from November to March.`,
    substitutes: [{ slug: "zucchini", name: "Zucchini", note: "Small and very fresh, shaved raw" }],
    months: [11, 12, 1, 2, 3],
    sources: [MCGEE_VEG, { work: "alexander" }],
    related: ["squash", "quick-pickles", "osmosis", "dill", "yoghurt-and-cultured-cream", "dressings-and-dipping-sauces"],
  },
  {
    slug: "leaves",
    kind: "family",
    parent: "produce",
    name: "Leaves",
    summary: "The leafy vegetables eaten raw in salads or wilted by cooking, from lettuces and rocket to spinach and silverbeet.",
    aka: ["salad leaves", "salad greens", "leafy greens", "mixed leaves", "mixed salad leaves"],
    body: `A leaf is the plant's organ for catching light, and its structure follows from that work. It is thin, broad and full of air spaces through which gases move, its cells are rich in chlorophyll, and it is supported by little more than the pressure of water in its cells and a network of veins. Once picked, a leaf loses water faster than any other part of a plant, so leaves wilt sooner than other vegetables and cook in a minute or two.

## The members

The leaves grouped here come from unrelated plants. **Lettuces** belong to the daisy family and are almost always eaten raw. **Rocket** is a brassica, a relative of mustard and cabbage, and owes its peppery bite to the same mustard oils. **Spinach** and **silverbeet** are both in the amaranth family, which also includes beetroot; silverbeet is a variety of the beet itself, grown for its leaves rather than its root. Cabbages, kale and the Asian greens such as bok choy are leaves too, and are treated with the brassicas.

## Raw and cooked

A leaf eaten raw is valued for its crispness, which depends on its cells being full of water. Washed leaves are dried thoroughly before they are dressed, since water on their surface dilutes the dressing and keeps oil from clinging, and they are dressed only at the last moment, because salt and acid draw water from the cells and oil penetrates the waxy surface, and within minutes the leaves go limp.

Cooking collapses a leaf almost at once. Heat ruptures its cell membranes, the air between the cells is driven out, and the volume falls to a fraction of the raw weight: a kilogram of spinach cooks down to a few hundred grams. Leaves are cooked briefly, wilted in a pan with the water left on them after washing or blanched in a large pot of boiling salted water. Long cooking, or cooking with acid, turns their bright green to olive, as chlorophyll loses its magnesium.

## Bitterness and pepper

Many leaves are slightly bitter, and cooks value the bitterness in moderation. The chicories (radicchio, endive and witlof) are strongly so, and are often classed with the salad leaves. Rocket, mizuna and mustard greens are peppery. A salad is commonly built by balancing a mild, sweet leaf such as butter lettuce against one of these sharper ones.

## Buying and storing

Leaves should be crisp and bright, with no yellowing, slime or brown cut ends. They keep best in the refrigerator close to 0 °C in a bag or container that holds in humidity, ideally with a sheet of paper towel to absorb free water, and away from apples and bananas, whose ethylene hastens their yellowing. Bagged mixed leaves have usually been washed; they are perishable and should be used within a few days of opening.`,
    groups: [
      { title: "Eaten raw", members: ["lettuces", "rocket"] },
      { title: "Raw or cooked", members: ["spinach", "silverbeet"] },
    ],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "sfah" }],
    related: ["lettuces", "spinach", "vinaigrette", "blanch", "brassicas", "kale"],
  },
  {
    slug: "lettuces",
    kind: "ingredient",
    parent: "leaves",
    name: "Lettuces",
    summary: "The mild salad leaves of the genus Lactuca, from crisp iceberg and cos to the soft butter and oak-leaf lettuces.",
    aka: [
      "lettuce",
      "iceberg lettuce",
      "iceberg",
      "cos lettuce",
      "cos",
      "baby cos",
      "romaine",
      "romaine lettuce",
      "butter lettuce",
      "oak leaf lettuce",
      "coral lettuce",
      "mesclun",
    ],
    body: `Lettuce, *Lactuca sativa*, was first cultivated in Egypt for the oil of its seeds and has been eaten as a salad leaf since antiquity. The wild plant is bitter, with a milky sap, and the lettuces grown today have been bred to be mild, tender and crisp. It is a cool-season crop that runs to seed and turns bitter in hot weather.

## Kinds

**Iceberg** forms a dense, round head of pale, very crisp, watery leaves with little flavour; its virtue is its crunch, and it keeps longer than any other lettuce. **Cos**, called romaine in North America, has long upright leaves with a firm central rib, sweet and crisp, and is the lettuce of the Caesar salad; baby cos is a small form sold in pairs. **Butter lettuce**, sometimes called butterhead or Boston, forms a loose head of soft, smooth, tender leaves with a delicate, buttery texture. **Loose-leaf** lettuces form no head at all: oak leaf, with lobed leaves in green or red, and coral, with tightly frilled leaves, are the common kinds, and are also grown as baby leaves for mixtures.

*Mesclun*, from a Provençal word for a mixture, is a blend of young salad leaves, typically lettuces with some rocket, endive, mizuna or herbs.

## In the kitchen

Lettuces are washed in plenty of cold water, which also revives slightly limp leaves, and dried completely, ideally in a salad spinner. The soft lettuces suit a light vinaigrette that does not weigh them down; iceberg and cos stand up to creamy dressings. Cos and iceberg can also be cooked: cos halved and charred on a grill, or iceberg shredded into a stir-fry or a soup at the last moment. Lettuce leaves are used whole as wrappers for san choy bau and Vietnamese dishes.

## Buying and storing

A lettuce should be crisp, with no brown or slimy edges and a cut stem that is pale rather than rusty. Whole heads keep for up to a week in the refrigerator in a bag, iceberg for two; loose leaves are best within two or three days. Lettuce is ruined by freezing and must not be kept in the coldest part of a refrigerator, where it may freeze.

## Season

Lettuces are grown somewhere in Australia throughout the year, in the south through spring, summer and autumn and in Queensland through the winter, and have no marked season in the shops.`,
    substitutes: [
      { slug: "rocket", name: "Rocket", note: "Peppery rather than mild" },
      { slug: "spinach", name: "Baby spinach", note: "Softer, with more flavour" },
    ],
    sources: [MCGEE_VEG, { work: "alexander" }],
    related: ["leaves", "vinaigrette", "rocket", "dressings-and-dipping-sauces"],
  },
  {
    slug: "rocket",
    kind: "ingredient",
    parent: "leaves",
    name: "Rocket",
    summary: "A peppery salad leaf of the mustard family, eaten raw or wilted at the last moment.",
    aka: ["arugula", "rucola", "roquette", "wild rocket", "baby rocket", "rocket leaves"],
    body: `Italians have eaten rocket for centuries as *rucola*, the French as *roquette*, and the American name, arugula, comes from a southern Italian dialect word. The plant, *Eruca vesicaria* subsp. *sativa*, is a Mediterranean member of the brassica family. Little seen in Australian shops before the late twentieth century, it is now among the commonest salad leaves sold.

## Character

Its lobed, dark green leaves have a hot, peppery, slightly nutty flavour, produced by the same glucosinolate compounds that give mustard and horseradish their bite. The heat develops when the leaf is chewed or cut and an enzyme acts on them. Young leaves are mild; older and larger leaves, and those grown in hot, dry weather, are stronger and can be bitter.

*Wild rocket*, sold under that name, is usually a different plant, *Diplotaxis tenuifolia*, a perennial with narrower, more deeply cut leaves and a sharper, more pungent flavour. It keeps a little better than the cultivated kind.

## In the kitchen

Rocket is eaten raw in salads, often with something sweet or rich to balance its pepper: pear and parmesan, figs, prosciutto, roasted beetroot. It is scattered over pizza as it leaves the oven, so that it wilts in the heat without cooking, and stirred through hot pasta or risotto in the final minute. It suits a dressing of good olive oil and lemon or balsamic vinegar. Blended with olive oil, nuts and cheese, it makes a pesto sharper than one of basil. Cooked longer than a few seconds, it loses much of its flavour.

## Buying and storing

Rocket is sold loose, in bunches or washed in bags. The leaves should be bright and firm, without yellowing or wet patches. It is very perishable and keeps two or three days in the refrigerator in a container lined with paper towel.

## Season

Rocket grows fast in cool weather and runs to seed in summer heat, and the leaf is at its best from autumn to spring. It is grown under cover and in cooler regions all year.`,
    substitutes: [
      { name: "Watercress", note: "Similarly peppery" },
      { slug: "spinach", name: "Baby spinach", note: "Without the pepper" },
    ],
    months: [4, 5, 6, 7, 8, 9, 10],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "thesaurus" }],
    related: ["leaves", "lettuces", "brassicas", "pesto", "pizza-dough"],
  },
  {
    slug: "spinach",
    kind: "ingredient",
    parent: "leaves",
    name: "Spinach",
    summary: "A tender, dark green leaf eaten raw when young and wilted in moments when cooked, sold in Australia as English spinach.",
    aka: ["english spinach", "baby spinach", "baby spinach leaves", "spinach leaves"],
    body: `Persian cooks grew spinach, *Spinacia oleracea*, long before it reached Europe by way of Moorish Spain in the Middle Ages. It is a cool-season plant with soft, smooth or crinkled dark green leaves on thin stems, and is grown both to maturity, when it is sold in bunches, and as baby spinach, cut young and sold loose or in bags.

## A short history

Spinach spread from Persia east to China, where it arrived by the seventh century, and west with Arab agriculture to Spain, and from there through Europe, where it became valued as one of the few green vegetables available in early spring. Most cuisines that adopted it learned to cook it briefly and pair it with fat, dairy or sesame. French classical cooking calls a dish garnished with spinach *à la florentine*. The Greeks bake it with feta in filo as *spanakopita*, and in northern India it is cooked to a purée with spices and paneer as *palak paneer*. In Japan it is blanched, squeezed and dressed with soy and dashi as *ohitashi* or with ground sesame as *goma-ae*. Its old reputation as a rich source of iron is overstated: it contains a fair amount, but its oxalic acid binds much of the iron and calcium in forms the body absorbs poorly.

## The name in Australia

In Australian usage the name is ambiguous. For generations, "spinach" on a greengrocer's sign or in a family recipe often meant **silverbeet**, a much larger and coarser leaf with a thick white stalk. True spinach came to be distinguished as **English spinach**, and the name persists. A recipe of Australian origin that calls for a bunch of spinach to be cooked with its stalks removed may well mean silverbeet; one from Europe or America means English spinach. Baby spinach is always the true plant.

## Character

Spinach has a soft texture and a mild, slightly mineral flavour. It is high in oxalic acid, which binds with calcium and gives the teeth a faintly chalky, astringent feel after eating it, particularly when cooked. Its leaves are tender throughout, and the stems of young spinach need no removing.

## Cooking

Spinach wilts in seconds. Washed and still wet, it is put into a hot pan with a little butter or oil, covered or turned with tongs, and cooked for one to two minutes until just collapsed. For a purée, a filling or a dish in which it is mixed with other ingredients, it is blanched for 30 seconds in boiling salted water, refreshed in iced water and squeezed hard; the water squeezed out of it would otherwise make a pie or a sauce watery. A large bunch weighing around 500 grams cooks down to roughly a cupful. Baby spinach is eaten raw in salads, or stirred into a curry, soup or pasta at the end of cooking. Nutmeg, garlic, cream and lemon are its classic companions.

## Buying and storing

Bunches should be bright and crisp, with no slimy or yellow leaves. Spinach often carries grit and needs washing in two or three changes of water. It keeps for two or three days in the refrigerator. Frozen spinach, already blanched, is a reasonable substitute in cooked dishes.

## Season

English spinach is at its best in the cooler months, from late autumn to spring. Baby spinach is grown all year.`,
    substitutes: [
      { slug: "silverbeet", name: "Silverbeet", note: "Coarser; strip the stalks and cook a little longer" },
      { name: "Frozen spinach", note: "In cooked dishes; squeeze it dry" },
    ],
    months: [5, 6, 7, 8, 9, 10],
    sources: [MCGEE_VEG, { work: "alexander" }],
    related: ["leaves", "silverbeet", "blanch", "refresh", "filo-pastry", "cooking-green-vegetables"],
    practice: [
      {
        name: "Wilted spinach with garlic",
        serves: 4,
        shows:
          "How fast a thin leaf cooks and how far it shrinks. A kilogram of spinach wilts in two or three minutes to a quantity that serves four, and the lemon goes on only at the table, since acid would dull its green.",
        ingredients: [
          "2 bunches English spinach, trimmed and washed",
          "2 tbsp olive oil",
          "2 cloves garlic, thinly sliced",
          "salt, to taste",
          "1 lemon, cut into wedges",
        ],
        steps: [
          "Leave the washed spinach with the water still clinging to it.",
          "Heat the oil in a large, wide pan or a wok over a medium heat and cook the garlic for 30 to 60 seconds, until it is fragrant and just turning pale gold.",
          "Raise the heat to high and add the spinach a handful at a time, turning it with tongs as each handful collapses, until it has all wilted, 2 to 3 minutes in all. Season with salt.",
          "Lift the spinach out with the tongs, leaving its liquid behind in the pan, and serve at once with the lemon wedges.",
        ],
      },
      {
        name: "Spanakopita",
        serves: 8,
        shows:
          "Why cooked spinach is squeezed. Blanched, refreshed and pressed dry, the spinach gives up water that would otherwise soak the filo from within, so the pie bakes with a crisp crust and a firm filling.",
        ingredients: [
          "1 kg English spinach, trimmed and washed",
          "2 tbsp olive oil",
          "6 spring onions, thinly sliced",
          "200 g feta, crumbled",
          "150 g ricotta",
          "2 eggs, lightly beaten",
          "3 tbsp dill, chopped",
          "¼ tsp ground nutmeg",
          "black pepper, to taste",
          "12 sheets filo pastry",
          "100 g butter, melted",
        ],
        steps: [
          "Blanch the spinach in a large pot of boiling salted water in two or three batches, about 30 seconds a batch, then lift it into a bowl of iced water. Drain it, squeeze it hard a handful at a time until no more water comes out, and chop it.",
          "Heat the oil in a small frying pan over a medium heat and cook the spring onions for about 3 minutes, until soft. Leave to cool.",
          "Mix the spinach, the spring onions, the feta, the ricotta, the eggs, the dill and the nutmeg, and season with pepper. Taste before adding salt, since the feta is salty.",
          "Heat the oven to 180 °C (160 °C fan) and brush a baking dish of about 20 by 30 cm with butter. Keep the filo under a damp tea towel while you work.",
          "Lay in six sheets of filo, brushing each with butter and letting the edges hang over the sides. Spread in the filling, fold the overhanging edges over it, and cover with the remaining six sheets, brushing each with butter. Tuck in the edges and score the top into portions with a sharp knife.",
          "Bake for 45 to 50 minutes, until the pastry is deep golden and crisp. Leave to rest for 10 minutes before cutting.",
        ],
      },
    ],
  },
  {
    slug: "silverbeet",
    kind: "ingredient",
    parent: "leaves",
    name: "Silverbeet",
    summary: "A large-leaved beet grown for its crinkled green leaves and broad white stalks, which are cooked separately.",
    aka: ["silver beet", "swiss chard", "chard", "rainbow chard", "rainbow silverbeet", "ruby chard"],
    body: `Silverbeet is a form of the beet, *Beta vulgaris*, selected for its leaves and stalks rather than its root. It is called Swiss chard or simply chard in Britain and North America, and silverbeet in Australia and New Zealand, where it has long been one of the most commonly grown vegetables in home gardens because it crops for most of the year and tolerates heat and cold alike. It is the "spinach" of many older Australian recipes, a confusion explained under spinach.

## Structure

The leaves are large, dark green and crinkled, and noticeably coarser and more robust than those of spinach, with an earthy, slightly bitter, mineral flavour. Each grows from a broad, flat, crisp stalk. In the common variety the stalk is white; in rainbow chard it is red, yellow, orange or pink, and the colours are partly lost in cooking. The stalk is a vegetable in its own right, mild and juicy, and needs longer cooking than the leaf.

## Cooking

The leaf is stripped from the stalk by running a knife down either side of the rib, or by pulling the leaf away by hand. The stalks are sliced and cooked first, sautéed or simmered for five to eight minutes, or cooked separately as a gratin; the shredded leaves are added for the last two or three minutes, until wilted. Like spinach, silverbeet releases a good deal of water and is squeezed after blanching when it goes into a pie or a filling. It is the green of the Greek spanakopita as often as spinach, and of many Italian soups, tarts and pasta fillings. Its stronger flavour stands up well to garlic, chilli, anchovy and lemon, and to long cooking in a soup or a braise.

## Buying and storing

Bunches should have firm, crisp, unblemished stalks and glossy leaves without yellowing or holes. Silverbeet keeps better than spinach, up to a week in the refrigerator wrapped in a bag.

## Season

Silverbeet is available throughout the year and is at its best and most tender in the cool months, from late autumn to spring.`,
    substitutes: [
      { slug: "spinach", name: "English spinach", note: "Softer and milder; cooks in less time" },
      { name: "Kale", note: "Tougher; needs longer cooking" },
    ],
    months: [5, 6, 7, 8, 9, 10],
    sources: [MCGEE_VEG, { work: "alexander" }],
    related: ["leaves", "spinach", "blanch", "kale", "filo-pastry"],
  },
  {
    slug: "green-beans",
    kind: "ingredient",
    parent: "produce",
    name: "Green beans",
    summary: "The immature pods of the common bean, picked before the seeds swell and cooked briefly to keep their colour and snap.",
    aka: ["green bean", "french beans", "french bean", "string beans", "dwarf beans", "baby beans", "runner beans", "flat beans"],
    body: `Green beans are the young pods of *Phaseolus vulgaris*, the common bean of Central and South America, the same species that, left to mature, gives kidney, borlotti and cannellini beans. For eating whole the pods are picked while the seeds inside are still small and the walls tender. They are sold in Australia as green beans or French beans; the slender, round kind are sometimes labelled baby beans, the broad flat kind as flat, Italian or runner beans (some are true runner beans, *P. coccineus*, most are flat-podded varieties of the common bean), and the yellow wax beans as butter beans.

## Structure

The pod is a fleshy wall around a row of seeds, joined along two seams. In older varieties a tough fibre, the string, ran along the seam and had to be pulled off; nearly all beans grown now are stringless, and need only the stem end trimmed. The tail may be left on. A fresh bean snaps cleanly when bent and shows a moist interior.

## Cooking

Green beans are boiled, steamed, blanched for salads or cooked directly in a pan. Dropped into a large pot of well-salted water at a full boil, they are crisp-tender in three to five minutes, depending on their thickness. The large volume of water returns quickly to the boil and keeps the cooking short, and the beans keep their bright green. If they are to be served cold or reheated later, they are refreshed in iced water as soon as they are drained, which stops the cooking and fixes the colour. Beans cooked for long, or with an acid such as lemon juice or vinegar added before serving, turn olive-drab as their chlorophyll changes; a dressing goes on at the table.

Beans are also cooked slowly to softness, in the manner of Greek *fasolakia*, braised in olive oil and tomato for 45 minutes or more, when they lose their colour but gain a sweet, rich flavour. Stir-fried over high heat, or blistered in a dry pan, they char and wrinkle. Raw beans contain a lectin, phytohaemagglutinin, which cooking destroys; they should not be eaten raw in quantity.

## Buying and storing

Beans should be firm, smooth and evenly coloured, with no brown spots and no visible bulge of seeds. They keep for four or five days in a bag in the refrigerator; like other warm-climate produce, they deteriorate if kept too cold for long.

## Season

Beans are grown in Queensland through the winter, and in the south from late spring, and are at their best and cheapest from November to March.`,
    substitutes: [
      { slug: "peas", name: "Snow peas or sugar snaps", note: "Shorter cooking, sweeter" },
      { slug: "asparagus", name: "Asparagus", note: "In spring" },
    ],
    months: [11, 12, 1, 2, 3],
    sources: [MCGEE_VEG, { work: "alexander" }],
    related: ["blanch", "refresh", "boiling-and-simmering", "peas", "legumes", "vegetable-cooking-times"],
  },
  {
    slug: "peas",
    kind: "ingredient",
    parent: "produce",
    name: "Peas",
    summary: "The sweet green seeds of the garden pea, together with the snow peas and sugar snaps whose pods are eaten whole.",
    aka: [
      "pea",
      "green peas",
      "garden peas",
      "frozen peas",
      "baby peas",
      "petits pois",
      "snow peas",
      "snow pea",
      "mangetout",
      "sugar snap peas",
      "sugar snap pea",
      "sugar snaps",
      "snap peas",
    ],
    body: `For most of its history the garden pea, *Pisum sativum*, one of the first crops of the ancient Middle East, was grown to be dried, and eaten as a pulse. Eating peas fresh and green, before they mature, became a fashion at the French court in the seventeenth century, and the green pea has since become one of the most widely eaten of all vegetables, most of it frozen.

## Shelling peas

The peas in a pod are seeds at an immature stage, when they are full of sugar that the plant has not yet turned to starch. They begin to convert it immediately after picking, and at room temperature a pea can lose a large part of its sweetness within a day, becoming starchy and mealy. For this reason good frozen peas, which are blanched and frozen within hours of harvest, are usually sweeter than fresh peas bought in the pod from a shop. Fresh peas are worth buying only when they are known to be freshly picked: the pods should be bright green, glossy and full but not bulging, and a pea eaten raw should taste sweet. About a kilogram of pods yields roughly 400 grams of shelled peas.

## Snow peas and sugar snaps

Snow peas, called mangetout in Britain, are varieties bred for a flat pod without the tough inner membrane that makes an ordinary pea pod inedible; they are picked while the seeds are barely formed and eaten pod and all. Sugar snap peas, developed in the United States in the 1970s, have a thick, fleshy, crunchy pod around fully formed peas, and are also eaten whole. Both may have a string along the seam that is pulled away with the stem.

## Cooking

Shelled fresh peas cook in two to four minutes in boiling salted water, frozen peas in one or two. They are classically braised with lettuce, spring onion and butter in the French manner, puréed for soup, stirred through risotto or pasta, or crushed with mint. Snow peas and sugar snaps are blanched for 30 seconds to a minute, or stir-fried briefly, and are also eaten raw. Like green beans, they dull to olive with long cooking or acid.

## Buying and storing

Peas in the pod are bought as close to picking as possible, kept cold in the refrigerator and shelled just before cooking, ideally the day they are bought. Snow peas should be flat, bright and crisp, with the seeds barely visible; sugar snaps plump and glossy, snapping cleanly. Both keep three or four days in a bag in the refrigerator. Frozen peas keep for months, and are cooked from frozen.

## Season

Fresh peas are a cool-season crop, at their best in late winter and spring; snow peas and sugar snaps follow the same season, though they are grown in Queensland for much of the year.`,
    substitutes: [
      { name: "Frozen peas", note: "Usually sweeter than shop-bought fresh peas" },
      { slug: "green-beans", name: "Green beans", note: "In place of snow peas or sugar snaps" },
    ],
    months: [8, 9, 10, 11],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "larousse" }],
    related: ["green-beans", "blanch", "freezing", "risotto", "mint", "legumes"],
  },
  {
    slug: "sweet-corn",
    kind: "ingredient",
    parent: "produce",
    name: "Sweet corn",
    summary: "Maize picked young for its sweet, juicy kernels, eaten on the cob or cut from it.",
    aka: ["sweetcorn", "corn", "corn cob", "corn cobs", "corn on the cob", "corn kernels", "baby corn"],
    body: `Maize, *Zea mays*, was domesticated in southern Mexico some nine thousand years ago and is now the most widely grown grain in the world. Almost all of it is field corn, harvested dry for flour, animal feed and oil. Sweet corn is a group of varieties carrying a mutation that slows the conversion of the kernels' sugar into starch, and it is picked immature, when the kernels are plump with a milky juice.

## A short history

Maize descends from teosinte, a wild grass of southern Mexico whose small, hard-cased kernels bear little resemblance to a cob; thousands of years of selection by the farmers of Mesoamerica turned it into the plant grown today. Most of the cuisines of the Americas were built on dried maize, nixtamalised with lime into the dough for tortillas and tamales, but fresh green corn was eaten too, roasted in the husk. Sweet varieties were grown by Native American farmers and taken up by European settlers in North America, and corn on the cob became an American summer food. The *supersweet* varieties that now dominate the market derive from a mutation called *shrunken-2*, whose effect on the kernels' sugar was described by the geneticist John Laughnan at the University of Illinois in the 1950s.

Fresh corn has relatives in many cuisines: the Mexican *elote*, grilled on the cob and dressed with lime, chilli, cheese and mayonnaise; the American corn chowder; the Chinese corn soup thickened with egg; and the corn fritters and tinned creamed corn of Australian home cooking.

## Standard and supersweet varieties

In the older sweet corn varieties the sugar still converts to starch fairly quickly after picking, and much of the sweetness is lost within a day or two at room temperature. Most corn sold in Australia now is of the **supersweet** type, which carries a different gene and contains considerably more sugar at harvest and converts it much more slowly. It stays sweet for a week or more under refrigeration. Its kernels are crisper and less creamy than those of the older types, and its flavour is simpler. Baby corn is ordinary maize picked a few days after the silks appear, before the kernels develop, and is eaten whole.

## Cooking

Fresh supersweet corn needs very little cooking; the kernels can be eaten raw. Husked cobs are boiled in unsalted or lightly salted water for three to five minutes, or steamed, or grilled or barbecued until lightly charred, either husked and brushed with butter, or in their husks after soaking. Kernels cut from the cob, by standing it on end and running a knife down its sides, are added to fritters, salads, soups and chowder, or sautéed in butter. The scraped cob yields a starchy milk that thickens a soup, and a stock made from bare cobs has a pronounced corn flavour.

## Buying and storing

The husks should be bright green and tight, the silks moist and brown rather than black and dry, and the kernels, if the tip is opened, plump and closely packed. Corn is refrigerated in its husk and used within a few days. Tinned and frozen kernels are useful for fritters and soups.

## Season

Sweet corn is harvested in the south through summer and early autumn, from about December to March, and is grown in Queensland for most of the year.`,
    substitutes: [{ name: "Frozen or tinned kernels", note: "In fritters, soups and salads" }],
    months: [12, 1, 2, 3],
    sources: [{ work: "mcgee" }, { work: "alexander" }],
    related: ["grilling-and-barbecuing", "starch", "boiling-and-simmering", "polenta", "soups", "shallow-frying"],
    practice: [
      {
        name: "Barbecued corn with lime and chilli butter",
        serves: 4,
        shows:
          "How little cooking supersweet corn needs. Ten minutes over a hot grill heats the kernels through and chars them in patches, browning their sugars without drying them.",
        ingredients: [
          "4 cobs sweet corn, husked",
          "1 tbsp olive oil",
          "50 g butter, softened",
          "1 lime, zested and cut into wedges",
          "½ tsp chilli flakes",
          "½ tsp salt",
          "2 tbsp coriander, chopped",
        ],
        steps: [
          "Heat a barbecue grill or a chargrill pan to high.",
          "Mash the butter with the lime zest, the chilli flakes and the salt.",
          "Brush the corn with the oil and grill it, turning every 2 minutes or so, for 8 to 10 minutes in all, until the kernels are bright and tender and charred in patches.",
          "Spread the hot cobs with the flavoured butter, scatter with the coriander and serve with the lime wedges.",
        ],
      },
      {
        name: "Creamed corn",
        serves: 4,
        shows:
          "The milk in the kernel used as a thickener. Scraping the cut cob presses out its starchy pulp, which thickens the milk into a sauce as it simmers; because supersweet corn holds less starch than the older kinds, part of the corn is blended to help it.",
        ingredients: ["4 cobs sweet corn, husked", "30 g butter", "1 shallot, finely chopped", "125 ml milk", "½ tsp salt", "1 tbsp chives, finely chopped"],
        steps: [
          "Stand each cob on its end in a wide bowl and cut down its sides with a sharp knife to remove the kernels. Then run the back of the knife firmly down the bare cob to scrape out the milky pulp left in it.",
          "Melt the butter in a saucepan over a medium heat and cook the shallot for about 3 minutes, until soft.",
          "Add the kernels and their scrapings, the milk and the salt. Simmer gently, stirring often, for 6 to 8 minutes, until the kernels are tender and the milk has thickened.",
          "Blend about a third of the corn until smooth and stir it back in. Taste for salt and scatter with the chives.",
        ],
      },
    ],
  },
  {
    slug: "mushrooms",
    kind: "ingredient",
    parent: "produce",
    name: "Mushrooms",
    summary: "The fruiting bodies of fungi, cultivated and wild, valued for their savoury flavour and meaty texture.",
    aka: [
      "mushroom",
      "button mushrooms",
      "button mushroom",
      "cup mushrooms",
      "flat mushrooms",
      "field mushrooms",
      "swiss brown mushrooms",
      "swiss browns",
      "portobello mushrooms",
      "portobello",
      "shiitake",
      "shiitake mushrooms",
      "oyster mushrooms",
      "enoki",
      "enoki mushrooms",
      "king brown mushrooms",
      "pine mushrooms",
      "slippery jacks",
    ],
    body: `A mushroom is the spore-bearing body of a fungus, an organism that lives unseen as a mass of fine threads, the mycelium, in soil or wood, feeding on organic matter, and sends up mushrooms to scatter its spores. The kitchen has long treated them as vegetables, but their substance differs: their cell walls are built of chitin, the material of insect shells, rather than cellulose, and they are rich in the free amino acids and nucleotides that give a savoury, umami taste.

## A short history

For most of history mushrooms were gathered, not grown, and the wild species of a region shaped its cooking: the porcini of Italy, the morels and chanterelles of France, the matsutake of Japan. Shiitake were the first to be cultivated on a large scale, on cut logs in China and later Japan, a practice many centuries old. The common mushroom, *Agaricus bisporus*, was first cultivated in France in the seventeenth century, by market gardeners around Paris, and in the nineteenth century its cultivation moved into the disused limestone quarries beneath the city, whose cool, dark and constant conditions suited it. The French still call it *champignon de Paris*. Mushroom farms in Australia grow it in climate-controlled sheds on composted straw and manure, and supply the market throughout the year. Oyster, enoki and king brown mushrooms, grown on sawdust and grain, have become common in Australian shops only in recent decades.

## Cultivated kinds

Most mushrooms sold in Australia are one species, *Agaricus bisporus*, sold at different stages of growth. **Buttons** are picked young with the cap closed; **cups** have begun to open; **flats** or field mushrooms are fully open, with dark exposed gills and the most flavour. The brown strain of the same species is sold as **Swiss brown**, and when fully opened as **portobello**. Among other cultivated mushrooms, **shiitake** has a dense cap and a smoky, intense flavour; **oyster mushrooms** are soft and delicate; **enoki** are thin white stems with tiny caps; and **king brown** (king oyster) has a thick, firm stem that can be sliced and seared like scallops.

## Wild mushrooms

In autumn, two European species that grow under pine plantations, the **saffron milk cap** (sold as the pine mushroom) and the **slippery jack**, are gathered in Victoria, New South Wales and South Australia. Wild mushrooms should be bought only from a knowledgeable supplier. The death cap, *Amanita phalloides*, which has caused fatal poisonings in Canberra, grows under oaks in south-eastern Australia and can be mistaken for an edible species by those unfamiliar with it.

## Cooking

Mushrooms are about 90 per cent water and give much of it up when heated. In a crowded pan they stew in their own liquid; given room, high heat and enough fat, they first release their water, then, once it has evaporated, brown and develop a deep flavour. A large quantity is cooked in batches, and salted towards the end, since salt draws out the water early. Mushrooms absorb fat readily at first and release some of it again as they collapse. They need not be peeled; they are wiped or brushed clean, or rinsed briefly just before cooking, which adds little water. Dried mushrooms, porcini and shiitake especially, are soaked in hot water, and the strained soaking liquid is a concentrated stock.

## Buying and storing

Mushrooms should be firm, dry and unblemished. They keep for up to a week in the refrigerator in a paper bag, which lets moisture escape; in plastic they turn slimy.

## The gear

Mushrooms need a wide, heavy frying pan, large enough for them to lie in one layer, since the water they release must evaporate before they can brown; a carbon steel or cast-iron pan holds its heat best when they go in. A mushroom brush is sold for cleaning them, but a damp paper towel does the same work, and a quick rinse in a colander does it faster. A food processor, pulsed briefly, chops mushrooms finely for duxelles or a filling in a fraction of the time a knife takes.

## Season

Cultivated mushrooms are grown indoors and are of the same quality throughout the year. Wild pine mushrooms and slippery jacks appear from about March to May, after the autumn rains.`,
    substitutes: [{ name: "Dried porcini or shiitake", note: "Soaked, a little goes a long way for flavour" }],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "food-lab" }],
    related: ["umami", "sauteing", "browning", "seaweed-and-dried-mushrooms", "savoury-depth", "searing"],
    practice: [
      {
        name: "Duxelles",
        serves: 6,
        shows:
          "Water driven out of a mushroom before it browns. Finely chopped, the mushrooms first give up a surprising quantity of liquid, then, as it evaporates, begin to sizzle, brown and concentrate into a dark, savoury paste.",
        ingredients: [
          "500 g Swiss brown mushrooms, very finely chopped",
          "30 g butter",
          "2 shallots, finely chopped",
          "2 sprigs thyme, leaves picked",
          "60 ml dry white wine",
          "salt, to taste",
        ],
        steps: [
          "Chop the mushrooms very finely by hand, or pulse them in a food processor in two batches until they are in fine pieces but not a paste.",
          "Melt the butter in a wide frying pan over a medium-high heat and cook the shallots for 2 minutes, until soft.",
          "Add the mushrooms and the thyme. Cook, stirring often, for 10 to 15 minutes. The mushrooms will first release a good deal of liquid; keep cooking until it has evaporated and they begin to sizzle and brown, then until they form a dry, dark paste that holds together on the spoon.",
          "Add the wine and cook until it has evaporated. Season with salt. Spread on toast, fold into an omelette, stir into a sauce or use as a filling under pastry. It keeps, covered and refrigerated, for three days.",
        ],
      },
      {
        name: "Mushroom soup",
        serves: 4,
        shows:
          "Browning before liquid, and the use of dried mushrooms as a stock. The fresh mushrooms are cooked until their water has gone and they have browned, and the soaking liquid of a few dried porcini deepens the soup's flavour beyond what the fresh ones give.",
        ingredients: [
          "15 g dried porcini",
          "250 ml boiling water",
          "40 g butter",
          "1 brown onion, chopped",
          "2 cloves garlic, crushed",
          "750 g flat mushrooms, sliced",
          "2 sprigs thyme",
          "750 ml chicken stock",
          "125 ml thickened cream",
          "salt, to taste",
        ],
        steps: [
          "Soak the porcini in the boiling water for 20 minutes. Lift them out and chop them, then strain the soaking liquid through a sieve lined with paper towel to remove any grit.",
          "Melt the butter in a large saucepan over a medium heat and cook the onion for about 8 minutes, until soft. Add the garlic and cook for a minute.",
          "Raise the heat to medium-high, add the sliced mushrooms and cook, stirring occasionally, for 12 to 15 minutes, until the liquid they release has evaporated and they are browned. Season them with salt once they have browned.",
          "Add the porcini, their soaking liquid, the stock and the thyme. Bring to the boil and simmer for 20 minutes.",
          "Remove the thyme and blend the soup, smooth or leaving some texture as you prefer. Stir in the cream, reheat without boiling and taste for salt.",
        ],
      },
    ],
  },
  {
    slug: "asparagus",
    kind: "ingredient",
    parent: "produce",
    name: "Asparagus",
    summary: "The young shoots of a perennial plant, cut in spring and at their sweetest within a day or two of harvest.",
    aka: ["asparagus spears", "green asparagus", "white asparagus", "purple asparagus"],
    body: `The spears of asparagus are the young shoots that a perennial plant of the Mediterranean and western Asia, *Asparagus officinalis*, sends up from its underground crown each spring. A bed takes two or three years to establish and then crops for fifteen years or more, the spears being cut daily for some weeks before the plant is left to grow into its tall, feathery fern and replenish the crown. Most Australian asparagus is grown around Koo Wee Rup in Gippsland, Victoria, with earlier crops from Mildura and from South Australia and New South Wales.

## Colours

**Green** asparagus grows in the light. **White** asparagus is the same plant grown under mounded soil or covers so that no chlorophyll forms; it is milder, more tender and slightly bitter, and is prized in Germany, France and the Netherlands. Its fibrous skin must always be peeled. **Purple** asparagus is a distinct variety, sweeter and with less fibre, which turns green when cooked.

## Structure and preparation

A spear is a fast-growing stem whose base toughens as it ages, becoming fibrous and woody. Bent gently, a spear tends to snap at the point where the tender part ends, though this wastes some edible stem, and many cooks prefer to cut off the pale base and peel the lower third of thicker spears with a vegetable peeler. Like sweet corn and peas, asparagus begins to convert its sugars and to toughen immediately after cutting, and it is best eaten as soon as possible.

## Cooking

Asparagus is boiled or steamed for two to five minutes, depending on thickness, until a knife slides in with little resistance at the base; in a wide pan of salted water the spears can be laid flat and lifted out together. It is also grilled, roasted at about 220 °C for eight to twelve minutes, or sliced and stir-fried. The classic accompaniments are melted butter, hollandaise, a vinaigrette, a soft-boiled egg or parmesan. White asparagus is peeled thoroughly and simmered for longer, ten to fifteen minutes.

## Buying and storing

Spears should be firm and straight, with tight, closed tips and bases that look freshly cut, not dried or split. They are stored upright in a little water in the refrigerator, like cut flowers, or wrapped in a damp cloth, for two or three days.

## Season

Australian asparagus is cut from about late August to December, most heavily from September to November. Outside those months it is imported, chiefly from Mexico and Peru.`,
    substitutes: [{ slug: "green-beans", name: "Green beans", note: "Thin beans, cooked the same way" }],
    months: [9, 10, 11],
    sources: [MCGEE_VEG, { work: "alexander" }, { work: "larousse" }],
    related: ["hollandaise-and-bearnaise", "blanch", "roasting-vegetables", "seasons", "stalks-and-bulbs"],
  },
  {
    slug: "fruit",
    kind: "family",
    parent: "produce",
    name: "Fruit",
    summary: "The sweet, fleshy fruits of trees, shrubs and vines, eaten as they are, in desserts and in savoury cooking.",
    aka: ["fruits", "fresh fruit"],
    body: `To a botanist a fruit is the ovary of a flower after fertilisation, together with whatever the plant has built around it to carry the seeds. In the kitchen the word means something narrower: those fruits that accumulate enough sugar and acid, and develop enough aroma, to be eaten for pleasure on their own. Tomatoes, cucumbers and pumpkins are fruits by botany and vegetables by use; the fruits grouped here are the sweet ones.

## Why fruit is sweet

A plant that surrounds its seeds with sweet, fragrant, brightly coloured flesh enlists animals to eat the fruit and carry the seeds away, depositing them elsewhere. Until the seeds are mature, the fruit is kept unattractive, being hard, green, sour and often astringent with tannins. As it ripens it softens, its starch and acids give way to sugars, its colour changes, and it produces the volatile compounds that make up its aroma. The process, and the gas ethylene that governs it in many fruits, is the subject of the essay on ripening.

## The groups

Fruits are grouped in the kitchen roughly by botanical family and by the kind of fruit they are. **Citrus** fruits are segmented berries with an oily, aromatic rind. **Stone fruit**, the peach, plum, apricot and cherry, each enclose a single seed in a hard stone; the mango is a stone fruit of another family. **Apples and pears**, with the quince, are pomes, in which the flesh grows from the base of the flower around a papery core. **Berries** in the cook's sense are small soft fruits eaten whole, though botanically only some are berries. The **tropical fruits** come from the warm north: bananas, pineapples, passionfruit and papaya, with the avocado, which is eaten as a vegetable but ripens as a fruit.

Grapes, kiwifruit, the melons, figs, pomegranates, lychees, persimmons, feijoas and rhubarb, which is a stalk but is cooked as a fruit, are described under more fruit.

## In the kitchen

Most fruit is at its best raw and ripe, and the work of the cook is chiefly to choose it well and keep it in good condition. Heat softens fruit as it softens vegetables, by dissolving the pectin that cements its cells together, and fruits high in pectin and acid, such as quinces, apples and citrus, set into jams and jellies. Poaching in syrup, which holds water in the cells by matching their sugar concentration, keeps a pear or a peach intact; roasting or grilling concentrates sugars and browns them. In savoury cooking fruit supplies acid and sweetness: citrus most of all, and also stone fruit with pork and duck, apples with pork, and mango and pineapple in salsas and curries.

## Season and storage

Fruit tastes most of itself when it is grown in its season and picked close to ripe, and Australia's climates supply fruit of some kind in every month: citrus through the winter, stone fruit and berries through the summer, apples and pears in autumn, and tropical fruits from the north for most of the year. Which fruits improve on the bench after purchase, which should be bought ripe, and which suffer in the refrigerator is set out under ripening.`,
    groups: [
      { title: "Temperate", members: ["stone-fruit", "apples-and-pears", "berries"] },
      { title: "Subtropical and tropical", members: ["citrus", "tropical-fruit"] },
    ],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "larousse" }],
    related: ["ripening", "more-fruit", "jam-and-pectin", "seasons", "australian-native-foods", "acid"],
  },
  {
    slug: "citrus",
    kind: "family",
    parent: "fruit",
    name: "Citrus",
    summary: "The lemons, limes, oranges and their relatives, segmented fruits whose sour juice and aromatic rind season more dishes than any other fruit.",
    aka: ["citrus fruit", "citrus fruits"],
    body: `The citrus fruits are species and hybrids of the genus *Citrus*, evergreen trees native to the region spanning north-eastern India, southern China, South-East Asia and northern Australia. Most of the citrus eaten today descends from a handful of ancestral species, the citron, the pummelo and the mandarin among them, which have crossed and recrossed in cultivation to give the sweet orange, the lemon, the grapefruit and the limes. Australia has six native species of its own, of which the finger lime is now grown commercially.

## Structure

A citrus fruit is a specialised berry with three distinct layers. The outer rind, the **zest** or flavedo, is coloured and dotted with oil glands that hold the fruit's aromatic essential oils, chiefly limonene with smaller amounts of compounds particular to each kind. Beneath it lies the **pith** or albedo, a white, spongy layer rich in pectin and often bitter. The inside is divided into segments, each a sac filled with small, elongated juice vesicles, and held in a thin membrane.

The juice carries the taste: sugars and citric acid in proportions that range from the lemon and lime, whose juice is about 5 per cent citric acid with little sugar, to the sweet orange and mandarin, in which sugar far exceeds acid. The zest carries the aroma. The two are used separately, and a dish can take the zest of a lemon for fragrance without its sourness, or the juice for acidity without the perfume.

## A short history

The citron was the first citrus to reach the Mediterranean, by the time of the classical Greeks, and it is still used in Jewish ritual as the *etrog*. The lemon and the bitter orange followed with Arab traders and farmers in the early Middle Ages, who planted them through Sicily and Spain; the sweet orange came later, in the fifteenth and sixteenth centuries, carried by Portuguese and Genoese merchants. In 1747 the naval surgeon James Lind showed in a trial aboard HMS *Salisbury* that oranges and lemons cured scurvy, and from the end of the eighteenth century the Royal Navy issued lemon juice to its sailors. The bitter Seville orange became the marmalade of Britain. Elsewhere the sour citrus took the place that vinegar held in northern Europe: the lime in the cooking of Mexico, the Caribbean, Thailand and Vietnam, the lemon in that of Greece, Lebanon and North Africa, where it is also preserved in salt.

## Choosing

Good citrus is heavy for its size, which means it is full of juice, with a firm, glossy skin that gives slightly when pressed. A thin, smooth skin generally means more juice and less pith; a thick, puffy or loose skin, more pith. Colour is a poor guide, since a fully ripe fruit grown in a warm climate can stay partly green, and commercial fruit is sometimes degreened with ethylene. Fruit to be zested is best unwaxed, or scrubbed in warm water first. A lemon yields about 40 to 50 ml of juice, a lime 20 to 30 ml and an orange about 80 ml, though the figures vary with size and season.

## The gear

A **fine rasp grater** removes the zest finely without the pith, and also grates garlic, ginger, nutmeg and hard cheese, so it is worth having on many counts. A **Y-shaped peeler** takes off wide strips of zest for infusing or candying. A **wooden reamer** or a simple **lever press** extracts the juice of a few fruits quickly; an electric citrus press is worth its space only where juice is wanted by the jug. A channel zester, which cuts thin strips for garnish, does only that and can be done without. A sharp paring or small cook's knife is needed to cut segments from the membrane.

## Using citrus

Zest is removed with a fine grater or a peeler, taking only the coloured layer and leaving the bitter pith. The oils are volatile and are best added late in cooking or to cold dishes, or infused into sugar, fat or cream, which dissolves and holds them. Juice is squeezed at the last moment, since its flavour dulls within hours and it oxidises; a room-temperature fruit, rolled firmly on the bench first, yields more. Citrus juice is the commonest acid for finishing a dish, balancing fat and lifting flavours, and it "cooks" fish in ceviche by denaturing its proteins. The pith and the seeds are rich in pectin, and it is their pectin that sets a marmalade.

## Segmenting

Segments free of pith and membrane, called *suprêmes*, are cut as follows.

1. Cut a slice from the top and the base of the fruit, so that it stands flat and the flesh shows at each end.
2. Following the curve of the fruit, cut the peel and pith away from top to bottom in strips, taking off all the white but as little flesh as possible.
3. Holding the fruit over a bowl, cut down each side of each segment, close to the membrane, and let the segment fall into the bowl.
4. Squeeze the empty membranes over the bowl to collect the juice left in them.

## Season and storage

Citrus fruits are non-climacteric: they do not ripen further once picked, and gain no sugar off the tree. They are harvested ripe, and in Australia most are at their best through the cooler months, when the cold nights also deepen the colour of the rind. Oranges, mandarins and lemons are grown along the Murray and Murrumbidgee valleys, in the Riverland of South Australia and in Queensland. Citrus keeps for a week or so at room temperature and for several weeks in the refrigerator, though most citrus is somewhat sensitive to chilling and limes in particular may develop brown pitting on the skin if kept very cold for long.`,
    groups: [
      { title: "Sour, for juice and zest", members: ["lemon", "lime", "finger-lime"] },
      { title: "Sweet, for eating", members: ["orange", "mandarin", "grapefruit"] },
    ],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "sfah" }],
    related: ["zest", "acid", "preserved-lemons", "ceviche", "jam-and-pectin"],
    practice: [
      {
        name: "Lemon curd",
        serves: 8,
        shows:
          "Zest and juice used for what each carries. The juice gives the curd its sourness, and the zest, warmed in the eggs and butter, gives up its oils to the fat and supplies the fragrance.",
        ingredients: ["2 tsp lemon zest, finely grated", "125 ml lemon juice", "110 g caster sugar", "3 eggs", "80 g butter, cubed"],
        steps: [
          "Whisk the eggs, the sugar, the lemon zest and the lemon juice together in a heavy saucepan until smooth, then add the butter.",
          "Set the pan over a low heat and stir constantly with a heatproof spatula, scraping the base and corners, for 8 to 10 minutes, until the butter has melted and the curd has thickened enough to coat the spatula thickly. Do not let it boil, or the eggs will curdle.",
          "Pour it through a sieve into a clean jar or bowl, press a piece of baking paper onto the surface and leave to cool. It thickens further as it cools. Keep it refrigerated and use within a week.",
        ],
      },
      {
        name: "Orange and fennel salad",
        serves: 4,
        shows:
          "Segmenting, and a sweet citrus as the acid of a dressing. The segments are cut free of pith and membrane, and the juice caught while cutting them, whisked with oil, dresses the salad.",
        ingredients: [
          "3 navel oranges",
          "1 bulb fennel, trimmed and very thinly sliced",
          "½ red onion, very thinly sliced",
          "12 kalamata olives, pitted",
          "2 tbsp olive oil",
          "salt, to taste",
          "1 tbsp fennel fronds, chopped",
        ],
        steps: [
          "Cut the oranges into segments over a bowl, as described above, and squeeze the membranes to collect the juice.",
          "Arrange the fennel and the onion on a plate and lay the orange segments and the olives over them.",
          "Whisk 2 tablespoons of the collected juice with the oil and a pinch of salt and spoon it over the salad. Scatter with the fennel fronds and serve.",
        ],
      },
    ],
  },
  {
    slug: "lemon",
    kind: "ingredient",
    parent: "citrus",
    name: "Lemon",
    summary: "The most used of the sour citrus fruits, for its acid juice and its fragrant zest.",
    aka: ["lemons", "meyer lemon", "meyer lemons", "lemon juice", "lemon zest", "lemon rind"],
    body: `No other fruit is used so much to season other food. A squeeze of lemon finishes fried fish, brightens a soup and balances a rich sauce, and in much Mediterranean and Middle Eastern cooking it is the acid of first resort. The lemon, *Citrus limon*, is a hybrid of the citron and the bitter orange that probably arose in north-western India and reached the Mediterranean by the early centuries of the common era.

## Varieties

The commercial lemons in Australia are chiefly **Eureka** and **Lisbon**, sour and aromatic, with juice of about 5 per cent citric acid, or some 45 to 50 grams a litre. Eureka crops through much of the year and is nearly thornless; Lisbon is a hardier tree with a main winter crop. The **Meyer lemon**, a cross between a lemon and a mandarin or orange, is rounder, with a thin, smooth, deep yellow skin and juice that is less sour and faintly floral; it is the lemon of countless Australian backyards. Recipes for preserved lemons and lemon curd turn out differently with Meyers, sweeter and less sharp.

## In the kitchen

A medium lemon yields roughly 30 to 50 millilitres of juice and about a tablespoon of finely grated zest. Juice is used to season, to dress salads, in marinades and in desserts; it prevents cut apples, pears and avocados from browning by slowing the enzymes responsible. Zest scents cakes, biscuits, custards, butters and gremolata. Thin slices of the whole fruit are roasted with chicken or fish, and whole lemons are salted to make preserved lemons. Lemon juice added to a green vegetable before serving turns it olive, so it is squeezed over at the table.

## Buying and storing

A good lemon is heavy for its size, firm and fine-skinned, with a bright, glossy rind; coarse, thick-skinned fruit has less juice. Lemons keep for about a week at room temperature and for three to four weeks in the refrigerator in a bag. Squeezed juice can be frozen in ice-cube trays.

## Season

Lemons are available throughout the year, as the Eureka crops more or less continuously, but the main harvest is in winter and early spring.`,
    substitutes: [
      { slug: "lime", name: "Lime", note: "Sharper and more floral" },
      { name: "White wine vinegar", note: "For acidity alone, without the aroma" },
    ],
    months: [6, 7, 8, 9],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "sfah" }],
    related: ["citrus", "zest", "preserved-lemons", "acid", "seasoning-a-dish", "custards"],
  },
  {
    slug: "lime",
    kind: "ingredient",
    parent: "citrus",
    name: "Lime",
    summary: "A small, sharp green citrus with a floral aroma, essential to the cooking of South-East Asia and Latin America.",
    aka: ["limes", "tahitian lime", "tahitian limes", "persian lime", "lime juice", "lime zest"],
    body: `Limes are a group of sour citrus fruits of varied parentage, picked and sold green. The lime of Australian shops is the **Tahitian lime**, also called the Persian lime, a seedless, thin-skinned fruit, *Citrus* × *latifolia*, thought to be a hybrid of the small key lime with a lemon. The key or Mexican lime, smaller, rounder, seedier and more aromatic, is grown in tropical gardens but is rarely sold. Makrut lime is a different species, valued for its leaves, and the finger lime is a native Australian species with its own entry.

## Character

A Tahitian lime is roughly the size of a small lemon. Its juice is about as acid, measured, as a lemon's, but it tastes sharper, and its aroma is greener and more floral. Left on the tree it ripens to yellow and becomes juicier, and Australian growers sell some fruit when it is turning; there is nothing wrong with a yellowing lime, though it is often discounted. The zest is fragrant and less bitter than a lemon's.

## In the kitchen

Lime is the souring agent of Thai, Vietnamese, Mexican and Caribbean cooking. Its juice, with fish sauce, sugar and chilli, is the basis of the dressings of Thai salads and of Vietnamese *nuoc cham*; it cures fish in ceviche; it is squeezed over tacos, pho and curries at the table; and it is the acid in guacamole and in a great many cocktails. Lime zest flavours curries, cakes and syrups. A lime yields 20 to 30 millilitres of juice, more when it is warm and has been rolled firmly before squeezing.

## Buying and storing

Choose limes that are heavy, smooth-skinned and give slightly when squeezed; hard limes with thick skins yield little juice. Limes keep for a week at room temperature and two to three weeks in the warmer part of the refrigerator. They are more sensitive to cold than lemons, and long storage at low temperature can cause sunken brown patches on the skin.

## Season

Tahitian limes are grown chiefly in Queensland, from Bundaberg north to the Atherton Tableland, with smaller crops in northern New South Wales and the Northern Territory, and they are in the shops all year. Supply is heaviest and prices lowest from about January to April; June to August are the leanest months.`,
    substitutes: [
      { slug: "lemon", name: "Lemon", note: "Less sharp and less floral" },
      { slug: "finger-lime", name: "Finger lime", note: "As a garnish, not for juice" },
    ],
    months: [1, 2, 3, 4],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["citrus", "ceviche", "zest", "dressings-and-dipping-sauces", "kaffir-lime-leaves"],
  },
  {
    slug: "orange",
    kind: "ingredient",
    parent: "citrus",
    name: "Orange",
    summary: "The sweet orange, grown in Australia as the winter navel and the summer Valencia, with the blood and Seville oranges as specialities.",
    aka: [
      "oranges",
      "navel orange",
      "navel oranges",
      "valencia orange",
      "valencia oranges",
      "blood orange",
      "blood oranges",
      "seville orange",
      "seville oranges",
      "orange juice",
      "orange zest",
    ],
    body: `The sweet orange, *Citrus* × *sinensis*, is a hybrid of the pummelo and the mandarin that arose in southern China and reached Europe by way of Portuguese traders in the fifteenth and sixteenth centuries. It is the most widely grown citrus in the world. Australian oranges come chiefly from the Riverina, the Murray Valley and the Riverland, with smaller crops in Queensland and Western Australia.

## Navels and Valencias

Australia grows two main kinds, which between them give a supply of oranges all year. The **navel orange**, so named for the small secondary fruit embedded at its blossom end, is seedless, easy to peel and segment, and sweet, and is the eating orange of the winter, from about May to October. Its juice develops a bitter taste, from the compound limonin, within some minutes of squeezing, so it is not a good juicing orange unless the juice is drunk immediately. The **Valencia** is a summer orange, harvested from about October to March. It has a thinner skin, some seeds and abundant juice that does not turn bitter, and is the orange grown for juicing. Valencias left on the tree into summer may partly regreen at the skin, a reabsorption of chlorophyll in warm weather that does not affect the fruit inside.

## Blood and Seville oranges

**Blood oranges**, such as Moro and Tarocco, develop red anthocyanin pigments in their flesh when the nights are cold, and have a raspberry note in their flavour. They are a winter fruit, from about July to September. **Seville** or bitter oranges, *C.* × *aurantium*, are too sour and bitter to eat raw; their aromatic peel and high pectin content make them the classic orange for marmalade, and their juice is used in some savoury sauces. They are sold briefly in winter, mainly at markets.

## In the kitchen

Oranges are eaten fresh, juiced, and used in salads, with fennel or with olives and onion. Zest and juice flavour cakes, custards, sauces for duck, and braises of beef and lamb. To segment an orange, the top and base are cut off, the peel and pith removed in strips with a sharp knife following the curve of the fruit, and each segment cut free from the membranes on either side.

## Buying and storing

A good orange is heavy for its size, with a firm, fine-textured skin; colour is no guide to ripeness. Oranges keep for a week or more at room temperature and several weeks in the refrigerator.

## Season

Navels, which make up most of the fresh crop, are at their best from June to September. Valencias carry the supply through the summer, from about November to February.`,
    substitutes: [
      { slug: "mandarin", name: "Mandarin", note: "Sweeter and more aromatic" },
      { name: "Tangelo", note: "Juicier, with more acid" },
    ],
    months: [6, 7, 8, 9],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["citrus", "zest", "jam-and-pectin", "duck", "mandarin"],
  },
  {
    slug: "mandarin",
    kind: "ingredient",
    parent: "citrus",
    name: "Mandarin",
    summary: "A small, loose-skinned, sweet citrus fruit, the common winter fruit of Australian lunchboxes.",
    aka: ["mandarins", "tangerine", "tangerines", "clementine", "clementines", "imperial mandarin", "imperial mandarins", "murcott", "murcott mandarins"],
    body: `One of the few ancestral species from which nearly all cultivated citrus descends, the mandarin, *Citrus reticulata*, is native to southern China and northern Vietnam, and is a parent of the sweet orange and, through it, the grapefruit. It is distinguished by its small, slightly flattened fruit, its thin, loose skin that peels away easily by hand, and segments that separate readily. Tangerine is an old name for the deeper orange-red mandarins, and clementines are a group of small, usually seedless mandarins grown chiefly in the Mediterranean; in Australia all are sold as mandarins.

## Australian varieties

The season opens in autumn with the **Imperial**, an Australian variety that arose about 1890 at Emu Plains, west of Sydney, small, pale, fragrant and very easy to peel, which is in the shops from about April to July. It is followed through winter by varieties with deeper colour and richer flavour, among them **Afourer** and the late **Murcott**, a mandarin hybrid with a tighter skin and very sweet juice, which runs into early spring. Queensland, particularly the Central Burnett around Gayndah and Mundubbera, grows a large share of the national crop.

## Character and use

Mandarins are sweeter and less acidic than oranges, with a pronounced aroma of their own. They are eaten almost entirely fresh. In cooking, the segments go into salads and desserts, the juice into syrups, sorbets and dressings, and the zest into cakes and spice mixtures. Dried mandarin peel, *chenpi*, is a seasoning of Chinese cooking used in braises and red-cooked dishes. Because the skin is loose, the zest is more easily taken with a peeler than a grater.

## Buying and storing

Mandarins should be heavy, glossy and firm, without soft spots; a puffy skin that is lifting away from the flesh is a sign of age, especially in Imperials. They keep a week at room temperature and up to two in the refrigerator, but they lose flavour and dry out sooner than oranges.

## Season

Mandarins are at their best from April to September: Imperials from April to about July, then Afourers and other mid-season varieties, and Murcotts last, into early spring.`,
    substitutes: [{ slug: "orange", name: "Orange", note: "Less sweet and aromatic" }],
    months: [4, 5, 6, 7, 8, 9],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["citrus", "orange", "zest", "ice-cream-and-frozen-desserts"],
  },
  {
    slug: "grapefruit",
    kind: "ingredient",
    parent: "citrus",
    name: "Grapefruit",
    summary: "A large, bitter-sweet citrus fruit with white, pink or red flesh, eaten fresh and in salads.",
    aka: ["grapefruits", "ruby grapefruit", "ruby red grapefruit", "pink grapefruit", "white grapefruit"],
    body: `Where most citrus came out of Asia, the grapefruit, *Citrus* × *paradisi*, arose in the Caribbean, as a chance hybrid of the pummelo and the sweet orange first recorded in Barbados in the eighteenth century. Its English name is said to come from the way the fruit hangs in clusters, like grapes. It is the largest of the commonly sold citrus fruits apart from the pummelo itself, and the most bitter of those eaten raw.

## Character

The flavour of grapefruit is a balance of sugar, acid and bitterness, the last from the flavonoid naringin, which is concentrated in the membranes and pith. **White** or yellow-fleshed varieties such as Marsh are the most bitter and acid; the **pink** and **red** varieties, such as Ruby Red and the deep-coloured Star Ruby, owe their colour to the carotenoid lycopene and are usually sweeter. Australian grapefruit come chiefly from the Riverland, the Murray Valley and Queensland.

## In the kitchen

Grapefruit is eaten halved, with the segments loosened by a curved knife, or segmented and added to salads, where its bitterness suits avocado, prawns, fennel, bitter leaves and herbs such as mint and coriander. Its juice makes a sharp dressing and a granita, and its zest a marmalade. A sprinkling of sugar, or a few minutes under a hot grill with brown sugar, tempers its bitterness.

Grapefruit and its juice contain furanocoumarins, compounds that inhibit an enzyme in the gut responsible for breaking down a number of medicines, among them some statins and blood-pressure drugs. The effect can raise the drug's level in the blood significantly. People taking regular medication should check with a doctor or pharmacist before eating grapefruit; the pummelo and Seville orange have the same effect.

## Buying and storing

A grapefruit should be heavy, with a smooth, thin, glossy skin; a heavy fruit is a juicy one. It keeps for a week or two at room temperature and several weeks in the refrigerator.

## Season

Grapefruit are harvested through winter and into spring, and are at their best from about June to October. Some are held and sold in summer.`,
    substitutes: [
      { name: "Pummelo", note: "Sweeter, milder, with firmer segments" },
      { slug: "orange", name: "Blood orange", note: "In salads, sweeter" },
    ],
    months: [6, 7, 8, 9, 10],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["citrus", "orange", "avocado", "prawns", "ice-cream-and-frozen-desserts"],
  },
  {
    slug: "finger-lime",
    kind: "ingredient",
    parent: "citrus",
    name: "Finger lime",
    summary: "A native Australian citrus whose finger-shaped fruit is filled with small, separate, sharp-tasting juice vesicles.",
    aka: ["finger limes", "native finger lime", "native finger limes", "citrus caviar", "lime caviar"],
    body: `Of the six citrus species native to Australia, the finger lime, *Citrus australasica*, is the one now grown widely for market. It is a thorny understorey shrub of the subtropical rainforests of south-east Queensland and northern New South Wales. It was used by Aboriginal people of the region long before European settlement, and since the 1990s it has been grown commercially, first for restaurants and increasingly for retail sale.

## Character

The fruit is slender and cylindrical, typically 4 to 10 centimetres long, with a thin skin that may be green, yellow, red, purple or near-black according to variety. Its flesh is not divided into segmented juice sacs as in other citrus but consists of small, round vesicles, loosely packed and separate, which spill out when the fruit is cut or squeezed and burst on the tongue. Because of their look they are called citrus caviar. The vesicles range in colour from pale green and yellow through pink to red. Their taste is sharp and lime-like, with variations between varieties from tart and grapefruit-like to more floral.

## In the kitchen

Finger lime is used as a garnish and a finishing acid rather than a source of juice. The fruit is cut across near one end and the vesicles squeezed out from the other, or it is halved lengthwise and the pearls scooped. They are spooned over oysters, sashimi, ceviche, crudo and other raw fish, over grilled prawns and scallops, into salads, on desserts such as pavlova and panna cotta, and into drinks, where they keep their shape and deliver small bursts of acid. Heat bursts them, so they are added after cooking.

## Buying and storing

Finger limes should be firm and plump, without wrinkled or soft skin. They keep for two to three weeks in the refrigerator in a container, and the whole fruit freezes well; the vesicles separate cleanly from a frozen fruit that has been partly thawed.

## Season

The main harvest runs from about January to June, varying with district and variety, and fruit is picked in volume from about February to May. Frozen fruit is sold for the rest of the year, and a few growers supply fresh fruit out of season.`,
    substitutes: [{ slug: "lime", name: "Lime", note: "Juice or finely diced segments, without the texture" }],
    months: [2, 3, 4, 5],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["citrus", "lime", "ceviche", "oysters", "australian-native-foods", "native-ingredients"],
  },
  {
    slug: "stone-fruit",
    kind: "family",
    parent: "fruit",
    name: "Stone fruit",
    summary: "The summer fruits that hold a single seed in a hard stone, chiefly the peaches, nectarines, plums, apricots and cherries of the genus Prunus.",
    aka: ["stone fruits", "summer fruit", "drupes"],
    body: `A stone fruit, or *drupe*, is a fruit in which the inner wall of the ovary hardens into a woody stone around a single seed, while the outer wall becomes soft, juicy flesh. The stone fruits of the temperate orchard all belong to the genus *Prunus* in the rose family: the peach and its smooth-skinned form the nectarine, the plums, the apricot and the cherries. The almond is a *Prunus* too, grown for the kernel of its stone rather than its thin, leathery flesh. The mango is a drupe from an unrelated tropical family, the Anacardiaceae, and is included here because it is eaten and handled in much the same way.

## What they share

The *Prunus* fruits share a delicate, aromatic flesh, a thin skin and a short life. They are at their best in a brief season, in Australia from late spring to early autumn, with cherries and apricots first, then peaches, nectarines and Japanese plums through high summer, and European plums last. They are grown in cool and temperate districts: the Goulburn Valley and the Murray in Victoria and New South Wales, the Adelaide Hills and the Riverland, Young and Orange in New South Wales, southern Queensland's Granite Belt and Tasmania.

Their kernels, like apple seeds, contain amygdalin, which releases traces of hydrogen cyanide when crushed and gives bitter almonds and apricot kernels their characteristic flavour. A few kernels used for flavouring, as in an apricot jam, are harmless; they should not be eaten in quantity.

## Ripening

Peaches, nectarines, plums and apricots are climacteric fruits: they soften and grow juicier and more aromatic after harvest, though they gain no sugar, which comes only from the tree. Fruit picked too immature never ripens properly, but fruit picked at a sound, firm-ripe stage will soften on the bench in one to three days. Cherries are non-climacteric and do not improve after picking. Mangoes, like peaches, ripen fully off the tree.

Hard stone fruit is also prone to a form of chilling injury, described under ripening, in which fruit held at refrigerator temperatures turns dry and mealy, or browns at the stone, and never ripens properly. It is ripened at room temperature and refrigerated only once ripe, for a few days at most.

## In the kitchen

Ripe stone fruit is mostly eaten raw. It also poaches, roasts and grills well, its acidity sharpening and its flavour concentrating with heat, and it makes the summer's tarts, crumbles, jams and chutneys. Peaches and nectarines suit cream, almonds and raspberries; plums, spice and red wine; apricots, vanilla, almonds and the lamb dishes of the Middle East; cherries, chocolate, kirsch and duck. Mango is eaten fresh, in salads and salsas, and in the cooking of South and South-East Asia.

## Choosing

Stone fruit should smell of itself at the stalk end, feel heavy, and give slightly at the shoulders when ripe. A shrivelled skin, a bruise or a sour smell are signs of fruit past its best.`,
    groups: [
      { title: "Prunus", members: ["peach", "nectarine", "plum", "apricot", "cherries"] },
      { title: "Tropical", members: ["mango"] },
    ],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["ripening", "fruit", "jam-and-pectin", "poaching", "nuts-and-seeds"],
  },
  {
    slug: "peach",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Peach",
    summary: "A fragrant, downy-skinned stone fruit of summer, with white or yellow flesh that clings to or separates from its stone.",
    aka: ["peaches", "white peach", "white peaches", "yellow peach", "yellow peaches", "donut peach", "donut peaches", "flat peach", "flat peaches"],
    body: `Chinese growers domesticated the peach several thousand years ago, and it travelled west along the trade routes through Persia, which gave it its botanical name, *Prunus persica*. It is the most widely grown of the *Prunus* fruits. In Australia most peaches for canning come from Victoria's Goulburn Valley, and fresh fruit from orchards across the stone-fruit districts.

## Kinds

Peaches are classed by the colour of their flesh and by how it holds to the stone. **Yellow-fleshed** peaches have a more acid, robust flavour and firmer flesh; **white-fleshed** peaches are lower in acid, sweeter, more perfumed and more delicate, and bruise easily. In **freestone** varieties the ripe flesh comes cleanly away from the stone; in **clingstone** varieties it adheres to it, and most early-season peaches are clingstones. Clingstones are firmer and hold their shape in cooking, and most tinned peaches are of this kind. **Flat** or donut peaches, the Chinese *pan tao*, are squat, white-fleshed and very sweet.

## In the kitchen

A ripe peach is eaten as it is, or sliced into salads with prosciutto, burrata or bitter leaves. To peel a peach, as for a tart or poaching, the skin is scored at the base and the fruit dipped in boiling water for 15 to 30 seconds, then into iced water; the skin then slips off. Peaches poach in a light syrup in 5 to 10 minutes, roast at about 200 °C in 15 to 20, and grill well when halved. Peach Melba, created by Escoffier for the soprano Nellie Melba, pairs poached peach with vanilla ice cream and raspberry purée.

## Buying and storing

Peaches are chosen by smell and by a slight give at the shoulders, not by the depth of their red blush, which is a feature of the variety. Firm fruit is ripened at room temperature, stem end down, and refrigerated only when ripe, for a day or two.

## Season

Australian peaches are harvested from November to April, and are at their best from December to February.`,
    substitutes: [
      { slug: "nectarine", name: "Nectarine", note: "Interchangeable; no need to peel" },
      { slug: "apricot", name: "Apricot", note: "Smaller and sharper" },
    ],
    months: [12, 1, 2],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "escoffier" }],
    related: ["stone-fruit", "nectarine", "ripening", "poaching", "raspberry"],
  },
  {
    slug: "nectarine",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Nectarine",
    summary: "A smooth-skinned peach, with the same white or yellow flesh and a slightly firmer texture.",
    aka: ["nectarines", "white nectarine", "white nectarines", "yellow nectarine", "yellow nectarines"],
    body: `The nectarine is not a separate fruit but a peach, *Prunus persica*, carrying a single recessive gene that makes its skin smooth instead of downy. Nectarines arise naturally on peach trees and peaches occasionally from nectarine stones, and the two have been recorded in Europe together since the seventeenth century. Modern breeding has made nectarines larger, redder and firmer than the old varieties.

## Character

Like peaches, nectarines have white or yellow flesh and may be freestone or clingstone. Their smooth, thin skin needs no peeling, and their flesh is often a little firmer and denser than a peach's, with a slightly sharper, more intense flavour. Some of the newer low-acid white varieties are very sweet with almost no acidity.

## In the kitchen

Nectarines are used exactly as peaches are, and because they need not be peeled they are often the more convenient: sliced into salads, baked into tarts and galettes, grilled or roasted alongside pork or duck, or made into jam and chutney. A firm-ripe nectarine holds its shape better in cooking than a soft peach.

## Buying and storing

Choose fruit that smells sweet and gives slightly when pressed at the shoulder; the background colour of the skin, behind the red, should be yellow or cream, not green. Nectarines are ripened at room temperature and refrigerated only when ripe. Like peaches, hard fruit held cold may turn mealy and fail to ripen.

## Season

Nectarines follow the peach season, from November to April, and are at their best from December to February.`,
    substitutes: [{ slug: "peach", name: "Peach", note: "Interchangeable; peel it for cooking" }],
    months: [12, 1, 2],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["stone-fruit", "peach", "ripening", "pork", "grilling-and-barbecuing"],
  },
  {
    slug: "plum",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Plum",
    summary: "The most varied of the stone fruits, from the juicy Japanese blood plums of summer to the denser European plums of autumn that dry into prunes.",
    aka: ["plums", "blood plum", "blood plums", "satsuma plum", "satsuma plums", "prune plum", "prune plums", "damson", "damsons"],
    body: `Plums are several species of *Prunus*, domesticated independently in Europe and western Asia, in China and in North America. Two groups account for nearly all the plums grown in Australia, and they differ enough to be treated as different fruits.

## Japanese plums

The **Japanese plum**, *Prunus salicina*, in fact originated in China and was developed in Japan and later in the United States. Its fruit is round, large and juicy, with skin ranging from yellow through red to near-black, and flesh that may be yellow or red. Australians call the red-fleshed kinds **blood plums**, of which Satsuma and the older Mariposa are the classic varieties. Japanese plums have a sweet flesh and a sharply sour skin, and the two are eaten together. They are the summer plums, from December to February.

## European plums

The **European plum**, *P. domestica*, is generally oval, with firmer, denser, less juicy flesh that is often freestone and higher in sugar. The prune plums, such as d'Agen, are dried whole into prunes; Australia's prune industry is centred on the Riverina, around Griffith and Leeton, and on Young. Damsons, small, dark and astringent, are made into jam and gin. Greengages are sweet, green European plums. These are later fruit, in late summer and autumn.

## In the kitchen

Plums take to cooking better than most fruit. Their skins colour the juices deep red and add acidity, and the flesh holds together. They are stewed, roasted with spices or red wine, baked into cakes and clafoutis, and made into jam, chutney and the plum sauces of Chinese and Australian cooking, and their sharpness suits rich meats such as pork and duck. A plum that is to be cooked can be a little underripe; one to be eaten raw should be soft and fragrant.

## Buying and storing

Ripe plums yield to gentle pressure and have a full aroma. The pale bloom on the skin is a natural wax and a sign of careful handling. Firm plums ripen at room temperature in a few days.

## Season

Japanese plums are at their best from December to February; European plums from February to April.`,
    substitutes: [{ slug: "apricot", name: "Apricot", note: "Less juicy, in cakes and tarts" }],
    months: [12, 1, 2, 3],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["stone-fruit", "jam-and-pectin", "duck", "pork", "condiments"],
  },
  {
    slug: "apricot",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Apricot",
    summary: "A small, velvety, early-summer stone fruit whose flavour intensifies with cooking and drying.",
    aka: ["apricots", "dried apricots"],
    body: `The apricot, *Prunus armeniaca*, takes its botanical name from Armenia, through which it reached Europe, but it originated in Central Asia and northern China. It is the earliest of the summer stone fruits, a small, round, golden fruit with a light down on its skin, a smooth stone that separates readily, and a flavour that balances sweetness and acidity with a distinctive floral aroma.

## Character

Apricots are fragile. Their flavour depends heavily on ripening on the tree, and fruit picked hard for transport ripens to a soft texture without much sweetness or scent. A tree-ripened apricot from a local orchard or market is notably better than most shop fruit. The flesh is less juicy than that of a peach, and its flavour concentrates rather than fades when cooked or dried.

## In the kitchen

Even an ordinary apricot improves with heat. It is halved and poached, baked in tarts over frangipane, roasted with honey, or stewed to a thick, sharp purée. Apricot jam, sieved and warmed, is the standard glaze for fruit tarts. Apricots pair with almonds, which are their botanical cousin, with vanilla and cardamom, and with lamb and chicken in the cooking of Morocco and the Middle East. Dried apricots, which are usually treated with sulphur dioxide to keep their orange colour, are an Australian specialty of the Riverland and Murray districts; untreated ones dry to brown and have a deeper, toffee flavour.

## Buying and storing

Choose apricots that are a deep orange with no green near the stem, plump and slightly soft. They ripen a little at room temperature in a paper bag, and once ripe should be eaten within a day or two.

## Season

Australian apricots are a short crop, from about November to January, at its height in December.`,
    substitutes: [
      { slug: "peach", name: "Peach or nectarine", note: "Juicier and milder" },
      { slug: "plum", name: "Plum", note: "Sharper, and colours the dish red" },
    ],
    months: [11, 12, 1],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["stone-fruit", "jam-and-pectin", "ripening", "pastry", "lamb"],
  },
  {
    slug: "cherries",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Cherries",
    summary: "Small, glossy stone fruit on long stalks, the sweet varieties eaten fresh in early summer and the sour ones cooked.",
    aka: ["cherry", "sweet cherries", "sour cherries", "morello cherries", "morellos"],
    body: `Cherries are two species of *Prunus* native to western Asia and Europe. The **sweet cherry**, *P. avium*, is the cherry eaten fresh, with firm, juicy, dark red to near-black flesh in varieties such as Lapins, Sweetheart and Ron's Seedling, or with pale yellow and blushed skin in the Rainier type. The **sour cherry**, *P. cerasus*, of which the morello is the best known, is too acid to eat raw and is grown for cooking, preserves and liqueurs.

## Character

Cherries neither ripen nor sweeten once picked; they are harvested ripe, and their flavour, sweetness and colour are fixed at purchase. A good cherry is firm and crisp, with a taut skin, a green, flexible stalk and deep colour for its variety. A dried brown stalk shows that the fruit has been off the tree for some time.

## In the kitchen

Sweet cherries are best eaten fresh and cold. They are pitted with a cherry pitter, which pushes the stone out and leaves the fruit nearly whole, or halved and stoned by hand. They are made into clafoutis (traditionally unpitted, for the flavour the stones give), poached in red wine, set into jellies, and served with duck. Sour cherries, sold mostly in jars, make the best pies, sauces and black forest cake. Cherries pair with almonds, chocolate, vanilla and kirsch.

## Buying and storing

Cherries are refrigerated as soon as they are bought, unwashed, and keep for up to a week; they are washed just before eating, since water left on them hastens decay. They freeze well, stoned, for cooking.

## Season

The Australian cherry season lasts about a hundred days. The first fruit is picked in late October or November in New South Wales, around Young and Orange, and in northern Victoria; the season ends in February with fruit from Tasmania and the cooler hills. Most of the crop is picked in December and January, and cherries are traditionally a fruit of the Australian Christmas.`,
    substitutes: [{ slug: "plum", name: "Dark plums", note: "In cooked dishes" }],
    months: [12, 1],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "larousse" }],
    related: ["stone-fruit", "ripening", "duck", "chocolate", "batters"],
  },
  {
    slug: "mango",
    kind: "ingredient",
    parent: "stone-fruit",
    name: "Mango",
    summary: "A tropical stone fruit with rich, aromatic flesh, grown in northern Australia and in season through the summer.",
    aka: ["mangoes", "mangos", "kensington pride", "kensington pride mango", "bowen mango", "calypso mango", "r2e2", "green mango", "green mangoes"],
    body: `India has cultivated the mango, *Mangifera indica*, for at least four thousand years, and the tree is native to the region between north-eastern India and Myanmar. It belongs to the Anacardiaceae, the family of the cashew and the pistachio, and is a drupe with a large, flat, fibrous stone. In Australia it is grown across the north, in the Northern Territory around Darwin and Katherine, in north Queensland around Mareeba and Bowen, and in the Kimberley.

## Varieties

The traditional Australian mango is the **Kensington Pride**, also called the Bowen mango, with a yellow-orange skin flushed pink, fibrous, juicy flesh and a strong, resinous, spicy aroma. Newer varieties include **Calypso**, firmer, sweeter and less fibrous, with a smaller seed; **R2E2**, a very large, round, red-blushed fruit with firm flesh; and **Honey Gold**, deep yellow with a mild flavour. The thin-fleshed Asian varieties are sold in some markets.

## Ripening and handling

Mangoes are climacteric and ripen fully off the tree. A mango is ripe when it gives to gentle pressure and smells sweet at the stem end; skin colour varies by variety and is no sure guide. Mangoes ripen at room temperature and are refrigerated only when ripe. Held below about 10 to 13 °C, the threshold varying with variety, an unripe mango suffers chilling injury, its skin greying or pitting and its flesh failing to ripen. Ripe fruit tolerates the refrigerator for a few days. The sap and skin contain urushiol-related compounds, of the kind found in poison ivy, that can irritate sensitive skin.

## In the kitchen

The usual way to cut a mango is to slice the two cheeks from either side of the stone, score the flesh of each in a crosshatch without cutting the skin, and press the skin upwards so the cubes stand out to be cut off. Mango is eaten fresh, in salads and salsas, with sticky rice, in lassi, sorbet and ice cream. Green, unripe mango is used as a sour vegetable in Thai and Indian cooking: shredded in salads, pickled, and made into chutney.

## Season

The Australian season opens with Northern Territory fruit in September and moves on to Queensland, from Bowen and the Burdekin to Mareeba, and to Western Australia, with the last fruit in March. Supply is heaviest from October to January, peaking around Christmas.`,
    substitutes: [
      { slug: "peach", name: "Peach", note: "In salads and desserts" },
      { slug: "papaya", name: "Papaya", note: "Less sweet and aromatic" },
    ],
    months: [10, 11, 12, 1],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["stone-fruit", "tropical-fruit", "ripening", "glutinous-rice", "ice-cream-and-frozen-desserts"],
  },
  {
    slug: "apples-and-pears",
    kind: "family",
    parent: "fruit",
    name: "Apples and pears",
    summary: "The pome fruits, apples, pears and quinces, harvested in late summer and autumn and among the few fruits that store for months.",
    aka: ["pome fruit", "pome fruits", "pomes"],
    body: `Apples, pears and quinces are *pomes*, fruits of the rose family in which the edible flesh develops not from the ovary itself but from the swollen base of the flower, the receptacle, which grows up around a core of five papery seed chambers. All three originated in the mountains of Central and western Asia, all are grown in Australia's cool temperate districts, and all are harvested from late summer through autumn.

## What they share

The pomes are firm fruits with a high proportion of air between their cells, enough to make an apple float. Their flesh contains phenolic compounds and the enzyme polyphenol oxidase, which together brown the cut surface within minutes on exposure to air; acid, such as lemon juice, slows the reaction, and cooking stops it. They are rich in pectin, especially in the skin and core, and so set well into jams, jellies and pastes. Their seeds, like stone fruit kernels, contain small quantities of amygdalin.

They are climacteric, producing large amounts of ethylene as they ripen. Apples are picked mature and are ripe or nearly so at harvest; pears are picked mature but hard and must be ripened off the tree. Both are stored commercially for months in cold, low-oxygen rooms, as the essay on ripening describes. Apples and pears give off enough ethylene to hasten the ripening and decline of other produce stored with them.

## How they differ

**Apples** are the most varied and the most robust, crisp, keeping well, eaten raw or cooked. **Pears** have a finer, more buttery flesh when ripe, a narrow window of perfection and a gritty texture from clusters of hard *stone cells*, which some varieties have more of than others. **Quinces** are hard, astringent and inedible raw, and are cooked slowly until their pale flesh turns pink to deep red and fragrant.

## In the kitchen

Apples and pears are eaten fresh, in salads with cheese, nuts and bitter leaves, and cooked in pies, crumbles, cakes, tarts, sauces and chutneys. They are poached, baked whole or roasted alongside pork and game. Choosing the right variety matters chiefly in cooking: some apples hold their shape and others collapse to a purée, and a pear for poaching should be firmer than one for eating.

## Australian growing

Apples are grown in the Huon Valley and the north of Tasmania, the Goulburn Valley and the Yarra Valley in Victoria, the Adelaide Hills, Batlow and Orange in New South Wales, Stanthorpe in Queensland, and the south-west of Western Australia. Pears are grown chiefly in the Goulburn Valley around Shepparton.`,
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "larousse" }],
    related: ["ripening", "fruit", "jam-and-pectin", "pork", "pastry"],
  },
  {
    slug: "apple",
    kind: "ingredient",
    parent: "apples-and-pears",
    name: "Apple",
    summary: "The most widely grown temperate fruit, crisp and keeping, in varieties suited to eating raw, to baking whole and to cooking down.",
    aka: [
      "apples",
      "granny smith",
      "granny smith apple",
      "granny smith apples",
      "pink lady",
      "pink lady apple",
      "pink lady apples",
      "royal gala",
      "gala apple",
      "fuji apple",
      "fuji apples",
      "green apple",
      "green apples",
      "red apple",
      "red apples",
      "cooking apples",
    ],
    body: `The domestic apple, *Malus domestica*, descends mainly from the wild apple of the Tien Shan mountains of Kazakhstan, carried west and east along the Silk Road and crossed in cultivation with European crab apples. Because an apple grown from seed is unlike its parent, varieties are propagated by grafting, and every tree of a named variety is a clone of an original seedling. Two of the world's most widely grown varieties are Australian.

## Australian varieties

**Granny Smith** arose as a chance seedling on the farm of Maria Ann Smith at Eastwood in Sydney, where local growers were shown it in 1868. It is a bright green, very crisp, tart apple that keeps exceptionally well, and it is the common Australian cooking apple. **Pink Lady**, the trademarked name for the variety Cripps Pink, was bred in Western Australia in the 1970s from Golden Delicious and Lady Williams; it is firm, sweet-tart and late-ripening. Among the others widely sold are **Royal Gala**, sweet and mild, early in the season; **Fuji**, very sweet and dense; **Red Delicious**, mild and softer; and **Jazz** and **Kanzi**, modern crosses that are crisp and sweet-sharp.

## Cooking

Apples differ greatly in how they behave when cooked, according to their structure and acidity. Some, such as Granny Smith, break down to a soft purée with longer cooking but hold their slices in a pie if cooked briefly, and keep their sharpness; others, such as Pink Lady, Fuji and Braeburn, keep their shape in a tart or when baked whole. Golden Delicious and Jonathan collapse readily and are good for apple sauce. A mixture of a sharp apple and a sweet, firm one is often used in pies and crumbles. Cut apples are kept in water acidulated with lemon juice to stop them browning.

## Buying and storing

Apples should be firm, with no soft or bruised patches; the colour of the skin varies by variety and with sun exposure. They soften far faster at room temperature than in the refrigerator, and are kept cold, in a bag in the crisper, where they hold their crispness for weeks. They give off ethylene, and are kept away from leafy vegetables. An apple whose flesh has turned soft and mealy, its cells separating rather than breaking crisply when bitten, has been stored too long or too warm, and is better cooked down into a sauce than eaten.

## Season

Australian apples are harvested from February to May, Gala first and Pink Lady and Granny Smith last, and are at their best in autumn and early winter. Fruit from controlled-atmosphere storage is sold through the rest of the year.`,
    substitutes: [{ slug: "pear", name: "Pear", note: "Softer and sweeter; choose firm pears for cooking" }],
    months: [3, 4, 5, 6],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["apples-and-pears", "pear", "pastry", "pork", "apple-cider-vinegar"],
    practice: [
      {
        name: "Apple sauce",
        serves: 6,
        shows:
          "A tart cooking apple taken all the way to a purée. Cooked for longer than in the crumble, the Granny Smith breaks down completely and keeps the sharpness that suits it to roast pork.",
        ingredients: ["4 Granny Smith apples, peeled, cored and chopped", "60 ml water", "1 tbsp caster sugar", "15 g butter"],
        steps: [
          "Put the apples and the water in a saucepan, cover and cook over a medium-low heat for 10 to 15 minutes, stirring occasionally, until the apples have collapsed.",
          "Beat them with a wooden spoon to a rough purée, or pass them through a sieve or food mill for a smooth one.",
          "Stir in the butter and the sugar, adding a little more sugar to taste if the apples are very sharp. Serve warm or cold with roast pork.",
        ],
      },
    ],
  },
  {
    slug: "pear",
    kind: "ingredient",
    parent: "apples-and-pears",
    name: "Pear",
    summary: "A pome fruit with fine, buttery flesh when ripe, picked hard and ripened off the tree.",
    aka: [
      "pears",
      "williams pear",
      "williams pears",
      "bartlett pear",
      "packham pear",
      "packham pears",
      "packham's triumph",
      "beurre bosc",
      "bosc pear",
      "bosc pears",
      "corella pear",
      "corella pears",
      "nashi",
      "nashi pear",
      "nashi pears",
    ],
    body: `Most of the pears grown today descend from the intense breeding of the European pear, *Pyrus communis*, in France and Belgium in the eighteenth and nineteenth centuries, though the tree had been grown around the Mediterranean since antiquity. Its flesh is finer and juicier than an apple's and, when ripe, melting and buttery.

## Ripening

Pears are one of the few fruits that ripen badly on the tree. Left to soften there, they turn mealy and brown at the core. Growers pick them mature but hard, and ripened at room temperature, which takes from a few days to a week. A pear is ripe when the flesh near the stem gives slightly to gentle pressure from the thumb; the body remains firmer, and by the time it softens the fruit is often overripe. Ripening can be hastened by putting pears in a paper bag with a banana or an apple. Ripe pears are then refrigerated to hold them.

## Varieties

**Williams**, called Bartlett in North America, has a thin skin that turns from green to yellow as it ripens, and very juicy, aromatic flesh; it is the main pear for canning. **Packham's Triumph**, bred at Molong in New South Wales in the 1890s, is the most widely grown Australian pear, with a lumpy green skin that changes little in colour, and sweet, juicy flesh. **Beurre Bosc** has a long neck and a russet brown skin, and firm, dense flesh that holds its shape when cooked. **Corella** is small and green with a red blush and a sweet, crisp flesh. The **nashi**, *Pyrus pyrifolia*, the Asian pear, is round and crisp like an apple, juicy and mild, and is eaten crisp rather than ripened soft.

## In the kitchen

Pears are eaten fresh, with blue cheese, walnuts and bitter leaves, and are the classic fruit for poaching, in syrup, red wine or spiced liquids; firm Bosc pears suit poaching and baking best. They are also baked in tarts, cakes and crumbles, and paired with chocolate, vanilla, ginger and cardamom. Cut pears brown quickly and are dipped in acidulated water.

## Season

Australian pears are harvested from about January to April, Williams first and Packham and Bosc later, and are at their best from February to June. Stored fruit is sold for most of the year.`,
    substitutes: [{ slug: "apple", name: "Apple", note: "Crisper and sharper" }],
    months: [2, 3, 4, 5, 6],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["apples-and-pears", "ripening", "poaching", "blue-cheese", "quince"],
  },
  {
    slug: "quince",
    kind: "ingredient",
    parent: "apples-and-pears",
    name: "Quince",
    summary: "A hard, fragrant pome fruit, inedible raw, that slow cooking turns soft and deep rose red.",
    aka: ["quinces", "quince paste", "membrillo"],
    body: `A single ripe quince scents a room. The fruit of *Cydonia oblonga*, a tree native to the Caucasus and northern Iran and cultivated in the Near East since ancient times, it is large, pear- or apple-shaped and covered in a grey down that rubs off to reveal a golden-yellow skin. It was once commonly grown in Australian orchards and gardens and is again widely sold in autumn.

## Character

Raw, the flesh is hard, dry and astringent, from its high content of tannins, and it is almost never eaten uncooked. Long, gentle cooking transforms it. The flesh softens, and the colourless phenolic compounds in it, procyanidins, are converted by heat and acid into anthocyanin pigments, so that the pale flesh turns first pink and then, after several hours, a deep garnet red. The flavour becomes honeyed and floral. The quince is also very high in pectin and sets readily, and it is the classic fruit for pastes and jellies; the word marmalade comes from the Portuguese for quince, *marmelo*.

## In the kitchen

Quinces are wiped clean of their down, then peeled, quartered and cored, a task that needs a heavy knife; the peel and cores are tied in muslin and cooked with the fruit for their pectin and colour. Poached slowly in a light syrup in a low oven, around 120 to 150 °C, for four to eight hours, the quarters become deep red, tender and translucent. Quince paste, the Spanish *membrillo*, is made by cooking puréed quince with an equal weight of sugar until very thick, and is served with cheese. Quinces are also stewed with lamb and chicken in Persian and Moroccan cooking, and added to apple pies and crumbles.

## Buying and storing

Choose quinces that are firm, fragrant and fully yellow, without soft brown patches. They keep for a few weeks in a cool place, longer in the refrigerator, and bruise despite their hardness.

## Season

Quinces are harvested from March to June, most of them in April and May.`,
    substitutes: [{ slug: "pear", name: "Firm pear", note: "Poached; less fragrant, and does not turn red" }],
    months: [3, 4, 5, 6],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "larousse" }],
    related: ["apples-and-pears", "jam-and-pectin", "poaching", "cheese", "lamb"],
  },
  {
    slug: "berries",
    kind: "family",
    parent: "fruit",
    name: "Berries",
    summary: "The small, soft, perishable fruits eaten whole, chiefly strawberries, raspberries, blueberries and blackberries.",
    aka: ["berry", "mixed berries", "frozen berries", "frozen mixed berries"],
    body: `In the kitchen a berry is any small, soft, juicy fruit eaten whole, without peeling or stoning. Botany uses the word differently, and of the fruits grouped here only the blueberry is a true berry, a single ovary with seeds embedded in its flesh. The raspberry and blackberry are *aggregate* fruits, each a cluster of tiny drupes (drupelets) formed from the many ovaries of a single flower, and the strawberry is an *accessory* fruit, a swollen receptacle studded on the outside with the true fruits, the small dry pips. The grape, the gooseberry and the currants are true berries too, and the cook treats them in much the same way.

## What they share

Berries have thin or no skins, a high proportion of water and sugar, and delicate cells that bruise and break under their own weight. They are among the most perishable of fruits, prone to the grey mould *Botrytis*, which spreads from fruit to fruit in a punnet within a day or two at room temperature. All of them are non-climacteric: they do not ripen or sweeten after picking, though they soften and may change colour. A berry is bought ripe and eaten soon after.

Their red, purple and blue pigments are anthocyanins, which change colour with acidity, turning redder in acid conditions and bluer, greyer or even greenish in alkaline ones, as in a batter with too much bicarbonate of soda.

## A short history

Most berries were gathered wild until recent centuries, and the cultivated forms are young. The large garden strawberry arose in France in the eighteenth century as a chance cross between two American species, the small, intensely flavoured Virginian strawberry and the large-fruited Chilean one, and it has since displaced the tiny wild strawberry of Europe almost entirely. The cultivated highbush blueberry is younger still, domesticated from the wild bushes of New Jersey in the early twentieth century by the botanist Frederick Coville and the grower Elizabeth White. Raspberries were grown in European gardens by the Middle Ages, while the blackberry was mostly gathered wild until the nineteenth century; the European blackberry, introduced to Australia in that century, has become one of the country's worst weeds. Where berries grow well, they have a traditional dish: the summer pudding and the strawberries and cream of England, the *kissel* of Russia, and in Australia the pavlova, piled with berries and passionfruit.

## Handling

Berries are refrigerated as soon as they are bought, in a single layer if possible, and are not washed until just before they are eaten, since moisture encourages mould. They are rinsed briefly in a colander and dried gently on paper towel; raspberries are better not washed at all if they are clean. Strawberries are hulled after washing, not before, so that water does not run into the cut. Mouldy fruit is removed at once. Frozen berries, which are picked ripe and frozen quickly, are good for cooking, baking and smoothies; they collapse when thawed and are not a substitute for fresh fruit eaten raw.

## In the kitchen

Berries are eaten fresh with cream, yoghurt or ice cream, on pavlova and in tarts. They are made into coulis, sauces and jams, baked into muffins, cakes and crumbles, and macerated with sugar, which draws out their juice to form a syrup. Strawberries and raspberries pair with each other and with cream, vanilla, chocolate, rose and balsamic vinegar; blueberries with lemon; blackberries with apple.

## Season

Berries are summer fruit in the south, but Australian growers now supply strawberries and blueberries for most of the year, from Queensland and northern New South Wales in the winter and spring and from Victoria, Tasmania and Western Australia in the summer.`,
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["fruit", "coulis", "jam-and-pectin", "freezing", "meringue", "ice-cream-and-frozen-desserts", "osmosis"],
    practice: [
      {
        name: "Macerated strawberries",
        serves: 4,
        shows:
          "Osmosis in a bowl. Sugar on the cut fruit draws out its juice, which dissolves the sugar into a bright syrup within the hour, while the berries soften only a little.",
        ingredients: ["500 g strawberries, hulled and halved or quartered", "2 tbsp caster sugar", "1 tbsp lemon juice", "thickened cream, to serve"],
        steps: [
          "Toss the strawberries with the sugar and the lemon juice in a bowl.",
          "Leave them at room temperature for 30 to 60 minutes, stirring once or twice, until the sugar has dissolved and the berries are sitting in a red syrup.",
          "Serve with the cream, or spoon over a pavlova, ice cream or shortcake. They are best within a couple of hours, after which the berries become soft.",
        ],
      },
    ],
  },
  {
    slug: "strawberry",
    kind: "ingredient",
    parent: "berries",
    name: "Strawberry",
    summary: "The most widely eaten of the berries, a sweet, aromatic red fruit grown in Australia almost year-round.",
    aka: ["strawberries"],
    body: `The modern garden strawberry, *Fragaria* × *ananassa*, is a recent fruit. It arose in eighteenth-century France from an accidental cross between two American species, the small, intensely flavoured Virginian strawberry and the large Chilean strawberry, and has been bred since for size, firmness and yield. The small wild or alpine strawberry of Europe, *F. vesca*, is a separate species with a stronger, more perfumed flavour.

## Character

A strawberry's flavour comes from a balance of sugar and acid and a complex aroma. As with all berries, the fruit does not sweeten after picking; it is ripe when it is red to the shoulders and fragrant. A strawberry with a white or green shoulder was picked early and will stay sour. Large berries are not necessarily better than small ones, and supermarket varieties are bred to travel; the best fruit is often from a farm gate or market.

## In the kitchen

Strawberries are hulled (the leafy calyx and the pale core beneath it removed with the tip of a small knife) after washing, not before, so that water does not enter the fruit. Sliced and sprinkled with sugar, they release juice within about 30 minutes. They are eaten with cream, on pavlova and in tarts, and made into jam, which needs added pectin or a high-pectin fruit because strawberries are low in it. A little black pepper or balsamic vinegar sharpens their flavour, an Italian habit.

## Buying and storing

Choose berries that are glossy, firm and evenly red, with fresh green calyxes, and check the bottom of the punnet for crushed or mouldy fruit. They keep for two or three days in the refrigerator, unwashed, and taste best brought back to room temperature.

## Season

South-east Queensland, from Caboolture and Wamuran to the Sunshine Coast, grows the winter and spring crop, from about June to October, and is the largest producing state. Victoria, Tasmania, South Australia and Western Australia supply the summer crop, from about October into autumn, at its height from December to March. Supply is greatest from about August to December, when the Queensland crop is at its height and the southern crops begin.`,
    substitutes: [{ slug: "raspberry", name: "Raspberry", note: "Softer and sharper" }],
    months: [8, 9, 10, 11, 12],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["berries", "jam-and-pectin", "osmosis", "meringue", "balsamic-vinegar"],
  },
  {
    slug: "raspberry",
    kind: "ingredient",
    parent: "berries",
    name: "Raspberry",
    summary: "A soft, hollow, sharply aromatic berry made of many small drupelets, the most fragile of the common berries.",
    aka: ["raspberries", "frozen raspberries"],
    body: `A ripe raspberry pulls away from its stalk to leave a hollow where its core, the receptacle, has stayed behind on the plant. The fruit of *Rubus idaeus*, which grows wild across Europe and northern Asia and has been cultivated since the Middle Ages, it is an aggregate fruit made up of dozens of tiny drupelets, each with its own small seed, clustered around that core. Red raspberries are the most common, with golden and black varieties also grown.

## Character

Raspberries have an intense, sweet-sour flavour with a distinctive perfume from the compound known as raspberry ketone. They are also the most fragile of the common berries: the drupelets crush under slight pressure, the hollow fruit collapses, and mould takes hold quickly. They keep at best for two days in the refrigerator.

## In the kitchen

Raspberries are eaten fresh, scattered over desserts, or folded into cream. Because they break down so readily, they make the best berry coulis: puréed raw with sugar and a little lemon juice and pressed through a sieve to remove the seeds. That sauce, poured over poached peaches and ice cream, is Escoffier's peach Melba. They are baked in friands and muffins, made into jam, which sets well because they are moderately high in pectin, and infused into vinegar. They pair with chocolate, almonds, rose, cream and peaches. Frozen raspberries are good for sauces and baking.

## Buying and storing

Look for dry, plump, evenly coloured fruit, and avoid punnets stained with juice, which indicates crushed or mouldy berries underneath. Raspberries are best not washed at all; if they must be, rinse them very gently just before use.

## Season

Australian raspberries are grown in Tasmania, Victoria's Yarra Valley and northern New South Wales. The main crop is in summer, from about December to March, with a second autumn crop from some varieties and winter fruit from the north.`,
    substitutes: [
      { slug: "blackberry", name: "Blackberry", note: "Darker, earthier and seedier" },
      { slug: "strawberry", name: "Strawberry", note: "Firmer and milder" },
    ],
    months: [12, 1, 2, 3],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["berries", "coulis", "jam-and-pectin", "chocolate", "peach"],
  },
  {
    slug: "blueberry",
    kind: "ingredient",
    parent: "berries",
    name: "Blueberry",
    summary: "A small, firm, dusky-blue berry with a sweet, mild flavour, the most robust and best-keeping of the berries.",
    aka: ["blueberries", "frozen blueberries"],
    body: `Blueberries are North American species of *Vaccinium*, the genus of the cranberry and the European bilberry. Wild blueberries were gathered by the indigenous peoples of North America for millennia, but the cultivated highbush blueberry was developed only in the early twentieth century in New Jersey. Australia has grown them commercially since the 1970s, and the Coffs Harbour district of northern New South Wales is now the centre of the industry.

## Character

The blueberry is a true berry with tiny, barely noticeable seeds. It has a firm, smooth skin covered with a pale, waxy bloom, and flesh that is greenish and mild, sweet and lightly acidic. The pigments are almost entirely in the skin. A good blueberry is plump and firm, uniform in its deep blue colour, and keeps its bloom; berries with a red or green tinge were picked unripe and will not improve.

## In the kitchen

Blueberries are eaten fresh, on cereal and yoghurt, and baked in muffins, pancakes, cakes and pies, where their firm skins keep them whole until they burst late in baking. In a batter with too much bicarbonate of soda the anthocyanin pigments that bleed from burst berries turn greenish-grey; a little acid, such as buttermilk or lemon, keeps them purple. Tossing them in flour before folding them into a batter helps keep them from sinking. They cook down into a jam or compote with lemon. Frozen blueberries perform almost as well as fresh in baking.

## Buying and storing

Blueberries keep better than other berries, up to two weeks in the refrigerator, unwashed. They freeze well spread on a tray before being bagged.

## Season

Australian blueberries are sold all year. The Coffs Harbour district picks from about June to December, most heavily in September and October, and Victoria and Tasmania supply the summer, so national supply is greatest from about September to December.`,
    substitutes: [{ slug: "raspberry", name: "Raspberry", note: "Softer and sharper, in baking" }],
    months: [9, 10, 11, 12],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["berries", "leaveners", "freezing", "batters"],
  },
  {
    slug: "blackberry",
    kind: "ingredient",
    parent: "berries",
    name: "Blackberry",
    summary: "A large, glossy black aggregate berry, rich and tart, that is both a cultivated fruit and one of Australia's worst weeds.",
    aka: ["blackberries", "bramble", "brambles", "boysenberry", "boysenberries", "loganberry", "loganberries"],
    body: `The blackberry is a group of closely related *Rubus* species, the genus of the raspberry, native to Europe, with others in North America. Like the raspberry it is an aggregate of drupelets, but the ripe fruit does not come away from its core, which is eaten with it, so a blackberry is solid rather than hollow. Hybrids of blackberry and raspberry include the boysenberry and the loganberry, larger, darker and more tart.

## In Australia

European blackberry, introduced in the nineteenth century, has become one of Australia's most serious environmental weeds and is listed as a Weed of National Significance. Its thorny thickets overrun creek lines, bushland and pasture across the south-east, and it is spread by birds and foxes that eat the fruit. Wild blackberries are gathered in late summer, but roadside and public plants are often sprayed with herbicide, and fruit should be picked only where it is known not to have been treated. Cultivated blackberries, often thornless varieties, are grown in Victoria and Tasmania and sold in punnets in summer.

## Character and use

A ripe blackberry is soft, glossy and black throughout, with a rich, winy, slightly earthy flavour, and is more tart and seedier than a raspberry. Under-ripe fruit, still red or purple, is sour. Blackberries are eaten fresh, but cooking shows them at their best: in blackberry and apple crumble or pie, the classic English combination, in jams and jellies, cordials and sauces for game. Their large seeds are sieved out of coulis and jelly.

## Storing

Blackberries are fragile, keeping only two or three days in the refrigerator, unwashed. They freeze well.

## Season

Wild and cultivated blackberries ripen from late December to March, and are at their best in January and February.`,
    substitutes: [{ slug: "raspberry", name: "Raspberry", note: "Sweeter and more delicate" }],
    months: [1, 2, 3],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["berries", "jam-and-pectin", "apple", "game-and-other-meats"],
  },
  {
    slug: "tropical-fruit",
    kind: "family",
    parent: "fruit",
    name: "Tropical fruit",
    summary: "The fruits of the tropics and subtropics grown in northern Australia: bananas, pineapples, passionfruit, papaya and avocado.",
    aka: ["tropical fruits"],
    body: `The tropical fruits are a group by climate rather than by botany: they come from plants of several unrelated families that grow where there is no frost and little seasonal cold. In Australia they are grown along the Queensland coast, from the Sunshine Coast north to the Atherton Tableland and Cape York, in northern New South Wales, in the Northern Territory, and in Western Australia around Kununurra in the Kimberley and Carnarvon. Because there is no winter to halt growth, many of them crop for much of the year.

## The members

The **banana** is the fruit of a giant herb, and the most widely eaten of all. The **pineapple** is the compound fruit of a bromeliad, formed from the fused fruits of a whole flower head. The **passionfruit** is the berry of a climbing vine, and the **papaya** of a fast-growing, short-lived tree. The **avocado**, a tree of the laurel family, is eaten as a vegetable but is botanically and in its ripening a fruit. The mango, a tropical stone fruit, is treated with the stone fruits, and the citrus fruits have their own family. Lychees, rambutans, custard apples and dragon fruit are also grown in the north.

## Ripening and cold

Bananas, papaya, avocados and mangoes are climacteric, ripening after harvest, and are usually sold firm to be ripened at home. The pineapple is non-climacteric and gains no sweetness after picking, so it is harvested ripe. Passionfruit, though climacteric, is gathered when ripe, often from the ground where it has fallen, and changes after that chiefly by drying.

As plants of warm climates, all of them are susceptible to chilling injury. Held below a threshold that lies, according to the fruit, somewhere between about 7 and 13 °C, they may develop dark skins, pitted or watery flesh and off-flavours, or fail to ripen at all. These fruits are ripened at room temperature and refrigerated, if at all, only once ripe and then briefly; the essay on ripening explains the injury.

## Enzymes

Pineapple contains the protein-digesting enzyme **bromelain** and papaya **papain**, and the kiwifruit and fig, among the fruits described elsewhere, have enzymes of the same kind. Raw, these fruits break down the proteins in gelatine, so a jelly made with them will not set, and in dairy they can turn cream or yoghurt bitter and thin. They also tenderise meat in a marinade, too readily if left long, when the surface turns mushy. Cooking destroys the enzymes, and tinned pineapple, which has been heated, sets in jelly.

## In the kitchen

Tropical fruits are eaten mostly fresh and in desserts, smoothies and fruit salads. In the cooking of South-East Asia, the Pacific and Latin America they are also cooked and used unripe: green papaya in Thai salad, plantain and green banana fried or boiled, pineapple in curries and sweet-and-sour dishes.`,
    groups: [
      { title: "Ripen on the bench", members: ["banana", "papaya", "avocado"] },
      { title: "Bought ripe", members: ["pineapple", "passionfruit"] },
    ],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["ripening", "fruit", "mango", "more-fruit", "gels-and-thickening", "marinades"],
  },
  {
    slug: "banana",
    kind: "ingredient",
    parent: "tropical-fruit",
    name: "Banana",
    summary: "The most widely eaten fruit in Australia, grown in north Queensland and ripened in the cities before sale.",
    aka: [
      "bananas",
      "cavendish banana",
      "cavendish bananas",
      "lady finger banana",
      "lady finger bananas",
      "lady fingers",
      "sugar banana",
      "plantain",
      "plantains",
    ],
    body: `What looks like a banana tree is a giant herb of the genus *Musa*, its "trunk" a column of tightly furled leaf stalks. Bananas are native to South-East Asia and New Guinea, where they were domesticated perhaps seven thousand years ago. The edible kinds are sterile hybrids, seedless and propagated by suckers, so every plant of a variety is genetically identical. Most Australian bananas are grown around Tully and Innisfail in far north Queensland, with smaller crops in northern New South Wales, at Carnarvon and Kununurra in Western Australia, and in the Northern Territory. Fresh bananas are not imported, for biosecurity, so every banana sold in Australia is grown here.

## A short history

From New Guinea and South-East Asia the banana spread through India, where it is used green and ripe, its flowers and leaves as well as its fruit, and to Africa, probably more than two thousand years ago; in East Africa cooking bananas became a staple food. Portuguese traders took it to the Atlantic islands and Spanish ones to the Caribbean in the sixteenth century. The banana of the international trade for the first half of the twentieth century was the Gros Michel, until a soil-borne fungus, Panama disease, destroyed the plantations of Central America and the industry replaced it with the resistant Cavendish. A new strain of the same disease, Tropical Race 4, which attacks the Cavendish as well, reached the Northern Territory in the 1990s and the north Queensland growing district in 2015, and is contained there by strict quarantine. Australians learned how much they depended on a single district in 2006, when Cyclone Larry destroyed most of the crop around Innisfail and the price of bananas rose for months to several times its usual level.

## Varieties

The **Cavendish** makes up the large majority of the Australian crop: a long, curved, mild, sweet banana that ripens evenly. The **Lady Finger** is smaller, thinner-skinned, sweeter and slightly tangy, with firmer flesh that browns more slowly when cut. Other kinds are occasionally sold, including the stubby, very sweet sugar banana and the starchy cooking bananas or **plantains** of Pacific and Latin American cooking, which are fried, boiled or roasted while still green.

## Ripening

Bananas are picked green and hard, full of starch. They are shipped to ripening rooms near the city markets, where they are warmed and exposed to ethylene, which triggers the climacteric. Over a few days nearly all their starch converts to sugar, the flesh softens and the skin turns yellow. As ripening continues the skin develops brown freckles, the sugar content peaks, and the aroma deepens.

## In the kitchen

Bananas are eaten raw and used in smoothies and desserts. Very ripe, heavily freckled or even black bananas, with the most sugar and aroma and the softest flesh, are best for banana bread, cakes and pancakes. Sliced bananas brown quickly once cut and are tossed in lemon or lime juice. Frozen ripe bananas, blended, have the texture of soft-serve ice cream. Plantains and green bananas are cooked like a starchy vegetable, peeled with a knife, since their skins cling, and fried, boiled or added to curries.

## Buying and storing

Bananas are bought at whatever stage suits the days ahead: green-tipped for later in the week, fully yellow for now. They ripen on the bench, away from other produce if it is not wanted ripe, and a bunch ripens faster in a paper bag. Bananas are among the fruits most sensitive to cold. Below about 13 °C their skins turn grey to black, and unripe fruit stops ripening and never recovers its flavour. A banana that is already ripe can be refrigerated for a few days to hold it; the skin blackens, but the flesh stays sound. Overripe bananas are peeled and frozen for baking.

## Season

Bananas are grown and sold throughout the year, with the fullest supply in summer and autumn.`,
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["tropical-fruit", "ripening", "leaveners", "freezing", "ice-cream-and-frozen-desserts"],
    practice: [
      {
        name: "Caramelised bananas",
        serves: 4,
        shows:
          "Choosing the stage of ripeness for the dish. Bananas that are fully yellow but not yet freckled hold their shape in the hot pan while their surfaces caramelise; overripe fruit would collapse.",
        ingredients: ["4 ripe bananas, peeled and halved lengthwise", "40 g butter", "50 g brown sugar", "2 tbsp lime juice", "vanilla ice cream, to serve"],
        steps: [
          "Melt the butter and the sugar together in a wide frying pan over a medium heat, stirring, for 1 to 2 minutes, until the sugar has dissolved and the mixture bubbles.",
          "Lay the bananas in the pan cut side down and cook for about 2 minutes, until golden underneath. Turn them carefully and cook for 1 minute more.",
          "Add the lime juice and swirl the pan to loosen the caramel into a sauce. Serve at once with ice cream.",
        ],
      },
    ],
  },
  {
    slug: "pineapple",
    kind: "ingredient",
    parent: "tropical-fruit",
    name: "Pineapple",
    summary: "A large, sweet and acid compound fruit of the bromeliad family that does not ripen after it is picked.",
    aka: ["pineapples", "tinned pineapple", "pineapple pieces", "pineapple juice"],
    body: `The pineapple, *Ananas comosus*, is a bromeliad native to the region of southern Brazil and Paraguay, domesticated by the indigenous peoples of South America and spread across the tropics by Europeans in the sixteenth century. It is a compound fruit: each of the scales on its skin, the *eyes*, marks a separate flower, and the flowers' fruits fuse around a fibrous central core into a single fleshy mass. In Australia pineapples are grown in Queensland, around Yeppoon and Rockhampton, on the Sunshine Coast and in the far north.

## Ripening

The pineapple is non-climacteric. It holds almost no starch at harvest, and its sugar is delivered from the plant in the final weeks on the stem, so once cut it does not sweeten. It may change colour and soften somewhat, but it will not improve. Pineapples are picked ripe, and the colour of the skin, which varies by variety, is a poor guide. A ripe pineapple smells sweet at its base, feels heavy for its size and has fresh, green leaves. The sweetness is concentrated at the base, which is the oldest part of the fruit.

## The enzyme

Raw pineapple contains bromelain, the protein-digesting enzyme described under tropical fruit, which stops gelatine setting and curdles dairy. In a marinade it tenderises meat, but left more than an hour or two it turns the surface pasty. It is also the cause of the stinging a quantity of fresh pineapple leaves in the mouth. Tinned pineapple, heated in the can, has none of these effects.

## In the kitchen

Pineapple is peeled by cutting off the top and base, standing it upright and slicing the skin away from top to bottom, then removing the remaining eyes with shallow diagonal cuts. It is eaten fresh, grilled or caramelised in a pan, in salsas with chilli and coriander, in curries, in sweet-and-sour dishes and with ham.

## Storing and season

A whole pineapple keeps a few days at room temperature or a week in the refrigerator; cut, it keeps three or four days refrigerated. Queensland pineapples are available all year. The main crop comes from north Queensland in summer, from about November to February, and a smaller winter crop from the south-east of the state.`,
    substitutes: [{ slug: "mango", name: "Mango", note: "In salsas, sweeter and less acid" }],
    months: [11, 12, 1, 2],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["tropical-fruit", "ripening", "gels-and-thickening", "ham", "marinades"],
  },
  {
    slug: "passionfruit",
    kind: "ingredient",
    parent: "tropical-fruit",
    name: "Passionfruit",
    summary: "The fruit of a South American vine, a hard shell filled with fragrant, sharp pulp and crunchy seeds.",
    aka: ["passion fruit", "passionfruits", "passionfruit pulp", "granadilla", "panama passionfruit"],
    body: `Passionfruit, *Passiflora edulis*, is the fruit of a vigorous climbing vine native to southern Brazil, Paraguay and northern Argentina. The name comes from the flower, whose parts sixteenth-century Spanish missionaries read as symbols of the Passion. The vine has been grown on back fences in Australia since the nineteenth century, and the fruit is a staple of Australian desserts, most famously spooned over pavlova.

## Kinds

The common **purple passionfruit** is about the size of an egg, with a hard, glossy, dark purple shell. Commercial vines are usually grafted varieties, such as Misty Gem and the Nellie Kelly of home gardens. The **Panama** types are larger, with red or purple skin, more pulp and a slightly milder flavour. The yellow passionfruit, *P. edulis* f. *flavicarpa*, is more acid and is grown in the tropics chiefly for juice. The **banana passionfruit**, a related species with a long, yellow fruit, has become a weed in parts of south-eastern Australia.

## Character

Inside the shell, each black seed is enclosed in a sac of yellow-orange, juicy, intensely aromatic pulp, sweet and sharply acid. Passionfruit is harvested ripe, commercially often gathered once it has fallen from the vine. Over the following days its shell, smooth and glossy at first, loses moisture and wrinkles; a lightly wrinkled passionfruit is still good to eat, but a badly shrivelled one has dried out inside.

## In the kitchen

The pulp is scooped out with a spoon and used as it is, seeds and all, on pavlova, ice cream and yoghurt, in passionfruit icing and in fruit salads. For a smooth curd, mousse or sauce it is warmed briefly and pressed through a sieve. Passionfruit pairs with mango, banana, coconut and cream, and gives sharpness to cocktails. The pulp freezes well in ice-cube trays.

## Buying and storing

Choose fruit that are heavy for their size. They keep a week or so at room temperature, and longer in the refrigerator once ripe.

## Season

Passionfruit are grown chiefly in Queensland, around Mareeba and Bundaberg, and in northern New South Wales, and are in the shops from about November to August. The vines crop in two flushes, in summer from about December to February and in winter from about June to August, and these are the months given here. September to November are the scarcest and dearest months.`,
    months: [12, 1, 2, 6, 7, 8],
    sources: [MCGEE_FRUIT, { work: "alexander" }, { work: "thesaurus" }],
    related: ["tropical-fruit", "meringue", "custards", "ice-cream-and-frozen-desserts"],
  },
  {
    slug: "papaya",
    kind: "ingredient",
    parent: "tropical-fruit",
    name: "Papaya",
    summary: "A soft, melon-like tropical fruit, sold in Australia as red-fleshed papaya and yellow-fleshed pawpaw, and used green as a vegetable.",
    aka: ["papayas", "pawpaw", "pawpaws", "papaw", "papaws", "red papaya", "green papaya", "yellow pawpaw"],
    body: `Spanish and Portuguese traders carried the papaya through the tropics from its home in southern Mexico and Central America, where it grows on a quick-growing, short-lived tree, *Carica papaya*. In Australia it is grown chiefly in north Queensland, around Innisfail and Mareeba.

## The names in Australia

Australians call the fruit by two names, and the distinction is a matter of variety. **Pawpaw** (or papaw) is the larger fruit with yellow flesh, a musky aroma and a milder sweetness. **Papaya** is the usual name for the red- or pink-fleshed varieties, smaller and pear-shaped, which are sweeter and have a more delicate flavour. Both belong to the same species. In North America, pawpaw is the name of an unrelated native fruit.

## Character

The fruit is a large berry with a thin skin, soft, smooth flesh and a central cavity filled with round black seeds in a gelatinous coating. It is climacteric and ripens after harvest, its skin turning from green to yellow-orange; a ripe papaya gives slightly to gentle pressure. The seeds are edible and have a peppery, mustard-like taste.

Papaya, particularly unripe fruit and its milky sap, contains the protein-digesting enzyme **papain**, which is extracted commercially as a meat tenderiser. Like the pineapple's bromelain, it prevents gelatine from setting and is destroyed by cooking.

## In the kitchen

Ripe papaya is eaten fresh, halved and seeded, with a squeeze of lime juice, which sharpens its sweetness and masks the slight musky note that some find unpleasant. It is used in fruit salads, smoothies and salsas. **Green papaya**, the unripe fruit, is a vegetable in South-East Asian cooking: shredded raw into the Thai salad *som tam*, with lime, fish sauce, chilli and peanuts, or cooked in soups and curries.

## Buying and storing

Choose fruit without dark bruises or soft, sunken spots. Unripe fruit ripens at room temperature in two to four days; once ripe it is refrigerated and eaten within a few days. Hard green fruit is the most sensitive to cold, and held for long below about 10 °C it suffers chilling injury, develops sunken patches and rots, and fails to ripen. Papaya is grown and sold all year.`,
    substitutes: [{ slug: "mango", name: "Mango", note: "Sweeter and more aromatic" }],
    sources: [MCGEE_FRUIT, { work: "alexander" }],
    related: ["tropical-fruit", "ripening", "lime", "marinades", "mortar-and-pestle"],
  },
  {
    slug: "avocado",
    kind: "ingredient",
    parent: "tropical-fruit",
    name: "Avocado",
    summary: "A rich, buttery fruit eaten as a vegetable, which ripens only after it has been picked.",
    aka: ["avocados", "avo", "avos", "hass avocado", "hass avocados", "shepard avocado", "shepard avocados"],
    body: `People in Mexico and Central America have eaten the avocado for some ten thousand years. It is the fruit of *Persea americana*, a tree of the laurel family. Its name comes, by way of Spanish, from the Nahuatl *ahuacatl*. Unlike almost all other fruits it stores fat rather than sugar, from around a tenth to a fifth or more of its weight according to the variety and how long it has hung, most of it monounsaturated, and it is eaten as a vegetable. Australian avocados are grown in Queensland, northern New South Wales, Western Australia, and the Riverland and Sunraysia districts.

## A short history

The Aztecs mashed avocado with chilli and tomato into *ahuacamolli*, from which the word *guacamole* comes, and the fruit was known to the Spanish from the sixteenth century, but it remained a local fruit of the tropical Americas for a long time after. Its modern history begins in California early in the twentieth century. The Hass variety grew from a seedling planted by Rudolph Hass, a postman, in his orchard at La Habra Heights; he patented it in 1935, and its thick, pebbled skin, which protects the fruit in transport and shows when it is ripe, eventually made it the avocado of world trade. Outside the Americas the avocado was long eaten in some places as a sweet, blended with milk and sugar in Indonesia and Vietnam, and in others as a salad vegetable. In Australia it was an unusual fruit until the second half of the twentieth century, and it has since become one of the commonest things on a café breakfast menu, mashed or sliced on toast.

## Varieties

**Hass** dominates world and Australian production: a pear-shaped fruit with a pebbly skin that turns from green to purple-black as it ripens, and rich, nutty, creamy flesh. **Shepard**, an Australian staple, has a smooth skin that stays green when ripe and firm, buttery flesh that browns more slowly than Hass when cut. Reed, a large round avocado, and Wurtz, a dwarf variety, are sold in smaller numbers.

## Ripening

Avocados do not ripen on the tree; something in the attached fruit inhibits it, and growers can leave mature fruit hanging for months as a form of storage. Once picked, the fruit is climacteric and softens over several days at room temperature. It is ripe when it gives to gentle pressure at the stem end; for Hass, the darkening skin also helps. Ripening is hastened by putting the fruit in a paper bag with a banana or an apple. Unripe avocados should not be refrigerated, since they may then fail to soften evenly and develop grey streaks; ripe ones keep two or three days in the refrigerator.

## In the kitchen

An avocado is halved lengthwise around its stone and twisted apart; the stone is removed with a spoon, or by tapping the heel of a knife into it and twisting. The cut flesh browns quickly through the action of the enzyme polyphenol oxidase, and is sprinkled with lemon or lime juice or covered closely with plastic film. Avocado is eaten raw, on toast, in salads and sushi, and mashed as guacamole. It does not take well to long cooking, which brings out bitterness, though it can be briefly grilled.

## Season

With Hass from May to February and Shepard from February to May, Australian avocados are available all year.`,
    sources: [{ work: "mcgee" }, { work: "alexander" }],
    related: ["tropical-fruit", "ripening", "lime", "fat", "sushi-rice", "mortar-and-pestle"],
    practice: [
      {
        name: "Guacamole",
        serves: 4,
        shows:
          "Polyphenol oxidase held back by acid and air kept out, and the avocado's fat used to carry flavour. The onion, chilli and coriander are crushed first so that their aromas are released into the base, the avocado is mashed into it coarsely, and the lime and a closely pressed film keep the colour.",
        ingredients: [
          "½ small white onion, finely chopped",
          "1 long green chilli, seeded and finely chopped",
          "3 tbsp coriander, chopped",
          "½ tsp salt",
          "2 ripe Hass avocados",
          "2 tbsp lime juice",
          "1 tomato, seeded and diced",
        ],
        steps: [
          "Pound the onion, the chilli, half the coriander and the salt in a mortar, or crush them with the side of a knife on the board, until they form a coarse, wet paste.",
          "Halve the avocados, remove the stones and scoop the flesh into the mortar or a bowl. Mash it into the paste with a fork or the pestle, leaving it chunky.",
          "Stir in the lime juice, the tomato and the remaining coriander, and taste for salt and lime.",
          "Serve at once, or press plastic film directly onto the surface and refrigerate for no more than an hour or two.",
        ],
      },
      {
        name: "Avocado on toast",
        serves: 2,
        shows:
          "A ripe avocado at its plainest. A fruit that gives to gentle pressure at the stem end mashes easily with a fork, and lemon both seasons it and slows its browning.",
        ingredients: [
          "1 ripe avocado",
          "1 tbsp lemon juice",
          "salt, to taste",
          "2 thick slices sourdough bread",
          "40 g feta, crumbled",
          "½ tsp chilli flakes",
          "1 tbsp extra virgin olive oil",
        ],
        steps: [
          "Toast the bread until crisp and well browned.",
          "Scoop the avocado into a bowl and crush it roughly with a fork with the lemon juice and a pinch of salt.",
          "Spread the avocado thickly on the toast, scatter with the feta and the chilli flakes, and finish with the oil.",
        ],
      },
    ],
  },
  {
    slug: "ripening",
    kind: "essay",
    name: "Ripening",
    summary:
      "How fruit turns from hard, sour and green to soft, sweet and fragrant, which fruits continue to ripen after picking, and how cold and ethylene affect them.",
    body: `Until its seeds are ready, a fruit discourages animals from eating it. Ripening is the coordinated set of changes that reverses this, turning a hard, sour, green and often astringent fruit into a soft, sweet, coloured and fragrant one. Beyond ripeness lies senescence, in which the tissue loses its integrity and the fruit becomes overripe, mealy or mushy, and finally rots. Much of a cook's handling of fruit consists of bringing it to ripeness at home and then slowing its decline long enough to eat it.

## What changes as fruit ripens

**Softening** comes from enzymes that act on the cell walls. Pectin, the material that cements neighbouring cells together, is partly dissolved, and the cellulose and hemicellulose framework of the walls is loosened. In fruits such as peaches and pears this produces a melting, juicy flesh; where the cell walls break down without the cells releasing their juice, the result is a dry, mealy texture, as in an overripe apple.

**Sweetness** has two sources. Some fruits, among them bananas, apples, pears, mangoes and kiwifruit, store starch while they grow and convert it to sugar as they ripen, so that their sugar content can rise markedly after harvest. Others, including stone fruit, berries, citrus, grapes, melons and pineapples, hold little or no starch at harvest, and all the sugar they will have is imported from the plant while they are attached to it. These fruits can soften and become more aromatic after picking, but they cannot become sweeter.

**Acidity** generally falls as fruit ripens, and the balance between sugar and acid shifts in favour of sugar. **Colour** changes as chlorophyll is broken down and carotenoids and anthocyanins are revealed or newly formed. **Aroma** develops late and quickly, often in the last days of ripening, as the fruit synthesises esters, aldehydes and other volatile compounds; it is often the most reliable indication that a fruit is ripe.

## Climacteric and non-climacteric fruit

How a fruit should be bought and kept depends largely on which of two classes it falls into.

**Climacteric** fruits undergo a sudden rise in respiration at the onset of ripening, the *climacteric*, accompanied by a burst of ethylene production. Ethylene is a simple gas that acts as a plant hormone: it triggers and coordinates the ripening changes, and because the fruit produces more ethylene in response to ethylene, the process, once begun, accelerates of itself. A climacteric fruit picked when mature but unripe will ripen fully off the plant. Apples, pears, quinces, bananas, avocados, mangoes, papaya, passionfruit, kiwifruit, tomatoes, and the stone fruits (peaches, nectarines, plums and apricots) are climacteric.

**Non-climacteric** fruits show no such surge and produce little ethylene. They ripen gradually, and only while attached to the plant; once picked, they change little except to deteriorate. Citrus, grapes, cherries, strawberries and other berries, pineapples, melons such as watermelon, and most capsicums are non-climacteric. They must be harvested ripe and bought ripe, since keeping them will not improve them.

Two climacteric fruits behave unusually. The **avocado** is climacteric but does not ripen on the tree, because a substance supplied by the tree inhibits ripening; it begins only once the fruit is picked. The **pear** ripens badly on the tree, becoming coarse and brown at the core, and is picked mature but hard to be ripened off it. Among stone fruit, the climacteric fruits gain no sugar after picking, because they have no starch to convert; what they gain is softness, juiciness and aroma, and a peach picked too early softens without ever tasting ripe.

## Ripening at home

A climacteric fruit is ripened at room temperature, out of direct sun, usually in two to five days. Ripening is hastened by enclosing the fruit in a paper bag, which concentrates its own ethylene while letting moisture escape, and further by adding a ripe banana or apple, both of which give off large amounts of the gas. A plastic bag traps moisture and encourages mould. Once ripe, the fruit is eaten or refrigerated to slow its further decline.

The same gas causes harm to produce that is not meant to ripen. Ethylene from apples, pears, bananas, avocados, stone fruit and tomatoes hastens the yellowing of broccoli, cucumbers, leafy greens and herbs, causes russet spotting on lettuce, makes carrots bitter, and encourages potatoes to sprout. These are stored apart, in a separate crisper drawer or bag.

## Cold and chilling injury

Cold slows respiration and ripening, and for most temperate produce the colder the better, down to about 0 °C. Produce from tropical and subtropical climates, which never evolved to withstand cold, is the exception. Held below a threshold that is typically between about 7 and 13 °C, though some temperate fruits are susceptible at lower temperatures, these fruits suffer **chilling injury**: their cell membranes are damaged, their metabolism is disrupted, and they develop symptoms that often appear only after they have been returned to room temperature. The symptoms include darkened or pitted skin, watery or discoloured flesh, loss of flavour, increased decay and a failure to ripen at all. The injury depends on both the temperature and the time; a short spell in the refrigerator usually does little damage, while a week or more can ruin the fruit.

Bananas are among the most sensitive, their skins turning grey to black below about 13 °C. Mangoes, depending on the variety, are injured below about 10 to 13 °C, and basil below about 12 °C, severely below 10 °C. Papaya, pineapples, passionfruit, unripe avocados and tomatoes are also susceptible, as are cucumbers, eggplants, capsicums, zucchini and green beans among the vegetables. Stone fruit suffers a particular form of chilling injury, sometimes called *internal breakdown* or *woolliness*: hard fruit held in the range of roughly 2 to 8 °C for some time ripens with dry, mealy flesh and browning near the stone. Commercially it is managed by holding the fruit very close to 0 °C or above about 10 °C, avoiding the damaging middle range in which most domestic refrigerators operate.

Ripe fruit is generally more tolerant than unripe. A ripe banana or avocado can be refrigerated for a few days with little harm to the flesh, though a banana's skin will darken.

## What to keep out of the refrigerator

In a household kitchen this comes down to a few rules. Climacteric fruits that are not yet ripe (stone fruit, pears, avocados, mangoes, bananas, papaya and tomatoes) are kept at room temperature until they are ripe. Tropical fruits and warm-season vegetables are kept out of the refrigerator altogether, or in its warmest part for short periods. Non-climacteric fruits that keep well at room temperature, such as citrus and pineapple, may be kept either way; berries and cherries, which do not ripen and spoil quickly, go into the refrigerator at once. Apples, unlike most climacteric fruits, keep their crispness far longer in the cold, and are refrigerated.

## Commercial ripening and storage

Much of the fruit sold in Australia has been managed after harvest. Bananas are picked green and ripened in rooms near the markets, where controlled warmth and ethylene bring a whole consignment to the same stage. Apples and pears are stored for months in *controlled atmosphere*, close to 0 °C with oxygen reduced to a few per cent and carbon dioxide raised, which slows their respiration almost to a standstill; some are also treated with 1-methylcyclopropene (1-MCP), a compound that blocks the fruit's response to ethylene and keeps it crisp. An apple picked in April can be sold in good condition the following summer, though one that has spent months in store may soften quickly once it is brought home and warmed.

## A short history

Growers made use of ethylene for centuries before anyone knew it existed. The figs of the ancient eastern Mediterranean were gashed on the tree to hasten their ripening, a wound that, as is now known, makes the fruit produce ethylene, and fruit was ripened in warm rooms and in closed stores alongside fruit already ripe. The gas itself was identified as active on plants in 1901, when the Russian botanist Dimitry Neljubow showed that ethylene in the coal gas used for street lighting was what distorted the growth of pea seedlings in his laboratory. In the 1920s growers in California found that the kerosene heaters used to colour their lemons worked through the ethylene in their fumes, and in 1934 the British plant physiologist Richard Gane showed that ripening fruit produces ethylene itself. The controlled-atmosphere stores and ripening rooms described above, and the household trick of the paper bag and the banana, all rest on that finding.`,
    sources: [MCGEE_PLANTS, { work: "alexander" }],
    related: ["fruit", "produce", "tropical-fruit", "stone-fruit", "apples-and-pears", "seasons", "banana", "avocado"],
    practice: [
      {
        name: "Pears poached in white wine",
        serves: 4,
        shows:
          "Fruit chosen at the right stage of ripening. A pear ripened off the tree until it just yields at the neck holds its shape in the syrup and turns tender and translucent; an underripe one stays hard and dry at the core, and a fully soft one falls apart.",
        ingredients: [
          "4 firm-ripe pears, such as Beurre Bosc, peeled with the stalk left on",
          "500 ml water",
          "250 ml dry white wine",
          "150 g caster sugar",
          "2 strips lemon zest",
          "1 vanilla bean, split",
          "1 tbsp lemon juice",
        ],
        steps: [
          "Put the water, the wine, the sugar, the lemon zest and the vanilla bean in a saucepan just large enough to hold the pears lying down. Bring to a simmer, stirring until the sugar has dissolved.",
          "Add the pears and the lemon juice and cover them with a round of baking paper laid on the surface, so that they stay submerged.",
          "Simmer very gently for 20 to 40 minutes, turning the pears once or twice, until a skewer slides easily into the thickest part. A riper pear takes less time.",
          "Leave the pears to cool in the syrup. To serve, lift them out and boil the syrup until it has reduced by about half, then spoon it over them.",
        ],
      },
      {
        name: "Roasted peaches with honey",
        serves: 4,
        shows:
          "A stone fruit, which gains no sugar after picking, given what it lacks. A peach bought firm softens and becomes fragrant on the bench but does not sweeten, and roasting it with honey supplies the sweetness while concentrating its flavour.",
        ingredients: ["4 peaches or nectarines, halved and stoned", "2 tbsp honey", "20 g butter", "2 sprigs thyme", "plain yoghurt, to serve"],
        steps: [
          "Ripen the peaches at room temperature for a day or two if they are hard, until they give a little at the shoulder and smell of peach.",
          "Heat the oven to 200 °C (180 °C fan). Lay the peaches cut side up in a baking dish, drizzle them with the honey, dot with the butter and scatter over the thyme leaves.",
          "Roast for 15 to 20 minutes, until the peaches are soft and juicy and their edges have begun to caramelise. Serve warm with the yoghurt and the juices from the dish.",
        ],
      },
    ],
  },
  {
    slug: "herbs",
    kind: "family",
    parent: "produce",
    name: "Herbs",
    summary: "The fragrant leaves of plants used in small amounts for flavour, divided by cooks into the tender soft herbs and the tough-leaved woody herbs.",
    aka: ["herb", "fresh herbs", "mixed fresh herbs", "soft herbs"],
    body: `Herbs are the leaves, and sometimes the stems, of plants used in small quantities for their aroma rather than as food in themselves. The distinction from spices is one of convention: herbs are generally the leafy green parts of plants, used fresh or dried, while spices are seeds, bark, roots, buds and fruits, usually dried. The same plant can supply both, as coriander gives a herb in its leaves and a spice in its seeds, and dill both its fronds and its seeds.

## Where the flavour comes from

A herb's aroma comes from essential oils, mixtures of volatile compounds held in specialised glands on the surface of the leaf or in channels within it. The plant produces them largely in defence, to deter insects and grazing animals and to resist infection. Most of the Mediterranean herbs, among them basil, mint, rosemary, thyme, oregano and sage, belong to the mint family, the Lamiaceae, and carry their oils in glandular hairs on the leaf surface, so that their scent rises as soon as the leaf is brushed. Parsley, coriander and dill belong to the carrot family, the Apiaceae, and carry their oils in internal canals. The oils are released by cutting, bruising and heat, and dissipate with time and heat, so the moment at which a herb is added largely determines its effect.

## A short history

Herbs were grown as medicines as much as flavourings for most of their history, and the herb gardens of medieval European monasteries supplied the infirmary and the kitchen alike. French classical cooking fixed two of the combinations still in use: the *bouquet garni* of parsley, thyme and bay, tied together and lifted out of a stock or braise, and the *fines herbes* of parsley, chives, tarragon and chervil, chopped finely and added at the last moment to omelettes and sauces. Elsewhere herbs are used in quantities that make them a vegetable in their own right. The *tabbouleh* of Lebanon is a salad of parsley with a little burghul, not the reverse; a Persian meal is served with a plate of fresh herbs, *sabzi khordan*, eaten by the handful; and in Vietnam and Thailand a basket of mint, coriander, Thai basil and other leaves accompanies noodle soups and rolls, to be torn in at the table.

## Soft and woody herbs

Cooks sort herbs into two groups by their structure, and the division corresponds closely to how they are used.

**Soft herbs**, among them parsley, coriander, basil, mint, dill, chives, tarragon and chervil, have tender leaves and stems, a high water content and volatile, delicate aromas. Most lose their freshness and colour quickly in heat, and are added at the end of cooking or used raw: torn over a finished dish, chopped into salads, salsas and dressings, or blended into sauces such as pesto and salsa verde. Parsley and coriander stems are also useful in the base of a dish.

**Woody herbs**, rosemary, thyme, oregano, sage and bay among them, are the evergreen shrubs of dry, sunny climates. Their leaves are tough, low in water and protected by waxy surfaces, and their aromatic compounds are more robust. They withstand and often benefit from long cooking, giving their flavour to roasts, braises, stews, stocks and marinades. They are usually added early, as whole sprigs that can be removed before serving, or finely chopped in small quantities. Used raw they can taste harsh.

A third group, the aromatic leaves of South and South-East Asian cooking (curry leaves, lemongrass, makrut lime leaves and Vietnamese mint), cuts across this division: some are tough and are cooked, others tender and used raw.

## Fresh and dried

Most woody herbs dry well, since the compounds that carry their flavour are stable and their leaves are already low in water; dried oregano and thyme are standard ingredients and in some dishes preferred. Most soft herbs dry poorly, losing their fresh, green notes, and dried parsley, basil or coriander bear little resemblance to fresh. Where a recipe gives fresh herbs, dried woody herbs are generally substituted at about a third of the quantity; dried soft herbs are a poor substitute in any quantity.

## Buying and storing

Herbs should be bright, perky and fragrant, without yellowing, black spots or slime. Soft herbs with stems, such as parsley, coriander, mint and dill, keep best stood in a glass of water in the refrigerator, loosely covered with a bag, like a bunch of flowers, or wrapped in damp paper towel in a container. Basil is the exception: it blackens in the cold, and is kept in water at room temperature. Woody herbs keep for a week or more wrapped in paper in the refrigerator. All herbs are kept away from ethylene-producing fruit. Most soft herbs freeze acceptably, chopped and covered with oil in ice-cube trays, for cooked dishes.

## The gear

A sharp knife matters more for herbs than for almost anything else. A blunt blade crushes the leaves instead of cutting them, so that their juices and oils are lost to the board and the cut edges blacken within minutes. The leaves should be dry when they are chopped, and a few passes of the knife are better than chopping them to a damp paste. A **salad spinner** washes and dries herbs and salad leaves and is worth its space for that reason. A **mortar and pestle** bruises herbs into pesto, salsa verde and the herb pastes of Thai cooking with a better texture than a blender gives, and grinds spices as well. The mezzaluna, a curved blade rocked over the board, and herb scissors with several blades each do one job that a knife does as well.

## Growing

Many cooks grow their own, which ensures freshness and a supply of the herbs that are expensive or hard to buy. In most Australian climates parsley, chives, mint, rosemary, thyme, oregano and bay grow readily all year; basil is a summer plant that dies with the first cold; coriander and dill run quickly to seed in summer heat and grow best in the cooler months.`,
    groups: [
      { title: "Soft", members: ["parsley", "coriander", "basil", "mint", "dill", "chives", "tarragon"] },
      { title: "Woody", members: ["rosemary", "thyme", "oregano", "bay-leaves", "sage"] },
      { title: "South and South-East Asian", members: ["vietnamese-mint", "curry-leaves", "lemongrass", "kaffir-lime-leaves"] },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "sfah" }],
    related: ["chiffonade", "bouquet-garni", "spices", "pairing-flavours", "pesto", "salsa-verde-and-chimichurri", "mortar-and-pestle"],
    practice: [
      {
        name: "Herb butter",
        serves: 8,
        shows:
          "Soft herbs kept raw and their aroma held in fat. The butter dissolves and protects the herbs' volatile oils, and a slice melting over hot food releases them at the table. Frozen, it keeps the herbs for months.",
        ingredients: [
          "125 g butter, softened",
          "2 tbsp flat-leaf parsley, finely chopped",
          "1 tbsp chives, finely chopped",
          "1 tbsp tarragon, finely chopped",
          "1 clove garlic, crushed",
          "1 tsp lemon juice",
          "¼ tsp salt",
        ],
        steps: [
          "Beat all the ingredients together with a wooden spoon until the herbs are evenly distributed.",
          "Spoon the butter onto a sheet of baking paper, roll it into a log about 3 cm across and twist the ends to seal it.",
          "Refrigerate for at least an hour, until firm. Slice it onto grilled steak, fish, corn or vegetables as they come off the heat. It keeps for a week in the refrigerator or two months in the freezer.",
        ],
      },
    ],
  },
  {
    slug: "parsley",
    kind: "ingredient",
    parent: "herbs",
    name: "Parsley",
    summary: "The most used herb of European cooking, in flat-leaf and curly forms, with a fresh, green, slightly peppery flavour.",
    aka: ["flat-leaf parsley", "flat leaf parsley", "italian parsley", "continental parsley", "curly parsley", "parsley leaves"],
    body: `Parsley, *Petroselinum crispum*, is a biennial of the carrot family native to the eastern Mediterranean. It is the most widely used herb in European and Middle Eastern cooking, valued less for a striking flavour than for a clean, green freshness that lightens rich food without dominating it.

## Kinds

**Flat-leaf parsley**, also sold as Italian or continental parsley, has broad, dark, flat leaves and a fuller, more robust flavour; it is the parsley most cooks now prefer. **Curly parsley**, with tightly crimped leaves, is milder and somewhat grassy, and was for decades the standard garnish; it is crisper and holds up well in tabbouleh, in which it is the principal ingredient, and in fried parsley. A third form, Hamburg or turnip-rooted parsley, is grown for its root.

## In the kitchen

Parsley is chopped and stirred through dishes at the end of cooking, scattered over finished food, and used in quantity in salads such as tabbouleh. It is the basis of a number of sauces and mixtures: salsa verde, chimichurri, gremolata (with lemon zest and garlic, for osso buco) and persillade (with garlic). The stems are more strongly flavoured than the leaves and are used in stocks, in the bouquet garni and in the soffritto that begins many Italian dishes. Its flavour is mild enough to be used by the handful rather than the spoonful.

Parsley is chopped with a sharp knife on a dry board. A blunt knife bruises the leaves, turns them dark and wet, and loses their aroma to the board.

## Buying and storing

Bunches should be bright green and crisp, without yellow leaves. Stood in a glass of water in the refrigerator under a loose bag, parsley keeps for a week or more. It dries poorly, but freezes well chopped, for use in cooked dishes. It is grown all year and has no marked season.`,
    substitutes: [
      { slug: "coriander", name: "Coriander", note: "A very different, stronger flavour; only where it suits the dish" },
      { name: "Chervil", note: "Milder, with a hint of aniseed" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "sfah" }],
    related: ["herbs", "bouquet-garni", "salsa-verde-and-chimichurri", "chiffonade", "garlic"],
  },
  {
    slug: "coriander",
    kind: "ingredient",
    parent: "herbs",
    name: "Coriander",
    summary: "A pungent soft herb of the carrot family whose leaves, stems and roots are used throughout Asian, Middle Eastern and Latin American cooking.",
    aka: ["cilantro", "coriander leaves", "fresh coriander", "coriander leaf", "coriander root", "coriander roots", "coriander stems", "chinese parsley"],
    body: `Probably no fresh herb is eaten more widely in the world than coriander, *Coriandrum sativum*, an annual of the carrot family from the eastern Mediterranean and western Asia. In Australia and Britain the name coriander serves for the whole plant; in North America the leaves are called cilantro, from the Spanish, and coriander means the seeds. The dried seed is a spice with a quite different, warm, citrus flavour, and has its own place among the spices.

## Character

The leaves have a strong, distinctive aroma, green, citrusy and pungent, from a group of aldehydes. A minority of people find it soapy or unpleasant, and studies have associated this perception in part with genetic variation in a smell receptor that detects some of those aldehydes. The roots and lower stems have a deeper, earthier version of the same flavour.

## In the kitchen

Coriander is used raw or added at the very end of cooking, since heat destroys most of its aroma. The leaves and tender upper stems are scattered over curries, soups such as pho and laksa, salads, tacos and salsas, and blended into chutneys and green sauces. In Thai cooking the roots are pounded with garlic, white pepper and other aromatics into curry pastes and marinades, where they are cooked; the stems are used the same way. Coriander pairs with lime, chilli, garlic, ginger, fish sauce, coconut and avocado.

## Buying and storing

Bunches with roots attached keep better and supply the roots for pastes; many Asian grocers sell them this way. The leaves wilt and yellow quickly. Stood in a glass of water in the refrigerator, loosely covered, coriander keeps for about a week. It does not dry well.

## Season

Coriander runs quickly to seed in hot weather and grows best in the cooler months, from autumn to spring. It is sold throughout the year.`,
    substitutes: [
      { slug: "parsley", name: "Flat-leaf parsley", note: "Fresh and green, without coriander's pungency" },
      { slug: "vietnamese-mint", name: "Vietnamese mint", note: "Hotter and more peppery, in South-East Asian dishes" },
    ],
    months: [4, 5, 6, 7, 8, 9, 10],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "lime", "coriander-seed", "curry-pastes-and-spice-pastes", "chillies-and-their-heat"],
  },
  {
    slug: "basil",
    kind: "ingredient",
    parent: "herbs",
    name: "Basil",
    summary: "A tender, sweet, aromatic summer herb of the mint family, the herb of pesto and of Thai stir-fries.",
    aka: ["sweet basil", "basil leaves", "genovese basil", "thai basil", "holy basil", "purple basil"],
    body: `Though it is now thought of as Italian, basil, *Ocimum basilicum*, is a tender annual of the mint family from tropical Asia, probably India, long cultivated around the Mediterranean. It needs heat, growing vigorously in summer and dying with the first frost, and it is harmed by cold at any stage, including in the refrigerator.

## Kinds

**Sweet basil**, and the large-leaved Genovese type grown for pesto, has a sweet aroma of clove and anise with a faint mint note, from a mixture of linalool, eugenol and methyl chavicol. **Thai basil**, a variety with purple stems, smaller leaves and purple flowers, has a stronger aniseed flavour and holds up better to heat. **Holy basil**, *O. tenuiflorum*, the Thai *kaphrao*, is a separate species with a peppery, clove-like flavour, used in stir-fries; it is sold mainly in Asian groceries. Purple, lemon and cinnamon basils are grown in gardens.

## In the kitchen

Sweet basil is used raw or added at the end of cooking, since long heat dulls its aroma. It is torn or sliced into a chiffonade rather than chopped finely, which bruises it and turns it black. It is the herb of the insalata caprese, of tomato sauce finished with a few leaves, and of pesto alla genovese, pounded with garlic, pine nuts, salt, parmesan and olive oil. Pesto blackens on exposure to air as the cut leaves oxidise, and is stored under a film of oil. Thai and holy basil are added by the handful to curries and stir-fries in the last moments of cooking.

## Buying and storing

Basil should be bright and perky, with no black spots. Unlike other herbs it is not refrigerated. Below about 12 °C its leaves suffer chilling injury, and in an ordinary refrigerator they brown and blacken within a day or two. Bunches are stood in a glass of water at room temperature, out of direct sun, where they keep for several days; a potted plant on the windowsill keeps longest.

## Season

Basil is at its best from December to March. Glasshouse basil is sold through the winter but is less aromatic.`,
    substitutes: [
      { slug: "mint", name: "Mint", note: "Cooler and sharper; in salads and with tomato" },
      { slug: "parsley", name: "Flat-leaf parsley", note: "In pesto, with a different flavour" },
    ],
    months: [12, 1, 2, 3],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "hazan" }],
    related: ["herbs", "chiffonade", "tomatoes", "pesto", "ripening"],
  },
  {
    slug: "mint",
    kind: "ingredient",
    parent: "herbs",
    name: "Mint",
    summary: "A cool, refreshing soft herb, chiefly spearmint, used raw in salads, sauces and drinks across many cuisines.",
    aka: ["mint leaves", "fresh mint", "spearmint", "peppermint", "garden mint", "common mint"],
    body: `A mint planted in the open garden soon overruns it, spreading by running roots, and gardeners learn to confine it to a pot. The mints are species of *Mentha*, perennials of the Lamiaceae, the family named for them, native across Europe, Asia and Africa, and they hybridise freely.

## Kinds

**Spearmint**, *Mentha spicata*, is the mint of the kitchen and the one sold as mint in Australian shops. Its aroma comes chiefly from carvone, and is sweet and fresh. **Peppermint**, *M.* × *piperita*, a hybrid of spearmint and water mint, contains a large proportion of menthol, which acts on the cold receptors of the mouth and gives a cooling sensation; it is used more in confectionery, teas and liqueurs than in savoury cooking. Apple mint, pineapple mint and chocolate mint are garden varieties. Vietnamese mint, despite its name, is not a mint, and has its own entry.

## In the kitchen

Mint is almost always used raw or added at the last moment. It is a principal herb in the cooking of the Middle East, Greece, India and South-East Asia: in tabbouleh and fattoush, in tzatziki and raita, in Vietnamese rice-paper rolls and salads with coriander and Vietnamese mint, in Thai larb, and in Moroccan tea. In British and Australian cooking it is paired with lamb, as mint sauce (chopped mint in vinegar and sugar) or jelly, and with peas and new potatoes. It also flavours fruit salads, syrups and drinks such as the mojito. Mint bruises and darkens readily, and is torn or sliced with a sharp knife just before use.

## Buying and storing

Bunches should be fresh and green, without wilting or black spots. Stood in water in the refrigerator under a loose bag, mint keeps for about a week. Dried mint, unlike most dried soft herbs, is widely used in Middle Eastern and Greek cooking and has a character of its own.

## Season

Mint grows most vigorously in the warm months and is at its best from late spring to early autumn, though it is sold all year.`,
    substitutes: [
      { slug: "basil", name: "Basil", note: "Sweeter, in salads" },
      { slug: "vietnamese-mint", name: "Vietnamese mint", note: "Hotter, in South-East Asian salads" },
    ],
    months: [11, 12, 1, 2, 3],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "lamb", "peas", "vietnamese-mint", "yoghurt-and-cultured-cream"],
  },
  {
    slug: "dill",
    kind: "ingredient",
    parent: "herbs",
    name: "Dill",
    summary: "A feathery soft herb of the carrot family with a fresh, faintly aniseed flavour, much used with fish, cucumber and potatoes.",
    aka: ["dill fronds", "dill weed", "fresh dill", "dill sprigs"],
    body: `An annual of the carrot family from western Asia and the eastern Mediterranean, dill, *Anethum graveolens*, gives the cook two things. Its leaves, the fine, threadlike fronds sometimes sold as dill weed, are used as a herb, and its seeds as a spice. It is the characteristic herb of Scandinavian, Russian, Eastern European, Greek and Iranian cooking, and is used widely in Vietnam, where it is cooked with fish in the dish *chả cá*.

## Character

Dill fronds have a fresh, green, slightly sweet flavour with a hint of anise and caraway, from carvone and a compound sometimes called dill ether. The seeds are stronger and more like caraway. The fronds lose much of their aroma when dried and when cooked for long, and are added at the end or used raw.

## In the kitchen

Dill is the classic herb for salmon and other oily fish: in gravlax, the Swedish salt-and-sugar cure, and with poached or smoked fish. It goes into cucumber salads, potato salads and tzatziki, is stirred with butter through new potatoes, and flavours sour cream and yoghurt sauces. The flowering heads and seeds go into dill pickles. In Greek cooking dill is used generously with spinach, broad beans and in spanakopita, and in Iranian cooking with rice and broad beans.

## Buying and storing

Dill wilts very quickly. It should be bought crisp and bright, and kept stood in water or wrapped in damp paper in the refrigerator, where it lasts only three or four days. It is snipped with scissors or chopped with a sharp knife just before use. Chopped dill freezes reasonably well.

## Season

Like coriander, dill runs to seed in hot weather and is at its best in the cooler months, from autumn to spring. It is sold all year.`,
    substitutes: [
      { name: "Fennel fronds", note: "A similar aniseed note" },
      { slug: "tarragon", name: "Tarragon", note: "Stronger aniseed; with fish and eggs" },
    ],
    months: [4, 5, 6, 7, 8, 9, 10],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "cucumber", "curing", "salmon", "quick-pickles"],
  },
  {
    slug: "chives",
    kind: "ingredient",
    parent: "herbs",
    name: "Chives",
    summary: "The thin, hollow leaves of a small allium, with a mild onion flavour, snipped raw over finished dishes.",
    aka: ["chive", "fresh chives", "garlic chives", "chinese chives", "garlic chive"],
    body: `The smallest of the culinary alliums, the onion family, chives, *Allium schoenoprasum*, are the one among them used purely as a herb. They are a hardy perennial native to Europe and Asia, forming clumps of slender, hollow, grass-like leaves topped in spring with round mauve flowers.

## Character

Chives have a delicate, fresh onion flavour, milder and greener than spring onion, from the same sulphur compounds that give the onion its pungency, released when the leaves are cut. Their flavour is fragile and is largely lost in cooking, so they are almost always used raw. The flowers are edible and have a stronger, peppery onion taste.

**Garlic chives**, *A. tuberosum*, also called Chinese chives, are a separate species with flat, broader leaves and a distinct garlic flavour. Unlike ordinary chives they are often cooked, in stir-fries, dumpling fillings, pad thai and omelettes; the flowering stems with their closed buds are also sold and stir-fried.

## In the kitchen

Chives are finely snipped with scissors or sliced with a very sharp knife, which cuts cleanly rather than crushing them, and scattered over dishes as they are served: on scrambled eggs and omelettes, potato salad, baked potatoes with sour cream, soups, and fish. They are stirred into soft cheese, butter and sauces such as a beurre blanc. With parsley, chervil and tarragon they make up the French *fines herbes*.

## Buying and storing

Chives should be bright green and firm, without slimy or yellow tips. They keep for about a week in the refrigerator wrapped in damp paper in a container or bag. They grow easily in a pot and can be cut repeatedly, most vigorously from spring to autumn; the plants die back somewhat in cold winters, though chives are sold all year.`,
    substitutes: [{ name: "Spring onion", note: "The green tops, finely sliced; stronger" }],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "alliums", "scrambled-eggs", "the-french-omelette", "beurre-blanc"],
  },
  {
    slug: "tarragon",
    kind: "ingredient",
    parent: "herbs",
    name: "Tarragon",
    summary: "A soft herb with a pronounced aniseed flavour, essential to French cooking and to béarnaise sauce.",
    aka: ["french tarragon", "fresh tarragon", "tarragon leaves"],
    body: `A perennial of the daisy family from Siberia and Central Asia, tarragon, *Artemisia dracunculus*, is above all a herb of French cooking, though it is also used in Russia, Georgia and Iran, and is one of the four herbs of the *fines herbes*, with parsley, chives and chervil.

## French and Russian tarragon

The herb exists in two forms that look alike but differ greatly in flavour. **French tarragon** has narrow, glossy, dark green leaves with a strong, sweet aniseed flavour, from estragole, and a slight numbing quality on the tongue. It rarely sets viable seed and is propagated from cuttings or root division. **Russian tarragon** grows readily from seed, is coarser and more vigorous, and has little flavour. Seed sold simply as tarragon is almost always Russian. The cook wants French tarragon, which is the kind sold in bunches by good greengrocers.

## In the kitchen

Tarragon is the herb that defines **béarnaise sauce**, in which it flavours the vinegar reduction and is added chopped at the end, and it is used with chicken, eggs, fish, mushrooms and in vinaigrettes. Tarragon vinegar, made by steeping sprigs in white wine vinegar, keeps the flavour for months. The herb is strong and is used sparingly; a little chopped tarragon in a salad of soft leaves is enough to scent it. It is added towards the end of cooking, though it holds its flavour better under heat than most soft herbs.

## Buying and storing

Tarragon is not always easy to find; it is sold in bunches by specialist greengrocers and grows well in a pot in a sunny position. It is kept wrapped in damp paper in the refrigerator for up to a week. Dried tarragon keeps some of its character and is acceptable in cooked dishes.

## Season

Tarragon is a summer herb that dies back in winter, and fresh tarragon is in best supply from late spring to early autumn.`,
    substitutes: [
      { slug: "dill", name: "Dill", note: "Milder aniseed" },
      { name: "Chervil", note: "Gentler, also anise-scented" },
    ],
    months: [11, 12, 1, 2, 3],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "escoffier" }],
    related: ["herbs", "hollandaise-and-bearnaise", "vinegars", "chicken", "the-french-omelette"],
  },
  {
    slug: "rosemary",
    kind: "ingredient",
    parent: "herbs",
    name: "Rosemary",
    summary: "A woody Mediterranean herb with needle-like leaves and a strong, resinous, pine-like aroma, cooked with lamb, potatoes and in breads.",
    aka: ["rosemary sprigs", "rosemary sprig", "fresh rosemary", "rosemary leaves", "dried rosemary"],
    body: `Rosemary, *Salvia rosmarinus* (until recently *Rosmarinus officinalis*), is an evergreen shrub of the mint family native to the dry, rocky coasts of the Mediterranean. It thrives in Australian gardens and in poor soils, and is used in Australia as a plant of remembrance on Anzac Day, a tradition linked to the wild rosemary that grew on the Gallipoli peninsula.

## Character

The leaves are narrow, leathery and needle-like, dark green above and silvery beneath, and carry a strong, resinous, piney aroma with notes of camphor and eucalyptus, from compounds including cineole, camphor and alpha-pinene. It is one of the most powerful herbs, and too much makes a dish bitter and medicinal.

## In the kitchen

Rosemary suits long cooking and strong flavours. Whole sprigs are roasted with lamb, pushed into slits in the meat with slivers of garlic, laid under a roasting chicken or pork, or tucked among potatoes and root vegetables; the needles are stripped from the stem and finely chopped for marinades, focaccia, breads and biscuits. A sprig dropped into a braise or a pot of white beans is removed before serving. Rosemary is fried briefly in olive oil to flavour it, and the stiff stems of mature plants serve as skewers. Raw rosemary is harsh, and is chopped very finely if it is to be eaten uncooked.

## Buying and storing

Rosemary keeps for one to two weeks wrapped in paper in the refrigerator, and dries well, though dried needles are hard and are best crumbled or ground. The plant is evergreen, and a bush in the garden supplies it all year.`,
    substitutes: [
      { slug: "thyme", name: "Thyme", note: "Milder, and works in most of the same dishes" },
      { name: "Dried rosemary", note: "A third of the quantity, crumbled fine" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "lamb-leg", "roasting", "making-bread", "potatoes"],
  },
  {
    slug: "thyme",
    kind: "ingredient",
    parent: "herbs",
    name: "Thyme",
    summary: "A small-leaved woody herb with a warm, earthy, savoury aroma, the most versatile of the herbs for long cooking.",
    aka: ["thyme sprigs", "thyme sprig", "fresh thyme", "thyme leaves", "dried thyme", "lemon thyme"],
    body: `On the dry hillsides of the western Mediterranean, garden thyme, *Thymus vulgaris*, grows wild as a small, woody, evergreen shrub of the mint family. There are many species and varieties of thyme, and their scents range widely, from the garden thyme of the kitchen to lemon thyme, caraway thyme and the creeping thymes grown between paving stones.

## Character

Garden thyme owes its warm, slightly sharp, savoury aroma mainly to thymol, the compound also found in oregano and ajwain, with carvacrol and other terpenes. **Lemon thyme**, *T.* × *citriodorus*, has a pronounced lemon scent from citral, and suits fish, chicken and desserts. Thyme's flavour is persistent and combines well with other aromatics, and it is the most generally useful of the woody herbs.

## In the kitchen

Thyme is a herb of slow cooking. Sprigs go into the bouquet garni with parsley stalks and bay, and so into stocks, soups, stews, braises and sauces throughout French cooking. It is scattered over roasting meats and vegetables, used in stuffings, marinades and pâtés, and rubbed into meat with garlic and olive oil. The tiny leaves are stripped from the stem by running the fingers down it from the top, against the direction of growth; tender tips can be used whole. Thyme is one of the herbs in the herbes de Provence blend and in the Middle Eastern za'atar, which in its traditional form is made with a related wild herb.

## Buying and storing

Fresh thyme keeps for a week or two wrapped in paper in the refrigerator. It dries very well, keeping much of its flavour, and dried thyme is a standard substitute in cooked dishes at about a third of the quantity of fresh. Thyme is evergreen, and fresh sprigs are sold all year.`,
    substitutes: [
      { slug: "oregano", name: "Oregano", note: "Stronger and more peppery" },
      { name: "Dried thyme", note: "A third of the quantity" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "pro-chef" }],
    related: ["herbs", "bouquet-garni", "braising", "stock", "marinades"],
  },
  {
    slug: "oregano",
    kind: "ingredient",
    parent: "herbs",
    name: "Oregano",
    summary: "A pungent woody herb of the Mediterranean, used fresh and, more often, dried, with tomato, lamb and on pizza.",
    aka: ["fresh oregano", "dried oregano", "greek oregano", "wild oregano", "rigani"],
    body: `Oregano is the name given to several species of *Origanum*, perennials of the mint family native to the Mediterranean and western Asia, chiefly *Origanum vulgare* and its subspecies. Marjoram, *O. majorana*, is a close relative with a sweeter, gentler flavour. A number of unrelated plants with a similar scent, including Mexican oregano, a verbena, are also sold under the name.

## Character

Oregano's sharp, warm, slightly bitter and peppery aroma comes mainly from carvacrol, with thymol, the compound of thyme. The strength varies considerably between plants: Greek oregano, *O. vulgare* subsp. *hirtum*, gathered wild in the mountains and dried on the stem as *rigani*, is pungent, while some ornamental garden oreganos have little flavour. Oregano is one of the few herbs that is often better dried than fresh: drying concentrates its flavour and mellows its sharper notes, and in Greek and southern Italian cooking it is used dried almost exclusively.

## In the kitchen

Oregano belongs with tomato, olive oil, garlic, lemon and lamb. Dried oregano is sprinkled on pizza, into tomato sauces, onto Greek salad and over lamb and potatoes roasted with lemon, and used in marinades for souvlaki and in Mexican chilli dishes. Fresh oregano is more pungent and is used sparingly, chopped into salsas and marinades or scattered over grilled vegetables and meats. Dried oregano is crumbled between the fingers as it is added, which releases its aroma.

## Buying and storing

Fresh oregano keeps a week in the refrigerator wrapped in damp paper. Dried oregano keeps its flavour for several months in a sealed jar away from light; Greek dried oregano sold in bunches on the stem is usually the most aromatic. The plant is a perennial, most vigorous in summer, and fresh oregano is sold all year.`,
    substitutes: [
      { name: "Marjoram", note: "Sweeter and milder" },
      { slug: "thyme", name: "Thyme", note: "Gentler, with a similar warmth" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "tomato-sauce", "lamb", "pizza-dough", "marinades"],
  },
  {
    slug: "bay-leaves",
    kind: "ingredient",
    parent: "herbs",
    name: "Bay leaves",
    summary: "The tough, aromatic leaves of the bay laurel, cooked whole in stocks, braises and sauces and removed before serving.",
    aka: ["bay leaf", "fresh bay leaves", "fresh bay leaf", "dried bay leaves", "dried bay leaf", "laurel leaves"],
    body: `Bay leaves wreathed the victors of ancient Greece and Rome. They come from the bay laurel, *Laurus nobilis*, an evergreen tree of the eastern Mediterranean. It grows easily in southern Australia, as a tree or a clipped shrub, and many cooks pick their bay leaves from their own garden.

## Character

The leaves are stiff, leathery and glossy, with an aroma that is herbal, slightly floral and eucalyptus-like, from cineole together with eugenol, linalool and other compounds. Fresh leaves are stronger and more pungent than dried, with a slightly bitter edge; dried leaves are milder and more rounded, and recipes generally assume dried unless they say otherwise. A dried leaf that has lost its green colour has lost most of its flavour.

Other leaves are sometimes called bay. The Indian bay leaf, *tejpat*, is from a cinnamon tree and has a cinnamon-clove flavour. The bay rum tree and the Californian bay are also different plants, the latter much stronger. The leaves of the cherry laurel, a common hedge plant, are poisonous and must not be confused with bay.

## In the kitchen

Bay is used whole, and its flavour emerges slowly. A leaf or two goes into stocks, soups, stews, braises, pot roasts and the poaching liquid for fish, into the milk infused for a béchamel, into marinades and pickling brines, and into rice dishes and custards. With thyme and parsley stalks it makes up the bouquet garni. The leaves are removed before serving, since they remain tough and their stiff edges can catch in the throat. One or two leaves are enough to flavour a dish for four to six; too many make it medicinal.

## Buying and storing

Dried bay leaves keep for six months to a year in a sealed jar away from light. Fresh leaves keep for a couple of weeks in the refrigerator and can be dried by laying them flat in a warm, airy place for a week or two. The tree is evergreen, and leaves can be picked from it in any month.`,
    substitutes: [{ slug: "thyme", name: "Thyme", note: "A sprig, in stocks and braises" }],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "larousse" }],
    related: ["herbs", "bouquet-garni", "stock", "the-mother-sauces", "custards"],
  },
  {
    slug: "sage",
    kind: "ingredient",
    parent: "herbs",
    name: "Sage",
    summary: "A woody herb with soft, grey-green leaves and a strong, slightly bitter, camphorous flavour, classically cooked with pork, veal and butter.",
    aka: ["sage leaves", "fresh sage", "dried sage"],
    body: `Sage takes its Latin name, *Salvia*, from *salvere*, to be well, a record of its long use as a medicine. Common sage, *Salvia officinalis*, is a small evergreen shrub of the mint family native to the northern Mediterranean. It has velvety, grey-green, oval leaves, and there are purple, golden and variegated forms with similar flavour.

## Character

Sage has a strong, warm, slightly bitter and musty aroma with notes of camphor and eucalyptus, from thujone, camphor and cineole. It is among the most assertive of the herbs and is used in small amounts; used raw or in excess it is harsh. Long cooking or frying in fat mellows it.

## In the kitchen

Sage is used with rich, fatty meats that it balances: pork and pork sausages, duck, goose and veal. It is the herb of sage and onion stuffing, of the Italian *saltimbocca* (veal with prosciutto and sage) and of calf's liver alla veneziana. Leaves fried in butter until crisp, which takes less than a minute, make *burro e salvia*, the classic dressing for ravioli and gnocchi, especially those filled with pumpkin. Whole leaves fried in olive oil until crisp are a garnish. It also flavours white beans cooked in the Tuscan manner, and stuffings for roast chicken and turkey.

## Buying and storing

Fresh sage keeps for a week or more wrapped in paper in the refrigerator. It dries well, though dried sage is mustier and stronger than fresh, and rubbed dried sage, crumbled to a fluffy powder, is used in stuffings. The plant is evergreen and can be picked all year; its new leaves in spring are the most tender.`,
    substitutes: [
      { slug: "rosemary", name: "Rosemary", note: "Sharper and more resinous" },
      { slug: "thyme", name: "Thyme", note: "Milder" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }, { work: "hazan" }],
    related: ["herbs", "pork", "butter", "pumpkin", "gnocchi"],
  },
  {
    slug: "vietnamese-mint",
    kind: "ingredient",
    parent: "herbs",
    name: "Vietnamese mint",
    summary: "A hot, peppery soft herb of the knotweed family, eaten raw in Vietnamese and Malaysian cooking and essential to laksa.",
    aka: ["rau ram", "laksa leaf", "laksa leaves", "vietnamese coriander", "hot mint", "daun kesum"],
    body: `Vietnamese mint, *Persicaria odorata*, is neither a mint nor a coriander, though it is sold under both names. It belongs to the knotweed family, the Polygonaceae, and is a tropical perennial with narrow, pointed leaves, often marked with a dark chevron, on jointed stems. In Vietnam it is *rau răm*; in Malaysia and Singapore it is *daun kesum*, and because it is the herb that finishes a bowl of laksa, it is also sold in Australia as laksa leaf.

## Character

The leaves have a sharp, hot, peppery flavour with a citrus, coriander-like aroma, from aliphatic aldehydes similar to those of coriander leaf, followed by a slight numbing of the tongue. It is stronger and more pungent than either mint or coriander.

## In the kitchen

Vietnamese mint is used raw, in quantity, as Vietnamese cooking uses its herbs. It is the herb of the Vietnamese chicken and cabbage salad, *gỏi gà*, appears among the herbs served with many rice-paper rolls and noodle dishes, and is eaten with *hột vịt lộn*, the fertilised duck egg. In Malaysian and Singaporean cooking it is shredded over laksa and used in *nasi ulam*, a rice salad of many herbs. It is added at the end, since cooking dulls it.

## Buying and storing

It is sold in bunches in Asian grocers and many greengrocers. It keeps for several days stood in water or wrapped in damp paper in the refrigerator, though like basil it can blacken in cold. It is very easily grown in a pot in a warm, damp position, and roots readily from a cutting placed in water.

## Season

Vietnamese mint grows vigorously in warm, wet weather and is at its best from late spring to autumn. It is sold throughout the year.`,
    substitutes: [
      { slug: "coriander", name: "Coriander", note: "With a few mint leaves; milder" },
      { slug: "mint", name: "Mint", note: "Cooler and without the heat" },
    ],
    months: [11, 12, 1, 2, 3, 4],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "coriander", "mint", "noodles", "rice-noodles"],
  },
  {
    slug: "curry-leaves",
    kind: "ingredient",
    parent: "herbs",
    name: "Curry leaves",
    summary: "The small, glossy, aromatic leaves of a South Asian tree, fried in oil to flavour the cooking of southern India and Sri Lanka.",
    aka: ["curry leaf", "fresh curry leaves", "curry leaf sprig", "kari leaves", "karuveppilai"],
    body: `The curry leaf tree, *Murraya koenigii*, is a small tree of the citrus family, the Rutaceae, native to India and Sri Lanka. The leaves grow as pairs of small, glossy, pointed leaflets on a central stem, and are sold as whole sprigs. They have nothing to do with curry powder, and are not related to the curry plant, a grey-leaved ornamental of the daisy family.

## Character

Fresh curry leaves have a complex, distinctive aroma, warm and nutty with notes of citrus and anise and a faint bitterness, which develops fully only when they are heated in fat. They are used fresh; dried leaves lose nearly all their flavour.

## In the kitchen

Curry leaves are characteristic of the cooking of southern India and Sri Lanka, and of the Malay and Indian cooking of Malaysia and Singapore. They are used in the *tadka* or *tempering*: whole leaves, stripped from the stem, are dropped into hot oil or ghee with mustard seeds, cumin, dried chillies and other spices, where they sputter and crisp in a few seconds, and the flavoured oil is poured over a dal, a sambar or a chutney, or used to begin a curry. They are also added to coconut curries, fish dishes, rice, upma and the spiced fried snacks of South India. The leaves are generally eaten, though some cooks remove them.

The leaves spit violently when they meet hot oil, particularly if wet, and should be added at arm's length and dried first.

## Buying and storing

Curry leaves are sold in Indian and Asian grocers and some greengrocers, on the stem. They keep a week or two in a sealed bag in the refrigerator and freeze well on the stem, losing little aroma; they can be added to the pan straight from the freezer. They are sold all year. The tree grows well in frost-free parts of Australia, including Sydney and Brisbane, and in pots further south.`,
    substitutes: [{ slug: "kaffir-lime-leaves", name: "Makrut lime leaves", note: "Different, but also a fragrant citrus-family leaf; use a few" }],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "toasting-and-blooming-spices", "lentils", "curry-pastes-and-spice-pastes", "ghee"],
  },
  {
    slug: "lemongrass",
    kind: "ingredient",
    parent: "herbs",
    name: "Lemongrass",
    summary: "A tropical grass whose pale lower stalk carries a fresh lemon scent, used in the curry pastes, soups and marinades of South-East Asia.",
    aka: ["lemon grass", "lemongrass stalk", "lemongrass stalks", "lemongrass stem", "lemongrass stems", "serai", "takrai"],
    body: `Sold in Australia as stalks, usually trimmed of their upper leaves, lemongrass, *Cymbopogon citratus*, is a tall, clumping tropical grass native to South and South-East Asia. It is grown throughout the tropics and in frost-free Australian gardens, where a clump planted from a supermarket stalk that has rooted in water will crop for years.

## Character

The scent is a clean, bright lemon without the acidity of the fruit, from citral, the compound that also scents lemon peel and lemon myrtle, with herbal and floral notes. The flavour is concentrated in the bulbous, pale lower part of the stalk, the bottom 10 to 15 centimetres; the green upper leaves are fibrous and have less flavour, but can be used to infuse a stock or a tea.

## In the kitchen

To prepare lemongrass, the root end and the green upper part are cut off and the tough outer layers peeled away to reveal the pale, tender core. For curry pastes, salads and marinades the core is sliced very thinly across and then pounded or blended, since it remains fibrous unless reduced to a fine paste or minced very finely. For soups, stocks and braises, such as the Thai *tom yum* and *tom kha*, the stalk is cut into lengths and bruised with the back of a knife or a pestle to release its oils, then simmered and left in the dish or removed before serving; these pieces are not eaten. Lemongrass is used throughout Thai, Vietnamese, Malaysian, Indonesian and Sri Lankan cooking, with galangal, chilli, makrut lime leaves, garlic, shallots and fish sauce, and also in desserts and syrups.

## Buying and storing

Stalks should be firm, heavy and pale, with a fresh lemon scent when scratched, not dry, wrinkled or brown. They keep for two to three weeks wrapped in the refrigerator and freeze well, whole or sliced. Jars of prepared lemongrass paste are convenient but lack freshness. Lemongrass grows most vigorously in summer and autumn and is sold all year.`,
    substitutes: [
      { slug: "lemon", name: "Lemon zest", note: "Strips of zest; sharper and less herbal" },
      { slug: "kaffir-lime-leaves", name: "Makrut lime leaves", note: "A different citrus aroma, in soups and curries" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "kaffir-lime-leaves", "curry-pastes-and-spice-pastes", "mortar-and-pestle", "ginger"],
  },
  {
    slug: "kaffir-lime-leaves",
    kind: "ingredient",
    parent: "herbs",
    name: "Makrut lime leaves",
    summary: "The fragrant double leaves of the makrut lime tree, used whole or finely shredded in Thai and South-East Asian cooking.",
    aka: ["makrut lime leaf", "makrut lime", "kaffir lime leaves", "kaffir lime leaf", "kaffir lime", "lime leaves", "lime leaf", "makrut leaves"],
    body: `The makrut lime, *Citrus hystrix*, is a small, thorny citrus tree native to South-East Asia, grown above all for its leaves. Its fruit is a small, knobbly green lime with little juice; its rind is used in Thai curry pastes. The plant has long been sold in English as kaffir lime, a name of uncertain origin, but because *kaffir* is an offensive racial slur in South Africa, the Thai name *makrut* has largely replaced it in Australian cookbooks and shops, and both are still seen on labels.

## Character

Each leaf appears as two leaflets joined end to end, giving a distinctive figure-of-eight or hourglass shape, glossy and dark green. The aroma is intense, a sharp, floral citrus quite unlike that of ordinary lime zest, from citronellal and related compounds. It is one of the defining flavours of Thai cooking.

## In the kitchen

Makrut lime leaves are used in two ways. Torn or bruised whole, with the tough central rib sometimes removed, they are simmered in soups such as *tom yum* and *tom kha*, in curries and in braises, where they flavour the liquid and are left in the dish but not eaten. Or they are rolled tightly and cut with a sharp knife into the finest possible threads, a fine chiffonade, and added raw to salads, fish cakes (*tod man pla*), stir-fries and as a garnish for curries; cut this way they are eaten. A few leaves are enough for a dish; their aroma is strong. The leaves are also infused in syrups and custards.

## Buying and storing

Fresh leaves are sold in packets or on small branches in Asian grocers and many supermarkets. They keep for a week or two in a bag in the refrigerator and freeze very well, keeping almost all their aroma, and can be used straight from the freezer. Dried leaves are much inferior. The leaves are sold all year, and the tree grows well in pots and in frost-free gardens.`,
    substitutes: [
      { slug: "lime", name: "Lime zest", note: "Finely grated; much less fragrant" },
      { slug: "lemongrass", name: "Lemongrass", note: "A different citrus note, in soups and curries" },
    ],
    sources: [MCGEE_HERBS, { work: "thesaurus" }],
    related: ["herbs", "lemongrass", "lime", "chiffonade", "curry-pastes-and-spice-pastes"],
  },
];
