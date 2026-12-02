import type { Entry } from "../entry";

const MCGEE_DOUGHS = { work: "mcgee", where: "Chapter 10, Cereal Doughs and Batters: Bread, Cakes, Pastry, Pasta" } as const;
const MCGEE_SUGARS = { work: "mcgee", where: "Chapter 12, Sugars, Chocolate, and Confectionery" } as const;

export const baking: readonly Entry[] = [
  {
    slug: "baking-is-chemistry",
    kind: "essay",
    name: "Baking is chemistry",
    summary:
      "Why baking depends on exact proportions, how bakers express a formula as percentages of the flour, and what each of the main ingredients and the oven contribute.",
    body: `Most savoury cooking allows a good deal of latitude. A braise with a little more onion or a little less wine is still a braise, and a sauce can be tasted and corrected as it cooks. Baking allows much less. A cake, a loaf or a pastry is a structure built from a few ingredients whose proportions determine whether it will rise, set and hold together, and once the batter or dough is in the oven nothing more can be done to it. Bakers therefore work from formulas, measure by weight, and understand each ingredient by the part it plays in the finished structure.

## Why bakers weigh

A cup of flour can weigh anywhere from about 120 to 160 grams, depending on whether the flour was sifted, spooned into the cup or scooped from the bag and packed down. The difference between the lightest and heaviest of these is more than a quarter, enough to turn a tender cake dry or a supple bread dough stiff. Sugar, cocoa, brown sugar and salt vary in the same way. The Australian metric cup holds 250 millilitres and the American cup about 237, and recipes written for one and made with the other carry a further small error.

Weighing removes these uncertainties. A digital scale that reads in single grams is accurate enough for flour, sugar, fat and liquids, and one that reads to a tenth of a gram is useful for yeast, salt and leaveners in small batches. Liquids are conveniently weighed too, since a millilitre of water weighs a gram and milk very nearly so. Eggs vary considerably in size, and a formula that depends on them is best followed by weighing the beaten egg. Australian cartons are graded by the weight of the dozen: a carton of large eggs weighs at least 600 grams, so that each egg averages 50 grams or more in its shell, and a carton of extra-large eggs at least 700 grams. Most Australian recipes assume an egg of 59 to 60 grams, which gives a little over 50 grams out of the shell; roughly two-thirds of that is white and one-third yolk.

## Baker's percentages

Professional bakers express a formula not as a list of quantities but as proportions of the flour. The total weight of flour is taken as 100 per cent, and every other ingredient is stated as a percentage of it. A lean bread dough might read flour 100 per cent, water 68 per cent, salt 2 per cent and instant yeast 0.7 per cent. The figures add to more than 100, since the flour is the reference rather than the whole.

The system has several advantages, which Hamelman sets out at length. A formula can be scaled to any batch size by multiplying each percentage by the weight of flour. Two formulas can be compared at a glance, since the proportion of water, which bakers call the *hydration*, or of salt or fat is stated directly. And a change to one ingredient can be judged against what is normal: a lean loaf with salt at 3 per cent will taste salty, and a dough at 80 per cent hydration will be slack and sticky to handle. Where a formula uses several flours, such as white and rye, their weights together make up the 100 per cent. Ruhlman's ratios, which express doughs and batters as simple parts by weight, are a related idea suited to home cooks: bread dough as five parts flour to three of water, for example.

## Flour

Wheat flour is the framework of most baked goods. It is mostly starch, with a smaller proportion of protein that ranges from about 7 per cent in the softest cake flours to 14 per cent or more in strong bread flours. Two of those proteins, glutenin and gliadin, combine when the flour is wetted and worked to form *gluten*, an elastic network that traps gas and gives bread its chew and its structure. The starch is the other half of the framework. In the oven its granules absorb water and swell, or *gelatinise*, and as the loaf or cake cools they set into a firm, spongy matrix around the gas cells. A strong flour gives a dough that will stretch a long way without tearing and is suited to bread; a weak one gives the short, tender texture wanted in cakes and pastry.

## Water and other liquids

Water allows the gluten proteins to hydrate and bond, dissolves the sugar and salt, activates the yeast and the chemical leaveners, and provides the steam that expands the dough in the oven. The proportion of water to flour largely governs the texture of bread: drier doughs give a close, even crumb, and wetter doughs a more open, irregular one. Milk adds fat, sugar and protein as well; it softens the crumb and browns the crust more deeply.

## Fat

Fat coats the gluten proteins and limits the extent to which they can join, so a fat-rich dough or batter bakes tender. The baking term *shortening* comes from this effect: fat shortens the gluten strands. How the fat is incorporated matters as much as how much there is. Butter rubbed finely into flour waterproofs it and gives a crumbly, sandy texture; butter left in flat pieces or in layers separates the dough into sheets and gives flakiness; butter creamed with sugar holds air that becomes the start of a cake's rise. Butter is about 80 to 82 per cent fat and about 16 per cent water, and the water contributes steam. Oils are liquid at room temperature and give a moist, tender crumb that stays soft when cold, as in chiffon and carrot cakes.

## Sugar

Sugar sweetens, but in baking it is as much a tenderiser and a source of moisture. It attracts and holds water, competing with the flour proteins and the starch for it, which delays the setting of the eggs, slows the gelatinisation of the starch and keeps a cake soft for longer after baking. Creamed with fat, its crystals cut tiny air cells into the mixture. It feeds yeast in small quantities, though in large ones it draws water from the yeast cells and slows fermentation. It also browns, caramelising on its own at high temperatures and reacting with proteins in the Maillard reaction, which together give a crust its colour and much of its flavour.

## Eggs

Eggs both bind and enrich. Their proteins coagulate as they heat and set the structure of cakes, custards and enriched doughs, working alongside or, in flourless cakes, in place of gluten. Whole eggs and whites can be beaten to a foam that leavens a sponge or a soufflé. Yolks contribute fat and emulsifiers, chiefly lecithin, which allow a batter to hold more fat and liquid without separating and give a fine, velvety crumb. Eggs also add water, colour and flavour.

## Leavening

A baked good rises because gas inside it expands. The gas comes from three sources: carbon dioxide produced by yeast or by chemical leaveners, air beaten into the mixture, and water turned to steam in the oven. Nearly every cake and bread uses more than one of them. Leavening gases enlarge bubbles that already exist rather than forming new ones, so that the mixing, creaming and whisking that create those bubbles are part of the leavening too; the essay on leaveners treats the subject in full.

## Salt

Salt seasons, and without it bread tastes flat. It also tightens the gluten network, making dough stronger and less sticky, and it slows the activity of yeast. In bread it is normally used at 1.8 to 2.2 per cent of the flour weight. In Australia, bread made for sale must generally be made with iodised salt, a requirement of the Food Standards Code since 2009 from which organic bread is exempt.

## The oven

The oven turns a fragile foam into a solid. As the mixture heats, a sequence of changes takes place in a broadly predictable order. Gases expand and water begins to vaporise, and the dough or batter rises. Yeast becomes very active and then, at about 55 to 60 °C, dies. Egg proteins coagulate from about 60 to 80 °C, and starch gelatinises over a similar range, so that the walls around the gas cells set and the expansion stops. At the surface, which dries and reaches temperatures well above the boiling point of water, the crust forms and browns.

If the outside sets before the inside has finished rising, a cake domes and cracks or a loaf tears along its side; if the structure sets too late, the gas escapes and the middle sinks. Oven temperature, the size and material of the tin and the position in the oven all affect the balance. Fan-forced ovens transfer heat faster than conventional ones, and recipes written for a conventional oven are usually baked 10 to 20 °C lower with the fan on; Australian recipes most often give the difference as 20 °C. Domestic ovens frequently run hotter or cooler than their dials suggest, and an oven thermometer is a sound investment for anyone who bakes regularly.

## Measuring doneness

A lean, crusty loaf is done when its centre has reached about 96 to 99 °C, and an enriched loaf of butter, milk and eggs at a lower 88 to 90 °C; a loaf that sounds hollow when tapped underneath is usually done. The signs for cakes are given under cake methods. Custard-set mixtures such as cheesecake are taken out while the centre still wobbles, since they continue to set as they cool.

## A short history

The professional baker has long worked by weight. The household cook in the English-speaking world came to measure by volume, and the habit was fixed in the United States by Fannie Farmer's *Boston Cooking-School Cook Book* of 1896, which insisted on level cups and spoons in place of the heaped handfuls and teacups of earlier recipes. Level measures were a real improvement on what had gone before, and they spread through British, Australian and New Zealand cookery books in the decades that followed. They remain less exact than a scale, for the reasons given above.

Australia adopted the metric system from the 1970s, and its cookery books moved to grams and to a metric cup of 250 millilitres and a tablespoon of 20 millilitres, where the British and American tablespoon holds about 15. The Australian tablespoon is the one difference that still catches cooks out: a recipe written abroad and measured with an Australian spoon carries a third more of whatever the spoon holds, which matters for salt and the chemical leaveners. Most continental European recipes, and nearly all professional ones, give dry ingredients by weight.

## The gear

A digital kitchen scale is the one tool baking cannot do without. One that reads in single grams to 5 kilograms, with a tare button that sets the reading to zero with a bowl on it, serves for nearly everything, and it does several jobs at once: it replaces the cups, removes the need to sift flour for accuracy, and allows every ingredient to be weighed into the one bowl. A second, small scale reading to a tenth of a gram is worth having for anyone who bakes bread often, since yeast and salt in a small batch weigh only a few grams.

An oven thermometer, hung from a shelf, shows what the oven is actually doing, and a probe thermometer reads the centre of a loaf or a cake. Both are inexpensive. A set of measuring spoons remains useful for leaveners and spices, and the cups for liquids where a scale is not at hand. Specialised measuring devices for particular ingredients add nothing that the scale does not already do.`,
    sources: [MCGEE_DOUGHS, { work: "hamelman" }, { work: "ratio" }, { work: "bakewise" }, { work: "fsanz" }],
    related: ["flour", "gluten", "leaveners", "ratios", "scales-and-measuring", "ovens"],
    practice: [
      {
        name: "Bread rolls by baker's percentages",
        serves: 8,
        shows:
          "A lean dough written as percentages of its flour: bread flour 100, water 65, salt 2, instant yeast 1. For twelve rolls the flour becomes 750 g and every other weight is that figure multiplied by its percentage, so the dough is the same whatever the size of the batch.",
        ingredients: ["500 g bread flour", "325 g water, at about 25 °C", "10 g salt", "5 g instant dried yeast", "1 tbsp olive oil, for the bowl"],
        steps: [
          "Weigh the flour, salt and yeast into a large bowl and stir them together. Add the water and mix by hand or with a spoon until no dry flour remains.",
          "Turn the dough onto an unfloured bench and knead it for about 10 minutes, until it is smooth, slightly glossy and stretches into a thin, translucent sheet without tearing.",
          "Put the dough in the oiled bowl, cover it and leave it at about 24 °C for 1 to 1½ hours, until it has roughly doubled in volume.",
          "Turn the dough out and divide it by weight into eight pieces of about 105 g. Shape each into a tight ball by drawing the edges into the centre and rolling it, seam down, under a cupped hand.",
          "Set the rolls on a tray lined with baking paper, about 3 cm apart, cover loosely and leave for 45 minutes to an hour, until a fingertip pressed into one leaves a dent that springs back slowly. Heat the oven to 220 °C (200 °C fan) during this time.",
          "Bake for 18 to 20 minutes, until the rolls are well browned and sound hollow when tapped underneath, or read about 96 °C in the centre. Cool them on a rack for at least 20 minutes.",
        ],
      },
    ],
  },
  {
    slug: "flour",
    kind: "family",
    name: "Flour",
    summary:
      "Grain ground to a powder, most often wheat, whose protein content decides whether it is suited to bread, to everyday baking or to cakes and pastry.",
    aka: ["flour"],
    body: `Flour, unqualified, means wheat flour, which is made by grinding the wheat kernel and, for white flour, sifting away the bran and the germ to leave the starchy endosperm. Other grains and seeds are milled into flour too, and rye and spelt are the most important of them in baking, but none forms gluten as wheat does, and wheat flour remains the basis of nearly all bread, cakes and pastry.

## Protein and what it means

The single most useful fact about a wheat flour is its protein content, printed on the nutrition panel of every Australian packet as grams per 100 grams. Most of that protein is glutenin and gliadin, which form gluten when the flour is wetted and worked. A flour with more protein forms more gluten and gives a stronger, more elastic dough that holds the gas of fermentation and bakes into a chewy, open loaf. A flour with less forms a weaker network and gives a tender, short or fine-crumbed result.

The protein reflects the wheat it was milled from. *Hard* wheats, grown in drier climates, have hard kernels and more protein; *soft* wheats have softer kernels and less. Australia grows both, and much of its wheat falls in between. As a general guide, cake flours run from about 7 to 9 per cent protein, Australian plain flours from about 9.5 to 11 per cent, and bread or baker's flours from about 12 to 14 per cent. These ranges overlap, and brands differ; the panel on the packet is the reliable guide.

## White and wholemeal

White flour is the endosperm alone. Wholemeal flour contains the whole kernel, bran and germ included, in the proportions in which they grew. The bran and germ add flavour, fibre, oils and vitamins, but they also cut through the gluten network and absorb more water, so wholemeal doughs are heavier and need more liquid than white ones. The oil of the germ goes rancid in time, and wholemeal flour keeps less well.

## Fortification

Under the Food Standards Code, wheat flour sold in Australia for making bread must contain added thiamin, required since 1991, and folic acid, required since 2009 to reduce the incidence of neural tube defects in babies. Flour represented as organic is exempt from the folic acid requirement. Neither addition affects how the flour behaves.

## A short history

For most of its history wheat was ground between two stones, and the meal was sifted through cloth to remove as much of the bran as the miller's customer could pay for; fine white flour was expensive and wholemeal the ordinary bread of the poor. The roller mill, developed in Hungary in the middle of the nineteenth century, broke the grain between pairs of steel or porcelain rollers in a series of stages and separated the endosperm from the bran and germ far more cleanly. By the end of the century it had displaced the millstone in commercial milling across Europe, North America and Australia, and white flour became cheap. Stone-ground flour is still made, and because the stones crush the germ into the flour it has more flavour and keeps less well.

Wheat was sown in New South Wales within months of the First Fleet's arrival, but the varieties brought from England were ill suited to the climate and to rust, a fungal disease. William Farrer, working near Canberra in the 1880s and 1890s, crossed English, Indian and Canadian wheats to breed varieties that resisted rust and drought, and his Federation wheat, released in 1901, became the most widely grown variety in the country. Australia has been one of the world's large wheat exporters since. Its wheat is graded for milling by protein and hardness, from the hard, high-protein grades used for bread flour to the soft grades used for biscuits and noodles.

## Choosing a flour

The choice follows what the gluten should do. Bread, pizza and other yeasted doughs that need to stretch and hold gas take bread flour, or plain flour for softer rolls and flatbreads. Shortcrust pastry, biscuits, muffins and most everyday cakes take plain flour. Fine, tender sponges and butter cakes are best with cake flour, or plain flour lightened with cornflour. Fresh pasta is made with 00 flour or with plain flour, and with durum semolina in the southern Italian manner. Self-raising flour is plain flour with the leavening already added, a convenience much used in Australian recipes for scones and cakes.

## Storage

Flour keeps best in an airtight container in a cool, dry cupboard, where white flour will last for many months. Wholemeal and other whole-grain flours are better kept in the refrigerator or freezer if they will not be used within a couple of months. Pantry moths and weevils are the commonest problem, and freezing a new bag for a few days kills any eggs it contains. Self-raising flour slowly loses its leavening power and is best used within its best-before date.

## The gear

Flour needs little equipment beyond a scale and an airtight container large enough to take a whole bag, so that the flour is not left in its paper. A fine sieve does everything a flour sifter does and also strains sauces and dusts icing sugar, so the sifter, which does one job, is not worth a drawer. Sifting serves to remove lumps and to combine flour evenly with a leavener or cocoa; where flour is weighed, it is not needed for accuracy.`,
    sources: [MCGEE_DOUGHS, { work: "hamelman" }, { work: "bakewise" }, { work: "alexander" }, { work: "fsanz" }],
    practice: [
      {
        name: "Wholemeal soda bread",
        serves: 8,
        shows:
          "How wholemeal flour behaves. Its bran absorbs more liquid than white flour and cuts through the gluten, so the dough is wetter than a white one would be and bakes into a close, tender loaf; it needs no kneading because a strong network is neither possible nor wanted.",
        ingredients: ["250 g wholemeal flour", "200 g plain flour", "1 tsp bicarbonate of soda", "1 tsp salt", "400 ml buttermilk", "1 tbsp honey"],
        steps: [
          "Heat the oven to 220 °C (200 °C fan) and dust a baking tray with flour.",
          "Stir the two flours, the bicarbonate of soda and the salt together in a large bowl, breaking up any lumps of bicarbonate.",
          "Whisk the buttermilk with the honey, pour it into the flour and mix with a spoon or one hand only until there is no dry flour left. The dough will be soft and sticky.",
          "Turn it onto a floured bench and shape it in a few movements into a round about 18 cm across. Set it on the tray and cut a deep cross into the top with a floured knife, almost to the base.",
          "Bake at once for 15 minutes, then lower the oven to 200 °C (180 °C fan) and bake for 20 to 25 minutes more, until the loaf is well browned and sounds hollow when tapped underneath.",
          "Wrap it in a clean tea towel for a soft crust, or cool it on a rack for a crisp one, and leave it at least 30 minutes before cutting.",
        ],
      },
      {
        name: "Shortbread with cornflour",
        serves: 16,
        shows:
          "The opposite end of the range from bread. Plain flour lightened with cornflour carries less gluten-forming protein, and the butter coats what there is, so the shortbread is tender and sandy rather than tough.",
        ingredients: [
          "250 g unsalted butter, softened",
          "100 g caster sugar",
          "300 g plain flour",
          "75 g cornflour",
          "1 pinch salt",
          "1 tbsp caster sugar, extra, for sprinkling",
        ],
        steps: [
          "Heat the oven to 160 °C (140 °C fan) and line a 20 × 30 cm slice tin with baking paper.",
          "Beat the butter and sugar together with a wooden spoon or a mixer on low speed until smooth and pale, about 2 minutes.",
          "Sift in the flour, cornflour and salt and mix on low speed, or by hand, only until the mixture comes together as a soft dough.",
          "Press it evenly into the tin with floured fingers and smooth the top. Prick it all over with a fork and mark it into 16 fingers with a knife, cutting about halfway through.",
          "Bake for 35 to 40 minutes, until pale golden all over and firm at the edges; it should colour only lightly.",
          "Sprinkle with the extra sugar while hot, cut through along the marks, and leave the shortbread to cool completely in the tin before lifting it out. It keeps for two weeks in an airtight tin.",
        ],
      },
    ],
    groups: [
      { title: "Wheat flours", members: ["plain-flour", "self-raising-flour", "bread-flour", "cake-flour", "00-flour", "wholemeal-flour"] },
      { title: "Other grains", members: ["rye-flour", "spelt-flour"] },
      { title: "Starch", members: ["cornflour"] },
    ],
    related: ["gluten", "baking-is-chemistry", "making-bread", "starch", "baking-pantry"],
  },
  {
    slug: "plain-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Plain flour",
    summary: "White wheat flour of moderate protein, without added leavening, used for most everyday baking and cooking.",
    aka: ["all-purpose flour", "all purpose flour", "plain white flour", "white flour"],
    body: `Plain flour is the general-purpose white wheat flour of the Australian kitchen, the equivalent of American all-purpose flour and British plain flour.

## Character

It is milled from a blend of wheats chosen to give a moderate protein content, usually between about 9.5 and 11 per cent in the brands sold in Australian supermarkets. That is enough to form a workable gluten network without making cakes or pastry tough, and it makes plain flour the default for shortcrust pastry, biscuits, muffins, pancakes, batters, roux and the thickening of sauces and gravies.

## In bread

Plain flour makes acceptable bread, especially soft rolls, flatbreads and enriched loaves, but its gluten is weaker than that of bread flour. A crusty, open-crumbed loaf made with it will spread more and rise less, and the dough tolerates less water. American recipes that specify all-purpose flour for bread were written for a flour that is often a percentage point or so higher in protein, and an Australian baker may prefer bread flour for them.

## Buying and storing

Plain flour is sold in every supermarket, usually in 1 and 2 kilogram bags. It keeps for many months in an airtight container in a cool, dry place.`,
    sources: [MCGEE_DOUGHS, { work: "alexander" }],
    substitutes: [
      { slug: "bread-flour", name: "Bread flour", note: "Chewier and tougher in cakes and pastry; fine in bread" },
      { slug: "cake-flour", name: "Cake flour", note: "Too weak for bread; more tender in cakes" },
    ],
    related: ["flour", "gluten", "pastry", "roux"],
  },
  {
    slug: "self-raising-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Self-raising flour",
    summary: "Plain flour with baking powder already mixed through it, widely used in Australian recipes for cakes and scones.",
    aka: ["self raising flour", "self-rising flour", "self rising flour", "sr flour"],
    body: `Self-raising flour is plain flour to which a chemical leavener has been added during milling. It is a fixture of Australian, British and New Zealand home baking, and countless recipes for scones, butter cakes, sponges and pikelets call for it.

## What it contains

Australian self-raising flours list their leaveners as raising agents by code number, commonly 450, 341 and 339, which are phosphate acids such as sodium acid pyrophosphate, and 500, sodium bicarbonate, the alkali; together they make up a baking powder. Unlike American self-rising flour, Australian self-raising flour contains no added salt. The quantity of leavening is set for general use, which suits most cakes but may be too much for a delicate sponge or too little for a heavy fruit cake.

## Making it

Self-raising flour is easily made at home, and making it allows the leavening to be adjusted. The usual Australian rule is two level teaspoons of baking powder to each cup, or about 150 grams, of plain flour. The two should be sifted together two or three times so that the powder is evenly distributed; pockets of baking powder leave bitter, discoloured spots in the crumb.

## Using and storing

Where a recipe calls for self-raising flour and also adds baking powder or bicarbonate of soda, the additional leavening is deliberate, often to counter heavy or acidic ingredients, and should be kept. Baking powder in the flour slowly loses its strength, particularly in humid conditions, and a packet that is long past its best-before date produces flat, dense cakes. It is better to buy self-raising flour in quantities that will be used within a few months.`,
    sources: [{ work: "alexander" }, { work: "bakewise" }],
    substitutes: [
      { slug: "plain-flour", name: "Plain flour with baking powder", note: "Two teaspoons of baking powder to each 150 g of flour, sifted together" },
    ],
    related: ["leaveners", "plain-flour", "cake-methods", "scones"],
  },
  {
    slug: "bread-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Bread flour",
    summary: "White wheat flour of high protein, milled from hard wheats to give the strong, elastic gluten that yeasted doughs need.",
    aka: ["strong flour", "strong white flour", "baker's flour", "bakers flour", "high protein flour", "high-protein flour"],
    body: `Bread flour, sold in Australia as *baker's flour* or *strong flour*, is white flour milled from hard wheats and usually contains about 12 to 14 per cent protein.

## Character

The higher protein forms a more abundant and more elastic gluten network. A dough made with it can absorb more water, stretches further before tearing and holds the carbon dioxide of fermentation better, so that it rises higher and keeps its shape. The baked loaf has a chewier crumb, often more open, and a crust that browns well. Bread flour also tolerates the long fermentations and high hydrations of artisan baking, which would leave a weaker flour slack and sticky.

## Uses

It is the flour for crusty loaves, sourdough, baguettes, bagels, pizza and enriched doughs such as brioche, whose butter and eggs would otherwise overwhelm a weak gluten network. It is not suited to cakes, biscuits or shortcrust pastry, which it makes tough. Some bakers use a proportion of it in puff pastry and croissant dough for the strength needed to roll the layers thin.

## Buying

Supermarkets sell bread flour alongside plain flour, and flour mills and specialist suppliers sell stronger flours still, sometimes labelled by their intended use, such as pizza or high-gluten. The protein on the nutrition panel is the guide. Bread mixes, by contrast, contain yeast, salt and improvers, and are not the same thing.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS],
    substitutes: [{ slug: "plain-flour", name: "Plain flour", note: "A softer loaf that rises less; reduce the water a little" }],
    related: ["making-bread", "gluten", "yeast-and-fermentation", "flour"],
  },
  {
    slug: "cake-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Cake flour",
    summary: "Very fine white flour of low protein, milled from soft wheat, that gives cakes a tender, fine-grained crumb.",
    aka: ["soft flour", "low protein flour", "low-protein flour"],
    body: `Cake flour is white wheat flour milled from soft wheat to a very fine texture, with a protein content of about 7 to 9 per cent.

## Character

With so little protein, cake flour forms only a weak gluten network, and cakes made with it are tender, light and fine-grained. American cake flour is usually also chlorinated, a bleaching treatment that alters its starch so that it absorbs more water and sugar and sets a batter more firmly; this allows the high-sugar, high-liquid cakes of American baking to hold their shape without collapsing. Corriher discusses the effects of chlorination at length. The Food Standards Code permits chlorine as a bleaching agent for any food, with a limit on the chlorine left in it, but a processing aid need not be declared on the packet, so whether a particular flour has been treated cannot be told from its label. Cake flour bought in Australia is best thought of as a low-protein, finely milled flour, and American recipes developed for chlorinated flour may need adjusting, usually by a little less liquid or sugar.

## Availability in Australia

Cake flour is not stocked as widely as plain and self-raising flour, but some supermarkets carry it under small brands, and specialist baking suppliers sell it. Some is sold as *cake and pastry flour*, and there is also a self-raising version.

## Making do with plain flour

Most cake recipes give good results with plain flour. Where a finer crumb is wanted, the Australian practice of replacing part of the flour with cornflour lowers the protein: about an eighth to a sixth of the plain flour by weight, or two tablespoons in each cup, is replaced with cornflour and the two are sifted together several times. The traditional Australian sponge, made with a large proportion of cornflour, is built on the same idea.`,
    sources: [{ work: "bakewise" }, MCGEE_DOUGHS],
    substitutes: [
      { slug: "plain-flour", name: "Plain flour with cornflour", note: "Replace an eighth to a sixth of the plain flour with cornflour and sift" },
      { slug: "plain-flour", name: "Plain flour", note: "A slightly coarser, firmer crumb" },
    ],
    related: ["cake-methods", "cornflour", "gluten", "flour"],
  },
  {
    slug: "00-flour",
    kind: "ingredient",
    parent: "flour",
    name: "00 flour",
    summary: "Italian white wheat flour of the finest milling grade, used for pizza, fresh pasta and pastry, whose protein content varies with its purpose.",
    aka: ["tipo 00", "tipo 00 flour", "doppio zero", "doppio zero flour", "pizza flour"],
    body: `00 flour, *doppio zero* or *tipo 00*, is the Italian classification for the most refined grade of soft wheat flour. The grades, 00, 0, 1, 2 and *integrale* (wholemeal), describe how much of the kernel beyond the endosperm the flour contains, measured by its mineral, or ash, content after burning. 00 is the whitest and most finely milled.

## Character

The grade says nothing about protein, which is a common misunderstanding. 00 flours range from about 9 per cent protein, for cakes and pastry, to 12 or 13 per cent, for pizza and long-fermented bread. The bag usually says what the flour is for, and some give its strength as a *W* value, a measure of dough strength taken with an alveograph and used in Italy. Flours sold for pizza mostly fall between about W 200 and W 320, and the Associazione Verace Pizza Napoletana asks for a medium-strength flour of W 250 to 320 for Neapolitan pizza. Because it is so finely milled, 00 flour absorbs water quickly and gives a silky, smooth dough.

## Uses

For Neapolitan-style pizza, a strong 00 gives a dough that stretches thin and bakes with a crisp, blistered, tender crust in a very hot oven. In a domestic oven, which cannot approach the temperature of a wood-fired one, many bakers prefer bread flour or a blend, since 00 flour without added malt browns slowly. For fresh egg pasta, 00 flour gives a smooth, supple sheet, though plain flour serves well.

## Buying

00 flour is sold in Australian supermarkets and Italian grocers, often imported, with bags labelled for pizza, pasta or general use.`,
    sources: [{ work: "hazan" }, MCGEE_DOUGHS],
    substitutes: [
      { slug: "plain-flour", name: "Plain flour", note: "For pasta and pastry, a slightly less silky dough" },
      { slug: "bread-flour", name: "Bread flour", note: "For pizza, chewier and browns more readily" },
    ],
    related: ["fresh-egg-pasta", "pasta", "making-bread", "flour"],
  },
  {
    slug: "wholemeal-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Wholemeal flour",
    summary: "Flour milled from the whole wheat kernel, bran and germ included, with a fuller flavour and a heavier crumb than white flour.",
    aka: ["whole wheat flour", "wholewheat flour", "whole-wheat flour", "wholemeal plain flour", "stoneground flour"],
    body: `Wholemeal flour is ground from the whole kernel of wheat, with its bran and germ either retained or returned to the flour after milling. It is the Australian and British name; in North America it is *whole wheat flour*.

## Character

The bran, the kernel's outer coat, and the germ, its embryo, give wholemeal flour its brown colour, nutty flavour, fibre and much of its vitamin and mineral content. In baking they behave quite differently from the endosperm. The sharp particles of bran cut the strands of gluten, and both bran and germ absorb a good deal of water. A wholemeal dough therefore needs more water than a white one, often 5 to 10 per cent more of the flour weight, and gives a denser, lower-rising loaf. Many bakers combine wholemeal with white flour to keep some lightness, or give a wholemeal dough a long rest after mixing so that the bran softens.

## Kinds

Wholemeal flour is sold in fine and coarse grinds, and in plain and self-raising forms. Stone-ground flour is milled between stones rather than steel rollers and keeps the germ intact through the process; it is often coarser and more flavourful. *Wholegrain* flour may contain whole or cracked grains.

## Storing

The germ contains oils that oxidise and turn rancid, and wholemeal flour keeps for a few months at most in a cupboard. It lasts much longer sealed in the refrigerator or freezer, and should smell sweet and nutty rather than bitter or stale.`,
    sources: [MCGEE_DOUGHS, { work: "hamelman" }],
    substitutes: [{ slug: "plain-flour", name: "Plain flour", note: "Lighter and milder; reduce the liquid" }],
    related: ["making-bread", "gluten", "flour"],
  },
  {
    slug: "rye-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Rye flour",
    summary: "Flour from the rye grain, which forms little gluten and makes dense, moist, sour breads of northern and eastern Europe.",
    aka: ["rye", "light rye flour", "dark rye flour", "wholemeal rye flour", "wholegrain rye flour"],
    body: `Rye is a cereal grass related to wheat and hardier than it, long grown in the cold, poor soils of northern and eastern Europe. Its flour makes the dark, dense breads of Germany, Scandinavia, Poland and Russia.

## Character

Rye flour contains proteins similar to those of wheat, but they form very little gluten. The structure of a rye bread comes instead from *pentosans*, gummy carbohydrates that absorb many times their weight in water and give rye doughs their sticky, paste-like consistency. Rye is also rich in amylase, an enzyme that breaks down starch, and in a dough that is not acidic enough the enzyme degrades the starch during baking and leaves a gummy, collapsed crumb. Bakers of rye therefore acidify the dough, traditionally with sourdough, which both controls the enzyme and gives rye bread its characteristic sourness. Hamelman treats rye breads and their sourdoughs in detail.

## Kinds

Light rye flour has had most of the bran sifted out; dark or wholemeal rye contains more or all of it. Coarse rye meal and cracked rye are used in pumpernickel and other heavy breads.

## Uses

A small proportion of rye, 10 to 20 per cent of the flour, adds flavour and keeping quality to a wheat loaf without much changing its handling. Breads that are mostly rye are mixed rather than kneaded, shaped with wet hands, and given a long bake. They are best sliced the day after baking, since the crumb is sticky while warm.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS],
    related: ["yeast-and-fermentation", "making-bread", "flour"],
  },
  {
    slug: "spelt-flour",
    kind: "ingredient",
    parent: "flour",
    name: "Spelt flour",
    summary: "Flour from spelt, an ancient relative of common wheat whose gluten is extensible but weak, giving a nutty flavour and a delicate dough.",
    aka: ["spelt", "white spelt flour", "wholemeal spelt flour", "dinkel"],
    body: `Spelt, *Triticum spelta*, is a species of wheat cultivated in Europe for thousands of years and revived in recent decades as an alternative to modern bread wheat. Its grains are enclosed in a tough husk that must be removed before milling.

## Character

Spelt contains gluten, and spelt flour is not suitable for people with coeliac disease. Its gluten differs from that of common wheat in balance: it is more extensible and less elastic, so that a spelt dough stretches readily but does not spring back and is easily over-mixed, when it becomes slack and sticky. Spelt doughs are therefore mixed gently and briefly, and they ferment more quickly than wheat doughs. The flavour is sweet and nutty.

## Uses

Spelt is sold as white and as wholemeal flour. Both make good bread, the white with a lighter crumb, and both can replace plain or wholemeal flour in many biscuits, muffins and pancakes. In bread a little less water is generally needed than for wheat, and a loaf baked in a tin supports the weaker dough.

## Buying and storing

Australian-grown spelt, much of it organic, is milled into flour sold in supermarkets, health-food shops and by flour mills. Wholemeal spelt, like other wholemeal flours, keeps best sealed in the refrigerator.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS],
    substitutes: [{ slug: "wholemeal-flour", name: "Wholemeal flour", note: "Stronger dough, less sweet" }],
    related: ["gluten", "making-bread", "flour"],
  },
  {
    slug: "cornflour",
    kind: "ingredient",
    parent: "flour",
    name: "Cornflour",
    summary: "A pure, fine starch used for thickening and for tenderising cakes, made in Australia from either maize or wheat.",
    aka: ["cornstarch", "corn starch", "wheaten cornflour", "maize cornflour", "maize starch"],
    body: `Cornflour, in Australia and Britain, is a refined starch powder, the product Americans call *cornstarch*. Despite the name, much of the cornflour sold in Australia is made from wheat.

## Maize and wheaten cornflour

Two products share the name. *Maize cornflour* is starch extracted from maize and contains no gluten. *Wheaten cornflour* is starch extracted from wheat, and although it is almost pure starch it may contain traces of gluten and is not suitable for people with coeliac disease. Australian packets state which they are, and recipes seldom distinguish between them. In most cooking they behave alike, though some cooks find that maize cornflour gives a slightly clearer and firmer gel.

## Thickening

Cornflour thickens by gelatinisation: its starch granules absorb water and swell when heated, and the liquid thickens as they do. It is first mixed with a little cold liquid to a smooth slurry, since dry starch added to hot liquid forms lumps, and the slurry is stirred into the hot liquid, which must then be brought to the boil for the starch to reach its full thickening power. A cornflour-thickened sauce is glossier and more translucent than one thickened with flour, and it needs only about half the weight for the same thickness. It thins if it is boiled or stirred for long, and it does not freeze well.

## In baking

In cakes and shortbread, cornflour replaces part of the wheat flour to lower its protein and make the crumb finer and more tender. The traditional Australian sponge uses it in large proportion, and plain flour lightened with cornflour stands in for cake flour. It is also used to stabilise meringue, as in pavlova, and to coat food before frying.`,
    sources: [MCGEE_DOUGHS, { work: "alexander" }, { work: "fsanz" }],
    substitutes: [{ slug: "plain-flour", name: "Plain flour", note: "Twice the weight to thicken, with a duller, more opaque finish" }],
    related: ["starch", "gels-and-thickening", "thickening-a-sauce", "cake-flour"],
  },
  {
    slug: "gluten",
    kind: "essay",
    name: "Gluten",
    summary: "The elastic network that wheat proteins form when flour is wetted and worked, how it develops and what weakens it.",
    body: `When wheat flour is mixed with water and worked, it becomes a dough that can be stretched, folded and blown up like a balloon by the gas of fermentation. No other common flour does this to the same degree. The property comes from *gluten*, a network formed by two of wheat's storage proteins, and the control of that network is much of the craft of baking: developing it fully for bread, and limiting it for cakes, biscuits and pastry.

## Glutenin and gliadin

About four-fifths of the protein in wheat flour consists of two groups of proteins, the *glutenins* and the *gliadins*, which the plant stores in the endosperm as food for the germinating seed. In dry flour they are separate and inert. When water is added they hydrate and begin to bond to one another.

The two contribute different qualities. Glutenin molecules are long chains that link end to end, through bonds between sulphur atoms, into very long, coiled strands. These strands give dough its *elasticity*, its tendency to spring back when stretched. Gliadin molecules are smaller and more compact, and lie among the glutenin strands, lubricating them and allowing them to slide past one another. They give dough its *extensibility*, its ability to stretch without tearing. A good bread dough needs both. Too much elasticity and the dough fights the baker and shrinks back when rolled; too much extensibility and it spreads and cannot hold its shape. The balance differs between wheats, which is part of why some flours make better bread than others, and why spelt, with a relatively extensible gluten, handles so differently from common wheat.

## How gluten develops

Gluten forms in two ways, by mechanical work and by time. Kneading stretches and folds the dough repeatedly, which unfolds the protein molecules, aligns them and brings them into contact so that they bond into longer and more orderly sheets and strands. As this happens, a dough that began shaggy and torn becomes smooth, elastic and slightly glossy. Bakers test it with the *windowpane test*: a small piece of well-developed dough can be stretched between the fingers into a membrane thin enough to let light through before it tears.

Time does much of the same work without kneading. Once flour is hydrated, the proteins bond spontaneously, and enzymes in the flour trim them in ways that help them align. A dough left to stand develops gluten slowly by itself. This is the basis of the *autolyse*, a rest of flour and water before the remaining ingredients are added, and of no-knead bread, in which a wet dough is left for many hours and develops a strong network with almost no handling. Folding the dough at intervals during its first rise, rather than kneading it at the start, is a middle course widely used for wet doughs.

Salt strengthens gluten. It reduces the electrical repulsion between protein molecules, allowing them to pack more closely, and a salted dough is tighter and less sticky than an unsalted one. Some bakers add the salt after the autolyse for this reason, so that the dough is easier to stretch while the network first forms. Acidity in moderation also strengthens gluten, though the strong acidity of a long-fermented sourdough begins to weaken it.

## What weakens it

Everything that comes between the proteins weakens the network. Fat coats them and prevents their bonding; this is the shortening effect that makes butter-rich doughs tender. Sugar competes for water, so that the proteins are less fully hydrated, and a sweet dough develops more slowly and less completely. Bran particles and the germ in wholemeal flour cut through the strands and dilute the gluten-forming protein. Enzymes, whether from the flour, from too long a fermentation, or from certain fruits added raw, break the proteins down. Too much water dilutes the network, and too little leaves the proteins unable to move and bond.

Cooks use these effects deliberately. Pastry is made with cold fat, a minimum of water and very little working, so that only enough gluten forms to hold it together. Cake batters are mixed only until the flour disappears, since further beating develops gluten and gives a tough, tunnelled crumb. Muffin batter is famously left lumpy for the same reason. Pastry that has been rolled is rested in the refrigerator before baking so that the gluten relaxes; a tense dough shrinks in the oven. Bread dough that resists shaping is likewise left for a few minutes, after which it stretches easily.

## Gluten beyond bread

Pasta and noodles also depend on gluten, though they want a different quality of it. Fresh egg pasta is kneaded until smooth and then rested so that the network relaxes and the sheet can be rolled thin without springing back. Dried pasta in the Italian tradition is made from durum wheat semolina, whose gluten is strong but comparatively inelastic, which lets the dough be extruded through dies and gives the cooked pasta its firm bite. Chinese and Japanese wheat noodles are often made with alkaline salts, *kansui* in Japanese, which tighten the gluten and give ramen its springy chew and yellow colour.

Gluten can also be isolated. A ball of dough kneaded under running water loses its starch and leaves a rubbery, elastic mass of nearly pure gluten. Washed and cooked, this is *seitan*, or wheat gluten, long used in Chinese and Japanese Buddhist cooking in place of meat. Dried, powdered gluten is sold as *gluten flour* or vital wheat gluten, and a few per cent of it added to a weak or wholemeal flour strengthens the dough.

## Over-mixing

A bread dough can be over-kneaded, though rarely by hand. Prolonged high-speed mixing in a machine eventually breaks down the network, and the dough becomes sticky, slack and unable to hold its shape. Over-mixing also beats in oxygen that bleaches the flour's pigments and dulls its flavour, a point Hamelman makes in favour of shorter mixing and longer fermentation.

## Gluten and the diet

Gluten triggers an immune reaction in people with coeliac disease, for whom even small quantities are harmful. Rye and barley contain related proteins, and oats may be contaminated with wheat. Gluten-free baking replaces the network with other binders, such as eggs, xanthan gum and psyllium, and the techniques differ from those of wheat baking; a gluten-free flour cannot simply be substituted for wheat in a bread recipe.

## A short history

Cooks made use of gluten long before anyone described it. Wheat gluten, washed from dough, has been eaten in China for well over a thousand years, and it became a staple of the vegetarian cooking of Buddhist monasteries there and later in Japan, where it is known as *fu*. In Europe the substance was first isolated and described in the eighteenth century by the Bolognese scientist Jacopo Bartolomeo Beccari, who washed the starch from wheat dough and noted that the elastic residue behaved more like an animal substance than a vegetable one. The two families of proteins that make it up were separated and named in the nineteenth century, and the account of how they bond, given above, belongs to the cereal chemistry of the twentieth.

The other half of the story is the breeding of wheat. The strong bread wheats of North America, Russia and Australia were selected over the nineteenth and twentieth centuries largely for the quantity and quality of their gluten, and the open, high-risen white loaf of the modern bakery depends on them. The flat and dense breads of earlier centuries, and of the regions that grew weaker wheats, reflect the flour available as much as the taste of the people who baked them.

## Seeing it for oneself

Gluten can be made visible in a few minutes. A small ball of dough made from plain flour and one made from bread flour, each kneaded under a trickle of cold water until the water runs nearly clear, leave behind elastic lumps of noticeably different size; the bread flour gives more, and a tougher, more rubbery one. The first practice recipe below does the same on a larger scale and cooks the result. The second shows the other way gluten forms: by time, in a wet dough left almost untouched.`,
    sources: [MCGEE_DOUGHS, { work: "hamelman" }, { work: "bakewise" }],
    related: ["flour", "making-bread", "autolyse", "pastry", "baking-is-chemistry"],
    practice: [
      {
        name: "Seitan simmered in soy and ginger",
        serves: 4,
        shows:
          "Gluten on its own. Washing a bread-flour dough removes the starch and leaves the protein network, which the kneading and resting have built and which holds together, firm and chewy, through an hour's simmering.",
        ingredients: [
          "1 kg bread flour",
          "600 ml water",
          "1.5 l water, extra, for simmering",
          "125 ml soy sauce",
          "40 g ginger, sliced",
          "4 cloves garlic, bruised",
          "2 spring onions, cut into lengths",
        ],
        steps: [
          "Mix the flour and water to a firm dough and knead it for about 10 minutes, until smooth and elastic. Put it in a bowl, cover it with cold water and leave it for an hour; the rest lets the network develop further and makes washing easier.",
          "Working in the bowl, knead and squeeze the dough under the water. The water turns milky with starch. Pour it off and refill the bowl, and repeat for 10 to 15 minutes, until the water stays nearly clear and what remains is a stringy, rubbery mass of about 300 g.",
          "Bring the extra water, soy sauce, ginger, garlic and spring onions to a simmer in a saucepan. Pull the gluten into four or five pieces and drop them in.",
          "Simmer very gently, partly covered, for 45 minutes to an hour, until the pieces are firm and springy. Keep the liquid below a boil, which makes the seitan spongy and full of holes.",
          "Leave the seitan to cool in its liquid. Slice it and stir-fry or braise it as for meat, or keep it in the liquid in the refrigerator for up to five days.",
        ],
      },
      {
        name: "A no-knead loaf",
        serves: 8,
        shows:
          "Gluten developed by time alone. A wet dough with very little yeast, left for most of a day, forms a strong, organised network with no kneading at all, and a covered pot supplies the steam it needs.",
        ingredients: ["500 g bread flour", "400 g water, at room temperature", "10 g salt", "1 g instant dried yeast", "plain flour, for dusting"],
        steps: [
          "Stir the flour, salt and yeast together in a large bowl, add the water and mix with a spoon until no dry flour remains. The dough will be shaggy and sticky.",
          "Cover the bowl and leave it at room temperature, about 20 to 24 °C, for 12 to 18 hours, until the dough has more than doubled, its surface is dotted with bubbles and it smells faintly of alcohol.",
          "Turn it onto a well-floured bench. Fold it over on itself from each side, then turn it seam down and draw it into a round under cupped hands. Set it seam down on a sheet of floured baking paper, cover it with a cloth and leave it for 1 to 2 hours, until it has grown by about half.",
          "Half an hour before baking, put a cast-iron or enamelled pot of about 5 litres with its lid in the oven and heat it to 240 °C (220 °C fan).",
          "Lift the loaf on its paper into the hot pot, cover it and bake for 30 minutes. Uncover it and bake for a further 15 to 20 minutes, until the crust is deep brown and the centre reads about 96 °C.",
          "Cool the loaf on a rack for at least an hour before cutting.",
        ],
      },
    ],
  },
  {
    slug: "yeast-and-fermentation",
    kind: "essay",
    name: "Yeast and fermentation",
    summary:
      "How yeast and bacteria raise and flavour bread, the forms of baker's yeast and how to convert between them, sourdough starters, and the effect of time and temperature.",
    body: `Bread rises because living organisms in the dough consume its sugars and give off carbon dioxide, which the gluten network traps as bubbles. The organism responsible in nearly all bread is a single species of yeast, *Saccharomyces cerevisiae*, the same species used to make beer and wine. In sourdough it works alongside other wild yeasts and lactic acid bacteria. The process, *fermentation*, does more than raise the dough. It develops its flavour, changes its texture and strengthens its structure, and its management is the larger part of making good bread.

## What yeast does

Yeast is a single-celled fungus. In a dough it feeds on simple sugars: a little of these comes from the flour itself, and more is released from the flour's starch by its own enzymes, the amylases. In the absence of oxygen, which in a dough is quickly used up, the yeast breaks the sugars down to carbon dioxide and alcohol. The carbon dioxide dissolves in the dough's water until it is saturated and then diffuses into the existing air bubbles, enlarging them. The alcohol and a range of other by-products, together with the acids produced by bacteria, give fermented bread its aroma and taste. Most of the alcohol evaporates during baking.

Yeast activity depends strongly on temperature. It is slow below about 10 °C, increases steadily through the twenties, and is fastest at around 35 °C. Above about 40 °C the yeast is stressed, and at 55 to 60 °C it dies. Bakers do not aim for the fastest fermentation, however, because flavour develops more slowly than gas. A dough fermented quickly in a warm place rises well but tastes of little but yeast; one fermented slowly at a cooler temperature develops a fuller, more complex, slightly acidic flavour. Hamelman and most professional bakers aim for a dough temperature of about 24 to 26 °C at the end of mixing, and control it by adjusting the temperature of the water.

## Commercial yeast

Baker's yeast is sold in three forms, all the same species.

*Fresh yeast*, or compressed yeast, is a moist, crumbly, beige block of living cells. It is perishable and keeps for about two weeks in the refrigerator. It is crumbled into the flour or dissolved in some of the water. Bakeries use it widely; it can be bought from some bakeries and specialist suppliers.

*Active dry yeast* is yeast dried into coarse granules, in which an outer layer of dead cells protects the living ones within. It is traditionally dissolved in warm water, at about 38 to 43 °C, before use, though modern versions can often be mixed in directly.

*Instant yeast*, sometimes sold as rapid-rise or bread-machine yeast, is dried into finer particles at lower temperatures, so that more cells survive. It is more concentrated than active dry yeast, does not need to be dissolved first, and is mixed straight into the flour. Most of the dried yeast sold in Australian supermarkets in sachets is of this type.

Because the three contain different quantities of live yeast per gram, they are not used in the same weights. The proportions commonly used are about three parts fresh yeast to one and a half of active dry and one of instant. Put another way, active dry yeast is used at about 40 to 50 per cent of the weight of fresh, and instant yeast at about a third. A recipe calling for 21 grams of fresh yeast would take about 9 to 10 grams of active dry or 7 grams of instant. The conversions are approximate, and since the quantity of yeast affects the timing more than the result, the dough is judged by its rise rather than by the clock.

Dried yeast keeps for many months unopened; once opened it is best sealed and refrigerated. Yeast whose vigour is in doubt can be tested by dissolving it in warm water with a pinch of sugar. Within ten minutes it should foam.

## Sourdough

Before commercial yeast, bread was leavened with a portion of the previous batch's dough, and sourdough continues the practice. A *starter*, or *levain*, is a culture of flour and water in which wild yeasts and lactic acid bacteria have established a stable community. The yeasts, which are of several species, raise the dough. The bacteria, chiefly of the lactobacilli, produce lactic and acetic acids, which give the bread its sourness, help it keep, and lower the dough's pH so that the starter resists contamination by other organisms. The culture maintains itself largely through this acidity.

A starter is begun by mixing flour, often wholemeal or rye for the micro-organisms they carry, with water and refreshing it daily, discarding part and adding fresh flour and water, until after about one to two weeks it rises and falls predictably within some hours of each feeding. It is then maintained by regular feeding, at room temperature if used daily or in the refrigerator if used less often. Its proportions of water to flour vary: a stiff starter, at about 50 to 60 per cent hydration, favours acetic acid and a sharper sourness, while a liquid one, at 100 per cent or more, favours lactic acid and a milder, more yoghurt-like flavour. Cooler fermentation also favours acetic acid. Hamelman gives detailed schedules for both.

Sourdough ferments much more slowly than a dough made with commercial yeast, since the wild yeasts are fewer and the acidity restrains them. A sourdough loaf commonly takes most of a day from mixing to baking, or is left overnight in the refrigerator for its final proof, which also deepens its flavour.

## Pre-ferments

Between straight yeasted dough and sourdough lie the *pre-ferments*, portions of dough or batter made with a small amount of commercial yeast and left to ferment for several hours or overnight before being mixed into the final dough. The Italian *biga* is stiff; the *poolish*, named for Polish bakers who brought it to France, is a batter of equal weights of flour and water; *pâte fermentée* is simply a piece of ordinary dough kept from a previous batch. A pre-ferment brings some of the flavour and keeping quality of a long fermentation to a dough made in a few hours.

## Time and temperature

Fermentation time and temperature are interchangeable within limits, and the baker uses one to control the other. The amount of yeast sets the pace as well: less yeast gives a slower fermentation and allows a longer, cooler schedule. A dough left in the refrigerator, at about 4 °C, ferments very slowly, and many bakers *retard* shaped loaves overnight in this way, both for convenience and for flavour. Over-fermentation exhausts the sugars, weakens the gluten through acidity and enzyme activity, and gives a loaf that spreads, browns poorly, and tastes sour and alcoholic. Under-fermentation gives a dense loaf with a tight crumb that tears open in the oven.

Sugar and fat slow fermentation too. In small quantities sugar feeds the yeast, but above about 10 per cent of the flour weight it draws water from the yeast cells by osmosis and slows them, and fat coats the gluten and hinders the dough in holding gas. Sweet, rich doughs such as brioche and hot cross buns are therefore made with more yeast than a lean dough, often twice as much, and still rise more slowly.

## A short history

Leavened bread is very old. Bread raised by fermentation was baked in ancient Egypt, where brewing and baking were closely connected, and for most of history the baker's leaven was either a piece of old dough or the foam skimmed from fermenting beer, called *barm*. Nobody knew what caused the rise. In the 1850s and 1860s Louis Pasteur showed that fermentation is the work of living yeast cells, and the knowledge made it possible to grow a chosen strain deliberately. Compressed fresh yeast was produced commercially from the second half of the nineteenth century, at first in Vienna and then widely, and it gave bakers a leaven that was faster and more predictable than barm or sourdough. Active dry yeast followed in the twentieth century, and instant yeast, developed in France in the 1970s, is now the yeast of most home kitchens.

Fast, reliable yeast changed bread. Fermentations that had taken most of a night could be done in a couple of hours, and industrial baking eventually shortened them further with intensive mechanical mixing. The return in recent decades to long, slow fermentation, through pre-ferments, cold retarding and sourdough, has been largely a return to the flavour that the shorter methods gave up.

## The gear

Fermentation needs a container and a place at a known temperature. A straight-sided, clear container with a lid, marked at the dough's starting level, shows plainly when the dough has doubled, which a wide bowl does not. A probe thermometer, to measure the water and the dough, does more to make fermentation predictable than any proving cabinet; the baker controls the dough's temperature with the water, and a cool kitchen is managed by allowing more time. The refrigerator is the most useful fermentation tool a home baker has, since it allows the timetable to be set to suit the cook. An oven with only its light on is often close to 30 °C and serves as a warm place on a cold day.`,
    sources: [{ work: "hamelman" }, { work: "katz" }, MCGEE_DOUGHS],
    related: ["making-bread", "sourdough-starter", "proof", "gluten", "lacto-fermentation"],
    practice: [
      {
        name: "Focaccia with an overnight rise",
        serves: 8,
        shows:
          "Time and cold in place of yeast. A small quantity of yeast and a night in the refrigerator give a dough with more flavour, and a more open crumb, than the same dough risen quickly in a warm kitchen.",
        ingredients: [
          "500 g bread flour",
          "400 g water, cool",
          "10 g salt",
          "2 g instant dried yeast",
          "80 ml extra virgin olive oil",
          "2 sprigs rosemary, leaves picked",
          "1 tsp sea salt flakes",
        ],
        steps: [
          "Stir the flour, salt and yeast together, add the water and mix until no dry flour remains. Cover and leave for 30 minutes.",
          "With a wet hand, lift one side of the dough, stretch it up and fold it over the rest. Turn the bowl a quarter and repeat, four times in all. Cover and repeat this set of folds twice more at 30-minute intervals.",
          "Cover the bowl tightly and refrigerate it for 12 to 24 hours. The dough will rise slowly by about half.",
          "Pour half the oil into a 23 × 33 cm baking tin. Turn the cold dough into it, turn it over to coat it in oil, and leave it at room temperature for 2 to 3 hours, gently stretching it towards the corners once or twice, until it fills the tin and is puffy and bubbled.",
          "Heat the oven to 230 °C (210 °C fan). Pour the rest of the oil over the dough, then press your fingertips straight down into it all over to make deep dimples. Scatter the rosemary and the salt flakes over the top.",
          "Bake for 20 to 25 minutes, until deep golden on top and crisp underneath when lifted with a spatula. Cool it in the tin for 5 minutes, then on a rack.",
        ],
      },
      {
        name: "Hot cross buns",
        serves: 12,
        shows:
          "A rich, sweet dough, in which sugar, butter and egg slow the yeast. The dough takes more yeast than a lean one, rises more slowly even so, and is baked lower so that its sugar does not burn before the crumb is set.",
        ingredients: [
          "500 g bread flour",
          "7 g instant dried yeast",
          "60 g caster sugar",
          "1 tsp salt",
          "2 tsp mixed spice",
          "1 tsp ground cinnamon",
          "250 ml milk, warmed to about 35 °C",
          "1 egg, beaten",
          "50 g unsalted butter, softened",
          "150 g sultanas",
          "50 g mixed peel",
          "75 g plain flour, for the crosses",
          "75 ml water, for the crosses",
          "2 tbsp caster sugar, extra, for the glaze",
          "2 tbsp water, extra, for the glaze",
        ],
        steps: [
          "Stir the bread flour, yeast, sugar, salt and spices together in a large bowl. Add the milk and egg and mix to a rough dough.",
          "Knead for about 5 minutes, then work in the butter a little at a time and knead for 8 to 10 minutes more, until the dough is smooth, elastic and no longer sticky. Knead in the sultanas and peel until evenly spread.",
          "Cover and leave in a warm place, about 26 °C, for 1½ to 2 hours, until doubled. It will be slower than a lean dough.",
          "Divide the dough into 12 pieces of about 95 g, shape each into a tight ball and set them in rows in a lined 23 × 33 cm tin, nearly touching. Cover and leave for 45 minutes to an hour, until they have grown by about half and press together.",
          "Heat the oven to 200 °C (180 °C fan). Mix the plain flour and water to a smooth, thick paste, spoon it into a piping bag or a plastic bag with a corner cut off, and pipe a line along each row of buns and then across, to make the crosses.",
          "Bake for 20 to 25 minutes, until well browned and the centre bun reads about 90 °C. Meanwhile, boil the extra sugar and water together for a minute to make the glaze, and brush it over the buns as soon as they come out of the oven.",
        ],
      },
    ],
  },
  {
    slug: "making-bread",
    kind: "technique",
    name: "Making bread",
    summary: "The stages of making a yeasted loaf, from mixing through fermentation, shaping and proofing to baking with steam and cooling.",
    body: `A loaf of bread is made in a sequence of stages that is the same in a bakery and a home kitchen: mixing, a first fermentation of the whole dough, division and shaping, a final rise of the shaped loaf, and baking. Each stage has a distinct purpose, and the quality of the bread depends more on how well each is judged than on the formula.

## Mixing

Mixing combines the ingredients, hydrates the flour and begins to develop the gluten. The degree of development is chosen to suit the bread. An *intensive* mix, kneaded long and hard, produces a fully developed dough at once and a loaf with a fine, even, white crumb, as in a sandwich loaf. A *short* or *improved* mix develops the gluten partly and leaves the rest to fermentation and folding, which gives a creamier crumb, more flavour and a more open structure, the character of a rustic or artisan loaf. By hand, kneading for ten minutes or so develops most doughs well; a wet dough is better given a series of folds in the bowl.

## Bulk fermentation

The first rise, of the dough in one mass, is the *bulk fermentation*. It is the stage in which most of the bread's flavour develops and in which the gluten strengthens and organises. For a straight yeasted dough at about 24 to 26 °C it usually lasts one to three hours, during which the dough should roughly double in volume; a sourdough takes considerably longer. During bulk fermentation the dough is often folded once or several times: it is stretched out and folded over on itself, which degasses it slightly, evens its temperature, redistributes the yeast's food and strengthens the gluten. The traditional *knock back*, punching the dough down at the end of the rise, serves the same ends more roughly.

## Dividing and shaping

The dough is turned out, divided by weight, and each piece given a loose preliminary shape, a ball or a short cylinder. It is left to *bench rest*, covered, for fifteen to thirty minutes, while the gluten relaxes. It is then shaped into its final form. Shaping is not merely a matter of appearance. A well-shaped loaf has a taut outer skin of gluten that holds the gas and gives the loaf height, and a seam, underneath or uppermost in a basket, where the dough was sealed.

## Proofing

The shaped loaf is left for its final rise, the *proof*, on a floured cloth, in a tin or in a basket, called a *banneton*, that supports its shape. This rise is shorter than the bulk fermentation, often 45 minutes to an hour and a half at room temperature, or overnight in the refrigerator. The loaf is ready when it has grown by about half to three-quarters and a fingertip pressed gently into it leaves a dent that springs back slowly and only partly. If the dent springs back at once, the loaf needs more time; if it stays, the loaf is over-proofed and should be baked at once.

## Baking

Lean breads are baked in a hot oven, usually 220 to 250 °C, often on a preheated stone or steel or in a covered cast-iron pot, so that heat enters the base of the loaf quickly. Just before baking the loaf is *scored* with a razor or very sharp knife. The cuts control where it opens as it expands in the first minutes of baking, the *oven spring*; an unscored loaf bursts at its weakest point.

Steam is introduced during the first part of the bake. Moisture condensing on the cool surface of the loaf keeps the skin soft and stretchy so that the loaf can expand fully, and it gelatinises the starch on the surface, which later gives the crust its gloss and crispness. Bakeries inject steam into their ovens. At home, a covered pot traps the loaf's own steam, or a tray of boiling water or ice placed in the oven provides it; the steam is removed after 10 to 20 minutes so that the crust can dry and brown. Enriched breads, such as brioche and sandwich loaves, are baked at a lower temperature, around 180 to 200 °C, since their sugar and fat brown quickly.

## Cooling

Bread continues to cook as it cools. Its interior is still setting, and steam is still leaving the crumb. A loaf cut while hot has a gummy, compressed crumb. It should cool on a rack, so that the base does not go soggy, for at least an hour for a standard loaf and longer for large or rye loaves.

## A short history

The stages described here are those of the craft baker, and they changed little for centuries: a dough mixed by hand in a wooden trough, fermented, shaped and baked in a wood-fired masonry oven, heated by burning the fuel inside it and then swept out, so that the loaves baked on the hot floor in falling heat. The modern home oven, with a stone or a covered pot, imitates that floor and that enclosed, steamy heat.

Industrial baking took the stages apart in the twentieth century. The Chorleywood process, developed in Britain in 1961, replaced most of the bulk fermentation with a few minutes of very intense mechanical mixing and added fats and improvers, so that a loaf could go from flour to wrapped bread in a few hours; it and processes like it make most of the sliced bread sold in Britain and Australia. The long-fermented loaf survived in craft bakeries, and since the 1990s it has returned to many Australian towns and cities, largely in the form of sourdough.

## The gear

Bread needs fewer tools than its reputation suggests. A scale, a large bowl and the hands will make any loaf, and the following are worth having, roughly in order of usefulness.

A *bench scraper*, a flat rectangle of plastic or steel, divides dough, lifts a sticky dough from the bench, scrapes the bench clean and transfers chopped food to a pan, and earns its place several times over. A heavy lidded pot of cast iron or enamelled cast iron, preheated in the oven, gives a home loaf a crust and rise close to a baker's, by holding heat beneath the loaf and trapping its steam; it is the same pot that braises and makes stews. A *baking stone* or *steel* does the same for free-form loaves and pizza, with a tray of water for steam. A probe thermometer settles whether a loaf is done.

A *banneton*, a cane or wicker proofing basket, supports a soft dough as it proofs and marks the crust with rings of flour; a bowl lined with a heavily floured tea towel does the same. A *lame*, a razor blade on a handle, scores cleanly, though a new razor blade or a very sharp small knife will serve. A stand mixer kneads enriched doughs that are tiring by hand, but it is not needed for lean bread. A bread machine mixes, proofs and bakes in one, and does nothing else; its loaf is tall, soft and of one shape, and a cook who wants a crusty loaf will not get one from it.

## The method

1. Mix the flour and water, and rest for 20 to 30 minutes if making an autolyse.
2. Add the yeast or starter and the salt, and mix or knead until the dough is smooth and elastic.
3. Cover and leave to rise at about 24 to 26 °C until about doubled, folding the dough once or twice in the first part of the rise.
4. Turn out, divide by weight, pre-shape loosely and rest for 15 to 30 minutes.
5. Shape the loaves with a taut skin and place them seam up in floured baskets or seam down on a cloth or tray, or in tins.
6. Proof until the dough springs back slowly when pressed, or refrigerate overnight.
7. Preheat the oven, with a stone or pot, to 230 to 250 °C.
8. Turn the loaf out, score it, and bake with steam for the first 15 to 20 minutes.
9. Remove the steam or the lid and bake until the crust is deep brown and the centre reaches about 96 °C.
10. Cool on a rack for at least an hour before slicing.

## Faults and their causes

A dense, heavy loaf with a tight crumb is usually under-fermented or under-proofed, or made with too weak a flour or too little water. A loaf that spreads flat and browns poorly, with a sour or alcoholic smell, is over-proofed. A loaf that tears open along its side rather than at its score was under-proofed, poorly shaped, or baked without enough steam. A pale, soft crust indicates too low an oven or too little baking time; a thick, hard crust, too long a bake or too much flour on the surface. A large hole under the top crust, a *flying crust*, comes from poor shaping or a dough that dried on the surface during proofing.

## Variations

Enriched doughs, with butter, eggs, milk and sugar, ferment more slowly and are kneaded longer, since fat interferes with the gluten; in brioche the butter is worked in after the gluten has developed. No-knead breads use a wet dough, a small amount of yeast and a fermentation of twelve hours or more, and are baked in a preheated covered pot. Sourdough follows the same stages with a starter in place of commercial yeast, and with longer times throughout.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS, { work: "food-lab" }],
    suits: ["bread-flour", "wholemeal-flour", "rye-flour", "spelt-flour", "00-flour"],
    related: ["yeast-and-fermentation", "sourdough-starter", "pizza-dough", "proof", "oven-spring", "autolyse", "dutch-oven", "stand-mixer"],
    practice: [
      {
        name: "A crusty white loaf",
        serves: 8,
        shows:
          "Every stage of the method in a lean loaf: an autolyse, a kneaded dough, a bulk fermentation with folds, shaping with a taut skin, a proof judged by the finger, and a bake with steam trapped in a covered pot.",
        ingredients: ["500 g bread flour", "350 g water, at about 25 °C", "10 g salt", "4 g instant dried yeast", "plain flour, for dusting"],
        steps: [
          "Mix the flour and 330 g of the water until no dry flour remains. Cover and leave for 30 minutes.",
          "Sprinkle the yeast and salt over the dough, add the remaining 20 g of water, and squeeze and fold the dough in the bowl until they are worked in. Turn it out and knead for 5 to 8 minutes, until smooth and elastic.",
          "Return the dough to the bowl, cover it and leave it at about 24 °C for about 2 hours, until doubled. After 30 and 60 minutes, give it a set of folds: lift each side in turn, stretch it up and fold it over the middle.",
          "Turn the dough onto a lightly floured bench, shape it loosely into a round and leave it uncovered for 20 minutes. Then shape it again more tightly, drawing the surface taut around it, and place it seam up in a bowl lined with a heavily floured tea towel.",
          "Cover and proof for 45 minutes to an hour, until a floured fingertip pressed into it leaves a dent that fills back slowly and only partly. Meanwhile heat a lidded cast-iron or enamelled pot of about 5 litres in the oven at 250 °C (230 °C fan) for at least 30 minutes.",
          "Turn the loaf onto a sheet of baking paper, seam down, and cut a single slash about 1 cm deep across the top with a razor blade. Lift it on its paper into the hot pot, cover and bake for 20 minutes.",
          "Remove the lid, lower the oven to 230 °C (210 °C fan) and bake for 20 to 25 minutes more, until the crust is deep brown and the centre reads about 96 °C. Cool on a rack for at least an hour.",
        ],
      },
      {
        name: "A milk sandwich loaf",
        serves: 10,
        shows:
          "An enriched dough baked in a tin. Milk, butter and sugar soften the crumb and crust and brown quickly, so the dough is kneaded to full development for a fine, even crumb and baked lower than a lean loaf.",
        ingredients: [
          "500 g bread flour",
          "300 ml milk, warmed to about 30 °C",
          "30 g caster sugar",
          "9 g salt",
          "7 g instant dried yeast",
          "40 g unsalted butter, softened",
          "1 tsp butter, extra, for the tin",
        ],
        steps: [
          "Mix the flour, sugar, salt and yeast in a bowl, add the milk and mix to a rough dough. Knead for 5 minutes, then work in the butter and knead for 10 minutes more, until the dough stretches into a thin, translucent sheet.",
          "Cover and leave at about 25 °C for 1 to 1½ hours, until doubled.",
          "Butter a loaf tin of about 22 × 11 cm. Press the dough into a rectangle as long as the tin, then roll it up tightly from a short end, pinch the seam closed and set it in the tin seam down.",
          "Cover and leave for 45 minutes to an hour, until the dough has risen to about 2 cm above the rim of the tin. Heat the oven to 190 °C (170 °C fan) meanwhile.",
          "Bake for 30 to 35 minutes, until the top is deep golden and the centre reads about 90 °C. Turn the loaf out at once and cool it on its side on a rack for at least an hour before slicing.",
        ],
      },
    ],
  },
  {
    slug: "leaveners",
    kind: "essay",
    name: "Leaveners",
    summary: "How bicarbonate of soda, baking powder, beaten eggs, steam and air make cakes, biscuits and pastries rise, and how to choose and measure them.",
    body: `To leaven is to lighten a dough or batter by filling it with gas. Bread is leavened biologically, by yeast, and the subject is treated separately. Cakes, quick breads, scones and biscuits are leavened chemically, by compounds that release carbon dioxide when wetted or heated, and physically, by air beaten in and by steam. Most baked goods depend on a combination.

## The principle

A leavener does not create bubbles. Carbon dioxide released in a batter dissolves in its liquid and then diffuses into whatever small bubbles of air are already there, and as the oven heats, those bubbles expand further as the gas warms and water vaporises into them. A batter with few bubbles will rise poorly however much leavener it contains, and the fineness of a cake's crumb reflects the number and size of the air cells created when it was mixed. Creaming butter and sugar, or whisking eggs, therefore matters as much as the baking powder.

## Bicarbonate of soda

*Bicarbonate of soda*, sodium bicarbonate, called baking soda in North America, is an alkali. Combined with an acid in the presence of water, it reacts at once and releases carbon dioxide. On its own it releases a little gas when heated, but leaves a bitter, soapy-tasting sodium carbonate behind. It is therefore used in recipes that contain an acidic ingredient to react with: buttermilk, yoghurt, sour cream, lemon juice, brown sugar, golden syrup, honey, molasses, natural cocoa or chocolate.

Because the reaction starts as soon as the ingredients are wet, a batter leavened only with bicarbonate is baked promptly. Bicarbonate is about three to four times as powerful as baking powder by weight, and the quantities are small, typically a quarter to half a teaspoon to each cup of flour. Too much gives a coarse crumb, a dark colour and a chemical taste. Bicarbonate also raises the pH of a batter, which speeds browning and darkens cocoa; Anzac biscuits owe their colour and spread partly to the bicarbonate dissolved with their golden syrup.

## Baking powder

*Baking powder* is bicarbonate of soda mixed with one or more dry acids in the proportions that neutralise each other, and with a starch, usually cornflour or rice flour, which keeps the powder dry and separates the reactants. It needs only moisture, and heat, to work.

The acids differ in when they react. Some, such as cream of tartar and monocalcium phosphate, dissolve and react quickly at room temperature, releasing most of their gas during mixing. Others, such as sodium acid pyrophosphate and sodium aluminium sulphate, react slowly until the batter is heated. *Single-acting* baking powder contains one acid, *double-acting* two, one fast and one slow, so that some gas is produced in the bowl and the rest in the oven. Double-acting powders, common in North America, allow a batter to stand for some time before baking. Australian baking powders are commonly based on sodium acid pyrophosphate, often with a faster phosphate acid beside it; the pyrophosphate reacts partly on mixing and mostly with heat, and the powders behave in practice much like double-acting ones.

Corriher argues that many recipes use more baking powder than they need, and that excess leavening makes a cake rise and then fall, with a coarse, crumbly texture and a bitter edge. Around one to one and a quarter teaspoons per cup of flour suffices for most cakes. Baking powder loses its strength with age and humidity. A teaspoon stirred into hot water should fizz vigorously.

## Eggs

Beaten eggs hold air. Whites whisked to a foam can increase in volume about eightfold, as their proteins unfold at the surface of each bubble and bond into a fine film. Whole eggs, especially when warmed and whisked with sugar, hold a less stable but still substantial foam. These foams are the leavening of sponge cakes, génoises, angel food cakes, soufflés and meringues, which may contain no chemical leavener at all. In the oven the trapped air expands, water evaporates into the bubbles, and the egg proteins coagulate around them and fix the structure.

## Steam

Water turning to steam expands to well over a thousand times its volume, and steam is the principal leavener of several preparations. Choux pastry has a high water content and an egg-rich paste strong enough to hold the steam until the shell sets, which leaves the shell hollow. Puff pastry rises because the water in its many layers of butter and dough turns to steam and forces the layers apart. Yorkshire puddings and popovers rise in the same way from a thin batter poured into very hot fat. These rely on a high oven, which turns the water to steam quickly before the structure sets.

## Air

Air is incorporated mechanically in several ways. Creaming solid fat with sugar traps air in the fat, the sharp crystals of the sugar cutting small pockets into it; this is the basis of butter cakes and many biscuits. Whisking introduces air into eggs and cream. Sifting flour lightens it, though it adds less air to the finished product than is commonly supposed. Folding, the gentle combination of a light mixture with a heavier one, preserves air that has already been introduced.

## Other chemical leaveners

*Cream of tartar*, potassium bitartrate, a by-product of winemaking, is the acid of the oldest baking powders and is still sold alone. Mixed with bicarbonate of soda at about two parts to one by volume, it makes a quick-acting homemade baking powder that releases most of its gas in the bowl, and the batter must be baked at once. It is also used to stabilise egg-white foams. *Ammonium bicarbonate*, called baker's ammonia or hartshorn, was the leavener of northern European biscuits before baking powder. Heated, it breaks down entirely into ammonia, carbon dioxide and water, leaving no residue, and gives an exceptionally light, crisp texture. The ammonia escapes only from thin, dry biscuits and crackers; in a cake or a thick biscuit it remains and tastes unpleasant, and its use is limited to these.

## Choosing and measuring

Where a recipe uses both bicarbonate and baking powder, the bicarbonate neutralises the acid ingredients and the baking powder supplies most of the lift. Substitution between them is not direct: baking powder can replace bicarbonate only at about three to four times the quantity, and with some loss of browning; bicarbonate cannot replace baking powder unless an acid is added with it. Self-raising flour already contains baking powder, at about two teaspoons per 150 grams of flour. Chemical leaveners are measured with level spoons, or weighed, since small errors have large effects.

## A short history

Before the late eighteenth century a cake was raised by yeast or by eggs beaten for a long time, often an hour or more by hand. Chemical leavening began with *pearl ash*, a refined form of potash, the potassium carbonate leached from wood ashes, which American cooks found would lighten a dough containing sour milk; Amelia Simmons's *American Cookery* of 1796, the first cookery book written in the United States, calls for it. Bicarbonate of soda, purer and less harsh, replaced it in the first half of the nineteenth century, used with sour milk, buttermilk or cream of tartar as the acid.

Baking powder, in which the acid and the alkali are sold together, dry, followed. In 1843 the English chemist Alfred Bird made a powder of bicarbonate and cream of tartar for his wife, who could not eat eggs or yeast, and sold it. Phosphate acids, which react more slowly, were introduced in the United States later in the century, and the double-acting powders came from them. Self-raising flour, patented in England in the 1840s, carried the idea a step further, and it became one of the staples of the Australian kitchen; many of the country's best-known recipes, from scones to the butter cake, assume it.`,
    sources: [{ work: "bakewise" }, MCGEE_DOUGHS, { work: "alexander" }, { work: "larousse" }],
    related: [
      "self-raising-flour",
      "cake-methods",
      "scones",
      "biscuits",
      "meringue",
      "baking-is-chemistry",
      "baking-powder-and-bicarbonate-of-soda",
      "cream-of-tartar",
      "golden-syrup",
    ],
    practice: [
      {
        name: "Sticky gingerbread",
        serves: 12,
        shows:
          "Bicarbonate of soda doing two jobs: it reacts with the acids of the golden syrup and brown sugar to raise a dense, moist batter, and by raising the pH it darkens the crumb and deepens its flavour.",
        ingredients: [
          "125 g unsalted butter",
          "175 g golden syrup",
          "100 g brown sugar",
          "250 ml milk",
          "250 g plain flour",
          "1 tbsp ground ginger",
          "1 tsp ground cinnamon",
          "1 tsp bicarbonate of soda",
          "1 pinch salt",
          "2 eggs, beaten",
        ],
        steps: [
          "Heat the oven to 170 °C (150 °C fan) and line a 20 cm square tin with baking paper.",
          "Melt the butter, golden syrup and brown sugar together in a saucepan over a low heat, stirring, until the sugar has dissolved. Take it off the heat and stir in the milk, which cools the mixture.",
          "Sift the flour, ginger, cinnamon, bicarbonate of soda and salt into a large bowl. Pour in the syrup mixture and the eggs and whisk until smooth; the batter will be thin.",
          "Pour it into the tin at once and bake for 40 to 45 minutes, until risen, dark and springy in the centre, and a skewer comes out clean.",
          "Cool it in the tin. It is stickier and better the next day, wrapped, and keeps for a week.",
        ],
      },
    ],
  },
  {
    slug: "cake-methods",
    kind: "technique",
    name: "Cake methods",
    summary: "The ways of mixing a cake, creaming, whisking, rubbing in, melting, the muffin method, all-in-one and chiffon, and the texture each produces.",
    body: `Cakes are made from much the same ingredients, flour, sugar, fat, eggs and a liquid, in varying proportions, and they differ less in what goes into them than in how it is combined. The method of mixing determines how air is introduced, how the fat is distributed and how much gluten forms, and from these follow the texture of the crumb. English and Australian cookery books traditionally classify cakes by method, and recognising the method in a recipe tells the cook what to expect of it.

## Preparing to mix

Several matters apply to every method. Ingredients are best at the temperature the method calls for: for creaming, butter that is soft but still cool, at about 18 to 20 °C, so that it yields to a finger without being greasy, and eggs at room temperature, since cold eggs harden the butter and the mixture curdles. Tins are greased and lined before mixing begins, and the oven fully preheated, since a leavened batter begins to lose gas once it is mixed. Flour is folded in at the end of most methods and mixed only until it disappears, so that little gluten develops.

## Creaming

The *creaming* method makes butter cakes, pound cakes, cupcakes and many biscuits. Soft butter is beaten with caster sugar until pale and fluffy, which takes three to five minutes with an electric mixer. The sugar crystals cut small air pockets into the fat, and these become the cells that baking powder and steam enlarge in the oven. Eggs are then beaten in a little at a time, each addition emulsified before the next, and the flour is folded in alternately with any liquid, beginning and ending with flour. The result is a fine, soft, moderately close crumb. If the mixture curdles when the eggs are added, a spoonful of the measured flour usually brings it back; a curdled batter still bakes, but with a coarser texture.

## Whisking

The *whisking* method makes sponges. Eggs, or eggs separated into yolks and whites, are whisked with sugar until very thick and pale, so that the mixture falls from the whisk in a ribbon that holds its shape on the surface for a few seconds, the *ribbon stage*. Whole eggs whisk to a greater volume if warmed slightly first, over hot water, to about 40 °C. Sifted flour, and cornflour in the Australian sponge, is then folded in gently in two or three additions, cutting down through the middle and turning the mixture over, to keep the air. The foam is the leavening, and a true sponge contains no fat and no chemical leavener, though many Australian recipes add a little baking powder as insurance. A *génoise* is a whisked sponge enriched with melted butter, folded in at the end; it is firmer and keeps better. Sponges are baked as soon as they are mixed, and are among the lightest of cakes.

## Rubbing in

In the *rubbing-in* method, cold fat is rubbed into the flour with the fingertips, or pulsed in a food processor, until the mixture resembles fine breadcrumbs. The fat coats the flour particles and limits gluten, and the liquid is added only at the end and mixed briefly. The method is used for scones, rock cakes and some fruit cakes, and it is the method of shortcrust pastry. The texture is short and somewhat crumbly, and the cakes are best eaten fresh.

## Melting

The *melting* method is the simplest. Fat, sugar and often a syrup, such as golden syrup, treacle or honey, are melted together and stirred into the dry ingredients with eggs and liquid. No air is beaten in, and the leavening is chemical, usually bicarbonate of soda reacting with the acidic syrup. Gingerbread, brownies, many chocolate and banana cakes, and Anzac biscuits are made this way. The texture is dense, moist and often sticky, and such cakes keep well and improve over a day or two.

## The muffin method

The *muffin method* mixes the dry ingredients, flour, sugar, leavening and salt, in one bowl and the wet ones, melted butter or oil, eggs and milk or buttermilk, in another, and then pours the wet into the dry and stirs them together with a few strokes, only until the flour is moistened. The batter is left lumpy, with streaks of flour still visible. Because the fat is liquid and no air is creamed into it, the rise is wholly chemical, and because the mixing stops so early, little gluten forms. Muffins, many quick breads and some loaf cakes are made this way. The texture is coarser and more open than a creamed cake's, and tender if the batter has been left alone; stirred until smooth, the same batter bakes into tough muffins with peaked tops and long tunnels running up through the crumb.

## All-in-one

The *all-in-one* method combines every ingredient in one bowl and beats them briefly together. It depends on very soft butter or margarine, a little extra baking powder to make up for the air not creamed in, and an electric mixer. It gives a cake close to a creamed one in texture, a little denser, in a fraction of the time. A related technique, the *reverse creaming* or *two-stage* method used in some American baking, beats the fat into the dry ingredients first, coating the flour before liquid is added, and gives a very fine, tender crumb.

## Chiffon

*Chiffon* cakes combine the methods. Flour, sugar and leavening are mixed with oil, egg yolks and liquid to a smooth batter, and egg whites whisked separately to soft peaks are folded in. The oil, which stays liquid when cold, gives a moist, tender crumb and the whites a great lightness. Chiffon cakes are baked in an ungreased tube tin, so that the batter can cling to the sides as it rises, and cooled upside down so that the structure does not collapse before it has set.

## The method for a creamed butter cake

1. Preheat the oven to 170 to 180 °C, or 160 °C fan-forced, and grease and line the tin.
2. Beat soft butter and caster sugar until pale and fluffy, three to five minutes.
3. Beat in room-temperature eggs one at a time, mixing well after each.
4. Sift the flour with the leavening and salt.
5. Fold in the flour in three additions, alternating with the milk in two, until just combined.
6. Spread the batter in the tin and bake until a skewer comes out clean and the top springs back when pressed.
7. Cool in the tin for ten minutes, then turn out onto a rack.

## Judging doneness

A cake is done when it has risen and set, the top springs back when pressed lightly in the centre, the edges have begun to pull from the tin, and a skewer pushed into the middle comes out clean or with a few moist crumbs. A sponge is also judged by its sound: pressed gently, it should feel springy and make no bubbling noise. The centre of a butter cake, when done, is usually at about 93 to 99 °C.

## Faults and their causes

A cake that rises to a peak and cracks was baked in too hot an oven, or the batter was over-mixed. A cake that sinks in the middle was underbaked, contained too much leavening or sugar, or was disturbed before it had set. A coarse, open crumb with tunnels suggests too much leavening or over-mixing after the flour was added. A heavy, close layer at the base comes from under-creaming, curdled batter or flour that was not fully folded in. A dry cake was overbaked or measured with too much flour, the commonest error where flour is measured by the cup.

Muffins that are tough, with peaked tops and tunnels, were stirred too long. A sponge that is flat and rubbery lost its air, through under-whisked eggs, flour folded in too vigorously, or a batter left standing before it went into the oven.

## A short history

The cake as an English cook understood it until the eighteenth century was a sweetened, enriched yeast bread. The cake raised by eggs alone came first, in the whisked sponges and the pound cake of the eighteenth century, whose eggs were beaten for an hour or more to hold enough air. The creamed butter cake as it is now made depended on two later things: chemical leaveners, which made the long beating unnecessary, and cheap refined sugar. By the early twentieth century the methods in this article were settled, and the rotary egg-beater and then the electric mixer took most of the labour out of them.

In Australia cake-making became part of public life through the agricultural shows, where sponges, butter cakes and fruit cakes are judged in competition, and through the Country Women's Association, founded in the 1920s, whose cookery books collected the recipes of country kitchens. The Australian sponge, very light and often lightened further with cornflour, and the plain butter cake made with self-raising flour, are the classic forms. The butter cake, with the pound cake from which it descends, is treated in its own article.

## The gear

A cake needs a mixer, a tin and an accurate oven. A hand-held electric mixer creams butter and whisks eggs for a sponge perfectly well, and is enough for most home baking; a stand mixer does the same work hands-free and with larger quantities, and earns its space where bread dough is also kneaded. A large balloon whisk serves for folding as well as whisking, and a flexible spatula scrapes the bowl clean.

Tins are best of light-coloured aluminium or anodised aluminium, which conducts heat evenly; dark and non-stick tins absorb more radiant heat and brown the outside more quickly, and many makers advise lowering the oven by about 10 °C for them. Glass and ceramic dishes heat slowly and are better kept for puddings and crumbles. A pair of round tins of 20 cm, a 20 cm square tin, a loaf tin and a 12-hole muffin tin will make nearly every cake in an ordinary repertoire; a springform tin, whose side unclips, is wanted for cheesecakes and fragile cakes. Baking paper lines them all, a wire rack cools the cake, and a thin metal skewer tests it. An oven thermometer is worth more than any special tin, since an oven 20 °C out of true spoils more cakes than any fault of mixing.`,
    sources: [{ work: "bakewise" }, MCGEE_DOUGHS, { work: "alexander" }, { work: "pro-chef" }],
    suits: ["cake-flour", "self-raising-flour", "plain-flour", "cornflour"],
    related: ["leaveners", "baking-is-chemistry", "ribbon-stage", "ratios", "butter", "stand-mixer", "ovens"],
    practice: [
      {
        name: "Blueberry muffins",
        serves: 12,
        shows:
          "The muffin method. The wet ingredients are stirred into the dry with a few strokes and the batter is left lumpy, so that little gluten forms and the muffins bake tender, domed and even-crumbed rather than tough and tunnelled.",
        ingredients: [
          "300 g plain flour",
          "150 g caster sugar",
          "3 tsp baking powder",
          "½ tsp salt",
          "2 eggs",
          "250 ml milk",
          "100 g unsalted butter, melted and cooled",
          "1 tsp vanilla extract",
          "200 g blueberries, fresh or frozen",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan) and line a 12-hole muffin tin with paper cases.",
          "Whisk the flour, sugar, baking powder and salt together in a large bowl.",
          "In another bowl, whisk the eggs, milk, melted butter and vanilla together.",
          "Pour the wet ingredients into the dry and fold them together with a large spoon in about ten strokes, until the flour is just moistened; streaks of flour and lumps should remain. Fold in the blueberries, still frozen if they are frozen, in two or three strokes more.",
          "Divide the batter among the cases, filling them nearly to the top, and bake for 20 to 25 minutes, until risen and golden and a skewer in the centre of one comes out clean.",
          "Leave them in the tin for 5 minutes, then lift them onto a rack. They are best eaten the day they are made.",
        ],
      },
      {
        name: "A sponge sandwich with jam and cream",
        serves: 8,
        shows:
          "The whisking method in the Australian manner. Eggs and sugar whisked to the ribbon stage hold all the air the cake needs, the flour and cornflour are folded in without losing it, and the sponge goes straight into the oven.",
        ingredients: [
          "4 eggs, at room temperature",
          "150 g caster sugar",
          "75 g plain flour",
          "75 g cornflour",
          "1 tsp baking powder",
          "1 tsp butter, for the tins",
          "100 g raspberry jam",
          "250 ml thickened cream, whipped to soft peaks",
          "1 tbsp icing sugar, for dusting",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Butter two 20 cm round tins, line the bases with baking paper and dust the sides with a little flour.",
          "Sift the flour, cornflour and baking powder together three times, so that they are light and evenly mixed.",
          "Whisk the eggs with an electric mixer on high speed for 6 to 8 minutes, until thick and pale. Add the sugar a spoonful at a time and whisk for 3 to 4 minutes more, until the mixture has tripled in volume and a trail dropped from the beaters holds on the surface for several seconds.",
          "Sift the flour mixture over the eggs in three additions, folding each in gently with a large metal spoon or a balloon whisk, cutting down through the middle and turning the mixture over, until no flour is visible.",
          "Divide it between the tins, level it with a light touch and bake at once for 18 to 22 minutes, until the sponges are golden, have shrunk slightly from the sides and spring back when pressed lightly in the centre.",
          "Turn them out onto a rack lined with baking paper and leave them to cool completely. Sandwich them with the jam and the cream, and dust the top with icing sugar. Serve the same day.",
        ],
      },
    ],
  },
  {
    slug: "pastry",
    kind: "family",
    name: "Pastry",
    summary: "Doughs of flour, fat and water, worked so as to limit gluten, that bake into crisp, short, flaky or hollow casings and layers.",
    aka: ["pastry"],
    body: `Pastry is a dough of flour, fat and a little liquid, made to be rolled or piped and baked into a case, a lid, a layered sheet or a hollow shell. Unlike bread, whose aim is to develop gluten, most pastry is made to restrict it, and its character depends on how the fat is combined with the flour.

## What the fat does

In *short* pastries, such as shortcrust and sweet pastry, the fat is rubbed or creamed into the flour until it coats the particles finely. The coated flour cannot absorb much water or form a continuous gluten network, and the baked pastry is tender and crumbles cleanly; the word *short* means exactly this. In *laminated* pastries, puff and rough puff, the fat is kept in distinct layers or flakes separated by layers of dough. In the oven the water in the dough and butter turns to steam and pushes the layers apart, and the pastry rises in leaves. Shortcrust made with the butter left in larger pieces lies between the two, and is somewhat flaky.

*Choux* pastry, filo and hot-water pastry work differently. In choux, the flour is cooked with water and butter before the eggs are beaten in, and the paste is leavened by steam into hollow shells. Filo is a lean dough of strong flour stretched or rolled until almost transparent, with fat brushed between the sheets as they are assembled. Hot-water pastry is made by pouring boiling water and melted lard into the flour, which partly gelatinises the starch and gives a firm, mouldable dough that holds its shape as it bakes.

## Keeping it cold

For the short and laminated pastries, cold is the governing condition. Warm butter softens and blends into the flour, which spoils flakiness and makes the dough greasy and hard to roll. Fat, liquid and, in hot weather, the flour and the bench are kept cool; the dough is handled quickly and rested in the refrigerator before rolling and again before baking. The rests allow the gluten developed in rolling to relax, so the pastry does not shrink in the oven, and they firm the fat. Water is added sparingly, since more water means more gluten and tougher pastry, though too little leaves the dough crumbly and prone to cracking.

## A short history

The earliest pastry of European cookery was less a food than a container. Medieval cooks baked meat in thick cases of flour and water, called *coffins*, which held the filling, kept it moist through a long bake and allowed it to be stored, and which were not always eaten. Hot-water pastry and the raised pie descend from them. Richer pastries made with butter developed in the kitchens of the Renaissance, and by the seventeenth century French pastry cooks had the short and the layered pastries in recognisably modern forms; La Varenne's *Le Pâtissier françois*, of 1653, is among the first books devoted to them. The French classification, *pâte brisée*, *pâte sucrée*, *pâte feuilletée* and *pâte à choux*, was fixed in the professional kitchens of the nineteenth century.

The English-speaking world kept the pie. In Australia the meat pie, a shortcrust case filled with minced or diced beef in gravy and covered with a lid of puff pastry, became the country's characteristic hand-held food, sold hot from bakeries, from pie carts and at football grounds. The bakery pie competitions held in several states, and the pie floater of Adelaide, a meat pie served in a bowl of pea soup, belong to the same tradition.

## Choosing a pastry

Shortcrust is the plain, all-purpose pastry for savoury tarts, quiches and pies, and for sweet pies. Sweet pastry is richer and more delicate, for fruit and custard tarts. Puff pastry gives the highest rise and the most leaves, for vol-au-vents, millefeuille, sausage rolls and beef Wellington; rough puff gives a similar result for less effort and serves for pie tops and pasties. Choux is for profiteroles, éclairs and gougères. Filo makes thin, crackling layers for spanakopita, baklava and strudel. Hot-water pastry makes the free-standing raised pies of British tradition.

## Bought pastry

Ready-rolled frozen shortcrust and puff pastry are sold in every Australian supermarket, as is chilled and frozen filo. Many are made with vegetable fats; versions made with butter, labelled *butter puff* or *all-butter*, have markedly better flavour. Frozen sheets are thawed in the refrigerator or briefly at room temperature until just pliable, and used while still cold.

## The gear

Pastry needs a cool, smooth surface, a rolling pin and the tins. A plain wooden rolling pin without handles, about 45 to 50 centimetres long, gives the most even pressure and the best feel for the thickness of the dough; the tapered French pin turns more easily for rounds. Marble keeps the dough cool but is heavy and not necessary; a cold bench and quick hands serve as well. A food processor rubs fat into flour in seconds without warming it, and it is the one machine that earns its place for pastry, since it also makes breadcrumbs, purées and pesto. A pastry blender, a hand tool of curved wires for cutting fat into flour, does one job that fingertips or the processor already do.

Tart tins with a loose base allow a tart to be lifted out whole, and metal tins, which conduct heat quickly, crisp the base better than ceramic or glass. A pie dish of metal or enamelled steel bakes a better bottom crust than a ceramic one. Baking beads of ceramic or metal weigh down pastry for blind baking, though dried beans or rice, kept in a jar for the purpose, do the work as well. A bench scraper, a pastry brush and a sharp knife complete the kit.`,
    sources: [MCGEE_DOUGHS, { work: "pro-chef" }, { work: "larousse" }, { work: "alexander" }],
    groups: [
      { title: "Short", members: ["shortcrust-pastry", "sweet-pastry", "hot-water-pastry"] },
      { title: "Laminated", members: ["rough-puff-pastry", "puff-pastry", "filo-pastry"] },
      { title: "Cooked paste", members: ["choux-pastry"] },
    ],
    related: ["blind-bake", "gluten", "butter", "ratios", "food-processor-and-blender"],
    practice: [
      {
        name: "Apple pie",
        serves: 8,
        shows:
          "Shortcrust as a double crust, baked with its filling. The cold, lightly worked pastry stays tender and slightly flaky, and baking on a preheated tray in a hot oven cooks the bottom crust through before the fruit juices soak it.",
        ingredients: [
          "375 g plain flour",
          "1 pinch salt",
          "1 tbsp caster sugar",
          "225 g cold unsalted butter, diced",
          "100 ml iced water",
          "1.2 kg granny smith apples, peeled, cored and cut into 1 cm slices",
          "100 g caster sugar, extra",
          "2 tbsp cornflour",
          "1 tsp ground cinnamon",
          "1 tbsp lemon juice",
          "1 egg, beaten with 1 tbsp milk",
          "1 tbsp raw sugar",
        ],
        steps: [
          "Pulse the flour, salt, sugar and butter in a food processor until the butter is in pieces the size of small peas, or rub it in with the fingertips. Sprinkle over most of the iced water and pulse, or mix with a knife, until the dough clumps together when pressed, adding the rest of the water only if it is still dry.",
          "Divide the dough into two pieces, one a little larger, press each into a flat disc, wrap and chill for at least an hour.",
          "Toss the apples with the extra sugar, the cornflour, cinnamon and lemon juice.",
          "Heat the oven to 210 °C (190 °C fan) with a heavy baking tray on the lowest shelf. Roll the larger disc on a floured bench to about 3 mm and line a 23 cm metal pie dish, leaving the excess hanging over the rim. Pile in the apples, mounding them in the middle.",
          "Roll the second disc to the same thickness and lay it over the apples. Trim both layers to 1 cm beyond the rim, fold the edge under and crimp it. Chill the pie for 15 minutes.",
          "Brush the top with the egg wash, sprinkle it with the raw sugar and cut four slits in it for steam. Set the pie on the hot tray and bake for 25 minutes, then lower the oven to 180 °C (160 °C fan) and bake for 35 to 45 minutes more, until the crust is deep golden and the juices bubble thickly through the slits. Cover the edge with foil if it browns too fast.",
          "Leave the pie to cool for at least 2 hours before cutting, so that the juices thicken.",
        ],
      },
      {
        name: "Quiche Lorraine",
        serves: 8,
        shows:
          "Shortcrust blind baked. The case is baked weighted and then bare before the liquid custard goes in, so that the base is cooked and sealed and stays crisp under the filling.",
        ingredients: [
          "200 g plain flour",
          "1 pinch salt",
          "100 g cold unsalted butter, diced",
          "1 egg yolk",
          "2 tbsp iced water",
          "200 g bacon, cut into strips",
          "3 eggs",
          "300 ml thickened cream",
          "150 ml milk",
          "1 pinch nutmeg, freshly grated",
          "½ tsp salt",
          "pepper, to taste",
          "60 g gruyère, grated",
        ],
        steps: [
          "Rub the butter into the flour and salt until it looks like fine breadcrumbs. Mix the yolk with the water, add it and mix with a knife until the dough just holds together. Press into a disc, wrap and chill for 30 minutes.",
          "Roll the pastry to about 3 mm and ease it into a 23 cm loose-based tart tin about 3 cm deep, pressing it into the corners without stretching it. Leave the excess over the rim. Chill for 30 minutes and heat the oven to 200 °C (180 °C fan).",
          "Line the case with crumpled baking paper and fill it to the top with baking beads or dried beans. Bake for 15 minutes, then lift out the paper and weights and bake for 8 to 10 minutes more, until the base is dry and lightly golden. Trim the overhang level with the rim using a sharp knife. Lower the oven to 160 °C (140 °C fan).",
          "Cook the bacon in a frying pan over a medium heat until lightly browned, about 5 minutes, and drain it on paper towel.",
          "Whisk the eggs, cream, milk, nutmeg, salt and pepper together. Scatter the bacon and cheese over the base, set the tin on a tray in the oven and pour in the custard to fill the case.",
          "Bake for 30 to 35 minutes, until the filling is set at the edges and the centre still trembles slightly when the tin is nudged. Leave it for 15 minutes before cutting; it is best warm rather than hot.",
        ],
      },
    ],
  },
  {
    slug: "shortcrust-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Shortcrust pastry",
    summary: "A tender, crumbly pastry of flour, fat and water, rubbed in, used for savoury and sweet tarts and pies.",
    aka: ["short pastry", "short crust pastry", "pâte brisée", "pate brisee", "shortcrust pastry sheets", "savoury shortcrust pastry"],
    body: `Shortcrust is the basic pastry of English and Australian cooking, and the French *pâte brisée* is its close relative.

## Proportions

The traditional proportion is half as much fat as flour by weight, bound with just enough cold water, about 3 to 4 tablespoons to 250 grams of flour, and a pinch of salt. Ruhlman's ratio, three parts flour to two of fat and one of water, is richer and more tender. The fat may be all butter, for flavour, or part lard or vegetable shortening, which give a flakier, shorter pastry that is easier to handle but less flavourful. An egg yolk in place of some of the water makes the pastry richer and sturdier.

## Making it

The fat, cold and diced, is rubbed into the flour with the fingertips or pulsed in a food processor until the mixture resembles breadcrumbs, with a few larger flakes for some flakiness. The water is sprinkled over and mixed in with a knife until the dough just holds together when pressed. It is shaped into a flat disc, wrapped and chilled for at least thirty minutes, rolled to about 3 millimetres, eased into the tin without stretching, and chilled again. Over-working or too much water gives tough pastry that shrinks; warm fat gives greasy pastry that crumbles.

## Baking

Shortcrust for a tart with a wet filling is usually blind baked first, at about 180 to 200 °C, so that the base is crisp. For a double-crust pie it is baked with its filling, on a preheated tray if possible so that the base cooks through.

## Buying

Frozen sheets are sold in every supermarket, both savoury and sweet. They are usually made with vegetable oils; all-butter versions are sold by some brands and by delicatessens.`,
    sources: [{ work: "ratio" }, MCGEE_DOUGHS, { work: "pro-chef" }],
    substitutes: [{ slug: "sweet-pastry", name: "Sweet pastry", note: "For sweet tarts only" }],
    related: ["blind-bake", "pastry", "plain-flour"],
  },
  {
    slug: "sweet-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Sweet pastry",
    summary: "A rich, crisp pastry made with butter, sugar and egg, used for fruit, custard and chocolate tarts.",
    aka: ["pâte sucrée", "pate sucree", "sweet shortcrust pastry", "sweet shortcrust", "pâte sablée", "pate sablee"],
    body: `Sweet pastry, the French *pâte sucrée*, is shortcrust enriched with sugar and egg. It bakes into a crisp, biscuit-like case that holds its shape well and stays crisp under a moist filling, and it is the standard pastry for fruit tarts, lemon tarts, custard tarts and chocolate tarts.

## Composition

A typical sweet pastry contains about half as much butter as flour, a third to a half as much sugar, often icing sugar for a finer texture, and an egg or yolks to bind it, with little or no water. French pastry cooks distinguish *pâte sucrée*, usually made by creaming the butter and sugar before the egg and flour are added, which gives a crisp, fine pastry, from *pâte sablée*, richer in butter and with a sandy, crumbly texture. In everyday use the names overlap, and many cooks make sweet pastry by rubbing in, as for shortcrust.

## Making and handling

Because of its sugar and butter, sweet pastry is soft and sticky when warm, and it must be well chilled before rolling. It is easiest rolled between two sheets of baking paper. It tears readily, but it also patches readily, and pieces can be pressed together in the tin. It is chilled again in the tin, then blind baked at about 170 to 180 °C, lower than plain shortcrust, since the sugar browns quickly.

## Faults

Sweet pastry that is overworked becomes tough and shrinks; pastry that has warmed becomes greasy and slumps down the sides of the tin. A case that is pale and soft underneath was underbaked, and will not stay crisp beneath its filling.`,
    sources: [{ work: "larousse" }, { work: "pro-chef" }],
    substitutes: [{ slug: "shortcrust-pastry", name: "Shortcrust pastry", note: "Less rich and less crisp" }],
    related: ["blind-bake", "custards", "pastry"],
  },
  {
    slug: "rough-puff-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Rough puff pastry",
    summary: "A quick laminated pastry in which pieces of butter are folded and rolled into the dough to give a flaky rise.",
    aka: ["rough puff", "flaky pastry", "blitz puff pastry", "blitz pastry", "quick puff pastry"],
    body: `Rough puff is a short cut to puff pastry. Instead of enclosing a single block of butter in a dough and rolling it repeatedly, the cook mixes cold butter in pieces into the flour and builds the layers by rolling and folding the rough dough.

## Making it

Cold butter, roughly equal in weight to the flour or a little less, is cut into cubes and tossed with the flour and salt, then bound with cold water to a shaggy dough in which the lumps of butter remain visible. The dough is rolled into a rectangle, folded in three like a letter, turned a quarter and rolled and folded again. After four to six such folds, with rests in the refrigerator between every two, the butter has been flattened into streaks and sheets throughout the dough. *Flaky pastry*, in the older English sense, is similar, with the butter dotted over the rolled dough before each fold.

## Character

Rough puff rises well, to perhaps two-thirds the height of classic puff, and less evenly. It is ideal where flakiness matters more than a perfectly level rise: pie lids, sausage rolls, pasties, palmiers and tarte tatin.

## Handling

As with all laminated pastry, the butter must stay cold and firm. If it softens and smears into the dough, the layers are lost. The finished pastry is rolled, cut with a sharp knife, chilled and baked in a hot oven, about 200 to 220 °C.`,
    sources: [MCGEE_DOUGHS, { work: "larousse" }],
    substitutes: [{ slug: "puff-pastry", name: "Puff pastry", note: "Higher, more even rise" }],
    related: ["puff-pastry", "pastry", "butter"],
  },
  {
    slug: "puff-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Puff pastry",
    summary: "A laminated pastry of hundreds of alternating layers of dough and butter that rises in the oven into light, crisp leaves.",
    aka: ["pâte feuilletée", "pate feuilletee", "butter puff pastry", "puff pastry sheets", "all-butter puff pastry"],
    body: `Puff pastry, the French *pâte feuilletée* or leafed pastry, is the most elaborate of the pastries and rises highest. It contains no leavener; it rises entirely by steam.

## How it is made

A lean dough of flour, water, salt and a little butter, the *détrempe*, is wrapped around a flat block of cold butter, roughly equal in weight to the flour, so that the butter is completely enclosed. The parcel is rolled out into a long rectangle and folded in three, a *single turn*, or in four, a *double turn*. Each turn multiplies the layers: six single turns, the classical number, give 729 layers of butter, each separated by a sheet of dough. The dough is rested in the refrigerator after every one or two turns so that the gluten relaxes and the butter stays firm.

## Why it rises

In a hot oven, at about 200 to 220 °C, the water in the dough and the butter turns to steam. The butter layers keep the dough layers apart and prevent their fusing, and the steam forces them upward, while the heat sets and crisps the dough. Pastry that is cut must be cut cleanly, with a sharp blade pressed straight down; a dragged or blunt cut seals the layers at the edge and prevents them separating. Egg wash is kept off the cut edges for the same reason.

## Using bought puff pastry

Few home cooks make puff pastry, and good commercial pastry is widely available. In Australia most supermarket puff pastry is made with vegetable fats; butter puff pastry has a distinctly better flavour and colour. It is thawed until just pliable and used cold.

## Uses

Puff pastry is used for vol-au-vents, millefeuille, palmiers, cheese straws, sausage rolls, beef Wellington, pithiviers and as a lid for pies. Trimmings, which rise less evenly, are stacked rather than balled up before rerolling.`,
    sources: [MCGEE_DOUGHS, { work: "larousse" }, { work: "pro-chef" }],
    substitutes: [{ slug: "rough-puff-pastry", name: "Rough puff pastry", note: "Lower, less even rise, much quicker to make" }],
    related: ["rough-puff-pastry", "pastry", "butter", "leaveners"],
  },
  {
    slug: "choux-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Choux pastry",
    summary: "A paste of water, butter, flour and eggs, cooked before baking, that puffs in the oven into crisp hollow shells.",
    aka: ["pâte à choux", "pate a choux", "choux", "choux paste"],
    body: `Choux pastry, *pâte à choux*, is cooked twice: first in a saucepan, as a thick paste, and then in the oven, where it puffs into hollow shells. The name, French for cabbages, refers to the shape of the baked buns.

## How it is made

Water, or water and milk, is brought to the boil with butter and a pinch of salt and sugar. The flour is added all at once and beaten over the heat until the paste forms a smooth ball that leaves the sides of the pan and a thin film forms on its base. This cooking, the *panade*, gelatinises the starch and drives off some water. The paste is cooled slightly and eggs are beaten in one at a time until it is smooth and glossy and falls from the spoon in a thick V-shaped ribbon. The usual proportion is two parts water to one of butter, one of flour and two of eggs, by weight, though the final quantity of egg is judged by the consistency.

## How it rises

Choux contains a great deal of water, held in a paste stiffened by gelatinised starch and egg proteins. In a hot oven, about 200 to 220 °C, the water turns to steam inside the paste and inflates it like a balloon, and the egg sets the walls. The temperature is usually reduced after the first 15 to 20 minutes so that the shells dry and crisp without burning. The oven must not be opened during the rise, or the shells collapse. Underbaked shells look done but soften and sink as they cool; the shells should be firm, golden-brown and light, and many cooks pierce them and return them to a cooling oven to dry the interior.

## Uses

Choux is piped into profiteroles, éclairs, cream puffs and the towers of croquembouche; with cheese stirred in it makes gougères; and deep-fried it makes churros and beignets. Baked shells are filled close to serving, since filling softens them.

## A short history

Choux belongs to the French pastry kitchen, and it was in use there by the eighteenth century. Its grand forms, the éclair and the croquembouche, a cone of filled profiteroles held together with caramel, came out of the elaborate display pastry of nineteenth-century Paris, and the croquembouche remains the traditional French wedding cake. The gougère, a choux paste with cheese, is the classic accompaniment to wine in Burgundy. Fried choux paste is the dough of the French *beignet soufflé* and, in a simpler form of flour and water without egg, of the Spanish churro.

## The gear

Choux needs a heavy saucepan, in which the paste can be dried over the heat without catching, a wooden spoon, and a piping bag with a plain nozzle of about 1 to 1.5 centimetres. A disposable or washable bag serves equally; a strong freezer bag with a corner cut off will do for a first attempt. The eggs can be beaten in by hand, which is hard work, or with a stand mixer or hand-held mixer, which also cools the paste faster. Heavy, light-coloured baking trays bake the shells evenly; dark trays brown the bases before the shells have dried.

## Faults and their causes

Shells that do not rise were made from a paste that was too wet, because too much egg was added or the panade was not dried enough, or were baked in an oven not hot enough. Shells that rise and then collapse were underbaked, or the oven was opened during the rise. Shells that crack open on top and spread were piped from a paste that was too stiff, with too little egg. Hollow but soft and soggy shells were not dried after baking.`,
    sources: [{ work: "ratio" }, MCGEE_DOUGHS, { work: "pro-chef" }, { work: "larousse", where: "Choux pastry" }],
    related: ["leaveners", "pastry", "custards", "chocolate"],
    practice: [
      {
        name: "Profiteroles with chocolate sauce",
        serves: 6,
        shows:
          "The whole method. The panade is dried until it films the pan, the egg is added until the paste falls in a V, and the shells are baked hot to puff with steam and then dried in a cooling oven so that they stay crisp.",
        ingredients: [
          "125 ml water",
          "125 ml milk",
          "100 g unsalted butter, diced",
          "1 pinch salt",
          "1 tsp caster sugar",
          "150 g plain flour, sifted",
          "4 eggs, beaten",
          "300 ml thickened cream",
          "1 tbsp icing sugar",
          "150 g dark chocolate, chopped",
          "150 ml thickened cream, extra",
        ],
        steps: [
          "Heat the oven to 210 °C (190 °C fan) and line two baking trays with baking paper.",
          "Bring the water, milk, butter, salt and sugar to the boil in a heavy saucepan, so that the butter has melted by the time the liquid boils. Take it off the heat, tip in the flour all at once and beat with a wooden spoon until smooth.",
          "Return the pan to a medium heat and beat for 2 to 3 minutes, until the paste comes away from the sides in a ball and a thin film forms on the base of the pan.",
          "Turn the paste into a bowl and beat it for a minute to cool it slightly. Beat in the egg a little at a time, beating well after each addition, until the paste is smooth and glossy and drops from the spoon to leave a V-shaped tail. You may not need all the egg.",
          "Pipe the paste into rounds about 3 cm across, spaced 3 cm apart, and smooth any peaks with a wet finger. Bake for 15 minutes without opening the oven, then lower it to 180 °C (160 °C fan) and bake for 15 to 20 minutes more, until the shells are deep golden, firm and light.",
          "Pierce the base of each shell with a skewer, turn off the oven and return the shells to it with the door ajar for 10 minutes to dry. Cool them on a rack.",
          "For the sauce, bring the extra cream to a simmer, pour it over the chocolate, leave for a minute and stir until smooth.",
          "Whip the cream with the icing sugar to soft peaks. Shortly before serving, split the shells or pipe the cream into them through the hole in the base, and pour the warm sauce over them.",
        ],
      },
      {
        name: "Gougères",
        serves: 8,
        shows:
          "The same paste made savoury. Grated cheese stirred into the finished choux melts into the walls as they set, and the shells puff as fully as plain ones if the paste is made to the same consistency.",
        ingredients: [
          "125 ml water",
          "125 ml milk",
          "100 g unsalted butter, diced",
          "½ tsp salt",
          "150 g plain flour, sifted",
          "4 eggs, beaten",
          "120 g gruyère, finely grated",
          "1 pinch cayenne pepper",
          "1 pinch nutmeg, freshly grated",
        ],
        steps: [
          "Heat the oven to 210 °C (190 °C fan) and line two baking trays with baking paper.",
          "Make the choux paste as for profiteroles: boil the water, milk, butter and salt, beat in the flour, dry the paste over the heat until it films the pan, and beat in the egg until it falls in a V.",
          "Beat in 100 g of the cheese with the cayenne and nutmeg.",
          "Pipe or spoon the paste into rounds about 3 cm across and scatter the remaining cheese over them.",
          "Bake for 15 minutes, then lower the oven to 180 °C (160 °C fan) and bake for 10 to 15 minutes more, until deep golden and crisp. Serve warm.",
        ],
      },
    ],
  },
  {
    slug: "filo-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Filo pastry",
    summary: "Paper-thin sheets of lean wheat dough, layered with butter or oil, that bake into crisp, crackling layers.",
    aka: ["filo", "phyllo", "phyllo pastry", "fillo", "fillo pastry", "yufka"],
    body: `Filo, from the Greek for leaf, is a dough of strong flour, water, a little oil and sometimes vinegar, stretched or rolled into sheets so thin that print can be read through them. It belongs to the cooking of Greece, Turkey, the Middle East and the Balkans, and it is the pastry of baklava, spanakopita, börek and strudel.

## Character

Filo contains almost no fat in the dough itself. Its layers are made by the cook, who brushes each sheet with melted butter, clarified butter or oil and stacks it on the last. In the oven the fat crisps the sheets and keeps them separate, and the result is a brittle, shattering pastry quite unlike puff, which rises; filo does not rise, but its many layers give it lightness.

## Handling

The sheets dry out and crack within minutes in the air. They are unwrapped only when the fillings and butter are ready, and the stack waiting to be used is covered with plastic wrap and a damp, not wet, cloth. Torn sheets can be patched, since the layering hides tears. Filo is baked at about 180 to 200 °C until deep golden.

## Buying and storing

Few cooks make filo at home, and Australian supermarkets sell it chilled and frozen. Chilled filo is generally more supple and less prone to cracking. Frozen filo is thawed slowly in the refrigerator in its packet; sheets thawed quickly stick together. Greek and Middle Eastern grocers sell fresher filo, often of several thicknesses, and in Melbourne and Sydney fresh handmade filo can be found.`,
    sources: [{ work: "larousse" }, { work: "alexander" }],
    related: ["pastry", "butter"],
  },
  {
    slug: "hot-water-pastry",
    kind: "ingredient",
    parent: "pastry",
    name: "Hot-water pastry",
    summary: "A firm pastry made by mixing hot water and melted lard into flour, moulded while warm into raised pies.",
    aka: ["hot water pastry", "hot water crust", "hot-water crust pastry", "hot water crust pastry"],
    body: `Hot-water pastry, or hot-water crust, is the English pastry of raised pies: pork pies, game pies and the large pies of the Christmas table, which stand without a dish.

## How it is made

Water and lard, sometimes with some butter, are heated together until the fat melts and the water boils, and poured into flour and salt. The mixture is beaten into a smooth, warm dough. The hot water partly gelatinises the starch, and the melted fat coats the flour less finely than in rubbed-in pastry, so that the dough is plastic and strong rather than short.

## Raising a pie

The dough is worked while warm, since it becomes crumbly and hard to shape as it cools. It is moulded by hand around a wooden form called a pie dolly, or pressed into a hinged tin, filled with seasoned raw meat, covered with a lid of the same pastry and crimped. A hole is left in the lid. After baking, a jellied stock is poured into the cooled pie through the hole, where it fills the space left as the meat shrinks and sets as it cools.

## Character

The baked crust is firm, crisp outside and somewhat chewy within, strong enough to hold a heavy filling and its jelly. Lard gives the traditional flavour and texture; an all-butter version is richer but less firm.`,
    sources: [{ work: "larousse" }, MCGEE_DOUGHS],
    related: ["pastry", "pork", "gels-and-thickening"],
  },
  {
    slug: "sugar",
    kind: "essay",
    name: "Sugar",
    summary:
      "What sugar does in baking and confectionery, the stages of a boiling syrup from thread to caramel, and how crystallisation is caused and prevented.",
    body: `The sugar of the kitchen is sucrose, refined from sugar cane, which in Australia is grown along the Queensland coast and in northern New South Wales, or from sugar beet in Europe and North America. A molecule of sucrose is made of two simpler sugars joined together, glucose and fructose. In baking and confectionery its behaviour depends on three properties: it dissolves readily in water, in very large quantities; it attracts and holds water; and when it is heated far enough it melts and breaks down into caramel.

## Sugar in baking

In cakes, biscuits and pastry, sugar does a good deal more than sweeten. Because it binds water, it competes with the flour's proteins and starch, and so limits gluten development and delays the setting of the starch and the egg proteins in the oven. A cake rich in sugar is therefore more tender, rises for longer before it sets, and stays moist for longer after baking; too much and it sets so late that it collapses. Creamed with butter, the crystals cut air cells into the fat that become the cake's crumb. Beaten into egg whites, sugar stabilises the foam and makes meringue possible. In the oven it browns, by caramelisation and by the Maillard reaction with proteins, giving colour and flavour to crusts.

The crystal size matters. *Caster sugar*, fine-grained, dissolves and creams more readily than ordinary granulated white sugar and is the usual choice for cakes and meringues. *Icing sugar* is ground to a powder; *icing sugar mixture* in Australia contains a little starch to prevent caking, while *pure icing sugar* does not and is preferred for royal icing and confectionery. *Brown sugars* are sucrose crystals coated in molasses, which adds flavour, moisture and acidity.

## Syrups and their concentration

Sugar dissolves in water to a far greater extent than salt. At room temperature water holds about twice its weight of sucrose, and as the temperature rises it holds much more. When a syrup is boiled, water evaporates and the concentration of sugar rises, and because dissolved sugar raises the boiling point of water, the temperature of the boiling syrup rises with it. The temperature of a boiling syrup is therefore a precise measure of its sugar concentration, and of the consistency it will have when cooled. This is the basis of the confectioner's sugar stages.

## The sugar stages

The stages were named for the way a little of the syrup behaves when dropped into cold water, and confectioners still test this way, but a thermometer is far more reliable. The temperatures vary slightly between authorities; those below are typical at sea level.

- Thread, 106 to 112 °C. The syrup forms a soft thread between the fingers. Used for syrups for soaking cakes and for some icings.
- Soft ball, 112 to 116 °C. A drop forms a soft ball that flattens when taken from the water. Used for fudge, fondant, Italian meringue and buttercreams made with syrup.
- Firm ball, 118 to 120 °C. The ball holds its shape but yields when pressed. Used for soft caramels.
- Hard ball, 121 to 130 °C. The ball is firm but still somewhat pliable. Used for nougat, marshmallow and chewy toffees.
- Soft crack, 132 to 143 °C. The syrup forms threads that are hard but bend before breaking. Used for butterscotch and taffy.
- Hard crack, 149 to 154 °C. The threads are brittle and snap cleanly. Used for toffee, brittles, spun sugar and toffee apples.
- Caramel, from about 160 °C. The syrup has lost almost all its water, and the sugar begins to break down and colour, from pale gold at about 160 °C to deep amber at about 175 to 180 °C. Beyond about 190 °C it becomes bitter and then burns.

At the soft-ball stage the syrup is about 85 per cent sugar; at hard crack, about 99 per cent. A syrup should be heated steadily and its temperature watched closely near the target, since it rises more quickly as the water is driven off. At altitude, where water boils at a lower temperature, the targets fall by roughly 1 °C for every 300 metres, though few places in Australia are high enough for this to matter.

## Caramel

Caramelisation is the breakdown of sugar by heat alone into hundreds of compounds, some brown, some aromatic, some sour or bitter. Caramel may be made *wet*, by dissolving the sugar in water and boiling the syrup until it colours, which is slower but more even and easier to control; or *dry*, by melting sugar alone in a pan, stirring it as it melts at the edges. The darker the caramel, the less sweet and the more bitter it becomes. Hot caramel is extremely dangerous, since it is far hotter than boiling water and sticks to the skin, and cream or butter added to it to make a sauce makes it bubble up violently.

## Crystallisation

A syrup boiled to a high concentration and then cooled holds more sugar than it can dissolve at the lower temperature; it is *supersaturated*. Such a syrup is unstable, and the excess sugar will crystallise if given the chance. A single undissolved crystal, a speck of dust, a grain of sugar on the side of the pan, or vigorous stirring can start crystallisation, which then spreads rapidly through the whole mass. Sometimes this is wanted. Fudge and fondant are deliberately crystallised by being beaten as they cool, and their smoothness depends on beating at the right temperature, around 45 to 50 °C, so that many very small crystals form rather than a few large ones. More often, in caramels, toffees, brittles and clear syrups, crystallisation is a fault that turns a smooth syrup grainy and opaque.

It is prevented in several ways. The sugar is dissolved completely before the syrup comes to the boil, stirring gently, and then not stirred again. Crystals on the sides of the pan are washed down with a pastry brush dipped in water, or the pan is covered for a few minutes so that condensing steam does the same. And an *interfering agent* is added: glucose syrup, corn syrup, honey, an acid such as lemon juice or cream of tartar, or fat in the form of butter or cream. These get in the way of the sucrose molecules and prevent their packing into a crystal lattice.

## Inverting

Acid and heat, or the enzyme invertase, split sucrose into its two components, glucose and fructose. The mixture is called *invert sugar*, because it rotates polarised light in the opposite direction to sucrose. Invert sugar is sweeter than sucrose, more hygroscopic and much less inclined to crystallise, since a mixture of three sugars cannot easily form a regular crystal. A squeeze of lemon juice or a pinch of cream of tartar keeps a syrup clear on the same principle, and honey, which is largely invert sugar, and golden syrup, a partially inverted cane syrup, keep cakes and biscuits moist and soft. Prolonged boiling with acid inverts much of the sugar in a syrup, and a confectioner who has added too much acid finds that the toffee stays soft and sticky.

## Glucose syrup

Glucose syrup, made by breaking down starch, usually from wheat or maize, contains glucose, maltose and longer chains of glucose. It is less sweet than sucrose, very viscous, and strongly inhibits crystallisation. Confectioners add it to caramels, fondants and sorbets for smoothness. It is the Australian and British counterpart of American corn syrup, which is a glucose syrup made from maize.

## A short history

Sugar cane was first domesticated in New Guinea, and it was in India, some centuries before the common era, that its juice was first boiled down and crystallised into solid sugar. The knowledge passed to Persia and the Arab world, which carried cane and the craft of refining around the Mediterranean, and Arab confectioners worked out much of the sugar boiling described here. Sugar remained a costly spice in Europe until the plantations of the Atlantic islands, Brazil and the Caribbean, worked by enslaved Africans, made it plentiful from the seventeenth century. Beet sugar was developed in Europe from the early nineteenth century.

Cane was planted in Queensland from the 1860s. For the first decades much of the field labour was done by Pacific Islanders brought to the colony, many of them recruited by deception or force, a trade known as blackbirding; most were deported after Federation under the laws that established the White Australia policy, and the industry turned to European labour. The Australian Pacific Islander community descends from those who stayed. Australia remains a large exporter of raw sugar.

## The gear

Boiling sugar needs a heavy saucepan, preferably stainless steel with a thick base, so that the syrup heats evenly without scorching at one point, and light-coloured inside, so that the colour of a caramel can be seen. It should be deep enough that the syrup fills no more than a third of it, since syrups bubble up as they boil and caramel foams violently when cream is added. A thermometer is essential for anything but caramel, which is judged by colour. A digital probe thermometer with an alarm reads more quickly and accurately than the old glass sugar thermometer that clips to the pan, and it also serves for meat, bread and frying, which a sugar thermometer does not; it is checked in boiling water, where it should read 100 °C at sea level. A pastry brush for washing down the sides, a heatproof silicone spatula and a tray lined with baking paper complete the equipment.

Hot syrup burns badly. Children and pets are kept away while it boils, a bowl of iced water stands ready to plunge a burned hand into, and nothing is ever tasted from the pan.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "pro-chef" }, { work: "larousse" }],
    related: ["caramelisation", "sugars-and-sweeteners", "meringue", "chocolate", "jam-and-pectin", "thermometers", "white-sugar"],
    practice: [
      {
        name: "Caramel sauce",
        serves: 8,
        shows:
          "A wet caramel judged by its colour. The sugar is dissolved before it boils and then left unstirred so that it does not crystallise, and the cream stops the cooking and turns the caramel into a sauce.",
        ingredients: ["200 g white sugar", "60 ml water", "200 ml thickened cream, warmed", "40 g unsalted butter, diced", "½ tsp sea salt flakes"],
        steps: [
          "Put the sugar and water in a heavy, light-coloured saucepan and stir over a medium heat until the sugar has dissolved completely and the syrup is clear. Brush down any crystals on the sides of the pan with a wet pastry brush.",
          "Stop stirring, raise the heat and boil the syrup until it begins to colour at the edges, about 8 to 10 minutes. From here, swirl the pan gently rather than stirring, so that it colours evenly.",
          "When the caramel is a deep amber, the colour of strong tea, take it off the heat. Stand back and pour in the warm cream; it will bubble up fiercely. Stir with a long spoon until smooth, returning the pan to a low heat for a minute if any hard lumps remain.",
          "Stir in the butter and the salt. The sauce thickens as it cools. It keeps for two weeks in a jar in the refrigerator and is warmed gently to serve.",
        ],
      },
      {
        name: "Honeycomb",
        serves: 8,
        shows:
          "A syrup taken to the hard-crack stage and then aerated. Bicarbonate of soda stirred into the hot syrup releases carbon dioxide, and the syrup sets glassy around the bubbles before they can escape.",
        ingredients: ["200 g caster sugar", "100 g golden syrup", "2 tbsp water", "2 tsp bicarbonate of soda, sifted"],
        steps: [
          "Line a 20 cm square tin with baking paper, and have the bicarbonate of soda measured and a whisk ready beside the stove.",
          "Put the sugar, golden syrup and water in a heavy saucepan of at least 3 litres and stir over a low heat until the sugar has dissolved.",
          "Raise the heat and boil without stirring until the syrup reaches 150 °C on a thermometer and is a light amber, about 8 to 10 minutes.",
          "Take the pan off the heat, add the bicarbonate of soda and whisk for no more than 5 seconds; the mixture will foam up the pan. Pour it at once into the tin and do not spread it, which knocks out the bubbles.",
          "Leave it undisturbed for at least an hour, until hard and cold, then break it into pieces. Keep it in an airtight container, since it softens and turns sticky in humid air.",
        ],
      },
    ],
  },
  {
    slug: "chocolate",
    kind: "essay",
    name: "Chocolate",
    summary: "What chocolate is made of, how its labels are read, how it is melted and tempered, why it seizes, and the proportions of ganache.",
    body: `Chocolate is made from the seeds of the cacao tree, *Theobroma cacao*, a native of the tropical Americas now grown chiefly in West Africa, South America and South-East Asia, and in small quantities in far north Queensland. The seeds are fermented in their pulp, dried, roasted and ground. Grinding releases the fat of the bean, cocoa butter, and turns the nibs into a thick paste called *cocoa mass* or *chocolate liquor*, which contains no alcohol. Everything sold as chocolate is a combination of this cocoa mass, extra cocoa butter, sugar and, in milk chocolate, milk solids, refined and smoothed by long grinding and stirring, a process called *conching*.

## Cocoa solids and their meaning

The percentage on a bar of dark chocolate is the proportion of its weight that comes from the cacao bean: cocoa mass and any added cocoa butter together. The rest is almost all sugar. A 70 per cent chocolate is therefore roughly 30 per cent sugar, and a 50 per cent chocolate twice as sweet. The figure does not show how the cacao is divided between cocoa butter and the cocoa particles that carry the flavour and absorb liquid, and two chocolates of the same percentage may behave differently in a recipe for this reason. A much higher-percentage chocolate cannot simply be substituted in a recipe written for a sweeter one without adjusting the sugar and liquid, since the extra cocoa solids absorb more liquid and can make a ganache or batter grainy or dry.

Milk chocolate contains milk solids and usually 25 to 40 per cent cacao. White chocolate contains cocoa butter, sugar and milk solids, and no cocoa mass; it is chocolate only by convention. *Cocoa powder* is cocoa mass from which much of the cocoa butter has been pressed; *Dutch-processed* cocoa has been treated with an alkali to darken it and soften its acidity, and since it is not acidic it does not react with bicarbonate of soda in a recipe, as natural cocoa does.

*Couverture* is chocolate with a higher proportion of cocoa butter, made for coating and moulding, where it gives a thinner, glossier shell. The international Codex standard for chocolate requires couverture to contain at least 35 per cent total cocoa solids, of which at least 31 per cent is cocoa butter. *Compound chocolate*, sold for coating and in many of the products labelled as chocolate melts, replaces some or all of the cocoa butter with other vegetable fats. It sets glossy and hard without tempering, which is its convenience, but it lacks the flavour and clean melt of true chocolate. The ingredient list shows which is which.

## Cocoa butter and its crystals

Chocolate's snap, gloss and melt depend on cocoa butter, a fat that is solid and brittle at room temperature and melts at just below body temperature, and good chocolate melts cleanly on the tongue. Cocoa butter can crystallise in six different forms, each with its own melting point. Only one, *form V*, which melts at about 34 °C, gives chocolate that is glossy, snaps cleanly and contracts slightly as it sets so that it releases from a mould. Chocolate that is melted and simply left to cool sets with a mixture of the other forms: it is dull, soft, streaked with grey and crumbly, a condition called *fat bloom*. A greyish dusting that wipes off, *sugar bloom*, has a different cause: moisture, usually from refrigeration, dissolving sugar at the surface, which recrystallises as the water evaporates.

## Tempering

Tempering is the controlled melting and cooling of chocolate so that it sets in form V. The chocolate is first melted completely, to destroy every existing crystal. It is then cooled, while stirred, to a temperature at which stable crystals begin to form along with some unstable ones; and finally it is warmed slightly, enough to melt the unstable crystals but not the stable form V ones. The chocolate is then kept at that *working temperature* while it is used, and the form V crystals act as seeds that direct the whole mass to set in the same form.

The temperatures depend on the type of chocolate, since milk fat and sugar alter the crystallisation. Typical figures, which differ a little between manufacturers, are:

- Dark chocolate: melt to 45 to 50 °C, cool to 27 to 28 °C, rewarm to 31 to 32 °C.
- Milk chocolate: melt to 40 to 45 °C, cool to 26 to 27 °C, rewarm to 29 to 30 °C.
- White chocolate: melt to about 40 to 45 °C, cool to 25 to 27 °C, rewarm to 28 to 29 °C.

The manufacturer's figures, printed on the packet of most couvertures, take precedence. There are three common ways of doing it. In the *tabling* method, two-thirds of the melted chocolate is spread and worked on a marble slab until it thickens, then stirred back into the rest. In the *seed* method, the most practical at home, finely chopped tempered chocolate, about a quarter to a third of the total, is stirred into melted chocolate, cooling it and providing ready-formed stable crystals; any seed that has not melted when the working temperature is reached is removed. Some cooks also use powdered cocoa butter as the seed, at about 1 per cent of the chocolate's weight. Tempered chocolate is tested by smearing a little on a knife or foil; at a cool room temperature it should set within five minutes, glossy and without streaks.

## Melting

Chocolate burns easily and is best melted gently, either in a heatproof bowl over, not in, barely simmering water, or in a microwave oven in short bursts at medium power, stirred between them. Dark chocolate should not exceed about 50 °C, and milk and white chocolate, which contain milk proteins that scorch, about 45 °C. Overheated chocolate becomes thick, grainy and dull, and tastes burnt.

## Seizing

Melted chocolate is a suspension of fine, dry particles of cocoa and sugar in liquid cocoa butter. If a small amount of water gets into it, a drop of steam or a wet spoon, the particles absorb the water, become sticky and clump together, and the chocolate turns at once into a thick, grainy paste. This is *seizing*. It is caused by too little water rather than too much. A large quantity of liquid dissolves the sugar and disperses the particles evenly, so chocolate can be melted safely with cream, butter or a generous amount of water or liqueur. Seized chocolate cannot be tempered, but stirring in more hot liquid, a spoonful at a time, will usually turn it into a smooth sauce for use in baking.

## Ganache

*Ganache* is an emulsion of chocolate and cream, usually made by pouring hot cream over chopped chocolate, leaving it a minute, and stirring from the centre outward until smooth and glossy. Its consistency is determined by the proportion of chocolate to cream. For dark chocolate of 55 to 70 per cent, equal weights of chocolate and cream give a ganache firm enough to ice or fill a cake, which the Culinary Institute of America gives as its standard; about two parts chocolate to one of cream gives the heavy ganache rolled into truffles; and more cream than chocolate gives a thinner ganache that pours as a sauce and, chilled, whips more easily. Milk and white chocolate contain less cocoa solids and set less firmly, and need more chocolate for the same consistency: Ewald Notter gives about two and a half parts milk or white chocolate to one of cream for a heavy ganache. A ganache that splits, turning oily and grainy, can usually be brought back by stirring in a little warm cream or blending it with a stick blender.

## A short history

Cacao was cultivated and drunk in Mesoamerica for thousands of years before Europeans encountered it. The Maya and the Aztecs prepared it as a frothy, bitter drink, often spiced with chilli, and the beans served the Aztecs as currency. The Spanish brought cacao to Europe in the sixteenth century, where it was sweetened and drunk hot, and for nearly three centuries chocolate was a beverage.

Solid eating chocolate is a nineteenth-century invention, the work of a series of manufacturers. In 1828 Coenraad van Houten in Amsterdam patented a press that removed much of the cocoa butter from the ground beans, leaving cocoa powder, and he also introduced the alkali treatment now called Dutch processing. The surplus cocoa butter made it possible to enrich ground cacao and sugar until they could be moulded, and the English firm of Fry sold a chocolate bar in the 1840s. In Switzerland Daniel Peter combined chocolate with condensed milk to make milk chocolate, and Rodolphe Lindt invented the conche in 1879, which gave chocolate the smooth melt it now has. Cadbury opened a factory at Claremont, near Hobart, in the early 1920s, and it has made chocolate there since.

## The gear

A digital probe thermometer is the one essential tool for tempering, and it reads to the degree where a dial thermometer does not. A heatproof glass or stainless steel bowl that sits over a saucepan without touching the water, and a silicone spatula, do for melting. A marble slab is needed only for the tabling method; the seed method needs none. A serrated knife chops a block of chocolate more easily than a straight blade, and chopped chocolate melts more evenly than chips, which often contain less cocoa butter and stabilisers that keep their shape.

## Buying

For cooking, the label matters more than the brand. A dark chocolate of 50 to 70 per cent cacao suits most recipes; above that, sugar and liquid in a recipe may need adjusting. The ingredient list should name cocoa butter and no other vegetable fat. Couverture, sold in drops or callets by specialist suppliers and some supermarkets, is the easiest to temper and melts most fluidly. Chocolate is stored airtight in a cool, dark cupboard at about 15 to 18 °C, not in the refrigerator, where it picks up moisture and odours and develops sugar bloom.`,
    sources: [MCGEE_SUGARS, { work: "bakewise" }, { work: "pro-chef" }, { work: "larousse" }],
    related: ["sugar", "emulsions", "emulsion", "custards", "milk-and-cream", "cocoa", "thermometers"],
    practice: [
      {
        name: "Chocolate truffles",
        serves: 8,
        shows:
          "Ganache and its proportions. Two parts of dark chocolate to one of cream give an emulsion firm enough, once cool, to roll by hand; more cream would make a softer ganache that only pipes or pours.",
        ingredients: [
          "250 g dark chocolate, 60 to 70 per cent, finely chopped",
          "125 ml thickened cream",
          "20 g unsalted butter, softened",
          "30 g cocoa, for rolling",
        ],
        steps: [
          "Put the chocolate in a heatproof bowl. Bring the cream just to a simmer and pour it over the chocolate. Leave it for 1 minute, then stir slowly from the centre outwards until the ganache is smooth and glossy. Stir in the butter.",
          "Cover the surface with plastic wrap and leave the ganache at room temperature for 2 to 3 hours, or in the refrigerator for about an hour, until firm enough to scoop and hold its shape.",
          "Scoop it into heaped teaspoons, roll each quickly between cool palms into a ball, and drop it into the cocoa. Roll to coat.",
          "Keep the truffles in an airtight container in the refrigerator for up to a week, and serve them at room temperature.",
        ],
      },
      {
        name: "Tempered chocolate bark with roasted nuts",
        serves: 8,
        shows:
          "Tempering by the seed method. The chocolate is melted to erase its crystals, cooled with chopped tempered chocolate that seeds the stable form, and kept at its working temperature, so that it sets glossy and snaps cleanly at room temperature.",
        ingredients: [
          "300 g dark chocolate, 60 to 70 per cent",
          "80 g almonds, roasted and roughly chopped",
          "40 g dried cranberries",
          "½ tsp sea salt flakes",
        ],
        steps: [
          "Line a tray with baking paper. Chop 200 g of the chocolate roughly and the remaining 100 g finely; the finely chopped chocolate is the seed.",
          "Melt the roughly chopped chocolate in a bowl over barely simmering water, stirring, until it reaches 45 to 50 °C. Lift the bowl off the pan and wipe its base dry.",
          "Add the seed chocolate a handful at a time, stirring constantly, until the chocolate cools to 31 to 32 °C. Lift out any seed that has not melted.",
          "Test it by dipping the tip of a knife into it and leaving it on the bench. At a cool room temperature it should set within 5 minutes, glossy and without streaks. If it does not, stir for a few minutes more and test again.",
          "Pour the chocolate onto the tray and spread it about 5 mm thick. Scatter the almonds, cranberries and salt over it at once and press them in lightly. Leave it at a cool room temperature, below about 20 °C, for an hour or until set, then break it into pieces.",
        ],
      },
    ],
  },
  {
    slug: "ratios",
    kind: "table",
    name: "Ratios",
    summary: "The basic proportions by weight of the common doughs, batters, custards, sauces and stocks, after Michael Ruhlman.",
    body: `Most of the staple preparations of the kitchen rest on a fixed proportion of a few ingredients, and once the proportion is known a recipe is largely a matter of seasoning and flavouring. Michael Ruhlman, in *Ratio*, collected these proportions from professional practice and expressed each as parts by weight. The table gives the principal ones.

## Reading the table

Each ratio is read in the order of the ingredients listed beside it. Bread at 5 : 3 means five parts flour to three parts water, so that 500 grams of flour takes 300 grams of water, and 1 kilogram takes 600. The parts are by weight, not volume, which is what makes them reliable: a part may be a gram, an ounce or a kilogram, so long as the same unit is used throughout. Eggs are weighed out of the shell; the 59 gram egg that most Australian recipes assume gives a little over 50 grams, of which the yolk is about 17 to 18 grams.

## Using the ratios

A ratio is a starting point rather than a finished recipe. It fixes the structure, and the cook adds what makes the dish particular: salt, which most of the ratios omit, the leavening of a cake, the aromatics of a stock, the spices of a biscuit. Small amounts of yeast, salt, sugar or leavening are left out of the parts because they do not change the proportions materially. The ratios also show how preparations relate to one another. The pound cake and the sponge share the same four ingredients in equal parts, and differ only in the method that combines them. Choux paste has twice as much liquid as flour. Seeing the proportion makes it possible to adjust a dish deliberately: a little more water in a bread dough for a more open crumb, a little less for a tighter one.

## Where the ratios differ from tradition

Ruhlman's proportions are generally somewhat richer or wetter than the traditional ones of English and Australian cookery. His pie dough, three parts flour to two of fat, is richer than the classic shortcrust of two parts flour to one of fat, and his bread, at 60 per cent water, is a moderate, easily handled dough by the standard of modern artisan loaves, which often run to 70 per cent or more. Both traditions work; the table gives Ruhlman's figures, and the notes the common alternatives.`,
    columns: ["Preparation", "Ratio", "Parts"],
    rows: [
      ["Bread dough", "5 : 3", "Flour 5, water 3, with yeast and salt"],
      ["Pasta dough", "3 : 2", "Flour 3, egg 2"],
      ["Pie dough (shortcrust)", "3 : 2 : 1", "Flour 3, fat 2, water 1"],
      ["Biscuit (scone)", "3 : 1 : 2", "Flour 3, fat 1, liquid 2, with baking powder"],
      ["Cookie (biscuit)", "1 : 2 : 3", "Sugar 1, fat 2, flour 3"],
      ["Pound cake", "1 : 1 : 1 : 1", "Butter 1, sugar 1, egg 1, flour 1"],
      ["Sponge cake", "1 : 1 : 1 : 1", "Egg 1, sugar 1, flour 1, butter 1"],
      ["Choux paste", "2 : 1 : 1 : 2", "Water 2, butter 1, flour 1, egg 2"],
      ["Crêpe batter", "2 : 2 : 1", "Liquid 2, egg 2, flour 1"],
      ["Custard", "2 : 1", "Milk or cream 2, egg 1"],
      ["Vinaigrette", "3 : 1", "Oil 3, vinegar or other acid 1"],
      ["Mayonnaise", "20 : 1", "Oil 20, liquid 1, with a yolk"],
      ["Brine", "20 : 1", "Water 20, salt 1"],
      ["Stock", "3 : 2", "Water 3, bones 2"],
    ],
    notes: `The *biscuit* in Ruhlman's table is the American quick bread, close to an Australian scone; his *cookie* is what Australians call a biscuit. Traditional Australian scones are often made with self-raising flour and more liquid.

The classic shortcrust of English and Australian cookery is two parts flour to one of fat, bound with a little water.

In the sponge, the butter is melted and folded in at the end, as for a génoise; a fatless sponge omits it. A custard set firm enough to unmould, such as crème caramel, uses a higher proportion of egg than a stirred custard or a pouring sauce.

In mayonnaise, the liquid is the lemon juice, vinegar or water, and the yolk is added to it: Ruhlman's own mayonnaise takes 250 ml of oil to two teaspoons of lemon juice and water and one yolk. One yolk will emulsify far more oil than this, and the ratio describes the finished consistency.

A brine of 20 : 1 is about 5 per cent salt by weight of the water, a moderate strength for meat and poultry; brines for meat commonly run from about 3 to 6 per cent, and the weaker ones suit longer soaks. The weight of salt by volume varies with the crystal, and salt for a brine is best weighed.`,
    sources: [{ work: "ratio" }, { work: "hamelman" }, { work: "alexander" }],
    related: ["baking-is-chemistry", "scales-and-measuring", "conversions", "pastry", "cake-methods", "batters"],
  },
  {
    slug: "autolyse",
    kind: "term",
    name: "Autolyse",
    summary: "A rest given to a mixture of flour and water before the other ingredients of a bread dough are added.",
    body: `An autolyse is a period of rest, usually 20 minutes to an hour, during which flour and water that have just been mixed are left to stand before the yeast or starter and the salt are added and the dough is kneaded. The technique was developed by the French baker and scientist Raymond Calvel, and the name, borrowed from biology, refers to the breakdown of substances by enzymes within the flour.

During the rest the flour hydrates fully, and its proteins begin to bond into gluten without any kneading, while enzymes trim them so that the network forms in a more orderly way. A dough that has been through an autolyse is smoother and more extensible, needs considerably less mixing to develop, and absorbs less oxygen in the process, which preserves its colour and flavour. Salt and yeast are normally withheld, since salt tightens the gluten and yeast would begin to ferment and acidify the dough. Some bakers add a sourdough starter at the start nonetheless, and the term is often used loosely for any rest of a dough before kneading.`,
    sources: [{ work: "hamelman" }],
    see: "gluten",
  },
  {
    slug: "proof",
    kind: "term",
    name: "Proof",
    summary: "The final rise of a shaped bread dough before baking, and the test of whether yeast is alive.",
    body: `To proof, or prove, a dough is to leave the shaped loaf to rise before it is baked. The term is used chiefly for this final rise, after shaping, to distinguish it from the bulk fermentation of the dough in one mass, though in everyday use it often means any rising. A loaf is fully proofed when it has grown by roughly half to three-quarters of its volume and a gentle fingertip pressed into it leaves a dent that springs back slowly and partly. A dent that disappears at once shows the loaf needs longer; one that stays shows it has over-proofed, and it will collapse or spread in the oven.

Bakeries proof dough in a *proofer* or *prover*, a warm, humid cabinet. At home a covered loaf proofs at room temperature, or slowly in the refrigerator overnight, a practice called *retarding*. To proof yeast is to test it by dissolving it in warm water with a little sugar; living yeast foams within about ten minutes. The word comes from this older sense of proving that the yeast is active.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS],
    see: "making-bread",
  },
  {
    slug: "knock-back",
    kind: "term",
    name: "Knock back",
    summary: "To press the gas out of a risen bread dough before it is divided and shaped, or partway through its first rise.",
    body: `To knock back, or punch down, a dough is to deflate it after its first rise by pressing or folding it, before dividing and shaping it or before a second rise. Knocking back expels some of the carbon dioxide produced by fermentation, redistributes the yeast and the sugars on which it feeds, evens out the temperature of the dough and gives the gluten a further stretch that strengthens it. The large bubbles are broken into many smaller ones, which gives a finer crumb.

The traditional instruction to punch the dough hard has largely given way, among bakers following Hamelman and others, to gentler handling: the dough is turned out and folded over on itself, which achieves the same ends with less damage to its structure and leaves more of the gas that gives an open crumb. For a soft sandwich loaf a firm knock back is still appropriate; for a rustic or sourdough loaf the dough is handled lightly.`,
    sources: [{ work: "hamelman" }],
    see: "making-bread",
  },
  {
    slug: "blind-bake",
    kind: "term",
    name: "Blind bake",
    summary: "To bake a pastry case empty, weighted to hold its shape, before it is filled.",
    body: `A pastry case is blind baked, that is baked without its filling, when the filling is wet, needs little or no cooking, or would cook in less time than the pastry. Without it the base of a quiche or custard tart stays pale and soggy, and the case of a lemon or fruit tart would not be cooked at all.

The chilled case is pricked lightly with a fork, lined with baking paper and filled to the rim with *baking weights*, ceramic beads, or with dried beans or rice kept for the purpose. The weights stop the base puffing up and the sides slumping down. It is baked at about 180 to 200 °C for 15 to 20 minutes, until the edges are set and lightly coloured; the paper and weights are then lifted out and the case returned to the oven for a further 5 to 15 minutes until the base is dry and golden. For a very wet filling the hot case may be brushed with beaten egg and returned to the oven for a minute or two, which seals it. Sweet pastry is baked a little lower, since its sugar browns quickly.`,
    sources: [{ work: "pro-chef" }, { work: "alexander" }],
    see: "pastry",
  },
  {
    slug: "crumb",
    kind: "term",
    name: "Crumb",
    summary: "The soft interior of a loaf or cake, and the pattern of holes within it.",
    body: `The crumb of a bread or cake is its interior, as distinct from its crust, and bakers judge a loaf largely by it: its colour, its softness or chew, and the size, shape and distribution of its holes, which bakers call its *structure* or *grain*.

A close crumb has small, even holes, as in a sandwich loaf, a brioche or a well-made butter cake. An open crumb has large, irregular holes, as in ciabatta or a sourdough baked from a wet dough. The crumb reflects how the dough or batter was made. Higher hydration, gentle handling and a long fermentation open the crumb; thorough kneading, a stiff dough and firm shaping close it. In cakes, the method of mixing and the amount of leavening govern the grain; a coarse, uneven crumb with tunnels usually indicates over-mixing or too much leavening. The word also names small pieces of bread or cake, as in breadcrumbs, and a crumb coat is the thin first layer of icing that holds loose crumbs to a cake before it is finished.`,
    sources: [{ work: "hamelman" }, { work: "bakewise" }],
    see: "making-bread",
  },
  {
    slug: "oven-spring",
    kind: "term",
    name: "Oven spring",
    summary: "The rapid rise of a loaf in its first minutes in the oven, before its crust sets.",
    body: `Oven spring is the sudden expansion of a bread dough during the first ten minutes or so of baking. As the loaf heats, the gases in its cells expand, carbon dioxide dissolved in the dough comes out of solution, alcohol and water begin to vaporise, and the yeast, before it dies at about 55 to 60 °C, ferments faster than at any other time. A well-made loaf grows considerably in this period, and most of its final height is gained in it.

The spring ends when the crust sets and the starch and gluten inside firm. Everything that keeps the surface soft and the heat strong in those first minutes increases it: a properly proofed loaf, which still has some fermentation in reserve; a hot oven and a preheated stone, steel or pot; steam, which keeps the skin supple; and scoring, which gives the loaf a place to open. An over-proofed loaf has little spring left and spreads. The ear of a well-baked loaf, the raised flap of crust along a score, is the visible sign of good oven spring.`,
    sources: [{ work: "hamelman" }, MCGEE_DOUGHS],
    see: "making-bread",
  },
];
