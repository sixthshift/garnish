import type { Entry } from "../entry";

const MCGEE5 = { work: "mcgee", where: "Chapter 5, Edible Plants: An Introduction to Fruits and Vegetables, Herbs and Spices" } as const;
const MCGEE6 = { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" } as const;
const MCGEE8 = { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" } as const;

const winter = [5, 6, 7, 8, 9] as const;
const summer = [12, 1, 2, 3, 4] as const;

export const vegetables: readonly Entry[] = [
  {
    slug: "plants-in-the-kitchen",
    kind: "essay",
    name: "Plants in the kitchen",
    summary: "How the structure and pigments of plant tissue respond to heat, water, acid and alkali, and what that means for cooking vegetables.",
    body: `A vegetable behaves in the pan in a quite different way from a piece of meat or fish. Animal flesh is built of protein fibres, which tighten and squeeze out moisture as they are heated. Plant tissue is built of cells enclosed in rigid walls of carbohydrate, and cooking does not tighten them but loosens them, so that a raw carrot that snaps becomes, given time, a carrot that can be crushed with a fork. The colours of plants are also chemically more fragile than those of meat, and they shift with heat and with the acidity of the cooking liquid in ways that can be predicted and, to some extent, controlled.

## The plant cell

Each cell of a vegetable is surrounded by a wall made of three main materials. **Cellulose** forms long, strong fibres that give the wall its framework. **Hemicelluloses** are shorter, branched carbohydrates that bind to the cellulose. **Pectin** is a gel-forming carbohydrate that fills the spaces in the wall and, in a layer between neighbouring cells, cements them together. Inside the wall, a thin membrane holds the cell's contents, which are mostly water, together with sugars, acids, salts, pigments and, in some vegetables, granules of starch. Much of the volume of a cell is taken up by a single large *vacuole*, a watery sac whose contents press outward against the wall.

That pressure, called **turgor**, is what makes a fresh vegetable crisp. A lettuce leaf or a stick of celery is stiff because each of its cells is inflated with water like a tyre, and the walls are held taut. When the vegetable loses water after harvest, the pressure falls and it becomes limp. Limp vegetables can often be partly revived by soaking them in cold water, which the cells take up again by osmosis, provided their membranes are still intact. Salting does the reverse: dissolved salt on the surface draws water out of the cells, and salted cucumber or cabbage softens and weeps.

Between the cells, many vegetables contain pockets of air. A raw potato, apple or eggplant contains a significant proportion of air by volume, and this is one reason why such vegetables absorb oil readily, and why some raw vegetables look pale and opaque compared with their cooked state.

## How heat softens vegetables

Heat damages the cell membranes first, at temperatures around 60 °C, and the cells lose their turgor. A vegetable that has been heated only this far is limp rather than tender, as anyone who has under-blanched green beans will recognise. Real softening comes later and is caused by changes in the walls. As the temperature approaches the boil, the pectin that cements the cells together begins to break down and dissolve, and some of the hemicelluloses dissolve with it. The cells come apart from one another, and the tissue becomes tender. Cellulose is scarcely affected by ordinary cooking, and the fibrous strings of celery or the skin of a pea survive long boiling.

The rate of softening depends on the temperature, and it is much slower below the boil. McGee notes that most vegetables need temperatures close to 100 °C to soften in a reasonable time. Steamed or boiled, they cook in minutes; the same vegetables in a slow cooker or a low oven take considerably longer. It also depends on the vegetable. Leaves, with thin walls and little structure, soften in a minute or two. Dense roots and stems, with thick walls and much pectin, may take half an hour or more.

## Vegetables that stay firm

Some vegetables soften slowly, or never fully soften, and some cooking conditions keep any vegetable firm.

**Acid** is the most familiar. The breakdown of pectin is slowed considerably in acidic conditions, and vegetables cooked in an acidic liquid hold their shape for far longer than the same vegetables in plain water. Onions in a tomato sauce, carrots in a braise with wine, and beans cooked with tomatoes or vinegar all remain noticeably firm, and a cook who wants a soft result adds the acid only once the vegetable has softened.

**Calcium** strengthens pectin by forming bridges between its long molecules. Hard water, which is rich in calcium and magnesium, keeps vegetables and dried beans firmer than soft water does. Manufacturers add calcium chloride to tinned diced tomatoes and to some tinned vegetables so that the pieces stay intact, and calcium-rich molasses keeps beans whole in a long-baked dish.

**Sugar** in quantity also slows softening, by strengthening the cell walls and drawing water from them. Fruit poached in a heavy syrup keeps its shape better than fruit poached in a light one.

**Precooking at a moderate temperature** firms vegetables in a way that persists after further cooking. Plant tissue contains an enzyme, pectin methylesterase, that is activated by temperatures of roughly 55 to 60 °C and alters the pectin so that calcium can bind to it more effectively. McGee describes the effect: potatoes, carrots and other vegetables held at this temperature for twenty to thirty minutes before they are cooked through remain intact even with long cooking. Commercial makers of potato salad and frozen chips use the principle, and so do some home cooks for chips and roast potatoes.

A few vegetables keep some crispness however long they are cooked. Water chestnuts, bamboo shoots and lotus root are the usual examples. Their cell walls are reinforced with phenolic compounds, such as ferulic acid, that bind the wall carbohydrates together and do not dissolve on heating.

## Alkali

Alkali has the opposite effect to acid. In alkaline conditions the hemicelluloses dissolve readily, and the pectin breaks down quickly, so vegetables cooked with bicarbonate of soda soften very fast and soon become mushy. A small amount of bicarbonate in the soaking or cooking water of dried chickpeas helps their skins soften, and it is a traditional addition when they are cooked for hummus. López-Alt uses a little bicarbonate in the water for parboiling potatoes before roasting, so that their surfaces break down into a starchy paste that becomes a thick crust in the oven. In larger amounts alkali also destroys vitamin C and thiamine and gives a soapy taste, and it has no place in the routine cooking of green vegetables.

## Starch in vegetables

Potatoes, sweet potatoes, parsnips, taro and other starchy vegetables carry granules of starch inside their cells. When these are heated in the presence of water, the granules absorb it and swell, a process called *gelatinisation*, and the starch changes from hard and chalky to soft. In a potato this takes place at around 60 to 70 °C. The swelling of the starch within the cells, together with the softening of the walls between them, determines the texture of the cooked vegetable, and the differences between floury and waxy potatoes are largely differences in how much starch their cells contain and how readily the cells separate.

Some starchy vegetables also contain enzymes that convert starch to sugar when warmed. In sweet potatoes the enzyme is active between roughly 60 and 75 °C, so a sweet potato baked slowly, passing gradually through that range, is markedly sweeter than one boiled or microwaved quickly.

## Green vegetables and chlorophyll

The green of leaves, stems and immature pods comes from **chlorophyll**, the pigment that captures light for photosynthesis. Its molecule has a single atom of magnesium at its centre, and it is this atom that is most vulnerable in cooking.

When a green vegetable is first dropped into boiling water, it becomes brighter. The heat expels the air from the spaces between its cells, and the tissue, no longer scattering light from countless tiny air pockets, becomes more translucent, so that the chlorophyll shows through more vividly. Within a few minutes, however, the colour begins to dull. Heat damages the cell membranes and releases the vegetable's own acids, and in the presence of acid the magnesium in the chlorophyll is replaced by hydrogen. The result is a related compound, *pheophytin*, which is olive-grey. The longer the cooking, the more complete the change. Green beans, broccoli and peas that are bright after three or four minutes are olive after ten.

The cook's methods for keeping green vegetables green all work by shortening the time the chlorophyll is hot and in contact with acid:

1. Cook in a large volume of fully boiling water, so that the temperature hardly drops when the vegetables go in, and the vegetable's acids are diluted.
2. Cook in small batches for the shortest time that gives the required texture, usually between two and five minutes.
3. Drain promptly and either serve at once or plunge the vegetables into iced water to stop the cooking, a process called *refreshing*.

Acidic dressings and sauces turn cooked green vegetables olive within minutes or hours, so lemon juice and vinegar are best added at the table. Alkali, by contrast, preserves a vivid green, because it neutralises the acid; a pinch of bicarbonate in the cooking water was once routine for that reason, but it softens the vegetable and damages its vitamins, and it has been abandoned by most cooks. Copper and zinc salts also fix the green colour, and the old practice of cooking green vegetables in unlined copper relied on this. Leaving the pot uncovered is also commonly advised, on the grounds that some of the volatile acid escapes with the steam, though the effect is modest. Steaming changes the colour in the same way as boiling, and since it does not dilute the vegetable's acids, greens steamed for long tend to dull sooner.

## Carotenoids

The yellow, orange and red of carrots, pumpkins, sweet potatoes, capsicums, tomatoes and apricots come from **carotenoids**, among them beta-carotene and lycopene. These pigments are soluble in fat but not in water, and they are stable to ordinary cooking. A carrot keeps its colour through long braising, and its pigment dissolves into butter or oil, so that a carrot soup finished with cream or a tomato sauce cooked in olive oil takes on a rich orange. Cooking and the presence of fat also make carotenoids easier for the body to absorb. Prolonged high heat and exposure to air will eventually fade them, as in vegetables dried in the sun, but ordinary cooking leaves them largely intact.

## Anthocyanins and anthoxanthins

The red, purple and blue of red cabbage, beetroot leaves, purple carrots, eggplant skin, red onion and many fruits and berries come from **anthocyanins**, a group of water-soluble pigments that change colour with acidity. They are red in acidic conditions, purple in neutral ones, and blue and then green or yellow as the conditions become alkaline. Red cabbage shredded into a slightly alkaline cooking water turns an unappetising blue-grey, and the traditional addition of vinegar, wine or sour apple to braised red cabbage keeps it a deep red. Blueberries in a batter leavened with too much bicarbonate turn green for the same reason. Because they are water-soluble, anthocyanins also leach readily into cooking liquid, and purple vegetables boiled for long fade and stain the water.

The related **anthoxanthins**, pale yellow or colourless, are found in cauliflower, onions, potatoes and white cabbage. In alkaline water they turn a creamy yellow, and with traces of iron or aluminium they can turn grey or brown. A little lemon juice or milk in the water is the classic means of keeping cauliflower white.

## Betalains

Beetroot, silverbeet stems and amaranth owe their colours to **betalains**, a separate group of pigments from the anthocyanins, found in only a few plant families. They are intensely coloured, red-purple or yellow, and water-soluble, and they bleed into anything that touches the cut vegetable, from a salad to a cutting board. Beetroot is usually cooked whole and unpeeled, either boiled or roasted in its skin, and peeled afterwards, so that as little pigment as possible escapes. Betalains are more stable in mildly acidic conditions, and a splash of vinegar helps beetroot keep its colour.

## Cut surfaces and browning

Many fruits and vegetables, among them potatoes, apples, avocados, eggplant and celeriac, turn brown within minutes of being cut. Cutting breaks the cells and allows an enzyme, *polyphenol oxidase*, to come into contact with phenolic compounds and with the oxygen in the air; the enzyme converts the phenolics into brown pigments. The reaction is slowed by cold, by acid, which inhibits the enzyme, and by keeping air away. Cut potatoes are held under cold water, cut apples and celeriac are dropped into water acidulated with lemon juice, and guacamole is covered closely with plastic film. Blanching destroys the enzyme altogether, and blanched vegetables do not brown in this way, which is one reason vegetables are blanched before they are frozen.

## Flavour from damage

Some of the strongest flavours in the vegetable kitchen are not present in the intact plant at all but form when its cells are broken. Onions, garlic, leeks and their relatives store odourless sulfur-containing precursors in one part of the cell and an enzyme in another, and cutting or crushing brings the two together to produce their pungent, tear-provoking compounds. Cabbage, mustard, horseradish, rocket and the other members of the cabbage family hold glucosinolates that an enzyme converts into sharp, sometimes peppery mustard oils. The finer a vegetable of either family is cut or crushed, the more of these compounds forms. Heating destroys the enzymes and converts many of the pungent compounds into milder, sweeter ones, and a long-cooked onion tastes sweet. Prolonged boiling of the cabbage family, on the other hand, breaks their sulfur compounds into hydrogen sulfide and similar substances, the smell of overcooked cabbage. The entries on alliums and brassicas take up how each is best cooked.

## Nutrients and cooking

Cooking both destroys and releases nutrients. Water-soluble vitamins, vitamin C and folate above all, leach into cooking water and are damaged by heat and by air, so vegetables boiled at length in much water lose more of them than vegetables steamed, microwaved or stir-fried briefly. Cooking also softens cell walls, makes carotenoids and some minerals easier to absorb, and inactivates some substances that interfere with digestion. Steaming and microwaving generally keep more of the water-soluble vitamins than boiling. When vegetables are boiled, a short time limits the loss, and a cooking liquid used in a soup or sauce keeps what has leached into it.

## A short history

The rules for cooking vegetables are much older than the chemistry that explains them. Cooks of the eighteenth and nineteenth centuries knew that green vegetables kept their colour best in plenty of fast-boiling water, and that a pinch of soda or a pan of unlined copper made the green brighter still. Copper was also put to the same use on a commercial scale: pickles and bottled peas were greened with copper salts, a practice that the chemist Frederick Accum denounced as poisonous in his treatise on the adulteration of food in 1820, and that later food laws prohibited. The opposite habit, of boiling vegetables for a long time until they were soft throughout, persisted in British and Australian home cooking well into the twentieth century.

The account of pectin, chlorophyll and the plant pigments given here was worked out by food scientists during the twentieth century, largely for the canning and freezing industries, and reached cooks with McGee's *On Food and Cooking*, first published in 1984. What it changed was less the methods themselves than the reasons for them, so that a cook can now say why acid keeps a bean firm or why a green vegetable dulls, and adjust accordingly.`,
    sources: [MCGEE5, MCGEE6, { work: "food-lab" }, { work: "cookwise" }],
    related: ["produce", "acid", "osmosis", "starch", "blanch", "refresh", "cooking-green-vegetables"],
    practice: [
      {
        name: "Green beans braised with tomato",
        serves: 4,
        shows:
          "Acid holding a vegetable firm, and the colour of chlorophyll given up on purpose. In the tomato the beans take three-quarters of an hour to soften, where in plain boiling water they would take five minutes, and they turn olive, which this dish, the Greek *fasolakia*, accepts for the sake of a soft, deeply flavoured bean.",
        ingredients: [
          "500 g green beans, trimmed",
          "80 ml olive oil",
          "1 brown onion, thinly sliced",
          "2 cloves garlic, thinly sliced",
          "400 g tinned crushed tomatoes",
          "125 ml water",
          "1 tsp salt",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Heat the oil in a wide saucepan with a lid over a medium heat and cook the onion for 8 to 10 minutes, until soft and translucent. Add the garlic and cook for a minute more.",
          "Add the tomatoes, the water and the salt and bring to a simmer. Add the beans and turn them in the sauce until they are coated.",
          "Cover and simmer gently for 40 to 50 minutes, stirring now and then, until the beans are soft throughout and have turned olive green. If the sauce dries out before they are soft, add a little more water.",
          "Uncover and simmer for a few minutes more if the sauce is thin, until it clings to the beans. Stir in the parsley and taste for salt. Serve warm or at room temperature.",
        ],
      },
      {
        name: "Beetroot roasted in its skin, with vinegar",
        serves: 4,
        shows:
          "Betalain pigments kept in the vegetable by cooking it whole and unpeeled, and kept bright by acid. The skin holds the colour in until the beetroot is cooked, and the vinegar, added while it is warm, keeps the cut surfaces a clear red-purple.",
        ingredients: ["6 beetroot, scrubbed, leaves trimmed to 2 cm", "2 tbsp water", "2 tbsp red wine vinegar", "2 tbsp olive oil", "salt, to taste"],
        steps: [
          "Heat the oven to 200 °C (180 °C fan). Put the beetroot in a small baking dish with the water, cover the dish tightly with foil and roast for 50 to 70 minutes, until a knife slides into the largest beetroot without resistance.",
          "Leave the beetroot until cool enough to handle, about 10 minutes, then rub off the skins with paper towel, wearing gloves if the stain is unwanted. Trim the tops and roots.",
          "Cut the beetroot into wedges, and while they are still warm dress them with the vinegar, the oil and salt. Leave for 15 minutes before serving so that they take up the dressing.",
        ],
      },
    ],
  },
  {
    slug: "potatoes-waxy-and-floury",
    kind: "essay",
    name: "Potatoes: waxy and floury",
    summary: "Why potatoes differ in texture when cooked, which varieties sold in Australia fall at each end of the range, and what each kind suits.",
    body: `Potatoes are sold in Australia under a dozen or more variety names, and in the past few decades increasingly under labels that describe a use instead, such as "mashing" or "roasting". Behind both lies a single distinction that explains most of how a potato behaves when it is cooked: whether its flesh is **floury**, cooking to a dry, light, crumbling texture, or **waxy**, cooking to a moist, dense, firm one. Cooks in North America use the words *mealy* and *waxy* for the same pair. Most varieties fall somewhere between the two, and those near the middle are sold as *all-rounders* or *all-purpose* potatoes.

## What makes the difference

A potato tuber is roughly four-fifths water. Most of the remainder, its *dry matter*, is starch, held as granules inside the cells of the flesh. The proportion varies considerably between varieties, and somewhat between crops of the same variety grown in different seasons and soils. Floury potatoes have the higher dry matter and starch content, and waxy potatoes the lower.

When a potato is cooked, the starch granules in each cell absorb water and swell, beginning at around 60 °C. At the same time the pectin that cements the cells together softens and begins to dissolve. In a floury potato, the cells are packed with starch, and as the granules swell they press out against the cell walls and push the cells apart. The cells separate cleanly from one another, each a small, dry, starch-filled sphere, and the cooked flesh is fluffy and crumbly. It absorbs butter, milk or cooking fat readily, because the separated cells leave room for it. In a waxy potato, the cells contain less starch, swell less and hold together. The flesh stays coherent and moist, and slices or chunks keep their shape even after long cooking.

Waxy potatoes also differ in other ways that are less important to the cook. They tend to have more sugar and more protein relative to starch, and the starch of some waxy varieties contains a somewhat higher proportion of amylopectin, the branched starch molecule that gelatinises into a cohesive paste. Young potatoes harvested before they are mature, sold as *new potatoes*, have not yet laid down their full store of starch and are waxy in character whatever their variety.

## Telling them apart

A potato cannot reliably be classed by its appearance. Floury potatoes are often, but not always, long and rough-skinned; waxy ones are often small with smooth, thin skins. Since starch is denser than the rest of the tuber, floury potatoes are denser than waxy ones, and the two can be sorted by density: in a strong salt brine, floury potatoes sink and waxy ones float, and the dividing line shifts with the strength of the brine. Cooks more often learn the varieties by name, or cut a raw potato and look at it. A floury potato tends to be drier and more matte on its cut surface, and leaves a white starchy residue on the knife; a waxy one looks glassy and moist.

## A short history

The potatoes of the Andes, where the plant was domesticated, range from waxy, yellow-fleshed kinds to dry, floury ones, and Andean cooks have long chosen between them by use. Europe received only a small part of that range in the sixteenth century, and most of the varieties now grown were bred in Europe and North America from the nineteenth century onwards. Different cuisines settled on different ends of the scale. French cooking has generally preferred firm, waxy potatoes for sautéed potatoes, gratins and the warm potato salad dressed with oil and vinegar, *pommes à l'huile*. British and Irish cooking preferred the floury potato for mash, roast potatoes and chips. In North America the floury Russet Burbank, which descends from a seedling selected by the plant breeder Luther Burbank in the 1870s, became the standard baking potato and the potato of the frozen chip industry. Australian cooking took its habits from Britain, and the floury and all-round potatoes, Sebago above all, were for many decades the common potatoes of the Australian market.

## Australian varieties

Australian greengrocers and supermarkets sell a fairly small number of varieties by name. Guides do not always agree where each one falls, and the account below says so where they differ.

At the floury end are **Russet Burbank**, the long, rough-skinned potato grown in Australia mainly for the chip industry and occasionally sold for baking, and **King Edward**, an old English variety with pink-blushed cream skin and white flesh, one of the best for mash and roast potatoes. **Sebago**, for many decades the standard brushed potato of the Australian market, sold with its soil still on it, is classed by some guides as floury and by others as an all-rounder; it mashes and roasts well and holds together reasonably when boiled. **Coliban**, a white, smooth-skinned variety bred in Australia and sold in large quantities as a washed potato, is similarly classed by some as floury and by others as all-purpose. **Pontiac**, red-skinned with white flesh, sits in the middle.

At the waxy end are **Kipfler**, a small, elongated, knobbly potato of German and Austrian origin with yellow flesh and a nutty flavour, the classic choice for potato salad; **Pink Fir Apple**, long and pink-skinned, similar in use; and **Nicola**, an oval yellow-fleshed variety with a smooth skin and a buttery flavour. **Dutch Cream**, large and yellow-fleshed, is rich and buttery and is generally classed as waxy, though it is also widely recommended for a dense, golden mash. **Desiree**, the familiar pink-skinned, yellow-fleshed potato, is called waxy in some guides and an all-rounder in others; in practice it holds its shape when boiled and also roasts well. Tasmania's **Pink Eye**, a small, waxy, seasonal potato with purple markings around its eyes, is prized there in summer as a new potato.

Supermarket potatoes sold by use rather than variety are usually one of these: a washed white potato labelled for mashing is commonly a Coliban or a similar variety, and a pack labelled for salads is usually a waxy type such as Nicola or Kipfler. Small potatoes of any waxy variety are sold as *chats*.

## What each kind suits

**Floury potatoes** suit any dish in which the potato should be light, dry and absorbent. They make the fluffiest mash, the best baked potatoes, roast potatoes with a crisp crust and a soft, crumbly interior, and chips that are crisp outside and fluffy within. Their dryness also suits gnocchi, which need as little water in the dough as possible, so that little flour is needed to bind it. Because they break up readily, floury potatoes thicken soups and stews in which they are cooked, which is useful in a potato and leek soup but unwelcome where the pieces are meant to stay whole. Boiled, they tend to fall apart at the edges before the centre is cooked; they are better steamed, or boiled gently in their skins.

**Waxy potatoes** suit dishes in which the potato should keep its shape. They make the best potato salad, since they absorb dressing without crumbling, and they suit gratins and layered dishes, braises, curries, soups with chunks of potato, and potatoes boiled and served whole with butter and herbs. Sliced and pan-fried, they brown well and hold together. They make a dense, almost creamy mash, the style of Joël Robuchon's celebrated purée, made with the small, firm La Ratte and a great deal of butter, but they turn gluey quickly if overworked. They are less suited to baking whole, where their flesh stays heavy, and they make chips that are crisp but dense and liable to brown too quickly because of their higher sugar.

**All-rounders** such as Desiree, Sebago, Coliban and Pontiac do most things adequately and serve the household that keeps one kind of potato for every purpose.

## The gear

A large saucepan and a sharp peeler are all most potato cooking requires. For mash, a **potato ricer**, which forces the cooked potato through a perforated plate, gives the smoothest result with the least damage to the cells; it is also useful for squeezing the water out of cooked spinach and for preparing potato for gnocchi. A **food mill**, a sieve with a turning blade, does the same work as a ricer and also purées tomatoes and soups while holding back skins and seeds, so it earns its place in more kitchens than the ricer does. A hand masher is adequate where a perfectly smooth mash is not required. A food processor or blender is unsuitable for potato in any form, because its blades rupture the cells.

For roast potatoes, a heavy roasting tin or rimmed baking tray that does not buckle in a hot oven holds the fat at a steady temperature and browns the potatoes evenly. For chips, the requirements are those of deep frying generally: a heavy, deep pot and a thermometer.

## Mash and gluey potatoes

When a cooked potato is mashed, its cells are separated from one another. If they are also broken open, the gelatinised starch inside escapes and forms a sticky paste, and the mash becomes gluey. Floury potatoes, whose cells separate readily, are more forgiving than waxy ones, but either can be ruined by a food processor or blender, whose blades rupture the cells. A ricer or a food mill, which presses the cells apart without breaking them, gives the smoothest mash, and a hand masher the next best. The potatoes are mashed while hot, when the cells separate most easily, and the butter is generally worked in before the milk, so that the fat coats the starch and limits its gluiness.

## Storage

Potatoes keep best in a cool, dark, well-ventilated place, ideally between about 7 and 10 °C. In the refrigerator, below about 6 °C, they convert some of their starch to sugar, a change known as *cold-induced sweetening*. The potatoes taste sweet, and when fried or roasted they brown too fast and too darkly; the extra sugar also increases the formation of acrylamide, a compound of concern in very browned starchy foods, and Food Standards Australia New Zealand advises against storing potatoes in the refrigerator for this reason. The British Food Standards Agency has since relaxed the same advice, after a study found that household refrigeration made little practical difference to acrylamide. Potatoes that have been chilled recover some of their quality if left at room temperature for a few days.

Exposed to light, potatoes turn green under the skin. The green is chlorophyll and is harmless in itself, but it marks the conditions in which the tuber also produces *glycoalkaloids*, chiefly solanine, bitter compounds that are toxic in quantity. Green patches and any sprouts should be cut away generously, and a potato that is green throughout or tastes bitter should be discarded.`,
    sources: [MCGEE6, { work: "alexander" }, { work: "food-lab" }, { work: "fsanz" }],
    related: ["potatoes", "starch", "roasting-vegetables", "plants-in-the-kitchen", "boiling-and-simmering", "gnocchi", "deep-frying"],
    practice: [
      {
        name: "Mashed potatoes",
        serves: 6,
        shows:
          "A floury potato's cells separating cleanly. The potatoes are dried before they are riced, the butter goes in before the milk to coat the starch, and the mash is stirred only until smooth, so that it stays light rather than gluey.",
        ingredients: [
          "1.2 kg floury potatoes, such as King Edward or Sebago, peeled and cut into 5 cm pieces",
          "1 tbsp salt",
          "100 g butter, cubed",
          "200 ml milk",
          "salt, to taste",
        ],
        steps: [
          "Put the potatoes in a large saucepan, cover them with cold water by about 3 cm and add the salt. Bring to the boil, then lower the heat and simmer gently for 15 to 20 minutes, until a knife slides into a piece without resistance and the edges are beginning to crumble.",
          "Warm the milk in a small saucepan. Drain the potatoes well and return them to the empty pan over a low heat for a minute or two, shaking the pan, until the surface water has steamed away.",
          "Pass the potatoes through a ricer or a food mill back into the pan, or mash them with a hand masher until no lumps remain.",
          "Stir in the butter with a wooden spoon until it has been absorbed, then add the warm milk a little at a time until the mash is as soft as you want it. Stir no more than is needed. Taste for salt and serve hot.",
        ],
      },
      {
        name: "Roast potatoes",
        serves: 6,
        shows:
          "A floury potato's surface turned into a crust. Parboiling in slightly alkaline water and shaking the drained potatoes breaks their surface into a starchy paste, which fries in the hot fat into a thick, crisp shell around a soft interior.",
        ingredients: [
          "1.5 kg floury potatoes, peeled and cut into 5 cm pieces",
          "2 l water",
          "1 tbsp salt",
          "½ tsp bicarbonate of soda",
          "100 g duck fat",
          "4 sprigs rosemary",
          "salt, to taste",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan). Put the duck fat in a heavy roasting tin and put the tin in the oven to heat.",
          "Bring the water, the salt and the bicarbonate of soda to the boil in a large saucepan. Add the potatoes and simmer for about 10 minutes, until a knife meets little resistance at the edge of a piece but the centre is still firm.",
          "Drain the potatoes and leave them in the colander for 2 or 3 minutes for the steam to escape. Shake the colander firmly a few times, until the edges of the potatoes are roughened and coated in a starchy paste.",
          "Take the hot tin from the oven, add the potatoes carefully, since the fat will spit, and turn them to coat them. Spread them out so that they do not touch.",
          "Roast for 20 minutes, then turn each piece and roast for a further 20 to 30 minutes, turning once more, until they are deep golden and crisp all over. Add the rosemary for the last 10 minutes. Season with salt and serve at once.",
        ],
      },
      {
        name: "Kipfler potato salad",
        serves: 4,
        shows:
          "A waxy potato holding its shape. Sliced while warm, the kipflers stay whole and take up the dressing, where a floury potato would crumble into it.",
        ingredients: [
          "1 kg kipfler potatoes, scrubbed",
          "1 tbsp salt",
          "2 tbsp white wine vinegar",
          "1 tsp Dijon mustard",
          "60 ml olive oil",
          "1 shallot, finely chopped",
          "2 tbsp chives, finely chopped",
          "2 tbsp flat-leaf parsley, chopped",
          "salt, to taste",
        ],
        steps: [
          "Put the potatoes in a saucepan, cover them with cold water and add the salt. Bring to the boil and simmer gently for 12 to 18 minutes, until a knife slides into the largest potato without resistance.",
          "While they cook, whisk the vinegar, the mustard, the oil and the shallot together with a pinch of salt.",
          "Drain the potatoes. While they are still warm, cut them into thick slices, peeling them first if you prefer, and toss them gently with the dressing. Leave for 15 minutes for the potatoes to absorb it.",
          "Fold in the chives and parsley and taste for salt. Serve warm or at room temperature.",
        ],
      },
    ],
  },
  {
    slug: "chillies-and-their-heat",
    kind: "essay",
    name: "Chillies and their heat",
    summary: "What makes a chilli hot, how that heat is measured, where in the fruit it sits, and how a cook controls it in the dish and in the mouth.",
    body: `Chillies are the fruits of plants of the genus *Capsicum*, native to the tropical Americas and cultivated there for several thousand years before Columbus encountered them in the Caribbean. Spanish and Portuguese traders carried them across the world in the sixteenth century, and within a few generations they had become central to the cooking of India, Thailand, Sichuan, Korea and much of Africa. The sweet capsicum belongs to the same species as most of the hot varieties, and the difference between them lies almost entirely in one group of compounds.

## The species

Five species are cultivated. *Capsicum annuum* is by far the most widely grown and includes the capsicum, the jalapeño, the cayenne, the long red chillies of Australian greengrocers, paprika peppers and most dried chillies. *Capsicum frutescens* includes the tabasco pepper and, by most classifications, many of the small, fierce bird's eye chillies of Southeast Asia. *Capsicum chinense*, despite its name a species of the Caribbean and Amazon, includes the habanero, the Scotch bonnet and most of the hottest varieties bred in recent decades. *Capsicum baccatum* includes the aji peppers of Peru, and *Capsicum pubescens* the rocoto, with its black seeds and hairy leaves. The boundaries between species, and the attribution of particular varieties, are not always agreed.

## Capsaicin

The heat of chillies comes from a family of compounds called **capsaicinoids**, of which *capsaicin* and *dihydrocapsaicin* account for most of the pungency in most varieties. They are produced in glands on the **placenta**, the pale, spongy tissue to which the seeds are attached, and on the ribs that run from it down the inside of the fruit. The seeds themselves contain little capsaicin, though they become coated with it from the placenta around them, and the flesh of the wall carries less again. The common advice to remove the seeds to reduce the heat works mainly because the placenta and ribs come away with them. The tip of a chilli, furthest from the stem, is usually the mildest part.

Capsaicin is not a taste in the way that saltiness or sourness is. It acts on a receptor in the nerve endings of the mouth, and of the skin, called **TRPV1**, whose ordinary function is to signal painful heat, at temperatures above about 43 °C. Capsaicin opens the same receptor at body temperature, and the brain reads the signal as burning, though no burn takes place. The sensation builds over several seconds, peaks, and fades over some minutes. Repeated exposure dulls the receptors, and regular eaters of chilli do develop a tolerance, both in the short term, over the course of a hot meal, and over months and years.

Capsaicin is almost insoluble in water but dissolves readily in fat and in alcohol. It is also very stable. It is not destroyed by ordinary cooking, by drying or by freezing, and the heat of a chilli survives months in the pantry.

## Measuring heat

The scale on which chilli heat is customarily given was devised in 1912 by Wilbur Scoville, an American pharmacist. In his test, an extract of dried chilli was diluted progressively in sugared water until a panel of tasters could no longer detect any heat, and the degree of dilution required gave the rating. A chilli rated at 5,000 **Scoville heat units** (SHU) needed its extract diluted 5,000 times before the heat disappeared. The method depended on the sensitivity of the tasters, who also tired quickly, and it has been replaced in laboratories by high-performance liquid chromatography, which measures the concentration of capsaicinoids directly. The results are still usually converted into Scoville units for comparison.

The figures for any variety are ranges, not fixed values, and the ranges are wide. Commonly cited ranges are:

- capsicum, 0
- poblano, about 1,000 to 2,000
- jalapeño, about 2,500 to 8,000
- serrano, about 10,000 to 25,000
- cayenne, about 30,000 to 50,000
- Thai bird's eye, about 50,000 to 100,000
- habanero and Scotch bonnet, about 100,000 to 350,000
- the hottest modern varieties, such as the Carolina Reaper, more than 1,500,000
- pure capsaicin, about 16,000,000

The long red chillies most commonly sold in Australian greengrocers and supermarkets are cayenne-type varieties of moderate heat, generally at the lower end of the cayenne range or below it, and are the usual chilli of Australian recipes that call simply for "a long red chilli". Small bird's eye chillies, red or green, are considerably hotter. Jalapeños, habaneros and a range of other varieties are increasingly grown in Australia and sold in season.

## Why one chilli is hotter than another

Variety sets the broad range, but the heat of an individual chilli depends also on how it was grown. Plants grown under stress, in hot, dry conditions or with limited water, generally produce hotter fruit, and chillies picked from the same plant at different times can differ markedly. Heat rises as the fruit develops, and reaches its peak at around the time it reaches full size; the change of colour from green to red that follows is a matter of ripening and sweetness rather than of heat, and a red chilli is not necessarily hotter than a green one of the same variety. A cook who uses fresh chillies regularly learns to taste a small piece of each batch before deciding how much to use.

## Fresh, dried and ground

Drying concentrates chillies and changes their flavour, bringing out fruity, raisin-like and smoky notes that fresh chillies lack, while their heat is retained. Dried whole chillies are toasted or fried briefly in oil, soaked and puréed, or ground. *Chilli flakes* are crushed dried chillies, seeds and all. *Chilli powder*, as sold in Australia, is generally ground dried chilli alone and is quite hot; the American *chili powder* of Tex-Mex recipes is a different product, a blend of mild ground chilli with cumin, oregano and garlic, and the two should not be confused when following a recipe. *Cayenne pepper* is a finely ground hot red chilli. *Paprika* is ground from mild, sweet varieties of *Capsicum annuum*, and may be sweet, hot or smoked. Korean *gochugaru* and Indian Kashmiri chilli powder are both valued for their bright red colour and moderate heat.

## Chilli in the pan

Because capsaicin dissolves in fat, chillies fried in oil at the start of cooking pass their heat into the oil, and from it to the whole dish. Chilli added at the end, or scattered over raw, gives sharper, more localised bursts of heat and keeps more of its fresh aroma. Long cooking distributes the heat evenly through a sauce and softens the perception of it, but does not reduce the quantity of capsaicin present, and a dish does not become milder by simmering. Removing the placenta and ribs before cooking is the surest way to reduce the heat that a given chilli contributes.

Frying dried chillies, or charring fresh ones, releases capsaicin into the air in fine droplets, and the fumes cause coughing and stinging eyes. The kitchen should be well ventilated, and the cook should keep their face away from the pan.

## Handling chillies

Capsaicin acts on the skin as well as in the mouth, and the hands of a cook who has cut a quantity of hot chillies may burn for hours. The burning is worst where the skin is thin, and capsaicin transferred to the eyes or other sensitive parts is intensely painful. Hot varieties are best handled with disposable gloves, or cut with a knife and fork without touching the cut surfaces. Because capsaicin does not dissolve in water, rinsing the hands under the tap does little. Washing with soap or detergent, or rubbing the skin with oil and then washing, removes it more effectively. The knife and cutting board should be washed in the same way before they are used for anything else.

## Relieving the burn

Water spreads capsaicin around the mouth without dissolving it and gives only momentary relief from its coldness. More effective are foods that dissolve or carry capsaicin away. Milk, yoghurt and other dairy products are widely used, in Indian raita and lassi among many examples; their fat dissolves capsaicin, and the milk protein casein is thought to help detach it from the receptors. Fatty and starchy foods, such as rice and bread, absorb and dilute it and give the mouth something else to attend to. Sugar has some effect, and cold drinks relieve the sensation while they are in the mouth. Alcohol dissolves capsaicin but in the concentrations found in beer has little effect.

## Correcting an over-hot dish

A dish made too hot cannot be made milder by cooking, and the only remedy is to dilute the capsaicin. The dish can be extended with more of its other ingredients, or served with plain rice, bread, yoghurt or a cooling side dish. Cream, coconut milk or yoghurt stirred into a curry dilutes the heat and gives the capsaicin fat in which to dissolve, and a little sugar or acid can make the heat seem less dominant by giving the palate other sensations to balance against it. With fresh chillies of unknown strength, the safer course is to use the lower quantity a recipe gives, taste, and add more at the end.`,
    sources: [MCGEE8, { work: "thesaurus" }, { work: "alexander" }, { work: "food-lab" }],
    related: ["chillies", "capsicum", "nightshades", "taste-and-flavour", "spices", "fat"],
  },
  {
    slug: "roasting-vegetables",
    kind: "technique",
    name: "Roasting vegetables",
    summary: "Cooking vegetables in a hot oven with a little fat until they are tender within and browned on their surfaces.",
    body: `Roasting cooks vegetables in the dry, hot air of an oven, usually at 200 to 230 °C, with enough fat to coat them. As they roast, the interior of each piece cooks in its own moisture until it is tender, while the surface dries and then browns, developing a flavour that no moist method produces. Roasted, a carrot or a wedge of pumpkin tastes sweeter and more concentrated than the same vegetable boiled, having lost water and gained a browned surface.

## Why it works

The surface of a vegetable cannot rise above 100 °C while it is wet, since the energy arriving at it is spent evaporating water. Once the surface has dried, its temperature climbs quickly, and above about 140 °C its sugars and amino acids begin to react with each other in the **Maillard reaction**, and its sugars to caramelise. Root vegetables, onions, pumpkins and brassicas, which contain a good deal of sugar, brown readily.

The oven's heat therefore has two tasks: to drive off surface moisture quickly and to cook the interior through by the time the outside has browned. The balance between the two is set by the temperature of the oven and the size of the pieces. A high oven browns quickly and suits small or quick-cooking pieces; a moderate one gives large, dense pieces time to cook through before their surfaces burn.

Besides flavouring the vegetables, the fat conducts heat from the hot tray to the surfaces in contact with it far more efficiently than air does, so the sides of the vegetables that lie against the metal brown deepest. It also coats the surface and keeps it from drying into a leathery skin before it has browned.

## A short history

In British and Australian cooking, vegetables were long roasted not on their own but in the tin with the meat, potatoes, pumpkin, parsnips and onions set around the joint to cook in its dripping. This is the roast dinner, or baked dinner, of Australian Sunday tradition, and roast pumpkin, a vegetable little roasted in Britain, is its most distinctively Australian member. The vegetables took on the flavour of the dripping, but they also shared the meat's moderate oven and the moisture it gave off, and browned more slowly than vegetables roasted on their own.

The other tradition is Mediterranean: vegetables roasted by themselves with olive oil, or charred whole in the embers, as in the Catalan *escalivada* of eggplant, capsicum and onion and the smoky eggplant of baba ghanoush. Roasting a tray of vegetables alone, in a hot oven with oil, owes more to this second tradition, and it is the method by which brassicas, capsicum and eggplant are now most often roasted.

## Crowding

The most common cause of pale, soft roast vegetables is a crowded tray. Pieces packed closely together release their water into the small spaces between them, the air around them becomes saturated with steam, and they cook in their own vapour rather than in dry heat. Each piece should sit in a single layer with a little space around it, and a large quantity of vegetables needs two trays, or one tray roasted in two batches. Low-sided roasting trays or baking trays let the moist air escape more freely than deep-sided dishes do.

## The tray

The best vessel for roasting vegetables is a heavy, rimmed baking tray of aluminium or steel, large enough to hold the vegetables in one layer with room between them. A low rim keeps the pieces and the fat on the tray without trapping steam, and a heavy gauge resists buckling at high temperatures, which would pool the oil at one end. Dark trays absorb more of the oven's radiant heat and brown the undersides faster than shiny ones. The same tray serves for biscuits, oven chips, toasting nuts and roasting a spatchcocked chicken, and two of them are more useful than any specialised roasting dish. A deep roasting tin suits a joint of meat, whose juices it must catch, but it holds steam around vegetables.

Baking paper prevents sticking and makes cleaning easy, at the cost of slightly less browning where the vegetables touch it. Silicone mats insulate the vegetables from the hot metal and brown them poorly.

## The method

1. Heat the oven to between 200 and 220 °C, conventional, or about 20 °C lower for a fan-forced oven, and put the empty tray in to heat if the vegetables are to brown quickly on their undersides.
2. Wash and dry the vegetables, peeling them or not as the vegetable requires, and cut them into pieces of even size so that they cook in the same time. Dense roots are cut smaller than soft vegetables such as zucchini or capsicum.
3. Toss the pieces in a bowl with oil, using enough to coat every surface lightly, roughly one to two tablespoons for 500 g of vegetables, and season them with salt.
4. Spread them on the hot tray in a single layer, with a cut face against the metal where possible, leaving space between the pieces.
5. Roast without disturbing them until the undersides are well browned, usually fifteen to twenty minutes for most cut vegetables, before turning them with a spatula.
6. Continue to roast until they are tender throughout and browned at the edges, and taste for salt.
7. Finish them, if wished, with herbs, an acid such as lemon juice or vinegar, a dressing or grated cheese, added after they leave the oven.

## Judging when they are done

A roasted vegetable is done when the point of a knife slides into its thickest part without resistance and its surfaces are browned in patches, darkest where they touched the tray. Cut vegetables generally take between twenty-five and forty-five minutes at 200 to 220 °C, according to their density and size. Cubes of potato, sweet potato or pumpkin of about 3 cm take thirty to forty minutes; carrots and parsnips cut into batons a little less; broccoli and cauliflower florets twenty to thirty minutes; capsicum, eggplant and zucchini somewhat less again, though eggplant needs to be cooked until it is completely soft and creamy. Small edges and tips will char a little before the rest is done, which most cooks consider part of the appeal.

## Faults and their causes

Vegetables that are **pale and soggy** have usually been crowded, roasted in too cool an oven, put in wet, or given too little oil. Vegetables that are **burnt outside and hard within** were cut too large for the temperature, or roasted too high. Vegetables that **stick to the tray** were put onto a cold tray, given too little oil, or turned before their surfaces had browned and released; a browned surface lifts away cleanly. A tray on which some pieces are **charred and others raw** held vegetables of different density, or pieces of uneven size, cooked for the same time. Vegetables that are **dry and leathery** were cut too small, given too little fat, or roasted for too long at too low a temperature.

## Mixed trays

Vegetables that cook at different rates can share a tray if they are cut to suit their densities, larger pieces for the quicker vegetables and smaller for the slower, or if they are added in stages. Potatoes, carrots and other dense roots go in first; onions, pumpkin and fennel after ten or fifteen minutes; capsicum, zucchini, cherry tomatoes and broccoli for the last fifteen to twenty minutes. Garlic cloves left in their skins can roast throughout, since the skin protects them, but peeled garlic burns and turns bitter and is better added towards the end.

## Variations

**Roast potatoes** are commonly parboiled first until the outsides are just soft, drained, and shaken in the pan or colander to roughen their surfaces, which then crisp in hot fat. López-Alt adds a small amount of bicarbonate of soda to the parboiling water, about half a teaspoon to two litres, which breaks down the surface further and gives a thicker, crunchier crust. Floury varieties give the crispest result. Goose and duck fat, beef dripping and olive oil are all used, and the fat is heated in the tray before the potatoes go in.

**Whole roasting** suits beetroot, small onions, garlic heads and whole capsicums or eggplants. Beetroot is wrapped in foil or roasted in a covered dish with a splash of water, which steams it in its skin until tender; it is then peeled. Capsicums and eggplants are roasted whole at a high temperature, or charred under the grill or over a gas flame, until the skin blackens and the flesh collapses. A capsicum is then covered for a few minutes so that its steam loosens the skin, which peels away cleanly. The smoky flesh of an eggplant charred whole is the basis of baba ghanoush.

**Slow roasting**, at 150 to 170 °C, suits tomatoes, which concentrate without burning, and whole sweet potatoes, which become sweeter the longer they spend in the range at which their enzymes convert starch to sugar.

**High-heat roasting** at 230 °C or more suits brassicas: broccoli and cauliflower florets and halved brussels sprouts brown deeply and develop nutty flavours in fifteen to twenty minutes, while their interiors stay just tender.`,
    sources: [
      { work: "food-lab" },
      { work: "sfah", where: "Heat" },
      { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" },
      { work: "alexander" },
    ],
    suits: [
      "roots-and-tubers",
      "potatoes",
      "sweet-potato",
      "carrot",
      "beetroot",
      "parsnip",
      "brassicas",
      "cauliflower",
      "brussels-sprouts",
      "capsicum",
      "eggplant",
      "pumpkin",
    ],
    related: ["roasting", "maillard-reaction", "roasting-tin", "potatoes-waxy-and-floury", "oils-and-their-smoke-points", "vegetable-cooking-times"],
    practice: [
      {
        name: "A tray of roast root vegetables",
        serves: 4,
        shows:
          "A mixed tray managed by size and timing. The dense roots go in first and the onions after them, every piece is cut to suit its density, and the tray is left alone until the undersides have browned.",
        ingredients: [
          "4 carrots, peeled and cut into 6 cm batons",
          "3 parsnips, peeled, quartered lengthwise and cored if woody",
          "500 g Jap pumpkin, seeded and cut into 4 cm wedges, skin on",
          "2 red onions, cut into wedges through the root",
          "3 tbsp olive oil",
          "1 tsp salt",
          "4 sprigs thyme",
          "1 tbsp red wine vinegar",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan) with a large rimmed baking tray inside.",
          "Toss the carrots and parsnips with 2 tablespoons of the oil and half the salt. Spread them on the hot tray, cut faces down, and roast for 15 minutes.",
          "Meanwhile toss the pumpkin and onions with the remaining oil and salt. Add them to the tray, keeping the pieces apart, and use a second tray if they will not fit in a single layer.",
          "Roast for 15 minutes more, then turn the vegetables, scatter over the thyme and roast for a further 10 to 15 minutes, until a knife slides easily into the thickest pieces of carrot and pumpkin and the edges are well browned.",
          "Sprinkle the vinegar over the hot vegetables, taste for salt and serve.",
        ],
      },
      {
        name: "Roast cauliflower with tahini and lemon",
        serves: 4,
        shows:
          "High-heat roasting of a brassica. At 230 °C the florets brown deeply and turn sweet and nutty in twenty-five minutes, before the sulfurous flavours of long cooking have time to develop.",
        ingredients: [
          "1 cauliflower, cut into florets, the stalk peeled and sliced",
          "3 tbsp olive oil",
          "1 tsp ground cumin",
          "1 tsp salt",
          "2 tbsp tahini",
          "2 tbsp lemon juice",
          "2 tbsp water",
          "1 clove garlic, crushed",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Heat the oven to 230 °C (210 °C fan). Toss the cauliflower with the oil, the cumin and the salt, and spread it on a large rimmed baking tray with a cut face of each floret against the metal.",
          "Roast for 15 minutes without turning, until the undersides are deep brown. Turn the florets and roast for 8 to 10 minutes more, until a knife slides into the stalks and the tips are charred in places.",
          "Whisk the tahini, the lemon juice, the water and the garlic with a pinch of salt until smooth and pourable, adding a little more water if it is thick.",
          "Pile the cauliflower on a plate, spoon over the tahini sauce and scatter with the parsley.",
        ],
      },
    ],
  },
  {
    slug: "alliums",
    kind: "family",
    parent: "produce",
    name: "Alliums",
    summary: "The onion family, bulbs and leaves of the genus Allium whose pungency comes from sulfur compounds released when their cells are cut.",
    aka: ["onion", "onions", "allium"],
    body: `The alliums are the plants of the genus *Allium*: the onion in its many forms, the shallot, the spring onion, the leek, garlic and chives, among several hundred species, most of them native to Central Asia and the temperate regions of the northern hemisphere. In European, Asian, Middle Eastern and Latin American kitchens alike, a great many savoury dishes begin with one of them softening in fat.

## What they have in common

The part of the plant eaten is either the **bulb**, a cluster of swollen leaf bases in which the plant stores energy through dormancy, or the green leaves, or both. Onions, shallots and garlic are grown chiefly for the bulb and harvested once their tops have died back and their outer layers have dried to papery skins, in which state they keep for months. Leeks, spring onions and chives are harvested green and eaten fresh, and keep only a week or two.

All the alliums share a particular chemistry. Their cells hold odourless sulfur-containing amino acids, and in a separate compartment an enzyme, *alliinase*. Cutting, crushing or chewing breaks the cells and brings the two together, and within seconds the enzyme produces a range of volatile sulfur compounds responsible for the sharp smell and bite of the raw vegetable. In onions one product of the reaction is a compound, *syn*-propanethial-*S*-oxide, that irritates the eyes and causes tears. In garlic the principal product is *allicin*, which gives raw crushed garlic its hot, pungent flavour. The more finely an allium is cut, and the more its cells are broken, the more of these compounds forms and the stronger its raw flavour.

Heat destroys the enzyme and transforms the pungent compounds into milder ones, some with a meaty, savoury character. Alliums also contain substantial amounts of sugar and of fructans, chains of fructose that break down into sweeter sugars with long, gentle cooking. An onion sweated slowly in butter becomes soft, translucent and sweet, and one cooked longer still, until its sugars brown, becomes the deep, jammy base of French onion soup.

## A short history

The onion is among the oldest cultivated vegetables. It was grown in Mesopotamia and Egypt by the third millennium BC, and Herodotus, writing in the fifth century BC, reported an inscription on the Great Pyramid recording the sums spent on radishes, onions and garlic for its builders. Because the dry bulb keeps for months and travels well, the onion went wherever farming did, and nearly every cuisine has a dish in which it is the principal ingredient rather than a seasoning: the French onion soup of the Paris markets, the Alsatian onion tart, the onion *bhaji* of India, and the crisp fried shallots scattered over the noodle and rice dishes of South-East Asia. The cooking of India and much of the Middle East begins a great many dishes by browning onions slowly in fat until they are dark and sweet, and the Mexican kitchen uses white onion raw and charred in its salsas.

## Cooking

How an allium is cooked depends on the effect wanted. Sweated, that is cooked gently in fat with little or no colour, it softens and turns sweet, the usual start to a soup, a risotto or a braise. Over higher heat it browns, developing the flavours of the Maillard reaction and caramelisation that gravies, curries and much Asian frying rely on. Cooked slowly for forty-five minutes or more, onions collapse into the soft brown mass of caramelised onions. Raw and finely cut, alliums give sharpness to salads, salsas and dressings; their bite is tempered by soaking the cut onion briefly in cold water, by salting it, or by steeping it in lime juice or vinegar.

Cutting onions brings tears because the irritant compound rises from the broken cells to the eyes. A sharp knife, which crushes fewer cells than a blunt one, helps, and so does chilling the onion for half an hour beforehand, which slows the reaction and the escape of the vapour.

Garlic browns much faster than onion, because its pieces are small and dense in sugar, and burnt garlic is acrid. Where both go into the pan, the onion is generally softened first and the garlic added for the last minute or two.

## The gear

A sharp cook's knife and a board are all an onion needs, and the technique of cutting it is given under dicing an onion. A **mandoline** slices onions into even, very thin rings quickly, and serves equally for potatoes, cabbage, fennel and cucumber; its blade is dangerous, and the hand guard that comes with it should be used. A food processor chops onions fast but unevenly, and bruises them, so that they give up more juice and taste sharper than onions cut by hand; it suits a large quantity destined for long cooking. Onion goggles and the various holders and choppers sold for onions do one job each, and a sharp knife does it as well.

For caramelising onions in quantity, a wide, heavy pan or pot spreads them in a shallow layer, so that their water evaporates and they brown evenly rather than stewing.

## Choosing among them

The bulb onions, brown, red and white, differ mainly in pungency, sweetness and keeping quality. The brown onion is the all-purpose cooking onion of Australian kitchens; the red is milder and used raw; the white is crisp and sharp. Shallots are smaller and finer in flavour, and are preferred in classical sauces and dressings where their delicacy is noticed. Spring onions and leeks give a milder, greener onion flavour, the spring onion raw or briefly cooked and the leek slowly cooked. Garlic stands apart, used in small quantities for its own distinct pungency rather than as a bulk vegetable.

## Australian usage

Australian names for the alliums differ from those of other English-speaking countries and between the states. Most confusingly, in New South Wales and parts of Queensland the word *shallot* is commonly used for the spring onion, and the true shallot is sold as an *eschalot* or *French shallot*. Recipes from those states that call for "shallots" usually mean spring onions, and the context, a garnish scattered over a stir-fry, for example, generally makes this clear. The red onion is still sometimes called a *Spanish onion*. The American *yellow onion* is the Australian brown onion, and the *scallion* or *green onion* of American recipes is the spring onion.

## Storage

Dry bulb onions, shallots and garlic keep best in a cool, dark, dry and airy place, in a basket or open bag rather than in plastic, where moisture encourages mould and sprouting. They are usually kept apart from potatoes, which give off moisture. Leeks, spring onions and chives are refrigerated. A cut onion should be wrapped and refrigerated and used within a day or two, since its smell spreads to other foods.`,
    groups: [
      { title: "Bulb onions", members: ["brown-onion", "red-onion", "white-onion", "shallot"] },
      { title: "Green alliums", members: ["spring-onion", "leek"] },
      { title: "Garlic", members: ["garlic"] },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["dicing-an-onion", "sweat", "caramelisation", "mirepoix", "plants-in-the-kitchen", "chives", "quick-pickles"],
    practice: [
      {
        name: "Quick-pickled red onions",
        serves: 8,
        shows:
          "The bite of a raw allium tempered by acid. Within half an hour the vinegar softens the onion's sharpness and turns its anthocyanin pigments from purple to a bright pink.",
        ingredients: ["2 red onions, thinly sliced into rings", "125 ml red wine vinegar", "125 ml water", "1 tbsp caster sugar", "1 tsp salt"],
        steps: [
          "Pack the onion rings into a clean 500 ml jar.",
          "Warm the vinegar, the water, the sugar and the salt in a small saucepan, stirring, until the sugar and salt have dissolved. Pour the liquid over the onions and press them down so that they are covered.",
          "Leave for at least 30 minutes at room temperature, until the onions have softened and turned pink. Serve with tacos, grilled meat, salads or sandwiches. Keep in the refrigerator and use within two weeks.",
        ],
      },
    ],
  },
  {
    slug: "brown-onion",
    kind: "ingredient",
    parent: "alliums",
    name: "Brown onion",
    summary: "The firm, pungent, brown-skinned onion that is the everyday cooking onion of Australian kitchens.",
    aka: ["brown onions", "yellow onion", "yellow onions", "cooking onion", "cooking onions"],
    body: `When an Australian recipe calls simply for an onion, it means the brown onion: a bulb of *Allium cepa* with dry, golden-brown outer skins and firm, cream to pale yellow flesh, the counterpart of the yellow onion of North American recipes.

## Character

Brown onions are pungent raw, with a high content of the sulfur compounds that make the eyes water, and they hold more dry matter and sugar than the milder salad onions. Those qualities make them less pleasant raw than red or white onions but better for cooking, since their pungency mellows with heat and their sugars give depth and sweetness. They also keep longer than milder onions; the same sulfur compounds that make them pungent help protect them from decay.

## Cooking

The brown onion is the base of most savoury cooking: sweated for soups, stews and sauces, browned for gravies and curries, cooked long and slowly into caramelised onions, roasted in wedges, or sliced into rings and fried. For a soup or braise in which the onion should melt away, it is diced finely and sweated for ten minutes or more before other ingredients are added. Caramelised onions take at least forty-five minutes over low to moderate heat, with frequent stirring; ten minutes gives browned onions, which are a different thing. A pinch of salt at the start draws out water and helps the onion soften without colouring.

## Buying and storage

A good brown onion is heavy for its size, hard when squeezed, and has dry, tight skins with no soft spots, sprouting or dark mould at the neck. Australian onions are grown in most states, with large crops from South Australia, Tasmania, Victoria and Queensland, and are harvested at different times in different regions, chiefly from spring into autumn. Stored onions fill the gaps, so they are sold throughout the year without a season in the ordinary sense. They keep for several weeks, or longer, in a cool, dry, dark and ventilated place.`,
    substitutes: [
      { slug: "white-onion", name: "White onion", note: "Sharper and crisper, keeps less well" },
      { slug: "red-onion", name: "Red onion", note: "Milder, and colours a pale sauce" },
      { slug: "shallot", name: "Shallot", note: "Finer and sweeter; use more" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["dicing-an-onion", "sweat", "caramelisation", "alliums", "soups"],
  },
  {
    slug: "red-onion",
    kind: "ingredient",
    parent: "alliums",
    name: "Red onion",
    summary: "A bulb onion with purple-red skins and red-ringed flesh, milder than the brown onion and much used raw.",
    aka: ["red onions", "spanish onion", "spanish onions", "purple onion", "purple onions"],
    body: `Purple-red outside, and white within with each layer edged in red, the red onion is generally milder, sweeter and a little juicier than the brown, and it is the onion most often eaten raw. Australians still sometimes call it the *Spanish onion*, a name that elsewhere belongs to large, mild yellow onions.

## Colour

The red colour comes from anthocyanins, pigments concentrated in the outer surface of each layer. Like all anthocyanins they are sensitive to acidity. In vinegar or lime juice the colour brightens to a vivid pink, and quickly pickled red onion turns magenta within half an hour. With long cooking in a neutral or slightly alkaline dish the pigment fades and may turn a dull blue-grey, and a red onion stewed in a pale sauce gives it a muddy tint.

## Uses

Raw red onion is sliced into salads, salsas and sandwiches, and served with grilled meats and fish. Its bite can be softened by soaking the slices in iced water for ten minutes, or by tossing them with salt or an acid and leaving them to stand. Red onions are also good roasted in wedges, grilled, or cooked slowly into a jam, where their sweetness and colour show. For long-cooked sauces and braises the brown onion is usually preferred.

## Buying and storage

Red onions should be firm and heavy, with glossy, dry skins. They keep less well than brown onions, typically a few weeks in cool, dry, dark storage, and are available throughout the year in Australia from fresh and stored crops.`,
    substitutes: [
      { slug: "white-onion", name: "White onion", note: "Crisper and sharper, without the colour" },
      { slug: "shallot", name: "Shallot", note: "Finer, for dressings" },
      { slug: "brown-onion", name: "Brown onion", note: "For cooking; too pungent raw" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["quick-pickles", "alliums", "plants-in-the-kitchen", "acid"],
  },
  {
    slug: "white-onion",
    kind: "ingredient",
    parent: "alliums",
    name: "White onion",
    summary: "A bulb onion with thin white skins and crisp, juicy white flesh, sharp when raw and clean-tasting when cooked.",
    aka: ["white onions"],
    body: `Under thin, papery white skins, the white onion has crisp flesh with a high water content. Its flavour is sharp and clean when raw, without the sweetness of the red onion or the heavier pungency of the brown, and it softens to a mild, delicate onion taste with cooking. In Mexican cooking it is the standard onion, chopped raw for salsas, scattered over tacos and soups, and cooked into sauces, and it is much used in Asian and Latin American cooking generally.

## Uses

White onions suit dishes in which a fresh, crisp onion flavour is wanted, raw or briefly cooked: salsas, relishes, quick pickles, stir-fries and dishes finished with raw onion. They also suit white or pale sauces and soups, where their colour does not show and their flavour is lighter than that of brown onions. Small white onions of pickling varieties, about the size of a walnut, are sold for pickling and for braising whole, as in *coq au vin* and *boeuf bourguignon*, where they are peeled and browned before they are added.

## Buying and storage

A white onion should be firm, with unblemished, dry skins. Because of their thin skins and juicy flesh, white onions bruise easily and keep for a shorter time than brown onions, usually two to four weeks in cool, dry storage. They are sold throughout the year in Australia.`,
    substitutes: [
      { slug: "brown-onion", name: "Brown onion", note: "Stronger and less crisp" },
      { slug: "red-onion", name: "Red onion", note: "Milder and sweeter, with colour" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["alliums", "brown-onion", "red-onion", "quick-pickles"],
  },
  {
    slug: "shallot",
    kind: "ingredient",
    parent: "alliums",
    name: "Shallot",
    summary: "A small bulb allium that grows in clusters, with a finer and sweeter flavour than the onion, sold in Australia as the eschalot.",
    aka: [
      "eschalot",
      "eschalots",
      "french shallot",
      "french shallots",
      "golden shallot",
      "golden shallots",
      "asian shallot",
      "asian shallots",
      "red shallot",
      "red shallots",
    ],
    body: `Rather than a single bulb, the shallot forms a cluster of small bulbs joined at the base, and most botanists class it as a variety of the onion, *Allium cepa*, of the group *Aggregatum*. Its flesh is finer-grained than an onion's, its flavour sweeter and more delicate, with a hint of garlic, and it is less watery.

## Names

Because *shallot* means the spring onion in New South Wales and parts of Queensland, as explained under the alliums, Australian shops usually label this vegetable *eschalot* or *French shallot*. A French or classical recipe calling for shallots means this vegetable. Two forms are commonly sold. The **golden** or **French** shallot is pear-shaped, with coppery skin and pale purple-tinged flesh. The smaller **red** or **Asian** shallot, with pink-purple flesh, is the shallot of Thai, Malaysian, Indonesian and Vietnamese cooking.

## Uses

In French cooking the shallot is chosen where an onion would be too coarse: finely chopped and reduced with wine and vinegar for *beurre blanc* and *béarnaise*, macerated in vinegar for a dressing or for the classic *mignonette* served with oysters, or sweated as the base of a fine sauce or a pan sauce. In Southeast Asia, red shallots are pounded into curry pastes and sambals, and are sliced thinly and fried until crisp and golden to scatter over noodles, rice and salads; fried shallots are also sold ready-made in jars. Whole peeled shallots can be roasted or glazed, and braised with meat.

To peel shallots more easily, they can be soaked in hot water for a few minutes, which loosens the skins.

## Buying and storage

Shallots should be firm and dry, with tight skins and no sprouting. They keep for a month or more in cool, dry, dark and ventilated storage, and are sold throughout the year in Australia, from local and imported crops.`,
    substitutes: [
      { slug: "red-onion", name: "Red onion", note: "Coarser; use a little less" },
      { slug: "white-onion", name: "White onion", note: "Sharper, with garlic for depth" },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "larousse" }],
    related: ["alliums", "beurre-blanc", "hollandaise-and-bearnaise", "vinaigrette", "curry-pastes-and-spice-pastes"],
  },
  {
    slug: "spring-onion",
    kind: "ingredient",
    parent: "alliums",
    name: "Spring onion",
    summary: "A young onion harvested green, with a slender white base and hollow green leaves, eaten raw or briefly cooked.",
    aka: ["spring onions", "scallion", "scallions", "green onion", "green onions", "salad onion", "salad onions", "bunching onion", "bunching onions"],
    body: `Harvested young and green, the spring onion has a slender white or pale base and long, hollow green leaves, and is sold in bunches. In New South Wales and parts of Queensland it is generally called a *shallot*, and in North America a *scallion* or *green onion*. Several plants are sold under these names. Some are young bulb onions, *Allium cepa*, pulled before the bulb has formed or when it has just begun to swell; others are the Welsh or Japanese bunching onion, *Allium fistulosum*, which never forms a bulb and is grown for its leaves. Bunches with a small round bulb at the base are sometimes distinguished as *salad onions* or *bulb spring onions*. In the kitchen they are used in the same ways.

## Flavour and uses

The white base has a mild onion flavour with some bite; the green leaves are fresher and grassier, closer to chives. Both are eaten raw, thinly sliced, as a garnish for soups, noodles, stir-fries, omelettes and salads, and they are an essential aromatic in Chinese cooking, where they are often added to the wok with ginger and garlic, or cut into lengths and cooked briefly with the other ingredients. Spring onions are also grilled whole, and in Catalonia a related onion, the *calçot*, is charred over a fire and eaten with romesco sauce.

When a recipe uses the white and green parts separately, the white is generally cooked earlier and the green added at the end or used raw. The roots and any wilted outer layers are trimmed away.

## Buying and storage

Spring onions should have crisp, bright green leaves and firm white bases, with no slime or yellowing. They are kept in the refrigerator, loosely wrapped, and last about a week; standing them upright in a glass with a little water extends their life. They are grown in Australia throughout the year.`,
    substitutes: [
      { name: "Chives", note: "For the green tops, raw" },
      { slug: "leek", name: "Leek", note: "For cooking, the white and pale green part only" },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "young" }],
    related: ["alliums", "shallot", "chives", "stir-frying"],
  },
  {
    slug: "leek",
    kind: "ingredient",
    parent: "alliums",
    name: "Leek",
    summary: "A large, mild allium grown for its long white and pale green stem of tightly wrapped leaves, usually cooked slowly.",
    aka: ["leeks", "baby leek", "baby leeks"],
    body: `The leek, *Allium ampeloprasum*, does not form a bulb. It is grown for its long, cylindrical stem of tightly wrapped leaf bases, white where it has been kept from the light by earth heaped around it as it grows, shading to pale and then dark green, where the leaves fan out flat. Its flavour is milder, sweeter and more vegetal than that of the onion, and it is cooked far more often than eaten raw.

## Cleaning

Because soil is mounded around the growing stems to blanch them, grit is caught between the layers, especially where the white turns to green. A leek is trimmed of its roots and of the dark green tops, then split lengthwise, partly or completely, and rinsed under running water with the layers fanned apart. Sliced leeks can instead be washed in a bowl of water, where the grit sinks and the slices float, and then lifted out.

## Cooking

The white and pale green parts are the ones commonly eaten. The dark green tops are tough and fibrous, but they carry good flavour and are used in stocks and in the *bouquet garni*, in which herbs are wrapped in a strip of leek leaf. Leeks are sweated slowly in butter until soft and silky, for soups such as leek and potato and the chilled *vichyssoise*, tarts, gratins and risottos; they are braised whole or halved in stock; and young leeks are steamed or grilled and served with a vinaigrette, a classic French dish. They brown and scorch easily, and are usually cooked over gentle heat without colouring.

## Buying and storage

The best leeks have a long white section and firm, straight stems with fresh, unwilted tops. Very large, old leeks may have a tough central core, which can be removed. Leeks are refrigerated, unwashed and loosely wrapped, and keep for a week or more. They are a cool-season vegetable in Australia and are at their best from late autumn through winter and into early spring.`,
    substitutes: [
      { slug: "spring-onion", name: "Spring onions", note: "Thinner and sharper; cook briefly" },
      { slug: "brown-onion", name: "Brown onion", note: "Stronger, without the silky texture" },
    ],
    months: winter,
    sources: [MCGEE6, { work: "alexander" }],
    related: ["alliums", "sweat", "soups", "bouquet-garni", "vegetable-stock"],
  },
  {
    slug: "garlic",
    kind: "ingredient",
    parent: "alliums",
    name: "Garlic",
    summary: "The bulb of Allium sativum, divided into cloves, pungent and hot when raw and sweet and mellow when cooked long.",
    aka: ["garlic clove", "garlic cloves", "clove of garlic", "cloves of garlic", "garlic bulb", "garlic bulbs", "head of garlic", "garlic head"],
    body: `Garlic, *Allium sativum*, forms a bulb divided into separate cloves, each wrapped in its own papery skin and the whole enclosed in further layers. It has been cultivated since antiquity, probably first in Central Asia, and is among the most widely used flavourings in the world.

## Flavour

An intact clove has little smell. When it is cut or crushed, the enzyme alliinase converts a sulfur compound, alliin, into *allicin*, which gives raw garlic its hot, sharp, persistent flavour; allicin in turn breaks down into a range of other sulfur compounds. The intensity depends on how thoroughly the cells are broken. A whole clove gives a gentle flavour, a sliced clove a moderate one, and a clove crushed to a paste, minced finely or grated on a microplane the strongest. Raw garlic in aioli, pesto and dressings is used sparingly, and how finely it is cut matters as much as how much goes in.

Cooking changes garlic markedly. Gently fried, it becomes nutty and sweet. Fried too hot or too long, it browns in seconds and turns bitter, and garlic is generally added to the pan after onions, for the last minute of their cooking. Roasted or simmered whole, in the skin, the cloves become soft, sweet and spreadable, with little pungency, since the enzyme is destroyed by heat before the cells are broken. Chopped garlic in pickles and acidic mixtures sometimes turns blue-green, a harmless reaction of its sulfur compounds with amino acids.

## A short history

Garlic was grown in Egypt and Mesopotamia in antiquity, and the Greeks and Romans regarded it as a food of labourers, soldiers and sailors, strong in flavour and thought to give strength. It became a defining flavour of the cooking of the Mediterranean, in the *aïoli* of Provence, the *ajo blanco* and *sopa de ajo* of Spain and the *skordalia* of Greece, of Korea, where it is eaten raw and pickled as well as cooked, and of much of China, India and South-East Asia. In Australia it was used sparingly in the Anglo-Celtic home cooking of the first half of the twentieth century, and came into everyday use with the cooking of the Italian, Greek and Asian communities after the Second World War.

## Types

Garlic varieties are broadly divided into *hardneck* types, which send up a stiff flowering stem and have a single ring of large cloves around it, and *softneck* types, which do not flower and have several layers of cloves, including small inner ones. Softnecks generally keep longer and are the usual commercial garlic. Purple-skinned and so-called Russian garlics are hardnecks favoured for their flavour. *Black garlic* is whole garlic held at a moderate heat and high humidity for several weeks, until it turns black, soft and sweet, with flavours of balsamic vinegar and dried fruit.

## Australian and imported garlic

Much of the garlic sold in Australia is imported, a large part of it from China and some from Spain, Mexico and Argentina. Imported fresh garlic needs an import permit and must be treated against pests, usually by fumigation, under Australian biosecurity conditions, and it usually arrives with its roots trimmed off. Australian garlic, often sold with its roots intact, is harvested from late spring into summer, beginning in southern Queensland from late September and finishing in Tasmania and the south in January. New-season garlic, with moist skins and juicy cloves, is in the shops from about November to February, and these are the months this entry gives; cured local garlic is sold for several months after that. Fresh local garlic is often firmer and more strongly flavoured than imported bulbs that have spent months in storage.

## Buying and storage

A good bulb is hard and heavy for its size, with tight, dry skins and no soft or shrivelled cloves. Green shoots in the centre of older cloves taste bitter and may be removed. Garlic keeps for weeks to months in a cool, dry, dark and airy place; in the refrigerator it tends to sprout. Peeled garlic stored in oil at room temperature can allow the growth of the bacteria that cause botulism, and garlic in oil made at home should be refrigerated and used within a few days.

## The gear

A clove of garlic can be prepared with a knife alone: crushed under the flat of the blade to loosen its skin, then sliced, chopped, or chopped and worked with a pinch of salt against the board into a smooth paste. A **garlic press** produces a similar paste quickly, but it does only that one job and is awkward to clean. A **fine rasp grater**, of the kind sold under the Microplane name, grates garlic to a pulp as well as a press does, and also zests citrus and grates ginger, nutmeg and hard cheese, so it earns its drawer where the press does not. A **mortar and pestle** is the traditional tool for aïoli, pesto and the spice pastes of Thai and Indian cooking, in which garlic is pounded with other ingredients.`,
    substitutes: [{ slug: "shallot", name: "Shallot", note: "Much milder; for a dressing" }],
    months: [11, 12, 1, 2],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["alliums", "mayonnaise-and-aioli", "pesto", "plants-in-the-kitchen", "mortar-and-pestle"],
    practice: [
      {
        name: "Roast garlic",
        serves: 8,
        shows:
          "Garlic cooked before its cells are broken. Roasted whole, the enzyme is destroyed by heat before it can make allicin, and the cloves become soft, sweet and mild enough to spread on bread.",
        ingredients: ["4 heads garlic", "2 tbsp olive oil", "salt, to taste"],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Cut about 1 cm off the top of each head of garlic to expose the tips of the cloves.",
          "Set the heads on a sheet of foil, drizzle the cut surfaces with the oil and sprinkle with salt. Wrap them loosely and roast for 45 to 60 minutes, until the cloves are soft when pressed and golden brown at their tips.",
          "Squeeze the cloves from their skins to spread on bread, stir into mash or a sauce, or whisk into a dressing. Keep any left over in a covered container in the refrigerator and use within three days.",
        ],
      },
    ],
  },
  {
    slug: "brassicas",
    kind: "family",
    parent: "produce",
    name: "Brassicas",
    summary: "The cabbage family, cool-season vegetables whose leaves, buds and stems share a sharp, sulfurous flavour that cooking can soften or spoil.",
    aka: ["brassica", "cruciferous vegetables", "crucifers"],
    body: `The brassicas are the vegetables of the genus *Brassica* and its close relatives in the mustard family, *Brassicaceae*, also called the *crucifers* for the four petals of their flowers, arranged in a cross. A single species, *Brassica oleracea*, a wild cabbage of the European Atlantic coast, has been bred over two thousand years into cabbage, kale, broccoli, cauliflower, brussels sprouts, kohlrabi and the Chinese gai lan, each the result of selection for one part of the plant: the terminal bud in cabbage, the side buds in brussels sprouts, the leaves in kale, the flower stalks and buds in broccoli, the swollen stem in kohlrabi. A second species, *Brassica rapa*, has given the turnip, bok choy, choy sum and the wombok, or Chinese cabbage. Mustard greens, rocket, watercress, radishes and horseradish are more distant members of the family.

## Their shared flavour

All brassicas contain *glucosinolates*, sulfur-containing compounds that the plant uses as a chemical defence. When the tissue is cut or chewed, an enzyme, *myrosinase*, converts them into pungent isothiocyanates, the *mustard oils*, which give mustard, horseradish and rocket their heat and raw cabbage and broccoli their faint bite. The amount varies between members and between varieties: brussels sprouts and some kales are high in glucosinolates and noticeably bitter, cauliflower and the Asian brassicas generally milder.

Cooking first destroys the enzyme and mellows the flavour. With prolonged cooking in water, however, the sulfur compounds break down further into hydrogen sulfide and related substances, and the smell of the vegetable becomes stronger and more unpleasant the longer it is cooked. In the first edition of *On Food and Cooking*, McGee reported that the hydrogen sulfide given off by boiling cabbage roughly doubles between the fifth and the seventh minute, and it goes on rising for some time after. Generations who knew brassicas only boiled for half an hour learned to dislike them for this reason.

## Cooking them

Brassicas take well to two opposite approaches. They may be cooked quickly, by blanching, steaming, stir-frying or high-heat roasting, until just tender and still bright green, before their sulfur compounds develop. Or they may be cooked slowly with other ingredients that absorb and round out their flavour, as cabbage is braised with apples and vinegar, with bacon, or in a soup with beans, or as kale is stewed with garlic and olive oil. Long boiling in plain water, which neither preserves the fresh flavour nor gives it anything to blend with, is the method to avoid.

High-heat roasting has become one of the most popular ways of cooking broccoli, cauliflower and brussels sprouts: their sugars and proteins brown readily, and the dry heat drives off some of the volatile sulfur compounds, leaving a sweet, nutty flavour. Raw, finely shredded cabbage, kale and brussels sprouts are eaten as slaws and salads, where their mustard oils give a pleasant sharpness.

## Season

Brassicas are cool-season crops. They grow best at moderate temperatures and many become sweeter after frost, as the plant converts starch into sugar that protects its cells from freezing. In Australia the heading brassicas are at their best from late autumn through winter into early spring, though broccoli, cabbage and the Asian greens are grown somewhere in the country all year.

## Choosing among them

Broccoli, broccolini and cauliflower, the flowering brassicas, are the most versatile and the mildest of the European members, suited to quick cooking or roasting. Cabbage is the most economical and the most adaptable, eaten raw, braised, stuffed or fermented. Kale and brussels sprouts are stronger, and repay roasting or careful cooking with fat and acid. Bok choy and gai lan are the quick-cooking greens of Chinese cooking, steamed, blanched or stir-fried in a minute or two. Turnips are described with the roots, the radish among the stalks and bulbs, and rocket with the leaves.`,
    groups: [
      { title: "Flower heads", members: ["broccoli", "broccolini", "cauliflower"] },
      { title: "Heads and leaves", members: ["cabbage", "brussels-sprouts", "kale"] },
      { title: "Asian greens", members: ["bok-choy", "gai-lan"] },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["roasting-vegetables", "blanch", "stir-frying", "plants-in-the-kitchen", "lacto-fermentation", "radish"],
  },
  {
    slug: "broccoli",
    kind: "ingredient",
    parent: "brassicas",
    name: "Broccoli",
    summary: "The green flowering head of a brassica, a dense cluster of unopened buds on thick, tender stalks.",
    aka: ["broccoli florets", "calabrese"],
    body: `The name is Italian, the plural of *broccolo*, the flowering top of a cabbage, and so is the vegetable: a form of *Brassica oleracea* developed in Italy and grown for its immature flowering head. The common variety sold in Australia, with a single large, domed head of tightly closed green buds on a thick stalk, is the type called *calabrese* in Britain. Purple and white sprouting broccoli, which produce many small heads on long stems, are grown by home gardeners and sold occasionally at markets.

## Structure and preparation

The head is made of hundreds of small flower buds on branching stalks, which are cut into *florets* for cooking. The main stalk is as good to eat as the florets and is often wasted. Its fibrous outer layer is peeled away with a knife or peeler, and the pale, tender core beneath is sliced into coins or batons and cooked with the florets, or shaved raw into salads.

## Cooking

Broccoli cooks quickly. Florets are tender in three to five minutes in boiling water or steam, and should be taken off the heat while still bright green, since after about seven minutes they begin to dull towards olive and to develop a cabbagey smell. Blanched broccoli can be refreshed in iced water and reheated later in butter or oil. Broccoli is also stir-fried, often after brief blanching, and roasted at a high temperature, at which the tips of the florets char and become crisp and nutty while the stalks soften. It pairs well with garlic, chilli, anchovy, lemon and cheese, and is used in pasta, gratins, soups and Chinese stir-fries.

## Buying and storage

A good head is firm and compact, with tightly closed buds of an even deep green, sometimes with a purple tinge, and a firm, moist cut end. Yellowing indicates that the buds are beginning to open or that the head is old, and its flavour will be stronger. Broccoli is refrigerated in a loosely closed bag and is best used within a few days, since it respires rapidly. It is grown in Australia year round, in Queensland in winter and in Victoria and Tasmania in summer, and is at its best in the cooler months, from late autumn into early spring.`,
    substitutes: [
      { slug: "broccolini", name: "Broccolini", note: "Longer, sweeter stems; cooks faster" },
      { slug: "cauliflower", name: "Cauliflower", note: "Milder, for roasting or gratins" },
      { slug: "gai-lan", name: "Gai lan", note: "For stir-fries" },
    ],
    months: winter,
    sources: [MCGEE6, { work: "alexander" }],
    related: ["brassicas", "blanch", "refresh", "roasting-vegetables", "steaming"],
  },
  {
    slug: "broccolini",
    kind: "ingredient",
    parent: "brassicas",
    name: "Broccolini",
    summary: "A cross between broccoli and gai lan, with long, slender, tender stems and small heads, eaten whole.",
    aka: ["baby broccoli", "tenderstem", "tenderstem broccoli", "broccoletti"],
    body: `A cross of broccoli and gai lan, the Chinese broccoli, broccolini was developed in Japan by the seed company Sakata and first grown commercially in the mid-1990s. It grows as a series of long, thin, tender stems, each topped with a small, loose head of buds and a few leaves. *Broccolini* is a registered trade name, held in Australia by Perfection Fresh, which introduced the vegetable here in 1999, and the same or similar vegetables are sold as *baby broccoli* in Australian supermarkets and as *Tenderstem* in Britain. It should not be confused with the Italian *cime di rapa* or *broccoli rabe*, a bitter leafy relative of the turnip.

## Flavour and cooking

Broccolini is sweeter and milder than broccoli, with a faint asparagus-like quality in its stems, and because the stems are thin and tender they need no peeling and cook in the same time as the heads. The whole stems are eaten, trimmed only at the base. It is steamed or blanched for two to three minutes, stir-fried, grilled on a hot chargrill or barbecue, or roasted at a high temperature for ten to fifteen minutes, and it is served as a side dish with butter, olive oil, garlic, chilli or lemon, or with oyster sauce in the manner of gai lan.

## Buying and storage

The stems should be firm and bright green, with closed buds and no yellowing. Broccolini is refrigerated and used within a few days. It is grown in Australia throughout the year and is at its best in the cooler months, from autumn into spring.`,
    substitutes: [
      { slug: "broccoli", name: "Broccoli", note: "Cut into long florets, the stalk peeled" },
      { slug: "gai-lan", name: "Gai lan", note: "Leafier and more bitter" },
      { name: "Asparagus", note: "In season in spring" },
    ],
    months: [4, 5, 6, 7, 8, 9, 10],
    sources: [{ work: "alexander" }, MCGEE6],
    related: ["broccoli", "gai-lan", "grilling-and-barbecuing", "stir-frying"],
  },
  {
    slug: "cauliflower",
    kind: "ingredient",
    parent: "brassicas",
    name: "Cauliflower",
    summary: "A brassica grown for its compact white head of undeveloped flower buds, mild and nutty in flavour.",
    aka: ["cauliflowers", "cauliflower florets"],
    body: `In cauliflower the flowering shoots of *Brassica oleracea* have developed into a dense, rounded head, the *curd*, of undeveloped flower buds on short, thick, branching stalks. The curd is white because the large outer leaves wrap over it as it grows and keep it from the light, which would otherwise produce chlorophyll and green it. Orange, purple and green varieties are also grown, as is *romanesco*, a lime-green cauliflower whose florets form pointed spirals.

## Flavour and colour

Cauliflower is among the mildest of the brassicas, with a delicate, slightly nutty flavour that becomes sweet and rich when it is roasted or browned, and sulfurous if it is overcooked in water. Its white colour comes from pale flavonoid pigments that turn yellowish in alkaline water, and a little lemon juice or milk in the cooking water is the traditional means of keeping it white.

## Cooking

The head is trimmed of its leaves and cut into florets, or cut through the core into thick slices, sometimes sold as *steaks*, or cooked whole. Florets cook in five to eight minutes in boiling water or steam. Cauliflower is classically baked with a cheese sauce as *cauliflower cheese*, puréed into soups and smooth purées, pickled, as in the Italian *giardiniera* and English piccalilli, and cooked in curries, notably in the Indian *aloo gobi* with potatoes. Roasted at a high temperature, it browns deeply and its flavour concentrates. It is also grated or pulsed in a food processor into rice-sized pieces as a lighter substitute for rice. The leaves and core are edible and can be roasted or added to soups.

## Buying and storage

A good cauliflower is heavy for its size, with a firm, tightly packed white or cream curd free of brown spots, and fresh, green outer leaves. Loose or separating florets indicate age. It is refrigerated, wrapped, and keeps for up to a week. In Australia cauliflower is sold all year and is at its best from late autumn through winter into early spring.`,
    substitutes: [{ slug: "broccoli", name: "Broccoli", note: "Greener and slightly stronger" }],
    months: winter,
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["brassicas", "roasting-vegetables", "plants-in-the-kitchen", "the-mother-sauces", "quick-pickles"],
  },
  {
    slug: "cabbage",
    kind: "ingredient",
    parent: "brassicas",
    name: "Cabbage",
    summary: "The tightly packed head of leaves of the cabbage plant, in green, savoy and red forms, eaten raw, braised or fermented.",
    aka: ["cabbages", "green cabbage", "savoy cabbage", "red cabbage", "drumhead cabbage", "sugarloaf cabbage"],
    body: `A cabbage is a terminal bud swollen into a tight head of overlapping leaves, and it is among the oldest cultivated forms of *Brassica oleracea*. It has been a staple of northern and eastern European cooking for centuries, since it grows in cool climates, stands in the field through winter and keeps for months after harvest.

## A short history

Cabbage was eaten by the Greeks and Romans, and Cato the Elder praised it above all other vegetables, but the dense, round-headed cabbage familiar today was developed in northern Europe during the Middle Ages. Its capacity to keep, raw or fermented, made it the winter vegetable of the cold north and east. Salted and fermented, it became the *sauerkraut* of Germany and central Europe and the sour cabbage of Russia and Poland; its leaves wrap the stuffed cabbage rolls found from Poland to Lebanon; and Irish and English cooking paired it with bacon and corned beef. The word *coleslaw* comes from the Dutch *koolsla*, cabbage salad, which Dutch settlers brought to New York. In East Asia the wombok, a different species, took the same place, salted and fermented with chilli and garlic as Korean *kimchi*.

## Kinds

Several forms are sold in Australia. **Drumhead** cabbage is the familiar large, round, smooth-leaved green cabbage, dense and crisp. **Sugarloaf** cabbage has a pointed, conical head of looser, more tender leaves and a sweeter flavour. **Savoy** cabbage has deep green, deeply crinkled leaves and a loose head; it is the most tender and mildest of the European cabbages and holds its shape well in cooking. **Red** cabbage has dense purple-red leaves and a slightly peppery flavour. The **wombok**, or Chinese cabbage, sold in Australia also as napa cabbage, is a different species, *Brassica rapa*, with long, pale, crinkled leaves and a mild, sweet, juicy flesh; it is the cabbage of kimchi and of many Chinese dishes.

## Cooking

Raw cabbage, finely shredded, is the basis of coleslaw and of many salads. Salting the shreds and leaving them to drain for an hour before dressing softens them and stops them diluting the dressing. Cooked briefly, by stir-frying, steaming or blanching, cabbage keeps its sweetness and some crunch; cooked long and slowly with fat, onions, bacon, apples, wine or vinegar, it becomes soft and deeply flavoured. Overcooking in plain water produces the strong sulfurous smell for which cabbage is notorious. Whole leaves are blanched until pliable and used to wrap fillings, as in the stuffed cabbage rolls of eastern Europe and the Middle East.

Red cabbage changes colour with acidity. Its anthocyanin pigments turn blue or greenish in neutral or slightly alkaline conditions, and it is usually braised with vinegar, wine or tart apples, which keep it red. Cabbage is also the classic vegetable for fermentation: salted, shredded cabbage ferments into sauerkraut, and wombok into kimchi.

## Buying and storage

A good cabbage is heavy for its size, with crisp, unblemished outer leaves, and in the case of drumhead and red cabbage, a tight, solid head. Whole cabbages keep for two weeks or more in the refrigerator, much longer than leafy greens. Cut halves and quarters should be wrapped closely and used within a few days. Cabbage is sold throughout the year in Australia and is at its best and cheapest in the cooler months, from late autumn into early spring. A quarter of a large drumhead, about 800 g, makes coleslaw for six.

## The gear

A long, sharp cook's knife shreds cabbage finely enough for any purpose: the head is quartered through the core, the core cut out, and each quarter laid flat and sliced as thinly as possible. A mandoline gives finer and more even shreds for coleslaw more quickly. A wide, heavy pot with a lid suits a braise of cabbage, which goes in bulky and cooks down to half its volume or less.`,
    substitutes: [
      { slug: "brussels-sprouts", name: "Brussels sprouts", note: "Shredded, for a slaw" },
      { slug: "kale", name: "Kale", note: "Stronger and chewier" },
    ],
    months: winter,
    sources: [MCGEE6, { work: "alexander" }, { work: "katz" }],
    related: ["brassicas", "lacto-fermentation", "braising", "plants-in-the-kitchen", "osmosis"],
    practice: [
      {
        name: "Coleslaw",
        serves: 6,
        shows:
          "Raw cabbage softened by salt. An hour with salt and sugar draws water from the shreds by osmosis, so that they become pliable but stay crisp, and the dressing is not diluted by the water they would otherwise release in the bowl.",
        ingredients: [
          "800 g green cabbage, finely shredded",
          "2 tsp salt",
          "1 tsp caster sugar",
          "1 carrot, coarsely grated",
          "3 spring onions, thinly sliced",
          "80 g mayonnaise",
          "1 tbsp apple cider vinegar",
          "1 tsp Dijon mustard",
          "black pepper, to taste",
        ],
        steps: [
          "Toss the cabbage with the salt and the sugar in a colander set over a bowl. Leave it for an hour, tossing once or twice, until it has wilted and a good deal of liquid has collected in the bowl.",
          "Gather the cabbage in a clean tea towel and squeeze it firmly to press out as much liquid as you can.",
          "Whisk the mayonnaise, the vinegar and the mustard together in a large bowl. Add the cabbage, the carrot and the spring onions and toss well. Season with pepper and taste before adding any more salt, since the cabbage will already carry some. It keeps, covered and refrigerated, for a day.",
        ],
      },
    ],
  },
  {
    slug: "brussels-sprouts",
    kind: "ingredient",
    parent: "brassicas",
    name: "Brussels sprouts",
    summary: "The small cabbage-like buds that grow along the tall stem of a brassica, best roasted or cooked briefly.",
    aka: ["brussels sprout", "brussel sprouts", "brussel sprout"],
    body: `On the tall stem of this form of *Brassica oleracea*, side buds form in the angles of the leaves from the base upwards, each a miniature cabbage two to four centimetres across. The vegetable is named for the region around Brussels, where it was grown in quantity by the eighteenth century.

## Flavour

Sprouts have the highest glucosinolate content of the common brassicas, and with it a pronounced bitterness and the strongest tendency to turn sulfurous when overcooked. Modern varieties have been bred to be considerably less bitter than older ones. Sprouts grown through cold weather are sweeter, and small, tight sprouts are generally milder than large, loose ones.

## Cooking

The base of each sprout is trimmed and any loose or yellow outer leaves removed. The old practice of cutting a cross in the base, intended to help the core cook as quickly as the leaves, makes little difference and lets in water. Halving the sprouts serves the same end better. They are steamed or boiled for five to seven minutes, until just tender, and served with butter; or halved and roasted at a high temperature, cut side down, until browned and caramelised, which has become the preferred method of many cooks; or sautéed with bacon or pancetta, chestnuts, or garlic and chilli. Raw sprouts are shaved thinly into slaws and dressed with lemon, olive oil and cheese. Their bitterness is balanced by fat, salt, sweetness and acid.

## Buying and storage

Good sprouts are firm, compact and bright green, with tightly wrapped leaves and no yellowing or black spots. Sprouts of similar size cook evenly together. They are refrigerated and are best within a few days, since their flavour strengthens with storage. In Australia they are a winter vegetable, at their best from late autumn to the end of winter.`,
    substitutes: [
      { slug: "cabbage", name: "Savoy cabbage", note: "Shredded, cooks quickly" },
      { slug: "broccoli", name: "Broccoli", note: "Milder, for roasting" },
    ],
    months: [5, 6, 7, 8],
    sources: [MCGEE6, { work: "alexander" }, { work: "food-lab" }],
    related: ["brassicas", "roasting-vegetables", "sauteing", "pancetta"],
    practice: [
      {
        name: "Pan-roasted Brussels sprouts with pancetta",
        serves: 4,
        shows:
          "A brassica cooked briefly and browned rather than boiled. The cut faces caramelise in the pan, a few minutes under a lid cooks the cores through before the sulfur compounds develop, and the bitterness is balanced by the fat and salt of the pancetta and a little acid.",
        ingredients: [
          "500 g Brussels sprouts, trimmed and halved",
          "1 tbsp olive oil",
          "100 g pancetta, diced",
          "3 tbsp water",
          "salt, to taste",
          "1 tbsp apple cider vinegar",
        ],
        steps: [
          "Heat the oil in a large, heavy frying pan over a medium heat and cook the pancetta for about 5 minutes, until its fat has rendered and it is crisp. Lift it out with a slotted spoon, leaving the fat in the pan.",
          "Raise the heat to medium-high. Lay the sprouts in the pan cut side down in a single layer, in two batches if necessary, and cook without moving them for 4 to 5 minutes, until the cut faces are deep brown.",
          "Season with salt, add the water and cover the pan. Cook for 3 to 4 minutes, until a knife passes easily through the core of a sprout.",
          "Uncover, let any remaining water evaporate, then return the pancetta to the pan, add the vinegar and toss. Serve at once.",
        ],
      },
      {
        name: "Shaved Brussels sprout salad",
        serves: 4,
        shows:
          "The same vegetable raw, where slicing it releases its mustard oils and gives a pleasant sharpness. Lemon, olive oil, cheese and nuts supply the acid, fat and salt that balance it.",
        ingredients: [
          "400 g Brussels sprouts, trimmed",
          "2 tbsp lemon juice",
          "3 tbsp olive oil",
          "½ tsp salt",
          "40 g parmesan, shaved",
          "40 g walnuts, toasted and roughly chopped",
        ],
        steps: [
          "Slice the sprouts as thinly as possible, 1 to 2 mm, with a sharp knife or on a mandoline, and separate the slices into a large bowl.",
          "Whisk the lemon juice, the oil and the salt together, pour over the sprouts and toss well. Leave for 10 minutes, so that the dressing softens them slightly.",
          "Toss again, taste for salt and lemon, and scatter with the parmesan and the walnuts.",
        ],
      },
    ],
  },
  {
    slug: "kale",
    kind: "ingredient",
    parent: "brassicas",
    name: "Kale",
    summary: "A leafy brassica that forms no head, with tough, deeply coloured leaves, including curly kale and cavolo nero.",
    aka: ["curly kale", "cavolo nero", "tuscan kale", "lacinato kale", "black kale", "red russian kale"],
    body: `Of the cultivated forms of *Brassica oleracea*, kale stays closest to the wild cabbage: it forms no head and is grown for its loose, thick leaves on tough central ribs. It is among the hardiest of vegetables, standing in the field through frost, which sweetens it.

## Kinds

**Curly kale** has frilled, tightly ruffled green leaves and a robust, slightly bitter flavour. **Cavolo nero**, also called Tuscan or lacinato kale, has long, narrow, blue-black leaves with a puckered surface and a deep, sweetish flavour; it is the kale of Tuscan cooking, essential to *ribollita*, the bread and bean soup. **Red Russian** kale, which belongs to a different species, *Brassica napus*, has flat, deeply cut grey-green leaves with purple ribs, and is the most tender of the three. Young leaves of any kind are sold as *baby kale* for salads.

## Preparation and cooking

The central rib of a mature kale leaf is fibrous and cooks far more slowly than the leaf, so it is usually stripped away by pulling the leaf off along the rib, and either discarded or chopped finely and cooked first. The leaves are then shredded or torn.

Kale is braised or stewed with olive oil and garlic, added to soups and bean dishes, sautéed, or blanched and then dressed. It needs longer cooking than spinach, from five to fifteen minutes depending on the leaf and the method. Baked in a single layer at a moderate temperature with a little oil, torn leaves become crisp *kale chips*. For a raw salad, the shredded leaves are rubbed with salt, oil and lemon juice for a minute or two, which breaks down their structure and makes them tender and less bitter.

## Buying and storage

Kale should be firm and deeply coloured, without yellowing, wilting or damp patches. It is refrigerated loosely wrapped and keeps for several days, longer than most leafy greens. Kale is grown in Australia much of the year and is at its best in the cool months, from late autumn through winter into early spring.`,
    substitutes: [
      { slug: "silverbeet", name: "Silverbeet", note: "More tender, cooks faster" },
      { slug: "cabbage", name: "Savoy cabbage", note: "For soups and braises" },
    ],
    months: winter,
    sources: [MCGEE6, { work: "alexander" }, { work: "hazan" }],
    related: ["brassicas", "leaves", "silverbeet", "soups"],
  },
  {
    slug: "bok-choy",
    kind: "ingredient",
    parent: "brassicas",
    name: "Bok choy",
    summary: "A Chinese brassica with a loose head of spoon-shaped leaves on thick, juicy stems, white or pale green.",
    aka: ["bok choi", "buk choy", "buk choi", "pak choy", "pak choi", "baby bok choy", "shanghai bok choy", "shanghai pak choy", "chinese chard"],
    body: `Bok choy, *Brassica rapa* subspecies *chinensis*, forms a loose rosette of smooth, dark green, spoon-shaped leaves on broad, thick, juicy stems joined at a common base. It is one of the most widely eaten vegetables in China and is grown in quantity in Australia for the Asian vegetable market.

## Names

The names given to this vegetable are confused internationally, and spellings vary. In Australia a convention, used by the New South Wales Department of Primary Industries and by much of the trade, distinguishes two forms. **Buk choy** or **bok choy** refers to the type with white stems, *bok choy* meaning "white vegetable" in Cantonese; **pak choy** refers to the type with pale green, spoon-shaped stems, often sold as *Shanghai pak choy* or *Shanghai bok choy*. Elsewhere the two names are used for either form or the reverse. Both are sold whole, and as *baby bok choy*, small heads that can be cooked halved or whole.

## Cooking

The stems are crisp, juicy and mild; the leaves softer and more spinach-like, with a slight mustard tang. Because the stems take longer to cook than the leaves, larger heads are often separated, the stems cut into pieces and added to the wok or pan a minute before the leaves. Baby bok choy is halved or quartered lengthwise, and the base rinsed well to remove any soil caught between the stems.

Bok choy is stir-fried with garlic and ginger, steamed or blanched and served with oyster sauce, added to soups and noodle broths in the last minute or two, and braised briefly with mushrooms. It cooks in two to four minutes and is best when the stems are just tender and still crisp.

## Buying and storage

Look for firm, unblemished stems and fresh, deep green leaves without yellowing or slime. Bok choy is refrigerated in a bag and is best within two or three days. It is grown throughout the year in Australia, and is at its best in the cooler months, from autumn into early spring.`,
    substitutes: [
      { slug: "gai-lan", name: "Gai lan", note: "More bitter, with thicker stems" },
      { name: "Choy sum", note: "Thinner stems, small yellow flowers" },
      { slug: "silverbeet", name: "Silverbeet", note: "Stems separated, cooked a little longer" },
    ],
    months: [4, 5, 6, 7, 8, 9],
    sources: [{ work: "young" }, { work: "alexander" }],
    related: ["brassicas", "stir-frying", "gai-lan", "steaming", "oyster-sauce"],
  },
  {
    slug: "gai-lan",
    kind: "ingredient",
    parent: "brassicas",
    name: "Gai lan",
    summary: "Chinese broccoli, a brassica grown for its thick, tender stems, broad dark leaves and small flower buds.",
    aka: ["chinese broccoli", "kai lan", "gai laan", "kai laan", "chinese kale"],
    body: `Known in English as Chinese broccoli or Chinese kale, gai lan belongs to the same species as broccoli and cabbage, *Brassica oleracea*, and is grown throughout southern China and Southeast Asia. It has thick, round, blue-green stems, broad, flat, matte leaves and a few small heads of flower buds, sometimes with white flowers beginning to open. It was one of the parents of broccolini.

## Flavour and cooking

Gai lan has a fuller and more bitter flavour than broccoli, with the sweetness of the brassicas in its stems. The stems are the most prized part. Thick stems are peeled at the base, or split lengthwise, so that they cook as quickly as the leaves, and the bunch is trimmed of any woody ends.

In the classic Cantonese preparation the whole stems are blanched in boiling water, often with a little oil and salt, for two to three minutes, until bright green and just tender, then drained, laid on a plate and dressed with oyster sauce, sometimes with a little fried garlic and its oil. Gai lan is also stir-fried with garlic, with ginger and rice wine, or with beef, as in many Cantonese restaurant dishes, and is added to noodle dishes such as the Thai *pad see ew*.

## Buying and storage

Look for firm, straight stems of moderate thickness, with deep green leaves and tight buds, and few open flowers; thick, hollow or woody stems are a sign of age. Gai lan is refrigerated, loosely wrapped, and keeps for a few days. It is grown in Australia throughout the year, and is at its best through the cooler months, from autumn into early spring.`,
    substitutes: [
      { slug: "broccolini", name: "Broccolini", note: "Sweeter and milder" },
      { slug: "broccoli", name: "Broccoli", note: "Cut into long florets with stalk" },
      { slug: "bok-choy", name: "Bok choy", note: "Milder and juicier" },
    ],
    months: [4, 5, 6, 7, 8, 9],
    sources: [{ work: "young" }, { work: "alexander" }],
    related: ["stir-frying", "blanch", "broccolini", "oyster-sauce", "wok"],
  },
  {
    slug: "roots-and-tubers",
    kind: "family",
    parent: "produce",
    name: "Roots and tubers",
    summary: "The underground storage organs of plants, dense with starch or sugar, which keep for months and need long cooking to soften.",
    aka: ["root vegetables", "root vegetable", "root veg"],
    body: `Roots and tubers are the parts of plants that grow underground and store the energy the plant will need to flower, to survive a winter or a dry season, or to grow again. The kitchen groups them together because they share a character: they are dense, firm and rich in starch or sugar, they keep well, and they need longer cooking than leaves, stems or fruits. Botanically they are a mixed group, drawn from unrelated families and from different parts of the plant.

## Roots, tubers and rhizomes

A **root** in the strict sense is a swollen taproot, the main root of the plant, enlarged to store food. Carrots and parsnips, both of the carrot family, are taproots, as are beetroot and the turnip, though in these last two the swollen part includes the base of the stem as well. Celeriac is mainly the swollen base of the stem of a celery plant, with roots growing from it. A **tuber** is a swollen underground stem, not a root: the potato is the classic example, and its "eyes" are buds from which new shoots grow. The sweet potato, despite its name and its use, is a *tuberous root* of an unrelated plant. A **rhizome** is a horizontal underground stem from which roots and shoots grow at intervals; ginger, turmeric and galangal are rhizomes.

## What they have in common

Because they store food through a dormant period, roots and tubers respire slowly after harvest and keep for weeks or months in cool, dark, humid storage. Their cells are packed with starch, as in potatoes and sweet potatoes, or sugars, as in beetroot and carrots, or a mixture, as in parsnips, whose starch converts to sugar in cold weather. They have firm, thick cell walls rich in pectin, and need sustained heat to soften: a carrot cut into chunks takes fifteen to twenty minutes to become tender in simmering water, where a leaf takes a minute.

The traditional rule that roots are started in cold water and green vegetables dropped into boiling water rests on this difference. A dense root brought gradually to the boil cooks more evenly from outside to centre, while a green vegetable is better cooked as quickly as possible to keep its colour.

## Cooking

Roots and tubers are boiled, steamed, mashed and puréed; roasted, where their sugars brown deeply; braised and stewed, in which they give body to the liquid; fried, as chips and crisps; and grated raw into salads. Their sweetness is balanced by acid, salt, bitter leaves and the sharpness of mustard and horseradish, and enriched by butter, cream and spices. They also share a liking for long, slow cooking in the oven, which concentrates their sugars.

## Choosing among them

Potatoes and sweet potatoes are the starchy staples, substantial enough to be the centre of a meal. Carrots, beetroot and parsnips are the sweet roots, roasted, glazed or puréed, and eaten raw in the case of carrots and young beetroot. Turnips and celeriac are less sweet and more savoury, the turnip peppery and the celeriac tasting of celery, and either lightens a mash or purée of potato. Ginger is used as a flavouring rather than as a vegetable, and appears here because it is a rhizome. The radish, though a root, is described among the stalks and bulbs, since it is eaten raw far more often than cooked.

## Storage

Most roots keep best in the refrigerator crisper in a bag that lets some moisture escape, with any leafy tops removed, since leaves continue to draw water from the root. Potatoes and sweet potatoes are the exceptions: both are kept out of the refrigerator, in a cool, dark, airy place.`,
    groups: [
      { title: "Starchy", members: ["potatoes", "sweet-potato"] },
      { title: "Sweet roots", members: ["carrot", "beetroot", "parsnip"] },
      { title: "Sharp and savoury", members: ["turnip", "celeriac"] },
      { title: "Rhizomes", members: ["ginger"] },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["roasting-vegetables", "potatoes-waxy-and-floury", "plants-in-the-kitchen", "starch", "stalks-and-bulbs", "vegetable-cooking-times"],
  },
  {
    slug: "potatoes",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Potatoes",
    summary: "The starchy tubers of Solanum tuberosum, grown in many varieties that range from floury to waxy.",
    aka: ["potato", "spud", "spuds", "new potatoes", "new potato", "chat potatoes", "chats", "baby potatoes", "washed potatoes", "brushed potatoes"],
    body: `Domesticated in the Andes of southern Peru and Bolivia several thousand years ago, the potato, *Solanum tuberosum*, is the swollen underground stem of a nightshade. Spanish explorers brought it to Europe in the sixteenth century, and within two hundred years it had become the staple food of much of northern Europe.

## Structure

A potato tuber is about four-fifths water. The rest is mainly starch, held as granules in the cells of the flesh, with smaller amounts of protein, sugar and fibre and a useful amount of vitamin C. The *eyes* are buds, from which shoots grow when the tuber begins to sprout. The proportion of starch varies with the variety and decides whether a potato cooks to a floury or a waxy texture, the distinction that matters most to the cook; the essay on waxy and floury potatoes explains it and sorts the Australian varieties.

## Cooking

Potatoes are boiled, steamed, baked, roasted, mashed, fried, sautéed, braised and layered into gratins. Boiled potatoes are started in cold, well-salted water, so that they heat through evenly and are seasoned throughout, and cooked at a gentle simmer until the point of a knife slides into them without resistance: about fifteen to twenty minutes for medium potatoes cut in halves or quarters, longer for whole ones. A hard boil breaks up the outside before the centre is done. Steaming suits floury potatoes, which take up water and fall apart when boiled.

Cut potatoes for frying or roasting are often rinsed or soaked in cold water to remove surface starch, which helps them crisp without sticking. Chips are usually fried twice, first at about 160 °C until cooked through and still pale, then, after resting, at about 180 to 190 °C until crisp and golden. Peeled or cut potatoes darken when exposed to the air and are held under cold water until they are cooked.

## Buying in Australia

Potatoes are grown in every Australian state, with the largest crops in South Australia, Victoria, Tasmania and Western Australia, and are available throughout the year. They are sold either *brushed*, with dry soil left on the skin, which protects them from light and helps them keep, or *washed*, which shows the skin but shortens their keeping time. Small potatoes are sold as *chats*, and freshly dug immature potatoes with thin, scuffing skins as *new potatoes*, mainly in late spring and summer.

Potatoes should be firm, without soft spots, sprouts, cracks or green patches. Green areas mark the presence of bitter, toxic glycoalkaloids and are cut away generously.

## Storage

Potatoes are stored in a cool, dark, airy place, in a paper or hessian bag rather than plastic, and kept apart from onions, whose moisture and gases hasten sprouting. They are not refrigerated, for the reasons given in the essay on waxy and floury potatoes. Brushed potatoes stored this way keep for several weeks, washed ones for rather less, and new potatoes, with their thin skins, for only a few days.`,
    substitutes: [
      { slug: "sweet-potato", name: "Sweet potato", note: "Sweeter, softer, cooks faster" },
      { slug: "celeriac", name: "Celeriac", note: "For mash, lighter" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["potatoes-waxy-and-floury", "roasting-vegetables", "deep-frying", "gnocchi", "nightshades"],
  },
  {
    slug: "sweet-potato",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Sweet potato",
    summary: "The sweet, starchy tuberous root of a tropical vine of the morning glory family, most often with orange flesh.",
    aka: ["sweet potatoes", "sweetpotato", "sweetpotatoes", "kumara", "kumaras", "gold sweet potato", "purple sweet potato"],
    body: `Despite its name, the sweet potato, *Ipomoea batatas*, is no relation of the potato: it is the tuberous root of a trailing vine of the morning glory family, native to tropical Central and South America. It is called *kumara* in New Zealand, a name also used in Australia, and in the United States the orange-fleshed kinds are often, and incorrectly, called *yams*. True yams are the tubers of an unrelated tropical plant and are seldom sold in Australia.

## A short history

The sweet potato was domesticated in tropical America several thousand years ago, and it is one of the few crops that crossed the Pacific before Europeans did: its remains have been found in Polynesia from centuries before Columbus, and Māori voyagers brought the kumara to New Zealand, where it became their principal cultivated food. Spanish and Portuguese traders carried it from the Americas to Europe, Africa and Asia in the sixteenth century. It became a staple of southern China and of Japan, where *yaki-imo*, sweet potatoes baked slowly over hot stones, are sold from street carts in winter, and in the American South it is baked, mashed and candied for Thanksgiving. Across Africa and Papua New Guinea it remains a staple food rather than a side dish.

## Kinds

Three kinds are commonly sold in Australia. The **gold** sweet potato, with copper skin and deep orange flesh, is by far the most common and is moist and sweet when cooked. **Red** sweet potatoes, with red-purple skin and white or cream flesh, are drier, starchier and less sweet, closer in texture to a floury potato. **Purple** sweet potatoes have purple flesh as well as skin, coloured by anthocyanins, and are dense and mildly sweet. Most Australian sweet potatoes are grown in Queensland, around Bundaberg, and in northern New South Wales, and they are available throughout the year.

## Cooking

Enzymes in the flesh convert some of its starch to sugar as it heats, as described in the essay on plants in the kitchen, so a sweet potato baked whole and slowly becomes markedly sweeter and more syrupy than one boiled or microwaved quickly. It is baked whole in its skin, roasted in wedges or chunks, mashed or puréed, made into soups, curries and fritters, and fried as chips, which crisp less readily than potato chips because of the sugar and moisture in the flesh. Because sweet potatoes cook faster than potatoes and soften more, they are cut larger when the two are roasted together. The orange colour comes from beta-carotene, which is fat-soluble and stable in cooking.

## Buying and storage

Choose firm, heavy sweet potatoes with smooth, unbroken skins and no soft or sunken spots. Being tropical, they suffer chilling injury in the refrigerator, below about 12 °C, developing hard cores that will not soften in cooking, and off flavours. They are kept instead in a dry, dark and airy place at room temperature, where they keep for two or three weeks.`,
    substitutes: [
      { name: "Pumpkin", slug: "pumpkin", note: "Moister; for roasting and soup" },
      { slug: "potatoes", name: "Potatoes", note: "Starchier, not sweet" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["roasting-vegetables", "plants-in-the-kitchen", "pumpkin", "potatoes"],
    practice: [
      {
        name: "Baked sweet potatoes",
        serves: 4,
        shows:
          "The starch-converting enzyme given time to work. Baked whole, the flesh passes slowly through the range in which the enzyme is active, and comes out soft and syrupy, markedly sweeter than a sweet potato boiled or microwaved.",
        ingredients: [
          "4 gold sweet potatoes, each about 300 g, scrubbed",
          "40 g butter",
          "salt, to taste",
          "80 g sour cream",
          "2 spring onions, thinly sliced",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Prick each sweet potato three or four times with a fork and set them on a tray lined with baking paper, since they leak a sticky syrup as they cook.",
          "Bake for 60 to 75 minutes, until they are completely soft when squeezed and the syrup is bubbling from the holes.",
          "Split each one lengthwise, press the ends to open it, and fill with butter, a pinch of salt, the sour cream and the spring onions.",
        ],
      },
      {
        name: "Roast sweet potato wedges with lime",
        serves: 4,
        shows:
          "Sugar in the flesh, which browns faster than a potato's starch. The wedges are cut thick and turned once, and they brown and soften within half an hour, but they will not crisp as potato does.",
        ingredients: [
          "1 kg gold sweet potatoes, scrubbed and cut into wedges about 3 cm thick at the skin",
          "2 tbsp olive oil",
          "1 tsp smoked paprika",
          "1 tsp salt",
          "1 lime, cut into wedges",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan) and line a large rimmed baking tray with baking paper, to which the sugary juices will not stick.",
          "Toss the wedges with the oil, the paprika and the salt. Spread them on the tray on a cut face, with space between them.",
          "Roast for 15 minutes, turn them onto the other cut face and roast for 10 to 15 minutes more, until a knife slides in easily and the edges are browned. Watch the thin tips, which can burn.",
          "Squeeze over some of the lime and serve with the rest.",
        ],
      },
    ],
  },
  {
    slug: "carrot",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Carrot",
    summary: "The sweet orange taproot of Daucus carota, one of the basic aromatic vegetables and as good raw as cooked.",
    aka: ["carrots", "dutch carrots", "dutch carrot", "baby carrots", "bunched carrots", "heirloom carrots"],
    body: `A member of the family that includes the parsnip, celery, fennel and parsley, the carrot, *Daucus carota*, is grown for its taproot. Early cultivated carrots, grown in Central Asia and the Middle East, were purple or yellow; orange carrots were developed in Europe, most probably in the Netherlands, by the seventeenth century, and are now the standard. Their colour comes from beta-carotene, which the body converts to vitamin A.

## Character

A carrot is sweet, with a sugar content that rises in cold weather, and has a distinctive aromatic flavour from volatile terpenes, which carrot shares with its relatives. The core, which carries water and nutrients up the root, is sometimes paler and tougher than the outer flesh in large carrots. Carrots stored near apples, pears and other fruit that give off ethylene can develop a bitter taste.

## Cooking

Carrots are one of the three vegetables of the French *mirepoix*, the aromatic base of stocks, soups and braises, with onion and celery. They are eaten raw, grated into salads or cut into sticks; boiled, steamed or glazed with butter and a little sugar until the liquid evaporates and coats them; roasted, which concentrates their sweetness; and puréed into soups. Their carotene dissolves in fat and colours it, and is more readily absorbed from cooked carrots eaten with fat than from raw ones. Carrots hold their shape well in long braising. Young carrots need only scrubbing; older ones are peeled.

## Buying and storage

Good carrots are firm, smooth and brightly coloured, without cracks, soft patches or sprouting rootlets. Carrots sold with their leaves attached are sold in Australia as *Dutch* or *bunched* carrots; the leaves should be fresh, and are removed for storage, since they draw moisture from the root. Purple, yellow and white carrots are sold as *heirloom* carrots. Carrots are refrigerated in a bag and keep for several weeks. They are grown in Australia throughout the year, notably in Western Australia, Victoria, Tasmania and South Australia, and have no marked season.`,
    substitutes: [
      { slug: "parsnip", name: "Parsnip", note: "Sweeter and softer, for roasting" },
      { name: "Pumpkin", slug: "pumpkin", note: "For soups and purées" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["mirepoix", "roasting-vegetables", "vegetable-stock", "parsnip", "plants-in-the-kitchen"],
    practice: [
      {
        name: "Glazed carrots",
        serves: 4,
        shows:
          "A root cooked in just enough liquid. The water softens the carrots in the time it takes to evaporate, and what is left of the butter and sugar becomes a glaze, coloured orange by the carotene it has dissolved.",
        ingredients: [
          "600 g carrots, peeled and cut into 1 cm diagonal slices",
          "250 ml water",
          "30 g butter",
          "2 tsp caster sugar",
          "½ tsp salt",
          "1 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Put the carrots in a wide frying pan in a single layer with the water, the butter, the sugar and the salt. The water should come about level with the carrots.",
          "Bring to the boil and cook uncovered over a medium-high heat for 12 to 15 minutes, shaking the pan now and then, until the carrots are tender and the liquid has reduced to a syrupy glaze. If the liquid runs out before the carrots are tender, add a little more water; if they are tender first, raise the heat to boil it off.",
          "Toss the carrots to coat them in the glaze, scatter with the parsley and serve.",
        ],
      },
      {
        name: "Carrot and ginger soup",
        serves: 4,
        shows:
          "The fat-soluble pigment and a dense root softened by simmering. Half an hour in stock lets the carrots be puréed smooth, and the butter and cream dissolve their carotene and deepen the soup's colour.",
        ingredients: [
          "30 g butter",
          "1 brown onion, chopped",
          "1 tbsp ginger, finely grated",
          "800 g carrots, peeled and sliced",
          "1 l vegetable stock",
          "salt, to taste",
          "60 ml thickened cream",
        ],
        steps: [
          "Melt the butter in a large saucepan over a medium heat and cook the onion for about 8 minutes, until soft. Add the ginger and cook for a minute.",
          "Add the carrots, the stock and a good pinch of salt. Bring to the boil, then cover and simmer for 25 to 30 minutes, until the carrots crush easily against the side of the pan.",
          "Blend until smooth, with a stick blender in the pan or in batches in a jug blender with the lid vented. Stir in the cream, thin with a little water if the soup is too thick, and taste for salt.",
        ],
      },
    ],
  },
  {
    slug: "beetroot",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Beetroot",
    summary: "The swollen root of Beta vulgaris, deep red-purple or golden, sweet and earthy, usually cooked whole in its skin.",
    aka: ["beetroots", "beet", "beets", "golden beetroot", "baby beetroot", "chioggia beetroot"],
    body: `Beetroot, the swollen root and stem base of *Beta vulgaris*, shares its species with silverbeet and the sugar beet. In Australia it is the name for the vegetable that North Americans call the beet, and it has a particular place in Australian eating as the sliced, tinned beetroot of the hamburger and the salad sandwich.

## Character

Beetroot is high in sugar and has an earthy flavour from a compound called *geosmin*, the same substance that gives freshly turned soil its smell. Its deep red-purple colour comes from *betalains*, pigments unrelated to the anthocyanins of red cabbage and found in few other vegetables. They are water-soluble and stain hands, boards and anything they touch, and they leach readily into cooking water. Golden beetroot has yellow betalains and stains far less; the Italian variety *Chioggia* has flesh in concentric rings of red and white, which fade when it is cooked.

## Cooking

To keep its colour and flavour, beetroot is usually cooked whole and unpeeled, with the stalks trimmed a few centimetres above the root and the root tail left on. It is boiled for thirty minutes to an hour, depending on size, or wrapped in foil or covered in a dish with a little water and roasted at about 200 °C for forty-five minutes to an hour and a half, until a skewer passes easily into the centre. The skins then rub off easily while the beetroot is still warm. Cooked beetroot is dressed with vinegar or citrus, which brightens its colour and balances its sweetness, and is served with goat's cheese, feta, horseradish, walnuts, orange or dill. Raw beetroot can be grated or shaved thinly into salads. Beetroot is the base of borscht.

The young leaves are tender and can be cooked like silverbeet or added raw to salads.

## Buying and storage

Choose firm, smooth beetroot of small to medium size, heavy for their size, with fresh leaves if sold in bunches. Large roots may be woody. The leaves are removed for storage, and the roots refrigerated in a bag, where they keep for two weeks or more. Beetroot is grown in Australia throughout the year and is at its sweetest in the cooler months, from late autumn into spring.`,
    substitutes: [{ slug: "carrot", name: "Carrot", note: "For roasting; without the earthiness" }],
    months: [5, 6, 7, 8, 9, 10],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["plants-in-the-kitchen", "roasting-vegetables", "quick-pickles", "silverbeet", "goats-cheese"],
  },
  {
    slug: "parsnip",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Parsnip",
    summary: "A cream-coloured taproot related to the carrot, sweet and nutty, and at its best after cold weather.",
    aka: ["parsnips"],
    body: `Before the potato reached Europe, the parsnip, *Pastinaca sativa*, was one of the principal starchy vegetables of the northern European winter, and before cane sugar was cheap it sweetened cakes and jams. It is the long, cream-coloured taproot of a plant of the carrot family, native to Europe and western Asia.

## Character

Parsnips are starchier than carrots and, once cooked, distinctly sweeter, with a nutty, aromatic flavour. In the ground through cold weather, the root converts part of its starch to sugar, and parsnips harvested after frost are noticeably sweeter than those dug in warm conditions. Large, old parsnips have a woody central core, which is cut out before cooking; small and medium ones can be cooked whole.

## Cooking

Parsnips are best roasted, when their sugars caramelise at the edges, and are traditional with roast beef and roast chicken. They are also mashed or puréed, alone or with potato, often with butter, cream and a little nutmeg; made into soups, which take well to curry spices; glazed like carrots; and cut into thin slices and fried as crisps. They cook more quickly than carrots and become soft and floury, and in a mixed roasting tray they are cut a little larger or added later. Peeled parsnips darken in air and are cooked promptly or held in cold water.

## Buying and storage

Choose firm, smooth, unblemished parsnips of small to medium size, with no limpness or brown patches. They are refrigerated in a bag and keep for two weeks or more. Parsnips are available in Australia much of the year and are at their best from late autumn through winter.`,
    substitutes: [
      { slug: "carrot", name: "Carrot", note: "Less sweet, firmer" },
      { slug: "celeriac", name: "Celeriac", note: "For purée and mash" },
    ],
    months: [5, 6, 7, 8],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["roasting-vegetables", "carrot", "roots-and-tubers", "soups"],
  },
  {
    slug: "turnip",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Turnip",
    summary: "The white, purple-shouldered root of a brassica, crisp and peppery raw and mild and sweet when cooked.",
    aka: ["turnips", "baby turnips", "baby turnip"],
    body: `Round and white, with a purple flush where its top has been exposed to the light, the common turnip is the swollen root and stem base of *Brassica rapa*, the species of bok choy and the Chinese cabbage. It has been grown in Europe and Asia since prehistoric times, as food for people and as winter fodder for stock.

The turnip is distinct from the **swede**, *Brassica napus*, a larger root with yellow flesh and a sweeter, stronger flavour, which is called *rutabaga* in North America. In Scotland and parts of northern England the swede is called a turnip, and *neeps*, served with haggis, are swedes.

## Character and cooking

A turnip has crisp, white, juicy flesh with a peppery bite from the mustard oils it shares with other brassicas. Small, young turnips are mild and sweet and need no peeling; older, larger ones are stronger and may be bitter or woody, and their skins are peeled thickly.

Young turnips are glazed in butter, stock and a little sugar, roasted, braised alongside duck, lamb or pork, whose richness they cut, or sliced raw into salads. Larger turnips are added to soups and stews, or mashed with potato. In Japanese cooking small white turnips, *kabu*, are simmered in dashi and pickled, and in the Middle East turnips pickled with beetroot are coloured a vivid pink. Turnip tops, and the related *cime di rapa* of southern Italy, a form of the same species grown for its leaves and buds, are eaten as bitter greens.

## Buying and storage

Choose turnips that are firm and smooth, heavy for their size, with fresh leaves if any are attached. The leaves are removed for storage and the roots refrigerated, where they keep for one to two weeks. Turnips are a cool-season crop in Australia, at their best through late autumn and winter.`,
    substitutes: [
      { name: "Swede", note: "Sweeter and denser" },
      { name: "Kohlrabi", note: "Milder and juicier" },
      { slug: "radish", name: "Radish", note: "Raw, in salads" },
      { slug: "celeriac", name: "Celeriac", note: "In mash or soup" },
    ],
    months: [5, 6, 7, 8],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["brassicas", "roasting-vegetables", "quick-pickles", "dashi", "radish"],
  },
  {
    slug: "celeriac",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Celeriac",
    summary: "A knobbly root of a variety of celery, with dense white flesh that tastes of celery and parsley.",
    aka: ["celery root", "celery roots", "celeriac root"],
    body: `A variety of celery grown not for its stalks but for the swollen base of its stem, celeriac (*Apium graveolens* var. *rapaceum*) forms a rough, round, knobbly mass with a tangle of small roots at its base. Beneath its thick, brown, gnarled skin is dense, creamy-white flesh with the flavour of celery and parsley and a nutty sweetness. It is popular in France, Germany and central Europe and has become well known in Australia in the last few decades.

## Preparation

The skin is too thick and knobbly for a peeler, and is cut away with a knife, first the top and base so the root stands steady, then the sides in downward strokes. The flesh darkens quickly once cut, as its enzymes react with the air, and cut pieces are dropped into water acidulated with lemon juice or vinegar until they are used.

## Cooking

Raw celeriac is cut into fine matchsticks for *céleri rémoulade*, the French salad in which it is dressed with a mustard mayonnaise. Cooked, it is softer and sweeter. It is boiled or steamed and puréed, often with potato and plenty of butter or cream, as a lighter accompaniment for game and roasts; made into soups; roasted in chunks or whole; gratinated; and added to braises and stews. It cooks in about the same time as potato cut to the same size.

## Buying and storage

Choose celeriac that is firm and heavy for its size; a light one may be hollow or spongy at the centre. Smaller roots have less waste. Celeriac keeps well, refrigerated, for two weeks or more. It is a cool-season crop in Australia, at its best from autumn through winter.`,
    substitutes: [
      { slug: "celery", name: "Celery", note: "With potato, in soup or purée" },
      { slug: "parsnip", name: "Parsnip", note: "Sweeter, for purée" },
      { slug: "turnip", name: "Turnip", note: "Sharper" },
    ],
    months: [4, 5, 6, 7, 8],
    sources: [MCGEE6, { work: "alexander" }, { work: "larousse" }],
    related: ["celery", "mayonnaise-and-aioli", "potatoes", "soups", "plants-in-the-kitchen"],
  },
  {
    slug: "ginger",
    kind: "ingredient",
    parent: "roots-and-tubers",
    name: "Ginger",
    summary: "The pungent, aromatic rhizome of Zingiber officinale, used fresh, dried, pickled and candied throughout Asian and European cooking.",
    aka: ["fresh ginger", "ginger root", "root ginger", "young ginger", "green ginger", "knob of ginger"],
    body: `The rhizome, or underground stem, of a tropical plant native to southern Asia, ginger (*Zingiber officinale*) is related to turmeric, galangal and cardamom. It is among the oldest of traded spices, and is used fresh in the cooking of China, Japan, South and Southeast Asia, and dried, mainly in baking, in Europe. Fresh ginger is sometimes called *green ginger* in Australia, meaning fresh rather than dried.

## Flavour

The pungency of fresh ginger comes from *gingerols*, compounds related to the capsaicin of chillies and the piperine of pepper. When ginger is dried, gingerols are partly converted into *shogaols*, which are more pungent, so ground dried ginger is hotter and less fresh in flavour; with cooking, they are partly converted into *zingerone*, which is milder and sweeter. Fresh ginger also has a bright, citrusy aroma from volatile oils that dried ginger lacks.

## Young and mature ginger

Young ginger is harvested early, before it has fully matured, and has thin, translucent, pink-tinged skin, juicy flesh, little fibre and a mild flavour. It is the ginger used for pickled sushi ginger and for candying, and can be sliced and eaten with little cooking. Mature ginger, harvested later, has a tough, tan skin, more fibre and greater pungency, and is the ginger generally sold. Australia has a long-established ginger industry on Queensland's Sunshine Coast, which grows ginger for confectionery as well as for the fresh market.

## Use

Fresh ginger is peeled, most easily by scraping with the edge of a teaspoon, and grated, sliced into coins or matchsticks, or crushed. Grated finely, it releases its juice and flavours a dish evenly; sliced, it gives a milder flavour and can be removed. With garlic and spring onion it is one of the basic aromatics of Chinese cooking, and it is used in curries, marinades, soups, steamed fish, tea, and in desserts and baking.

Raw ginger contains a protein-digesting enzyme, *zingibain*, that tenderises meat in a marinade and prevents gelatine from setting if raw ginger juice is added to a jelly; cooking destroys it.

## Buying and storage

Fresh ginger should be firm and heavy, with smooth, taut skin; wrinkled skin and fibrous, dry flesh show age. It keeps for a few weeks wrapped in the refrigerator, and freezes well; frozen ginger can be grated without thawing. Australian-grown ginger is available for most of the year.`,
    substitutes: [{ name: "Ground ginger", note: "About ¼ teaspoon for 1 tablespoon fresh; hotter, without the freshness" }],
    sources: [MCGEE8, { work: "thesaurus" }, { work: "alexander" }],
    related: ["stir-frying", "spices", "turmeric", "curry-pastes-and-spice-pastes", "chillies-and-their-heat"],
  },
  {
    slug: "nightshades",
    kind: "family",
    parent: "produce",
    name: "Nightshades",
    summary: "The vegetables of the family Solanaceae, among them the capsicum, the chilli and the eggplant, warm-season fruits cooked as vegetables.",
    aka: ["nightshade", "solanaceae"],
    body: `The nightshades are the plants of the family *Solanaceae*, which takes its common name from the deadly nightshade, *Atropa belladonna*, and includes tobacco and a number of other poisonous plants alongside some of the most important vegetables in the world. Those eaten are the potato, the tomato, the capsicum and the chilli, the eggplant, the tomatillo and the cape gooseberry. All but the eggplant came from the Americas, and reached Europe, Asia and Africa only after the voyages of the sixteenth century. The eggplant was domesticated in India and Southeast Asia and came west by way of the Arab world.

In this library the tomato has a family of its own, since its varieties are many and distinct, and the potato is described among the roots and tubers, with which it is cooked. The capsicum, the chilli and the eggplant are described here.

## What they have in common

Apart from the potato, the edible nightshades are fruits in the botanical sense, the seed-bearing parts of the plant, but are cooked and eaten as vegetables. They are warm-season crops, sensitive to cold in the field and after harvest. Held below about 7 to 10 °C, according to the vegetable, their tissues suffer *chilling injury*, developing pitting, softening, a loss of flavour and, in the eggplant, browning of the seeds and flesh, so they are best kept in a cool room rather than the refrigerator if they will be eaten within a few days. They are summer vegetables, at their best in Australia from December into autumn.

The family is known for the alkaloids that make many of its wild members poisonous. In the edible species these are present chiefly in the leaves and stems and in unripe fruit, and in potatoes that have turned green in the light. In ripe fruit, and in sound potatoes, the levels are too low to matter. The suggestion that nightshades as a group cause inflammation or arthritis is widely repeated but is not supported by good evidence.

## Cooking

The nightshade fruits share an affinity with olive oil, garlic, onion, basil and one another, and they are cooked together in many of the summer dishes of the Mediterranean, among them ratatouille, caponata, peperonata and the Turkish *imam bayıldı*. Capsicums and eggplants are both transformed by charring or roasting, which softens them and gives them a smoky sweetness, and both are stuffed and baked. The capsicum and the chilli are a single species in most cases, and differ chiefly in the presence or absence of capsaicin, the compound that makes chillies hot.

## Choosing among them

The capsicum is sweet and juicy, eaten raw in salads or cooked until soft and sweet. The eggplant is never eaten raw, has little flavour of its own, and takes on the oil, spices and sauces it is cooked with, becoming creamy and rich. Chillies are used for their heat and flavour, in quantities measured by the cook's and the household's tolerance.`,
    groups: [
      { title: "Capsicums and chillies", members: ["capsicum", "chillies"] },
      { title: "Eggplants", members: ["eggplant"] },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["tomatoes", "potatoes", "chillies-and-their-heat", "roasting-vegetables", "produce"],
  },
  {
    slug: "capsicum",
    kind: "ingredient",
    parent: "nightshades",
    name: "Capsicum",
    summary: "The large, sweet, thick-walled fruit of Capsicum annuum, green when unripe and red, yellow or orange when ripe.",
    aka: ["capsicums", "bell pepper", "bell peppers", "peppers", "sweet pepper", "sweet peppers", "red capsicum", "green capsicum", "yellow capsicum"],
    body: `Australians call it by its botanical name. The large, sweet, thick-walled fruit of *Capsicum annuum*, the species that also includes most chillies, is the *bell pepper* of North America and simply the *pepper* of Britain. It contains no capsaicin, owing to a single recessive gene, and so has none of the heat of its relatives.

## Colour and ripeness

All capsicums begin green, and most ripen to red; varieties bred for the purpose ripen to yellow, orange or a purplish brown. Green capsicums are unripe. Their flavour is grassy and slightly bitter, from a volatile compound, a methoxypyrazine, that is also responsible for the green notes of cabernet sauvignon. As the fruit ripens, its chlorophyll breaks down, carotenoid pigments develop, and its sugar content rises considerably; a red capsicum is much sweeter and fruitier than a green one, and richer in vitamin C and beta-carotene. Red, yellow and orange capsicums cost more because they stay longer on the plant.

## Cooking

Capsicums are eaten raw, cut into strips for salads and crudités; stir-fried and sautéed, where they keep some crunch; stuffed and baked; and stewed slowly with onions and tomatoes, as in the Italian *peperonata* and the Basque *piperade*, until soft and sweet.

Roasted capsicum has a softer texture and a smoky sweetness. The whole capsicum is charred on all sides over a gas flame, under a hot grill, on a barbecue or in a very hot oven, until its skin is blackened and blistered and the flesh has collapsed. It is then covered in a bowl or wrapped for ten to fifteen minutes, so that the steam loosens the skin, which slips off easily. The seeds and core are removed, and the flesh is torn into strips. Rinsing under the tap makes peeling easier but washes away some flavour. Roasted capsicums are dressed with olive oil, garlic and vinegar, puréed into sauces such as the Spanish *romesco* and the Middle Eastern *muhammara*, or kept under oil in the refrigerator.

## Buying and storage

Choose capsicums that are firm, glossy and heavy for their size, with taut skin and a green, fresh stem; wrinkles and soft spots show age. Capsicums are grown in Queensland in winter and in the southern states in summer, and are sold throughout the year, but they are at their best and cheapest from summer into autumn. They keep for about a week in the refrigerator crisper. A household refrigerator is colder than the 7 °C or so below which capsicums are injured, so a longer stay brings soft, sunken patches, and they are best bought for use within a few days.`,
    substitutes: [
      { name: "Jarred roasted capsicum", note: "For sauces and salads, ready peeled" },
      { slug: "chillies", name: "Long mild chillies", note: "Some heat; use fewer" },
    ],
    months: summer,
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["nightshades", "roasting-vegetables", "chillies-and-their-heat", "grilling-under-the-oven-grill", "plants-in-the-kitchen"],
  },
  {
    slug: "eggplant",
    kind: "ingredient",
    parent: "nightshades",
    name: "Eggplant",
    summary: "The glossy, spongy-fleshed fruit of Solanum melongena, which turns soft and creamy with thorough cooking.",
    aka: ["eggplants", "aubergine", "aubergines", "brinjal", "brinjals", "lebanese eggplant", "japanese eggplant", "thai eggplant"],
    body: `Domesticated in India and Southeast Asia, the eggplant, *Solanum melongena*, reached the Mediterranean with Arab traders in the Middle Ages. Its English name comes from early white, egg-shaped varieties; in Britain and France it is the *aubergine*, and in India and South Africa the *brinjal*.

## Kinds

Several forms are sold in Australia. The large **globe** or **common** eggplant, oval and deep purple-black, is the most widely grown. **Lebanese** eggplants are long, slender and purple, with thinner skins, fewer seeds and a sweeter flesh. **Japanese** and **Chinese** eggplants are longer and thinner still, lilac to deep purple, and tender. **Thai** eggplants are small, round and green and white, with a crisp, slightly bitter flesh, and are added to curries; the tiny **pea eggplants** are used whole in Thai cooking. White and striped varieties are also grown.

## Structure

The flesh of an eggplant is a spongy tissue full of tiny air pockets. When raw eggplant is fried, the air pockets soak up oil and the vegetable can absorb a remarkable quantity of it. As the cells collapse with continued cooking, much of the oil is released again. Eggplant is unpleasant undercooked, being rubbery and squeaky, and is cooked until it is completely soft and creamy throughout.

## Salting

Salting cut eggplant and leaving it to drain for thirty minutes to an hour was once done to draw out bitterness. Modern varieties are much less bitter, and the main effect of salting today is that it draws out water and collapses the air spaces in the flesh, so that the eggplant absorbs less oil in frying and becomes silky. The salted pieces are rinsed or patted dry before cooking. Microwaving the cut pieces briefly has a similar collapsing effect.

## Cooking

Eggplant is fried, often after salting, for *parmigiana* and moussaka; roasted or grilled in slices brushed with oil; stewed with tomatoes and other summer vegetables in ratatouille and caponata; braised in Chinese dishes with garlic, chilli and black vinegar; cooked in curries; and stuffed and baked. Charred whole over a flame or a barbecue until the skin is black and the flesh has collapsed, then scooped out, it gives the smoky purée of *baba ghanoush* and the Indian *baingan bharta*. Its mild flavour takes on whatever it is cooked with, and pairs especially well with garlic, tomato, miso, yoghurt, sesame and lamb.

## Buying and storage

A good eggplant is firm, glossy and heavy for its size, with tight, unblemished skin and a fresh green calyx. Soft, dull or wrinkled fruit is old and may be bitter and seedy. Eggplants are sensitive to cold and are best kept in a cool place and used within a few days. They are grown in Australia mainly in Queensland and are at their best from summer into mid-autumn.`,
    substitutes: [{ slug: "zucchini", name: "Zucchini", note: "Firmer and moister; less oil" }],
    months: summer,
    sources: [MCGEE6, { work: "alexander" }, { work: "food-lab" }],
    related: ["nightshades", "salt", "roasting-vegetables", "shallow-frying", "miso"],
  },
  {
    slug: "chillies",
    kind: "ingredient",
    parent: "nightshades",
    name: "Chillies",
    summary: "The hot fruits of plants of the genus Capsicum, fresh or dried, used for their heat and their fruity flavour.",
    aka: [
      "chilli",
      "chili",
      "chilies",
      "chile",
      "chiles",
      "chilli pepper",
      "chilli peppers",
      "hot pepper",
      "hot peppers",
      "long red chilli",
      "long red chillies",
      "bird's eye chilli",
      "bird's eye chillies",
      "jalapeño",
      "jalapeños",
      "jalapeno",
    ],
    body: `Any *Capsicum* fruit that contains capsaicin is a chilli. The plants are native to the Americas, and the hot fruits come from several species. Australian usage spells the word *chilli*, with two l's; American writers use *chili*, or the Spanish *chile*. Where the heat sits in the fruit, how it is measured and how it is handled are the subject of the essay on chillies and their heat.

## Kinds sold in Australia

The chilli most commonly sold in Australian greengrocers and supermarkets is the **long red chilli**, a cayenne type about 10 to 15 centimetres long and of moderate heat, also sold green, picked unripe. It is the chilli meant when a recipe asks for "a long red chilli" without further description. The **bird's eye chilli**, small and slender, red or green, sometimes sold as the Thai chilli, is much hotter and is the chilli of Thai and much Southeast Asian cooking. **Jalapeños**, plump, thick-walled and green or red, are moderately hot and are often pickled or stuffed. **Habaneros** and the related Scotch bonnets, lantern-shaped and orange, red or yellow, are among the hottest varieties commonly sold, with a distinctive fruity, floral aroma. Mild, pale yellow-green **banana chillies** are stuffed or fried. Specialist growers and farmers' markets sell many other varieties in season, and Asian, Indian and Latin American grocers sell dried chillies of their own cuisines: Kashmiri for colour, the smoked jalapeño or *chipotle*, the dried poblano or *ancho*, and the small, fierce dried chillies of Sichuan and Thai cooking.

## Preparation and use

A chilli is milder with its pale inner ribs and seeds scraped out, since most of its heat sits there. Hot varieties are cut wearing gloves, and the hands, knife and board are washed with soap afterwards. Fresh chillies are sliced into stir-fries, curries, salads and salsas, pounded into curry pastes and sambals, and pickled in vinegar; they are also charred whole over a flame or under the grill, like a capsicum, and peeled, which softens their heat and adds a smoky sweetness. Dried chillies are toasted briefly in a dry pan, then soaked in hot water and puréed, or fried in oil, which takes up their colour and heat.

Chillies vary in heat even within a variety and from one batch to the next, so a small piece is tasted before deciding how many to use.

## Buying and storage

Fresh chillies should be glossy, firm and smooth-skinned, with fresh green stems; soft or wrinkled fruit is past its best. They keep for a week or more in the refrigerator, wrapped in paper inside a bag, and freeze well whole; frozen chillies can be sliced without thawing. They can also be dried by threading them on string and hanging them in a warm, dry, airy place, and dried chillies keep their heat for a year or more in an airtight jar, though their colour and aroma fade. Chillies are grown in Australia throughout the year, with northern crops in winter, and are at their best and most varied from summer into autumn.`,
    substitutes: [
      { slug: "chilli-flakes", name: "Chilli flakes", note: "About ½ teaspoon for one long red chilli" },
      { name: "Chilli paste or sambal", note: "Adds salt and other flavours" },
      { slug: "capsicum", name: "Capsicum", note: "For the flavour without the heat" },
    ],
    months: summer,
    sources: [MCGEE8, { work: "alexander" }, { work: "thesaurus" }],
    related: ["chillies-and-their-heat", "capsicum", "chilli-flakes", "curry-pastes-and-spice-pastes", "quick-pickles"],
  },
  {
    slug: "concasse",
    kind: "term",
    name: "Concasse",
    summary: "Tomato that has been peeled, seeded and cut into small, even dice.",
    body: `*Concasse*, or *tomate concassée*, is tomato flesh that has been peeled, seeded and cut into dice, used raw as a garnish or briefly cooked as a light sauce. The word comes from the French *concasser*, to crush or pound coarsely, and in classical French usage it applies to anything roughly chopped or crushed, such as peppercorns or ice; in modern kitchens it refers almost always to tomatoes.

To prepare it, the tomato is cored, scored with a shallow cross at its base, plunged into boiling water for ten to thirty seconds until the skin begins to lift, and refreshed in iced water. The skin is then peeled away, the tomato quartered, and the seeds and jelly scraped out, leaving the firm outer walls, which are cut into small, regular dice. Some cooks reserve the seeds and jelly, which carry much of the tomato's flavour, to add to a sauce or stock. Concasse is used in sauces finished at the last moment, in salsas and dressings, over fish and pasta, and as a garnish. It is best made in summer, with ripe tomatoes.`,
    sources: [{ work: "pro-chef" }, { work: "larousse" }, { work: "escoffier" }],
    see: "tomatoes",
    related: ["tomatoes", "blanch", "refresh", "the-classic-cuts"],
  },
  {
    slug: "chiffonade",
    kind: "term",
    name: "Chiffonade",
    summary: "Leaves rolled tightly and sliced across into fine ribbons.",
    body: `A *chiffonade* is a cut in which leaves, usually of herbs or leafy vegetables, are sliced into fine ribbons. The word comes from the French *chiffon*, a rag. The leaves are washed and dried, stacked flat on one another, rolled tightly lengthwise into a cylinder and then sliced thinly across the roll with a sharp knife, so that they fall away as long, even threads, usually 1 to 3 millimetres wide.

The cut is applied to basil, sage, mint, spinach, sorrel, lettuce and silverbeet, among others, and is used to garnish soups, salads, pasta and other dishes, or to cook leaves quickly and evenly; in classical French cookery, sorrel or lettuce in chiffonade, softened in butter, was a standard garnish for soups. A sharp knife and a single slicing stroke are needed, since a dull knife bruises the leaves, and bruised basil and mint blacken within minutes; for the same reason the chiffonade is cut just before it is used.`,
    sources: [{ work: "pro-chef" }, { work: "pepin" }, { work: "larousse" }],
    see: "the-classic-cuts",
    related: ["the-classic-cuts", "basil", "knives", "holding-and-using-a-knife"],
  },
  {
    slug: "zest",
    kind: "term",
    name: "Zest",
    summary: "The thin, coloured outer layer of citrus peel, rich in aromatic oils, removed without the bitter white pith beneath.",
    body: `Zest is the outermost, coloured layer of the peel of a citrus fruit, called the *flavedo*, together with the aromatic oil it contains. The oil is held in small glands visible as pores on the surface of the fruit, and it carries the fruit's characteristic aroma more intensely than the juice does. Beneath the zest lies the *pith*, or *albedo*, a white, spongy layer that is bitter and is left behind.

Zest is removed with a fine rasp grater such as a microplane, which takes only the coloured layer and gives a fine, moist zest that disperses through a batter, dressing or sauce; with a citrus zester, a small tool that cuts thin strands for garnishing; or with a vegetable peeler or small knife, in strips for infusing syrups, stocks, braises and cocktails, which are removed before serving or cut into fine julienne. Only light pressure is used, so as not to cut into the pith. A fruit is zested before it is juiced, since the whole fruit is far easier to hold and grate.

Most citrus sold in Australia is washed and coated with a thin food-grade wax after harvest to reduce moisture loss. Fruit to be zested is scrubbed in warm water and dried first, or unwaxed fruit is bought from growers and markets.`,
    sources: [{ work: "mcgee", where: "Chapter 7, A Survey of Common Fruits" }, { work: "pro-chef" }, { work: "larousse" }],
    see: "citrus",
    related: ["citrus", "lemon", "lime", "orange"],
  },
];
