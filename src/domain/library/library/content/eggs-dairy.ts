import type { Entry } from "../entry";

const EGGS = { work: "mcgee", where: "Chapter 2, Eggs" } as const;
const DAIRY = { work: "mcgee", where: "Chapter 1, Milk and Dairy Products" } as const;

export const eggsDairy: readonly Entry[] = [
  {
    slug: "the-egg",
    kind: "essay",
    name: "The egg",
    summary:
      "How a hen's egg is built, what happens to its white and yolk as they heat, how it ages, and how eggs are sized, stored and handled safely in Australia.",
    body: `A hen's egg is a single cell, enlarged and provisioned to feed an embryo, wrapped in a white that protects it and a shell that holds the whole together. For the cook it is two quite different ingredients in one package. The white is almost pure protein in water, and sets into a tender gel or whips into a foam. The yolk is rich in fat, protein and emulsifiers, and thickens sauces and custards, binds doughs and holds oil in suspension. Most egg cookery turns on how far, and how quickly, each of the two is heated.

## Structure

By weight a whole egg is roughly a tenth shell, three-fifths white and a little under a third yolk. The shell is mostly calcium carbonate, and it is porous, crossed by several thousand minute pores through which the developing chick would breathe. Beneath it lie two membranes, which separate at the blunt end of the egg to form the *air cell*. The colour of the shell depends on the breed of the hen and says nothing about the egg's flavour, quality or nutritional value.

The white, or *albumen*, is close to 90 per cent water, and the remainder is almost entirely protein. In a fresh egg it is in two parts: a *thick white* that stands up around the yolk and a *thin white* that runs out to the edges when the egg is broken. The yolk is held in place at the centre by two twisted cords of dense white, the *chalazae*, anchored at each end of the shell. They are perfectly edible, and are strained out of a custard only for the sake of smoothness.

The yolk is enclosed in a thin membrane, the *vitelline membrane*, which gives it its shape and which weakens as the egg ages. It is about half water, a third fat and a sixth protein, and it contains the lecithins and lipoproteins that make it such an effective emulsifier. Its colour comes from yellow and orange pigments, chiefly xanthophylls, in the hen's feed; a deep orange yolk shows what the hen ate, not that the egg is fresher or more nutritious.

## How eggs set

The proteins of both white and yolk *denature* as they are heated: their tightly folded molecules unfold and then bond to their neighbours, forming a mesh that traps water, so that the liquid becomes a gel. Because each part of the egg contains several proteins, each of which sets at its own temperature, the egg sets progressively rather than all at once.

In the white, ovotransferrin is the most sensitive of the main proteins and begins to set at about 62 °C, when the white turns milky and starts to thicken. By about 65 °C the white holds together as a soft, delicate gel. Ovalbumin, which makes up more than half the protein of the white, does not set until about 80 °C, and only then does the white become firm. The yolk begins to thicken at about 65 °C and sets firm at about 70 °C. These figures explain why a soft-boiled egg can have a set white and a runny yolk, since the white is heated first and the yolk remains cooler, and why an egg held for a long time at 63 to 64 °C, as in the Japanese *onsen tamago*, has a white that is barely set and a yolk that is thick and creamy.

Heated further, the protein mesh continues to tighten and squeezes out the water it holds. A hard-boiled white becomes rubbery, scrambled eggs weep, and a custard separates into curds and whey. When the proteins are diluted, by milk, cream or sugar, they are farther apart and must be heated further before they bond, so a custard sets at around 75 to 80 °C rather than in the low 60s. Sugar raises the setting temperature further still, and acid and salt lower it slightly and make the set more tender.

## The green ring

A yolk that is cooked for too long, or cooled slowly after boiling, develops a grey-green layer on its surface. As the white is heated, some of its sulfur-containing proteins release hydrogen sulfide, which migrates inwards towards the cooler yolk and combines with iron there to form ferrous sulfide. The compound is harmless, but it looks unappealing and is accompanied by a stronger, sulfurous flavour. It is prevented by not overcooking and by cooling eggs in cold water as soon as they are done. Older eggs, whose whites are more alkaline, form it more readily.

## How eggs age

An egg begins to change as soon as it is laid. Carbon dioxide escapes through the pores of the shell, and as it does the white becomes more alkaline: McGee describes its pH rising from just under 8 in a newly laid egg to above 9 after a few weeks in storage. Water evaporates through the shell, so the air cell enlarges. The thick white loses its structure and becomes runny, and water moves from the white into the yolk, which swells, stretches its membrane and flattens.

A fresh egg holds its shape when poached or fried, with a compact white and a domed yolk, and is the better choice for both. An older egg spreads, and its yolk breaks more easily when it is separated. On the other hand an older egg peels more easily when hard-boiled, because the more alkaline white adheres less firmly to the inner membrane. For baking, scrambling and custards the age of an egg within its best-before date makes little difference.

## Judging freshness

The age of an egg can be judged roughly by placing it in a bowl of water. Because the air cell grows with age, a very fresh egg sinks and lies flat on the bottom; an egg a few weeks old sinks but stands up on its pointed end, with the blunt end lifted by the air cell; an egg that floats has lost a great deal of moisture and is old. The test measures age, not safety, and an egg that sinks may still be contaminated. A floating egg is nonetheless best discarded. Broken onto a plate, a fresh egg has a high yolk and a thick white that stands up around it; an old egg spreads thinly.

## Sizes in Australia

Australian eggs are graded by the minimum weight of a carton of twelve rather than by the weight of each egg, so the eggs within one carton may vary a little. The common grades are 600 g, 700 g and 800 g cartons, with lighter and heavier ones also found, and the names printed beside the weight (large, extra large, jumbo) are the producer's own and are not used consistently. A 700 g carton, usually labelled extra large, holds eggs averaging a little over 58 g. Australian recipes generally assume an egg of 59 to 60 g, which is the egg of a 700 g carton; a recipe from Britain or the United States assumes a somewhat smaller one. Where precision matters, as in baking and custards, eggs can be weighed out of the shell. An egg of 60 g gives roughly 35 g of white and 18 g of yolk.

## Free range, barn and cage

Australian eggs are labelled by how the hens are kept. Under the national information standard enforced by the ACCC, eggs labelled free range must come from hens that had meaningful and regular access to an outdoor range during the daytime, and the carton must show the outdoor stocking density, which may be no more than 10,000 hens per hectare. Barn-laid and cage eggs come from hens housed indoors. The production systems and what the labels promise are set out in the entry on free range, barn and caged eggs.

## Storage

Eggs are best kept in the refrigerator in their carton, at 5 °C or below. The carton protects them from absorbing the smells of other foods through the porous shell and from losing moisture, and it carries the best-before date. In the cold an egg keeps its quality for several weeks; at room temperature it ages several times faster. Eggs should not be washed at home, since water can carry bacteria on the shell through its pores. Eggs for baking and for whipping are usually taken out of the refrigerator half an hour before use, since whites at room temperature foam more readily and cold eggs can stiffen a creamed batter.

Separated whites keep in a covered container in the refrigerator for several days and freeze well; frozen whites whip almost as well as fresh. Yolks dry out and form a skin, and are best covered closely and used within a day or two. Yolks frozen alone become thick and gummy, a change that a pinch of salt or sugar stirred in before freezing largely prevents.

## Safety

The principal hazard in eggs is *Salmonella*, which may be present on the shell and, less often, inside the egg. The Food Standards Code prohibits the sale of cracked or dirty eggs, and FSANZ advises buying eggs that are clean and uncracked, keeping them refrigerated, and discarding any that are cracked or dirty. Dishes made with raw or lightly cooked eggs, such as mayonnaise, aïoli, mousse and tiramisu, carry more risk than those in which the egg is fully cooked, and are best avoided by pregnant women, young children, older people and anyone whose immunity is reduced, for whom eggs should be cooked until both white and yolk are firm. The subject is treated fully in the entry on raw and lightly cooked eggs.`,
    sources: [EGGS, { work: "food-lab" }, { work: "fsanz" }, { work: "accc" }, { work: "alexander" }],
    related: ["boiled-eggs", "proteins-and-heat", "raw-and-lightly-cooked-eggs", "free-range-barn-and-caged-in-australia", "custards", "meringue"],
  },
  {
    slug: "boiled-eggs",
    kind: "table",
    name: "Boiled eggs",
    summary: "How long to boil an egg for each degree of set in the white and yolk, from a barely set white to a firm, dry yolk.",
    body: `A boiled egg is cooked in its shell in hot water, and the time it spends there decides how far heat has travelled towards the yolk. The white, at the outside, sets first; the yolk, at the centre, sets last. Each additional minute moves the boundary between set and unset a little further in, so that the times in the table describe a steady progression from a soft, runny egg to a firm one.

## How the table is used

The times are for an egg of about 60 g, the size sold in a 700 g carton, taken straight from the refrigerator and lowered into water already at a full boil, with the heat then reduced so that the water simmers briskly. They run from the moment the egg goes into the water. A larger egg needs a little longer, about half a minute more for an egg of 70 g, and a smaller one a little less. An egg at room temperature cooks about a minute faster than one from the refrigerator. Too many eggs added to too little water drop its temperature and slow the cooking, so the pan should hold enough water to cover them by a couple of centimetres and return quickly to the simmer.

## Starting in boiling water

Many older recipes start eggs in cold water and bring it to the boil. The method is gentle, but the time the egg spends heating depends on the size of the pan, the volume of water and the strength of the burner, so the result varies from kitchen to kitchen. Starting in boiling water gives consistent timings. López-Alt found as well that eggs started in boiling water peel much more cleanly than those started cold, because the outer layer of white sets quickly before it can bond to the shell membrane. The eggs are lowered in gently on a spoon or in a basket so that they do not crack against the base of the pan. Steaming the eggs over boiling water, in a covered pan, gives similar results with less water.

## Cooling

As soon as the time is up the eggs are lifted into a bowl of iced water, or under cold running water. Cooling stops the cooking, so that the yolk does not continue to set from the heat held in the white, and it prevents the grey-green ring that forms around a yolk kept hot for too long. It also contracts the egg slightly from its shell, which makes peeling easier. Eggs to be eaten warm, such as soft-boiled eggs served in a cup, need only a few seconds under cold water to stop the cooking at the surface. Hard-boiled eggs should cool completely, which takes about ten minutes in iced water.

## Peeling

Eggs peel most easily when cold, starting at the blunt end where the air cell lies. Cracking the shell all over and peeling under a trickle of water, or in a bowl of water, helps to lift the membrane away from the white. Eggs a week or two old peel more easily than very fresh ones. Peeled hard-boiled eggs keep for two or three days in a covered container in the refrigerator, and unpeeled eggs for up to a week.`,
    columns: ["Time", "White", "Yolk", "Suits"],
    rows: [
      ["4 min", "Set at the edges, soft and partly translucent near the yolk", "Liquid and warm", "Eating from the shell, for those who like a soft white"],
      ["5 min", "Just set throughout, tender", "Runny", "Eating from the shell with toast"],
      ["6 min", "Set", "Runny at the centre, thickening at the edges", "Salads, ramen, eating from the shell"],
      ["7 min", "Set", "Thick and jammy, the centre still glossy", "Ramen, salads, on toast"],
      ["8 min", "Set and firm", "Mostly set, soft and fudgy at the centre", "Salads, Scotch eggs"],
      ["10 min", "Firm", "Set, still moist and deep yellow", "Halving and slicing, devilled eggs"],
      ["12 min", "Firm", "Fully set, pale and crumbly", "Egg salad, sandwiches, grating"],
    ],
    notes: `The times assume a 60 g egg from the refrigerator, lowered into boiling water and simmered briskly, then cooled at once in iced water. Eggs of other sizes, eggs at room temperature and a crowded pan all change the time, as described above. With an unfamiliar stove, pan or carton, one egg cooked first as a test settles the time.

Eggs boiled for much longer than twelve minutes become rubbery, and their yolks develop a grey-green surface and a sulfurous smell. Eggs for anyone who is pregnant, very young, elderly or immune-compromised should be cooked until both white and yolk are firm, from about ten minutes in the table.`,
    sources: [{ work: "food-lab" }, EGGS, { work: "fsanz" }],
    related: ["the-egg", "boiling-and-simmering", "poached-eggs", "raw-and-lightly-cooked-eggs"],
  },
  {
    slug: "poached-eggs",
    kind: "technique",
    name: "Poached eggs",
    summary: "Eggs broken out of the shell and cooked in water held below the simmer, until the white is set around a liquid yolk.",
    body: `A poached egg is cooked out of its shell in hot water, so that the white sets in a soft, rounded mass around a warm and liquid yolk. It is the most exacting of the simple ways of cooking an egg, since the white has no shell or pan to hold it and spreads in the water unless the egg is fresh and the water handled correctly. Poached eggs are served on toast, in eggs Benedict and Florentine, on salads and on braised greens.

## What makes an egg hold together

The shape of a poached egg depends almost entirely on the thick white. In a fresh egg the thick white stands up around the yolk and sets into a compact, smooth envelope; the thin white runs off into the water and sets as ragged, wispy threads. As an egg ages its thick white becomes thinner, and an old egg poached in the same way spreads into a flat, untidy shape however carefully it is handled.

López-Alt's method deals with the thin white directly. The egg is broken into a fine sieve and allowed to drain for a few seconds, so that the thin white runs through and only the yolk and thick white go into the water. The result is a neat egg with no trailing threads, even with eggs that are less than perfectly fresh.

## The water

The water should be hot but not boiling, at about 80 to 90 °C, with small bubbles forming on the base of the pan and only an occasional one rising. Bubbling water tears the white apart before it sets. It should be at least 8 cm deep, so that the egg sets as it sinks and does not flatten against the base of the pan.

Many cooks add vinegar, about a tablespoon to a litre of water, because acid makes the white set faster and more compactly. It also gives the egg a faint taste of vinegar, and in its surface a slightly puckered texture. McGee notes that acid and salt both speed setting, but that the gain is modest; many professional kitchens use neither, relying on fresh eggs and the correct temperature. Swirling the water into a whirlpool before adding the egg wraps the white around the yolk, and it works for one or two eggs at a time but not for a batch.

## Method

1. Bring a deep saucepan of water to the boil, add a little vinegar if using, and reduce the heat until the water barely trembles.
2. Break each egg into a small cup, or into a fine sieve set over a bowl to drain off the thin white, then tip it into the cup.
3. Lower the cup to the surface of the water and slide the egg in gently. Add further eggs in the same way, leaving room between them.
4. Cook for three to four minutes, without letting the water return to the boil, until the white is opaque and set and the yolk yields when pressed gently with a spoon.
5. Lift each egg out with a slotted spoon, rest the spoon briefly on a folded tea towel to drain, and trim any ragged edges with the side of the spoon or with scissors.

## Judging doneness

A properly poached egg has a white that is entirely opaque, with no clear, jelly-like patches near the yolk, and a yolk that is warm through but still liquid. Lifted on a spoon, it should feel soft and wobble slightly at the centre; pressed gently, the yolk should give. Three minutes in water at 85 °C is typical for a 60 g egg from the refrigerator, and four minutes gives a firmer white and a yolk beginning to thicken at its edges.

## Faults and their causes

An egg that spreads into a flat sheet with long threads is usually too old, or has been dropped into water that is too cool or not deep enough. An egg with a torn or ragged white has been cooked in water that is boiling. A white that is set but rubbery has been cooked in water too hot or for too long. An egg that sticks to the base of the pan was added to water too shallow or too cool; a gentle nudge with a spoon during the first minute frees it.

## Poaching in advance

For a number of people eggs can be poached in advance. They are cooked for slightly less than the full time, lifted straight into iced water to stop the cooking, and kept in the water in the refrigerator for up to a day. To serve, they are returned to hot, but not simmering, water for about a minute until warmed through. Restaurant kitchens serving eggs Benedict in quantity commonly work this way.

## Variations

Eggs may be poached in liquids other than water, in red wine for the Burgundian *oeufs en meurette*, or in a spiced tomato sauce, as in shakshuka, where they are cooked covered in the sauce itself. A *coddled* egg is cooked in a small covered dish set in simmering water. Eggs cooked in the shell at a constant 63 to 64 °C in a water bath, the Japanese *onsen tamago*, give a similar result by a different route.`,
    sources: [{ work: "pepin" }, { work: "food-lab" }, EGGS],
    related: ["the-egg", "fried-eggs", "hollandaise-and-bearnaise", "poaching"],
  },
  {
    slug: "scrambled-eggs",
    kind: "technique",
    name: "Scrambled eggs",
    summary:
      "Beaten eggs stirred over heat until they thicken into curds, which may be small and creamy or large and fluffy depending on the heat and the stirring.",
    body: `Scrambled eggs are beaten eggs cooked in a pan and stirred as they set, so that they form curds rather than a single sheet. They can be cooked in two quite different styles. Over low heat with constant stirring they form very small curds held in a thick, creamy mass, the French style that Pépin and Escoffier describe. Over moderate heat with occasional stirring they form large, soft folds, the style usual in Australian cafés and in the United States.

## How the curds form

As the beaten egg heats against the pan, its proteins set into a fine mesh that traps the egg's water. Stirring breaks this mesh into pieces before it can become a continuous layer, and the speed and frequency of stirring decide their size. Constant stirring over low heat keeps the pieces tiny and suspends them in egg that is not yet set, which gives a smooth, almost sauce-like texture. Infrequent stirring over higher heat lets larger sheets set before they are pushed aside, giving large curds.

The eggs are done well before they look dry. The proteins continue to tighten for as long as they are heated, squeezing out water, and eggs cooked past the point of creamy softness become firm and rubbery and leave a pool of liquid on the plate. Since the eggs go on cooking in their own heat after they leave the pan, they are taken off while they still look a little underdone.

## Salt, milk and cream

There is a long-standing belief that salt added to eggs before cooking makes them watery. López-Alt's tests found the opposite. Salt beaten into the eggs about fifteen minutes before cooking dissolves some of the yolk and white proteins and keeps them from bonding so tightly, so the eggs are more tender and hold their moisture better. Salt added just before cooking has a smaller effect, and either is better than salting at the table.

A little milk or cream dilutes the proteins and raises their setting temperature, which gives softer curds and a wider margin before they toughen; too much makes the eggs loose and watery. French cooks often stir in cold butter or a spoonful of cream when the eggs are nearly done, which enriches them and also cools them enough to stop the cooking.

## Method

The French method, for two or three people, uses four to six eggs.

1. Beat the eggs with a pinch of salt until the yolks and whites are thoroughly combined and no streaks of white remain. Leave to stand for fifteen minutes if time allows.
2. Melt a knob of butter in a heavy saucepan or non-stick pan over low heat. Add the eggs before the butter foams.
3. Stir constantly with a spatula or wooden spoon, scraping the base and the corners of the pan, until the eggs begin to thicken, which takes several minutes. If they begin to set quickly or catch on the base, lift the pan off the heat for a few seconds while stirring.
4. When the eggs form a soft, creamy mass of small curds that holds loosely together but still looks moist, take the pan off the heat and stir in a little cold butter or cream.
5. Season with pepper and serve at once on warm plates.

For large-curd eggs, the pan is heated to medium, the eggs added to foaming butter, left until they begin to set at the edges, and then pushed slowly from the edge to the centre with a spatula so that large folds form, until they are set but still glossy. This takes one to two minutes.

## Faults and their causes

Eggs that are dry, firm and grainy have been overcooked, usually over heat that was too high. Eggs that leave liquid on the plate have also been overcooked, so that the tightened protein has squeezed out its water; they may also have contained too much milk, or watery additions such as raw tomato or mushrooms. A grey or greenish tinge appears in eggs kept hot for some time, as in a bain-marie on a buffet, and is the same reaction that discolours an overboiled yolk. Eggs that brown on the base have been cooked over too high a heat or left unstirred.

## Variations

Fines herbes, chives or grated cheese are added towards the end, when the eggs are almost set. Smoked salmon, crab and truffle are folded in off the heat. A double boiler or a bowl over simmering water gives the slowest and most forgiving heat, and is the classical way to cook *oeufs brouillés* for a large number. In Indian cooking, *anda bhurji* scrambles eggs with onion, tomato, chilli and spices.`,
    sources: [{ work: "pepin" }, { work: "food-lab" }, EGGS, { work: "escoffier" }],
    related: ["the-egg", "the-french-omelette", "curdle", "non-stick-pan"],
  },
  {
    slug: "fried-eggs",
    kind: "technique",
    name: "Fried eggs",
    summary: "Eggs broken into a pan of hot fat and cooked until the white sets, from a soft, pale egg in butter to one with crisp, lacy edges in hot oil.",
    body: `A fried egg is cooked whole in a shallow layer of fat, with the yolk left intact. Its character depends on the temperature of the fat. In butter over moderate heat the white sets smoothly and tenderly with no colour; in oil heated until it shimmers the white puffs, blisters and develops crisp brown edges while the yolk stays liquid. The tender egg suits toast and a cooked breakfast; the crisp one sits well on rice, noodles and salads.

## The problem of the top surface

Heat reaches a fried egg from below, and the white sets first where it touches the pan. The thick white around the yolk is deeper than the thin white at the edges, and the top surface of the white beside the yolk is the last part to set. By the time it has, the base and edges may have overcooked or the yolk may have begun to thicken. There are three ways of setting it without overcooking the rest.

The egg can be *basted*, by tilting the pan and spooning hot fat over the top until the white sets. It can be covered with a lid, so that steam from the egg, or from a teaspoon of water added to the pan, sets the top; this also films the yolk with white, which turns it pale. It can be turned over briefly, which in American usage gives eggs *over easy* (the yolk still runny), *over medium* (partly set) and *over hard* (fully set). An egg cooked on one side only and not covered or basted is *sunny side up*.

## Fresh eggs and the pan

A fresh egg has a compact thick white that holds close to the yolk and sets evenly; an old egg spreads thinly across the pan and its yolk sits flat. A non-stick pan or a well-seasoned carbon steel or cast-iron pan releases the egg cleanly. In a stainless steel pan the egg will stick unless the pan and fat are properly hot before it goes in.

## Method

The method for a tender egg, cooked in butter, is as follows.

1. Break the egg into a small cup, so that a broken yolk or a piece of shell can be dealt with before it reaches the pan.
2. Melt a teaspoon or two of butter in a non-stick or well-seasoned pan over medium-low heat until it foams.
3. Slide the egg into the pan and cook gently, without moving it, until the white is set at the base and edges, about two minutes.
4. Spoon the butter over the top of the white, or cover the pan for thirty seconds to a minute, until the white around the yolk is opaque and set but the yolk is still liquid.
5. Slide the egg onto a warm plate and season with salt and pepper.

For a crisp egg, a few millimetres of olive oil or another oil are heated over medium-high heat until shimmering. The egg is slid in, and the oil spooned over the white as it bubbles and puffs, until the edges are brown and lacy and the white is set, which takes about a minute. The Spanish *huevo frito* is cooked in this way, in plenty of olive oil.

## Judging doneness

The white is done when it is opaque all the way to the yolk, with no clear or jelly-like patches. The yolk of a sunny-side-up egg should be warm, glossy and still liquid; pressing gently at its edge with a fingertip or spatula shows whether it has begun to set.

## Faults and their causes

A white that is set at the edges and still raw near the yolk has been cooked without basting or covering, or over heat too high for the time the top needs. A tough, rubbery white with a dry brown base has been cooked in fat too hot for a tender egg, or for too long. An egg that sticks has gone into a pan that was not hot enough, or one that is not non-stick or seasoned. A broken yolk is usually the result of cracking the egg directly over the pan or dropping it from a height.

## Variations

In Thai cooking, *khai dao* is fried in a wok in a generous quantity of very hot oil until the white is crisp and puffed, and served on rice. A Korean bibimbap is often topped with a sunny-side-up egg. The French *oeuf sur le plat*, or shirred egg, is cooked in butter in a shallow dish, on the stove and then in the oven. An egg fried in the hollow of a slice of bread is called, among other things, egg in a basket.`,
    sources: [{ work: "pepin" }, { work: "food-lab" }, EGGS],
    related: ["the-egg", "poached-eggs", "carbon-steel-pan", "non-stick-pan", "baste"],
  },
  {
    slug: "the-french-omelette",
    kind: "technique",
    name: "The French omelette",
    summary: "Eggs beaten, stirred quickly in a hot buttered pan until barely set, and rolled into a smooth, pale cylinder with a soft centre.",
    body: `The classic French omelette is beaten eggs cooked in butter in under a minute, stirred as they set so that they form fine curds, then rolled out of the pan into a smooth, oval cylinder. Its outside should be pale yellow with no brown at all, and its inside soft and slightly underset, what the French call *baveuse*. It is the omelette that Escoffier describes and that Pépin made famous in demonstration, and it has long been treated as a test of a cook's command of heat and of the pan.

## The rolled and the folded omelette

There are two broad styles. The rolled French omelette is described in the method below. The folded omelette, the style of American diners and of most Australian cafés, is cooked a little more slowly with less stirring, so that it sets as a single sheet with a lightly browned underside; a filling is laid across one half and the omelette folded over it into a half-moon. It is firmer and more robust, and easier to fill generously.

Pépin also demonstrates what he calls a country omelette, flat and browned, with its filling cooked into the egg, which is close to a Spanish *tortilla* or an Italian *frittata*. Those thicker, flat omelettes are cooked slowly, often finished in the oven or turned onto a plate and slid back into the pan, and are served in wedges, warm or at room temperature.

## The pan

A French omelette of two or three eggs is made in a pan with a base of about 20 cm and shallow, sloping sides, down which the omelette can roll. The pan must release the egg perfectly. A non-stick pan does this most easily; a carbon steel pan kept seasoned and used for nothing but eggs does it in the classical kitchen. In a larger pan the eggs spread too thinly and set too fast; in a smaller one they are too thick to roll.

## Method

1. Beat two or three eggs with a pinch of salt in a bowl with a fork, until white and yolk are completely combined but not frothy. A tablespoon of water or milk may be added.
2. Heat the pan over medium-high heat and add about 15 g of butter. When the butter has melted and its foam is beginning to subside, but before it browns, pour in the eggs.
3. At once, stir the eggs rapidly with the back of a fork or a heatproof spatula held flat, while shaking the pan back and forth with the other hand. Within twenty to thirty seconds the eggs will form small, soft curds in a wet base.
4. Stop stirring while the top is still moist and slightly runny. Spread the eggs evenly over the base and leave them for a few seconds to set a thin skin underneath. Add any filling now, across the centre.
5. Tilt the pan away from you and, with the fork, fold the near third of the omelette over towards the centre.
6. Holding the pan by the handle with the palm underneath, tip the omelette towards the far edge and roll it out onto a warm plate, seam side down, so that the far edge folds under.
7. Tidy the shape with a clean tea towel if needed, rub the top with a little butter to make it shine, and serve at once.

## Judging doneness

The eggs are ready to roll when the curds hold together as a single soft mass but the surface is still glistening and creamy. The omelette goes on cooking in its own heat on the plate, and its centre should be just set by the time it is eaten. The whole process, from adding the eggs to plating, takes under a minute.

## Faults and their causes

A browned omelette was cooked in a pan too hot, in butter that had begun to colour, or left unstirred. A dry, firm omelette was cooked for too long. Large, coarse curds come from too little stirring, and an omelette that tears when rolled has either stuck to the pan or set too firmly to bend. An omelette that will not roll at all is usually too thick, from too many eggs for the pan.

## Fillings

Classical fillings are few and light: fines herbes, a mixture of chopped chervil, parsley, chives and tarragon beaten into the eggs; grated gruyère; sautéed mushrooms; ham. Fillings should be cooked, seasoned and warm before they go into the omelette, which will not cook them, and used sparingly so that the omelette can still be rolled.`,
    sources: [{ work: "pepin" }, { work: "escoffier" }, { work: "food-lab" }, { work: "larousse" }],
    related: ["scrambled-eggs", "the-egg", "non-stick-pan", "carbon-steel-pan", "gruyere"],
  },
  {
    slug: "custards",
    kind: "essay",
    name: "Custards",
    summary: "Mixtures of milk or cream with eggs, thickened by gentle heat, whether stirred into a pouring sauce or baked into a set cream.",
    body: `A custard is milk or cream thickened by egg. Heated gently, the egg proteins dispersed through the liquid unfold and bond into a loose network that traps the liquid around it, and the mixture turns from a thin liquid to a sauce or a soft, trembling gel. The same principle underlies a pouring crème anglaise, the filling of a vanilla slice, a crème caramel turned out of its mould, a crème brûlée under its glass of sugar and the savoury filling of a quiche. What distinguishes them is the proportion of egg to liquid, whether yolks or whole eggs are used, whether there is starch, and whether the mixture is stirred over heat or left undisturbed in the oven.

## How eggs thicken a liquid

The egg proteins that set the white of a boiled egg at 62 to 80 °C behave differently when they are diluted. In a custard they are surrounded by water, fat and sugar, and they must be heated further before they meet and bond often enough to form a network. Most custards thicken between about 75 and 85 °C. Sugar raises the temperature further, since its molecules come between the proteins; a sweet custard sets at a higher temperature than an unsweetened one. More egg in proportion to the liquid lowers it, and makes a firmer set.

The margin between thickened and curdled is narrow. If the custard is heated past its setting point the network tightens, the proteins clump into small, firm curds, and the liquid they held is squeezed out; the custard becomes grainy and thin, with visible lumps. McGee puts the danger point for a stirred custard at around 85 °C. Because the edge of the pan is hotter than the centre, a stirred custard can begin to curdle at the base and sides while its average temperature is still safe, so it is stirred constantly, reaching into the corners of the pan, and cooked over moderate heat.

Yolks and whites contribute differently. Yolks give richness, a deeper colour and a soft, creamy set, and they thicken a liquid without making it firm enough to stand. Whites set more firmly and contribute structure but no richness. A custard made only with yolks, like crème anglaise or crème brûlée, is soft and rich; one that must hold its shape out of the mould, like crème caramel, includes whole eggs.

## Proportions

Ruhlman gives the standard proportion for a custard as two parts liquid to one part egg by weight. This ratio, made with whole eggs, gives a custard firm enough to bake and unmould; using yolks alone, or more liquid, gives a softer result. In practice the published recipes vary widely. A crème anglaise commonly uses about 6 yolks to 500 ml of milk, or milk and cream, with 100 to 125 g of sugar. A crème brûlée uses a similar number of yolks to cream rather than milk. A crème caramel uses whole eggs and yolks together, in about the ratio Ruhlman gives, with milk.

## Stirred custards

A stirred custard is cooked in a saucepan over direct heat, or over a pan of simmering water, and stirred throughout so that it thickens evenly into a sauce. The classic stirred custard is *crème anglaise*, a vanilla custard sauce that is poured over puddings and fruit, used as the base of ice cream, and set with gelatine for a bavarois. The custard that Australian households call simply custard, served hot with pudding, is the same sauce, though it is often made with custard powder, a flavoured cornflour.

The milk is first heated with the vanilla. The yolks and sugar are whisked together, the hot milk is whisked into them a little at a time, *tempering* the yolks by warming them gradually, and the mixture is returned to the pan. It is stirred over moderate heat, with a wooden spoon or spatula that reaches the corners of the pan, until it thickens enough to coat the back of the spoon in a smooth film, the stage cooks call *nappe*. A finger drawn across the coated spoon leaves a clean line that does not close. At this point the custard is at about 80 to 82 °C. It is strained into a cold bowl at once, since the heat held in the pan would carry it further.

A custard that has just begun to curdle, showing a slight graininess, can often be saved by pouring it immediately into a cold bowl and whisking hard, or by blending it briefly. One that has fully separated into curds and whey cannot be returned to smoothness.

## Starch-thickened custards

*Crème pâtissière*, pastry cream, is a stirred custard thickened with flour or cornflour as well as yolks. It is the filling of éclairs, fruit tarts, vanilla slices and profiteroles, and must be thick enough to hold its shape when cold. The starch behaves differently from egg. Its granules swell and thicken the liquid only at temperatures near the boil, and while doing so they also get between the egg proteins and protect them from clumping, so that a starch-thickened custard can be boiled without curdling.

Pastry cream must in fact be boiled, because egg yolk contains an enzyme, amylase, that breaks down starch. If the custard is not brought to the boil and held there for a minute or two, the enzyme survives and gradually digests the starch, so that a pastry cream that was thick when made turns thin and runny within hours. Corriher and McGee both explain the thinning of underboiled pastry cream in this way. Once cooked, the pastry cream is spread in a shallow dish and covered with plastic wrap pressed onto its surface, so that it cools quickly and does not form a skin.

## Baked custards

A baked custard is poured into a dish or moulds and set in the oven without stirring, so that it sets into a single smooth gel. *Crème caramel* is baked in a mould lined with caramel, which melts into a sauce during baking; when the custard is turned out the caramel runs over it. *Crème brûlée*, made with cream and yolks, is softer and richer and is served in its dish, under a layer of sugar caramelised with a blowtorch or under a very hot grill just before serving. A *pot de crème* is a small baked custard, often flavoured with chocolate or coffee. Bread and butter pudding is a baked custard poured over buttered bread.

A *quiche* is a savoury baked custard in a pastry case, set around cheese, bacon, vegetables or seafood. The custard is generally of milk or cream, or both, and whole eggs, in roughly Ruhlman's two to one proportion. The pastry case is blind-baked first, so that the custard does not soak its base before setting, and the quiche is baked at about 160 to 180 °C until just set.

## The water bath

Baked custards are usually set in a *bain-marie*, or water bath: a roasting tin of hot water into which the dishes are placed, the water coming about halfway up their sides. The water cannot rise above 100 °C, and it surrounds the custards with a gentler and more even heat than the dry air of the oven. The outside of each custard then sets at nearly the same time as the centre, and the custard is far less likely to overcook at its edges. A folded tea towel or sheet of paper under the dishes insulates them from the hot base of the tin. Sweet custards are usually baked at an oven temperature of about 150 to 160 °C.

## Judging when a baked custard is set

A baked custard is ready when its edges are set and its centre still wobbles like jelly when the dish is gently shaken, but no longer ripples like liquid. A knife inserted halfway between edge and centre should come out clean. The temperature at the centre is then about 75 to 80 °C. The custard firms further as it cools, and a custard that seems fully set in the oven will be firm and may weep by the time it is cold.

Overcooking a baked custard produces small holes and bubbles through it, a rough, spongy texture, and a pool of watery liquid that seeps out when it is cut or turned out. Too hot an oven, or a missing water bath, produces the same faults at the edges while the centre is still unset.

## Safety

Custards cooked to the temperatures above are cooked well beyond the point at which *Salmonella* is destroyed. Uncooked custard mixtures, and sauces such as zabaglione that are only warmed, are treated as lightly cooked egg dishes; their handling is set out in the entry on raw and lightly cooked eggs. Custards, especially pastry cream, are good media for bacteria and should be cooled quickly and kept refrigerated.`,
    sources: [{ work: "ratio" }, EGGS, { work: "cookwise" }, { work: "bakewise" }, { work: "larousse" }],
    related: ["tempering", "curdle", "nappe", "the-egg", "gels-and-thickening", "proteins-and-heat"],
  },
  {
    slug: "meringue",
    kind: "technique",
    name: "Meringue",
    summary: "Egg whites whipped into a foam and stabilised with sugar, made by the French, Swiss or Italian method and used raw, baked dry or baked soft.",
    body: `Meringue is egg white beaten into a foam and stiffened with sugar. Spread over a lemon tart and browned, it is soft; piped and dried in a low oven it is crisp throughout; baked as a pavlova it is crisp outside and soft and marshmallow-like within. It is folded into mousses and soufflés to lighten them, and beaten with butter into buttercream. All of these begin with the same process: whipping air into the white and making the protein film around each bubble strong enough to hold.

## How whites form a foam

The proteins in egg white are folded into compact shapes. Whisking stretches and unfolds them where they meet the air, and the unfolded proteins bond loosely to one another, forming a thin, elastic film around each bubble. As whisking continues, the bubbles become smaller and more numerous and the foam stiffens. If whisking goes too far, the proteins bond too tightly, the films lose their elasticity and begin to break, and the foam becomes dry, grainy and lumpy and starts to leak liquid.

Fat interferes with foaming, since it competes with the proteins at the surface of the bubbles. A trace of yolk, or a bowl or whisk with a film of grease on it, can prevent whites from whipping fully. Bowls of glass, ceramic or stainless steel are suitable; plastic bowls hold grease and are best avoided. A copper bowl, used in the French kitchen for centuries, stabilises the foam because copper ions bond with one of the white's proteins and prevent it from tightening too far. A pinch of cream of tartar, a mild acid, has a similar effect, and Corriher recommends about an eighth of a teaspoon for each white where a copper bowl is not used. Whites at room temperature foam more quickly than cold whites.

## The role of sugar

Sugar dissolves in the water of the white and makes it more viscous, so that the films drain more slowly and the foam is more stable. It also delays the formation of the foam, so it is added only once the whites have begun to thicken, and gradually, so that each addition dissolves. Sugar that has not dissolved remains as grains in the meringue and draws moisture from the air, forming beads of syrup on the surface after baking.

The proportion of sugar to white decides the character of the meringue. Soft meringues for pie toppings use about equal weights of sugar and white or a little more. Hard meringues, baked until dry and crisp, and pavlova use about twice the weight of sugar to white; with a 60 g egg giving roughly 35 g of white, that is about 60 to 70 g of sugar per white. Caster sugar is used because its fine crystals dissolve readily.

## The stages of whipped whites

Whites pass through recognisable stages as they are beaten. At first they turn foamy, with large, loose bubbles. At *soft peaks* the foam has turned white and holds a shape, but when the whisk is lifted the peaks curl over and droop. At *firm peaks* the peaks hold, with only their tips bending. At *stiff peaks* they stand upright, and the foam is glossy and can be held upside down in the bowl. Beyond this point the foam becomes dry and loses its gloss, then breaks into lumps and weeps. For folding into a soufflé or mousse, whites are usually taken only to soft or firm peaks, since they must expand further in the oven and blend smoothly into a heavier mixture. Meringues with sugar are beaten to stiff, glossy peaks; the sugar makes overbeating much less likely.

## The three methods

*French meringue*, also called simple or cold meringue, is made by whipping whites to soft peaks and then adding sugar gradually while whipping on to stiff peaks. It is the lightest and least stable, and is used for baked meringues, pavlova and folding into batters.

*Swiss meringue* is made by whisking the whites and sugar together over a pan of simmering water until the sugar has dissolved and the mixture is hot, usually somewhere between 60 and 75 °C according to the recipe, then whipping off the heat until stiff and cool. It is denser and more stable than French meringue, smooth and glossy, and is used for buttercream, for decorations and for toppings.

*Italian meringue* is made by pouring a sugar syrup boiled to about 118 to 121 °C in a thin stream into whites whipping at soft peaks, and continuing to whip until the meringue is cool. The hot syrup partly cooks the whites and gives the most stable and dense of the three, which holds for hours. It is the meringue of buttercreams, macarons, frozen desserts, and toppings browned with a blowtorch.

## Method for a French meringue

1. Separate the eggs carefully, letting no yolk into the whites, and bring the whites to room temperature.
2. In a clean bowl, whisk the whites with a pinch of cream of tartar until foamy, then continue until they form soft peaks.
3. Add the caster sugar a spoonful at a time, whisking well after each addition, until about half is incorporated.
4. Add the remaining sugar in the same way and whisk until the meringue is thick, glossy and stands in stiff peaks. Rubbed between the fingers, it should feel smooth rather than gritty.
5. Pipe or spread at once and bake in a low oven, about 100 to 120 °C, until dry and crisp; small meringues take one to one and a half hours. Leave them to cool in the turned-off oven with the door ajar.

## Pavlova

The pavlova, claimed by both Australia and New Zealand, is a large French meringue with cornflour and vinegar folded in at the end. The cornflour and acid keep the interior soft and marshmallow-like, while the outside bakes to a thin, crisp shell. It is baked slowly at a low temperature, typically starting at about 150 °C and reduced to about 120 °C, and cooled in the oven so that it cracks as little as possible, then topped with whipped cream and fruit.

## Faults and their causes

Whites that will not foam usually contain yolk or fat. Meringue that weeps beads of amber syrup on its surface contains undissolved sugar, or has been baked at too high a temperature. A meringue topping that weeps a layer of liquid between itself and the filling is undercooked at the base, and is improved by spreading it onto a hot filling and sealing it to the pastry edge. A meringue that collapses or deflates was overbeaten before the sugar was added, or underbeaten after. A meringue that browns before it dries has been baked too hot. Meringues kept in a humid kitchen soften and become sticky; they are stored in an airtight container.`,
    sources: [EGGS, { work: "cookwise" }, { work: "bakewise" }, { work: "larousse" }],
    related: ["the-egg", "sugar", "custards", "ribbon-stage"],
  },
  {
    slug: "milk-and-cream",
    kind: "ingredient",
    name: "Milk and cream",
    summary: "Cow's milk and the cream separated from it, sold in Australia by fat content, from skim milk to double cream.",
    aka: [
      "milk",
      "full cream milk",
      "whole milk",
      "skim milk",
      "skimmed milk",
      "reduced fat milk",
      "lite milk",
      "cream",
      "pure cream",
      "single cream",
      "thickened cream",
      "light thickened cream",
      "double cream",
      "light cream",
      "heavy cream",
      "whipping cream",
      "pouring cream",
    ],
    body: `Cow's milk is about 87 per cent water, with lactose, protein, fat and minerals dispersed in it. The protein is of two kinds. About four-fifths is *casein*, which is held in the milk in tiny clusters and which curdles with acid and rennet; the rest is the *whey proteins*, which are dissolved and which set with heat, forming the skin on hot milk. The fat is suspended in globules, each wrapped in a membrane, and because they are lighter than water they rise if milk is left to stand. That cream, skimmed from the top or, in modern dairies, separated by centrifuge, is the basis of every cream sold.

## Milk in Australia

Under the Food Standards Code, milk sold as milk must contain at least 3.2 per cent fat; most full cream milk contains between about 3.4 and 4 per cent. Reduced fat or lite milk contains about 1 to 2 per cent, and skim milk no more than 0.15 per cent. Almost all milk is *homogenised*, forced through fine nozzles so that the fat globules are broken into particles small enough to stay evenly dispersed, and all milk sold for drinking in Australia must be *pasteurised*, heated briefly, typically to 72 °C for 15 seconds, to destroy disease-causing bacteria. UHT milk is heated far higher for a few seconds and keeps unopened at room temperature for months, with a slightly cooked flavour.

## Creams

The Food Standards Code requires a product sold as cream to contain at least 35 per cent milk fat; creams with less are labelled light, lite or reduced. The names on Australian creams are a matter of trade usage more than of law, and the figures that follow are typical of the labels, which should be checked.

*Pure cream*, sometimes called single cream in Australia, is cream with nothing added, usually 35 to 40 per cent fat. It pours, can be boiled and reduced without splitting, and whips well, though the foam is softer and less stable than that of thickened cream. It should not be confused with British single cream, a pouring cream of about 18 per cent. *Thickened cream* is cream of at least 35 per cent fat with a small quantity of gelatine or a vegetable gum added, which gives it more body and makes it whip quickly into a firm foam that holds its shape; it is the everyday whipping cream and corresponds most closely to American heavy cream. *Double cream* is richer, usually 45 per cent fat or more, sometimes much more; it is spooned rather than poured and is served with desserts. *Light cream* and *light thickened cream* contain about 18 to 20 per cent fat; they do not whip and curdle readily when boiled or combined with acid.

## Whipping and boiling

Cream whips because the fat globules, partly solid in the cold, collide during beating and stick together around the air bubbles, forming a network that holds the foam. Cream with less than about 30 per cent fat lacks enough fat to do this. Cream whips best cold, in a cold bowl. Whipped too long, the fat clumps into grains of butter and the cream turns grainy and then separates.

Cream of 35 per cent fat or more can be boiled, reduced, and combined with acids and wine without curdling, because there is so much fat and so little protein relative to it. Milk and light creams, with more protein in proportion, curdle readily with acid, salt and prolonged heat.

## Storage

Milk and cream are kept at 5 °C or below and used by the date on the carton; once opened, within a few days. Cream absorbs other flavours readily and should be kept covered.`,
    sources: [DAIRY, { work: "fsanz" }, { work: "alexander" }],
    substitutes: [
      { slug: "creme-fraiche", name: "Crème fraîche", note: "Thicker and slightly sour; boils without splitting" },
      { name: "Evaporated milk", note: "Lower in fat; for sauces and baking, not whipping" },
    ],
    related: ["butter", "yoghurt-and-cultured-cream", "creme-fraiche", "custards", "emulsions"],
  },
  {
    slug: "butter",
    kind: "ingredient",
    name: "Butter",
    summary: "The fat of cream gathered by churning, sold salted, unsalted and cultured, and cooked into clarified butter, ghee and brown butter.",
    aka: ["unsalted butter", "salted butter", "cultured butter", "lightly salted butter", "clarified butter", "ghee", "brown butter", "beurre noisette"],
    body: `Butter is made by churning cream until its fat globules break their membranes and clump together into a solid mass, leaving behind a thin liquid, the original buttermilk. The mass is washed, worked to expel more liquid and shaped. Under the Food Standards Code butter must contain at least 80 per cent milk fat. The remainder is mostly water, held in minute droplets, with a little protein, lactose and, in salted butter, salt. Its flavour, its way of melting just below body temperature and the browning of its milk solids make it a cooking fat unlike any other.

## Salted, unsalted and cultured

Australian salted butter contains about 1.5 per cent salt, judging by the sodium on its labels; salt was once added as a preservative and is now there for flavour. Unsalted butter lets the cook control the salt, which matters in pastry, baking and sauces such as beurre blanc, and most professional recipes assume it. *Cultured butter* is made from cream that has been ripened with lactic bacteria before churning, the traditional method in France and much of Europe; the bacteria produce a mild acidity and the aroma compound diacetyl, which gives a fuller, slightly tangy, nutty flavour. Australian dairies make cultured butters, often labelled European-style or cultured.

## Cooking with butter

Whole butter browns and burns at lower temperatures than most oils, because its milk solids, the protein and lactose, brown and then blacken from about 150 °C. Over moderate heat this is a virtue, since browning milk solids add flavour; over high heat it limits butter's use, and for searing it is usually added towards the end or combined with oil. Cold butter whisked into a sauce at the end thickens and enriches it, the technique called *monter au beurre*.

## Clarified butter and ghee

*Clarified butter* is butter melted gently so that its water evaporates or settles and its milk solids separate; the clear yellow fat is poured or skimmed off. Without the solids it can be heated considerably further before it smokes, and it is the fat for sautéing at high heat, for hollandaise and for fine pastry such as filo. About a quarter of the weight of the butter is lost. *Ghee*, the cooking fat of much of South Asia, is clarified butter cooked further, until the milk solids brown lightly before being strained out, which gives it a nutty, caramel flavour. Both keep for months, since the water and protein that allow spoilage have been removed.

## Brown butter

*Brown butter*, the French *beurre noisette* or hazelnut butter, is butter heated in a pan until its water has boiled off and its milk solids have turned golden brown, with a smell of toasted nuts. It is used as a sauce for fish, vegetables and pasta, and in cakes and biscuits. A light-coloured pan shows the colour clearly, and the butter is poured out as soon as it reaches the right colour, since it passes from brown to burnt within seconds. Taken further, to a dark brown, it is *beurre noir*.

## Storage

Butter is kept refrigerated and wrapped, since its fat readily absorbs other flavours. It freezes well for several months. Salted butter keeps somewhat longer than unsalted.`,
    sources: [DAIRY, { work: "sfah" }, { work: "fsanz" }, { work: "larousse" }],
    substitutes: [{ name: "Olive oil", note: "For sautéing; different flavour, and not for pastry or creaming" }],
    related: ["milk-and-cream", "beurre-blanc", "monter-au-beurre", "fat", "oils-and-their-smoke-points"],
  },
  {
    slug: "yoghurt-and-cultured-cream",
    kind: "ingredient",
    name: "Yoghurt and cultured cream",
    summary: "Milk and cream soured and thickened by lactic bacteria, as yoghurt, labneh, sour cream and cultured buttermilk.",
    aka: [
      "yoghurt",
      "yogurt",
      "natural yoghurt",
      "plain yoghurt",
      "greek yoghurt",
      "greek-style yoghurt",
      "greek yogurt",
      "labneh",
      "labne",
      "sour cream",
      "light sour cream",
      "buttermilk",
      "cultured buttermilk",
    ],
    body: `Yoghurt, sour cream and buttermilk are milk or cream fermented by lactic acid bacteria. The bacteria feed on lactose and produce lactic acid, which sours the milk and causes its casein proteins to gather into a soft gel. They also produce aroma compounds that give each product its character. Fermentation has been used for thousands of years to keep milk from spoiling, and the acidity that preserves it also makes these foods valuable in cooking.

## Yoghurt

Yoghurt is milk fermented by two bacteria, *Lactobacillus delbrueckii* subspecies *bulgaricus* and *Streptococcus thermophilus*, which work together at warm temperatures. The milk is first heated, often to 85 °C or more, which denatures the whey proteins so that they join the casein gel and give a thicker, smoother yoghurt. It is cooled to about 40 to 45 °C, inoculated with a spoonful of an existing yoghurt or a starter, and kept warm for some hours until set. Katz describes keeping a household yoghurt going indefinitely by saving a little of each batch to start the next.

*Greek-style* yoghurt is thicker and richer than ordinary yoghurt, made either by straining off part of the whey or by adding milk solids or cream; the label generally says which. *Labneh* is yoghurt strained further, through cloth, until it is thick enough to spread or roll into balls, often salted and kept under olive oil.

## Sour cream and buttermilk

*Sour cream* is cream fermented with lactic bacteria until it thickens and sours. Australian sour cream is typically about 35 per cent fat and light sour cream about 18 per cent, according to the makers' labels. *Buttermilk* was originally the liquid left after churning butter; what is sold today is cultured buttermilk, low-fat milk fermented to a thick, tangy liquid. Its acidity tenderises batters and reacts with bicarbonate of soda to leaven scones, pancakes and soda bread. Milk soured with lemon juice, about a tablespoon to 250 ml, is a common substitute in baking.

## Cooking

Yoghurt and light sour cream curdle when boiled, since their proteins are already set by acid and tighten further with heat. They are stirred into hot dishes off the heat, or stabilised first with a little flour or cornflour, as in many Indian and Middle Eastern recipes. Full-fat sour cream is more stable than light. Yoghurt is used to marinate meat, as in tandoori dishes, and its acid tenderises the surface.

## Storage

All are kept refrigerated and used by the date on the pack. Whey that separates on the surface of yoghurt is stirred back in.`,
    sources: [{ work: "katz" }, DAIRY, { work: "alexander" }],
    substitutes: [
      { slug: "creme-fraiche", name: "Crème fraîche", note: "For sour cream; richer and stable when boiled" },
      { name: "Milk with lemon juice", note: "For buttermilk in baking" },
    ],
    related: ["milk-and-cream", "creme-fraiche", "lacto-fermentation", "leaveners", "curdle"],
  },
  {
    slug: "cheese",
    kind: "family",
    name: "Cheese",
    summary: "Milk curdled, drained of whey and often ripened, giving foods that range from fresh, mild curds to hard, crystalline cheeses aged for years.",
    aka: ["cheeses"],
    body: `Cheese is a means of keeping milk. The milk is curdled, either by acid or by rennet, an enzyme taken traditionally from the stomach of a calf and now often made by microbial fermentation. The curd, a gel of casein holding fat, is cut and drained of most of its whey, then salted, shaped and, in most cheeses, left to ripen. During ripening, enzymes from the milk, the rennet, added bacteria and moulds break down protein and fat into a great range of flavour compounds. The named cheeses of the world run to well over a thousand, and nearly all are variations on these few steps.

## What makes cheeses differ

The differences between cheeses come chiefly from four choices. The first is the milk: cow's, sheep's, goat's or water buffalo's, each with its own fat, protein and flavour, raw or pasteurised. The second is how much whey is removed, by cutting the curd small, heating it, pressing it or simply letting it drain; the less water a cheese keeps, the firmer it is and the longer it can be aged. The third is the microbes encouraged on and in it: the bacteria of the starter, the white moulds of brie, the blue moulds of gorgonzola, the orange bacteria of washed rinds. The fourth is time, from a day for ricotta to two years or more for parmesan.

## The types

Cheeses are grouped by their texture and the way they ripen, a classification that tells the cook more than the country of origin. *Fresh cheeses*, such as ricotta, mascarpone, fresh mozzarella and young goat's cheese, are unripened, moist and mild, and are eaten within days or weeks. Feta and haloumi are kept in brine, which preserves them and gives them their saltiness. *Soft-ripened* or bloomy-rind cheeses, such as brie and camembert, are ripened from the outside in by a white mould on their surface and soften towards the centre as they age. *Washed-rind* cheeses, such as taleggio and époisses, are rubbed or washed with brine, and sometimes beer, wine or spirits, during ripening, which encourages orange, pungent-smelling bacteria on the rind; their smell is far stronger than their taste. *Semi-hard* cheeses, such as young cheddar, gouda, manchego and haloumi, are pressed and moderately aged, firm but supple. *Hard* cheeses, such as aged cheddar, gruyère, parmesan and pecorino, are pressed, low in moisture and aged for many months, developing deep, savoury flavours and sometimes crunchy crystals of the amino acid tyrosine. *Blue cheeses* are pierced to let air into the paste, so that the blue mould growing within can spread through it.

## Cheese in cooking

How a cheese behaves when heated depends on its moisture, its acidity and its age. Moist, young cheeses such as mozzarella and young cheddar melt smoothly and stretch. Aged hard cheeses do not stretch but grate finely and dissolve into sauces and pasta, adding salt and savoury depth. Cheeses set by acid and heat, such as ricotta and paneer, and haloumi, whose curd is cooked a second time, soften but do not melt, so they can be grilled or fried in slices. Cheese melted too hot or for too long tightens and separates into a rubbery mass and a pool of fat; cheese sauces are made by adding grated cheese off the heat or over gentle heat, and a little starch or acid helps keep them smooth.

## Buying and storing in Australia

Australia makes cheese of almost every type, from large industrial cheddars to small farmhouse cheeses. Cheese is best cut to order or bought in pieces small enough to finish within a week or two of cutting. It is kept in the refrigerator wrapped in waxed or baking paper and then loosely in a bag or box, which lets it breathe without drying; plastic wrap pressed directly onto it traps moisture and taints the surface. Hard cheeses keep for weeks, soft and fresh cheeses for days. Cheese is served at room temperature, taken from the refrigerator half an hour to an hour beforehand, since cold dulls its flavour and stiffens its texture.`,
    sources: [DAIRY, { work: "larousse" }, { work: "alexander" }, { work: "fsanz" }],
    groups: [
      {
        title: "Fresh",
        members: ["ricotta", "cottage-cheese", "cream-cheese", "mascarpone", "fresh-mozzarella", "goats-cheese", "feta", "paneer"],
      },
      { title: "Soft-ripened", members: ["brie-and-camembert"] },
      { title: "Washed-rind", members: ["taleggio"] },
      { title: "Semi-hard", members: ["haloumi", "gouda", "manchego", "cheddar"] },
      { title: "Hard", members: ["gruyere", "parmesan", "pecorino"] },
      { title: "Blue", members: ["blue-cheese"] },
    ],
    related: ["milk-and-cream", "yoghurt-and-cultured-cream", "curdle", "umami", "pasta"],
  },
  {
    slug: "ricotta",
    kind: "ingredient",
    parent: "cheese",
    name: "Ricotta",
    summary: "A soft, moist, mild fresh cheese made traditionally by reheating the whey left from making other cheeses.",
    aka: ["ricotta cheese", "fresh ricotta", "smooth ricotta", "baked ricotta"],
    body: `Ricotta is Italian for "recooked". It was made originally from the whey left after making other cheeses, which still contains whey proteins that set with heat. The whey is heated to near boiling, often with a little acid, and the fine curds that rise are skimmed off and drained. Much ricotta today is made from whole milk, or whey enriched with milk, which gives a richer cheese.

## Character

Good ricotta is white, moist and soft, made of fine, delicate curds, with a sweet, milky flavour. It is unsalted or lightly salted. Because its proteins were set by heat and acid rather than by rennet, it does not melt; it softens and holds its shape, which suits it to fillings.

## Cooking

Ricotta fills cannelloni, ravioli and lasagne, is baked into cheesecakes and the Sicilian cassata, and is eaten fresh with honey or fruit. For fillings it is often drained in a sieve for an hour or more so that it does not make the dish watery. It may also be baked on its own, seasoned, until firm and golden.

## Buying and storing

Australian delicatessens sell fresh ricotta by weight, cut from a basket-moulded wheel, which is far better than the smooth, tubbed product of supermarkets, though that is convenient for baking. Fresh ricotta spoils quickly and should be eaten within a few days.`,
    sources: [DAIRY, { work: "hazan" }, { work: "alexander" }],
    substitutes: [
      { slug: "cottage-cheese", name: "Cottage cheese", note: "Drained and pressed through a sieve; saltier and coarser" },
      { slug: "mascarpone", name: "Mascarpone", note: "Much richer, for sweet dishes" },
    ],
    related: ["cheese", "mascarpone", "fresh-egg-pasta"],
  },
  {
    slug: "fresh-mozzarella",
    kind: "ingredient",
    parent: "cheese",
    name: "Fresh mozzarella",
    summary: "A soft, elastic Italian cheese of stretched curd, sold fresh in whey or brine as balls of mozzarella, bocconcini and burrata.",
    aka: ["mozzarella", "buffalo mozzarella", "mozzarella di bufala", "fior di latte", "bocconcini", "cherry bocconcini", "burrata", "stracciatella"],
    body: `Mozzarella is a *pasta filata*, or stretched-curd, cheese from southern Italy. The curd is allowed to acidify, then worked in hot water until it becomes elastic and can be stretched and folded, and finally shaped into smooth balls that are kept in their whey or a light brine. Made from water buffalo's milk it is *mozzarella di bufala*, richer and tangier; made from cow's milk it is properly called *fior di latte*, though in Australia both are sold as mozzarella.

## Bocconcini and burrata

*Bocconcini*, "little mouthfuls", are small balls of fresh mozzarella, and cherry bocconcini smaller still. *Burrata* is a pouch of mozzarella filled with *stracciatella*, shreds of the curd soaked in cream, so that it spills open when cut.

## Character and cooking

Fresh mozzarella is milky, mild and slightly springy, best eaten within a few days of making, at room temperature, with tomatoes, basil and olive oil. It melts into soft, stretching pools on pizza, though its moisture can make a pizza wet unless it is torn and drained first. The firm, low-moisture mozzarella sold in blocks and shredded for pizza is a different product, made to melt and brown without weeping, and is not a substitute in a salad.

## Buying and storing

Fresh mozzarella is kept in its liquid in the refrigerator and eaten within days; it hardens and loses its flavour quickly. Burrata is best eaten on the day it is bought.`,
    sources: [DAIRY, { work: "hazan" }, { work: "larousse" }],
    substitutes: [{ slug: "ricotta", name: "Ricotta", note: "For fillings; softer and will not stretch" }],
    related: ["cheese", "tomatoes", "ricotta"],
  },
  {
    slug: "feta",
    kind: "ingredient",
    parent: "cheese",
    name: "Feta",
    summary: "A white, salty, crumbly cheese ripened and kept in brine, made traditionally in Greece from sheep's milk.",
    aka: ["fetta", "feta cheese", "persian feta", "danish feta", "greek feta", "marinated feta"],
    body: `Feta is the brined cheese of Greece, where it has been made for many centuries. In the European Union the name is protected for cheese made in designated parts of Greece from sheep's milk, with up to 30 per cent goat's milk. Elsewhere, including in Australia, cheeses of the same style are made from cow's milk and sold under the same name.

## Character

The curd is cut, drained and salted, then cut into blocks and left to mature in brine. The brine keeps it and gives it its saltiness and tang. Sheep's milk feta is rich, sharp and crumbly; cow's milk versions are milder, and the soft, creamy cheeses sold as Danish feta are made by a different process and are smoother and less salty. *Persian feta*, first made by Yarra Valley Dairy in Victoria in the mid-1990s and now imitated by many makers, is a soft, creamy cow's milk feta marinated in oil with herbs and garlic.

## Cooking

Feta is crumbled over salads, the Greek salad above all, and baked into spanakopita and other pies. It softens but does not melt, and holds its shape when baked or grilled. An overly salty feta can be soaked briefly in water or milk before use.

## Storing

Feta keeps for weeks submerged in its own brine in the refrigerator, and dries and hardens if left out of it.`,
    sources: [DAIRY, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "goats-cheese", name: "Goat's cheese", note: "Softer and less salty" },
      { slug: "haloumi", name: "Haloumi", note: "Firmer; for cooking rather than crumbling" },
    ],
    related: ["cheese", "haloumi", "goats-cheese"],
  },
  {
    slug: "haloumi",
    kind: "ingredient",
    parent: "cheese",
    name: "Haloumi",
    summary: "A firm, salty, layered brined cheese from Cyprus that softens but does not melt, so it can be grilled or fried.",
    aka: ["halloumi", "halumi", "haloumi cheese", "halloumi cheese"],
    body: `Haloumi is the traditional cheese of Cyprus, made from sheep's and goat's milk, often with cow's milk added; Australian haloumi is usually cow's milk. After the curd is formed and pressed, it is heated in hot whey, which firms it and gives it a springy, layered texture, and then folded, often with dried mint, and kept in salted whey or brine.

## Why it does not melt

The reheating sets the cheese's protein network so firmly that it holds its shape when heated, softening rather than running. Haloumi can therefore be sliced and fried, grilled on a barbecue or char-grilled until golden on both sides, while its interior becomes soft and yielding. It squeaks against the teeth when eaten raw or cooked.

## Cooking

Haloumi is cooked in slices about 1 cm thick, in a dry or lightly oiled pan over medium-high heat, for one to two minutes on each side until well browned, and eaten at once; it toughens and turns rubbery as it cools. Lemon juice cuts its saltiness. It is served with salads, roasted vegetables and in sandwiches.

## Storing

Unopened, vacuum-packed haloumi keeps for months in the refrigerator. Once opened it is kept in brine or wrapped, and used within a week or two.`,
    sources: [DAIRY, { work: "alexander" }],
    substitutes: [{ slug: "paneer", name: "Paneer", note: "Milder and not salty; also holds its shape when fried" }],
    related: ["cheese", "feta", "grilling-and-barbecuing", "shallow-frying"],
  },
  {
    slug: "goats-cheese",
    kind: "ingredient",
    parent: "cheese",
    name: "Goat's cheese",
    summary: "Cheese made from goat's milk, most often sold fresh and soft, with a clean, tangy flavour that deepens with age.",
    aka: ["goat's cheese", "goat cheese", "goats cheese", "chevre", "chèvre", "goat's curd", "goats curd", "goat curd"],
    body: `Goat's cheese, French *chèvre*, is made in many styles, but the one most often sold is a fresh, soft white cheese set slowly with a little rennet and the acidity of its bacteria and then drained. Goat's milk has a distinctive flavour, slightly tart and grassy, from short-chain fatty acids that are more abundant in it than in cow's milk, and its cheese is whiter, since goats convert the yellow carotene of their feed into colourless vitamin A.

## Styles

*Goat's curd* is the freshest form, spoonable and mild, eaten within days. Fresh goat's cheese is shaped into logs or rounds, sometimes rolled in ash or herbs. With some weeks of ageing it develops a thin, wrinkled or bloomy rind and a denser, chalky centre that softens beneath the rind, and its flavour sharpens. Hard aged goat's cheeses are also made, though less commonly.

## Cooking

Fresh goat's cheese is crumbled over salads, beetroot and roasted vegetables, spread on bread, and baked into tarts. Slices of a firm log can be grilled on toast until warm and lightly browned. It softens rather than melting smoothly.

## Buying and storing

Australian makers produce goat's curd and fresh and ripened goat's cheeses. Fresh goat's cheese and curd are eaten within a week or so of purchase; ripened cheeses keep somewhat longer, wrapped in paper.`,
    sources: [DAIRY, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "feta", name: "Feta", note: "Saltier and firmer" },
      { slug: "ricotta", name: "Ricotta", note: "Milder, with none of the tang" },
    ],
    related: ["cheese", "feta", "ricotta", "brie-and-camembert"],
  },
  {
    slug: "brie-and-camembert",
    kind: "ingredient",
    parent: "cheese",
    name: "Brie and camembert",
    summary: "Soft cow's milk cheeses with a white, bloomy rind of mould that ripens them from the outside in.",
    aka: ["brie", "camembert", "double brie", "triple cream brie", "double cream brie", "brie cheese", "camembert cheese"],
    body: `Brie and camembert are the best-known soft-ripened or bloomy-rind cheeses, both from northern France. Brie, from the region east of Paris, is made in large flat wheels; camembert, from Normandy, in small rounds. The young cheese is sprayed or inoculated with the white mould *Penicillium camemberti*, which grows into a velvety white rind within a couple of weeks. Enzymes from the mould break down the protein of the curd just beneath it, so the cheese softens from the rind inwards as it ripens.

## Character

An underripe brie or camembert has a chalky, firm band at its centre; a ripe one is soft and supple throughout, bulging when cut, with a buttery, mushroomy flavour. Overripe, it runs and smells of ammonia. Double and triple cream bries are enriched with cream before the curd is set, and are richer and milder. Most Australian versions are made from pasteurised milk and are often stabilised so that they stay firm longer on the shelf, at some cost to their development.

## Cooking

They are chiefly eaten as they are, at room temperature. A whole camembert, baked in its wooden box until molten, is served with bread for dipping. The rind is edible.

## Buying and storing

A cheese that gives slightly when pressed at its centre is ripe. They are kept refrigerated in their wrapping and, once cut, eaten within a few days.`,
    sources: [DAIRY, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ name: "Other bloomy-rind cheeses", note: "Any soft white-rinded cheese of similar size" }],
    related: ["cheese", "taleggio", "blue-cheese"],
  },
  {
    slug: "cheddar",
    kind: "ingredient",
    parent: "cheese",
    name: "Cheddar",
    summary: "A pressed cow's milk cheese from England, Australia's most common cheese, sold from mild to vintage by how long it has aged.",
    aka: [
      "cheddar cheese",
      "tasty cheese",
      "tasty",
      "mild cheddar",
      "vintage cheddar",
      "aged cheddar",
      "sharp cheddar",
      "mature cheddar",
      "cloth-bound cheddar",
    ],
    body: `Cheddar takes its name from the village of Cheddar in Somerset. Its making includes a step named after it, *cheddaring*, in which slabs of drained curd are stacked and turned on one another so that they press out whey and develop acidity and a fibrous texture. The curd is then milled, salted, pressed into moulds and aged. Traditional cheddars are wrapped in cloth and aged in that form; most of the cheddar made today, in Australia as elsewhere, is pressed into blocks and matured in plastic.

## Mild, tasty and vintage

Australian cheddar is labelled by age and strength, in rising order mild, tasty, sharp or extra tasty, and vintage, though the names are not regulated and producers use them differently. Young cheddar is smooth, supple and mild and melts readily. With longer ageing, a year or more, it becomes firmer and more crumbly, its flavour sharper and more savoury, and it may develop small crunchy crystals.

## Cooking

Cheddar is grated into sauces, cheese on toast, gratins and toasted sandwiches, and eaten with apples, pickles and bread. Younger cheddars melt more smoothly; aged cheddars have more flavour but can turn oily and grainy when melted, which a little starch in a sauce prevents. *Tasty cheese* is the default cheese of Australian home cooking.

## Storing

Cheddar keeps well, for weeks once cut, wrapped in paper in the refrigerator. A little surface mould on a hard cheese can be cut away with a margin of a centimetre or two.`,
    sources: [DAIRY, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "gruyere", name: "Gruyère", note: "Nuttier, melts more smoothly" },
      { slug: "gouda", name: "Gouda", note: "Milder and sweeter; melts smoothly" },
    ],
    related: ["cheese", "gruyere", "gouda"],
  },
  {
    slug: "gruyere",
    kind: "ingredient",
    parent: "cheese",
    name: "Gruyère",
    summary: "A hard Swiss cow's milk cheese with a nutty, savoury flavour, valued for melting smoothly in gratins and fondue.",
    aka: ["gruyère", "gruyere cheese", "gruyère cheese", "le gruyère"],
    body: `Gruyère is a large, hard cheese from the canton of Fribourg and the neighbouring cantons of western Switzerland, made from raw cow's milk. The curd is cut fine, heated and pressed into wheels of 25 to 40 kg, which are rubbed with brine through their ripening and aged for at least five months; cheeses sold as *réserve* have been aged for ten months or more. The name is protected in Switzerland and the European Union as Le Gruyère AOP, and genuine wheels carry it stamped into the rind. The French cheeses comté and beaufort are close relatives, made in the same way on the other side of the Jura.

## Character

Gruyère is dense and firm, with few or no holes, and a smooth, slightly moist paste. Young cheeses are sweet, nutty and mild; with longer ageing the flavour becomes deeper, earthier and more savoury, and small crunchy crystals form in the paste. The rind, shaped by months of brining and turning, is hard, brown and not eaten.

## Cooking

Gruyère is the classic melting cheese of French and Swiss cooking. It has enough moisture and enough intact protein to melt into a smooth, flowing mass, and enough age to carry a full flavour, without the rubbery strings of a young cheese or the oiliness of a very old one. It is the cheese of fondue, often half and half with vacherin fribourgeois; of the croque monsieur and the crust on French onion soup; of gratins, quiche and cheese soufflés. In fondue the wine's tartaric acid and a little starch keep the melted cheese from separating into fat and a stiff curd, as McGee explains. It is also grated over vegetables and into omelettes, and eaten on its own with bread and fruit.

## Buying and storing

Swiss gruyère is sold by delicatessens and cheese shops, cut from the wheel, and some supermarkets stock it pre-packed; it is expensive, and a well-aged comté does the same work. Australian makers produce cheeses in the alpine style under their own names. A piece wrapped in waxed or baking paper and kept in the vegetable crisper keeps for several weeks.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { name: "Comté or emmental", note: "Comté is closest; emmental milder" },
      { slug: "cheddar", name: "Cheddar", note: "Sharper and less smooth when melted" },
    ],
    related: ["cheese", "cheddar", "taleggio", "the-french-omelette"],
  },
  {
    slug: "parmesan",
    kind: "ingredient",
    parent: "cheese",
    name: "Parmesan",
    summary: "A hard, granular cow's milk cheese from northern Italy, aged for a year or more and grated for its savoury depth.",
    aka: ["parmigiano reggiano", "parmigiano-reggiano", "parmigiano", "parmesan cheese", "parmesan rind", "grated parmesan", "shaved parmesan"],
    body: `Parmesan is the English name for *Parmigiano Reggiano*, a hard cheese made from partly skimmed raw cow's milk in a defined area of northern Italy around Parma and Reggio Emilia. Under the rules of its consortium it is aged for at least twelve months, and commonly for two years or more. In the European Union the name Parmigiano Reggiano is protected, and imported cheeses carry it stamped into their rinds. In Australia the name parmesan is also used for local cheeses made in a similar style, which are generally younger and milder.

## Character

Long ageing breaks down much of the cheese's protein into free amino acids, glutamate among them, which give parmesan its intensely savoury, *umami* character, and tyrosine, which forms the white crunchy crystals in an aged cheese. It is dry, hard and granular, and breaks into flakes rather than slicing.

## Cooking

Parmesan is grated finely over pasta and risotto, beaten into pesto and stuffings, and shaved over salads and carpaccio. Because it is dry and aged it dissolves into a sauce rather than stretching, and it is the finishing cheese of risotto. The rinds, which are edible, are simmered in soups and broths for flavour and removed before serving. *Grana Padano* is a similar cheese, aged for a shorter time and milder.

## Buying and storing

Parmesan grated as needed from a piece has far more flavour than pre-grated cheese, which dries and loses aroma. A wedge wrapped in paper keeps for weeks in the refrigerator.`,
    sources: [DAIRY, { work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { name: "Grana Padano", note: "Milder and cheaper" },
      { slug: "pecorino", name: "Pecorino", note: "Sharper and saltier" },
    ],
    related: ["cheese", "pecorino", "umami", "risotto", "pasta"],
  },
  {
    slug: "pecorino",
    kind: "ingredient",
    parent: "cheese",
    name: "Pecorino",
    summary: "Italian sheep's milk cheese, of which the hard, salty pecorino romano is the one most used for grating.",
    aka: ["pecorino romano", "pecorino sardo", "pecorino toscano", "romano", "pecorino cheese"],
    body: `*Pecorino*, from *pecora*, sheep, is the name for Italian cheeses made from sheep's milk. They are made in almost every region and at every age, from soft fresh cheeses eaten within days to hard ones aged for a year or more. The one most familiar outside Italy is *pecorino romano*, a hard, salty grating cheese. Despite its name, most of it is now made in Sardinia, with the rest from Lazio and the province of Grosseto in Tuscany, the three areas its protected designation allows. *Pecorino sardo* and *pecorino toscano* are generally milder and less salty, and are eaten as table cheeses as well as grated.

## Character

Sheep's milk is richer in fat and protein than cow's milk, and pecorino has a fuller, more pungent, often slightly animal flavour than parmesan. Pecorino romano is salted heavily, by rubbing dry salt into the rind over several weeks, and is sharp and salty enough that a little goes a long way. Young pecorinos are softer and sweeter, with a grassy, milky flavour.

## Cooking

Pecorino romano is the cheese of the Roman pasta dishes *cacio e pepe*, *carbonara*, *amatriciana* and *gricia*, and of pesto in some versions, often mixed with parmesan. It is grated finely for these dishes. In cacio e pepe it is first mixed to a paste with a little warm pasta water and added off the heat or over very gentle heat, because pecorino heated too fast tightens into rubbery clumps instead of melting into a sauce. Because of its saltiness, a dish made with it is seasoned only at the end, and the pasta water is salted more lightly than usual. In Rome young pecorino is eaten in spring with raw broad beans; aged pecorino goes well with pears and honey.

## Buying and storing

Imported pecorino romano is sold by delicatessens and most supermarkets, and Australian makers produce sheep's milk cheeses in similar styles. It is bought in a piece and grated as needed. Wrapped in paper, it keeps for weeks in the refrigerator.`,
    sources: [DAIRY, { work: "hazan" }, { work: "larousse" }],
    substitutes: [{ slug: "parmesan", name: "Parmesan", note: "Milder and less salty" }],
    related: ["cheese", "parmesan", "manchego", "cooking-pasta"],
  },
  {
    slug: "blue-cheese",
    kind: "ingredient",
    parent: "cheese",
    name: "Blue cheese",
    summary: "Cheese ripened by blue-green mould growing through its interior, from creamy gorgonzola to firm, crumbly stilton.",
    aka: ["gorgonzola", "roquefort", "stilton", "blue vein", "blue vein cheese", "danish blue", "gorgonzola dolce", "gorgonzola piccante"],
    body: `Blue cheeses are ripened by the mould *Penicillium roqueforti*, or related moulds, growing in veins and pockets through the cheese. The mould is added to the milk or the curd; the curd is left loosely packed and, after some weeks, the cheese is pierced with needles so that air can reach the interior and the mould can grow along the channels. Its enzymes break down fat and protein vigorously, giving the sharp, peppery, pungent flavour of blue cheese.

## The main blues

*Roquefort*, from southern France, is made from sheep's milk and aged in caves, and is creamy, salty and sharp. *Gorgonzola*, from Lombardy, is cow's milk; gorgonzola dolce is soft and mild, gorgonzola piccante firmer and stronger. *Stilton*, from England, is a firm, crumbly cow's milk cheese with a rich, mellow flavour. Danish blue is a sharp, salty cow's milk cheese. Australian dairies make blues in most of these styles.

## Cooking

Blue cheese is eaten with pears, walnuts, honey and fortified wines, crumbled into salads, and melted into sauces for pasta, gnocchi and steak. It is used in small quantities, and its strength is softened by cream or butter in a sauce. Soft blues melt smoothly; firm ones crumble.

## Storing

Blue cheese is wrapped well, in paper and then foil or a container, since its mould and smell spread to other foods. Soft blues keep for a week or two, firm ones longer.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [{ name: "Another blue", note: "Softer blues for sauces, firmer ones for crumbling" }],
    related: ["cheese", "brie-and-camembert", "taleggio", "apples-and-pears"],
  },
  {
    slug: "mascarpone",
    kind: "ingredient",
    parent: "cheese",
    name: "Mascarpone",
    summary: "A very rich, smooth, spreadable fresh cheese from Lombardy, made by setting cream with acid.",
    aka: ["mascarpone cheese"],
    body: `Mascarpone is a fresh cheese from Lombardy, made not from milk but from cream. The cream is heated, to around 85 to 90 °C, and set with an acid, traditionally citric or tartaric; the soft curd is drained, without rennet and without ripening. With a fat content often above 40 per cent, it is closer to a very thick cream than to most cheeses.

## Character

Mascarpone is ivory-coloured, smooth and dense, with a sweet, buttery and very faintly tangy flavour. It is not salted, and it is equally at home in sweet and savoury dishes.

## Cooking

Mascarpone is the cheese of tiramisu, beaten with egg yolks and sugar, lightened with whipped cream or beaten whites, and layered with biscuits soaked in coffee. Since the eggs in a classic tiramisu are raw, the cautions in the entry on raw and lightly cooked eggs apply to it. Mascarpone is also folded into whipped cream to stabilise it for filling cakes, spooned beside fruit and tarts, and stirred into risotto and pasta sauces at the end for richness. It does not curdle when heated in a sauce, as long as it is not boiled hard for long. Beaten for too long, particularly with sugar, it turns grainy and separates, much as over-whipped cream does, so it is mixed only until smooth and folded rather than beaten once other ingredients are in.

## Making it at home

Mascarpone is among the simplest cheeses to make. Pure cream is heated in a bowl over simmering water to 85 to 90 °C, a little lemon juice or tartaric acid is stirred in until it thickens enough to coat a spoon, and the cream is cooled, then drained overnight in the refrigerator through muslin set in a sieve. The result is softer than most bought mascarpone and is used within a few days.

## Buying and storing

Mascarpone is sold in tubs, imported and Australian-made. It is kept refrigerated and, once opened, used within a few days; a sour smell or a pink or grey bloom on the surface means it has spoiled.`,
    sources: [DAIRY, { work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "cream-cheese", name: "Cream cheese", note: "Firmer and tangier" },
      { slug: "creme-fraiche", name: "Crème fraîche", note: "Thinner and more sour" },
    ],
    related: ["cheese", "ricotta", "cream-cheese", "raw-and-lightly-cooked-eggs"],
  },
  {
    slug: "cottage-cheese",
    kind: "ingredient",
    parent: "cheese",
    name: "Cottage cheese",
    summary: "A mild, moist fresh cheese of loose white curds, made from skim milk set mainly by acid and usually dressed with a little cream.",
    aka: ["cottage cheeses", "creamed cottage cheese", "low fat cottage cheese", "low-fat cottage cheese"],
    body: `Cottage cheese takes its name from the small-scale cheese once made in farm kitchens from the skim milk left after the cream had been taken for butter. Today it is made in dairies from pasteurised skim milk, soured by lactic bacteria, often with a very little rennet to firm the set. The soft curd is cut into cubes, heated gently in its whey until the pieces firm and shrink, then drained and washed in cold water, which rinses away acid and lactose, cools the curd and keeps the pieces separate. Most cottage cheese is then *creamed*, mixed with a dressing of cream or milk and a little salt, which gives it its moist, slightly loose texture.

## Character

Good cottage cheese has distinct, tender curds, large or small, in a creamy dressing, and a clean, mild, faintly sour flavour. It is lower in fat than most cheeses, since it is made from skim milk, and high in protein. Unlike ricotta, whose fine curds come from whey proteins set by heat, cottage cheese is made from the casein of the milk and its curds are larger and more defined.

## Cooking

Cottage cheese is eaten as it is, with fruit or on crackers, and used in salads and sandwiches. Pressed through a sieve or blended smooth, and drained if it is wet, it stands in for ricotta in lasagne, cannelloni and baked cheesecakes, giving a lighter and slightly saltier filling. It softens but does not melt when baked, and like other fresh acid-set cheeses it separates and weeps if boiled, so in a hot dish it goes in near the end.

## Buying and storing

Australian cottage cheese is sold in tubs in the supermarket's chilled cabinet, in full-cream and reduced-fat versions, sometimes with added flavourings. It is kept at 5 °C or below and, once opened, eaten within a few days; liquid that separates on standing is stirred back in.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { slug: "ricotta", name: "Ricotta", note: "Finer and sweeter; for fillings" },
      { slug: "paneer", name: "Paneer", note: "Pressed into a block; for cooking" },
    ],
    related: ["cheese", "ricotta", "cream-cheese", "curdle"],
  },
  {
    slug: "cream-cheese",
    kind: "ingredient",
    parent: "cheese",
    name: "Cream cheese",
    summary: "A smooth, rich, mildly tangy fresh cheese of milk and cream set by lactic bacteria, sold in blocks for baking and in tubs for spreading.",
    aka: ["cream cheeses", "block cream cheese", "spreadable cream cheese", "light cream cheese", "cream cheese spread"],
    body: `Cream cheese is an American fresh cheese, first made in New York State in the 1870s from a mixture of milk and cream. The milk and cream are pasteurised, homogenised and soured by lactic bacteria, sometimes with a little rennet, until the mixture sets into a soft acid curd. The curd is heated, separated from its whey, salted and blended smooth, usually with a small amount of a vegetable gum to stabilise it, and packed while still warm. Nothing is ripened, and the cheese is ready to eat as soon as it is made.

## Character

Cream cheese is white, dense and smooth, with a rich, mild flavour and a gentle lactic tang. The block kind sold for baking is firm enough to slice and contains about 30 per cent fat, Philadelphia's original block 30 g in 100 g; the spreadable cream cheese sold in tubs is softer, often lighter in fat, and has more moisture and stabiliser. Light cream cheese has less fat again, about 22 per cent in Philadelphia's light block, and is looser and more acid.

## Cooking

Cream cheese is the basis of baked cheesecakes of the New York kind and of many unbaked ones set with gelatine, and of the cream cheese icing spread on carrot cake. For both it is used in block form and at room temperature, beaten smooth before the other ingredients go in, since cold cream cheese forms lumps that no later beating removes. A baked cheesecake is a custard in which cream cheese replaces much of the milk, and is cooked gently, often in a water bath, as described in the entry on custards. Cream cheese also enriches dips, pasta sauces and mashed potato, and goes with smoked salmon on bagels. It softens but does not melt into strings, and it splits if boiled hard with acid.

Tub spreads are not interchangeable with block cream cheese in baking: their extra water and stabilisers make a cheesecake that sets soft and an icing that runs.

## Buying and storing

Block and tub cream cheese are sold in every Australian supermarket. Both are kept refrigerated and, once opened, used within a week or so; cream cheese freezes poorly, turning crumbly, though frozen cheese can still be used in a baked cheesecake.`,
    sources: [DAIRY, { work: "bakewise" }],
    substitutes: [
      { slug: "mascarpone", name: "Mascarpone", note: "Richer and less tangy; softer set" },
      { slug: "cottage-cheese", name: "Cottage cheese", note: "Blended smooth and drained; leaner" },
    ],
    related: ["cheese", "mascarpone", "custards", "cottage-cheese"],
  },
  {
    slug: "paneer",
    kind: "ingredient",
    parent: "cheese",
    name: "Paneer",
    summary: "An unsalted, unripened Indian cheese of whole milk set with acid and pressed into a block, which holds its shape when fried or simmered.",
    aka: ["panir", "paneer cheese", "fresh paneer"],
    body: `Paneer is the fresh cheese of northern India, Pakistan and Bangladesh, made at home and by dairies from whole milk. The milk is brought to the boil and curdled with an acid, usually lemon juice, vinegar or the whey of an earlier batch. No rennet is used. The curds are gathered in a cloth, rinsed, and pressed under a weight for an hour or more into a firm block, which is cut into cubes.

## Why it does not melt

Because paneer is set by acid at near-boiling temperatures, its casein is bound into a tight, firm network with the heat-set whey proteins, and the cheese softens but does not melt or run when it is heated, much as ricotta and haloumi behave. It can be fried until golden, grilled on skewers as *paneer tikka*, or simmered for some minutes in a sauce and still hold its shape. It is unsalted and mild, with a clean milky flavour, and takes on the flavour of its sauce.

## Cooking

Paneer is cut into cubes about 2 cm across and often fried first in a little oil or ghee until coloured at the edges, then added to sauces: spinach in *palak paneer*, peas in *mattar paneer*, and the tomato, butter and cream of *paneer makhani*. Fried cubes are dropped into hot salted water for some minutes before they go into a sauce, which keeps them soft; without it, fried paneer can turn chewy. Crumbled, it is cooked with spices as *paneer bhurji* or used in stuffings for breads and pastries.

## Making it

Two litres of full-cream milk, brought to the boil and curdled with about 60 ml of lemon juice, gives roughly 300 g of paneer. The acid is stirred in off the heat a little at a time until the curds separate cleanly and the whey runs clear and greenish. Pressed lightly, the cheese is soft and crumbly; pressed hard, it slices.

## Buying and storing

Vacuum-packed paneer is sold by Indian grocers and most supermarkets. It keeps unopened until its date and, once opened, for a few days in the refrigerator, covered in water that is changed daily. It freezes reasonably well in cubes.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { slug: "haloumi", name: "Haloumi", note: "Salty and springier; rinse or soak to temper the salt" },
      { name: "Firm tofu", note: "For a dairy-free curry; softer" },
    ],
    related: ["cheese", "haloumi", "ricotta", "curdle", "shallow-frying"],
  },
  {
    slug: "taleggio",
    kind: "ingredient",
    parent: "cheese",
    name: "Taleggio",
    summary: "A soft, square Italian washed-rind cow's milk cheese, pungent in smell and mild, milky and fruity in taste.",
    aka: ["taleggio cheese", "washed rind cheese", "washed-rind cheese"],
    body: `Taleggio is a soft cow's milk cheese from Lombardy, named for the Val Taleggio in the mountains above Bergamo, where it was made and ripened in caves. It is made today across Lombardy and in neighbouring parts of Piedmont and the Veneto, the area of its protected designation, from raw or pasteurised milk, in flat squares of about 2 kg. During a ripening of at least five weeks the squares are washed weekly with brine, and this washing is what makes it a washed-rind cheese.

## Washed-rind cheeses

Washing the surface keeps it moist and salty, conditions that discourage most moulds and favour salt-tolerant bacteria and yeasts, among them *Brevibacterium linens*. These form a sticky, pinkish-orange rind and break down the protein beneath it, producing the strong, meaty, often farmyard smell for which washed-rind cheeses are known. The smell is much stronger than the taste: inside, the paste is soft and mild. Munster, époisses and the Belgian and Trappist monastery cheeses belong to the same group, and some are washed with beer, wine or spirits rather than plain brine.

## Character

A ripe taleggio has a thin, slightly damp rind marked with orange and grey, and a pale, supple paste that softens and bulges as it ages, most of all just under the rind. Its flavour is buttery and mildly tangy, with a fruity, savoury depth. An overripe cheese smells of ammonia and its rind becomes slimy and dark.

## Cooking

Taleggio melts superbly, smooth and flowing. It is melted into soft polenta, risotto, gratins of potato or cabbage, and toasted sandwiches, and laid on pizza and in tarts. On a cheese board it goes with pears, walnuts and bread. The rind is edible, though many people trim it before cooking.

## Australian washed-rind cheeses

Australian cheesemakers produce washed-rind cheeses of their own, from soft, oozing rounds to firmer squares in the taleggio style; Milawa in north-east Victoria was among the first to make them, and makers in Victoria, Tasmania and South Australia now offer cow's, goat's and mixed-milk versions, some washed in local wine. They are sold under their makers' names by cheese shops and larger delicatessens.

## Buying and storing

A taleggio that yields evenly when pressed is ripe; a firm, chalky centre means it is young. It is wrapped in waxed paper and then a container, since its smell travels, and once cut is eaten within a week.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { slug: "brie-and-camembert", name: "Brie or camembert", note: "Milder; for melting" },
      { slug: "fresh-mozzarella", name: "Fresh mozzarella", note: "For melting only; far milder" },
    ],
    related: ["cheese", "brie-and-camembert", "polenta", "risotto"],
  },
  {
    slug: "gouda",
    kind: "ingredient",
    parent: "cheese",
    name: "Gouda",
    summary: "A Dutch cow's milk cheese of washed, pressed curd, mild and supple when young and dense, sweet and crystalline when aged.",
    aka: ["gouda cheese", "aged gouda", "young gouda", "smoked gouda", "dutch gouda", "goudas"],
    body: `Gouda takes its name from the town of Gouda in South Holland, long the market where farmhouse cheeses of the region were weighed and sold. It is the most widely made of Dutch cheeses, and the name is not protected in itself, so cheese called gouda is made around the world; *Gouda Holland* is the protected name for cheese made in the Netherlands from Dutch milk.

## How it is made

Gouda is a *washed-curd* cheese. After the curd is cut, part of the whey is drawn off and replaced with warm water. This rinses out some of the lactose, so less acid forms as the cheese ripens, and the result is a cheese that stays supple and develops a sweet, rather than sharp, flavour with age. The curd is pressed into round wheels with rounded edges, brined for some days, and coated in a plastic or wax coating, usually yellow, for ripening. Edam is made in much the same way from partly skimmed milk, in small balls coated in red wax.

## Young and aged

Gouda is sold by age. Young gouda, ripened for some weeks to a few months, is pale, soft, smooth and mild, and melts well. As it ages it becomes firmer and darker, and its flavour grows richer and sweeter, with notes of caramel and butterscotch. Gouda aged for a year or more is hard and dark yellow, with white crunchy crystals of tyrosine and calcium lactate, and is eaten in shards rather than sliced. Some gouda is flavoured with cumin or smoked.

## Cooking

Young gouda melts smoothly and is used in toasted sandwiches, burgers, gratins and cheese sauces. Aged gouda is eaten on its own or with fruit, and grated over salads and vegetables; it melts less smoothly, becoming oily if heated hard.

## Buying and storing

Imported Dutch gouda, young and aged, is sold by supermarkets and delicatessens, and Australian makers produce gouda-style cheeses. A cut piece is wrapped in paper and keeps for weeks in the refrigerator; aged gouda keeps longer than young.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { slug: "cheddar", name: "Cheddar", note: "Sharper; for melting choose a young one" },
      { slug: "manchego", name: "Manchego", note: "Sheep's milk; for aged gouda on a board" },
    ],
    related: ["cheese", "cheddar", "manchego"],
  },
  {
    slug: "manchego",
    kind: "ingredient",
    parent: "cheese",
    name: "Manchego",
    summary: "A firm Spanish cheese of Manchega sheep's milk from La Mancha, with a zigzag rind and a nutty, buttery flavour that sharpens with age.",
    aka: ["manchego cheese", "queso manchego", "aged manchego", "manchego curado"],
    body: `Manchego is the sheep's milk cheese of La Mancha, the high plateau south of Madrid. Under its protected designation, *Queso Manchego* must be made in La Mancha from the whole milk of the Manchega breed of sheep, raw or pasteurised, and aged for at least sixty days, or thirty for small cheeses of up to 1.5 kg, and at most two years. The curd is pressed into tall cylinders whose sides carry the zigzag pattern of the woven esparto-grass moulds once used to shape them, now imitated by plastic moulds, and whose ends are marked with the flower pattern of the wooden boards they were pressed between.

## Ages

Manchego is sold by its age. *Semicurado*, of about two to four months, is supple and mild, with a milky, slightly grassy flavour. *Curado*, of about four to seven months, is firmer, nuttier and more pronounced, and is the age most often sold. *Viejo*, aged for a year or more, is hard, crumbly and sharp, with a deep, peppery flavour and small crystals. The paste is ivory to pale straw, with a few small, irregular holes, and the natural rind is often coated in wax or treated with olive oil. The rind is not eaten.

## Cooking

Manchego is above all a table cheese, cut into thin wedges and served with membrillo, the Spanish quince paste, with almonds, olives and cured ham, or as a tapa with sherry or red wine. Young manchego melts reasonably well and is used in sandwiches and baked dishes; aged manchego is grated over salads and vegetables in the manner of parmesan.

## Buying and storing

Manchego is imported from Spain and sold by supermarkets and delicatessens; the label of a genuine cheese carries the designation and states the age. Cheeses described as manchego-style are often of mixed or cow's milk. A cut piece wrapped in paper keeps for several weeks in the refrigerator.`,
    sources: [DAIRY, { work: "larousse" }],
    substitutes: [
      { slug: "pecorino", name: "Young pecorino", note: "Also sheep's milk; saltier" },
      { slug: "gouda", name: "Aged gouda", note: "Cow's milk; sweeter" },
    ],
    related: ["cheese", "pecorino", "gouda"],
  },
  {
    slug: "tempering",
    kind: "term",
    name: "Tempering",
    summary: "Raising the temperature of eggs gradually, by whisking a hot liquid into them a little at a time, so that they thicken rather than curdle.",
    body: `To temper eggs is to warm them gradually before they are combined with a hot liquid or returned to the heat. A little of the hot milk, cream or stock is whisked into the beaten yolks or whole eggs, then a little more, so that their temperature rises evenly while they are diluted. The tempered mixture can then be added to the rest of the hot liquid, or returned to the pan, without the eggs setting into lumps on contact. The method is used for custards, pastry cream, ice cream bases and soups and sauces finished with a liaison of egg yolk and cream.

The word has other senses in the kitchen. Tempering chocolate is heating and cooling it through a controlled range of temperatures so that it sets glossy and snaps cleanly. In Indian cooking, tempering, or *tadka*, is frying whole spices in hot fat and pouring them over a dish.`,
    sources: [{ work: "pro-chef" }, EGGS],
    see: "custards",
  },
  {
    slug: "ribbon-stage",
    kind: "term",
    name: "Ribbon stage",
    summary: "The point at which eggs or yolks whisked with sugar become pale and thick enough to fall from the whisk in a ribbon that rests on the surface.",
    body: `The ribbon stage is reached when eggs, or egg yolks, whisked with sugar have taken in enough air and become thick enough that the mixture, lifted on the whisk and allowed to fall, lies on the surface in a flat ribbon for a few seconds before sinking back. The mixture is by then pale yellow, much increased in volume and smooth. Whole eggs whisked with sugar to the ribbon form the foam that raises a génoise sponge; whisking over gentle heat, in a bowl set over simmering water, helps them reach it faster and hold better. Yolks and sugar beaten to the ribbon are the start of many custards, ice creams and the Italian *zabaglione*. A figure of eight drawn on the surface with the falling mixture should remain visible for a moment.`,
    sources: [{ work: "pro-chef" }, { work: "bakewise" }],
    see: "cake-methods",
  },
  {
    slug: "curdle",
    kind: "term",
    name: "Curdle",
    summary: "The separation of a smooth mixture into lumps of set protein and a thin liquid, through overheating, acid or salt.",
    body: `A mixture curdles when its proteins clump together into small, firm lumps and release the liquid they were holding. In cooking the word is used most often of egg mixtures, such as custards, scrambled eggs and hollandaise, which curdle when heated past the temperature at which their proteins set, so that the protein network tightens and squeezes out water. Milk and light cream curdle when boiled with acid or salt, or when added to a very acidic or salty sauce, as their casein proteins gather in the same way. Cheese making uses this deliberately.

A curdled custard can sometimes be rescued if caught early, by pouring it at once into a cold bowl and whisking or blending it. An emulsion that separates, such as a mayonnaise or a creamed cake batter, is also said loosely to curdle, though what has happened there is that droplets of fat have merged rather than proteins having set.`,
    sources: [EGGS, DAIRY],
    see: "custards",
  },
  {
    slug: "creme-fraiche",
    kind: "term",
    name: "Crème fraîche",
    summary: "Cream thickened and lightly soured by lactic bacteria, rich enough to be boiled without curdling.",
    body: `Crème fraîche, French for "fresh cream", is cream that has been ripened with lactic acid bacteria until it thickens and develops a mild, nutty sourness. In France it was once simply unpasteurised cream left to sour with its own bacteria; today it is made by culturing pasteurised cream. It usually contains around 35 to 45 per cent fat, much more than most sour cream, and is less acidic.

Its high fat makes it stable when heated. It can be stirred into a hot pan sauce, boiled and reduced without curdling, which sour cream and yoghurt cannot. It is also served cold with fruit, tarts and puddings, and whips, though less firmly than cream. Crème fraîche is made in Australia and sold in tubs. A substitute can be made by stirring a couple of tablespoons of cultured buttermilk into 250 ml of pure cream and leaving it at warm room temperature for a day, until thick.`,
    sources: [DAIRY, { work: "larousse" }],
    see: "yoghurt-and-cultured-cream",
  },
];
