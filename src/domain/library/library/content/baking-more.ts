import type { Entry } from "../entry";

const MCGEE_DOUGHS = { work: "mcgee", where: "Chapter 10, Cereal Doughs and Batters: Bread, Cakes, Pastry, Pasta" } as const;
const MCGEE_DAIRY = { work: "mcgee", where: "Chapter 1, Milk and Dairy Products" } as const;

export const bakingMore: readonly Entry[] = [
  {
    slug: "sourdough-starter",
    kind: "technique",
    name: "Sourdough starter",
    summary: "A culture of flour and water kept alive by regular feeding, whose wild yeasts and lactic acid bacteria leaven and flavour sourdough bread.",
    body: `A sourdough starter is a small, continuously renewed fermentation. Flour and water are mixed and left, the micro-organisms already present on the grain and in the kitchen begin to multiply, and with daily feeding over a week or two the mixture settles into a stable community of wild yeasts and lactic acid bacteria that rises and falls predictably after each meal. Once established, a starter can be kept for years, and portions of it are used to leaven bread in place of commercial yeast. The biology is described in the article on yeast and fermentation; this article is concerned with making a starter, keeping it in good health and reading its condition.

## How a starter becomes stable

A new mixture of flour and water is colonised first by a mixed and unruly population of bacteria, many of them not the ones a baker wants. These often produce a burst of activity on the second or third day, with bubbles, a sharp or unpleasant smell and sometimes a rapid rise, which is easily mistaken for success. As the lactic acid bacteria multiply they acidify the mixture, and the falling pH suppresses the early organisms. The activity frequently dies away for a few days at this point, and a starter that appears to have failed is usually passing through this quiet stage. Feeding continues, the acid-tolerant yeasts become established alongside the lactobacilli, and the culture begins to rise reliably within some hours of each feeding. Once mature, the culture's own acidity excludes most competing organisms, and an established starter is hard to spoil.

Wholemeal flour, and rye in particular, carries more micro-organisms and more of the minerals and enzymes they use than white flour, and a starter begun with some wholemeal or rye usually becomes active sooner. Once it is established it can be fed with whatever flour the baker prefers. Tap water is generally satisfactory; heavily chlorinated water can be left to stand, or filtered, if a starter is slow to begin.

## Hydration

The *hydration* of a starter is the weight of its water as a percentage of the weight of its flour. A starter fed with equal weights of flour and water is at 100 per cent hydration, and this is the most common form in home kitchens because it is easy to measure, stir and judge. Hamelman's liquid levain is a little wetter, at 125 per cent. A stiff starter, at 50 to 65 per cent, is kneaded rather than stirred and ferments more slowly.

Hydration affects flavour as well as handling. Liquid starters favour the production of lactic acid and give a milder, rounder sourness; stiff starters, and starters kept cool, favour acetic acid, which is sharper and more vinegary. A starter can be converted from one form to the other over two or three feedings, and a recipe written for one can be adapted to the other by adjusting the water in the final dough to keep its overall hydration the same.

## Feeding

Feeding means discarding most of the starter and replenishing the remainder with fresh flour and water. Without the discard the starter grows without limit, and the proportion of fresh food to established culture becomes too small to keep the culture vigorous. The discarded portion is still good flour and water, and many bakers keep it in the refrigerator for pancakes, crumpets or crackers.

The proportions of a feeding are written as a ratio of starter to flour to water by weight. A feeding of 1 : 1 : 1, say 50 grams of starter with 50 of flour and 50 of water, gives a quick rise and a peak within about four to six hours at 24 to 26 °C. A feeding of 1 : 5 : 5 dilutes the culture further and takes perhaps ten to twelve hours to peak, which suits a starter fed once a day or overnight; a larger feeding also gives a less sour starter. Temperature acts in the same way as the ratio, and a starter that peaks in four hours in summer may take eight in winter.

A starter is used at or near its *peak*, the point at which it has risen fully and just begun to level or fall. At this point it is domed, filled with bubbles throughout, and smells pleasantly sour and yeasty. Many bakers do not add the starter itself to the dough but first build a *levain*, a separate larger quantity mixed from a spoonful of starter with the flour and water the recipe calls for, so that the mother culture is not used up.

## Making a starter

1. Mix 50 grams of wholemeal or rye flour with 50 grams of water at about 25 °C in a clean jar, cover loosely, mark the level on the jar, and leave at room temperature, ideally 22 to 26 °C.
2. After 24 hours, discard all but about 50 grams, add 50 grams of flour and 50 grams of water, mix well and mark the new level.
3. Repeat every 24 hours. Expect a burst of activity on about the second or third day, followed by a quiet period; continue feeding through it.
4. When the starter begins to rise again after feedings, feed every 12 hours, and from here white flour or a mixture may be used.
5. The starter is ready when it reliably at least doubles within four to eight hours of a 1 : 1 : 1 feeding and smells pleasantly sour. This commonly takes one to two weeks.

## Keeping a starter

A starter used every day is kept at room temperature and fed once or twice daily. One used weekly or less is kept in the refrigerator, where its activity slows nearly to a stop; it is fed once a week or so, left at room temperature for an hour or two to begin fermenting, and returned. Before baking, a refrigerated starter is taken out and given two or three feedings at room temperature until it peaks reliably again. A neglected starter can usually be revived in this way after several weeks, since the acidity that builds up while it starves protects it.

For longer storage, or as insurance, a little starter can be spread thinly on baking paper, dried completely at room temperature, broken into flakes and kept in a sealed jar. The flakes are revived by soaking them in water and feeding them for several days. A starter can also be frozen, though it is slower to recover.

## Signs of health and trouble

A healthy starter rises and falls on a predictable schedule, has an even structure of bubbles, and smells of yoghurt, fruit or mild vinegar. A layer of greyish liquid on the surface, called *hooch* by bakers, is mostly alcohol and water released by a hungry starter. It is harmless, and may be stirred in for a sourer flavour or poured off, but it indicates that the starter needs feeding more often or with a larger ratio.

A strong smell of acetone or nail-polish remover is also a sign of hunger, and passes with more frequent feeding. A sluggish starter that rises little is usually too cold, fed too rarely, or fed with a flour that offers little nourishment; a few feedings with some wholemeal or rye flour at a warmer temperature usually restore it. A thin white film on the surface is often *kahm yeast*, a harmless surface yeast that appears when a starter sits too long; it is scraped off and the starter fed.

Fuzzy mould of any colour, or pink, orange or red streaks or discoloration, indicate contamination. Most bakers and food-safety guidance advise discarding the whole starter in that case and beginning again, rather than trying to salvage it.

## Float testing and other judgements

A common test is to drop a spoonful of starter into water. If it floats it holds enough gas to leaven a dough. The test is a reasonable guide for a starter of ordinary hydration, but it misleads with a very liquid starter, which may not trap gas well enough to float even when vigorous, and with a stiff one. The rise in the jar, the structure of the bubbles and the smell are more reliable guides, read against the timetable the starter has kept over previous feedings.

## A short history

Every leavened bread was a sourdough until brewers' barm and then commercial yeast replaced it, and the continuous culture kept from one baking to the next is as old as leavened bread itself. In northern and eastern Europe, where rye was the bread grain, it never fell out of use, since rye dough needs the acidity of a sour culture to bake properly. Elsewhere it survived in country households and in a few traditions: the *pain au levain* of France, and in North America the starters kept by prospectors in the Yukon and Alaska gold rushes, who were called sourdoughs after them, and the sourdough bread of San Francisco, whose characteristic bacterium was identified in the 1970s and named *Lactobacillus sanfranciscensis*, since reclassified as *Fructilactobacillus sanfranciscensis*.

The craft revival of slow bread in Europe, North America and Australia from the late twentieth century made the sourdough loaf a common sight again in bakeries. The microbiology of starters has been studied closely since, and work comparing starters from many countries has found that each settles into its own community of a few species, shaped more by its flour, its feeding and its temperature than by the place it was made.

## The gear

A starter needs a glass or clear plastic jar of about 750 millilitres to a litre, wide enough to stir in and clear enough to show the rise, with a loose lid; a rubber band around the outside marks the level after feeding. A scale reading in single grams makes feeding exact, and a small silicone spatula scrapes the jar. A probe thermometer shows the temperature of the water and of the kitchen, which govern the timetable more than anything else. Purpose-made starter jars, proofing boxes and warming mats are conveniences; a jar on a shelf near, not on, the warmest appliance in the kitchen does the same work.`,
    sources: [{ work: "hamelman" }, { work: "katz" }, MCGEE_DOUGHS],
    suits: ["making-bread", "rye-flour", "wholemeal-flour", "bread-flour"],
    related: ["yeast-and-fermentation", "making-bread", "lacto-fermentation", "pizza-dough", "scales-and-measuring"],
    practice: [
      {
        name: "A country sourdough loaf",
        serves: 8,
        shows:
          "The starter at work in bread. A levain built from the starter is used at its peak, and the long bulk fermentation and cold overnight proof that wild yeast needs give an open crumb and a mild, rounded sourness.",
        ingredients: [
          "20 g sourdough starter, active",
          "100 g bread flour, for the levain",
          "100 g water, for the levain",
          "430 g bread flour",
          "50 g wholemeal flour",
          "330 g water, at about 27 °C",
          "11 g salt",
          "rice flour, for dusting",
        ],
        steps: [
          "The evening before, or 6 to 10 hours ahead, make the levain: mix the starter with the 100 g of flour and 100 g of water in a jar, cover and leave at room temperature until it has more than doubled, is domed and full of bubbles, and smells pleasantly sour.",
          "Mix the 430 g of bread flour, the wholemeal flour and 300 g of the water until no dry flour remains. Cover and leave for 45 minutes.",
          "Add 180 g of the levain and the salt with the remaining 30 g of water, and squeeze and fold the dough in the bowl for about 5 minutes until they are fully worked in and the dough begins to feel smooth.",
          "Cover and leave the dough at about 24 to 26 °C for 4 to 5 hours. In the first 2 hours give it four sets of folds, 30 minutes apart, lifting each side and folding it over the middle. It is ready when it has grown by about half, is domed and jiggles when the bowl is shaken, with bubbles at the sides.",
          "Turn it out, shape it loosely into a round and leave it uncovered for 20 minutes. Shape it again tightly and place it seam up in a bowl or basket lined with a cloth well dusted with rice flour. Cover and refrigerate for 12 to 16 hours.",
          "Heat a lidded cast-iron or enamelled pot of about 5 litres in the oven at 250 °C (230 °C fan) for 45 minutes. Turn the cold loaf onto baking paper, score it with a razor and lower it on the paper into the pot.",
          "Cover and bake for 20 minutes, then uncover, lower the oven to 230 °C (210 °C fan) and bake for 20 to 25 minutes more, until the crust is a deep, dark brown. Cool on a rack for at least 2 hours before cutting.",
        ],
      },
      {
        name: "Starter pancakes",
        serves: 4,
        shows:
          "What the discard is for. The acid of unfed starter reacts with bicarbonate of soda to raise a batter quickly, and gives the pancakes a faint tang and a tender, open texture.",
        ingredients: [
          "250 g sourdough starter, unfed",
          "150 g plain flour",
          "1 tbsp caster sugar",
          "½ tsp bicarbonate of soda",
          "½ tsp salt",
          "1 egg",
          "200 ml milk",
          "30 g unsalted butter, melted, plus extra for the pan",
        ],
        steps: [
          "Whisk the flour, sugar, bicarbonate of soda and salt together in a bowl.",
          "In another bowl, whisk the starter, egg, milk and melted butter together. Pour this into the flour and stir only until combined; a few lumps should remain. The batter will begin to bubble within a few minutes.",
          "Heat a heavy frying pan over a medium-low heat and brush it with butter. Pour in about 60 ml of batter for each pancake.",
          "Cook for 2 to 3 minutes, until bubbles have risen and burst over the surface and the edges look set, then turn and cook for 1 to 2 minutes more, until golden. Serve at once.",
        ],
      },
    ],
  },
  {
    slug: "pizza-dough",
    kind: "technique",
    name: "Pizza dough",
    summary: "The lean yeasted dough of pizza, from the Neapolitan original baked in a wood-fired oven to the pizza a domestic oven can make.",
    body: `Pizza dough is the leanest of breads, made in its classic form of flour, water, salt and yeast alone, and shaped by hand into a thin disc that bakes in minutes. The Neapolitan pizza, the style from which the others developed, depends on an oven far hotter than any domestic one, and much of the craft of pizza at home lies in adapting the dough and the method to the heat that is available.

## The Neapolitan pizza

The pizza of Naples is protected by a detailed specification, the *disciplinare* of the Associazione Verace Pizza Napoletana, and since 2010 it has also been registered in the European Union as a Traditional Speciality Guaranteed. The dough is made of soft wheat flour, typically Italian type 00, with water, sea salt and yeast or a natural starter, and nothing else: no oil, no sugar. Its hydration is moderate: the association's formula allows 1.6 to 1.8 kilograms of flour to each litre of water, according to the flour, or roughly 56 to 63 per cent water to flour by weight, and it ferments for many hours, in bulk and then as individual balls of about 200 to 280 grams depending on the size of the pizza. Each ball is opened by hand, never with a rolling pin, by pressing from the centre outwards so that the gas is pushed to the rim, into a disc no more than 35 centimetres across with a thin centre and a raised edge, the *cornicione*.

It is baked directly on the floor of a wood-fired oven, under a dome at about 430 to 480 °C, for no more than 60 to 90 seconds. At that heat the rim puffs dramatically and blisters with dark spots, called *leopard spotting*, while the centre remains soft, moist and pliable, and the tomato and mozzarella barely have time to cook. A Neapolitan pizza is soft enough to be folded and is eaten in Naples either with a knife and fork or folded in quarters in the hand; it is not crisp.

## Hydration and flour

The proportion of water governs both the handling and the result. A dough of 58 to 62 per cent hydration is firm, easy to stretch and suited to a very hot oven, where its brief bake leaves the crumb moist. In a domestic oven the same dough bakes for six to ten minutes rather than ninety seconds, loses more water and can become dry and cracker-like. Pizza doughs for home baking are therefore commonly made wetter, at 65 to 70 per cent, which keeps the crumb tender and the rim open through the longer bake; the cost is a stickier dough that needs a floured bench and some practice to stretch.

Italian 00 flour is milled very fine and makes a smooth, extensible dough that stretches thin without tearing. Its protein varies with the grade; those sold for pizza are of moderate strength, suited to long fermentation. Australian bread flour serves well, giving a chewier dough that browns more readily. Plain flour works but makes a weaker dough that tears more easily and cannot ferment as long.

Doughs meant for lower temperatures often include a little oil and sometimes sugar. Neither belongs in Neapolitan dough, where at 450 °C they would scorch, but at 250 °C they help the crust brown and stay tender, and they are characteristic of the New York style.

## Cold fermentation

Pizza dough benefits from a long, slow fermentation more than most breads, because the dough is so thin that flavour must come from the crust itself. The simplest way to achieve it at home is to ferment the dough in the refrigerator. After mixing and a short rise at room temperature, the dough is divided into balls, placed in oiled, covered containers, and refrigerated for one to three days. At refrigerator temperature the yeast works slowly while enzymes break down starch and protein, and the result is a dough with a fuller, more complex flavour, a crust that browns better from the sugars released, and gluten that has relaxed so that the ball stretches easily. The balls are taken out two to three hours before baking to warm through; a cold ball resists stretching and springs back.

A long fermentation calls for little yeast. A dough to be baked the same day may take 5 to 7 grams of instant yeast to 500 grams of flour, while one that is to rest in the refrigerator for two or three days needs only 1 to 2 grams, or it will over-ferment.

## Stones and steels

A home oven cannot reach the temperature of a pizza oven, but it can be made to deliver heat to the base of the pizza far faster than a tray does. A *pizza stone*, a thick slab of cordierite or ceramic, or a *pizza steel*, a plate of steel 6 to 10 millimetres thick, is placed in the oven and preheated for 45 minutes to an hour at the oven's highest setting. The pizza is slid onto it from a *peel*, a flat paddle, dusted with semolina or flour so that the raw dough slides.

Steel conducts heat much faster than stone, so a steel at the same temperature browns and sets the base more quickly, and it is the better choice in an oven limited to 250 °C. A stone is gentler and suits ovens that run hotter. Either is best placed on a shelf near the top of the oven, so that heat radiating from the roof cooks the top while the slab cooks the base; many cooks switch to the grill for the last minute or two to blister the rim. Countertop pizza ovens fired by gas or wood pellets reach 400 to 500 °C and can bake a pizza close to the Neapolitan style.

## The method for a home-oven pizza

1. Mix 500 grams of bread or 00 flour with 330 to 350 grams of water, 10 to 12 grams of salt and about 1 to 2 grams of instant yeast, and knead or fold until smooth.
2. Cover and leave at room temperature for one to two hours.
3. Divide into four balls of about 210 grams, shape each into a tight ball, and place in oiled, covered containers.
4. Refrigerate for 24 to 72 hours.
5. Two to three hours before baking, bring the balls to room temperature. Preheat the oven with a stone or steel at its highest setting for 45 to 60 minutes.
6. Press each ball out from the centre on a floured bench, leaving a rim, then stretch it over the knuckles to about 28 to 30 centimetres.
7. Lay it on a peel dusted with semolina, top it sparingly, and slide it onto the stone or steel.
8. Bake until the rim is puffed and well browned and the base is spotted dark underneath, about six to ten minutes, using the grill for the last minute if the top lags.

## Faults and their causes

Dough that springs back and will not stretch is too cold or has not rested long enough since it was balled. Dough that tears easily is under-developed, over-fermented, or made with too weak a flour. A pale, soft base comes from a slab not hot enough or not preheated long enough. A soggy centre comes from too much topping, especially wet sauce or fresh mozzarella that has not been drained; the Neapolitan tradition tops its pizzas sparingly for this reason. A pizza that sticks to the peel was topped too slowly, or the peel was too lightly dusted. A dense, cracker-like crust with no rise in the rim suggests a dough too dry, rolled with a pin, or under-fermented.

## Other styles

The Roman *pizza al taglio* is made with a very wet dough, often 75 per cent hydration or more, baked in rectangular trays and sold by the slice. *Pizza in teglia* and the Sicilian *sfincione* are thick pan pizzas, and the American pan pizza is baked in an oiled pan so that the base shallow-fries. The thin Roman *pizza tonda* is rolled with a pin and baked crisp. These have little in common with Naples beyond the tomato and cheese, and each is properly judged by its own standards.

## A short history

Flatbreads baked with something on top are found all around the Mediterranean, but pizza in the modern sense is Neapolitan. By the eighteenth century it was sold in the streets of Naples to the city's poor, cheap and eaten by hand, and it took up the tomato, which had come from the Americas, as that fruit became common in southern Italian cooking. The pizzerias of Naples, with their wood-fired ovens, date from the same period. The margherita, of tomato, mozzarella and basil, is the most famous of the Neapolitan pizzas and has been made since at least the late nineteenth century.

Pizza travelled with Italian emigrants, first to the cities of the north-eastern United States around the beginning of the twentieth century, where the New York style developed, and later to Australia, with the large Italian migration after the Second World War. The pizzerias of Melbourne and Sydney date from the 1950s and 1960s, and pizza had become an ordinary Australian meal by the 1970s, generally in a thicker, more heavily topped form than the Neapolitan. The return of the Neapolitan style, with imported ovens and certified pizzaioli, is a development of the present century.

## The gear

A steel or stone, described above, is the one thing that makes the most difference, and the steel is the better buy for a domestic oven. A *peel*, a thin paddle of wood or aluminium, slides the pizza onto the hot surface and lifts it off; a wooden peel holds the raw dough with less sticking, and a rimless baking tray will serve at first. Individual lidded containers, oiled, hold the balls through a cold fermentation. A bench scraper divides the dough and lifts the balls. Countertop pizza ovens fired by gas or pellets are single-purpose machines, but they are the only way to bake a true Neapolitan pizza at home, and they suit a household that makes pizza often.`,
    sources: [{ work: "larousse" }, MCGEE_DOUGHS, { work: "hamelman" }, { work: "food-lab" }],
    suits: ["00-flour", "bread-flour", "fresh-mozzarella"],
    related: ["making-bread", "yeast-and-fermentation", "00-flour", "ovens", "tomato-sauce", "sourdough-starter"],
    practice: [
      {
        name: "Pizza margherita in a home oven",
        serves: 4,
        shows:
          "A cold-fermented dough baked on a preheated steel or stone. The long, cool rise gives flavour and an extensible dough, and the stored heat of the slab browns the base in minutes where a tray would leave it pale.",
        ingredients: [
          "500 g 00 flour or bread flour",
          "330 g water, cool",
          "12 g salt",
          "2 g instant dried yeast",
          "400 g tinned whole peeled tomatoes",
          "1 pinch salt, for the sauce",
          "250 g fresh mozzarella, torn and drained on paper towel",
          "1 bunch basil, leaves picked",
          "2 tbsp extra virgin olive oil",
          "semolina, for the peel",
        ],
        steps: [
          "Mix the flour, salt and yeast, add the water and mix to a rough dough. Knead for 8 to 10 minutes, until smooth. Cover and leave at room temperature for an hour.",
          "Divide the dough into four balls of about 210 g. Draw each into a tight ball, set it in an oiled lidded container and refrigerate for 24 to 72 hours.",
          "Three hours before baking, take the balls out of the refrigerator. An hour before, put a steel or stone on a shelf in the top third of the oven and heat it to the highest setting, usually 250 to 275 °C.",
          "Crush the tomatoes by hand or pass them through a food mill, and season them with the pinch of salt. Do not cook the sauce.",
          "On a floured bench, press a ball out from the centre with the fingertips, leaving a 2 cm rim untouched, then stretch it over the backs of the hands to about 28 cm. Lay it on a peel dusted with semolina.",
          "Spread about 3 tablespoons of sauce thinly over it, leaving the rim bare, and scatter a quarter of the mozzarella over it. Shake the peel to check the pizza slides, then slide it onto the steel.",
          "Bake for 6 to 9 minutes, until the rim is puffed and browned in spots and the base is speckled dark underneath; turn on the grill for the last minute if the top lags. Finish with basil and a thread of oil, and make the next pizza while the slab reheats for 5 minutes.",
        ],
      },
      {
        name: "Tray pizza with potato and rosemary",
        serves: 6,
        shows:
          "The other end of the range: a very wet dough of 80 per cent hydration, folded rather than kneaded and baked in an oiled tray, as in the Roman pizza al taglio. The water gives a light, open, crisp-based crumb that a firm dough cannot.",
        ingredients: [
          "500 g bread flour",
          "400 g water, cool",
          "12 g salt",
          "3 g instant dried yeast",
          "60 ml extra virgin olive oil",
          "400 g waxy potatoes, sliced paper-thin",
          "1 tsp salt, for the potatoes",
          "2 sprigs rosemary, leaves picked",
          "pepper, to taste",
        ],
        steps: [
          "Mix the flour, salt, yeast and water until no dry flour remains. Cover and rest for 30 minutes, then give the dough three sets of folds in the bowl, 30 minutes apart, lifting each side with a wet hand and folding it over.",
          "Cover tightly and refrigerate for 24 hours.",
          "Toss the potato slices with the salt and leave them for 30 minutes, then squeeze out the water they release and toss them with 1 tablespoon of the oil and the rosemary.",
          "Pour 2 tablespoons of the oil into a 30 × 40 cm baking tray. Turn the dough into it and leave it for 1 to 2 hours, stretching it gently towards the corners twice, until it fills the tray and is puffy. Heat the oven to 250 °C (230 °C fan), with a steel or stone on the lowest shelf if there is one.",
          "Lay the potatoes over the dough in overlapping rows, drizzle the rest of the oil over and grind on pepper.",
          "Set the tray on the steel or the lowest shelf and bake for 20 to 25 minutes, until the potatoes are browned at the edges and the base is golden and crisp when lifted. Cut into squares and serve warm or at room temperature.",
        ],
      },
    ],
  },
  {
    slug: "batters",
    kind: "technique",
    name: "Batters: pancakes, crêpes, waffles and Yorkshire puddings",
    summary:
      "Pourable mixtures of flour, egg and milk, cooked thin in a pan as crêpes, thicker with a leavener as pancakes, richer between hot irons as waffles, or in hot fat in the oven as Yorkshire puddings.",
    body: `A batter is a mixture of flour and liquid thin enough to pour, as distinct from a dough, which is stiff enough to knead. The batters of the breakfast table and the Sunday roast are made from the same three ingredients, flour, eggs and milk, and differ chiefly in their proportions and in how they are cooked. A thin batter spread across a hot pan sets into a crêpe; a thicker one with a chemical leavener rises into a pancake; the same thin batter poured into very hot fat in the oven puffs into a Yorkshire pudding.

## Proportion

Ruhlman gives the crêpe batter as two parts liquid to two parts egg to one part flour by weight, which is a very thin, rich mixture. Pancake batters contain more flour, roughly equal weights of flour and liquid, with fewer eggs and with baking powder or bicarbonate of soda, and are thick enough to hold their shape briefly when dropped from a spoon. The Yorkshire pudding batter is traditionally measured by volume, equal cups of flour, eggs and milk, which by weight gives a mixture somewhat thicker than a crêpe batter and rich in egg. The egg sets the structure as it cooks and, in a Yorkshire pudding, provides the stretchable film that holds steam; the flour provides starch, which thickens and sets, and a little gluten.

A batter's consistency is its most reliable guide, and the cook adjusts it with liquid or flour regardless of the recipe. A crêpe batter should be about as thick as pouring cream, a pancake batter thick enough to spread slowly when poured, and a Yorkshire pudding batter about the same as a crêpe batter or a little thicker.

## Mixing and resting

The usual difficulty in mixing a batter is lumps, which form when liquid is poured onto a mass of flour and wets the outside of each clump before the inside. They are avoided by adding the liquid gradually to the flour and eggs, whisking each addition to a smooth paste before adding more, or by blending everything at once in a blender.

Most batters benefit from resting, covered, for thirty minutes to several hours before cooking; Yorkshire pudding and crêpe batters are often rested overnight in the refrigerator. During the rest the flour particles absorb liquid fully and the starch begins to swell, so that the batter thickens slightly and cooks more evenly, and any gluten developed by whisking relaxes, which makes crêpes more tender and less rubbery. Air bubbles beaten in during mixing also rise out, so that crêpes cook without holes. A rested batter is also widely held to give taller, more evenly browned Yorkshire puddings, though a well-made batter used at once still rises. Pancake batters leavened with bicarbonate of soda are the exception, since the leavener begins to react as soon as it is wet; they are rested only briefly, if at all, or made with a double-acting baking powder that holds more of its gas until heated.

## Heat

Each of these batters depends on its own particular heat. A crêpe is cooked in a shallow, lightly greased pan over moderately high heat, hot enough that the batter sets within seconds of being swirled thin across the base, before it can pool. It is turned once, when the underside is lightly spotted gold and the edges lift. The first crêpe is commonly a failure, since it serves to season the pan and to show whether the heat and the batter are right.

A pancake needs a lower, steadier heat, so that its thicker body cooks through before the outside browns too deeply. It is turned when bubbles have risen and burst across its surface and the edges look set, and is not pressed afterwards, which drives out the gas.

A Yorkshire pudding needs as much heat as possible. Fat, traditionally the dripping from the roast beef, is heated in the tin in an oven at 220 to 230 °C until it is smoking hot, and the batter is poured in so that it sizzles on contact. The bottom sets at once against the hot fat, the water in the batter turns to steam, and the egg-rich mixture stretches into a hollow, crisp-edged shell around it. If the oven door is opened before the structure has set, the steam escapes and the pudding collapses.

## Waffles

A waffle is a leavened batter cooked between two hinged, patterned iron plates, which press it into a grid of deep pockets and cook both sides at once. Its batter is close to a pancake batter but richer in fat and often in sugar, and both matter to the result. The fat, usually melted butter or oil and commonly two or three times as much as a pancake batter carries, fries the surface against the hot plates so that it crisps, and the sugar browns it. A batter as lean as a pancake's sticks to the iron and comes out soft.

The crispness is also a matter of water. The iron must be fully heated before the batter goes in, so that the surface sets and begins to brown at once, and the waffle is left closed until the steam escaping from the sides has nearly stopped, which shows that the surface has dried out enough to crisp. Opening the iron early tears the waffle. Many recipes separate the eggs and fold the whites in whisked, which lightens the inside; others use a yeasted batter, left overnight, which gives the lightest and most flavoursome waffle of all. Waffles soften as they stand, since steam from the inside moistens the crust; set in a single layer on a rack in a low oven, they stay crisp for twenty minutes or so.

## A short history

Batters cooked on a griddle or in a pan are among the oldest of prepared foods, and nearly every wheat-growing cuisine has one: the French crêpe, the Russian blini, the Indian dosa, made from a fermented batter of rice and lentils, and the Ethiopian injera of teff. In England the pancake belonged to Shrove Tuesday, the day before Lent, when the eggs, milk and fat that the fast forbade were used up. Waffles descend from the wafers of medieval Europe, thin batters pressed between engraved irons held in the fire, and the deep-pocketed waffle is the version developed in the Low Countries; the Belgian waffle, lighter and larger and often yeasted, became widely known in North America after the 1960s. The Yorkshire pudding was cooked in a tray beneath meat roasting on a spit, so that it caught the dripping, and it appears under that name in Hannah Glasse's *The Art of Cookery* of 1747.

## The gear

A heavy frying pan of cast iron or carbon steel, or a good non-stick pan, cooks pancakes and crêpes evenly; a large flat griddle cooks several pancakes at a time. A dedicated crêpe pan, shallow with low sides, makes turning easier but is not needed, since a 20 to 24 centimetre frying pan does the same. A thin, flexible spatula turns them. Batter is ladled or poured from a jug, and a blender mixes a crêpe batter smooth in seconds.

A waffle iron does only one thing. Electric irons with non-stick plates and a thermostat are the easiest to use, and the deep-pocketed Belgian plates give the crispest waffles; stovetop irons of cast iron make excellent waffles with practice. It is worth buying only where waffles will be made often. Yorkshire puddings are best in a heavy, dark metal tin, either a four-hole Yorkshire pudding tin or a muffin tin, which heats the fat quickly; a light or flexible silicone tin does not get hot enough.

## The method for Yorkshire puddings

1. Whisk equal volumes of plain flour, eggs and milk, say one cup of each, with a pinch of salt, adding the milk gradually to keep the batter smooth.
2. Rest the batter, covered, for at least 30 minutes at room temperature or overnight in the refrigerator.
3. Heat the oven to 220 to 230 °C. Put about a teaspoon of dripping or oil into each hole of a muffin or Yorkshire pudding tin and heat it in the oven until smoking, about ten minutes.
4. Stir the batter and pour it quickly into the hot fat, filling each hole about a third to half full.
5. Bake without opening the door for 20 to 25 minutes, until tall, deep golden and crisp.
6. Serve at once.

## Faults and their causes

Flat, dense Yorkshire puddings come from fat not hot enough, an oven too cool, a batter too thick, or an oven door opened early. Puddings that rise and then sink were underbaked and the structure had not set. Rubbery crêpes contain too much egg or were beaten too long without resting. Crêpes that tear when turned are too thin or the pan is too cool, and crêpes full of small holes came from a batter not rested. Pancakes that are pale outside and raw inside were cooked too hot and too fast; pancakes that are tough and flat were over-mixed, which develops gluten and knocks out the gas. A pancake batter mixed only until the dry flour disappears, leaving some small lumps, gives a more tender result than a perfectly smooth one.

## Variations

The Australian *pikelet* is a small, thick pancake made from self-raising flour, egg, milk and a little sugar, dropped by the spoonful onto a griddle and served cool with butter and jam. The American pancake is similar in character but larger, and often made with buttermilk and bicarbonate of soda. A *popover*, the American relative of the Yorkshire pudding, is the same batter baked in deep, narrow tins, usually with butter. A *toad in the hole* bakes the batter around sausages in one large dish. The Dutch baby is a sweet, enlarged Yorkshire pudding baked in a frying pan. Savoury crêpes made with buckwheat flour are the *galettes* of Brittany. Frying batters for fish and vegetables, such as a beer batter or Japanese tempura, belong to the same family but are made thick and cold, and are discussed with deep-frying.`,
    sources: [{ work: "ratio" }, MCGEE_DOUGHS, { work: "larousse" }, { work: "alexander" }],
    suits: ["plain-flour", "self-raising-flour", "milk-and-cream", "dripping"],
    related: ["ratios", "leaveners", "the-egg", "deep-frying", "roasting", "gluten", "cast-iron-pan"],
    practice: [
      {
        name: "Buttermilk pancakes",
        serves: 4,
        shows:
          "A pancake batter mixed only until the flour is moistened, leavened by bicarbonate of soda reacting with buttermilk and by baking powder, and cooked over a moderate heat so that the thick pancakes cook through before they brown too far.",
        ingredients: [
          "250 g plain flour",
          "2 tbsp caster sugar",
          "1 tsp baking powder",
          "½ tsp bicarbonate of soda",
          "½ tsp salt",
          "2 eggs",
          "375 ml buttermilk",
          "60 ml milk",
          "40 g unsalted butter, melted, plus extra for the pan",
        ],
        steps: [
          "Whisk the flour, sugar, baking powder, bicarbonate of soda and salt together in a large bowl.",
          "Whisk the eggs, buttermilk, milk and melted butter together in another bowl. Pour them into the flour and stir with a whisk or a fork only until no dry flour remains; small lumps should be left. Leave the batter for 5 minutes, while the pan heats.",
          "Heat a heavy frying pan or griddle over a medium-low heat for several minutes, until a drop of water sizzles on it. Brush it lightly with butter.",
          "Pour about 60 ml of batter for each pancake and cook for 2 to 3 minutes, until bubbles have risen and burst across the top and the edges look dry. Turn and cook for 1 to 2 minutes more, until golden underneath and springy in the centre. Do not press them.",
          "Keep the cooked pancakes warm in a low oven while the rest are made, and serve them with butter and maple syrup.",
        ],
      },
      {
        name: "Crisp waffles",
        serves: 4,
        shows:
          "How a batter richer in fat and sugar than a pancake's, cooked in a fully heated iron until the steam stops, crisps outside and stays light within, helped by whisked egg whites folded in at the end.",
        ingredients: [
          "250 g plain flour",
          "2 tbsp caster sugar",
          "2 tsp baking powder",
          "½ tsp salt",
          "2 eggs, separated",
          "400 ml milk",
          "100 g unsalted butter, melted",
          "1 tsp vanilla extract",
        ],
        steps: [
          "Heat the waffle iron fully, and heat the oven to 100 °C with a rack set over a tray.",
          "Whisk the flour, sugar, baking powder and salt together in a large bowl. Whisk the yolks, milk, melted butter and vanilla together in another, pour them into the flour and whisk only until smooth enough that no dry flour remains.",
          "Whisk the egg whites to soft peaks in a clean bowl and fold them into the batter in two additions, leaving a few streaks of white.",
          "Brush the iron lightly with butter if it is not non-stick. Ladle in enough batter to cover about two-thirds of the bottom plate, close the lid and cook for 4 to 6 minutes, until the steam escaping from the sides has nearly stopped and the waffle is deep golden.",
          "Lift it onto the rack in the oven, in a single layer, while the rest are cooked. Serve with fruit and cream, or butter and syrup.",
        ],
      },
    ],
  },
  {
    slug: "scones",
    kind: "technique",
    name: "Scones",
    summary:
      "Small, quickly made breads leavened with baking powder, made by rubbing butter into self-raising flour and binding it with milk, and baked in a very hot oven.",
    body: `The scone came to Australia from Scotland and England and has become one of the defining foods of the country's home baking, the centrepiece of the morning or afternoon tea and of the scone stalls of agricultural shows. It is a small, soft bread leavened with baking powder rather than yeast, so that it can be mixed, shaped and baked in about half an hour. Its American relative is the *biscuit*, a richer and more layered quick bread made by much the same method.

## What makes a good scone

A good scone has risen high and evenly, with straight sides, a lightly browned top and a soft, tender, slightly moist crumb that pulls apart in layers rather than crumbling. It is plain in flavour, with little sugar, so that it can carry jam and cream or butter.

The ingredients are few. Self-raising flour, or plain flour with baking powder, gives the structure and the rise; butter, rubbed into the flour, gives tenderness; milk, or buttermilk, binds the dough. Many Australian recipes use a high proportion of liquid, which makes a soft, sticky dough and a lighter result than the stiffer doughs of older English recipes. The leavening is entirely chemical, with some help from steam raised by the very hot oven, and since baking powder begins to react as soon as it is wet, a scone dough is shaped and baked without delay.

## Rubbing in

The fat is incorporated by *rubbing in*: cold butter, cut into small pieces, is rubbed into the flour between the fingertips, lifting and letting the mixture fall back into the bowl, until it resembles fine breadcrumbs with no lumps of butter larger than a lentil. The butter coats the particles of flour, which limits the gluten that can form when the liquid is added, and this coating is what makes the scone tender. The work is done quickly and with the cool tips of the fingers rather than the warm palms, so that the butter does not melt into a paste. A food processor, pulsed briefly, does the same.

The American biscuit leaves larger pieces of cold butter in the dough, which melt in the oven and release steam to form flaky layers. The Australian scone is rubbed more finely and is softer and more even.

## Handling

Scones depend above all on light handling. The liquid is added all at once to a well in the dry ingredients and mixed with a knife, a round-bladed table knife being the traditional tool, cutting through the mixture rather than stirring, until it just comes together as a soft, shaggy dough. It is turned onto a floured bench and kneaded only a few times, enough to bring it into a smooth mass, then patted out by hand rather than rolled to about 2 to 3 centimetres thick. Every additional turn develops gluten, and over-worked dough bakes into scones that are tough, dense and lopsided.

The scones are cut with a floured cutter, pressed straight down and lifted without twisting. Twisting the cutter pinches and seals the edge, which then cannot rise freely, and the scone rises unevenly or leans. The trimmings are pressed together, not kneaded, and cut again; scones from the second cut are always a little tougher.

The scones are set on a tray so that their sides just touch. Supporting one another, they rise higher and straighter, and their sides stay soft where they meet. Scones baked apart spread more and have crusted sides all round. The tops are brushed with milk for a little colour.

## The method

1. Heat the oven to 220 to 230 °C, or 200 to 210 °C fan-forced, and line a tray with baking paper.
2. Sift 3 cups, about 450 grams, of self-raising flour with a pinch of salt and, if wanted, a tablespoon of sugar.
3. Rub in 40 to 60 grams of cold butter, cut small, until the mixture resembles fine breadcrumbs.
4. Make a well and pour in about 1¼ to 1½ cups, roughly 300 to 375 ml, of milk at once. Mix with a knife until the dough just comes together.
5. Turn onto a floured bench, knead lightly a few times, and pat out to 2 to 3 centimetres.
6. Cut with a floured cutter, straight down, and place the scones touching on the tray. Brush the tops with milk.
7. Bake for 12 to 15 minutes until well risen and golden, and the scones sound hollow when tapped underneath.
8. Wrap them in a clean tea towel as they come from the oven to keep the crust soft, and serve warm.

## Faults and their causes

Flat, heavy scones come from too little liquid, over-handling, an oven too cool, a dough left to stand before baking, or stale baking powder. Scones that rise unevenly or lean were cut with a twisting cutter, rolled unevenly or placed too far apart. Tough scones were kneaded too long. Dry, crumbly scones contain too little liquid or too much flour from the bench. A bitter, yellowish scone with brown specks contains too much bicarbonate of soda, or has baking powder that was not sifted through.

## Lemonade scones

The *lemonade scone*, an Australian favourite, is made from three ingredients: self-raising flour, cream and lemonade, here meaning the clear, sweet, carbonated soft drink of that name. The cream replaces both the butter and part of the milk, so that nothing is rubbed in, and the dough is simply mixed, patted and cut. The scones are soft, tender and slightly sweet.

The lemonade is often said to make them rise with its bubbles, but most of the carbon dioxide in a soft drink escapes during mixing, and the rise comes chiefly from the baking powder in the self-raising flour. The lemonade's contribution is its sugar, which sweetens and browns the scones, and its citric acid, which may react with a little of the leavening. The cream's fat, evenly dispersed, is what gives the tenderness. The method succeeds because it is difficult to over-work: there is no butter to keep cold and the dough is wet and soft. The proportions vary, but are commonly about 3 cups of self-raising flour to 1 cup each of cream and lemonade.

## Other variations

*Pumpkin scones*, made with cold mashed pumpkin and a little sugar, are associated above all with Queensland, where Florence Bjelke-Petersen, wife of the long-serving premier, made them her trademark and published her recipe. Date, sultana and cheese scones add their flavouring after the butter is rubbed in. *Buttermilk scones* use buttermilk in place of milk, often with bicarbonate of soda, and are especially tender. *Drop scones*, in Scotland and England, are not scones in this sense but small thick pancakes close to the Australian pikelet.

## A short history

The scone is Scottish. The earliest were flat rounds of oatmeal or barley meal baked on a griddle and cut into wedges, and the word, which may come from Dutch or Middle Low German words for a fine white bread, is recorded in Scots from the early sixteenth century. The soft, risen scone made with wheat flour and baked in the oven came with cheap white flour and chemical leaveners in the nineteenth century, and with them the English afternoon tea, at which scones are served with jam and clotted cream.

The scone arrived in Australia with British and especially Scottish settlers, and self-raising flour made it one of the easiest things in the colonial and country kitchen to bake. It became the test of a good cook at the agricultural shows, where scones are judged on their rise, their straight sides and the evenness of their colour, and the Country Women's Association made the scone and the scone stall part of its public life. The pumpkin scone and the lemonade scone are the two variations Australia can call its own.

## The gear

Scones need a large bowl, a round-bladed knife for mixing, a floured bench and a cutter. A plain round metal cutter of about 5 to 6 centimetres with a sharp edge cuts cleanly; a fluted cutter or a glass, whose blunt rim presses the edge together, gives a poorer rise. A heavy, light-coloured baking tray, or a cake tin in which the scones bake close together, browns them evenly. A food processor rubs in the butter quickly in hot weather. Nothing else is needed, and a rolling pin is better left in the drawer, since the dough is patted out by hand.`,
    sources: [{ work: "alexander" }, { work: "bakewise" }, MCGEE_DOUGHS, { work: "ratio" }],
    suits: ["self-raising-flour", "plain-flour", "butter", "milk-and-cream"],
    related: ["leaveners", "cake-methods", "self-raising-flour", "biscuits", "pastry", "ratios"],
    practice: [
      {
        name: "Plain scones",
        serves: 12,
        shows:
          "The whole method: butter rubbed finely into self-raising flour, a soft, wet dough mixed with a knife and handled as little as possible, and a very hot oven, with the scones set close together so that they rise straight.",
        ingredients: [
          "450 g self-raising flour",
          "1 pinch salt",
          "1 tbsp caster sugar",
          "50 g cold unsalted butter, diced",
          "330 ml milk, plus extra for brushing",
          "jam, to serve",
          "whipped cream, to serve",
        ],
        steps: [
          "Heat the oven to 230 °C (210 °C fan) and line a baking tray with baking paper.",
          "Sift the flour, salt and sugar into a large bowl. Rub in the butter with the fingertips until the mixture looks like fine breadcrumbs, with no lumps larger than a lentil.",
          "Make a well in the centre and pour in the milk all at once. Mix with a round-bladed knife, cutting through the mixture, until it just comes together as a soft, sticky dough.",
          "Turn it onto a floured bench and knead it lightly three or four times, only until it holds together with a smooth surface. Pat it out by hand to about 2.5 cm thick.",
          "Cut out rounds with a floured 5.5 cm cutter, pressing straight down and lifting without twisting. Set them on the tray, sides just touching. Press the trimmings together and cut again.",
          "Brush the tops with milk and bake for 12 to 15 minutes, until well risen and golden, and the scones sound hollow when tapped underneath.",
          "Wrap them in a clean tea towel as they come out of the oven and serve warm, with jam and cream.",
        ],
      },
      {
        name: "Pumpkin scones",
        serves: 12,
        shows:
          "The method with mashed pumpkin taking the place of part of the liquid. The pumpkin's moisture varies, so the milk is added a little at a time and the dough judged by its softness rather than measured.",
        ingredients: [
          "400 g butternut or Kent pumpkin, peeled and diced",
          "30 g unsalted butter, softened",
          "60 g caster sugar",
          "1 egg",
          "450 g self-raising flour",
          "1 pinch salt",
          "60 ml milk, plus extra for brushing",
        ],
        steps: [
          "Steam the pumpkin for 12 to 15 minutes, until tender, then mash it smooth and leave it to cool completely. Measure 250 g of mash.",
          "Heat the oven to 230 °C (210 °C fan) and line a baking tray with baking paper.",
          "Beat the butter and sugar together until creamy, then beat in the egg and the cold pumpkin.",
          "Sift the flour and salt over the pumpkin mixture and mix with a round-bladed knife, adding the milk a little at a time, until the dough just comes together. It should be soft but not wet.",
          "Turn it onto a floured bench, knead lightly a few times and pat out to 2.5 cm thick. Cut out rounds with a floured cutter, set them touching on the tray and brush the tops with milk.",
          "Bake for 15 to 20 minutes, until risen, golden and hollow-sounding when tapped underneath. Serve warm with butter.",
        ],
      },
    ],
  },
  {
    slug: "biscuits",
    kind: "technique",
    name: "Biscuits",
    summary:
      "Small, flat sweet bakes, what Americans call cookies, made by creaming, rubbing in, melting or rolling and cutting, whose spread and texture follow from their sugar, fat and flour.",
    body: `In Australian, British and New Zealand usage a *biscuit* is a small, flat, usually sweet baked good, crisp or chewy, of the kind Americans call a *cookie*. The American *biscuit* is a different thing altogether, a soft quick bread close to the Australian scone, and recipes from North America need reading with this in mind. Savoury biscuits are often called *crackers*. Biscuits are made by the same methods as cakes, with less liquid and a higher proportion of sugar and fat to flour, so that they bake flat and set crisp rather than rising into a crumb.

## The methods

Biscuits are classified, as cakes are, by the way their ingredients are combined.

In the *creaming* method, soft butter and sugar are beaten together until pale, egg is beaten in, and the flour is mixed through. The air beaten in gives a lighter, more tender biscuit, and the method makes most of the familiar drop biscuits, spooned or rolled into balls and pressed onto the tray: melting moments, yo-yos, chocolate chip biscuits, monte carlo bases. The longer the butter and sugar are creamed, the more air the dough holds and the more the biscuit puffs and then spreads.

In the *rubbing-in* method, cold butter is rubbed into the flour and sugar, as for pastry, and the mixture is pressed together with little or no liquid. Traditional Scottish shortbread is made this way, from flour, butter and sugar alone in a proportion of about three parts flour to two of butter and one of sugar, and its fine, sandy, crumbly texture, its *shortness*, comes from fat coating the flour so thoroughly that hardly any gluten can form. Ruhlman's 1 : 2 : 3 ratio of sugar to fat to flour is the same proportion.

In the *melting* method, butter, sugar and a syrup, usually golden syrup, are melted together and stirred into the dry ingredients. No air is beaten in, and the leavening is bicarbonate of soda, which reacts with the acidity of the syrup. Gingernuts, brandy snaps and Anzac biscuits are made this way, and the method gives biscuits that are dense, crisp or chewy, and well browned.

*Rolled* biscuits are made from a stiffer dough, usually creamed, which is chilled, rolled out thinly and cut into shapes. Gingerbread figures, sugar biscuits and jam-filled biscuits are examples. Chilling firms the butter so that the dough can be rolled and cut cleanly, and so that the shapes hold their edges in the oven. Dough may also be formed into a log, chilled and sliced, which is the method of *refrigerator* or slice-and-bake biscuits.

## Spread and texture

How far a biscuit spreads, and whether it bakes crisp or chewy, depends on its formula, and Corriher's *BakeWise* sets out the variables in detail. A biscuit spreads in the oven until its structure sets; anything that makes the dough more fluid as it heats, or delays setting, increases spread.

Sugar is the most important. As the dough heats, sugar dissolves in the water of the butter and egg and becomes a syrup, and the dough flows. More sugar, and finer sugar, gives more spread; white sugar gives a thinner, crisper biscuit, since it crystallises again as it cools, while brown sugar, which holds moisture, gives a softer and chewier one. Butter, which melts at about mouth temperature, spreads more than shortening or margarine with a higher melting point. A dough made with soft or melted butter spreads further than one made with cold butter, and chilling the dough before baking reduces spread.

Flour works the other way. It absorbs liquid and sets the structure, and more flour, or a stronger flour, makes a thicker, more cake-like biscuit. Egg also binds and sets, and a biscuit with extra yolk is richer and chewier. Bicarbonate of soda increases spread and browning, since raising the pH weakens the gluten and speeds the browning reactions, while baking powder tends to make a puffier biscuit.

Oven temperature matters too. A hotter oven sets the edges before the dough has spread far; a cooler one gives a thinner, more even biscuit. Most biscuits are baked at 160 to 180 °C, and are taken out when the edges are set and coloured and the centres still slightly soft, since they firm as they cool; one that already feels firm in the oven will be hard once cold.

## The method for creamed drop biscuits

1. Heat the oven to 170 to 180 °C, or 150 to 160 °C fan-forced, and line trays with baking paper.
2. Beat soft butter with the sugar until pale and creamy.
3. Beat in the egg and any flavouring until combined.
4. Add the sifted flour, leavening and salt, and mix until just combined, then stir in any additions such as chocolate or nuts.
5. Roll tablespoons of dough into balls and place them on the trays with room to spread, flattening them slightly if the recipe asks.
6. Bake until the edges are golden and the centres still soft, usually 10 to 15 minutes, turning the trays halfway if the oven bakes unevenly.
7. Leave on the trays for five minutes to firm, then move to a rack to cool completely.

## Anzac biscuits

The Anzac biscuit is the best-known example of the melted method and is something of a national institution in Australia and New Zealand. It is made from rolled oats, plain flour, sugar and desiccated coconut, bound with butter and golden syrup melted together. Bicarbonate of soda is dissolved in a little boiling water and stirred into the hot butter and syrup, where it foams, and the foaming mixture is poured into the dry ingredients. There is no egg. The bicarbonate reacting with the slightly acidic syrup gives the biscuits their lift, their characteristic spread and their deep golden colour, while the golden syrup gives the flavour. Baked a little less they are chewy; baked longer, crisp.

The story that Anzac biscuits were baked by women at home and sent to soldiers at Gallipoli is largely a later legend. Similar oat biscuits were made and sold under various names in fundraising during the First World War, but the ration biscuit the soldiers actually ate was a hard, plain hardtack they nicknamed the *Anzac wafer*. Earlier recipes printed under the name, such as one in Sydney's *War Chest Cookery Book* of 1917, were for quite different biscuits. The familiar one, of oats, flour, sugar, butter and golden syrup raised with bicarbonate of soda, is first found in print in Melbourne's *Argus* in September 1920, without coconut; coconut appears in recipes from the mid-1920s and was usual by the end of the decade.

The word *Anzac* is protected by Commonwealth regulation, and using it to sell a product ordinarily needs the permission of the Department of Veterans' Affairs. Anzac biscuits are a standing exception, provided they keep substantially to the traditional recipe and shape and are sold as biscuits, never as cookies. Home recipes and cookbooks are not affected.

## Faults and their causes

Biscuits that spread too thin and run together have too much sugar or butter, butter that was too soft, too little flour, or were put onto hot trays; chilling the dough and using cool trays helps. Biscuits that do not spread and stay as domes have too much flour, often from measuring by volume, or too little sugar or fat. Biscuits burnt underneath and pale on top were baked on a dark tray or too low in the oven. Tough biscuits were over-mixed once the flour went in. Hard, dry biscuits were overbaked. Biscuits that soften in storage were stored with cake or bread, or in a container that was not airtight.

## Storing

Crisp biscuits are cooled completely before they are stored, in an airtight tin, since they absorb moisture from the air and soften. Soft biscuits keep their texture better stored with a slice of bread or apple. Most biscuits keep a week or more; most doughs freeze well, as balls or logs, and can be baked from frozen with a minute or two added.

## A short history

The word comes, through French, from the Latin *bis coctus*, twice cooked. The first biscuits were breads baked and then dried in a slow oven until hard enough to keep for months, like the ship's biscuit of the navies and the hardtack of the soldiers at Gallipoli. Sweet biscuits as they are now known, small, rich and crisp, developed in the households and then the factories of eighteenth- and nineteenth-century Britain, and the factory biscuit, sold in tins, became one of the first mass-produced foods. In Australia William Arnott opened a bakery in Newcastle in 1865, and the firm grew into the country's largest biscuit maker; many of the biscuits Australians think of as their own, the Iced VoVo and the Tim Tam among them, are its. The home biscuit tin of the twentieth-century Australian kitchen, kept filled with Anzacs, melting moments and shortbread, drew on the same British tradition and on the recipes of the Country Women's Association.

The American *cookie*, from the Dutch *koekje*, little cake, grew from the Dutch settlers' small cakes, and the chocolate chip cookie, its most famous form, was devised at the Toll House Inn in Massachusetts in the 1930s.

## The gear

Biscuits bake best on heavy, light-coloured aluminium trays, preferably rimless or with a rim on one side only, so that hot air reaches the biscuits evenly and they slide off easily. Dark trays absorb more heat and burn the bases. Two or three trays allow one batch to be shaped while another bakes and a third cools, since dough put onto a hot tray begins to melt and spreads too far. Baking paper or a silicone mat lines them; a mat can be reused for years and is also useful for rolling sticky dough and for toffee. A spring-loaded scoop portions dough into even balls, so that a trayful bakes evenly, and it also portions muffins and meatballs. A wire rack and an airtight tin complete the equipment.

## One dough changed three ways

The three practice recipes below begin from the same chocolate-chip biscuit and change it, by the variables set out above, into a chewy biscuit, a crisp one and a cakey one. Baked on the same day and set side by side, the three show the effect of each change directly.`,
    sources: [{ work: "bakewise" }, { work: "alexander" }, { work: "ratio" }, MCGEE_DOUGHS, { work: "food-lab" }],
    suits: ["plain-flour", "butter", "golden-syrup", "oats", "brown-sugar", "white-sugar"],
    related: ["cake-methods", "leaveners", "sugar", "scones", "ratios", "golden-syrup", "chocolate"],
    practice: [
      {
        name: "Chewy chocolate-chip biscuits",
        serves: 20,
        shows:
          "Chewiness built from the formula: melted butter, mostly brown sugar for its moisture, an extra yolk, and a short bake that takes the biscuits out while the centres are still soft.",
        ingredients: [
          "125 g unsalted butter, melted and cooled",
          "150 g brown sugar",
          "50 g white sugar",
          "1 egg",
          "1 egg yolk",
          "1 tsp vanilla extract",
          "225 g plain flour",
          "½ tsp bicarbonate of soda",
          "½ tsp salt",
          "150 g dark chocolate, chopped",
        ],
        steps: [
          "Whisk the melted butter with both sugars until smooth, then whisk in the egg, the yolk and the vanilla until the mixture is glossy and slightly thickened.",
          "Stir in the flour, bicarbonate of soda and salt until just combined, then the chocolate. Cover and refrigerate the dough for at least an hour, or up to two days; the rest firms it and deepens the flavour.",
          "Heat the oven to 180 °C (160 °C fan) and line two trays with baking paper. Roll level tablespoons of dough into balls and set them 6 cm apart.",
          "Bake one tray at a time for 10 to 11 minutes, until the edges are golden and set and the centres look puffed and underdone.",
          "Leave them on the tray for 10 minutes, where they settle and finish setting, then move them to a rack.",
        ],
      },
      {
        name: "Crisp chocolate-chip biscuits",
        serves: 24,
        shows:
          "The same biscuit made thin and crisp: mostly white sugar, which recrystallises as it cools, butter creamed soft so that the dough spreads, no extra yolk, a little less flour, and a longer, lower bake that dries the biscuit through.",
        ingredients: [
          "125 g unsalted butter, softened",
          "50 g brown sugar",
          "150 g white sugar",
          "1 egg",
          "1 tsp vanilla extract",
          "200 g plain flour",
          "½ tsp bicarbonate of soda",
          "½ tsp salt",
          "150 g dark chocolate, finely chopped",
        ],
        steps: [
          "Heat the oven to 170 °C (150 °C fan) and line two trays with baking paper.",
          "Beat the butter and sugars with a mixer until pale and fluffy, about 3 minutes. Beat in the egg and vanilla.",
          "Mix in the flour, bicarbonate of soda and salt on low speed until combined, then the chocolate.",
          "Roll level tablespoons of dough into balls and set them 8 cm apart, since they spread widely. Flatten each a little with the palm. Do not chill the dough.",
          "Bake one tray at a time for 14 to 16 minutes, until the biscuits are thin and golden brown right to the centre.",
          "Cool them on the tray for 5 minutes, then on a rack. They crisp as they cool; store them in an airtight tin.",
        ],
      },
      {
        name: "Cakey chocolate-chip biscuits",
        serves: 20,
        shows:
          "The biscuit made thick and soft: less sugar, more flour, baking powder in place of bicarbonate, a little milk, and a chilled dough baked hot, so that it sets before it can spread and rises like a small cake.",
        ingredients: [
          "125 g unsalted butter, softened",
          "75 g brown sugar",
          "75 g white sugar",
          "1 egg",
          "2 tbsp milk",
          "1 tsp vanilla extract",
          "260 g plain flour",
          "1½ tsp baking powder",
          "½ tsp salt",
          "150 g dark chocolate, chopped",
        ],
        steps: [
          "Beat the butter and sugars until pale and creamy, then beat in the egg, milk and vanilla.",
          "Mix in the flour, baking powder and salt until just combined, then the chocolate. Cover and refrigerate the dough for at least an hour.",
          "Heat the oven to 190 °C (170 °C fan) and line two trays with baking paper. Scoop heaped tablespoons of the cold dough into tall mounds, 5 cm apart, and do not flatten them.",
          "Bake one tray at a time for 10 to 12 minutes, until risen, pale golden on top and just firm when touched in the centre.",
          "Cool them on the tray for 5 minutes, then on a rack. They are soft and cake-like, and keep best in a container with a slice of bread.",
        ],
      },
    ],
  },
  {
    slug: "ice-cream-and-frozen-desserts",
    kind: "essay",
    name: "Ice cream and frozen desserts",
    summary: "How ice cream, gelato, sorbet and granita are made, and how sugar, fat, air and the size of ice crystals decide their texture.",
    body: `Ice cream is one of the more complex structures a home cook makes. It is at once a foam, of air bubbles; an emulsion, of fat globules; a mass of fine ice crystals; and a concentrated syrup of sugar and milk solids that remains liquid even in the freezer and binds the rest. Its texture depends on the balance among these, and the same principles govern the frozen desserts that leave out the cream, the egg or the air: gelato, sorbet and granita.

## The structure of ice cream

When an ice-cream mix is frozen, only part of its water turns to ice. As ice crystals form, they draw pure water out of the mix, and the sugar and milk solids left behind become ever more concentrated, which lowers the freezing point of what remains. Even at the temperature of a domestic freezer, around −18 °C, a share of the water stays unfrozen as a thick syrup. This syrup makes ice cream scoopable and gives it its smooth, creamy feel on the tongue.

The sensation of smoothness depends above all on the size of the ice crystals. In a smooth ice cream the crystals are too small to be felt on the tongue; as they grow, in a slow freeze or in storage, the tongue perceives them as iciness or graininess. Everything in the making of ice cream, from the recipe to the churning and storage, aims to form crystals that are numerous and small, and to keep them small.

The air whipped in during churning lightens the ice cream and makes it seem less cold, and the fat globules, partly broken and clumped together by the churning, surround and stabilise the air cells and give richness. The increase in volume from the air is called *overrun*. A dense, premium ice cream has comparatively little; cheaper commercial ice creams have much more, up to half their volume in air, which is an overrun of 100 per cent, double the volume of the mix, and are correspondingly lighter and less rich.

## Sugar, fat and solids

Sugar sweetens, but its more important role is to lower the freezing point and so set the proportion of water that stays liquid. A mix with too little sugar freezes hard and icy; one with too much stays soft and may never set firmly. Most ice-cream mixes contain roughly 12 to 16 per cent sweetener by weight. Because the effect depends on the number of dissolved molecules rather than their weight, sugars with smaller molecules, such as dextrose and the invert sugar in honey, soften an ice cream more than the same weight of sucrose, while glucose syrup softens it less and adds body. Alcohol lowers the freezing point strongly, and more than a few tablespoons of spirits per litre of mix will stop it setting.

Fat gives richness, smoothness and body, and it interferes physically with the growth of ice crystals. Under the Food Standards Code, a product sold in Australia as *ice cream* must contain at least 100 grams of milk fat per kilogram and 168 grams of food solids per litre. A home custard base of equal weights of cream and milk comes to about 15 per cent fat. The non-fat milk solids, the proteins and lactose of milk, contribute body and help stabilise the air and fat, and some cooks add a little skim milk powder to increase them. Too much lactose, however, can crystallise in storage and give a sandy texture.

## Custard and Philadelphia bases

The two classic bases differ in whether they contain eggs.

A *custard* base, sometimes called French ice cream, is a crème anglaise made with milk, cream, sugar and egg yolks, cooked gently to about 80 to 85 °C, the point at which it coats the back of a spoon, and then chilled. The yolks add richness and a distinctive custard flavour, and their lecithin and proteins act as emulsifiers and stabilisers, giving a dense, smooth, slow-melting ice cream that resists iciness in storage. A mix with five or six yolks to a litre is rich; one with a dozen is very rich. Cooked to this temperature, the custard carries none of the risk of raw egg.

A *Philadelphia* or American base contains no egg. Cream, milk and sugar are combined, warmed only enough to dissolve the sugar or not heated at all, and churned. It tastes more directly of cream and of its flavouring, which suits fresh fruit, and is lighter, but it is more prone to iciness, especially after some days in the freezer. Many cooks add a small amount of starch or gelatine as a stabiliser.

## Gelato

The Italian *gelato* is made from a mix with more milk and less cream than most ice creams, typically 4 to 9 per cent fat, and often with no egg at all, though custard-based gelati exist. It is churned more slowly, so that it incorporates less air, typically 20 to 35 per cent of its volume, and is served at a warmer temperature than ice cream, at about −14 to −11 °C. The lower fat lets the flavouring come through more intensely, the low overrun gives density, and the warmer serving temperature makes it softer and silkier. Gelaterie keep it in shallow pans at serving temperature and make it fresh daily, which is difficult to match at home, where gelato hardens in the freezer.

## Sorbet and granita

A *sorbet* contains no dairy. It is a syrup of sugar and water combined with fruit juice or purée, or with wine, coffee or tea, and churned like an ice cream. With no fat to soften it, a sorbet depends entirely on its sugar for texture, and the proportion is higher than in ice cream, commonly about 20 to 30 per cent of the mix by weight; fruits vary greatly in their own sugar and acid, and the syrup is adjusted to each. A traditional test floats a clean, raw egg in its shell in the mix: if it shows a patch about the size of a coin above the surface, the sugar is about right. A little egg white or glucose syrup is sometimes added for body. What North Americans call *sherbet* is a sorbet with a small amount of dairy; in Australia the word usually means the fizzy powdered confection.

A *granita*, from Sicily, is the same kind of sweetened liquid frozen without churning, its ice crystals deliberately left large. The mix is placed in a shallow tray in the freezer and scraped with a fork every 30 minutes or so as it freezes, which breaks the ice into coarse, separate flakes. A granita is crunchy and refreshing rather than smooth, and it usually contains less sugar than a sorbet. In Sicily, in summer, it is eaten for breakfast with a brioche.

## Churning

An ice-cream machine freezes the mix while stirring it. The mix freezes first against the cold wall of the bowl, and the turning paddle, the *dasher*, scrapes the new crystals away into the body of the mix, where they serve as seeds for more and smaller crystals, while it beats in air. The faster the mix is frozen, the smaller the crystals. Domestic machines are of two kinds: those with a bowl containing a coolant, which is frozen for at least a day beforehand, and those with their own compressor, which can make batch after batch. In either, the mix should be chilled thoroughly, ideally overnight, before churning, both to shorten the freezing time and to allow the fat to crystallise and the proteins to hydrate, which improves texture.

Churning stops when the ice cream has the consistency of soft-serve, usually after 20 to 30 minutes. It is then packed into a chilled container and *hardened* in the coldest part of the freezer for several hours, during which the remainder of the freezable water freezes without agitation. If the mix is churned too long, the fat can clump into butter.

## No-churn methods

Ice cream can be made without a machine by building the air and the smoothness into the mix before it freezes. The commonest Australian method folds whipped cream into sweetened condensed milk, often with a flavouring, and freezes it. The whipped cream supplies the air, and the condensed milk, with its high proportion of sugar and milk solids and little water, keeps the ice crystals small and the result soft and scoopable. *Semifreddo*, the Italian still-frozen dessert, works the same way with a whipped base of egg yolks and sugar, or an Italian meringue, folded through whipped cream. The Indian *kulfi* is made from milk slowly reduced to concentrate its solids, sweetened, and frozen in moulds without churning; it is dense and slow to melt.

A churnable mix can also be frozen in a shallow container and beaten vigorously by hand or in a food processor every half hour or so as it sets. The result is coarser than churned ice cream but much smoother than an unstirred block.

## Storage and serving

Ice cream deteriorates in the freezer by *recrystallisation*. Every time its temperature rises and falls, the smallest crystals melt and their water refreezes onto the larger ones, so that over weeks a smooth ice cream becomes coarse. The process is worst in a freezer that is opened often or that cycles through defrosting. Ice cream keeps best at a steady −18 °C or below, in a container just large enough, with plastic film or baking paper pressed onto its surface to prevent ice forming there. Homemade ice cream is at its best within a week or two.

Most ice cream is too hard to scoop and too cold to taste fully straight from the freezer. Moving it to the refrigerator for 10 to 20 minutes before serving softens it evenly and brings out its flavour, since cold dulls the perception of sweetness and aroma.

## A short history

Snow and ice cooled drinks and sweetened fruit in China, Persia and the Arab world long before ice cream. The essential discovery, that ice mixed with salt becomes cold enough to freeze a sweetened liquid stirred in a vessel set into it, reached Europe through Arab sources and was in use in Italy by the sixteenth and seventeenth centuries. Water ices and then frozen creams were served at the courts and in the cafés of Italy and France in the seventeenth century, and Neapolitan and Parisian confectioners published recipes for them in the decades around 1700.

Ice cream remained a luxury, made laboriously in a pot turned by hand in salt and ice, until the hand-cranked freezer, with an inner can and a dasher turned from outside, was patented in the United States by Nancy Johnson in 1843. Commercial manufacture followed, and mechanical refrigeration made ice cream an everyday food in the twentieth century. In Australia, Fred Peters began making ice cream in Sydney in the early 1900s, and the company that bore his name became one of the country's largest makers. The Italian gelaterie of Melbourne, Sydney and Adelaide, opened by postwar migrants, brought gelato to Australia.

## The gear

A machine with its own compressor is the more convenient, since it can make one batch after another and needs no planning, but it is heavy, costly and does only one job; a machine with a bowl frozen beforehand makes equally good ice cream, a batch at a time, at a fraction of the price. For a custard base, a heavy saucepan, a probe thermometer and a fine sieve are needed, the sieve to catch any egg that has set. A shallow metal container chills the base quickly; a deeper, lidded container of plastic or metal stores the finished ice cream, sized so that it is nearly full.`,
    sources: [MCGEE_DAIRY, { work: "modernist" }, { work: "larousse" }, { work: "fsanz" }],
    related: ["custards", "milk-and-cream", "sugar", "freezing", "tempering", "raw-and-lightly-cooked-eggs", "thermometers"],
    practice: [
      {
        name: "Vanilla custard ice cream",
        serves: 8,
        shows:
          "A custard base. Yolks cooked to about 82 °C thicken the mix and emulsify its fat, the base is chilled overnight before churning, and the result is dense, smooth and slow to grow icy in the freezer.",
        ingredients: ["500 ml thickened cream", "250 ml milk", "1 vanilla bean, split lengthways", "6 egg yolks", "150 g caster sugar", "1 pinch salt"],
        steps: [
          "Put the cream and milk in a heavy saucepan. Scrape the seeds from the vanilla bean into it and add the pod. Heat until steaming and small bubbles form at the edge, then take it off the heat, cover and leave to infuse for 20 minutes.",
          "Whisk the yolks, sugar and salt together in a bowl until pale. Reheat the cream until steaming, then pour about a third of it onto the yolks, whisking all the time, and pour the yolk mixture back into the pan.",
          "Cook over a low heat, stirring constantly with a spatula and scraping the base, until the custard thickens enough to coat the spatula and reads 80 to 82 °C, about 6 to 8 minutes. Do not let it boil.",
          "Strain it at once through a fine sieve into a bowl set in iced water, return the vanilla pod to it, and stir until cool. Cover and refrigerate for at least 6 hours, or overnight.",
          "Remove the vanilla pod and churn the custard in an ice-cream machine according to its instructions, usually 20 to 30 minutes, until it has the consistency of soft-serve.",
          "Pack it into a chilled container, press baking paper onto the surface, cover and freeze for at least 4 hours, until firm enough to scoop.",
        ],
      },
      {
        name: "Lemon sorbet",
        serves: 6,
        shows:
          "A frozen dessert with no fat, in which sugar alone sets the texture. The syrup is strong enough to keep the sorbet scoopable at freezer temperature, and a little glucose syrup adds body and slows the growth of ice crystals.",
        ingredients: ["250 g caster sugar", "500 ml water", "50 g glucose syrup", "3 lemons, zest finely grated", "250 ml lemon juice, strained"],
        steps: [
          "Put the sugar, water, glucose syrup and lemon zest in a saucepan and stir over a medium heat until the sugar has dissolved. Bring it to the boil, take it off the heat and leave it to infuse for 15 minutes.",
          "Strain the syrup, stir in the lemon juice and refrigerate it for at least 4 hours, until very cold.",
          "Churn in an ice-cream machine until it holds its shape, about 20 to 25 minutes, then pack it into a chilled container and freeze for at least 3 hours.",
          "Take the sorbet out of the freezer 5 to 10 minutes before serving. It keeps its texture best for about a week.",
        ],
      },
    ],
  },
];
