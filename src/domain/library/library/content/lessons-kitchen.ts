import type { Entry } from "../entry";

// Chapters 1 and 2, How cooking works and The kitchen: the lessons the
// library lacked (the map is `CONTENTS` in ../contents.ts; how a lesson is written: docs/development/library-contents.md#writing-a-lesson).

export const lessonsKitchen: readonly Entry[] = [
  {
    slug: "foams",
    kind: "essay",
    name: "Foams",
    summary:
      "How air is held in a liquid as bubbles by egg proteins, milk fat or gluten, and how whipped cream, beaten egg white and a sponge are made and kept.",
    body: `A foam is a dispersion of gas, usually air, in a liquid or a solid. It is the counterpart of an emulsion, in which what is dispersed is a second liquid. Whipped cream, beaten egg white, the froth on a cup of coffee, a mousse, a soufflé, a meringue, a sponge cake and the crumb of a loaf are all foams, some of them liquid and some set into solids by heat. Their lightness, and much of the pleasure of eating them, comes from the air.

## Why bubbles collapse

Bubbles beaten into plain water vanish within moments. Liquid drains from the thin walls between them under gravity until the walls burst, and small bubbles shrink into their larger neighbours, because the gas in a small bubble is under higher pressure and diffuses through the liquid into the bubbles around it. A foam that lasts therefore needs two things: something that strengthens the walls of the bubbles, and something that slows the drainage of liquid from them. In the kitchen the first is supplied by proteins or by partly solid fat, and the second by the thickness of the liquid, which sugar, starch and dissolved proteins increase.

## Egg-white foams

Egg white is the cook's most powerful foaming agent. As it is beaten, its proteins unfold at the surface of each bubble, where part of each molecule is drawn towards the air and part towards the water, and the unfolded proteins bond to one another into a continuous film that holds the bubble's shape. A white can be beaten to several times its volume; McGee gives up to eight. It passes through recognisable stages. At *soft peaks* the foam holds a peak that bends over when the whisk is lifted; at *stiff peaks* the peak stands upright and the foam is glossy. Beaten beyond that, the proteins bond too tightly, the film turns grainy and dry, and liquid weeps from it.

Several things change the result. A trace of fat, including a little yolk, interferes with the proteins at the surface of the bubbles and greatly reduces the volume, so bowls and whisks are kept scrupulously clean, and plastic bowls, which hold a film of fat, are avoided. Acid, as cream of tartar or lemon juice, makes the foam more stable and less easily overbeaten; about an eighth of a teaspoon of cream of tartar to each white is the usual quantity. A copper bowl does the same by a different route: McGee and his colleagues showed in the 1980s that copper from the bowl binds to one of the white's proteins, ovotransferrin, and keeps it from unfolding too far. Sugar stabilises the foam by thickening the liquid in the bubble walls, but it also slows foaming, and it is added gradually once the whites hold soft peaks. Whites at room temperature foam faster than cold ones.

## Cream foams

Whipped cream is held together in a different way. Cream is an emulsion of fat globules in milk, and when it is whipped cold, the globules, partly solid at refrigerator temperature, are knocked against one another and against the air bubbles. Their membranes are damaged, and they stick together in clusters and chains that coat the bubbles and form a network through the liquid. Two conditions are needed. The cream must contain enough fat, at least about 30 per cent, and the fat must be cold enough to be partly solid; warm cream will not whip however long it is beaten. Australian pure and thickened creams, at about 35 per cent fat, whip well, and light creams do not. Cream whips to about twice its volume. Beaten past firm peaks, the clusters of fat grow until they separate from the liquid; the cream turns grainy and then becomes butter and buttermilk, which is how butter is made.

## Other foams

Milk foamed for coffee is held by its proteins rather than its fat, and skim milk foams more readily than whole milk, though whole milk gives a richer, softer foam. Gelatine stabilises a foam as it sets, and holds the shape of a marshmallow and of a chilled mousse. In bread dough the walls of the bubbles are gluten, which holds the carbon dioxide of fermentation, as the essay on gluten describes.

## Setting a foam with heat

A foam of egg can be fixed by heat. In the oven the air in the bubbles expands, water in their walls turns to steam and expands further, and the egg proteins coagulate around them, together with the starch of any flour, which gelatinises. If the walls set before the expansion is spent, the structure holds. A meringue dries into a crisp foam of sugar and protein; a soufflé rises as its bubbles expand and sets around them; a sponge cake is a whole-egg foam with flour folded through it. Each falls if its walls have not set when the heat is withdrawn. A soufflé sinks as the gas in it cools and contracts, which is why it is served at once, and an underbaked sponge collapses in the middle.

## A short history

Foams were made for centuries with whatever would beat air into a liquid. English cooks of the sixteenth and seventeenth centuries whipped cream and egg white into a dish called *snow*, and into syllabubs, with bundles of birch twigs, and the wire balloon whisk came into use later. French cooks beat egg whites in copper bowls by the eighteenth century, and the chemistry behind the practice was explained only in the 1980s. The rotary egg beater, patented in several forms in the United States in the second half of the nineteenth century, and the electric mixer of the twentieth reduced the whisking of a sponge from the better part of an hour to a few minutes, and turned it from a feat of endurance into an everyday cake. In Australia the tall sponge, leavened by eggs alone, became a fixture of country shows and home baking, and the pavlova, a meringue whose origin Australia and New Zealand dispute, is the best-known foam of the region.

## Folding

A foam is easily destroyed by being stirred into a heavier mixture, and is folded instead.

1. Stir about a quarter of the foam into the heavier mixture to lighten it.
2. Tip the rest of the foam on top.
3. With a broad spatula, cut down through the centre to the bottom of the bowl, draw the spatula along the bottom towards you and up the side, and lift and turn it over onto the top.
4. Give the bowl a quarter turn and repeat, until no streaks of foam remain.

Overfolding loses air; underfolding leaves pockets of foam that bake into holes.

## Common faults

Egg whites that will not rise have met fat, most often a speck of yolk or a greasy bowl. Whites that look curdled and leak liquid are overbeaten; adding a fresh white and beating briefly can recover them in part. Cream that will not thicken is too warm or too low in fat. Cream that has turned grainy is overwhipped, and folding in a few spoonfuls of unwhipped cream smooths it. A sponge that is dense and flat was underwhisked or overfolded, or its flour was stirred rather than folded in.`,
    sources: [
      { work: "mcgee", where: "Chapter 2, Eggs" },
      { work: "mcgee", where: "Chapter 1, Milk and Dairy Products" },
      { work: "bakewise" },
      { work: "cookwise" },
    ],
    related: ["emulsions", "meringue", "milk-and-cream", "the-egg", "cake-methods", "cream-of-tartar", "gels-and-thickening"],
    practice: [
      {
        name: "Chantilly cream",
        serves: 6,
        shows:
          "A fat-stabilised foam and the two conditions it needs, enough fat and enough cold. Whipped by hand, the cream passes slowly enough through soft and firm peaks for each stage to be seen and the whisking stopped in time.",
        ingredients: ["300 ml thickened cream, well chilled", "1 tbsp icing sugar", "1/2 tsp vanilla extract"],
        steps: [
          "Chill a metal mixing bowl and a balloon whisk in the refrigerator for 15 minutes.",
          "Pour the cream into the bowl, add the sugar and vanilla, and whisk with long, brisk strokes that lift the whisk through the cream.",
          "After 2 to 3 minutes the cream thickens and the whisk begins to leave trails. Soon after, it holds soft peaks that droop at the tip; stop here for cream to spoon over fruit or a pudding.",
          "For piping or filling a cake, whisk a little longer, checking every few strokes, until the peaks just hold their shape. If the cream begins to look grainy, stop at once and fold in a spoonful or two of unwhipped cream.",
        ],
      },
      {
        name: "Whisked sponge with jam and cream",
        serves: 8,
        shows:
          "An egg foam set by heat. The whole eggs and sugar are whisked until they hold a ribbon, the flour is folded in without losing the air, and the oven expands the bubbles and sets their walls before they can fall.",
        ingredients: [
          "4 eggs, at room temperature",
          "120 g caster sugar",
          "120 g plain flour",
          "20 g butter, melted and cooled",
          "butter, for the tins",
          "150 g strawberry jam",
          "300 ml thickened cream, whipped to firm peaks",
          "icing sugar, to serve",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Butter two 20 cm round cake tins and line their bases with baking paper. Sift the flour twice.",
          "Whisk the eggs and sugar with an electric mixer on high speed for 8 to 10 minutes, until the mixture is pale, has roughly tripled in volume, and a ribbon trailed from the beaters sits on the surface for several seconds before sinking.",
          "Sift the flour over the foam in three additions, folding each in gently with a large metal spoon or spatula until no dry flour remains.",
          "Stir a large spoonful of the batter into the melted butter, then fold this back into the batter. Divide it between the tins and level it gently.",
          "Bake for 20 to 22 minutes, until the sponges are golden, spring back when pressed lightly and have begun to shrink from the sides of the tins. Do not open the oven for the first 15 minutes.",
          "Turn them out onto a rack lined with baking paper and leave them to cool completely. Spread one with jam, then with the cream, set the other on top and dust it with icing sugar. Serve the same day.",
        ],
      },
    ],
  },
  {
    slug: "equipping-a-small-kitchen",
    kind: "equipment",
    name: "Equipping a small kitchen",
    summary: "The few tools a household kitchen needs to cook nearly everything, what can wait, and what is not worth its space.",
    body: `A household kitchen can be equipped for almost all home cooking with a short list of tools, provided each is good of its kind. The list below is for a household that cooks most days in a kitchen of ordinary size, and it draws on the equipment chapters of the professional texts and on López-Alt's account of a home kitchen. Its principle is the one this library applies to each tool in its own entry: a tool earns its place by doing several jobs, or by doing one job that comes up constantly and that nothing else can do.

## Why fewer tools serve better

Space and money are the obvious limits, but the stronger argument for a short list is practical. A cook who uses the same knife, the same heavy pan and the same scales every day learns how each behaves: how quickly the pan recovers its heat, how the knife feels when it needs honing, how the oven runs. That knowledge is worth more than a drawer of tools each used a few times a year.

Single-purpose gadgets, such as avocado slicers, egg separators, herb strippers, strawberry hullers and banana slicers, each do one task that a knife, a spoon or the cook's hands already do, and they take the space a more useful tool would occupy. The exceptions are single-purpose tools whose one job comes up at nearly every meal or that nothing else does well: a thermometer, a set of scales, a rasp grater and a pepper mill earn their place on that ground.

## A short history

The kitchen of a large house in the eighteenth and nineteenth centuries held a *batterie de cuisine* of copper pans in graded sizes, moulds for jellies and puddings, and an implement for almost every dish, kept by a staff. The household kitchen of the twentieth century worked with far less. The cookery books written for it, among them those of the Country Women's Association in Australia and the domestic science texts of the schools, assumed a few saucepans, a frying pan, a roasting dish, cake tins and a mixing bowl. The spread of electrical appliances and specialised gadgets since the 1950s has reversed that economy in many homes, and the case for a short list is now made against the crowded drawer rather than the empty one.

## The core

For cutting, three knives cover nearly all the work: a chef's knife of about 20 centimetres, a paring knife and a serrated knife. A honing rod and either a whetstone or a sharpening service keep them in condition, and two chopping boards, one of them kept for raw meat, complete the cutting station. A swivel peeler, sturdy kitchen scissors and a rasp grater for zest, garlic and hard cheese are used daily; a box grater is worth adding for cheese and vegetables in quantity.

For the stove, a heavy frying pan of cast iron or carbon steel, about 26 to 28 centimetres across, sears and fries. A non-stick frying pan of about 24 centimetres is kept for eggs and fish. A clad stainless-steel sauté pan of about 28 centimetres with a lid browns, braises, makes pan sauces and serves as a shallow casserole. A small and a large saucepan, of about 2 and 4 litres, with heavy bases, do the boiling, simmering and sauce-making, and an enamelled cast iron casserole of about 5 litres braises, stews, makes soup, deep-fries in a modest depth of oil and bakes bread. A stockpot of 8 litres or more is needed only by a household that makes stock in quantity or cooks pasta for a crowd; the large saucepan serves four.

For the oven, two heavy rimmed baking trays roast vegetables, bake biscuits and catch drips, and a roasting tin with a rack takes a joint or a bird. A cake tin and a loaf tin are added if the household bakes. Trays heavy enough not to buckle in a hot oven are worth seeking out; restaurant supply shops sell them, and much else on this list, more cheaply than kitchenware shops do.

For measuring, the kitchen needs digital scales reading in grams, an instant-read thermometer, a set of Australian measuring cups and spoons, and a heatproof measuring jug.

For mixing and moving food, two or three stainless-steel mixing bowls of different sizes are light, unbreakable and can be set over a pan of simmering water. Spring-loaded tongs turn, lift and serve, and in a professional kitchen are used more than any other hand tool. A wooden spoon, a flexible heatproof spatula, a thin metal turner, a balloon whisk and a ladle complete the hand tools. A fine-mesh sieve strains stock, sifts flour and dusts sugar, and a colander drains pasta and vegetables. A stick blender does most of what a jug blender does in a household, and it takes a drawer rather than a bench.

## What can wait

The larger appliances are worth buying when the household's cooking calls for them, and not before. A food processor is worth its bench space to a household that makes pastry, pesto, hummus or breadcrumbs often, and a stand mixer to one that bakes bread or cakes every week. A pressure cooker suits a household that cooks legumes and stocks, and a rice cooker one that eats rice most days. A mortar and pestle, a wok, a second heavy pan and a pizza stone or steel each extend the kitchen's range. Each is described in its own entry, with what it does that the core cannot.

## What is not worth buying

Matched sets are the commonest poor purchase. A block of ten knives or a boxed set of a dozen pans usually holds two or three useful pieces and several that duplicate them, and the pans of a set are often of a thinner gauge than the same maker's pans sold singly. Pans bought one at a time, each chosen for its job, cost about the same and work better. Thin, light pans without a heavy base, which warp and scorch, are a false economy, as are cheap non-stick pans, whose coating fails within a year or two. Appliances that repeat what the oven or a pan already does, such as egg cookers and sandwich presses, take bench and cupboard space for little return.

## Buying second-hand

Much of the core list is sound second-hand. Cast iron, heavy stainless-steel pans, enamelled casseroles whose enamel is intact inside, stainless bowls and good knives last for generations, and they are common in op shops and at markets. A knife with a chipped or bent blade can usually be reground by a sharpening service. Non-stick pans, which wear out, and electrical appliances of unknown history are better bought new.

## Arranging the kitchen

Tools are kept where they are used. Knives and boards belong beside the bench where cutting is done; tongs, spoons and spatulas in a jar beside the stove; oil, salt and pepper within reach of the burners. The pans used every day hang or stand where they can be taken without moving others, and the appliances used once a month go to the back of a cupboard. A professional kitchen organises each station so that the cook can work without taking a step, the arrangement known as *mise en place*, and a household kitchen gains from the same habit on a smaller scale.`,
    sources: [{ work: "pro-chef" }, { work: "food-lab" }, { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" }],
    related: [
      "knives",
      "pans-and-what-they-are-made-of",
      "cast-iron-pan",
      "carbon-steel-pan",
      "dutch-oven",
      "thermometers",
      "scales-and-measuring",
      "graters-and-mandolines",
      "mise-en-place",
    ],
    practice: [
      {
        name: "Roast chicken thighs with potatoes and a green salad",
        serves: 4,
        shows:
          "A whole dinner from the core list: a knife and a board, two baking trays, a mixing bowl, a whisk and a thermometer. Spread over two trays, the chicken and the potatoes each have room to brown.",
        ingredients: [
          "8 chicken thighs, bone in and skin on",
          "2 tsp salt",
          "1 kg floury potatoes, cut into 4 cm pieces",
          "2 tbsp olive oil",
          "1 head garlic, cloves separated and unpeeled",
          "4 sprigs rosemary",
          "1 lemon, quartered",
          "1 butter lettuce, leaves separated",
          "1 tbsp red wine vinegar",
          "1 tsp Dijon mustard",
          "60 ml extra virgin olive oil",
        ],
        steps: [
          "Salt the chicken an hour or more ahead if you can. Heat the oven to 220 °C (200 °C fan).",
          "On one baking tray, toss the potatoes with the olive oil, a good pinch of salt, the garlic and the rosemary, and spread them in a single layer. Lay the chicken skin side up on the second tray with the lemon quarters.",
          "Roast both trays for 40 to 45 minutes, turning the potatoes once halfway and swapping the trays between shelves if the oven browns unevenly, until the potatoes are golden and the chicken skin is crisp. A thermometer in the thickest thigh, near but not touching the bone, should read 75 °C.",
          "Meanwhile whisk the vinegar, mustard and a pinch of salt in the mixing bowl, then whisk in the extra virgin olive oil. Wash and dry the lettuce.",
          "Squeeze the roasted lemon over the chicken. Just before serving, toss the lettuce in the bowl with the dressing.",
        ],
      },
    ],
  },
  {
    slug: "graters-and-mandolines",
    kind: "equipment",
    name: "Graters and mandolines",
    summary:
      "The rasp, the box grater and the mandoline: tools that cut food finer or more evenly than a knife can in the same time, and how to use them without injury.",
    body: `A grater reduces food to fine shreds or particles by drawing it across many small cutting edges at once. A mandoline slices it to an even thickness on a single blade set in a flat bed. Both do work a skilled cook could do with a knife, but faster and more uniformly, and the finest graters do it more finely than any knife can.

## How they cut

The cutting edges of a grater are punched or etched into a sheet of metal. On the traditional *box grater*, they are teeth punched outward from the sheet, each of which gouges a shred from the food. Its coarse face gives shreds of cheese, carrot or zucchini, its fine face a near-paste, and its slicing face thin slices. A *rasp grater*, often called by the maker's name Microplane, has small, sharp teeth formed by chemical etching, the process used for the woodworking rasps from which it descends, and each tooth cuts cleanly rather than tearing. The rasp takes the zest of citrus without the bitter white pith beneath it, grates hard cheese such as parmesan into light shreds that melt at once, and reduces garlic, ginger and nutmeg to a fine pulp.

How finely a food is grated affects its flavour as well as its texture. Grating breaks cells, and the finer the grating, the more cells it breaks. Garlic and ginger grated on a rasp are sharper and more pungent than the same quantity chopped, because more of the enzymes that form their pungent compounds have been released. Finely grated cheese is light for its volume, so a cup of parmesan from a rasp holds much less cheese than a cup grated on the fine face of a box grater, and a recipe's grated cheese is best measured by weight.

## The mandoline

A mandoline is a flat bed of metal or plastic with a blade set across it and an adjustable plate in front of the blade that sets the thickness of the slice. Food pushed down the bed is sliced to that thickness, from paper-thin to about a centimetre, and inserts with rows of small blades cut julienne and batons. The classical French mandoline is a heavy stainless-steel frame on folding legs. The Japanese plastic mandoline, light and cheap, with a very sharp angled blade, has become the more common in home kitchens. The mandoline is the best means of slicing potatoes for a gratin, cucumbers and onions for pickles, fennel and radishes for a shaved salad, and cabbage for coleslaw, all of which depend on slices of one thickness.

## A short history

Graters are ancient. Homer's *Iliad* describes goat's cheese grated with a bronze grater into wine, and graters of bronze and iron are found among the kitchen implements of the Roman world. The rasp grater is recent. An American company that made woodworking rasps found in the 1990s that cooks were using its tools to zest citrus, and it began to make versions for the kitchen, which within a few years were in professional and household kitchens alike.

## Choosing

A rasp grater with a handle and a medium-fine blade is the most useful single grater, and few kitchen tools do as much for their size: it zests citrus and grates hard cheese, garlic, ginger, nutmeg and chocolate. A sturdy box grater of stainless steel, with a coarse face that does not flex under pressure, covers shredding in quantity. Rotary cheese graters, ceramic ginger graters and garlic presses repeat what the rasp already does. A mandoline is worth having in a household that makes gratins, pickles and slaws often; a simple Japanese model with a hand guard serves a home kitchen as well as an expensive frame.

## Safety

The mandoline has a reputation for cutting fingers, and it is deserved. Its blade is exposed, the hand pushes towards it, and the injury usually comes in the last few strokes, as the piece of food becomes small and the fingers come near the blade. The hand guard supplied should be used, or a cut-resistant glove of the kind sold for the purpose, and the last piece of each vegetable is set aside or cut with a knife rather than sliced. A grater takes skin from the knuckles in the same way, and the last piece of cheese or carrot is not grated down to the fingers.

## Care

Graters are rinsed straight after use, before food dries in the teeth, and cleaned with a brush rather than a sponge, which the teeth shred; a rasp is brushed or rinsed from the back, in the direction of the cut. Rasps dull in time and cannot be resharpened, and are replaced when they no longer bite. Mandoline blades are washed by hand and stored with their guard fitted, or in a place where a hand reaching in will not find the edge.`,
    sources: [{ work: "pro-chef" }, { work: "food-lab" }, { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" }],
    related: ["knives", "holding-and-using-a-knife", "the-classic-cuts", "citrus", "potatoes-waxy-and-floury", "equipping-a-small-kitchen"],
    practice: [
      {
        name: "Potato gratin",
        serves: 6,
        shows:
          "What slices of one thickness make possible. Potatoes cut 3 mm thick on the mandoline cook through together in the cream, and their starch, left unwashed, thickens it as the gratin bakes.",
        ingredients: [
          "1 kg floury potatoes, peeled",
          "300 ml thickened cream",
          "300 ml milk",
          "1 clove garlic, halved",
          "1 tsp salt",
          "nutmeg, to taste",
          "20 g butter, softened",
          "50 g gruyère, finely grated",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Rub the inside of a 2 litre baking dish with the cut garlic, then with the butter.",
          "Set the mandoline to 3 mm and slice the potatoes, using the hand guard and setting aside the last small piece of each. Do not rinse the slices.",
          "Put the cream, milk, salt, the garlic halves and some nutmeg grated on the rasp into a wide saucepan, add the potatoes and bring them gently to a simmer, stirring carefully so that the slices do not stick. Simmer for 8 to 10 minutes, until the liquid has thickened slightly.",
          "Remove the garlic and tip the potatoes and cream into the dish, levelling the top. Scatter over the gruyère.",
          "Bake for 50 minutes to an hour, until the top is deep golden and a knife slides through the potatoes without resistance. Rest the gratin for 15 minutes before serving, so that the cream settles.",
        ],
      },
      {
        name: "Shaved fennel salad with lemon and parmesan",
        serves: 4,
        shows:
          "Both tools at their best. The mandoline cuts the fennel thinner than a knife readily can, and the rasp takes the lemon's zest without its pith.",
        ingredients: [
          "2 bulbs fennel, trimmed, fronds kept",
          "1 lemon",
          "2 tbsp extra virgin olive oil",
          "salt, to taste",
          "black pepper, to taste",
          "30 g parmesan, in a piece",
        ],
        steps: [
          "Halve the fennel bulbs through the root. Using the hand guard, slice them across on the mandoline as thinly as it will go, about 1 to 2 mm, into a bowl.",
          "Grate the zest of the lemon over the fennel with the rasp, turning the lemon so that only the coloured skin is taken. Squeeze in the juice of half the lemon.",
          "Add the oil, salt and pepper and toss. Taste and add more lemon juice if it is wanted.",
          "Shave the parmesan over the salad with a vegetable peeler and scatter over the chopped fennel fronds. Serve within half an hour, before the fennel softens.",
        ],
      },
    ],
  },
];
