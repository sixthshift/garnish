import type { Entry } from "../entry";

const summer = [12, 1, 2, 3] as const;

export const produce: readonly Entry[] = [
  {
    slug: "produce",
    kind: "family",
    name: "Fruit and vegetables",
    summary: "The edible parts of plants, which remain living tissue after harvest and are at their best when grown in season.",
    body: `Fruit and vegetables are the edible parts of plants. The kitchen divides them by use rather than by botany. Botanically a fruit is the structure that develops from the flower and carries the seeds, so tomatoes, capsicums, eggplants, cucumbers and pumpkins are all fruits. In cooking the word is reserved for those that are sweet and are usually eaten as they are or in desserts, and the rest are treated as vegetables. Vegetables proper come from every other part of the plant: roots such as carrots, tubers such as potatoes, bulbs such as onions, stems, leaves, and flowers such as broccoli and cauliflower.

## Composition

Most fresh produce is between 80 and 95 per cent water, held in plant cells under pressure. Each cell is enclosed by a wall of cellulose, hemicellulose and pectin, and it is the pressure of water against these walls that makes a fresh vegetable crisp. When produce loses water after harvest, the cells slacken and it becomes limp. Cooking softens it for a different reason. Heat breaks down the pectin that cements neighbouring cells together, and the cells begin to separate. Acid slows this breakdown and alkali hastens it, which is why vegetables cooked with tomato or wine stay firm for longer.

The flavour of produce comes from its sugars and acids, which register as taste, and from a large number of volatile compounds, which register as aroma. Many of these aromas form only as the fruit ripens or when the tissue is cut and enzymes mix with their substrates, as in a sliced onion or a crushed clove of garlic.

## After harvest

A harvested fruit or vegetable is still alive. It continues to respire, consuming its own sugars and releasing heat and water, and its quality declines as it does so. Sweet corn and peas, which respire rapidly, convert a large part of their sugar to starch within a day of picking at room temperature. Potatoes, onions and pumpkins, which are storage organs, respire slowly and keep for months.

Fruits divide into two groups by how they ripen. *Climacteric* fruits, among them tomatoes, bananas, avocados, mangoes, pears and stone fruit, continue to ripen after picking, prompted by the gas ethylene, which they produce themselves; they soften, sweeten and develop their aroma on the bench. *Non-climacteric* fruits, including citrus, grapes, strawberries, cherries and pineapple, do not improve once picked. They may soften, but they gain no sugar and should be bought ripe.

## Storage

Cold slows respiration, and most vegetables, leafy greens above all, keep best in the refrigerator at close to 0 °C with high humidity. Produce from warm climates is the exception. Tomatoes, eggplants, cucumbers, capsicums, basil and bananas suffer *chilling injury* below about 10 °C: their cell membranes are damaged, and they develop off flavours, pitting, a mealy texture or blackening, sometimes only after they have been returned to room temperature. Potatoes held in the refrigerator convert some of their starch to sugar, which makes them sweet and causes them to brown too quickly when fried. Onions, garlic and potatoes keep best in a cool, dark, dry place.

Ripening fruit gives off ethylene, which hastens the ripening and decline of produce stored near it. Leafy vegetables, cucumbers and broccoli in particular should be kept apart from bananas, apples and tomatoes.

## Season

Produce is at its best when it is grown outdoors in its natural season and sold close to where it was grown, since it can then be picked ripe and eaten soon after. Out of season it is grown under cover, held in storage or carried long distances, and fruit that must travel is picked before it is ripe. Australia's range of climates, from the tropical north to cool-temperate Tasmania, means that much produce is available all year, with northern growers supplying the southern cities through the winter. The seasons given in this library are the southern hemisphere's: summer is December to February, autumn March to May, winter June to August and spring September to November.`,
    sources: [{ work: "mcgee", where: "Chapter 5, Edible Plants: An Introduction to Fruits and Vegetables, Herbs and Spices" }, { work: "alexander" }],
    related: ["seasons"],
  },
  {
    slug: "tomatoes",
    kind: "family",
    parent: "produce",
    name: "Tomatoes",
    summary: "The fruit of a South American plant, grown in many varieties that differ chiefly in the proportion of flesh to juice and seed.",
    aka: ["tomato", "tomatoes"],
    body: `The tomato, *Solanum lycopersicum*, is the fruit of a plant native to western South America and a member of the nightshade family, which also includes the potato, the eggplant and the capsicum. It was domesticated in Mexico and reached Europe in the sixteenth century, but was not widely eaten in northern Europe until the nineteenth. Botanically it is a berry; in the kitchen it is treated as a vegetable.

## Structure

A tomato consists of an outer wall of firm flesh, the *pericarp*, divided into chambers by internal walls. Each chamber, or *locule*, holds the seeds suspended in a jelly. The varieties differ most in the proportion of these parts. Plum tomatoes such as the roma and San Marzano have thick walls, few chambers and little jelly, so they contain less water and cook down quickly into a thick sauce. Round slicing tomatoes have more chambers and more jelly and are juicier. Large beefsteak types such as the oxheart have dense flesh throughout. Small cherry tomatoes have a high proportion of skin and seed to flesh.

## Flavour

The taste of a tomato comes from the balance of its sugars, chiefly glucose and fructose, against its acids, chiefly citric and malic, together with a high level of glutamate, which gives it a savoury, *umami* quality unusual in a fruit. The jelly around the seeds is the most acidic part and contains much of the glutamate, so removing the seeds and jelly for the sake of texture also removes some of the flavour. Its aroma depends on several hundred volatile compounds, many of which form late in ripening and are lost in cold storage. Cooking drives off some of these fresh aromas and develops others, and long cooking concentrates the sugars and acids.

## Ripening and storage

The tomato is a climacteric fruit and continues to ripen after picking. Commercial tomatoes are usually picked at the *breaker* stage, when colour first shows at the blossom end, so that they survive handling, and they ripen in transit or on the shelf. A tomato ripened on the vine generally has more sugar and aroma, because it continues to draw on the plant until it is picked.

Tomatoes should be kept at room temperature, out of direct sun, until ripe. Below about 10 °C they suffer chilling injury: ripening stops, aroma compounds are lost, and the flesh becomes mealy. The damage is not reversed when the fruit is warmed again. A cut tomato, or one that is fully ripe and will not be used within a day, is better refrigerated than left to spoil, and should be brought back to room temperature before it is eaten.

## Season

Field-grown tomatoes in southern Australia are harvested from about December to April, and are at their best from mid-summer into early autumn. Through the winter the supply comes from field crops in northern Queensland and from glasshouses, which grow tomatoes, cherry tomatoes especially, throughout the year. Tinned tomatoes are picked and packed ripe in the main harvest, and out of season they often make a better sauce than fresh tomatoes that were picked green.

## Peeling and seeding

The skin of a tomato does not soften in cooking and separates into tough curls in a sauce. It is loosened by scoring a shallow cross in the base, immersing the tomato in boiling water for ten to thirty seconds, until the skin begins to lift at the cut, and then plunging it into iced water. A riper tomato needs less time. For a smooth sauce, the alternative is to cook the tomatoes whole and pass them through a food mill, which removes skin and seed together.`,
    groups: [
      { title: "For sauce", members: ["roma-tomato", "san-marzano-tomato"] },
      { title: "For eating raw", members: ["cherry-tomato", "oxheart-tomato", "heirloom-tomatoes"] },
    ],
    sources: [{ work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" }, { work: "alexander", where: "Tomatoes" }, { work: "thesaurus" }],
  },
  {
    slug: "roma-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Roma",
    summary: "An oval plum tomato with thick flesh and little seed or juice, the most common tomato for cooking in Australia.",
    aka: ["roma tomato", "roma tomatoes", "plum tomato", "plum tomatoes", "egg tomato", "egg tomatoes"],
    body: `The roma is the most widely grown plum tomato, a group of elongated varieties bred for cooking and processing. It is oval, about 7 to 8 centimetres long, and firm, with thick walls, two or three small seed chambers and comparatively little jelly. It is sold in Australia as roma, plum or egg tomato.

## In cooking

Because a roma contains less water than a round tomato, it reduces to a thick sauce in a shorter time, and with less loss of fresh aroma. Its firm flesh holds its shape when diced, which suits salsas and dishes in which the tomato should remain in pieces. It roasts well, and halved and dried slowly in a low oven at about 100 °C for several hours it concentrates into a semi-dried tomato. Raw, it is milder and less juicy than a slicing tomato, and it is not the best choice for a salad in which the tomato is the principal ingredient.

## Selection

A ripe roma is an even, deep red, feels heavy for its size and yields slightly to gentle pressure. Fruit that is pale or hard will ripen at room temperature in one to three days. Romas are among the tomatoes most often picked under-ripe for transport, and in winter they may lack flavour however long they are kept.

## Substitutes

San Marzano tomatoes are the traditional alternative in Italian sauces and are sweeter and less acidic. Out of season, tinned whole peeled tomatoes, which are usually plum varieties packed at full ripeness, generally make a better sauce than fresh romas.`,
    substitutes: [
      { slug: "san-marzano-tomato", name: "San Marzano", note: "Sweeter, the classic for Italian sauce" },
      { name: "Tinned whole tomatoes", note: "Better than fresh out of season" },
    ],
    months: summer,
    sources: [
      { work: "alexander", where: "Tomatoes" },
      { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" },
    ],
  },
  {
    slug: "san-marzano-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "San Marzano",
    summary: "A long Italian plum tomato, prized for sauce and bought mostly in tins.",
    aka: ["san marzano tomato", "san marzano tomatoes", "san marzano"],
    body: `San Marzano is a variety of plum tomato named for the town of San Marzano sul Sarno, south-east of Naples. It is longer, narrower and more pointed than a roma, with thin skin, dense flesh, few seeds and a sweet, only moderately acidic flavour. It is regarded in southern Italy as the standard tomato for sauce, and in particular for the sauce of the Neapolitan pizza.

## Designation

Tomatoes of this variety grown in the volcanic soils of the Sarno valley, in the provinces of Salerno, Naples and Avellino, may be sold under the protected designation *Pomodoro San Marzano dell'Agro Sarnese-Nocerino DOP*. The designation applies to whole or halved peeled tomatoes in tins or jars that carry the consortium's seal and a certification number. Tins labelled simply "San Marzano" without the designation contain the same variety grown elsewhere, or sometimes a similar plum tomato, and vary in quality.

## In cooking

San Marzano tomatoes break down readily into a smooth, sweet sauce. For a sauce with some texture, tinned tomatoes are crushed by hand or with a wooden spoon in the pan. Whole peeled tomatoes are preferable to diced: diced tomatoes are generally treated with calcium chloride, a firming agent that keeps the pieces intact and prevents them from breaking down fully in a sauce.

## Availability

Fresh San Marzano tomatoes are seldom sold in Australian shops. They are grown by home gardeners and some market growers and appear at farmers' markets from about January to March.`,
    substitutes: [{ slug: "roma-tomato", name: "Roma", note: "A little more acidic" }],
    months: [1, 2, 3],
    sources: [{ work: "alexander", where: "Tomatoes" }],
  },
  {
    slug: "cherry-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Cherry tomato",
    summary: "A small, thin-skinned tomato with more sugar than the larger varieties, eaten raw or roasted whole.",
    aka: ["cherry tomato", "cherry tomatoes", "grape tomato", "grape tomatoes", "cherry truss tomatoes"],
    body: `Cherry tomatoes are small round tomatoes, usually 2 to 3 centimetres across, in red, yellow, orange and near-black varieties. Grape tomatoes are a related oval type with slightly firmer flesh and a thicker skin. Both are generally higher in sugar and acid than larger tomatoes, and so more intense in flavour. They are grown in glasshouses throughout the year, and because they are less dependent on outdoor ripening than larger tomatoes, the glasshouse fruit is usually of reasonable quality in any season. Field-grown fruit is at its best from late spring to early autumn.

## In cooking

Cherry tomatoes are eaten raw, halved in salads, or cooked whole. Roasted at about 200 °C, they soften and split in fifteen to twenty minutes and their juices concentrate. In a hot frying pan with oil they blister and burst within a few minutes, and with garlic and the pasta's cooking water they form a quick sauce. Their high proportion of skin and seed to flesh makes them unsuitable for peeling or for a smooth sauce.

## Selection and storage

Good cherry tomatoes have taut, glossy skins and a distinct tomato smell at the stem. Those sold on the vine keep somewhat longer, though the vine contributes aroma rather than flavour to the fruit. Like all tomatoes, they should be kept at room temperature.`,
    months: [11, 12, 1, 2, 3],
    sources: [
      { work: "alexander", where: "Tomatoes" },
      { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" },
    ],
  },
  {
    slug: "oxheart-tomato",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Oxheart",
    summary: "A large, heart-shaped tomato with dense, meaty flesh, used for slicing.",
    aka: ["oxheart tomato", "oxheart tomatoes", "ox heart tomato", "bullsheart tomato"],
    body: `Oxhearts are large tomatoes, often 300 grams or more, broad at the shoulders and tapering to a point, frequently with ribbing near the stem. Their flesh is dense and fills most of the fruit, with small seed chambers and little juice. Colour ranges from pink to deep red. The name covers a group of old varieties rather than a single one, and most are open-pollinated heirlooms, and they are widely grown by home gardeners in Australia.

## In cooking

The oxheart is a slicing tomato. Its dense flesh holds together in thick slices for a sandwich or for a plate of tomato dressed with salt and olive oil, and it remains firm in a salad without flooding it with juice. The same low juice makes it suitable for a raw sauce, grated or finely chopped, for pasta or bruschetta. It can be cooked, but its qualities are less apparent once cooked.

## Selection

A ripe oxheart is heavy for its size, fragrant, and gives slightly at the shoulders. Irregular shapes, folds and small healed cracks around the stem are characteristic of the type and not a fault, though fruit with open or weeping cracks should be used the same day. Oxhearts bruise easily and are best bought ripe from a greengrocer or market and used within two or three days.`,
    substitutes: [{ slug: "heirloom-tomatoes", name: "Heirloom", note: "Any large slicing variety" }],
    months: summer,
    sources: [{ work: "alexander", where: "Tomatoes" }],
  },
  {
    slug: "heirloom-tomatoes",
    kind: "ingredient",
    parent: "tomatoes",
    name: "Heirloom",
    summary: "Old open-pollinated tomato varieties, grown for flavour rather than for yield or travel, in a wide range of colours and shapes.",
    aka: ["heirloom tomato", "heirloom tomatoes", "heritage tomatoes"],
    body: `An heirloom, or heritage, tomato is an old variety that is *open-pollinated*, meaning that seed saved from it grows into plants like the parent. Modern commercial tomatoes are mostly F1 hybrids, crosses of two parent lines bred for yield, uniformity, disease resistance and firmness in transport, whose seed does not breed true. Heirloom varieties have been kept by gardeners and seed savers, often for generations, and are selected chiefly for flavour. Many commercial varieties also carry a gene for uniform ripening that gives an even red colour but reduces the sugar the fruit develops; most heirlooms lack it.

Heirlooms occur in a wide range of colours, among them yellow, orange, green when ripe, striped, purple and near-black, and in shapes from small and round to large, flattened and deeply lobed. Each variety has its own balance of sweetness and acidity. Dark varieties such as Black Krim tend to be rich and low in acid; yellow and orange varieties are often mild and sweet.

## In cooking

Heirloom tomatoes are best eaten raw with little dressing, where the differences between varieties are apparent: sliced and arranged by colour with salt, olive oil and basil, or in a simple salad. Cooking reduces those differences, and there is little reason to use them in a sauce.

## Selection and storage

Heirlooms are soft, irregular and often cracked, and they do not travel or keep well. They should be bought ripe, kept at room temperature and eaten within one or two days. Ripeness is judged by smell and by slight give rather than by colour, since a green-when-ripe variety never turns red. They are most plentiful at farmers' markets from mid-summer into early autumn.`,
    substitutes: [{ slug: "oxheart-tomato", name: "Oxheart", note: "The easiest heirloom to find" }],
    months: [1, 2, 3],
    sources: [
      { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" },
      { work: "alexander", where: "Tomatoes" },
    ],
  },
];
