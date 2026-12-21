import type { Entry } from "../entry";

const MCGEE_SEEDS = { work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" } as const;

// New lessons for chapter 10, Grains, pasta and legumes (the map is `CONTENTS` in ../contents.ts; how a lesson is written: docs/development/library-contents.md#writing-a-lesson).
export const lessonsGrainsPantry: readonly Entry[] = [
  {
    slug: "porridge-and-oats",
    kind: "technique",
    name: "Porridge and oats",
    summary:
      "Cooking oats in water or milk until their starch and soluble fibre thicken the liquid into a smooth porridge, and the other uses of the rolled grain at breakfast.",
    body: `Porridge is a grain cooked slowly in water or milk until it has thickened the liquid into a soft, spoonable mass. In Australia, as in Britain and Ireland, the word means porridge of oats, whether of rolled oats cooked in a few minutes or of cut oats cooked for half an hour. The same oats are soaked raw in milk for muesli and baked with fat and sweetening for granola, and both belong to the same lesson, since each depends on how the processed grain takes up liquid.

## Why it works

An oat porridge is thickened by two things. The first is starch, which makes up more than half of the grain: as the oats are heated in water, the starch granules absorb water, swell and gelatinise between about 55 and 70 °C, and some of the starch leaks out into the liquid. The second, which sets oats apart from most cereals, is their soluble fibre. Oats are rich in *beta-glucans*, long chains of glucose that dissolve in hot water and make it viscous and slippery, and they give oat porridge its creamy, cohesive body. Stirring breaks the softened flakes and frees more of both into the liquid, so that porridge stirred often is smoother and creamier than porridge left alone.

The form of the oat governs how quickly this happens. Rolled oats have been steamed and flattened, so that their starch is partly gelatinised already and water has only a thin flake to penetrate; they cook in about five minutes. Quick and instant oats, rolled thinner or cut finer, cook faster still and give a softer, pastier porridge. Steel-cut oats are pieces of the whole groat with no flattening, and water must work its way into each one; they take twenty to thirty minutes, or about half that after an overnight soak, and keep a distinct chewy grain within the creamy liquid.

Porridge thickens further as it stands and cools, as its starch and beta-glucans bind more water and realign, which is why it is taken off the heat a little looser than it is wanted in the bowl, and why cold leftover porridge sets firm.

## A short history

Porridges of grain are older than bread, since they need no oven, and nearly every grain-eating people has one: the gruels and pottages of medieval Europe, from which the word porridge comes; the *congee* of rice eaten across China and South-East Asia; the buckwheat *kasha* of Russia; the polenta of northern Italy; the *ugali* and *pap* of maize in eastern and southern Africa. Oat porridge belongs to the cool, wet countries where oats grew better than wheat, Scotland above all. Samuel Johnson, in his dictionary of 1755, defined oats as a grain that in England was generally given to horses but in Scotland supported the people. Scottish porridge was made from oatmeal, ground groats, stirred with a wooden rod called a spurtle and salted rather than sweetened.

Rolled oats, steamed and flattened by machine, were developed in the United States in the late nineteenth century and made porridge a matter of minutes. Oats came to Australia with British settlement, and porridge of rolled oats became the ordinary winter breakfast of Australian households; the same oats went into the Anzac biscuit. Bircher muesli was devised around 1900 by the Swiss physician Maximilian Bircher-Benner as a raw dish of soaked oats, grated apple and nuts, and baked granola and toasted muesli followed later in the century.

## Choosing oats

Rolled oats are the all-purpose choice, for porridge, muesli and baking. Steel-cut oats, sold in Australia as steel-cut or pinhead oats, make a porridge with more texture and a nuttier flavour and are worth the extra time. Quick oats save little time over rolled and give a softer result; instant oats, often sold in sachets with sugar and flavourings, are the least satisfactory. Scottish-style oatmeal, of ground rather than rolled or cut groats, is sold by some health-food shops and makes the smoothest porridge of all. About 45 g of rolled oats, half a cup, makes one generous serving of porridge; for steel-cut oats about 40 g, a quarter of a cup.

## The gear

A heavy-based saucepan of 1.5 to 2 litres is all that porridge needs, heavy so that the thickening oats, and above all oats cooked in milk, do not catch and scorch on the base. A wooden spoon stirs it well; the Scottish spurtle, a plain wooden rod, does the same without letting lumps gather in the bowl of a spoon, but it is a pleasure rather than a necessity. Porridge can be made in a microwave oven in a large bowl, since it foams up as it boils, and steel-cut oats cook well overnight in a slow cooker on its low setting. A rice cooker with a porridge setting does the same. A heavy baking tray is needed for granola.

## Method

1. Measure the oats and the liquid. For rolled oats allow about 2 to 2½ times their volume of liquid; for steel-cut oats, about 4 times.
2. Put the oats, the liquid and a good pinch of salt in a heavy saucepan. Oats started in cold liquid give a creamier porridge; oats stirred into boiling liquid keep more of their shape.
3. Bring to a simmer over a medium heat, stirring, then lower the heat and cook, stirring often, until the oats are tender and the porridge has thickened: about 5 minutes for rolled oats and 20 to 30 minutes for steel-cut.
4. Take it off the heat a little looser than wanted, cover it and leave it for 2 minutes, then serve.

## Variations

Porridge cooked in water has the cleanest taste of oats and is the Scottish way, served with cold milk or cream poured round it. Porridge cooked in milk, or half milk and half water, is richer and sweeter but scorches more easily, and needs a lower heat and more stirring. Toasting the oats in a little butter in the dry pan before the liquid goes in deepens their flavour. Steel-cut oats soaked overnight in their measured water cook in about half the time. Porridge of other grains, rice, quinoa, millet or polenta, is made on the same principle, with the liquid and time adjusted to the grain.`,
    sources: [MCGEE_SEEDS, { work: "larousse", where: "Porridge" }, { work: "alexander" }],
    suits: ["oats"],
    related: ["oats", "other-grains", "starch", "gelatinise", "polenta", "slow-cooker"],
    practice: [
      {
        name: "Rolled oat porridge",
        serves: 2,
        shows:
          "The method plainly, with rolled oats started in cold liquid and stirred often, so that the starch and beta-glucans are drawn out into a smooth, creamy porridge in a few minutes.",
        ingredients: ["1 cup rolled oats", "250 ml milk", "250 ml water", "1 pinch salt", "brown sugar, to serve", "milk, to serve"],
        steps: [
          "Put the oats, milk, water and salt in a heavy saucepan and leave them to stand for a few minutes while the pan heats over a medium heat.",
          "Bring to a simmer, stirring, then lower the heat so that the porridge only plops gently. Cook for 4 to 5 minutes, stirring every 30 seconds or so and scraping the base, until the oats are soft and the porridge is thick and creamy but still falls easily from the spoon.",
          "Take the pan off the heat, cover and leave for 2 minutes. Serve with brown sugar and cold milk poured around.",
        ],
      },
      {
        name: "Toasted steel-cut oats",
        serves: 4,
        shows:
          "The range of the method. Steel-cut oats, toasted in butter and soaked overnight, take longer and keep a chewy grain within the creamy liquid, and the toasting gives them a nutty flavour that rolled oats lack.",
        ingredients: ["1 cup steel-cut oats", "15 g butter", "1 l water", "½ tsp salt", "125 ml milk", "2 tbsp maple syrup", "1 cup blueberries"],
        steps: [
          "The night before, melt the butter in a heavy saucepan over a medium heat and toast the oats, stirring, for 3 to 4 minutes, until they smell nutty and have darkened slightly. Add the water and salt, bring to the boil, then take the pan off the heat, cover and leave it overnight.",
          "In the morning, bring the oats back to a simmer over a medium heat and cook, stirring often, for 10 to 12 minutes, until the grains are tender but still chewy and the porridge has thickened.",
          "Stir in the milk and the maple syrup and cook for 2 minutes more. Serve topped with the blueberries.",
        ],
      },
      {
        name: "Toasted muesli",
        serves: 10,
        shows:
          "Rolled oats used dry. Coated in oil and honey and baked at a moderate heat, they brown and crisp rather than soften, and keep for weeks in a jar.",
        ingredients: [
          "300 g rolled oats",
          "100 g almonds, roughly chopped",
          "50 g pepitas",
          "40 g sunflower seeds",
          "30 g flaked coconut",
          "1 tsp ground cinnamon",
          "½ tsp salt",
          "80 ml honey",
          "60 ml vegetable oil",
          "100 g dried apricots, chopped",
        ],
        steps: [
          "Heat the oven to 160 °C (140 °C fan) and line a large baking tray with baking paper.",
          "Mix the oats, almonds, pepitas, sunflower seeds, coconut, cinnamon and salt in a large bowl. Warm the honey and oil together in a small pan until runny, pour them over and mix until everything is evenly coated.",
          "Spread the mixture thinly on the tray and bake for 25 to 30 minutes, stirring every 10 minutes and bringing the edges into the middle, until it is evenly golden and smells toasted. It will still be slightly soft and crisps as it cools.",
          "Leave it to cool completely on the tray, then stir in the apricots and store in an airtight jar for up to a month.",
        ],
      },
    ],
  },
  {
    slug: "popcorn",
    kind: "technique",
    name: "Popcorn",
    summary:
      "Heating kernels of a particular kind of maize until the water inside them turns to steam and bursts the hull, puffing the starch into a crisp foam.",
    body: `Popcorn is made from a variety of maize whose small, hard kernels burst when heated, turning themselves inside out into a crisp white puff many times their original size. It is a whole grain cooked in a few minutes with no liquid, and it is one of the clearest demonstrations in the kitchen of what water does when it turns to steam inside a food.

## Why it pops

A popcorn kernel has three parts that matter. Its hull, the *pericarp*, is unusually thick and strong, and nearly impermeable to water vapour. Inside it, the endosperm is mostly hard, glassy starch packed tightly with protein, with a little softer starch at the centre. And the kernel holds a small, precise amount of water, about 13 to 14 per cent of its weight, held within the starch.

When the kernel is heated, that water turns to steam. Because the hull holds it in, the pressure inside rises, and the temperature of the water rises with it, well above the 100 °C at which it would boil in an open pan. The hot, wet starch softens and gelatinises under these conditions. At a kernel temperature of about 180 °C the pressure, several times that of the atmosphere, bursts the hull. The sudden drop in pressure lets the superheated water flash into steam, which expands and blows the softened starch into a foam of thin-walled bubbles; in the open air the foam cools and dries at once into a rigid, crisp structure. A good kernel expands to some thirty or forty times its volume.

Everything therefore depends on the hull and the water. Ordinary sweet corn and the maize used for polenta have thinner, more porous hulls that let the steam escape gradually, and they parch rather than pop. Popcorn that has dried out in storage holds too little water to build enough pressure, and many of its kernels stay whole; kernels with a damaged hull leak steam and do the same. Heat matters as well. Heated too slowly, the kernels lose water through the hull before the pressure builds, and they pop small and tough or not at all; heated too fiercely, the outside scorches before the inside is ready.

## A short history

Maize was domesticated in Mexico, and popping is among the oldest ways of eating it. Popped maize has been found at archaeological sites in coastal Peru dated to several thousand years ago, and popcorn was eaten across the Americas long before Europeans arrived. It became a popular snack in the United States in the nineteenth century, sold from steam-powered street carts once a machine for popping it in quantity had been built, and in the twentieth century it became the food of the cinema. Microwave popcorn, sold in bags with fat and salt sealed in, followed with the domestic microwave oven in the 1980s. In Australia popcorn is eaten both salted and sweet, and caramel and honey-coated popcorn are old show and fair foods.

## Choosing

Popping corn is sold in Australian supermarkets as popcorn kernels or popping corn, usually yellow, sometimes white. Two shapes of popped corn come from different varieties. *Butterfly* or *snowflake* popcorn, the common kind, pops into an irregular shape with fragile wings and is tender to eat. *Mushroom* popcorn pops into a dense round ball that does not break when it is tossed in caramel or chocolate, and is sold for coating. Kernels are best bought where they sell quickly and kept in an airtight jar in the cupboard, not the refrigerator, which dries them. Kernels that have dried out can sometimes be revived by sealing them in a jar with a teaspoon of water for each cup and leaving them for a few days, shaking now and then. About 100 g of kernels, half a cup, makes roughly 12 cups of popped corn.

## The gear

A heavy saucepan of 4 to 5 litres with a lid, or a large heavy pot such as a Dutch oven, pops corn as well as any machine; its weight spreads the heat and keeps the kernels on the base from scorching, and setting the lid slightly ajar lets steam out so that the popped corn stays crisp. A hot-air popper, which pops kernels in a stream of hot air without fat, does that one job and no other, and is not worth the cupboard space for occasional popcorn. Corn also pops well in a microwave oven in a plain paper bag with the top folded over twice, without the fats and flavourings of the bought bags. A large bowl for tossing and a wide spatula for spreading coated popcorn complete what is needed.

## Method

1. Heat a thin layer of oil in a heavy pan over a medium-high heat with three or four kernels in it.
2. When those kernels pop, the oil is hot enough. Add the rest in a single layer, cover the pan and take it off the heat for 30 seconds, so that all the kernels come up to nearly the same temperature before any of them pops.
3. Return the pan to the heat, with the lid slightly ajar. Shake the pan gently from time to time as the kernels pop.
4. When the popping slows to two or three seconds between pops, take the pan off the heat and tip the popcorn at once into a large bowl, so that the hot pan does not scorch it.
5. Season while it is still hot, so that salt or melted butter clings.

## Common faults

Many unpopped kernels, the *old maids*, come from kernels that have dried out, from too slow a heat or from a pan taken off the heat too soon. Popcorn that is chewy rather than crisp was steamed in its own vapour under a tightly closed lid, or left to stand in the covered pan. Scorched popcorn with a burnt smell was cooked over too fierce a heat or left in the pan after popping. Butter added at the start burns before the corn pops; it is melted separately and poured over afterwards, and clarified butter, without its milk solids, soaks the popcorn less.`,
    sources: [MCGEE_SEEDS, { work: "larousse" }],
    related: ["sweet-corn", "polenta", "other-grains", "starch", "water-in-cooking", "caramelisation"],
    practice: [
      {
        name: "Stovetop popcorn with butter and salt",
        serves: 4,
        shows:
          "The method plainly. The test kernels judge the heat of the oil, the half-minute off the heat lets the rest come up to temperature together, and the lid set ajar lets the steam escape so that the popcorn stays crisp.",
        ingredients: ["3 tbsp vegetable oil", "½ cup popcorn kernels", "40 g butter", "¾ tsp fine salt"],
        steps: [
          "Put the oil and three kernels in a heavy 4 to 5 litre saucepan over a medium-high heat and cover it.",
          "When the three kernels pop, add the rest in an even layer, cover the pan, take it off the heat and count 30 seconds.",
          "Return the pan to the heat with the lid slightly ajar. The kernels will begin popping within a minute and then all at once; shake the pan gently every so often.",
          "When the popping slows to two or three seconds between pops, after about 2 to 3 minutes, tip the popcorn into a large bowl.",
          "Melt the butter in the empty pan, pour it over the popcorn and toss, sprinkling over the salt as you go. Serve at once.",
        ],
      },
      {
        name: "Caramel popcorn",
        serves: 8,
        shows:
          "Popcorn as the base for a sugar coating. Bicarbonate of soda stirred into the hot caramel releases carbon dioxide and lightens it, so that it coats thinly and bakes to a brittle shell rather than setting hard.",
        ingredients: [
          "½ cup popcorn kernels",
          "3 tbsp vegetable oil",
          "100 g butter",
          "200 g brown sugar",
          "80 ml golden syrup",
          "½ tsp salt",
          "½ tsp bicarbonate of soda",
          "100 g roasted peanuts",
        ],
        steps: [
          "Pop the kernels in the oil as for stovetop popcorn, tip the popcorn into a very large heatproof bowl and pick out any unpopped kernels. Add the peanuts.",
          "Heat the oven to 120 °C (100 °C fan) and line two baking trays with baking paper.",
          "Melt the butter in a saucepan over a medium heat with the brown sugar, golden syrup and salt, stirring until the sugar has dissolved. Bring to the boil and boil without stirring for 4 minutes.",
          "Take the pan off the heat and stir in the bicarbonate of soda. The caramel will foam up and turn paler. Pour it at once over the popcorn and fold with a spatula until evenly coated.",
          "Spread the popcorn over the trays and bake for 45 minutes, stirring every 15 minutes, until the coating is dry and glossy. Leave to cool completely on the trays, where it crisps, then break it up and store it in an airtight container.",
        ],
      },
    ],
  },
];
