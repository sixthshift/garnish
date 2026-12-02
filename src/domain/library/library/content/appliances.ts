import type { Entry } from "../entry";

const MCGEE_14 = { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" } as const;

export const appliances: readonly Entry[] = [
  {
    slug: "slow-cooker",
    kind: "equipment",
    name: "Slow cooker",
    summary: "An electric pot of glazed stoneware in a heated housing, which brings food slowly to a gentle simmer and holds it there for many hours.",
    body: `A slow cooker is a heavy stoneware or ceramic bowl, glazed inside, set in a metal housing that holds a low-powered electric element around its sides and base. A glass or ceramic lid sits loosely on top. The element draws far less power than a stove burner, often 150 to 300 watts, and the thick stoneware takes up and passes on that heat slowly, so the contents rise in temperature over several hours rather than minutes. The appliance is often called by the trade name Crock-Pot, under which the first popular model was sold in the United States in the early 1970s.

## Low and high

Most slow cookers have two cooking settings, usually labelled low and high, and many add a warm setting. The settings do not hold the food at two fixed temperatures. Each supplies heat at a different rate, and on either setting a full pot eventually comes to just below or at a simmer, roughly 90 to 100 °C at the surface of the liquid. The difference lies in how quickly it gets there. On high a pot reaches that point in three to four hours; on low it takes about twice as long. Makers' figures for the settings differ from brand to brand, and older and newer models of one brand may differ too, so a recipe's times are a guide to be checked against the cook's own appliance. The warm setting is intended to keep cooked food hot for serving and is not a cooking setting.

As a rule, a recipe that takes eight hours on low will take four to five on high. Low is preferred for tough cuts, since the longer time spent between about 60 and 90 °C gives collagen time to convert to gelatine while the muscle fibres lose less of their moisture.

## What it suits

The slow cooker is in effect a self-regulating braising pot, and it suits the same foods as braising and stewing: shin, chuck, brisket, lamb shoulder and shanks, pork shoulder and belly, chicken thighs and drumsticks, and dried legumes that have been properly prepared. It suits dishes that are improved by long cooking and that tolerate an imprecise finish.

It is less suited to lean, tender cuts such as breast, loin and fillet, which have no collagen to soften and dry out long before the end of the cooking time. Because the lid traps nearly all the steam, the liquid does not reduce, and vegetables and meat give up their own water into it. Slow-cooker recipes use much less liquid than a stove-top braise, and a sauce often needs reducing in a pan, or thickening, once the cooking is done. Nothing browns at the temperatures the pot reaches, so meat and aromatics that are wanted browned are seared in a pan first; the fond left in the pan is deglazed and added to the pot. Dairy, delicate herbs, peas and leafy greens are added near the end.

## A short history

The idea is far older than the appliance. The Jewish *cholent* and the North African *dafina*, set to cook before the Sabbath began and eaten the next day, were left overnight in the cooling oven of the town baker or in the embers of the hearth. During both world wars British households were encouraged to save fuel with the *haybox*, an insulated box in which a pot brought to the boil went on cooking in its own retained heat. The electric slow cooker descends from a bean cooker patented in the United States by Irving Naxon in 1940, which a manufacturer bought and relaunched in 1971 as the Crock-Pot. Its success in the 1970s followed the growing number of households in which no one was at home during the day: the pot could be filled in the morning and the meal was ready in the evening.

## Dried kidney beans

Raw red kidney beans contain a lectin, *phytohaemagglutinin*, which causes severe vomiting and diarrhoea within a few hours of eating as few as four or five raw or undercooked beans. Boiling destroys it. Gentle heating does not, and may make matters worse: the US Food and Drug Administration's handbook of foodborne toxins reports that heating the beans to 80 °C can raise their toxicity as much as fivefold, so that they are more toxic than raw, and the contents of a slow cooker may not pass that temperature for hours, or at all in places. Dried red kidney beans are soaked and then boiled hard in fresh water for at least ten minutes before they go into a slow cooker; some food authorities advise thirty. Other dried beans contain the lectin in smaller amounts, and the same precaution is sensible for all of them. Canned beans have already been cooked and are safe.

## Food safety

Bacteria multiply most rapidly between 5 and 60 °C, the range FSANZ calls the temperature danger zone, and a slow cooker heats food through it more slowly than any other method. A well-filled pot on a sound appliance passes through quickly enough to be safe, but several practices widen the margin. Meat and poultry should be fully thawed before they go in, since a frozen block can keep the centre of the pot in the danger zone for hours. The pot should be filled between half and two-thirds full, as most makers advise; a nearly empty pot overheats and a brimming one heats too slowly. The lid is kept on, because each lifting lets out heat that takes the pot a long time to recover. Large whole pieces, such as a whole chicken, are better cut into portions.

Leftovers are not cooled in the stoneware, which holds its heat for hours. They are transferred to shallow containers and refrigerated. Cold leftovers should be reheated on the stove or in a microwave until steaming hot and only then, if wanted, held in the slow cooker on warm.

## Choosing one

A cooker of 5 to 6 litres suits a household of four to six; since the pot works best between half and two-thirds full, one much larger than the usual quantity is a poor choice. An oval pot takes lamb shanks, a pork shoulder or a piece of brisket better than a round one. Some cookers have an insert of metal rather than stoneware that can go on the stove for browning, which saves a pan; a timer that switches the cooker to warm at the end of cooking is useful for a household that is out all day.

The slow cooker does one job, and a heavy lidded pot in an oven at about 120 to 140 °C does the same job equally well and browns and reduces in the same vessel. What the slow cooker offers is the ability to be left unattended while the household is out, at a fraction of an oven's power. It earns its place in a kitchen whose cooks are away during the day, and less clearly in one where someone is at home. An electric multi-cooker includes a slow-cooking setting and may serve instead.

## Care

The stoneware insert cracks under sudden changes of temperature, so a hot insert is not put into cold water or onto a cold stone bench, and a cold one from the refrigerator is not put into a preheated base. Most inserts are dishwasher safe; the base holds the electrics and is only wiped clean.`,
    sources: [{ work: "fsanz" }, { work: "food-lab" }, MCGEE_14],
    related: ["braising", "slow-cooking-tough-cuts", "the-temperature-danger-zone", "legumes", "pressure-cooker", "stewing"],
    practice: [
      {
        name: "Lamb shanks with tomato and rosemary",
        serves: 4,
        shows:
          "The slow cooker used as it works best: on a cut rich in collagen, with the browning done in a pan beforehand, little liquid in the pot, and the sauce reduced afterwards.",
        ingredients: [
          "4 lamb shanks, about 400 g each",
          "2 tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "2 carrots, diced",
          "3 cloves garlic, crushed",
          "2 tbsp tomato paste",
          "250 ml dry red wine",
          "400 g tinned crushed tomatoes",
          "2 sprigs rosemary",
        ],
        steps: [
          "Salt the shanks. Heat the oil in a heavy frying pan over a medium-high heat and brown the shanks well on all sides, about 10 minutes, then put them in the slow cooker.",
          "Lower the heat to medium and cook the onion and carrots in the pan for 8 minutes, until soft. Add the garlic and tomato paste and stir for a minute.",
          "Pour in the wine, scrape up the browned residue and boil until it has reduced by half. Tip everything into the slow cooker with the tomatoes and rosemary. The liquid will come only partway up the shanks, which is enough, since nothing evaporates in the cooker.",
          "Cover and cook on low for 8 hours, without lifting the lid, until the meat is very tender and coming away from the bone.",
          "Lift the shanks out and keep them warm. Skim the fat from the liquid, pour it into a wide pan and boil it for 10 to 15 minutes, until it has reduced to a sauce. Taste for salt and pour it over the shanks.",
        ],
      },
    ],
  },
  {
    slug: "air-fryer",
    kind: "equipment",
    name: "Air fryer",
    summary: "A small benchtop convection oven with a powerful fan and a perforated basket, which crisps food by blowing very hot air around it.",
    body: `Despite its name, an air fryer is a compact convection oven: an electric element in the roof of a small chamber, with a fan above or beside it that drives air past the element and down over food sitting in a perforated basket or on a rack. The name was a marketing choice, made because the appliance gives some foods a crisp, browned surface of the kind associated with frying while using little or no oil. Most domestic models hold between about 3 and 7 litres and reach a maximum of around 200 °C, some a little higher. Larger designs with a door and several shelves are closer still to a conventional benchtop oven.

## How it cooks

Air carries heat poorly, and still air around a piece of food forms a cool, moist boundary layer that slows heat transfer further. Moving air strips that layer away, so that hot air reaches the surface directly and moisture leaving the food is carried off. A fan-forced oven cooks faster and browns more than a conventional one at the same setting for this reason, and the air fryer takes the principle further. Its chamber is small, so a given element heats it quickly, and the fan is close to the food and moves air at high speed. The perforated basket lets air reach the underside as well as the top. The surface of the food dries and its temperature rises above 100 °C, where browning by the Maillard reaction proceeds quickly.

Deep-frying works differently. Hot oil transfers heat many times more efficiently than air, and it cooks the surface of a battered or crumbed food in moments, dehydrating the coating into a crisp shell while the inside steams. An air fryer cannot reproduce a wet batter, which simply drips through the basket or sets as a pale skin, and it gives crumbed foods a drier, less even crust than oil does unless they are sprayed or tossed with a little fat.

## What it does well

The air fryer is at its best with foods that are already fatty or lightly oiled and that are wanted crisp outside: chicken wings and thighs with their skin, which render their own fat, potato chips and wedges tossed in a spoonful of oil, roast vegetables in small pieces, and the many frozen products, such as oven chips and crumbed fish, which are par-fried in manufacture and need only reheating and crisping. It reheats leftover chips, pizza and pastry far better than a microwave, restoring crispness rather than softening it. Because it preheats in two or three minutes and heats only a small space, it is economical for small quantities.

## What it does badly

Its capacity is its main limitation. Food must lie in a single layer, or close to it, for the air to reach every surface; a crowded basket steams instead of crisping, and cooking for a family means several batches. It cannot hold liquid, so it does not braise or make a sauce. Large joints and whole birds brown on top before they cook through, and the top of a cake or loaf browns long before the centre is set. Light foods such as leafy greens or a loose sheet of baking paper are lifted by the fan into the element. Its maximum temperature is lower than that of a hot oven or a grill, and it does not char.

## Use

Times and temperatures for a conventional oven convert roughly by lowering the temperature by about 20 °C and reducing the time by a fifth to a quarter, but every model behaves differently and food should be judged by colour and internal temperature. The basket is shaken or the food turned halfway through cooking. A thin coat of oil on the food, rather than in the basket, gives the most even browning. Aerosol cooking sprays can damage the non-stick coating of some baskets; a pastry brush or a pump spray of plain oil is gentler. Fat that collects beneath the basket can smoke if left from one batch to the next, and the drawer is emptied and washed after each use.`,
    sources: [MCGEE_14, { work: "modernist" }, { work: "food-lab" }],
    related: ["ovens", "deep-frying", "roasting-vegetables", "maillard-reaction", "browning"],
  },
  {
    slug: "microwave-oven",
    kind: "equipment",
    name: "Microwave oven",
    summary:
      "An oven that heats food by passing microwave radiation through it, which sets water molecules moving and warms the food from within its outer few centimetres.",
    body: `A microwave oven heats food by a means unlike any other in the kitchen. A device called a *magnetron* produces electromagnetic radiation at a frequency of 2.45 gigahertz, a wavelength of about 12 centimetres, and a metal guide channels it into a metal box whose walls reflect it back and forth through the food. Neither the air nor the walls of the oven are heated directly; the energy is absorbed in the food itself.

## How it heats

Water molecules are *polar*: one end carries a slight positive charge and the other a slight negative. The electric field of the microwaves reverses direction billions of times a second, and the water molecules in the food rotate to follow it, jostling their neighbours as they do. That agitation is heat. Salts dissolved in the water add to the effect, while fats and sugars absorb less strongly but heat readily because of their lower specific heat. Ice absorbs microwaves poorly, since its molecules are held fixed in a crystal and cannot turn freely.

Microwaves do not cook food from the inside out, a common belief. They penetrate only one to three centimetres into most foods, losing energy as they go, and heat within that outer layer directly. The interior of anything thicker is warmed by conduction from the outer layer, as in any other method, though the outer layer is much deeper than the thin surface heated by a pan or an oven.

## Uneven heating and standing time

Because the radiation forms a pattern of strong and weak regions inside the box, the energy reaching a stationary piece of food varies from place to place, producing hot and cold spots a few centimetres apart. The turntable carries the food through that pattern to average it out, but does not remove it. Corners and edges of a dish heat fastest, since they receive radiation from more than one side, and food in a ring heats more evenly than food in a mound. Thawing is uneven for a related reason: as soon as one patch melts, its liquid water absorbs far more strongly than the surrounding ice, and it begins to cook while the rest stays frozen. The defrost setting deals with this by switching the magnetron on and off, allowing heat to spread by conduction between bursts.

The *power level* on most ovens works the same way. A setting of 50 per cent does not run the magnetron at half strength but turns it on and off for equal periods.

Recipes and packaging specify a *standing time*, a few minutes after the oven stops, during which heat continues to spread from the hotter to the cooler parts of the food. Stirring halfway through reheating, and again before serving, does the same job more quickly. Standing time is part of the cooking and is not to be skipped when food is being heated to a safe temperature.

## What it is good for

The microwave is quick and efficient for heating water-rich food and for small quantities. It reheats soups, stews, rice and leftovers; steams vegetables in a covered dish with a spoonful of water, preserving their colour and many of their water-soluble vitamins because so little water and time are used; melts butter and chocolate in short bursts; softens brown sugar; and cooks fish and some custards gently. It cannot brown or crisp, since the surface of food in it stays moist and near 100 °C, and it toughens bread and pastry, which go leathery and then stale quickly as they cool.

## Containers

Metal reflects microwaves. A smooth metal container shields its contents, and thin or pointed metal, such as foil edges, the gilding on china and twist ties, can concentrate the field and spark. Glass, ceramics and most plastics sold as microwave safe let the radiation pass. Plastics not made for the purpose can soften, and some may pass chemicals into fatty or hot food, so only containers and wraps labelled as suitable for the microwave are used, and cling wrap is kept from touching the food. A container that comes out hotter than the food in it is absorbing the energy itself and is not suitable.

## Safety

Water heated in a smooth, clean cup can rise above its boiling point without forming bubbles, and boil up violently when disturbed or when sugar or coffee is added. A wooden or microwave-safe stirrer left in the cup, or a pause before taking it out, prevents this. Eggs in their shells, whole potatoes and sausages build up steam and can burst unless they are pierced. Because heating is uneven, reheated food should be stirred and heated until it is steaming hot all the way through, which the Food Safety Information Council puts at 75 °C at the centre. Hot spots in liquid can scald, and food or drink for a baby should be stirred well and tested before it is given.`,
    sources: [MCGEE_14, { work: "modernist" }, { work: "fsanz" }],
    related: ["water-in-cooking", "what-heat-does", "thawing", "cooling-and-storing-leftovers", "steaming"],
  },
  {
    slug: "food-processor-and-blender",
    kind: "equipment",
    name: "Food processor and blender",
    summary:
      "Electric machines that chop, purée and emulsify with fast-turning blades, the processor in a wide bowl for chopping and the blender in a tall jug for liquids.",
    body: `A food processor and a blender both use a blade turned at high speed by a motor in the base, and they overlap in some tasks, but they are built for different work and one is a poor substitute for the other. The stick blender, a third machine, does part of the blender's work in the cook's own pot.

## The food processor

A food processor has a wide, flat-bottomed bowl, a lid with a feed tube, and an S-shaped blade with two sharp arms set at different heights, which sits low in the bowl on a central spindle. The blade turns at a moderate speed, typically 1,500 to 2,000 revolutions a minute, and cuts what it strikes; the wide bowl lets food fall back into its path. Short pulses chop, a few seconds at a time, and a longer run reduces food to a paste. Discs fitted at the top of the spindle slice and grate food pushed down the feed tube, much faster than by hand, and some machines add discs for julienne, or a plastic blade for dough.

The processor suits work that is too dry or too thick for a blender: chopping onions, nuts and breadcrumbs, making pesto, hummus and pastes, cutting butter into flour for pastry, kneading small batches of dough, and slicing or grating large quantities of vegetables or cheese. It chops unevenly compared with a knife, since pieces near the blade are cut many times while those above are not, and it bruises onions and herbs, which turn watery and sharper in flavour. It purées soups and thin liquids less smoothly than a blender, and liquid filled above the top of the central post leaks out.

## The blender

A blender has a tall, narrow jug with blades at the bottom. The blades turn much faster, commonly 20,000 revolutions a minute or more in a high-powered machine, and the shape of the jug pulls liquid down into them and throws it up the sides in a vortex, so that everything passes through the blades again and again. This makes it the better tool for anything with plenty of liquid: smooth soups and sauces, smoothies, batters, and emulsions such as a vinaigrette or a mayonnaise made in quantity. High-powered blenders, which may draw 1,000 to 1,500 watts, break down fibrous vegetables, seeds and nuts to a fine purée, and can heat their contents by friction alone.

A blender handles thick or dry mixtures badly. Without enough liquid to keep the vortex moving, the mixture forms a cavity around the blades and stops turning over; a tamper, supplied with some machines, pushes it back down. Hot liquids expand as the blades start and can force the lid off, scalding the cook. The jug is filled no more than half full with hot liquid, the small cap in the lid removed and covered with a folded tea towel to let steam escape, and the motor started on its lowest speed.

## The stick blender

A stick blender, also called an immersion or hand blender, has a short shrouded blade at the end of a wand with the motor in the handle. It is used directly in the saucepan or a tall beaker, so a soup is puréed without being transferred in batches, and it makes mayonnaise in under a minute in a narrow container that holds the egg and oil close to the blade. It is less powerful than a jug blender and gives a coarser purée. It is used with the blade fully submerged, to avoid splashing, and unplugged before the blade is cleaned.

## Choosing and using

For a household that makes one choice, the food processor covers more of the preparation of a meal, and a stick blender covers most of what is otherwise left to the blender. A blender is worth having for smoothies, very smooth soups and sauces, and the grinding of spices, nuts and seeds. Blades of every kind are sharp enough to cut badly and are washed separately, not left in a sink of soapy water.`,
    sources: [{ work: "food-lab" }, { work: "modernist" }, { work: "pro-chef" }],
    related: ["mayonnaise-and-aioli", "emulsions", "soups", "pastry", "mortar-and-pestle"],
  },
  {
    slug: "stand-mixer",
    kind: "equipment",
    name: "Stand mixer",
    summary:
      "A heavy electric mixer with a bowl and interchangeable beaters, used for creaming, whisking and kneading in quantities and for times beyond the hand.",
    body: `A stand mixer holds its bowl in a heavy base and drives a beater, a whisk or a dough hook from a motor in a head or column above it. The head of the most familiar domestic design tilts back to release the beater; in the other, the bowl is raised to the beater on a lever. Most domestic machines use *planetary* action, in which the beater turns on its own axis while also travelling round the bowl, so that it reaches every part of the mixture without the bowl itself turning. A few designs turn the bowl instead, under a fixed beater. Bowls range from about 4 to 7 litres.

## The attachments

Three attachments come with almost every machine, and each suits a different kind of mixing.

The *flat beater*, sometimes called a paddle, is a flat frame that pushes through the mixture and folds it over. It is used for creaming butter and sugar, beating cake batters and biscuit doughs, mashing, and mixing fillings. In creaming, the sharp edges of the sugar crystals cut tiny pockets of air into the plastic butter, and the beater's continued folding divides and multiplies them, which is what gives a butter cake its fine, even crumb.

The *whisk*, or balloon whisk, has many thin wires that cut through a liquid and draw air into it. It is used to whip egg whites, cream and sponge mixtures. A stand mixer whisks egg whites far faster than a cook can by hand, and so can overshoot the stiff peak and leave them grainy and weeping; the speed is reduced as they near the stage wanted.

The *dough hook* is a curved or spiral bar that pushes dough against the side of the bowl and folds it, kneading in the same way as the hands. It develops gluten in bread dough in about eight to ten minutes at a low speed, against ten to fifteen minutes of hand kneading. Small quantities of dough do not reach the hook and simply ride round on it, so each machine has a minimum as well as a maximum load. Stiff doughs, such as bagel dough, strain small motors.

Many machines also have a power outlet at the front for accessories, such as a pasta roller, a mincer and a slicer.

## Speeds

Speeds are usually numbered, from a slow stir to a fast whip. Dry ingredients are added on the lowest speed so that flour is not thrown from the bowl, and dough is kneaded on a low speed, as most makers specify, to spare the motor and gearing. Creaming is done at a medium speed. High speeds are used almost only with the whisk.

## When hand mixing is better

The machine is at its best with long, laborious work: creaming large quantities, whipping meringue, and kneading enriched doughs such as brioche, which are too sticky and slack to knead comfortably by hand. It is not better for everything. Recipes that depend on minimal mixing, such as muffins, scones, pancake batter and shortcrust pastry, are easily overworked by a machine, since even a few seconds too long develops gluten and toughens them; these are mixed by hand or with a spoon until just combined. Folding beaten egg white or whipped cream into a heavier mixture is done by hand with a spatula, to keep the air in. Small quantities, such as a single egg white, sit below the reach of the whisk. A hand-held electric mixer, lighter and cheaper, does most whisking and creaming as well, though not kneading.

## Care

The bowl and attachments are washed after use; many are dishwasher safe, but burnished aluminium beaters darken in a dishwasher and are washed by hand. The gap between the beater and the bottom of the bowl can be adjusted on most machines, and should be set so that the beater just clears the bowl.`,
    sources: [{ work: "bakewise" }, { work: "pro-chef" }, { work: "hamelman" }],
    related: ["cake-methods", "meringue", "making-bread", "gluten", "food-processor-and-blender"],
  },
  {
    slug: "mortar-and-pestle",
    kind: "equipment",
    name: "Mortar and pestle",
    summary: "A heavy bowl and a club for crushing and grinding by hand, used for spices, pastes and dressings since before recorded history.",
    body: `A mortar is a heavy bowl, and the pestle the club or rod used in it to crush, pound and grind. The pair is among the oldest tools of the kitchen, and versions of it are found in almost every cuisine. In Australian kitchens the most common is a heavy granite set from Thailand, but there are several distinct traditions, and the shape and material of each suit the work it was made for.

## Kinds

The *granite* mortar of Thailand and Southeast Asia, the *krok*, is deep, thick-walled and heavy, with a heavy granite pestle. Its weight keeps it still on the bench, and its deep bowl keeps the ingredients from flying out as they are pounded. It is made for curry pastes, sambals and the grinding of dried spices, and it is the best all-purpose mortar for a household that has one. Marble and other hard stone mortars are similar.

The Thai and Lao *clay* mortar, tall and narrow, is used with a wooden pestle for green papaya salad. Here the pestle is used to bruise and toss the papaya and dressing together rather than to grind, and a granite mortar would pulverise the shreds.

The Mexican *molcajete*, of rough, porous volcanic basalt on three short legs, grinds chillies, garlic and tomatoes for salsas and guacamole. A new molcajete sheds grit and is seasoned before use by grinding raw rice in it repeatedly until the rice stays white.

The Japanese *suribachi* is a ceramic bowl with a pattern of fine ridges glazed into its inside, used with a wooden pestle, the *surikogi*. The ridges hold and grate sesame seeds, which are ground to a paste for dressings, and the bowl is suited to grinding small seeds and to mixing pastes such as miso.

Wooden mortars, of olive wood in the Mediterranean and of other hardwoods elsewhere, are lighter and gentler, and suit pesto, garlic and herbs. Wood absorbs flavours and oils, and is best kept for one purpose.

## Pounding and blending

A pestle crushes; a blade cuts. When garlic, lemongrass, chillies or basil are pounded, their cells are crushed and torn open, releasing their oils, juices and aromatic compounds together into a cohesive paste. A blade slices cleanly through cells, and much of what is in them stays inside; to make a paste in a food processor, liquid must usually be added so that the blades can work, which dilutes the result, and the texture is a uniform purée of small pieces rather than a paste. Cooks of Thai and Italian food generally hold that pastes and pestos made by pounding have a fuller, more rounded flavour and a better texture. The evidence for the flavour is chiefly the judgement of experienced cooks, but the difference in structure is real and visible.

The mortar also allows a small quantity to be ground fresh, which matters with spices, whose aroma begins to fade as soon as they are ground. Whole spices are most easily ground after toasting and cooling. Fibrous ingredients, such as lemongrass and galangal, are sliced thinly across the grain first.

## Use

Hard, dry ingredients go in first and are ground before softer and wetter ones are added: salt and dried spices, then the fibrous aromatics, then garlic and shallots, then herbs and any liquid. Salt or coarse sugar acts as an abrasive and speeds the work. Pounding is done with a firm downward stroke, and grinding with a circular motion pressing the pestle against the wall. The mortar is set on a folded damp cloth to keep it from moving and to soften the noise.

## Care

Stone mortars are washed with hot water and a brush and left to dry; detergent can be used on granite but is avoided on porous basalt and wood, which take up its flavour. Strong smells left by garlic or shrimp paste are removed by grinding a handful of raw rice and discarding it.`,
    sources: [{ work: "tsuji" }, MCGEE_14, { work: "pro-chef" }],
    related: ["toasting-and-blooming-spices", "spices", "food-processor-and-blender", "herbs", "mayonnaise-and-aioli"],
    practice: [
      {
        name: "Pesto pounded in a mortar",
        serves: 4,
        shows:
          "Pounding rather than cutting. The basil is crushed rather than sliced, so its oils are released into the paste, and the order of the ingredients, the hard and dry before the soft and wet, follows the method of the mortar.",
        ingredients: [
          "1 clove garlic",
          "1/2 tsp coarse salt",
          "30 g pine nuts",
          "60 g basil leaves",
          "30 g parmesan, finely grated",
          "20 g pecorino, finely grated",
          "80 ml extra virgin olive oil",
          "400 g trofie or linguine",
        ],
        steps: [
          "Set a granite or marble mortar on a folded damp cloth. Pound the garlic with the salt to a smooth paste; the salt acts as an abrasive.",
          "Add the pine nuts and pound them into the garlic until they are a coarse, oily paste.",
          "Add the basil a handful at a time, crushing it against the wall of the mortar with a circular grinding motion rather than pounding it, until it has broken down into a bright green paste before adding the next.",
          "Stir in the two cheeses, then the oil in a thin stream, stirring with the pestle, until the pesto is loose and glossy.",
          "Cook the pasta in well-salted water, drain it, keeping a cup of the water, and toss it with the pesto off the heat, loosening it with a little of the water. Heat darkens pesto and dulls its flavour, so it is never cooked.",
        ],
      },
    ],
  },
  {
    slug: "chopping-boards",
    kind: "equipment",
    name: "Chopping boards",
    summary: "The surfaces on which food is cut, of wood, plastic or composite, chosen for how they treat a knife and how they are cleaned.",
    body: `A chopping board protects both the bench and the knife, and it is the surface that touches more of a cook's food than any other. The choice of material affects how quickly a knife dulls, how the board is cleaned, and how long it lasts. A household usually needs at least two boards, and most cooks find one large board more useful than several small ones, since food pushed to the edge of a small board falls off it.

## Wood

Wooden boards are made either as *edge grain*, in which long strips of timber are glued side by side so the knife cuts along the length of the fibres, or as *end grain*, in which short blocks are set on end in a chequerboard so that the knife falls between the fibres. End grain is the kinder to a knife, since the fibres part around the edge and close up after it, and it shows cut marks least, but it is heavier, dearer, and more prone to splitting if it is left wet. Close-grained hardwoods such as maple, beech, walnut and cherry make the best boards; in Australia, boards of Tasmanian oak, blackwood and camphor laurel are common. Very hard or open-grained timbers are less suitable.

## Plastic and other materials

Plastic boards, usually of polyethylene or polypropylene, are light, cheap and dishwasher safe, and they come in colours that allow boards to be kept for particular foods. They are gentle on knives, though less so than good timber, and they become deeply scored with use. Rubber composite boards, used in many professional kitchens, are heavy and kind to edges. Glass, marble, slate and steel boards are hard on knives and blunt them in a few strokes, and the knife skids on them; they serve for presenting food, not for cutting it.

## The hygiene evidence

It was long held that plastic boards were more hygienic than wood, and many health authorities once recommended them for that reason. The evidence is more mixed. Work by Dean Cliver and Nese Ak at the University of Wisconsin–Madison, published in 1993, found that bacteria applied to new and used wooden boards became much harder to recover within minutes, apparently drawn into the wood by capillary action, where they did not multiply and largely died. Bacteria on plastic boards, particularly scored ones, remained recoverable and could survive cleaning in the knife grooves. Later studies have not settled the matter: some found wood comparable or better, others showed that bacteria within wood can sometimes be brought back to the surface. What is agreed is that a board of either material must be cleaned properly after raw meat, that a plastic board's advantage lies in going through a dishwasher, which cleans it very effectively, and that a board of either material scored with deep cuts is harder to clean and should be replaced.

## Raw meat and ready-to-eat food

FSANZ advises using one board and knife for raw meat, poultry and seafood, and another for food that will be eaten without further cooking, such as salad, bread, fruit and cooked meat. Many households keep a plastic board, often of a distinctive colour, for raw meat, so that it can go into the dishwasher, and a wooden board for everything else. Where only one board is in use, vegetables and ready-to-eat foods are cut first and raw meat last, and the board is then washed thoroughly in hot, soapy water. A board with a groove around its edge holds the juices of carved meat.

## Care

A damp cloth or a non-slip mat under a board stops it from sliding, which is a matter of safety as much as convenience. Wooden boards are washed in hot soapy water, rinsed, and stood on edge to dry so that both faces dry evenly; they are never soaked or put in the dishwasher, which will warp and crack them. They are oiled when they begin to look dry with a food-grade mineral oil, or with a board oil or cream containing beeswax; cooking oils such as olive oil can turn rancid in the wood. Smells are lifted by scrubbing with coarse salt and half a lemon. Plastic boards are washed by hand or in the dishwasher and replaced when they are deeply grooved or warped.`,
    sources: [{ work: "fsanz" }, { work: "food-lab" }, { work: "pro-chef" }],
    related: ["cross-contamination", "knives", "holding-and-using-a-knife", "sharpening-and-honing", "mise-en-place"],
  },
  {
    slug: "rice-cooker",
    kind: "equipment",
    name: "Rice cooker",
    summary: "An electric pot that boils rice in a measured quantity of water and switches itself off, or to a warm setting, when the water has been absorbed.",
    body: `The automatic electric rice cooker was developed in Japan in the 1950s and is now the usual way of cooking rice in households across East and Southeast Asia, and in many Australian ones. It consists of a removable inner pan, usually aluminium with a non-stick coating, sitting on a heating plate in an insulated housing, with a lid that closes over it. Its value is that it cooks rice by the absorption method without supervision, stops at the right moment, and keeps the rice warm afterwards.

## How it knows the rice is done

In the absorption method, rice is cooked in exactly as much water as it will take up and lose as steam. While free water remains in the pan, the temperature at its base cannot rise much above 100 °C, the boiling point of water, because any added heat goes into turning water into steam. Once the last of the free water has been absorbed by the grains or boiled away, the base of the pan, still being heated, begins to rise in temperature quickly.

A simple rice cooker uses that rise as its signal. Beneath the centre of the pan is a spring-loaded sensor containing a magnet, held against a disc of a special alloy that is magnetic at ordinary temperatures but loses its magnetism at a particular temperature, its *Curie point*, chosen to lie a few degrees above 100 °C. The weight of the pan presses the sensor down, and pressing the cook switch brings the magnet into contact with the disc, which holds it there and keeps the heating circuit closed. When the base passes the Curie point, the alloy stops attracting the magnet, the spring pushes it away, and the switch drops to the warm setting with an audible click. The cooker therefore measures no time and no quantity; it responds to the disappearance of free water, whatever the amount of rice.

## Fuzzy-logic and induction models

More elaborate cookers, developed in Japan from the 1980s onwards, replace the mechanical switch with temperature sensors and a microprocessor. They are often called *fuzzy logic* cookers, after the branch of control theory used to make adjustments by degree rather than by simple on and off. Such a cooker follows a programme of several stages: a soaking period at a warm temperature, heating to the boil, a simmer, and a resting period with the heat reduced, adjusting each according to the temperatures it reads and so compensating for the quantity of rice, the starting temperature of the water and errors in measuring. Different programmes suit white, brown, sushi, porridge and mixed rice. *Induction* models heat the whole of the pan, sides included, by electromagnetic induction, rather than from a plate beneath it, and give more even heating; some also cook under slight pressure.

## Use

The rice is washed if it is a kind that benefits from it, and measured with the cup supplied, which in most machines holds 180 millilitres, the traditional Japanese measure called a *gō*, not the 250-millilitre Australian metric cup. Water is added to the line marked inside the pan for that number of cups and kind of rice. After the switch has clicked, the rice is left to rest with the lid closed for ten to fifteen minutes, during which the remaining moisture evens out through the grains, and then fluffed with a paddle.

## Keeping rice warm

Cooked rice holds *Bacillus cereus* spores, which survive cooking and germinate as the rice cools, producing toxins that reheating does not destroy. Rice kept on the warm setting is held above 60 °C, out of the temperature danger zone, and many households keep it there for several hours. It dries, yellows and develops a stale smell over a long hold, and Zojirushi recommends keeping it warm for no more than twelve hours in most of its models. Rice that is not to be eaten from the cooker is cooled quickly and refrigerated, not left in a cooker that has been switched off.`,
    sources: [{ work: "tsuji" }, { work: "modernist" }, { work: "fsanz" }],
    related: ["cooking-rice", "rice", "rice-ratios", "rice-and-bacillus-cereus", "the-temperature-danger-zone"],
  },
];
