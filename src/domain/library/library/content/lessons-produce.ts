import type { Entry } from "../entry";

const MCGEE5 = { work: "mcgee", where: "Chapter 5, Edible Plants: An Introduction to Fruits and Vegetables, Herbs and Spices" } as const;
const MCGEE6 = { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" } as const;

export const lessonsProduce: readonly Entry[] = [
  {
    slug: "salads",
    kind: "technique",
    name: "Salads",
    summary:
      "Raw leaves and vegetables dressed with oil, acid and salt: keeping the leaves crisp and dry, balancing the dressing, and bringing the two together at the right moment.",
    body: `A salad, in the sense this entry takes, is a dish of raw leaves or vegetables dressed with oil, acid and salt. Its making is simple in outline and depends on a few details: the leaves must be crisp, clean and dry, the dressing balanced, and the two brought together shortly before the salad is eaten. Salads of sturdier ingredients, such as cabbage, cucumber, tomatoes, beans or potatoes, follow the same principles with more latitude, since they do not wilt, and some of them are better dressed ahead.

## Why it works

A crisp leaf is one whose cells are fully inflated with water, pressing outward against their walls. A leaf that has lost water after harvest goes limp, and it can usually be revived by soaking it in cold water for ten or fifteen minutes, during which its cells take water back in by osmosis.

Once crisp, the leaf must be dry before it is dressed, for two reasons. Oil and water do not mix, so an oil-based dressing slides off a wet leaf instead of coating it; and the water left on the leaves dilutes the dressing, which collects in the bottom of the bowl, thin and underseasoned.

Dressing a leaf also begins to destroy it. The surface of a leaf is covered with a thin, waxy *cuticle* that repels water but not oil. Oil spreads across the cuticle and seeps through it into the spaces between the cells, displacing the air there, and the leaf darkens and collapses. Salt draws water out of the cells by osmosis and wilts them further, and acid damages their membranes. A delicate leaf dressed for more than a few minutes is visibly limp, which is why a green salad is dressed at the last moment, and why its dressing is used sparingly.

The dressing itself is a balance of fat, acid and salt. The usual proportion for a vinaigrette is about three parts oil to one of vinegar, a little less oil with a mild vinegar or lemon juice, and the right balance for a given salad is judged by tasting the dressing on a leaf rather than from the spoon. Mustard, honey or a little egg yolk helps hold the oil and vinegar together; the entry on vinaigrette explains the emulsion.

## A short history

The word comes from the Latin *herba salata*, salted greens, and the Romans ate raw leaves dressed with salt, oil and vinegar much as they are dressed now. In 1699 the English diarist and gardener John Evelyn published *Acetaria: A Discourse of Sallets*, a book devoted to the raw leaves and herbs of the salad and how to dress them, which already insists that they be fresh, clean and dried before dressing. French custom served a plain green salad after the main course, to refresh the palate. Most cuisines have their own salads: the *salade niçoise* of Nice; the *fattoush* of Lebanon, with toasted pieces of stale flatbread; the Greek village salad of tomato, cucumber and feta; the Thai *yam*, dressed with lime juice, fish sauce and chilli; and the Caesar salad, created in Tijuana in the 1920s by the restaurateur Caesar Cardini.

## Choosing leaves

The lettuces sold in Australia range from the crisp and watery to the soft and tender. Iceberg is crisp and mild, and holds up to a heavy dressing; cos, also called romaine, has long, crunchy ribs and a fuller flavour; butter lettuce is soft and tender, and wants only a light dressing. Oak leaf and coral lettuces, red and green, are loose and delicate, and are the usual basis of the mixed leaves sold as mesclun. To these can be added peppery leaves, such as rocket and watercress, and bitter ones, such as witlof, radicchio and frisée, which give a salad more interest than mild lettuce alone. The entries on lettuces and on leaves describe each.

Whole heads keep longer than washed leaves sold loose or in bags, which begin to deteriorate soon after they are cut. A good head is crisp, heavy for its size and free of brown or slimy patches. For a green salad served beside a main course, allow about a large handful of leaves, roughly 40 g, for each person.

## The gear

A **salad spinner** is the one piece of equipment a salad needs, since it dries washed leaves far more thoroughly and gently than shaking them in a colander or patting them with a towel, and it washes and dries herbs equally well. A large, wide bowl, considerably larger than the leaves seem to require, lets them be tossed with the dressing without bruising, and the cook's clean hands toss them more gently and evenly than any utensil. A screw-top jar mixes a dressing by shaking and keeps what is left over. Leaves may be torn by hand or cut with a sharp knife; either serves, provided it is done shortly before the salad is dressed.

## Method

1. Fill a sink or a large bowl with cold water and plunge the leaves into it, swishing them gently. Lift them out, leaving the grit behind in the water, and repeat with fresh water if they are gritty. Leaves that are limp can be left in the water for ten or fifteen minutes to crisp.
2. Dry the leaves thoroughly in a salad spinner, in batches, and spread them on a clean tea towel to remove the last of the water. They can be rolled loosely in the towel and kept in the refrigerator for a few hours until needed.
3. Make the dressing, usually about one part acid to three parts oil, with salt and any mustard, garlic or shallot, and taste it on a leaf.
4. Just before serving, put the leaves in a large bowl, sprinkle them lightly with salt, and add the dressing a little at a time, tossing gently with the hands, until every leaf glistens and no dressing is left pooled in the bowl.
5. Serve the salad at once.

## Common faults

A salad that is watery, with dressing pooled at the bottom of the bowl, was made with leaves that were not dried. One that is limp and dark was dressed too soon or with too much dressing. A salad that tastes flat usually needs more salt, which a dressing alone rarely provides; one that tastes harsh has too much acid for its oil, or a vinegar too strong for its leaves.

## Salads that are dressed ahead

Sturdy vegetables are not damaged by a dressing and are often improved by one. Shredded cabbage, sliced cucumber and onion, tomatoes, cooked potatoes, beans and grains take up the dressing over half an hour or more, and salting them first draws out their juices, which then become part of the dressing, as in a tomato salad or a Greek salad. Cabbage and cucumber may be salted and drained first, so that their water does not dilute the dressing, as in coleslaw. Potatoes, beans and lentils are dressed while they are still warm, when they absorb it most readily.`,
    sources: [MCGEE6, { work: "sfah", where: "Acid" }, { work: "food-lab" }, { work: "larousse", where: "Salad" }],
    suits: ["lettuces", "leaves", "rocket", "cucumber", "cabbage", "tomatoes"],
    related: ["vinaigrette", "dressings-and-dipping-sauces", "lettuces", "leaves", "osmosis", "emulsions"],
    practice: [
      {
        name: "Greek salad",
        serves: 4,
        shows:
          "A salad of sturdy vegetables that is improved by salt and time. The tomatoes and cucumber give up their juices to the salt and vinegar, and with the oil those juices become the dressing; there are no leaves to wilt.",
        ingredients: [
          "4 ripe tomatoes, cut into wedges",
          "1 Lebanese cucumber, halved lengthwise and thickly sliced",
          "1 green capsicum, thinly sliced into rings",
          "½ red onion, thinly sliced",
          "1 tbsp red wine vinegar",
          "salt, to taste",
          "16 kalamata olives",
          "200 g feta, in one piece",
          "1 tsp dried oregano",
          "80 ml extra virgin olive oil",
        ],
        steps: [
          "Put the tomatoes, the cucumber, the capsicum and the onion in a wide bowl. Sprinkle them with salt and the vinegar and toss gently.",
          "Leave for 10 minutes, until the vegetables have released some of their juice.",
          "Scatter the olives over the vegetables and lay the feta on top in a single slab. Sprinkle the feta with the oregano and pour the oil over everything. Serve with bread to soak up the juices.",
        ],
      },
    ],
  },
  {
    slug: "okra",
    kind: "ingredient",
    parent: "produce",
    name: "Okra",
    summary:
      "The green seed pod of a plant of the mallow family, valued for the mucilage that thickens a stew and avoided, by other methods, for the same reason.",
    aka: ["bhindi", "bamia", "bamya"],
    body: `Okra is the immature seed pod of *Abelmoschus esculentus*, a tall annual plant of the mallow family, related to hibiscus and cotton, and grown in hot climates throughout the world. The pods are finger-length, tapering and five-sided, covered in a fine down, with rows of soft, pale seeds inside. Their distinguishing property is a viscous substance, *mucilage*, which they release when they are cut and heated in liquid. Cooks either make use of it, to thicken a stew or soup, or cook the okra in ways that keep it in check.

## Mucilage

The mucilage of okra is a mixture of long, branched carbohydrate molecules and some protein, held in cells in the wall of the pod and around the seeds. When the cells are cut open and the pod is heated in water, these molecules disperse into the liquid and tangle with one another, making it slippery and viscous, in the way that soaked flax or chia seeds thicken water.

The quantity released depends on how the okra is cut and how it is cooked. Whole pods, trimmed without opening the seed chamber, release little; pods cut into rounds release a great deal, from every cut face. Long, moist cooking draws out the most. Dry, high heat, by roasting, grilling, frying or stir-frying in an open pan, evaporates the surface water before the mucilage can disperse into it, and gives a crisp or tender pod with little slipperiness. Acid reduces the viscosity, which is why okra is so often cooked with tomatoes, lemon juice, tamarind or vinegar, and in some kitchens the pods are tossed in vinegar or salt and left for an hour before they are cooked. Wet okra is more slippery than dry, so the pods are washed and dried thoroughly before they are cut.

## A short history

Okra is most probably African in origin, and it was grown in Egypt, the Middle East and India for many centuries before it reached the Americas. The Atlantic slave trade carried it to the Caribbean and the American South, where it became a central ingredient of Creole cooking. The Louisiana stew *gumbo* takes its name from a word for okra in the Bantu languages of central Africa, and okra is one of its traditional thickeners, alongside a roux or powdered sassafras leaves. Elsewhere okra is cooked in quite different ways: in the *bamia* of Egypt and the Levant, stewed with lamb and tomato; in the *bhindi* dishes of India, dry-fried with spices until it is tender and barely sticky; in the fried okra of the American South, cut into rounds, coated in cornmeal and deep-fried; and in Japan, where it is blanched briefly, sliced and eaten for its slippery texture with soy sauce and bonito flakes. In Australia okra is grown in Queensland and the Northern Territory and is most readily found at Indian, Middle Eastern and Asian grocers.

## Choosing

The best okra is young and small, 5 to 10 cm long, bright green, firm and free of dark patches, and the tip of a fresh pod snaps cleanly when bent. Larger pods are fibrous and woody and remain so however long they are cooked. Okra does not keep well: it is stored unwashed in a paper bag in the refrigerator and used within two or three days, before it darkens and softens. About 500 g serves four as a side dish.

To cook okra whole, the stem end is trimmed carefully, taking off the woody stalk and a thin slice of the cap without cutting into the seed chamber.

## Cooking

Okra is roasted whole at a high temperature, about 220 °C, for fifteen to twenty minutes, until browned in patches and tender; grilled on skewers; or cut into pieces and dry-fried in a wide pan in a little oil, uncovered and without crowding, until browned before any liquid or seasoning is added. In stews and soups whose liquid it is meant to thicken, it is cut into rounds and simmered for half an hour or more. Its flavour is mild and grassy, faintly like green beans or eggplant, and it pairs with tomato, onion, garlic, chilli, cumin, coriander, lemon and lamb.`,
    sources: [MCGEE6, { work: "larousse" }],
    related: ["green-beans", "eggplant", "roux", "roasting-vegetables", "stir-frying", "curry-pastes-and-spice-pastes"],
    practice: [
      {
        name: "Roast okra",
        serves: 4,
        shows:
          "Okra cooked whole in dry heat, where it releases almost no mucilage. The pods are kept uncut, the oven is hot and the tray uncrowded, and they come out tender, browned and clean in texture.",
        ingredients: ["500 g okra, washed, dried well and stems trimmed", "2 tbsp olive oil", "½ tsp ground cumin", "½ tsp salt", "1 lemon, cut into wedges"],
        steps: [
          "Heat the oven to 220 °C (200 °C fan).",
          "Toss the okra with the oil, the cumin and the salt and spread it on a large rimmed baking tray in a single layer, with space between the pods.",
          "Roast for 15 to 20 minutes, shaking the tray once halfway, until the okra is browned in patches and tender when pierced with a knife.",
          "Serve hot with the lemon wedges.",
        ],
      },
      {
        name: "Bhindi masala",
        serves: 4,
        shows:
          "Cut okra cooked without becoming slimy. The pieces are dried and fried in an open pan until browned before the onion, tomato and spices go in, and the acid is added at the end.",
        ingredients: [
          "500 g okra, washed, dried well and cut into 2 cm lengths",
          "3 tbsp vegetable oil",
          "1 tsp cumin seeds",
          "1 brown onion, thinly sliced",
          "2 cloves garlic, crushed",
          "1 tsp ginger, finely grated",
          "1 tomato, chopped",
          "½ tsp ground turmeric",
          "1 tsp ground coriander",
          "½ tsp chilli powder",
          "salt, to taste",
          "½ tsp garam masala",
          "1 tbsp lemon juice",
        ],
        steps: [
          "Make sure the okra is completely dry. Heat 2 tablespoons of the oil in a wide frying pan over a medium-high heat. Add the okra in a single layer and fry, uncovered and stirring only occasionally, for 8 to 10 minutes, until it is browned in places and no longer sticky. Tip it onto a plate.",
          "Add the remaining oil to the pan with the cumin seeds and let them sizzle for about 30 seconds. Add the onion and cook for 6 to 8 minutes, until golden. Add the garlic and the ginger and cook for a minute.",
          "Add the tomato, the turmeric, the coriander, the chilli powder and a good pinch of salt, and cook for 3 to 4 minutes, until the tomato has broken down and the oil begins to separate from it.",
          "Return the okra to the pan and toss it in the spiced mixture for 2 to 3 minutes, until hot. Sprinkle with the garam masala and the lemon juice, taste for salt and serve with rice or flatbread.",
        ],
      },
    ],
  },
  {
    slug: "cooking-green-vegetables",
    kind: "technique",
    name: "Cooking green vegetables",
    summary: "Boiling, steaming or blanching green vegetables until just tender while they are still bright green, and why they turn olive when they are not.",
    body: `Green vegetables, among them beans, peas, broccoli, asparagus, the green brassicas and the leafy greens, are generally at their best cooked briefly, until just tender, while they are still bright green. Two things decide whether they keep their colour: how long they spend hot, and how much acid they meet while they are hot. Most of the methods handed down for keeping them green work by limiting one or the other.

## Why it works

The green comes from chlorophyll, whose molecule holds an atom of magnesium at its centre. When a green vegetable goes into boiling water it first turns brighter, because the heat drives out the air held between its cells and the tissue becomes more translucent. Within a few minutes the colour begins to dull. Heat damages the cell membranes and releases the vegetable's own acids, and in the presence of acid the magnesium is displaced from the chlorophyll, which becomes an olive-grey compound, *pheophytin*. The change is gradual: a green bean bright at three or four minutes is noticeably duller at seven and olive at ten. The essay on plants in the kitchen gives the chemistry in full.

A large volume of water at a full boil helps in two ways. The temperature hardly falls when the vegetables go in, so they cook quickly, and their acids are diluted in a great deal of water. Salt in the water seasons the vegetable throughout; at the concentrations used in cooking it has little effect on the colour. Bicarbonate of soda keeps the colour vivid by neutralising the acid, but it also softens the vegetable to mush within minutes and destroys some of its vitamins, and it is no longer used for this. Leaving the pot uncovered lets some volatile acids escape with the steam, though the effect is small beside that of time.

The vegetable goes on cooking after it leaves the water, from the heat it holds. Vegetables to be served at once are served at once; those to be served later are plunged into iced water as soon as they are drained, which stops the cooking within a minute or two and fixes the colour.

## A short history

French cooks describe vegetables boiled in plenty of salted water and served with butter as cooked *à l'anglaise*, in the English manner. The professional kitchen refined the method into blanching and refreshing: the vegetables are boiled briefly, chilled in iced water and held, then reheated in butter or stock in a minute or two when an order comes in. That allows a restaurant to serve green vegetables cooked to the same point every time, and it serves the home cook preparing a dinner for guests equally well. Chinese cooks blanch greens such as gai lan in boiling water with a little oil and salt, which gives the stems a gloss as they are lifted out. The older practices for keeping greens green, cooking them in unlined copper and adding soda to the water, are described in the essay on plants in the kitchen.

## Choosing

Green vegetables are at their best freshly picked. Peas, beans, asparagus and sweet corn begin converting their sugars to starch as soon as they are cut, and lose sweetness and tenderness within days, so the freshest are bought and cooked promptly. Beans should snap cleanly, asparagus be firm with tight tips, and broccoli tight and evenly green, without yellowing. Frozen peas, which are blanched and frozen within hours of picking, are often sweeter than fresh peas that have spent days in transit.

The vegetables are cut into pieces of the same size, so that they cook in the same time: broccoli into florets with the stalk peeled and sliced, asparagus and beans trimmed and left whole.

## The gear

The gear is the same as for pasta. A large pot, of at least 4 litres for 500 g of vegetables, holds enough water to return quickly to the boil. A **spider**, a wide wire skimmer, or a slotted spoon lifts the vegetables out so that the same water can be used for the next batch, and does the same for pasta, dumplings and deep-fried food. A large bowl of water with plenty of ice stands beside the pot. A steamer basket set over a saucepan is useful for small quantities. Nothing else is needed.

## Method

1. Bring a large pot of water to a full, rolling boil and salt it well.
2. If the vegetables are to be served later, set a large bowl of iced water beside the stove.
3. Add the vegetables in a batch small enough that the water returns to the boil within a minute, and cook them uncovered.
4. Begin tasting after 2 minutes. Most green vegetables are done in 2 to 5 minutes, leafy greens in under a minute.
5. Lift or drain them out as soon as they are tender. Either serve them at once, dressed with butter or oil and salt, or plunge them into the iced water until they are cold through, then drain them and dry them on a tea towel.
6. To serve vegetables that have been refreshed, reheat them for a minute or two in butter or oil in a frying pan, or in a splash of boiling water or stock.

## Judging when they are done

Tasting is the reliable test. A green vegetable is done when it is tender throughout but still offers a slight resistance at the centre; a bean bends without snapping, a piece of broccoli stalk takes a knife without pushing back, and an asparagus spear droops slightly when lifted by its middle. A vegetable that is limp but still tastes raw has had its cell membranes damaged by heat but its cell walls not yet softened, and needs another minute or two.

## Common faults

Vegetables that have turned olive were cooked too long, cooked in too little water or in too large a batch, held hot after cooking, or dressed with lemon juice or vinegar before they reached the table. A covered serving dish keeps them hot and keeps them cooking. Vegetables that are waterlogged and dilute their butter or dressing were not drained and dried. Vegetables cooked ahead and not refreshed carry on cooking in their own heat and are soft and dull by the time they are served.

## Variations

Steaming cooks green vegetables in about the same time as boiling and loses fewer water-soluble vitamins, but it does not dilute the vegetable's acids, so it is best kept short. Microwaving small quantities with a spoonful of water in a covered dish is quick and keeps the colour well. Stir-frying and high-heat roasting cook green vegetables through while browning them, and the browning is part of the dish. Some dishes give up the green on purpose for a softer, richer vegetable: Greek *fasolakia*, green beans braised in tomato, the French *petits pois à la française*, peas cooked with lettuce and spring onions in butter, and the long-simmered greens of the American South.`,
    sources: [MCGEE5, MCGEE6, { work: "food-lab" }, { work: "pro-chef" }],
    suits: ["green-beans", "peas", "broccoli", "broccolini", "asparagus", "spinach", "gai-lan"],
    related: ["plants-in-the-kitchen", "blanch", "refresh", "steaming", "boiling-and-simmering", "vegetable-cooking-times"],
    practice: [
      {
        name: "Green beans with butter and almonds",
        serves: 4,
        shows:
          "Blanching and refreshing. The beans are boiled briefly in plenty of water, chilled at once to fix their colour, and reheated in butter just before serving, which can be done hours after the boiling; the lemon is served at the table.",
        ingredients: [
          "500 g green beans, trimmed",
          "salt, for the cooking water",
          "30 g butter",
          "40 g flaked almonds",
          "salt, to taste",
          "1 lemon, cut into wedges",
        ],
        steps: [
          "Bring 4 litres of water to a full boil in a large pot and salt it well. Set a large bowl of iced water beside it.",
          "Add the beans and cook uncovered for 3 to 4 minutes, until just tender but still with a little resistance at the centre. Lift them out with a spider or tongs into the iced water and leave until cold, about 2 minutes. Drain and dry them on a tea towel. They can be kept, covered, in the refrigerator for several hours at this stage.",
          "Melt the butter in a wide frying pan over a medium heat and cook the almonds, stirring, for 2 to 3 minutes, until golden.",
          "Add the beans and toss for about 2 minutes, until they are hot through. Season with salt and serve at once with the lemon wedges.",
        ],
      },
      {
        name: "Broccolini with garlic and chilli",
        serves: 4,
        shows:
          "Blanching followed directly by a quick finish in fat. The broccolini spends less than five minutes in the heat in all, and comes to the table bright green, with its stems just tender.",
        ingredients: [
          "2 bunches broccolini, trimmed",
          "salt, for the cooking water",
          "2 tbsp olive oil",
          "2 cloves garlic, thinly sliced",
          "1 long red chilli, thinly sliced",
          "salt, to taste",
        ],
        steps: [
          "Bring a large pot of water to a full boil and salt it well. Add the broccolini and cook uncovered for 1½ to 2 minutes, until bright green and barely tender. Drain it well.",
          "Heat the oil in a wide frying pan over a medium heat and cook the garlic and the chilli for about a minute, until the garlic is fragrant and just turning pale gold.",
          "Add the broccolini and toss it in the oil for 1 to 2 minutes, until hot and glossy. Season with salt and serve at once.",
        ],
      },
    ],
  },
];
