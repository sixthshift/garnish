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

A common test is to drop a spoonful of starter into water. If it floats it holds enough gas to leaven a dough. The test is a reasonable guide for a starter of ordinary hydration, but it misleads with a very liquid starter, which may not trap gas well enough to float even when vigorous, and with a stiff one. The rise in the jar, the structure of the bubbles and the smell are more reliable guides, read against the timetable the starter has kept over previous feedings.`,
    sources: [{ work: "hamelman" }, { work: "katz" }, MCGEE_DOUGHS],
    suits: ["making-bread", "rye-flour", "wholemeal-flour", "bread-flour"],
    related: ["yeast-and-fermentation", "making-bread", "lacto-fermentation", "pizza-dough", "scales-and-measuring"],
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

The Roman *pizza al taglio* is made with a very wet dough, often 75 per cent hydration or more, baked in rectangular trays and sold by the slice. *Pizza in teglia* and the Sicilian *sfincione* are thick pan pizzas, and the American pan pizza is baked in an oiled pan so that the base shallow-fries. The thin Roman *pizza tonda* is rolled with a pin and baked crisp. These have little in common with Naples beyond the tomato and cheese, and each is properly judged by its own standards.`,
    sources: [{ work: "larousse" }, MCGEE_DOUGHS, { work: "hamelman" }],
    suits: ["00-flour", "bread-flour", "fresh-mozzarella"],
    related: ["making-bread", "yeast-and-fermentation", "00-flour", "ovens", "tomato-sauce", "sourdough-starter"],
  },
  {
    slug: "batters",
    kind: "technique",
    name: "Batters: pancakes, crêpes and Yorkshire puddings",
    summary:
      "Pourable mixtures of flour, egg and milk, cooked thin in a pan as crêpes, thicker with a leavener as pancakes, or in hot fat in the oven as Yorkshire puddings.",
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
    related: ["ratios", "leaveners", "the-egg", "deep-frying", "roasting", "gluten"],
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

*Pumpkin scones*, made with cold mashed pumpkin and a little sugar, are associated above all with Queensland, where Florence Bjelke-Petersen, wife of the long-serving premier, made them her trademark and published her recipe. Date, sultana and cheese scones add their flavouring after the butter is rubbed in. *Buttermilk scones* use buttermilk in place of milk, often with bicarbonate of soda, and are especially tender. *Drop scones*, in Scotland and England, are not scones in this sense but small thick pancakes close to the Australian pikelet.`,
    sources: [{ work: "alexander" }, { work: "bakewise" }, MCGEE_DOUGHS, { work: "ratio" }],
    suits: ["self-raising-flour", "plain-flour", "butter", "milk-and-cream"],
    related: ["leaveners", "cake-methods", "self-raising-flour", "biscuits", "pastry", "ratios"],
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

Crisp biscuits are cooled completely before they are stored, in an airtight tin, since they absorb moisture from the air and soften. Soft biscuits keep their texture better stored with a slice of bread or apple. Most biscuits keep a week or more; most doughs freeze well, as balls or logs, and can be baked from frozen with a minute or two added.`,
    sources: [{ work: "bakewise" }, { work: "alexander" }, { work: "ratio" }, MCGEE_DOUGHS],
    suits: ["plain-flour", "butter", "golden-syrup", "oats", "brown-sugar", "white-sugar"],
    related: ["cake-methods", "leaveners", "sugar", "scones", "ratios", "golden-syrup"],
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

Most ice cream is too hard to scoop and too cold to taste fully straight from the freezer. Moving it to the refrigerator for 10 to 20 minutes before serving softens it evenly and brings out its flavour, since cold dulls the perception of sweetness and aroma.`,
    sources: [MCGEE_DAIRY, { work: "modernist" }, { work: "larousse" }, { work: "fsanz" }],
    related: ["custards", "milk-and-cream", "sugar", "freezing", "tempering", "raw-and-lightly-cooked-eggs"],
  },
];
