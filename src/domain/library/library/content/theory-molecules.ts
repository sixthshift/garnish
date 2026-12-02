import type { Entry } from "../entry";

// Chapter 1, How cooking works: its second half, on the molecules of food and
// what heat, water and air do to them, and on how the result is tasted.

export const theoryMolecules: readonly Entry[] = [
  {
    slug: "browning",
    kind: "essay",
    name: "Browning: the Maillard reaction and caramelisation",
    summary: "The two families of reactions that brown food under dry heat, the conditions each needs and the flavours each produces.",
    body: `Most of the colour and much of the flavour of cooked food come from two groups of chemical reactions. The Maillard reaction takes place between sugars and the amino acids of proteins, and it browns a seared steak, a loaf's crust, roasted coffee and fried onions. Caramelisation is the breakdown of sugar on its own, and it browns a sugar syrup, the cut face of a roasted carrot and the top of a crème brûlée. The two often occur together in the same food, and their products overlap, but they need different conditions and lead to different flavours.

## The Maillard reaction

The reaction is named for the French chemist Louis-Camille Maillard, who described it in 1912. It begins when a reducing sugar, one with a reactive group such as glucose, fructose, lactose or maltose, combines with an amino acid or with the free amino group at the end of a protein chain. The product of that first step is unstable and rearranges, and from there the reaction branches into hundreds of further steps whose products react with one another and with fat and its breakdown products. Sucrose, ordinary table sugar, is not a reducing sugar and takes part only once heat or acid has split it into glucose and fructose.

The end products fall into two broad groups. The first are large, brown, nitrogen-containing polymers called melanoidins, which give the colour but have little taste. The second are small volatile molecules, present in tiny quantities, which carry the aroma. Among them are pyrazines, which smell roasted and nutty; furans and furanones, which smell of caramel and toast; and, where the amino acids contain sulphur, as those of meat do, a range of sulphur compounds that give the savoury, meaty notes of roasted beef or chicken skin. A related reaction, the Strecker degradation, converts amino acids into aldehydes with malty and green aromas. Every food supplies a different mixture of sugars and amino acids and so browns to a recognisably different flavour; the crust of bread and the crust of a steak are the same reaction on different materials.

## Temperature and time

The Maillard reaction proceeds at any temperature, but slowly. At room temperature it takes months, and accounts for the darkening of stored milk powder and the deepening colour of long-aged balsamic vinegar and soy sauce. At the boiling point of water it is perceptible over hours, as in a long-simmered stock or a pot of dulce de leche. It becomes fast enough to brown a food in minutes only above about 140 °C, and it accelerates steeply as the temperature rises further, so searing is done in a pan or oven well above that figure. The reaction has no fixed starting point; the figure of about 140 °C, which some sources give as 140 to 165 °C, is the practical threshold for browning in the time a cook allows, not a chemical boundary.

## The role of water

Water limits browning in two ways. While a surface is wet, its temperature cannot rise much above 100 °C, because the heat arriving at it is spent turning water to steam. Water is also a product of the early Maillard steps, and an abundance of it slows the reaction. A food therefore browns only once its surface has dried, and the cook's measures for drying it, from patting meat dry to leaving space in the pan and timing the salt, are set out in the essay on water in cooking. Boiled and steamed foods do not brown, and food cooked under pressure, at about 120 °C, browns only slowly.

The relationship is not simple, however. A surface that is completely dry browns less readily than one with a little moisture, because the reacting molecules need some water in which to move. In practice the surface of a food in a hot pan passes through the favourable range quickly, and the cook's concern is to remove excess water rather than all of it.

## Acidity and alkalinity

The reaction is faster in alkaline conditions and slower in acidic ones, because an alkali leaves more of the amino groups in their reactive, uncharged form. Cooks use this deliberately. A pinch of bicarbonate of soda added to onions as they fry shortens the time they take to brown to a deep colour and softens them more completely; pretzels are dipped in an alkaline solution before baking to give their dark glossy crust; and a little bicarbonate rubbed on chicken skin or added to a marinade increases browning. Too much leaves a soapy, metallic taste. Conversely, an acidic marinade of wine, vinegar or citrus slows browning, and meat marinated in one is slower to colour in the pan.

## Caramelisation

Caramelisation is what happens to sugars heated without proteins. As the temperature rises the sugar molecules lose water and break apart, and the fragments recombine into several hundred compounds. These include brown polymers responsible for the colour, diacetyl with its buttery aroma, furans with nutty and caramel aromas, maltol with a toasty one, and acids that give caramel a faint sourness. As caramelisation proceeds the sweetness falls, bitterness rises and the colour darkens.

Each sugar caramelises at its own temperature. McGee gives approximate figures of 110 °C for fructose, 160 °C for glucose and sucrose, and 180 °C for maltose, and other sources give somewhat different values, placing sucrose between about 160 and 170 °C. Fructose browns at a markedly lower temperature than the others, and honey and fruit, rich in fructose, darken quickly in the oven. Research at the University of Illinois published in 2011 showed that sucrose does not have a true melting point but decomposes over a range of temperatures, and that held long enough at temperatures well below 160 °C it will begin to caramelise; the figures above are best read as the temperatures at which caramelisation becomes rapid. In a syrup the water must first boil off, and the temperature of a sugar syrup rises only as its water content falls, so a syrup begins to colour only when it is nearly all sugar. Acid and the enzyme invertase split sucrose into glucose and fructose, and a syrup containing them browns at a lower temperature and resists crystallising.

## A short history

Cooks relied on browning long before it was understood. Roasting before a fire, baking bread, toasting grain and roasting coffee all depend on it, and cooks of every period judged the colour of a roast or a loaf by eye. Maillard's work of 1912 was concerned with the chemistry of the body rather than of cooking, and it drew little attention for decades. Its importance to food was recognised in the 1940s, when the browning and stale flavours that developed in dried foods held in storage prompted research into the reaction, and in 1953 the American chemist John Hodge, of the United States Department of Agriculture, published the scheme of its stages that food chemists still use. Caramel belongs to the older craft of the confectioner, who worked syrups through a sequence of named stages judged by dropping a little into cold water, long before a thermometer could measure them.

## Where each occurs in cooking

In most savoury cooking the Maillard reaction is the more important. Meat contains very little free sugar but enough, together with sugars released as the surface heats, to brown readily, and its crust is overwhelmingly a Maillard product. The browned residue in a pan, the fond, is the same chemistry, and it dissolves when the pan is deglazed. Bread crust, roasted nuts and seeds, coffee, cocoa, malt and fried potatoes are Maillard products, as is the colour of milk-rich sauces and doughs, in which lactose and milk proteins react together.

True caramelisation matters most in confectionery and in foods that are rich in sugar and poor in protein. Vegetables such as onions, carrots, parsnips and pumpkin brown by both routes at once, since they contain both sugars and a modest amount of amino acids, and the colour of slowly cooked onions owes more to the Maillard reaction than the common term "caramelised onions" suggests. In the pan the cook seldom needs to tell the two apart, since both want a dry surface, a temperature well above boiling and time.

## Burning and acrylamide

Both reactions continue past the point of good flavour. As browning proceeds, bitter and acrid compounds accumulate and the food finally carbonises, tasting burnt and ashy. The useful range is narrowest for sugar, where the interval between a dark amber caramel and a bitter one can be a matter of seconds, and widest for meat, whose moisture keeps the interior cool.

One Maillard product is of concern for health. Acrylamide forms when the amino acid asparagine reacts with reducing sugars at temperatures above about 120 °C, and it is found chiefly in fried and baked potato products, toast, biscuits and coffee. The International Agency for Research on Cancer classifies it as a probable human carcinogen, on the evidence of animal studies. Food Standards Australia New Zealand and comparable bodies advise cooking starchy foods to a golden rather than a dark brown colour, and not storing potatoes in the refrigerator, where their sugar content rises. Meat and fish produce little acrylamide, since they contain little asparagine and sugar together.`,
    sources: [
      { work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" },
      { work: "modernist" },
      { work: "food-lab" },
      { work: "cookwise" },
      { work: "fsanz" },
    ],
    related: ["maillard-reaction", "caramelisation", "searing", "fond", "roasting-vegetables", "water-in-cooking"],
    practice: [
      {
        name: "Deeply browned onions",
        serves: 6,
        shows:
          "The Maillard reaction and caramelisation together, at the slow pace a vegetable allows. The onions must first lose their water before they can brown, and the brown residue they leave on the pan, dissolved back in with a splash of water, is the same chemistry as a meat fond.",
        ingredients: ["1.2 kg brown onions, halved and thinly sliced", "30 g butter", "1 tbsp olive oil", "1 tsp salt", "water, as needed"],
        steps: [
          "Heat the butter and oil in a wide, heavy pan over a medium heat. Add the onions and the salt, which helps draw out their water, and stir to coat.",
          "Cook for about 15 minutes, stirring occasionally, until the onions have softened and released their liquid and it has mostly evaporated. They will still be pale.",
          "Lower the heat to medium-low and keep cooking, stirring every few minutes, for 30 to 45 minutes more. As a brown film forms on the base of the pan, add 2 tablespoons of water and scrape it up into the onions. Repeat each time the film forms.",
          "Stop when the onions are a deep, even chestnut brown and jammy. They keep for a week in the refrigerator and serve as the base of onion soup, a tart or a sauce. A pinch of bicarbonate of soda added at the start shortens the time considerably and softens them further, at some cost to their texture.",
        ],
      },
    ],
  },
  {
    slug: "proteins-and-heat",
    kind: "essay",
    name: "Proteins and heat",
    summary: "How heat unfolds and binds the proteins of eggs, meat and fish, and the temperatures at which each changes.",
    body: `A protein is a long chain of amino acids folded into a particular shape, held in that shape by weak bonds between different parts of the chain. In a raw egg white the proteins are compact, separate bundles dispersed in water; in raw muscle they are long filaments arranged in orderly bundles. Almost everything that happens to eggs, meat and fish in cooking follows from what heat does to those shapes.

## Denaturing and coagulation

When a protein is heated, its molecules move more vigorously until the weak bonds holding the fold give way and the chain opens out. This change of shape is called denaturing. Heat is the commonest cause, but acid, salt, alcohol, air beaten into a liquid and freezing can all denature proteins: lime juice turns the flesh of fish opaque in ceviche, and whisking firms egg white.

An unfolded protein exposes parts of its chain that were tucked inside, and these bond readily with neighbouring proteins. The chains become tangled into a continuous network, a process called coagulation. Water is trapped in the spaces of the network, and the liquid becomes a moist solid: a set egg white, a custard or the firm flesh of cooked fish. As heating continues, the network tightens, more bonds form and the mesh contracts, squeezing out the water it held. The food becomes firm, then rubbery, then dry, and in a liquid such as a custard the protein separates into curds and whey.

Coagulation is affected by what surrounds the proteins. Dilution raises the temperature at which a protein mixture sets, so that a custard of eggs and milk sets at a higher temperature than eggs alone. Sugar raises it further. Acid and salt lower it, and make the curds finer. These effects explain why recipes for custards, quiches and egg sauces give different working temperatures from one another.

## Eggs

Egg white contains several proteins, each of which coagulates at a different temperature, and an egg passes through a series of textures as each one sets. Ovotransferrin, about an eighth of the white's protein, begins to set at about 62 °C, and the white becomes a delicate, barely held jelly. Ovalbumin, more than half the protein, does not coagulate until about 80 °C, and only then does the white become firm. Sources differ by a few degrees on each figure, and the exact temperatures depend on the egg's pH, which rises as eggs age.

The yolk proteins begin to thicken at about 65 °C and set firm at about 70 °C. A yolk held between those temperatures becomes thick and fudgy, which is the principle behind eggs cooked slowly in a water bath. An egg boiled for a long time develops a grey-green layer around its yolk, where iron from the yolk combines with hydrogen sulphide released from the overheated white.

## Muscle proteins

The flesh of meat and fish is made of muscle fibres, long cells packed with two main contractile proteins, myosin and actin, and wrapped in sheets of connective tissue made largely of collagen. Each changes over a different range of temperatures, and their sequence governs how meat behaves as it cooks.

Myosin begins to denature at around 40 °C and does so substantially at about 50 °C. As it coagulates, the flesh turns from translucent to opaque and becomes firmer, but it still holds most of its juice. In the range from about 50 to 60 °C the meat is what the cook calls rare to medium-rare: firm enough to slice, opaque at the edges, still moist.

Connective-tissue collagen begins to shrink at roughly 55 to 65 °C. The collagen sheaths around the fibres contract lengthwise, squeezing the bundles inside them like a wrung cloth, and the meat loses juice quickly. Most of the liquid that runs from meat cooked beyond medium comes from this squeeze.

Actin denatures at about 66 to 73 °C. Once it coagulates the fibres become hard and fibrous, and the meat loses much of its remaining moisture. Published values for each stage vary by several degrees, partly because they are measured in different ways and partly because they differ between species and muscles, so the figures here are best read as the centres of ranges.

## Why overcooked meat is dry

Raw muscle is roughly three-quarters water, most of it held between the protein filaments. As the proteins coagulate and the network tightens, the spaces narrow and water is expelled. Between about 50 and 70 °C a piece of meat can lose a fifth or more of its weight, almost all of it water. A steak cooked to 55 °C retains much of its juice, one cooked to 75 °C has lost most of it, and no amount of resting will restore what has been pressed out.

The cook's practical defence is to measure the internal temperature and stop at the doneness wanted, allowing for the few degrees by which the centre continues to rise after the meat leaves the heat. Salting or brining in advance helps further, since salt loosens the filaments so that they hold more water; the essay on salt explains how.

## Collagen and gelatine

Tough cuts behave differently. A shin, a chuck or a brisket is laced with collagen, and at the temperatures that suit a tender steak that collagen stays tough and rubbery. Held at higher temperatures for long enough, collagen undergoes a second change: its triple-stranded fibres unravel and dissolve into the surrounding liquid as gelatine. The conversion begins at about 60 °C but is very slow there; it becomes significant from about 70 °C and proceeds quickly near the boiling point. A braise of chuck at a simmer takes two to three hours, a pressure cooker at 120 °C shortens it to about one, and cooks using a water bath at 60 to 65 °C may take one to three days to reach the same tenderness while keeping the meat pink.

The paradox of braising follows from this. The muscle fibres of a braised cut are fully coagulated and have lost most of their water, so by the measure of a steak they are overcooked. The meat nevertheless seems moist and tender, because the dissolved gelatine coats the fibres and lubricates them in the mouth, and because the fibres themselves, no longer bound by collagen, separate easily. Cuts with little collagen, such as a tenderloin or a chicken breast, gain nothing from long cooking and only become drier.

## Fish compared with meat

Fish muscle is built for a life supported by water, and it differs from the muscle of land animals in ways that matter to the cook. Its fibres are short and arranged in thin flakes, called myotomes, separated by sheets of thin connective tissue. Its collagen has fewer cross-links and dissolves to gelatine at temperatures well below those needed for the collagen of meat, so cooked fish falls apart into flakes rather than needing long cooking to tenderise.

Fish proteins also coagulate at lower temperatures. The myosin of cold-water fish begins to denature at around 40 °C, and most fish are moist and just opaque at an internal temperature of 50 to 55 °C, and dry and crumbly by 60 °C. The range between underdone and overdone is therefore narrower than for meat. The muscle of some species also contains enzymes that break down protein and remain active until the flesh is close to 60 °C, so such fish cooked very slowly, and held long in that range, can turn soft or mushy.

## A short history

Cooks made use of the narrow ranges of protein long before they could measure them. In Japan, eggs left in the water of hot springs, which emerges well below boiling, set into *onsen tamago*: the yolk thick but soft and the white barely held, the reverse of a boiled egg, since in that range the yolk sets before most of the white. The French bain-marie, in which custards and terrines are cooked in a bath of water held below the boil, rests on the same principle of keeping the medium close to the temperature the food should reach. The meat thermometer came into general use in the twentieth century, and in the 1970s the French chef Georges Pralus, working for the Troisgros restaurant, developed a method of cooking foie gras sealed in plastic in a bath at a controlled low temperature, which became the technique known as sous vide. The cheap, accurate digital thermometer and the domestic water bath have since made the figures in this article practical working temperatures for the home cook.`,
    sources: [
      { work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" },
      { work: "mcgee", where: "Chapter 2, Eggs" },
      { work: "mcgee", where: "Chapter 3, Meat" },
      { work: "modernist" },
      { work: "food-lab" },
    ],
    related: ["denature", "doneness-temperatures", "the-egg", "what-meat-is", "slow-cooking-tough-cuts", "cooking-fish-through"],
    practice: [
      {
        name: "Onsen eggs",
        serves: 4,
        shows:
          "The proteins of an egg setting one after another. Held at about 65 °C, the yolk thickens while ovalbumin, most of the white's protein, never reaches the temperature at which it sets, so the white stays soft and milky.",
        ingredients: ["4 eggs, straight from the refrigerator", "2 tsp soy sauce", "2 tsp mirin", "60 ml water", "1 spring onion, thinly sliced"],
        steps: [
          "Fill a saucepan with about 2 l of water and heat it to 65 °C, measured with a thermometer. Lower the eggs in gently.",
          "Hold the water between 64 and 66 °C for 40 minutes, checking every few minutes and adjusting the heat, or moving the pan on and off the lowest flame. A larger volume of water holds its temperature more steadily.",
          "Meanwhile warm the soy sauce, mirin and water together and divide them between four small bowls.",
          "Crack each egg into a bowl. The white will be loose and opaque and the yolk thick and soft. Scatter over the spring onion. Eggs cooked in this way are not cooked enough for those advised to avoid lightly cooked eggs, as the entry on raw and lightly cooked eggs explains.",
        ],
      },
      {
        name: "Gently poached chicken breast",
        serves: 4,
        shows:
          "Keeping the medium close to the target. Water held well below the boil brings the centre of the breast to 75 °C while the outside goes only a little past it, so the meat loses far less juice than breast boiled or roasted hard.",
        ingredients: ["2 chicken breasts, about 250 g each", "1.5 l water", "1 tbsp salt", "3 slices ginger", "2 spring onions, cut into lengths"],
        steps: [
          "Put the water, salt, ginger and spring onions in a saucepan just large enough to hold the breasts in one layer, and bring it to the boil. Lower the breasts in, then turn the heat down to the lowest setting.",
          "Hold the water at 80 to 85 °C, where it steams and shows an occasional bubble at most, for 15 to 20 minutes, until a thermometer in the thickest part of each breast reads 75 °C.",
          "Lift the breasts out and rest them for 5 minutes before slicing. Compare the slices with chicken breast that has been boiled: the poached meat is moist and evenly opaque to the edge.",
          "Use the chicken in salads, sandwiches and noodle soups, with the strained poaching liquid as a light broth.",
        ],
      },
    ],
  },
  {
    slug: "starch",
    kind: "essay",
    name: "Starch",
    summary: "How starch granules swell in hot water to thicken and soften food, and how they firm again as they cool.",
    body: `Starch is the store of energy that plants lay down in their seeds, roots and tubers, and it is the main component of flour, rice, potatoes, legumes and many other staple foods. In the kitchen it thickens sauces and soups, gives cooked rice and potatoes their texture, and is responsible for bread going stale. Each of these behaviours follows from the structure of starch and what water and heat do to it.

## Granules, amylose and amylopectin

Starch is made of glucose units joined into chains, in two forms. Amylose is a long, mostly unbranched chain of several hundred to several thousand glucose units. Amylopectin is far larger and is highly branched, a bushy molecule of up to a million or more glucose units. Most starches contain about 20 to 30 per cent amylose and the remainder amylopectin, but the proportion varies between plants and between varieties of the same plant, and it governs much of how a starch behaves.

A plant does not store its starch as loose molecules but packs it into solid granules, microscopic grains built up in concentric layers. Within each granule the amylopectin branches are aligned in partly crystalline regions, and the amylose is held in the less ordered regions between them. The size and shape of granules is characteristic of each plant: potato granules are large, rice granules are among the smallest. In their raw state the granules are dense, insoluble in cold water and resistant to digestion, and raw flour or raw potato tastes chalky and is poorly digested.

## Gelatinisation

When starch granules are heated in water, the water penetrates the less ordered regions and the granules begin to swell. At a temperature characteristic of each starch the crystalline regions melt, the granules absorb many times their own volume of water, and some of the amylose leaks out into the surrounding liquid. This irreversible process is called gelatinisation. The swollen granules and the dissolved amylose together make the liquid thick, and the starch becomes soft and digestible.

Gelatinisation occurs over a range of temperatures rather than at a single point, because the granules within one sample differ. Published figures vary by a few degrees, but the ranges commonly given are about 52 to 64 °C for wheat starch, about 58 to 68 °C for potato starch, about 62 to 72 °C for cornflour (maize starch), and about 68 to 78 °C for rice starch. These figures mark the onset of the change; to thicken a sauce fully, most starches need to be brought close to the boil, at which point the granules reach their greatest swelling. Sugar competes for water and raises the gelatinisation temperature, and high concentrations of sugar, as in a pie filling, can prevent full thickening.

Continued heating and vigorous stirring after full swelling cause the swollen granules to rupture, and the liquid thins again. Root and tuber starches such as potato starch, tapioca and arrowroot, whose granules swell more and break more easily, are especially prone to this, while cereal starches such as cornflour and wheat flour are more robust.

## Thickening with starch

Different starches give different results, and the cook chooses among them for clarity, stability and texture. Cereal starches, which contain more amylose and some fat and protein, give an opaque, rather dull sauce that sets to a firm gel on cooling; cornflour is the stronger thickener, and plain flour, which is only about three-quarters starch and carries protein besides, is needed in roughly twice the quantity for the same effect. Root and tuber starches give a clearer, glossier result that thickens at a lower temperature but sets less firmly on cooling, and they thin if cooked for long, so arrowroot and potato starch are added at the end of cooking.

Starch must be dispersed before it is heated, or the outer granules of each clump gelatinise first and seal dry starch inside, producing lumps. Flour is dispersed in fat, as a roux, or in cold liquid, as a slurry; cornflour and the other refined starches are mixed with cold water. Cooking a roux before adding liquid browns the flour, gives a nutty flavour and, as the starch is partly broken down, reduces its thickening power, so a dark roux thickens less than a pale one.

Acid weakens starch thickening by breaking the chains into shorter pieces, particularly with prolonged heating, and acidic fillings are often thickened at the end or with extra starch. Egg yolk contains an enzyme, amylase, that digests starch. A pastry cream or other custard thickened with both eggs and flour is therefore brought briefly to the boil to destroy the enzyme; one that is not can set and then turn thin and runny over the following hours.

## A short history

The starchy staples were among the first plants to be domesticated: wheat and barley in the Fertile Crescent, rice in China, maize in Mexico and the potato in the Andes. The Andes also gave one of the oldest ways of keeping starch, *chuño*, potatoes freeze-dried by being left out through alternate nights of frost and days of sun at high altitude, then trodden to press out their water. Refined starch as a kitchen thickener is more recent. Cornflour was first manufactured in quantity in the middle of the nineteenth century, in Britain and the United States, and was sold for blancmanges, custards and sauces. In Australia *wheaten cornflour*, made from wheat despite the name, has long been sold beside maize cornflour, and older Australian sponge recipes use it for a fine, tender crumb.

## Retrogradation and staling

As gelatinised starch cools, its molecules gradually realign and bond to one another again, forming new crystalline regions and squeezing out some of the water they held. This process is called retrogradation. Amylose, with its long straight chains, retrogrades within hours of cooling, and its bonding sets a starch-thickened sauce to a gel and gives a cooled pudding its firmness. Amylopectin, with its many short branches, retrogrades much more slowly, over days.

The staling of bread is chiefly the retrogradation of amylopectin, not a loss of moisture. A loaf stored in a sealed bag still goes stale, and the crumb firms and becomes crumbly as the starch recrystallises. Retrogradation is fastest at temperatures just above freezing, so bread kept in the refrigerator stales several times faster than bread kept at room temperature. Freezing almost halts it, and bread to be kept for more than a day or two is best frozen. Reheating stale bread to above about 60 °C melts the new crystals and softens the crumb again, so warming refreshes a stale loaf, though it stales again quickly as it cools.

## Rice and potatoes

The hardening of cooked rice in the refrigerator is the same process. Within a day the rice becomes firm and dry, and grains that were soft and separate become hard; steaming or microwaving it with a little water reverses the change. Firmed grains are what make day-old rice suit fried rice, since they hold their shape and do not turn to paste in the wok. Cooked rice should be cooled and refrigerated promptly, because the spores of *Bacillus cereus*, common in rice, survive cooking and multiply in rice left warm; the article on rice and *Bacillus cereus* gives the detail.

Varieties of rice differ chiefly in their amylose content. Basmati and most other long-grain rices are relatively high in amylose, commonly 20 to 25 per cent, and cook to firm, separate grains that harden noticeably on cooling. Jasmine rice, though long-grained, has less, usually around 13 to 18 per cent, and cooks softer and slightly clingy. Medium- and short-grain rices such as arborio and Japanese sushi rice contain less amylose again and cook to softer, stickier grains that release starch into their cooking liquid, the property on which risotto depends. Glutinous or sticky rice is almost pure amylopectin, contains very little amylose, and cooks to a cohesive, chewy mass.

Potatoes are commonly divided by their texture when cooked. Floury potatoes, such as the russet varieties and King Edward, have a higher starch content and a drier flesh, and their cells separate readily on cooking, so they suit mashing, baking and chips. Waxy potatoes, such as kipfler and many new potatoes, have less starch and more moisture, their cells stay bound together, and they hold their shape in salads, gratins and boiling. Many varieties sold in Australia as all-purpose fall between the two.

## Resistant starch

Some starch escapes digestion in the small intestine and passes to the large intestine, where it is fermented by bacteria; it is called resistant starch, and it behaves in the body more like dietary fibre. Raw starch granules are one form. Retrograded starch is another, so cooked and cooled potatoes, rice and pasta contain more resistant starch than the same foods eaten freshly cooked, and reheating does not fully undo the change. The effect is real but modest, and its nutritional importance is still being studied.`,
    sources: [
      { work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" },
      { work: "mcgee", where: "Chapter 11, Sauces" },
      { work: "cookwise" },
      { work: "modernist" },
      { work: "food-lab" },
    ],
    related: ["gelatinise", "gels-and-thickening", "thickening-a-sauce", "roux", "rice", "potatoes-waxy-and-floury"],
    practice: [
      {
        name: "Chocolate cornflour pudding",
        serves: 4,
        shows:
          "Gelatinisation and the set that follows it. The milk does not thicken until it nears the boil, when the cornflour granules swell, and the pudding firms further as it cools and its amylose bonds again.",
        ingredients: ["500 ml milk", "35 g cornflour", "75 g caster sugar", "25 g cocoa powder", "salt, a pinch", "20 g butter", "1 tsp vanilla extract"],
        steps: [
          "Whisk the cornflour, sugar, cocoa and salt together in a saucepan, then whisk in about 125 ml of the cold milk to make a smooth paste with no lumps. Whisk in the rest of the milk.",
          "Set the pan over a medium heat and stir constantly with a whisk or spatula, reaching into the corners. For several minutes nothing appears to happen; then, as the milk approaches the boil, it thickens quickly.",
          "Once it bubbles, keep stirring gently for a minute more so that the starch is fully swollen and has lost its raw taste. Do not beat it hard, which breaks the swollen granules.",
          "Off the heat, stir in the butter and vanilla. Pour it into four glasses or bowls, press baking paper onto the surface to stop a skin forming, and chill for at least 2 hours, during which it sets to a soft gel.",
        ],
      },
    ],
  },
  {
    slug: "emulsions",
    kind: "essay",
    name: "Emulsions",
    summary: "How oil and water are held together as a sauce, what keeps the mixture stable and what causes it to separate.",
    body: `Oil and water do not mix. Water molecules are strongly attracted to one another and exclude the molecules of fat, which have no electrical charge to offer them, so the two liquids shaken together separate again into layers. An emulsion is a mixture in which one of the two liquids is nonetheless dispersed through the other as droplets too small to see. Mayonnaise, vinaigrette, hollandaise, beurre blanc, milk, cream and butter are all emulsions, and many pan sauces and pasta sauces depend on one.

## The two kinds of emulsion

The liquid that forms the droplets is called the dispersed phase, and the liquid that surrounds them the continuous phase. In an oil-in-water emulsion, droplets of fat are suspended in a watery liquid. Milk, cream, mayonnaise, hollandaise and vinaigrette are all of this kind. In a water-in-oil emulsion, droplets of water are suspended in fat; butter, which is about 80 per cent fat and 16 per cent water, is the main example in the kitchen.

The continuous phase determines how an emulsion behaves. An oil-in-water emulsion tastes and feels creamy, can be thinned with water and mixes with other watery ingredients. A water-in-oil emulsion feels greasy and is diluted only by fat. A single emulsion can change from one kind to the other: churning cream turns it into butter by breaking the fat droplets and forcing them together until fat becomes the continuous phase.

An emulsion is thicker than either of its liquids alone, because the packed droplets obstruct one another's movement. The more droplets there are, and the smaller they are, the thicker the emulsion becomes. Mayonnaise can contain about 80 per cent oil by volume, its droplets so crowded that they press one another out of shape, and the crowding makes it stiff enough to stand in peaks.

## Emulsifiers and stabilisers

An emulsion made by agitation alone is unstable. The droplets collide and merge, they rise if they are lighter than the surrounding liquid, and the liquids soon separate. Two kinds of ingredient slow this.

Emulsifiers are molecules with one end attracted to water and the other to fat. They gather at the surface of each droplet, with their fat-loving ends embedded in the oil and their water-loving ends in the water, forming a coat that prevents the droplets from merging. Egg yolk is the cook's principal emulsifier. It contains lecithin, a phospholipid, and complexes of protein and fat called lipoproteins, which are generally held to do more of the work than the lecithin. Mustard contains particles of seed coat and a mucilage that help to coat and separate droplets. Milk proteins, such as those in cream and butter, and the gelatine and other proteins of a stock act to a lesser degree.

Stabilisers work by thickening the continuous phase so that droplets move slowly and meet less often. Starches, gelatine, the gums in mustard, honey and finely divided solids such as pureed garlic, shallot or herbs all have this effect. Many sauces rely on both mechanisms.

## Temporary and stable emulsions

Some emulsions are made to last only minutes. A vinaigrette whisked from oil and vinegar, in the conventional proportion of about three parts oil to one of acid, holds together only briefly, because its droplets are large and it contains little or no emulsifier. Adding mustard, a little egg yolk, honey or pureed shallot slows separation considerably, and a vinaigrette made in a blender, with smaller droplets, lasts longer. A temporary emulsion is reformed by whisking or shaking again before use.

Others are made to remain stable for days or longer. A well-made mayonnaise has droplets a few thousandths of a millimetre across, each fully coated with yolk emulsifiers and crowded into a small volume of water, and it does not separate at room or refrigerator temperature. Commercial mayonnaise adds stabilisers to extend this further.

## A short history

The emulsified sauces came late to the European repertoire. The oldest is the garlic and oil sauce of Provence and Catalonia, aïoli and *allioli*, which in its Catalan form is properly made without egg, the pounded garlic alone holding the oil. Mayonnaise appears in French cookery books at the beginning of the nineteenth century. The origin of its name is disputed, and the familiar story that it commemorates the French capture of Mahón, on Minorca, in 1756 is one of several accounts, none of them documented. Hollandaise, despite its name, is a French sauce. Escoffier made mayonnaise the basis of the family of cold sauces and hollandaise of the warm butter sauces, and the professional kitchen still teaches them so. An understanding of why they hold together came only in the twentieth century, with the chemistry of surfaces and of emulsifiers, much of it developed for manufactured foods.

## Mayonnaise

Mayonnaise is an emulsion of oil in the small amount of water supplied by egg yolk and by the vinegar or lemon juice added to it. It is made by whisking oil into yolk slowly at first, a few drops at a time, so that each addition is broken into fine droplets and coated before more arrives. Once the emulsion has formed and thickened, the oil can be added faster. A yolk contains enough emulsifier to hold far more oil than recipes call for; the practical limit is set by the water, and as the sauce becomes very stiff a few drops of water or acid must be added to give the droplets room.

Mayonnaise breaks for a few reasons. Oil added too quickly at the start, before an emulsion has formed, simply pools. Too little water for the quantity of oil forces the droplets together until they merge. Very cold oil is harder to break into droplets, and mayonnaise that has been frozen or chilled very hard may separate as fat crystals pierce the droplets' coats.

## Hollandaise and the warm egg sauces

Hollandaise, béarnaise and their relatives are emulsions of melted butter in a base of egg yolk and a little water, acid or reduction, made and served warm. The yolk supplies the emulsifiers, and its proteins, gently cooked, also thicken the water phase. The sauce is made by heating the yolks with the liquid while whisking until they thicken, then whisking in the butter gradually.

Heat is the main difficulty. The yolks thicken usefully from about 60 °C, but taken much above about 75 °C their proteins coagulate into grains and the sauce curdles. Diluted by the butter and the liquid, and protected somewhat by acid, they tolerate more heat in the sauce than a yolk does alone, but the margin is a few degrees. Once made, the sauce holds best at about 50 to 60 °C, warm enough to keep the butter liquid and cool enough to leave the yolks below their curdling point. It separates if it is allowed to cool so far that the butterfat begins to solidify.

## Beurre blanc

Beurre blanc is an emulsion of butter in a small quantity of reduced wine and vinegar with shallots, and it has no egg. It relies on the emulsifiers already present in butter, its milk proteins and phospholipids, and on the fact that butter is added cold, a piece at a time, so that it softens into the sauce rather than melting into a separate layer of fat. The sauce must be kept warm but not hot. Above about 60 °C the milk proteins no longer hold the fat and it separates as clear butter; below about 30 °C the butterfat begins to crystallise and the sauce becomes greasy and firm. A spoonful of cream in the reduction, as many cooks add, supplies extra emulsifier and makes the sauce more forgiving.

## Bringing a broken emulsion back

A broken emulsion is one in which the droplets have merged and the oil has separated, leaving a curdled or greasy liquid. Most can be restored by starting a new emulsion and incorporating the broken one into it. For mayonnaise, a fresh yolk, or a tablespoon of water or mustard in a clean bowl, is whisked while the broken sauce is added a little at a time, exactly as oil was added at the start. For a hollandaise that has separated because it became too warm but has not curdled, a tablespoon of cold water whisked in may be enough; one that has truly curdled has cooked egg in it and is best begun again with a fresh yolk, though straining and then incorporating it into new yolk can rescue part of it. A beurre blanc that has overheated can sometimes be brought back by whisking it into a spoonful of cold cream or cold reduction off the heat. In every case the cause of the break, whether excess heat, excess fat or too little water, should be identified and corrected, or the rescued sauce will break again.

## Emulsions in everyday cooking

Many dishes contain short-lived emulsions that the cook makes without naming them. Swirling cold butter into a pan sauce at the end of cooking, called *monter au beurre*, emulsifies the butter into the reduction and gives the sauce body and gloss. Pasta tossed with oil or butter and a little of its starchy cooking water forms an emulsion stabilised by the starch, and an aglio e olio or a cacio e pepe owes its creamy rather than oily sauce to it. In each case the sauce should be served soon after it is made and not boiled, since boiling breaks the droplets' coats and releases the fat.`,
    sources: [
      { work: "mcgee", where: "Chapter 11, Sauces" },
      { work: "mcgee", where: "Chapter 2, Eggs" },
      { work: "peterson" },
      { work: "cookwise" },
      { work: "food-lab" },
    ],
    related: ["emulsion", "mayonnaise-and-aioli", "hollandaise-and-bearnaise", "beurre-blanc", "vinaigrette", "monter-au-beurre"],
    practice: [
      {
        name: "Mayonnaise by hand",
        serves: 8,
        shows:
          "A stable emulsion built droplet by droplet. The oil goes in a few drops at a time until the yolk's emulsifiers have coated enough droplets to thicken the sauce, after which it can be added faster; a little water or acid gives the crowded droplets room when it becomes too stiff.",
        ingredients: [
          "2 egg yolks, at room temperature",
          "1 tsp Dijon mustard",
          "1/2 tsp salt",
          "1 tbsp lemon juice",
          "250 ml grapeseed oil",
          "1 tsp water, if needed",
        ],
        steps: [
          "Set a mixing bowl on a damp cloth so that it does not move. Whisk the yolks, mustard, salt and half the lemon juice together for about 30 seconds.",
          "Whisking constantly, add the oil a few drops at a time. After about 60 ml has gone in, the mixture will have thickened and turned paler; this is the emulsion forming.",
          "Now add the oil in a thin, steady stream, whisking all the while. When the sauce becomes very stiff and looks greasy rather than glossy, whisk in the rest of the lemon juice, or the water, before adding more oil.",
          "When all the oil is in, taste for salt and acid. If at any point the sauce separates, start again with a fresh yolk in a clean bowl and whisk the broken sauce into it a little at a time.",
          "Use clean eggs with uncracked shells, keep the mayonnaise covered in the refrigerator, and eat it within a day. The entry on raw and lightly cooked eggs explains who should avoid it.",
        ],
      },
    ],
  },
  {
    slug: "gels-and-thickening",
    kind: "essay",
    name: "Gels and thickening",
    summary: "How gelatine, pectin, starch, egg and agar thicken a liquid or set it to a gel, and the concentrations and temperatures each needs.",
    body: `A liquid becomes thicker when something in it obstructs the free movement of its water. Long molecules tangle with one another and trap water between them; particles and droplets crowd together; or water is simply removed. When the long molecules bond to one another at many points, they form a continuous network that holds the liquid in place, and the result is a gel, a liquid that behaves as a solid. Jelly, panna cotta, set custard, jam and the firm stock of a cold braise are all gels. The thickeners a cook uses differ in where they come from, what conditions they need to work, and what kind of texture they give.

## Gelatine

Gelatine is collagen, the main protein of animal connective tissue, that has been extracted and partly broken down by long heating in water. Its molecules are long chains that dissolve in warm water. As the solution cools, sections of the chains wind back together into the triple-helix form of the original collagen, linking chains to one another and forming a network that traps the water.

A gelatine gel is reversible. It sets as it cools and melts again as it warms, and its melting point, at around 30 to 35 °C, is close to the temperature of the mouth, so a gelatine jelly melts on the tongue with a clean release of flavour that no other gelling agent quite reproduces. The setting temperature is lower than the melting point; a gel sets slowly in the refrigerator and continues to firm over a day or more. Gelatine is sold as powder and as leaves or sheets of graded strength, measured as Bloom; leaf gelatine is commonly graded as bronze, silver, gold and platinum in ascending order of strength. As a broad guide, about 1 per cent gelatine by weight of the liquid gives a soft, trembling set suitable for panna cotta and creams, and about 1.5 to 2 per cent gives a jelly firm enough to unmould and slice; manufacturers' instructions should be followed for a particular product.

Gelatine should be softened in cold water before it is warmed, so that each particle hydrates without forming lumps, and it should not be boiled for long, since prolonged heating breaks the chains and weakens the set. Acid weakens it too. Several fresh fruits contain enzymes that digest protein, among them pineapple, kiwifruit, papaya, fresh figs and fresh ginger, and a jelly made with their raw juice will not set; cooking or canning the fruit destroys the enzymes.

## Pectin

Pectin is a carbohydrate found in the cell walls of fruit and vegetables, where it holds cells together; it is plentiful in citrus peel, apples, quinces and redcurrants and scarce in strawberries, cherries and most stone fruit. Its long molecules carry a negative electrical charge and attract water, so in ordinary conditions they repel one another and remain dispersed.

High-methoxyl pectin, the kind in most fruit and in standard commercial pectin, forms a gel only when two conditions are met. A high concentration of sugar, usually about 60 to 65 per cent of the finished jam, draws water away from the pectin molecules, and an acidic pH, between about 2.8 and 3.4, neutralises their charge, so that the molecules can approach one another and bond. Above about pH 3.5 the jam will not set properly, and too much acid also weakens the gel. Pectin itself is needed only at concentrations of roughly 0.5 to 1 per cent. Jam is accordingly boiled until enough water has evaporated to bring the sugar to its setting point, which corresponds to a temperature of about 104 to 105 °C at sea level, and low-pectin fruits are combined with high-pectin ones or given lemon juice and added pectin. The article on jam and pectin gives the method. A pectin gel, once set, does not melt at ordinary temperatures.

Low-methoxyl pectin, a modified form, sets by a different mechanism: calcium ions form bridges between its chains. It does not depend on sugar and is used for reduced-sugar jams and some modern preparations.

## Starch

Starch thickens by swelling. Its granules absorb water as they are heated, and once they reach their gelatinisation temperature they swell to many times their size and release some of their amylose into the liquid; the swollen granules and the dissolved molecules together make the liquid viscous. The essay on starch describes the process in detail. On cooling, the amylose molecules bond to one another and set the liquid to a soft gel; a sauce thickened with cornflour or flour stiffens as it stands, and a blancmange or a custard tart filling sets firm enough to cut.

Concentration determines whether starch produces a thickened liquid or a firm gel. Roughly 1 to 2 per cent of cornflour by weight gives a light coating sauce, around 3 per cent a thick sauce, and 5 to 8 per cent a pudding that sets firm enough to slice. Plain flour, being only about three-quarters starch and containing protein, is needed in about twice those amounts. Starch thickening is stable to reheating, with the limits that prolonged stirring at the boil breaks swollen granules and thins the sauce, and that acid slowly cuts the starch chains.

## Egg

Eggs thicken and set by the coagulation of their proteins. Heated in a liquid, the proteins unfold and bond to one another, forming a network that holds the liquid, as described in the essay on proteins and heat. Because the eggs are diluted by milk or cream and usually sweetened, they set at higher temperatures than eggs alone. A stirred custard such as crème anglaise thickens at about 80 °C and begins to curdle above about 85 °C, so it is cooked gently and stirred until it coats the back of a spoon. A baked custard, undisturbed, sets to a gel at a similar temperature, and is usually cooked in a water bath so that its outside does not exceed that temperature while the centre catches up.

The egg gel is not reversible. Once overheated, the protein network tightens, squeezes out its liquid and separates into curds and whey, and the change cannot be undone, though a slightly curdled custard can sometimes be rescued by blending it. A custard of whole eggs sets more firmly than one of yolks alone, since white proteins form a stronger network, and the more egg in relation to liquid, the firmer the set.

## Agar

Agar is extracted from red seaweeds and is the gelling agent of much East Asian confectionery; it is used as a vegetarian alternative to gelatine. It is a carbohydrate, not a protein, and it behaves very differently. Agar must be boiled to dissolve, and it sets as it cools at about 32 to 42 °C, much higher than gelatine, so an agar jelly sets within minutes at room temperature. Once set, it does not melt again until it is heated to about 85 °C. The large difference between its setting and melting temperatures, called hysteresis, allows an agar jelly to be served warm, which a gelatine jelly cannot.

Agar is strong. It gels at well under 1 per cent by weight: recipes for a firm, sliceable jelly generally use between about 0.5 and 1 per cent, and much less than that still sets, so a given weight of agar gives far more firmness than the same weight of gelatine. Its texture is firmer and more brittle, breaking cleanly rather than trembling, and it does not melt in the mouth. It tolerates acid less well than gelatine and is weakened by boiling in very acidic liquids, but it is unaffected by the protein-digesting enzymes of fresh fruit.

## Reduction

The oldest method of thickening a sauce is to remove water. Boiling a stock or a braising liquid concentrates everything dissolved in it, so that the gelatine, sugars, proteins and fine particles that were too dilute to have any effect become concentrated enough to thicken it. A stock rich in gelatine from bones and connective tissue will, reduced far enough, coat a spoon and set to a firm jelly when cold; a demi-glace is a sauce thickened in large part this way. Reduction also intensifies flavour, salt included, and a sauce to be reduced is salted only at the end.

Reduction has limits. A liquid with little gelatine or other thickener in it concentrates in flavour without gaining much body, and long boiling can drive off aromas and darken or dull the flavour. Many classical sauces therefore combine a moderate reduction with another thickener, such as a little starch, an emulsion of butter, or a liaison of egg yolk and cream added at the end.

## A short history

For centuries a clear, moulded jelly was a mark of skill and of expense. Medieval and later cooks extracted gelatine by long boiling of calves' feet, of hartshorn, the shavings of deer antler, and of isinglass, a gelatine prepared from the swim bladders of sturgeon, then clarified the liquid through cloth and egg white; a great jelly took a kitchen a day or more. Manufactured gelatine, sold in sheets and then as powder from the later nineteenth century, made the jelly an everyday dessert. Agar has a parallel history in Japan, where tradition dates its discovery to the seventeenth century, when a seaweed jelly put out in the winter cold froze and dried into a light, porous mass that could be stored and dissolved again. It entered Western science in the 1880s, when Robert Koch's laboratory adopted it as a firm medium for growing bacteria, since, unlike gelatine, it does not melt at the temperature of the body. Pectin was isolated and named in the 1820s by the French chemist Henri Braconnot, from the Greek for congealed.`,
    sources: [
      { work: "mcgee", where: "Chapter 11, Sauces" },
      { work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" },
      { work: "modernist" },
      { work: "peterson" },
      { work: "cookwise" },
    ],
    related: ["starch", "thickening-a-sauce", "jam-and-pectin", "custards", "reduce", "glace"],
    practice: [
      {
        name: "Vanilla panna cotta",
        serves: 6,
        shows:
          "A gelatine gel at the soft end of its range. About 1 per cent gelatine sets the cream just firmly enough to hold, and the gel melts at the temperature of the mouth.",
        ingredients: [
          "6 g powdered gelatine",
          "60 ml cold water",
          "450 ml thickened cream",
          "150 ml milk",
          "80 g caster sugar",
          "1 vanilla bean, split lengthwise",
        ],
        steps: [
          "Sprinkle the gelatine over the cold water in a small bowl and leave it for 5 minutes to soften. Each grain swells separately, which keeps it from forming lumps.",
          "Put the cream, milk and sugar in a saucepan, scrape in the vanilla seeds and add the pod. Heat, stirring, until the sugar has dissolved and the cream is steaming, about 70 °C. Do not let it boil.",
          "Off the heat, remove the pod and stir in the softened gelatine until it has completely dissolved. Set the pan in a bowl of iced water and stir gently until the mixture begins to thicken slightly, which keeps the vanilla seeds suspended rather than sinking.",
          "Pour it into six 125 ml glasses or moulds and refrigerate for at least 6 hours, or overnight. The set continues to firm for a day.",
          "To turn one out, dip the mould in hot water for a few seconds and invert it onto a plate. For a firmer set that unmoulds more reliably, use 8 g of gelatine.",
        ],
      },
      {
        name: "Fresh pineapple jelly set with agar",
        serves: 6,
        shows:
          "Agar against the limits of gelatine. Raw pineapple juice contains an enzyme that digests gelatine and would leave it liquid; agar, a carbohydrate, is untouched by it, and it sets at room temperature in minutes.",
        ingredients: ["1 pineapple, peeled, cored and chopped", "150 ml water", "60 g caster sugar", "4 g agar powder", "1 tbsp lime juice"],
        steps: [
          "Blend the pineapple until smooth and press it through a fine sieve. Measure 450 ml of juice and warm it gently to about 50 °C.",
          "Whisk the agar and sugar into the water in a small saucepan. Bring it to the boil, whisking, and boil for 2 minutes, until the agar has completely dissolved.",
          "Take the pan off the heat and whisk in the warm pineapple juice and the lime juice. Working quickly, before it begins to set, pour it into six small moulds or a shallow dish.",
          "It will set within 20 to 30 minutes at room temperature, then chill it. The jelly is firmer and breaks more cleanly than a gelatine jelly, and it will not melt on a warm day.",
        ],
      },
    ],
  },
  {
    slug: "taste-and-flavour",
    kind: "essay",
    name: "Taste and flavour",
    summary: "How the tongue's five basic tastes, the nose's sense of aroma and the feel of food combine into flavour, and how a cook balances them.",
    body: `In everyday speech, taste and flavour mean the same thing. In the science of the senses they are distinguished. Taste is what is detected by receptors in the mouth, chiefly on the tongue, and it is limited to a handful of qualities. Flavour is the whole perception of a food, which combines taste with aroma, detected in the nose, and with texture, temperature and the irritation of chilli or pepper. The distinction matters to the cook because the senses respond to different things and are adjusted in different ways.

## The five basic tastes

Five basic tastes are generally accepted. Each is detected by its own kind of receptor cell, gathered in the taste buds on the tongue, the soft palate and the throat.

Sweetness is the response chiefly to sugars, and signals food rich in energy. Sourness is the response to acids, specifically to hydrogen ions, and in moderation it is refreshing. Saltiness is the response to sodium ions, and to a lesser extent to other salts; it is the taste most directly associated with appetite, and a food short of salt tastes flat even to those who could not name what is missing. Bitterness is detected by a large family of receptors, about twenty-five in humans, which respond to a great variety of compounds, many of them toxic plant alkaloids, so that bitterness signals caution; acquired tastes such as coffee, beer, dark chocolate and bitter greens overcome that caution through experience.

Umami, the fifth, is the savoury taste of glutamate, an amino acid, and of certain ribonucleotides. It was identified in 1908 by the Japanese chemist Kikunae Ikeda, who isolated glutamate from the kombu used in dashi, and it was accepted widely by Western science only after receptors for it were identified around 2000. It is pronounced in aged cheese, cured meats, ripe tomatoes, mushrooms, soy sauce, fish sauce and meat stocks, and it signals protein.

The diagram of the tongue in older textbooks, showing sweetness at the tip, bitterness at the back and sourness and saltiness at the sides, is a misreading of a German study of 1901. Every region of the tongue that has taste buds detects all five tastes, though sensitivity varies slightly from place to place.

## Candidates for further tastes

Whether there are more basic tastes is an open question. A taste must, by the usual definition, have its own receptor, a distinct perceived quality and a plausible role in nutrition, and several candidates meet some of these requirements.

Fat is the strongest. Receptors that respond to free fatty acids have been found on the tongue, and in 2015 researchers at Purdue University led by Richard Mattes reported that people can distinguish the taste of fatty acids from the other tastes, proposing the name *oleogustus*. The taste of fatty acids alone is unpleasant rather than rich, however, and the richness of fat in food is largely a matter of texture and aroma, so some researchers regard fat as a taste in the technical sense but not one that contributes much directly to the pleasure of eating.

Kokumi, a Japanese term usually translated as richness, mouthfulness or continuity, describes a quality that some compounds, notably the peptide glutathione and others found in aged cheese, garlic, scallops and long-cooked stocks, add to a food without having a taste of their own. Research by Japanese scientists, chiefly at Ajinomoto, has linked it to the calcium-sensing receptor. Most authorities describe kokumi as an enhancer of other tastes rather than a basic taste. Further candidates, including a taste for starch, a metallic taste and the taste of calcium, are under investigation but not widely accepted.

## Aroma and retronasal smell

Most of what is called flavour is in fact smell. The nose can distinguish many thousands of volatile compounds, far beyond the range of the five tastes, and it is aroma that separates the flavour of a strawberry from that of a raspberry, or of thyme from that of rosemary. Anyone eating with a blocked nose, or with nostrils pinched closed, can detect that a food is sweet or salty but often cannot identify it.

Aromas reach the nose by two routes. Orthonasal smell is the sniff, the breath drawn in through the nostrils from food in front of the face. Retronasal smell is the aroma released from food in the mouth as it is chewed and warmed, which rises behind the palate into the nasal cavity as the eater breathes out. The brain registers retronasal aromas as though they came from the mouth, combining them with taste into a single impression, and the part smell plays in flavour is easily overlooked as a result. Chewing, warming and breathing out while eating all increase it; the old practice of tasting wine by drawing air over it in the mouth serves the same end.

Aroma compounds are volatile and fragile. They are lost to the air by long cooking, so herbs and spices added at the end taste brighter than those added at the start, and they are released less readily from cold food than from warm food. Many dissolve in fat rather than water, and fat carries the flavour of spices fried in it, as the essay on fat describes.

## How the tastes interact

The basic tastes do not add together simply. Each modifies the perception of the others, and much of the cook's work of seasoning depends on these interactions.

Salt suppresses bitterness. A pinch of salt reduces the bitterness of eggplant, grapefruit, coffee and bitter greens more effectively than sugar does, and by suppressing bitterness it lets sweetness and other flavours come forward. Sweetness and sourness each mask the other: a ripe tomato or a well-made lemonade tastes balanced rather than either sour or sugary, and a dish that tastes too sweet can be corrected with acid and one that tastes too sharp with a little sugar. Acid also heightens the perception of saltiness, so a squeeze of lemon can make a dish seem better seasoned without more salt. Umami and salt reinforce each other, and food rich in glutamate needs less salt to taste fully seasoned.

The strongest known interaction is between glutamate and the ribonucleotides inosinate and guanylate. Inosinate is abundant in meat and fish, including the dried bonito of dashi, and guanylate in dried shiitake mushrooms. In combination with glutamate they multiply the perceived intensity of umami many times beyond what either produces alone. This synergy underlies dashi, made from kombu and bonito, the combination of anchovies with tomatoes or of parmesan with mushrooms, and the frequent pairing of meat with vegetables rich in glutamate in stocks and braises.

## Texture, temperature and irritation

Flavour also includes sensations that are neither taste nor smell. Texture affects how quickly flavour is released and how it is perceived: a thick or fatty food coats the mouth and releases its flavours slowly, and the same quantity of salt tastes saltier in a thin broth than in a thick purée. Crispness and crunch, though they are perceived partly through hearing, are associated with freshness and are among the qualities eaters value most.

Temperature changes the tastes themselves. Sweetness is perceived more strongly in warm food than in cold, and melted ice cream tastes cloyingly sweet; food to be eaten cold generally needs more seasoning, as the article on seasoning a dish explains. Bitterness and saltiness are also perceived differently with temperature, though less consistently. Cold dulls aroma, because fewer volatile compounds escape from cold food.

The heat of chilli, the pungency of mustard, wasabi and horseradish and the coolness of mint are sensations of chemical irritation, called chemesthesis, detected by the nerves that sense pain and temperature rather than by taste buds. Capsaicin, the active compound in chilli, stimulates the receptor that responds to heat, and menthol the receptor that responds to cold. These sensations are part of flavour and can be balanced like the tastes. Capsaicin dissolves in fat and not in water, so dairy and other fatty foods temper the heat of chilli far better than a glass of water, and sugar moderates it too.

## Seasoning as a balance

Because the tastes interact, seasoning is not a matter of adding each in a fixed amount but of bringing them into a balance in which none dominates and the food's own flavour comes forward. The balance wanted differs between cuisines and between dishes. Thai cooking often brings sweetness, sourness, saltiness and chilli heat to high levels together, while a French consommé or a Japanese clear soup depends on restraint. Nosrat's *Salt, Fat, Acid, Heat* is organised around the idea, treating the adjustment of salt and acid in particular as the means by which a cook corrects a dish. The method of tasting and adjusting, and the order in which the elements are considered, are set out in the article on seasoning a dish.`,
    sources: [{ work: "mcgee" }, { work: "sfah" }, { work: "thesaurus" }, { work: "modernist" }, { work: "food-lab" }],
    related: ["umami", "seasoning-a-dish", "pairing-flavours", "chillies-and-their-heat", "salt", "acid"],
    practice: [
      {
        name: "Vietnamese dipping sauce",
        serves: 6,
        shows:
          "The basic tastes balanced against one another at high levels. Fish sauce brings salt and umami, lime juice sourness, sugar sweetness and chilli heat, and the sauce is built by tasting until none of them dominates.",
        ingredients: [
          "60 ml fish sauce",
          "60 ml lime juice",
          "50 g caster sugar",
          "120 ml warm water",
          "1 clove garlic, finely chopped",
          "1 bird's eye chilli, thinly sliced",
        ],
        steps: [
          "Stir the sugar into the warm water until it has dissolved.",
          "Add the lime juice and taste it: it should taste like a sweet, sharp lemonade.",
          "Add the fish sauce a little at a time, tasting after each addition. Stop when the sauce tastes savoury and balanced rather than salty, sour or sweet; the amount needed depends on the brand of fish sauce and the limes.",
          "Add the garlic and chilli and leave it for 10 minutes for their flavour to come through. Taste it once more with whatever it will accompany, such as spring rolls, grilled pork or a noodle salad, and adjust the lime or sugar.",
        ],
      },
    ],
  },
  {
    slug: "caramelisation",
    kind: "term",
    name: "Caramelisation",
    summary: "The browning of sugar heated on its own, which turns it from sweet to complex and finally bitter.",
    body: `The breakdown of sugars by heat, without the participation of proteins, into several hundred compounds that give colour and flavour. As a sugar is heated past its decomposition temperature, its molecules lose water and break apart, and the fragments recombine into brown polymers and into aromatic compounds including diacetyl, which smells buttery, and furans and maltol, which smell nutty and toasty. Sweetness declines as the reaction proceeds, while bitterness and acidity rise, until the sugar finally burns.

Each sugar caramelises at its own temperature. McGee gives about 110 °C for fructose and about 160 °C for sucrose and glucose; other sources place sucrose a little higher, and long heating can begin the process at lower temperatures. Caramelisation is distinct from the Maillard reaction, in which sugars react with amino acids, although many foods, onions and roasted root vegetables among them, brown by both at once. The browning of meat is almost entirely a Maillard reaction, and the browning of a sugar syrup almost entirely caramelisation.`,
    sources: [{ work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" }],
    see: "browning",
    related: ["browning", "maillard-reaction", "sugar", "sugars-and-sweeteners", "roasting-vegetables"],
  },
  {
    slug: "denature",
    kind: "term",
    name: "Denature",
    summary: "Of a protein, to lose its natural folded shape under heat, acid, salt or agitation.",
    body: `To change the shape of a protein molecule by breaking the weak bonds that hold its chain of amino acids in a particular fold, without breaking the chain itself. Heat is the commonest cause in cooking, but acid, salt, alcohol, freezing and the mechanical force of whisking also denature proteins. Lime juice turns the flesh of fish opaque in ceviche, and beating firms an egg white, by this means.

Denaturing is usually the first step of coagulation. The unfolded proteins expose parts of their chains that bond readily with their neighbours, forming a network that traps water and turns a liquid into a moist solid, as in a set egg or cooked fish. Further heating tightens the network and squeezes out water, leaving overcooked meat dry and overcooked eggs rubbery. Each protein denatures over its own range of temperatures: the myosin of meat at about 50 °C and its actin at about 66 °C, and the ovotransferrin of egg white at about 62 °C. The cooked texture of a food is largely a matter of which of its proteins have reached that point.`,
    sources: [{ work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" }],
    see: "proteins-and-heat",
    related: ["proteins-and-heat", "doneness-temperatures", "ceviche", "curdle", "meringue"],
  },
  {
    slug: "emulsion",
    kind: "term",
    name: "Emulsion",
    summary: "A mixture of two liquids that do not dissolve in each other, one dispersed through the other as fine droplets.",
    body: `A mixture in which one liquid is dispersed through another that it does not dissolve in, as droplets too small to see. In cooking the two liquids are almost always fat and water. In an oil-in-water emulsion, such as milk, cream, mayonnaise or hollandaise, droplets of fat are suspended in a watery liquid; in a water-in-oil emulsion, of which butter is the main example, droplets of water are suspended in fat.

Oil and water left to themselves separate, so an emulsion that is to last needs an emulsifier, a substance whose molecules are attracted at one end to water and at the other to fat, and which coats the droplets and keeps them from merging. Egg yolk, with its lecithin and lipoproteins, is the most important in the kitchen; mustard, milk proteins and the solids of garlic and honey also help. A vinaigrette with little emulsifier is a temporary emulsion that separates within minutes, while a mayonnaise is stable for days. An emulsion that separates is said to break or split, usually from too much heat, too much fat or too little water, and can often be restored by whisking it gradually into a fresh base.`,
    sources: [{ work: "mcgee", where: "Chapter 11, Sauces" }],
    see: "emulsions",
    related: ["emulsions", "mayonnaise-and-aioli", "vinaigrette", "curdle", "monter-au-beurre"],
  },
  {
    slug: "gelatinise",
    kind: "term",
    name: "Gelatinise",
    summary: "Of starch, to swell and soften irreversibly in hot water, thickening the liquid around it.",
    body: `Of starch, to absorb water and swell when heated in liquid, losing the ordered, partly crystalline structure of the raw granule. Each starch gelatinises over a characteristic range of temperatures: approximately 52 to 64 °C for wheat, 58 to 68 °C for potato, 62 to 72 °C for cornflour and 68 to 78 °C for rice, though published figures vary by a few degrees. Most starches thicken fully only when brought close to the boil.

As the granules swell to many times their original size and release some of their amylose into the surrounding liquid, the liquid thickens, and the starch becomes soft and digestible. Gelatinisation is what thickens a sauce made with flour or cornflour, and what turns hard grains of rice and dense raw potato tender. It is not reversible, but on cooling the starch molecules slowly rebond in a process called retrogradation, which firms a cooled sauce and causes bread to go stale and refrigerated rice to harden. The word is unrelated to gelatine, the protein, except in describing a change towards a jelly-like state.`,
    sources: [{ work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" }],
    see: "starch",
    related: ["starch", "gels-and-thickening", "thickening-a-sauce", "roux", "cornflour"],
  },
  {
    slug: "umami",
    kind: "term",
    name: "Umami",
    summary: "The savoury taste of glutamate and certain ribonucleotides, the fifth of the basic tastes.",
    body: `The savoury taste, one of the five basic tastes, produced by glutamate, an amino acid, and by the ribonucleotides inosinate and guanylate. The word is Japanese and is usually translated as savoury or delicious. Kikunae Ikeda identified the taste in 1908, when he isolated glutamate from the kombu used to make dashi, and the receptors on the tongue that detect it were described around 2000.

Umami is pronounced in foods in which proteins have been broken down by ageing, fermentation, curing or long cooking, among them parmesan and other aged cheeses, soy sauce, fish sauce, miso, cured ham, anchovies, ripe tomatoes, dried mushrooms and meat stocks. Glutamate combined with inosinate, which is abundant in meat and fish, or with guanylate, from dried shiitake, gives a far stronger umami than any of them alone; this synergy is the basis of dashi, made from kombu and dried bonito. Monosodium glutamate, MSG, is the pure seasoning. Umami also reinforces saltiness, so a dish rich in it tastes fully seasoned with less salt.`,
    sources: [{ work: "mcgee" }, { work: "thesaurus" }],
    see: "taste-and-flavour",
    related: ["taste-and-flavour", "savoury-depth", "dashi", "parmesan", "fish-sauce", "seasoning-a-dish"],
  },
  {
    slug: "osmosis",
    kind: "term",
    name: "Osmosis",
    summary: "The movement of water through a cell membrane towards the side where more salt or sugar is dissolved.",
    body: `The movement of water through a semipermeable membrane, one that lets water pass but holds back dissolved substances, from the side where the solution is weaker to the side where it is more concentrated, until the concentrations on the two sides approach each other. The membranes of plant and animal cells behave in this way.

In the kitchen, osmosis explains why salt or sugar draws water out of food. Sliced cucumber or eggplant sprinkled with salt releases beads of liquid within minutes, cabbage salted for coleslaw or sauerkraut softens and gives up its juice, and strawberries tossed with sugar macerate in their own syrup. In each case the dissolved salt or sugar outside the cells draws water out through the cell membranes. Meat salted shortly before cooking becomes wet on the surface for the same reason, which hinders browning.

The salting and brining of meat involve more than osmosis. Salt also enters the flesh by diffusion, the movement of a dissolved substance from a higher concentration to a lower one, and once inside it dissolves part of the muscle proteins so that they hold more water. Meat salted well in advance therefore first loses moisture and then reabsorbs it, and ends seasoned and juicier than it began.`,
    sources: [{ work: "mcgee" }, { work: "food-lab" }],
    see: "salt",
    related: ["salt", "brining-and-dry-brining", "curing", "quick-pickles", "water-in-cooking"],
  },
];
