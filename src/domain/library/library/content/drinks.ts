import type { Entry } from "../entry";

// Chapter 16, Drinks: coffee, tea, cocoa and the drinks a household makes (docs/development/library-contents.md#writing-a-lesson).

const MCGEE_TEA_COFFEE = { work: "mcgee", where: "Chapter 8, Flavorings from Plants: Herbs and Spices, Tea and Coffee" } as const;
const MCGEE_MILK = { work: "mcgee", where: "Chapter 1, Milk and Dairy Products" } as const;

export const drinks: readonly Entry[] = [
  {
    slug: "coffee",
    kind: "family",
    name: "Coffee",
    summary:
      "The roasted seed of the coffee plant: the two species, how roasting makes its flavour, why the grind matters, and the coffee of the Australian café.",
    body: `Coffee is a drink made by extracting the roasted and ground seeds of the coffee plant with hot water. The seeds, called beans, grow in pairs inside a red fruit, the coffee cherry, on a shrub of the genus *Coffea* native to the highlands of Ethiopia. Raw, the beans are pale green, hard and almost without the flavour of coffee; everything a cup tastes of is created in roasting and then carried into the water in brewing. This entry describes the bean, the roast and the grind. Brewing is described in its own entry, and the members of the family are the forms in which coffee is bought.

## The bean

Two species account for almost all the coffee grown. *Coffea arabica*, arabica, grows best at altitude in the tropics, between about 1000 and 2000 metres, where the cooler nights slow the ripening of the cherries and the beans develop more aromatic compounds and acidity. It makes up most of the world's crop and nearly all of the coffee sold as specialty coffee. *Coffea canephora*, called robusta, grows at lower altitudes, yields more and resists disease better. Its beans contain roughly twice the caffeine of arabica and less sugar and aromatic oil, and its flavour is harsher, woodier and more bitter. Robusta is used in instant coffee, in cheaper blends, and in some Italian espresso blends, where a small proportion adds body and a thicker crema.

After picking, the beans are separated from the fruit. In the *washed* process the skin and pulp are removed and the beans are fermented briefly in water to loosen the remaining mucilage, then dried; washed coffees taste clean and bright. In the *natural* process the whole cherries are dried in the sun before the beans are removed, and the beans take up some of the fruit's sugars and flavours, so that natural coffees are heavier and often taste distinctly of berries or wine. The *honey* process lies between, with some of the sticky mucilage left on the bean as it dries.

## The roast

Roasting takes the green beans to about 200 to 230 °C over ten to twenty minutes. As they heat, the water in them turns to steam, and at around 200 °C the pressure splits the beans with an audible crackle, the *first crack*. The beans turn from green to yellow to brown as their sugars caramelise and the Maillard reaction between sugars and amino acids produces several hundred aromatic compounds, which make the aroma of coffee one of the most complex of any food. Carried further, the beans reach a *second crack* as their cell structure begins to break down, oils come to the surface, and the flavours of the roast itself, smoky and bitter, take over from those of the bean.

A light roast keeps more of the bean's acidity and the flavours of its origin, fruity or floral, and is usually brewed as filter coffee. A medium roast develops more sweetness and body. A dark roast, beyond the second crack, has a heavy body, low acidity and strong roasted bitterness, and the differences between beans become harder to taste. Australian roasters generally roast their espresso blends to a medium or medium-dark degree, and their single-origin filter coffees lighter.

Roasted coffee stales quickly. Its aromatic compounds are volatile, and the oils exposed in roasting oxidise. Freshly roasted beans also release carbon dioxide for several days, which interferes with even brewing; most coffee is at its best between a few days and two or three weeks after roasting.

## The grind

Water extracts coffee only from the surfaces it reaches, so the size of the grounds sets how fast extraction proceeds. Fine grounds extract quickly and suit short contact, as in espresso, where the water passes through in under half a minute; coarse grounds extract slowly and suit long immersion, as in a plunger, where they sit in the water for four minutes or more. A grind that is too fine for its method over-extracts and tastes bitter and harsh; one too coarse under-extracts and tastes sour and thin.

Evenness matters as much as size. A blade grinder, which chops the beans with a spinning blade, makes a mixture of dust and coarse fragments that extract at different rates, so that a cup is at once bitter and sour. A burr grinder crushes the beans between two toothed rings or cones set a fixed distance apart, and produces grounds of much more even size. Ground coffee loses its aroma within minutes to hours, as its huge surface is exposed to air, so coffee is best ground just before it is brewed.

## A short history

Coffee was first drunk as a brewed beverage in the Sufi monasteries of Yemen in the fifteenth century, from beans brought from Ethiopia, and spread through the Ottoman world in the sixteenth. Coffee houses opened in Constantinople, then in Venice, Oxford and London in the seventeenth century, where they became meeting places for merchants and writers. The Dutch, French and Portuguese took the plant to their tropical colonies, and by the nineteenth century Brazil had become the largest grower in the world, as it still is.

In Australia, tea was the national drink for most of the country's history, and coffee was most often instant. Espresso arrived with the Italian and Greek migrants after the Second World War, and espresso bars opened in Melbourne and Sydney in the 1950s, Pellegrini's in Bourke Street among the best known. From the 1990s a specialty coffee industry grew up in both cities, roasting its own beans and training its baristas, and Australian café coffee has since influenced cafés abroad, in London and New York among them. Coffee is grown on a small scale in northern New South Wales and far north Queensland.

## The coffee of the Australian café

The Australian café menu is built on espresso and steamed milk. A *short black* is a single espresso, and a *long black* is a double espresso poured onto hot water, so that its crema floats on top; the American *Americano* adds the water to the espresso instead, which breaks up the crema. A *flat white* is espresso with steamed milk textured to a fine, thin, velvety layer of microfoam, served in a ceramic cup; its origin is claimed by both Australia and New Zealand, each from the 1980s. A *latte* has more milk and a little more foam, and in Australian cafés is often served in a glass. A *cappuccino* has a deeper cap of foam and, in Australia, a dusting of chocolate. A *piccolo* is a single ristretto, a short, concentrated espresso, topped with steamed milk in a small glass, and a *magic*, a Melbourne drink, is a double ristretto with steamed milk in a small cup. A *macchiato* is espresso marked with a small dash of milk or foam. Iced coffee in Australia commonly means cold coffee and milk with ice cream and often whipped cream, a drink closer to a milkshake.

## Caffeine

Caffeine is a bitter alkaloid that the coffee plant makes as a defence against insects, and its stimulant effect is the reason most people drink coffee. The amount in a cup varies with the species, the dose of coffee, the method and the size of the cup, and an espresso, though concentrated, may contain less than a large mug of filter coffee. FSANZ's guidance gives about 60 to 80 mg in a cup of instant coffee and a wide range for café coffee, which can exceed 200 mg in a large cup made with a double shot. Its advice for pregnant women is to limit caffeine to about 200 mg a day from all sources.

## Choosing and keeping

Coffee is bought as whole beans when there is a grinder to grind them, from a roaster or shop that prints the roast date on the bag; a best-before date alone says little about freshness. A bag of 250 g, used within two or three weeks, keeps it at its best. Beans are kept in an airtight, opaque container in a cool cupboard. The refrigerator is damp and full of odours that coffee absorbs; the freezer keeps beans well for a month or two if they are sealed in small portions and not thawed and refrozen. A blend is chosen for espresso with milk, where body and sweetness matter; a single origin, from one farm or region, for black coffee and filter, where its particular character can be tasted.`,
    sources: [MCGEE_TEA_COFFEE, { work: "modernist" }, { work: "larousse", where: "Coffee" }, { work: "fsanz" }],
    groups: [{ title: "Forms", members: ["coffee-beans", "instant-coffee"] }],
    related: ["brewing-coffee", "steaming-milk", "tea", "maillard-reaction", "browning"],
    practice: [
      {
        name: "Coffee granita",
        serves: 6,
        shows: "Strong coffee tasted cold, where its bitterness and acidity are plain, sweetened and frozen in coarse crystals as it is in Sicily.",
        ingredients: ["500 ml strong espresso or plunger coffee, hot", "100 g caster sugar", "thickened cream, whipped, to serve"],
        steps: [
          "Stir the sugar into the hot coffee until it dissolves. Leave it to cool, then pour it into a shallow metal dish about 20 × 30 cm.",
          "Freeze it for 45 minutes, until ice crystals have formed around the edges. Scrape them into the middle with a fork.",
          "Return it to the freezer and scrape it again every 30 minutes for about 3 hours, until the whole is a mass of coarse, separate crystals.",
          "Spoon it into chilled glasses and serve it with a spoonful of whipped cream.",
        ],
      },
    ],
  },
  {
    slug: "coffee-beans",
    kind: "ingredient",
    parent: "coffee",
    name: "Coffee beans",
    summary: "Roasted coffee, bought whole or ground, for brewing and for flavouring desserts and baking; how to read the bag, and roasting at home.",
    aka: ["ground coffee", "whole coffee beans", "espresso beans", "roasted coffee beans", "green coffee beans"],
    body: `Coffee beans are the roasted seeds of the coffee plant, sold whole or ground for brewing. Whole beans keep their flavour for weeks; ground coffee loses much of its aroma within days of opening, and is chosen only where there is no grinder. Coffee is also an ingredient: espresso or strong coffee flavours tiramisu, coffee cakes, ice cream and sauces for game, and finely ground coffee is rubbed onto beef before it is barbecued.

## Reading the bag

A bag from a specialty roaster usually gives the roast date, the origin, the process, washed or natural, the variety of arabica, and tasting notes that describe the flavours the roaster finds in it. The roast date is the most useful line; the tasting notes describe nuances rather than added flavours. A bag sold for espresso is roasted to suit it, usually a little darker, and one sold for filter a little lighter, though either can be brewed either way. Supermarket coffee often gives only a best-before date and a strength number, a scale of roast darkness and bitterness rather than of caffeine. Ground coffee is sold by grind: for plunger, filter, or espresso machines, and the grind should match the method.

## A short history

Until the twentieth century most households bought green coffee and roasted it themselves, in a pan over the fire or in a cylindrical roaster turned by hand, and roasted only a few days' worth at a time. Commercial roasting and vacuum packing made the household roaster obsolete, and for most of the century coffee was bought roasted and ground in tins. The specialty roasters of the last few decades returned to small batches and dated bags, and some home cooks have returned to roasting.

## Roasting at home

Green beans are sold by specialty roasters and online. They keep for a year or more in a cool, dry place, since they have not yet developed the volatile compounds that stale. Roasting them at home is simple in principle, though it makes smoke and throws off papery chaff, and is best done outdoors or under a strong rangehood. A heavy pan, a popcorn machine of the hot-air kind or a purpose-made home roaster can be used. Freshly roasted coffee is rested for at least a day before brewing so that it can release its carbon dioxide.`,
    sources: [MCGEE_TEA_COFFEE, { work: "modernist" }],
    related: ["brewing-coffee", "instant-coffee"],
    practice: [
      {
        name: "Pan-roasted coffee",
        serves: 12,
        shows:
          "The roast made visible: green beans browned by the Maillard reaction and caramelisation, and the first crack that marks the start of a drinkable roast.",
        ingredients: ["200 g green coffee beans"],
        steps: [
          "Set a heavy cast-iron or carbon steel pan over a medium heat on an outdoor burner or under a strong rangehood, and have a metal colander ready.",
          "Add the beans and stir them constantly with a wooden spoon. They will turn yellow and smell of grass in 4 to 5 minutes, then light brown, and begin to smoke.",
          "After 8 to 12 minutes the beans will start to crack audibly, like popping corn. Keep stirring. When the cracking has mostly stopped and the beans are an even mid-brown, 1 to 3 minutes later, the roast is light to medium. For a darker roast, continue until a second, quieter crackling begins, and stop at once.",
          "Tip the beans into the colander and toss them, outdoors, for a few minutes, until they are cool to the touch. The chaff will blow away.",
          "Store the beans in a jar with its lid loose for the first day, then sealed. Brew them after 1 to 3 days, within 2 weeks.",
        ],
      },
    ],
  },
  {
    slug: "instant-coffee",
    kind: "ingredient",
    parent: "coffee",
    name: "Instant coffee",
    summary: "Brewed coffee dried to a powder or granules that dissolve at once in water; how it is made, and its uses in baking and desserts.",
    aka: ["coffee granules", "freeze-dried coffee", "soluble coffee", "instant espresso powder", "espresso powder"],
    body: `Instant coffee is coffee that has been brewed in a factory and then dried, so that it dissolves completely in hot or cold water. It is made by extracting ground roasted coffee with water under pressure at high temperatures, which draws out more soluble material than a household brew, then concentrating the extract and drying it. *Spray-dried* coffee is made by spraying the concentrate into a column of hot air, where it dries to a fine powder that is then often clumped into granules. *Freeze-dried* coffee is frozen and its ice removed under vacuum, which preserves more aroma and gives the familiar irregular crystals. Much instant coffee is made from robusta, alone or blended with arabica.

## In the kitchen

Instant coffee is the most convenient way to flavour food with coffee, since it adds flavour without water. A teaspoon or two dissolved in a little hot water, or in the liquid of a recipe, flavours a cake, a buttercream, a chocolate mousse or a batch of brownies, where it deepens the chocolate without tasting of coffee. *Instant espresso powder* is a finer, darker instant coffee sold for baking. Instant coffee also foams: whipped with sugar and a little hot water, it forms a stiff, stable foam, since its dissolved solids give the bubbles a thick, viscous wall.

## A short history

Soluble coffee was made in the nineteenth century, but the first commercially successful product was Nescafé, launched by Nestlé in Switzerland in 1938 after the Brazilian coffee institute had asked the company for a way to use its surplus beans. Instant coffee was issued to soldiers in the Second World War, and in the decades after it became the coffee of most British, Australian and New Zealand households. It remains a large part of the coffee drunk at home and at work in Australia.`,
    sources: [MCGEE_TEA_COFFEE, { work: "fsanz" }],
    related: ["coffee-beans", "brewing-coffee", "chocolate"],
    practice: [
      {
        name: "Whipped coffee",
        serves: 2,
        shows: "Instant coffee's dissolved solids at work, thickening a little water enough that whisking with sugar makes a stiff, lasting foam.",
        ingredients: ["2 tbsp instant coffee", "2 tbsp caster sugar", "2 tbsp boiling water", "400 ml milk, cold", "ice, to serve"],
        steps: [
          "Put the coffee, sugar and boiling water in a bowl and whisk them with electric beaters, or by hand, for 3 to 5 minutes, until the mixture turns pale caramel and holds stiff peaks.",
          "Fill two glasses with ice and pour in the milk.",
          "Spoon the whipped coffee onto the milk, and stir it in as it is drunk.",
        ],
      },
    ],
  },
  {
    slug: "brewing-coffee",
    kind: "technique",
    name: "Brewing coffee",
    summary:
      "Extracting ground coffee with water by plunger, pour-over, espresso, stovetop pot or cold brew, and how grind, ratio, temperature and time decide the cup.",
    body: `Brewing coffee is the extraction of the soluble substances in roasted, ground coffee by water. Every method does the same thing, bringing water into contact with grounds for a time and then separating the liquid, and they differ in how long the contact lasts, how hot the water is, whether it is pushed through under pressure, and what filters it. The methods described here are the plunger, the pour-over filter, the espresso machine, the stovetop pot and cold brew.

## Why it works

About 30 per cent of the weight of roasted coffee is soluble in water. Not all of it tastes good. The acids and the fruity aromatic compounds dissolve first, then the sugars and the browned compounds that give sweetness and body, and last the heavier, bitter and astringent substances. A well-made cup extracts about 18 to 22 per cent of the coffee's weight: less, and the coffee is *under-extracted*, sour, thin and salty; more, and it is *over-extracted*, bitter, harsh and drying. Extraction is increased by a finer grind, hotter water, longer contact and agitation, and a cook adjusts one of these to correct a cup.

Strength is a separate matter from extraction. It is the concentration of dissolved coffee in the cup, set mainly by the ratio of coffee to water. The usual ratio for brewed filter or plunger coffee is about 60 g of coffee to 1 litre of water, or roughly 1 part to 16 or 17; espresso uses far less water, typically about twice the weight of the coffee in liquid. A cup can be strong and under-extracted, or weak and over-extracted, and tasting for both is the basis of judging it.

Water for hot brewing is used at about 90 to 96 °C, just off the boil. Cooler water extracts slowly and gives a sour cup; boiling water, poured straight on, extracts the bitter compounds faster. Cold brewing extracts at room temperature or below over many hours, and draws out less of the acids and the bitter compounds, so that cold brew tastes smooth, sweet and low in acidity, but also lacks some of the aroma of hot coffee.

## A short history

The earliest coffee was boiled, as Turkish coffee still is: very finely ground coffee is simmered with water and sugar in a small long-handled pot, the *cezve* or *ibrik*, and served with the grounds settling in the cup. Filtering came later. In 1908 Melitta Bentz, a housewife in Dresden, made a filter from blotting paper in a brass pot pierced with holes, and her paper filter became a company and a method. The plunger, or French press, was patented in the 1920s and 1930s, and in Australia it is simply called a plunger. Alfonso Bialetti's aluminium stovetop pot, the *Moka Express*, appeared in Italy in 1933 and became the coffee maker of Italian households. Espresso, from the Italian for pressed out, began with machines that forced steam and water through coffee at the start of the twentieth century; in the late 1940s Achille Gaggia's lever machine forced water through at far higher pressure and produced the first espresso with *crema*, the layer of fine foam that is now its sign. The AeroPress, a plastic syringe-like brewer, followed in 2005.

## The gear

The grinder matters more than the brewer. A burr grinder, which crushes the beans to an even size, improves every method, and a cook who buys one piece of coffee equipment should buy that. A set of scales that reads to the gram measures the coffee and, for pour-over and espresso, the water, which is far more accurate than scoops. A kettle with a thin, curved spout, a *gooseneck*, makes a pour-over easier to control, and one with a temperature setting is useful for tea as well.

The plunger is the most useful single brewer in a kitchen: it makes good coffee with no paper, brews loose-leaf tea, and froths warm milk when the plunger is pumped up and down. A ceramic, glass or plastic pour-over cone and filter papers are cheap and make the cleanest cup. A stovetop pot makes strong, concentrated coffee without a machine. A domestic espresso machine is the one expensive item, and makes café drinks possible at home; it requires a burr grinder able to grind finely and consistently, and practice. Capsule machines make convenient espresso-style coffee without grinding, at a high cost a cup.

## Method for the plunger

1. Heat the water to just off the boil, and warm the plunger with a little of it, then pour that away.
2. Weigh coarsely ground coffee at 60 g to each litre of water and put it in the plunger.
3. Pour on the water, stir once to wet all the grounds, and set the lid on with the plunger raised.
4. Leave it for 4 minutes. Stir the crust of grounds on the surface, scoop off any foam, and press the plunger down slowly.
5. Pour all the coffee out at once, since coffee left on the grounds continues to extract and becomes bitter.

## Method for pour-over

1. Set a paper filter in the cone over a cup or jug, rinse it with hot water to remove the papery taste and warm the vessel, and pour that water away.
2. Add medium-fine ground coffee, about 15 g for a 250 ml cup, and level the bed.
3. Pour on about twice the coffee's weight of water at 92 to 96 °C, enough to wet it all, and wait 30 to 45 seconds while the coffee releases its gas and swells, the *bloom*.
4. Pour the remaining water in slow circles over the bed, keeping the level steady, so that the total brewing time is about 2½ to 3½ minutes.
5. If it runs through much faster, grind finer next time; if much slower, coarser.

## Method for espresso

1. Grind fine, and dose the basket with about 18 to 20 g of coffee for a double shot.
2. Level the grounds and tamp them firmly and evenly, so that the water cannot find a channel through a weak spot.
3. Lock the handle into the machine and start the shot at once. The machine forces water at about 90 to 95 °C through the coffee at a pressure of about 9 bar.
4. Aim for about twice the dose in liquid, 36 to 40 g, in 25 to 30 seconds. A shot that runs fast and pale is under-extracted and wants a finer grind; one that drips slowly and darkly is over-extracted and wants a coarser one.

## Method for the stovetop pot

1. Fill the base with hot water to just below the safety valve, which shortens the time the coffee spends heating.
2. Fill the basket with ground coffee, a little coarser than espresso, levelled but not tamped, and screw the pot together firmly, holding the base with a cloth.
3. Set it over a medium-low heat with the lid open. Steam pressure pushes the water up through the coffee, at about 1 to 2 bar rather than the 9 of an espresso machine.
4. As soon as the stream turns pale and the pot begins to gurgle, take it off the heat and cool the base under a cold tap to stop the flow, which would otherwise pass steam through the grounds and burn the coffee.

## Cold brew

Cold brew is made by steeping coarsely ground coffee in cold water for 12 to 24 hours, in the refrigerator or at a cool room temperature, and then straining it through a fine filter. It is usually made as a concentrate, at about 1 part coffee to 5 to 8 parts water, and diluted with water, milk or ice to serve. It keeps for about a week in the refrigerator. Cold brew is distinct from iced coffee made by pouring hot coffee over ice, which keeps more of hot coffee's aroma and acidity.

## Faults and their causes

Sour, thin coffee is under-extracted: the grind was too coarse, the water too cool or the brew too short. Bitter, harsh, drying coffee is over-extracted: the grind was too fine, the brew too long, or coffee was left standing on its grounds. Coffee that is both sour and bitter usually comes from a blade grinder's uneven grounds or, in espresso, from water channelling through a badly tamped bed. Flat, stale-tasting coffee was ground long before brewing or roasted too long ago. Coffee left on a hotplate becomes bitter within half an hour as its compounds break down; brewed coffee is drunk fresh or kept in a vacuum flask.`,
    sources: [MCGEE_TEA_COFFEE, { work: "modernist" }, { work: "larousse", where: "Coffee" }],
    suits: ["coffee-beans"],
    related: ["coffee", "steaming-milk", "brewing-tea", "scales-and-measuring", "milkshakes-and-smoothies"],
    practice: [
      {
        name: "Plunger coffee for two",
        serves: 2,
        shows:
          "Immersion brewing with every variable fixed: a measured ratio, water just off the boil, a coarse grind and four minutes, the base from which a cook adjusts to taste.",
        ingredients: ["30 g coffee beans", "500 ml water"],
        steps: [
          "Bring the water to the boil and let it stand for 30 seconds, to about 94 °C. Warm the plunger and two cups with a little hot water and pour it away.",
          "Grind the coffee coarsely, to the texture of coarse sea salt, and tip it into the plunger.",
          "Pour on the water, stir once, set the lid on with the plunger raised and leave it for 4 minutes.",
          "Stir the crust that has formed, skim off any foam with a spoon, and press the plunger down slowly and steadily.",
          "Pour both cups at once. If the coffee is sour, grind a little finer next time; if bitter, a little coarser.",
        ],
      },
      {
        name: "Stovetop espresso",
        serves: 2,
        shows: "Brewing by steam pressure, and why the pot comes off the heat the moment it gurgles.",
        ingredients: ["20 g coffee, ground medium-fine", "200 ml hot water"],
        steps: [
          "Fill the base of a 4-cup stovetop pot with hot water to just below the safety valve.",
          "Fill the basket with the coffee, level it with a finger without pressing it down, and wipe the rim clean. Screw the top on firmly, holding the hot base with a cloth.",
          "Set the pot over a medium-low heat with the lid open. Coffee will begin to rise into the top chamber after 2 to 4 minutes, in a steady, dark stream.",
          "When the stream turns pale yellow and the pot starts to gurgle, take it off the heat and run the base under cold water to stop it.",
          "Stir the coffee in the top chamber, which brews stronger at first and weaker at the end, and pour it into two small cups, or over hot water or warm milk.",
        ],
      },
      {
        name: "Cold brew and Australian iced coffee",
        serves: 4,
        shows: "Extraction by time instead of heat, which draws out less acid and bitterness, made into the café's iced coffee with milk, ice cream and cream.",
        ingredients: [
          "120 g coffee beans, coarsely ground",
          "750 ml cold water",
          "1 l milk, cold",
          "4 scoops vanilla ice cream",
          "125 ml thickened cream, whipped",
          "ice, to serve",
        ],
        steps: [
          "Stir the coffee and the water together in a jug or jar until all the grounds are wet. Cover and refrigerate for 12 to 18 hours.",
          "Strain the coffee through a sieve lined with a paper coffee filter or a double layer of muslin, without pressing the grounds. This makes about 600 ml of concentrate, which keeps for a week in the refrigerator.",
          "For each glass, half-fill a tall glass with ice, add 120 to 150 ml of the concentrate and top it up with milk.",
          "Float a scoop of ice cream on top, add a spoonful of whipped cream, and serve it with a straw and a long spoon.",
        ],
      },
    ],
  },
  {
    slug: "steaming-milk",
    kind: "technique",
    name: "Steaming milk",
    summary: "Heating and texturing milk with steam to the fine microfoam of a flat white or the deeper foam of a cappuccino, and doing without a machine.",
    body: `Steaming milk is the heating of milk with a jet of steam, as from the wand of an espresso machine, while drawing air into it to make foam. The aim for most café drinks is *microfoam*: milk filled with bubbles so small they cannot be seen, which is glossy, pours like wet paint and blends with espresso into a single smooth drink. A flat white has a thin layer of it, a latte a little more, and a cappuccino a deeper cap of a slightly drier foam.

## Why it works

Milk foams because of its proteins. When air is drawn into milk, the proteins, chiefly the whey proteins and the casein, gather at the surface of each bubble and partly unfold, forming a film that keeps the bubble from collapsing. Foam forms and holds well as the milk warms towards 60 °C. Above about 70 °C the proteins are denatured further, the foam becomes coarse and the milk takes on a cooked, eggy flavour from the sulphur compounds released by the whey proteins. The sugar lactose tastes sweetest at drinking temperatures, and milk steamed to 55 to 65 °C tastes noticeably sweeter than milk boiled.

Fat affects the foam. Skim and reduced-fat milks foam easily into a stiff, dry, stable foam, since they are relatively high in protein; full-cream milk makes a softer, richer, less stable foam, but one that most people prefer to drink. Fresh milk foams better than milk near its use-by date, in which enzymes have begun to free fatty acids that disrupt the bubbles. *Barista* milks sold in Australia are full-cream milks made for steaming, often with added protein for steadier foam.

Plant milks foam less reliably, since their proteins differ from milk's. Barista versions of soy, almond and oat milk add proteins, oils and stabilisers to foam more like dairy milk. Soy milk can curdle when it meets hot, acidic coffee; it is less likely to if the milk is not overheated and the coffee is poured in first.

## A short history

The steam wand came with the espresso machine, whose boiler made steam available, and Italian bars served *cappuccino*, named for the brown habits of the Capuchin friars, from the early twentieth century. The finely textured milk of the flat white and the latte, and the art poured into it, were developed by the specialty cafés of Australia, New Zealand and the American west coast from the 1980s onward.

## The gear

A stainless steel jug with a pointed spout is the tool for steaming. Its metal lets the hand feel the temperature through the side, and the spout pours a thin stream for shaping foam. A 350 ml jug suits one or two drinks; it is filled to just below the base of the spout, since milk expands as it foams. A clip-on thermometer helps while learning, though experienced baristas judge by the hand. Without an espresso machine, a plunger is the best tool for foaming milk: warm milk pumped in it makes a respectable foam. Small battery whisks and electric milk frothers, which heat and whisk at once, do the job reliably and do nothing else.

## Method with a steam wand

1. Pour cold, fresh milk into a cold jug to just below the base of the spout. Purge the wand into a cloth for a second to clear water from it.
2. Put the tip of the wand just under the surface of the milk, near one side, and open the steam fully.
3. *Stretch* the milk by keeping the tip just at the surface, where it draws in air with a light, steady hissing, like paper tearing. Stretch it a little for a flat white, more for a cappuccino, and stop drawing air while the jug is still cool, at about body temperature.
4. Lower the tip slightly so that it stops drawing air and the milk spins in a whirlpool, which breaks large bubbles into fine ones and folds the foam through the milk.
5. Close the steam when the jug becomes too hot to hold comfortably, about 60 to 65 °C. Wipe and purge the wand at once, before the milk dries on it.
6. Tap the jug firmly on the bench to break any large bubbles, and swirl it until the milk is glossy. Pour it into the espresso at once, before the foam separates.

## Faults and their causes

Large, soapy bubbles come from drawing air too late, when the milk is already hot, or from holding the tip too high so that it spits. Flat milk with no foam came from holding the tip too deep from the start. A loud screech means the tip is too deep and the milk is being heated without any air. Foam that separates into a stiff cap over thin milk has been stretched too much or left to stand before pouring. Milk that tastes cooked or smells of egg has been overheated.`,
    sources: [MCGEE_MILK, { work: "modernist" }],
    suits: ["milk-and-cream"],
    related: ["brewing-coffee", "coffee", "milk-and-cream", "denature", "hot-chocolate"],
    practice: [
      {
        name: "Flat white",
        serves: 1,
        shows: "Milk stretched only a little and rolled until it is all fine microfoam, poured so that it blends with the espresso under a thin, glossy layer.",
        ingredients: ["18 g coffee beans, finely ground", "150 ml full-cream milk, cold"],
        steps: [
          "Pull a double espresso of about 36 g into a warmed 180 ml cup.",
          "Steam the milk, drawing in air for only 2 to 3 seconds at the start, then rolling it in a whirlpool until the jug is hot to the hand, about 60 °C.",
          "Tap and swirl the jug until the milk is glossy, with no visible bubbles.",
          "Tilt the cup and pour the milk from a little height into the centre of the espresso, so that it dives beneath the crema. As the cup fills, lower the jug close to the surface so that a thin layer of foam spreads across it, about 5 mm deep.",
        ],
      },
      {
        name: "Cappuccino without a machine",
        serves: 2,
        shows: "Foam made by mechanical agitation instead of steam, relying on the same proteins and the same temperature for a stable foam.",
        ingredients: ["250 ml full-cream milk", "120 ml stovetop espresso or strong plunger coffee, hot", "1 tsp drinking chocolate, to dust"],
        steps: [
          "Heat the milk in a small saucepan over a medium heat, stirring, until it steams and reaches about 60 °C, hot to the finger but not bubbling at the edge.",
          "Pour it into a clean plunger, filling it no more than a third full. Pump the plunger up and down quickly 20 to 30 times, until the milk has doubled in volume.",
          "Leave it for 30 seconds for the large bubbles to rise, then tap the plunger on the bench.",
          "Divide the coffee between two cups. Pour in the milk, holding back the foam with a spoon, then spoon the foam on top. Dust it with the drinking chocolate.",
        ],
      },
    ],
  },
  {
    slug: "tea",
    kind: "family",
    name: "Tea",
    summary:
      "The cured leaf of the tea plant, and how withering, rolling, oxidation and firing make black, green, oolong and white tea from the same leaf; with the herbal infusions drunk in the same way.",
    body: `Tea is the drink made by infusing the dried leaves of *Camellia sinensis*, an evergreen shrub of the camellia family native to the region where China, India and Myanmar meet. All true teas, black, green, oolong and white, come from this one plant. They differ in the plant's variety and growing place, and above all in how the leaves are treated after picking. Infusions of other plants, such as peppermint, chamomile and rooibos, are drunk in the same way and are listed here with the teas, though they contain no tea.

## The plant

Two varieties are grown. The Chinese variety, *C. sinensis* var. *sinensis*, has small leaves, tolerates cold and is grown in China, Japan and Taiwan, chiefly for green, white and oolong teas. The Assam variety, var. *assamica*, has large leaves and needs a tropical climate; it is grown in India, Sri Lanka and East Africa, chiefly for black tea. The best tea is made from the bud and the two youngest leaves at the tip of each shoot, which are richest in flavour and in the substances that give tea its character. Tea grown at altitude, where it grows slowly, generally has the finest flavour.

## How the leaf becomes tea

Fresh tea leaves are full of *polyphenols*, chiefly catechins, which are bitter and astringent, and an enzyme, polyphenol oxidase, which acts on them when the leaf's cells are broken, as the same enzyme browns a cut apple. The making of tea is chiefly the control of that reaction.

The leaves are first *withered*, spread out for some hours to lose moisture and become supple. They are then *rolled*, bruised or cut, which breaks the cells and brings the enzyme and the polyphenols together. They are left to *oxidise*: the catechins are converted into larger coloured compounds, the orange theaflavins and red-brown thearubigins, that give black tea its colour, body and brisk, less bitter taste, and new aromatic compounds develop. This stage is often called fermentation, though no microbes are involved. Finally the leaves are *fired*, heated to dry them and to destroy the enzyme, which stops the oxidation at the stage the maker wants.

Green tea is heated soon after picking, by pan-firing in China or steaming in Japan, so that the enzyme is destroyed before oxidation begins, and the leaf stays green and grassy. White tea is withered and dried with very little handling, so that it oxidises only slightly. Oolong is rolled gently and oxidised partway, anywhere from about 10 to 70 per cent. Black tea is rolled thoroughly and oxidised fully. A further class, the dark or post-fermented teas, such as Chinese *pu'er*, are aged after making, sometimes for years, and do undergo a true microbial fermentation.

## Caffeine

Tea leaves contain caffeine, often more by dry weight than coffee beans, but much less tea is used for a cup, and a cup of tea typically contains less than half the caffeine of a cup of brewed coffee. Tea also contains theanine, an amino acid particular to the plant, which contributes to its savoury taste.

## A short history

Tea was drunk in south-western China for medicine and then pleasure long before it was a crop. By the Tang dynasty, in the eighth century, it was a national drink, and Lu Yu's *Classic of Tea*, written then, set out its growing, making and serving. Japanese monks brought tea and its ceremony from China. Tea reached Europe through Dutch and Portuguese traders in the early seventeenth century, and became the national drink of Britain in the eighteenth, when it was drunk with sugar and milk. To break China's hold on the trade, the British established plantations in India from the 1830s, first in Assam, using the native Assam variety, and then in Ceylon, now Sri Lanka, after the coffee crop there failed.

Tea came to Australia with the first British settlers and was for most of its history the national drink, made strong in a billy over a campfire in the bush, in a pot in the home, and drunk with milk and sugar. Australian brands blended and packed imported tea. Tea is grown commercially on a small scale in far north Queensland, on the Atherton Tableland and around Innisfail.

## Choosing and keeping

Loose-leaf tea gives a better cup than most tea bags, which usually hold small broken grades, called *fannings* and *dust*, that brew fast and dark but with less nuance. The tea in a good bag can be as good as loose tea of the same grade, and pyramid bags give larger leaves more room. Tea is bought from a shop that turns its stock over, in quantities that will be used within a few months for green and white teas, which fade fastest, and within a year for black. It is kept in an airtight, opaque tin or jar in a cool cupboard, away from strong-smelling spices and coffee, since it takes up odours readily.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    groups: [
      { title: "Teas", members: ["black-tea", "green-tea", "oolong-tea", "white-tea"] },
      { title: "Infusions", members: ["herbal-infusions"] },
    ],
    related: ["brewing-tea", "coffee", "taste-and-flavour"],
  },
  {
    slug: "black-tea",
    kind: "ingredient",
    parent: "tea",
    name: "Black tea",
    summary: "Fully oxidised tea, dark, brisk and full-bodied, drunk with or without milk; the teas of Assam, Ceylon and Darjeeling, and the breakfast blends.",
    aka: [
      "english breakfast tea",
      "breakfast tea",
      "assam tea",
      "ceylon tea",
      "darjeeling tea",
      "earl grey tea",
      "earl grey",
      "lapsang souchong",
      "orange pekoe",
    ],
    body: `Black tea is tea whose leaves have been rolled and allowed to oxidise fully before they are fired, so that their catechins are converted to the coloured compounds that give the drink its red-brown colour, its body and its brisk astringency. It is the tea most drunk in Australia, Britain, India and much of the world outside East Asia, and the tea of the tea bag. The Chinese call it red tea, for the colour of the liquor rather than the leaf.

## Kinds

*Assam* tea, from the lowlands of north-eastern India, is strong, malty and dark, and stands up to milk. *Ceylon* tea, from the highlands of Sri Lanka, is bright and brisk, with a citrus character in the higher-grown teas. *Darjeeling*, from the foothills of the Himalaya, is light, fragrant and muscatel-flavoured, and its first spring picking is among the most expensive teas in the world; it is best drunk without milk. Kenyan tea, now a large part of most blends, is strong and quick to colour. Chinese black teas such as *Keemun* are mellower and slightly smoky or winey, and *lapsang souchong* is dried over pine smoke.

*English breakfast* and similar blends combine Assam, Ceylon and African teas for strength and colour with milk. *Earl Grey* is black tea scented with oil of bergamot, a bitter citrus fruit, and is named for the British prime minister of the 1830s.

## Grades and the bag

Black tea is graded by leaf size. Whole-leaf grades, labelled with terms such as *orange pekoe*, brew slowly and give the most nuanced flavour. Broken grades brew faster. Most tea bags contain tea made by the *CTC* method, crush, tear, curl, which rolls the leaf through toothed rollers into small, hard granules that brew strong and dark in two or three minutes. CTC Assam is the usual tea for masala chai.

## In the kitchen

Strong black tea is used to soak dried fruit for fruit loaves and Christmas cakes, to poach fruit, and to smoke food in a wok with rice and sugar in Chinese cooking. Its tannins also tenderise and colour in marinades.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    related: ["brewing-tea", "green-tea", "oolong-tea"],
    practice: [
      {
        name: "Tea-soaked fruit loaf",
        serves: 10,
        shows:
          "Strong black tea used as an ingredient, its tannins and flavour soaked into dried fruit overnight, which plumps the fruit and keeps the loaf moist.",
        ingredients: [
          "375 g mixed dried fruit",
          "150 g brown sugar",
          "300 ml strong black tea, hot",
          "1 egg, lightly beaten",
          "250 g self-raising flour",
          "1 tsp mixed spice",
          "butter, to serve",
        ],
        steps: [
          "Mix the dried fruit and sugar in a bowl, pour over the hot tea and stir until the sugar dissolves. Cover and leave overnight at room temperature.",
          "Heat the oven to 170 °C (150 °C fan). Grease a 21 × 11 cm loaf tin and line it with baking paper.",
          "Stir the egg into the fruit, then sift in the flour and spice and stir just until no dry flour remains.",
          "Spread the mixture in the tin and bake it for 1 hour to 1 hour 10 minutes, until a skewer inserted in the centre comes out clean.",
          "Cool it in the tin for 10 minutes, then on a rack. It slices best the next day, and is served buttered.",
        ],
      },
    ],
  },
  {
    slug: "green-tea",
    kind: "ingredient",
    parent: "tea",
    name: "Green tea",
    summary:
      "Tea heated soon after picking so that it does not oxidise: grassy, vegetal and delicate, from China's pan-fired teas to Japan's steamed sencha and powdered matcha.",
    aka: ["sencha", "matcha", "matcha powder", "gunpowder tea", "jasmine tea", "genmaicha", "dragon well tea", "longjing"],
    body: `Green tea is tea whose leaves are heated soon after picking, which destroys the enzyme that would otherwise oxidise them. The leaf stays green, and the tea keeps the catechins of the fresh leaf and its grassy, vegetal and sometimes nutty or marine flavours. It is the everyday tea of China and Japan.

## Chinese and Japanese green teas

Chinese green teas are usually *pan-fired*: the leaves are tossed in a hot pan or drum, which stops the oxidation and gives a toasty, nutty character. *Longjing*, or Dragon Well, has flat, sword-shaped leaves and a chestnut sweetness. *Gunpowder* tea is rolled into small pellets that unfurl in the pot, and is the tea of Moroccan mint tea. *Jasmine* tea is usually green tea scented by layering it with fresh jasmine flowers.

Japanese green teas are *steamed*, which keeps them greener and gives a sharper, more vegetal and marine flavour. *Sencha* is the everyday Japanese tea. *Gyokuro* is shaded for some weeks before picking, which raises its theanine and gives it a sweet, savoury, broth-like depth. *Genmaicha* is green tea mixed with toasted rice. *Matcha* is made from shaded leaves that are steamed, dried, stripped of their veins and ground to a fine powder; rather than being infused, it is whisked into water and the whole leaf is drunk. Matcha is the tea of the Japanese tea ceremony and is used to colour and flavour sweets, ice cream and baking.

## Brewing it

Green tea is easily made bitter. Its catechins are extracted quickly by very hot water, and it is brewed cooler and shorter than black tea: about 70 to 80 °C for two to three minutes for most green teas, and cooler still, 50 to 60 °C, for gyokuro. Good leaves can be infused two or three times.

## Choosing and keeping

Green tea fades faster than black, losing its fresh flavour within months of opening. It is bought in small quantities and kept in a sealed, opaque container, and matcha, which stales fastest of all, in the refrigerator once opened. Bright colour is a sign of freshness; tea that has turned brown or dull has oxidised in storage. Matcha is sold in grades: ceremonial matcha, from the youngest leaves, for drinking, and culinary matcha, stronger and more astringent, for cooking.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    related: ["brewing-tea", "black-tea", "oolong-tea", "white-tea", "mint"],
    practice: [
      {
        name: "Moroccan mint tea",
        serves: 4,
        shows:
          "Gunpowder green tea rinsed and brewed briefly so that it stays clear of bitterness, then sweetened and perfumed with fresh mint in the North African manner.",
        ingredients: ["2 tsp gunpowder green tea", "1 l water, just boiled", "1 large bunch spearmint", "3 tbsp white sugar"],
        steps: [
          "Put the tea in a teapot and pour over 125 ml of the hot water. Swirl it for a few seconds and pour the water away, which rinses the tea and removes some of its bitterness.",
          "Add the mint, stems and all, pressed down into the pot, and the sugar. Fill the pot with the remaining water, cooled for a minute to about 90 °C.",
          "Leave it to brew for 3 to 4 minutes.",
          "Pour a glass of tea and pour it back into the pot, twice, to mix it. Then pour it into small glasses from a height, which aerates it and raises a little foam.",
        ],
      },
      {
        name: "Whisked matcha",
        serves: 1,
        shows: "Green tea drunk whole rather than infused: the powder sifted and whisked to a suspension in water well below the boil.",
        ingredients: ["2 g matcha powder", "70 ml water, at 75 to 80 °C"],
        steps: [
          "Warm a wide bowl with hot water and pour it away. Sift the matcha into the bowl through a fine sieve, which prevents lumps.",
          "Add the water. Whisk briskly with a bamboo whisk or a small balloon whisk in a quick zigzag, from the wrist, for 15 to 20 seconds, until the surface is covered with fine froth.",
          "Drink it at once, before the powder settles.",
        ],
      },
    ],
  },
  {
    slug: "oolong-tea",
    kind: "ingredient",
    parent: "tea",
    name: "Oolong tea",
    summary: "Partly oxidised tea from China and Taiwan, between green and black, with floral or roasted flavours and leaves that give many infusions.",
    aka: ["oolong", "wulong tea", "tieguanyin", "iron goddess tea", "da hong pao"],
    body: `Oolong is tea that has been partly oxidised, so that it lies between green and black tea in colour and flavour. The leaves are withered, then shaken or tumbled to bruise their edges, oxidised for a controlled time, and fired; many are then rolled into tight balls or twisted strips and some are roasted over charcoal. The degree of oxidation, from about 10 to 70 per cent, and the roasting decide the character of the tea. Its name comes from the Chinese *wulong*, black dragon.

## Kinds

Lightly oxidised oolongs, such as the *Tieguanyin*, Iron Goddess of Mercy, of Fujian and the high-mountain oolongs of Taiwan, are pale gold, intensely floral and creamy. More heavily oxidised and roasted oolongs, such as the *Da Hong Pao* of the Wuyi mountains, are amber, with flavours of stone fruit, honey and roasting. Oolong is the tea served in Cantonese restaurants with yum cha.

## Brewing it

Oolong is brewed at about 85 to 95 °C, hotter for the darker and roasted kinds. It is suited to the Chinese method called *gongfu*, in which a large quantity of leaf is infused in a small pot or lidded bowl for short periods, from 20 seconds to a minute, and the same leaves are infused many times, each infusion showing a different stage of the tea's flavour. Brewed in a larger pot in the Western manner, it is given three to five minutes.

## Choosing

Rolled oolongs keep their flavour longer than most green teas, since the tight rolling protects the leaf. A good oolong's leaves unfurl into whole leaves, often with their stems attached, and the tea should smell fresh, floral or toasty, never musty.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    related: ["brewing-tea", "green-tea", "black-tea"],
    practice: [
      {
        name: "Oolong brewed gongfu style",
        serves: 2,
        shows:
          "A high proportion of leaf to water and a series of short infusions, which shows how a partly oxidised tea's flavour changes as its leaves open.",
        ingredients: ["6 g oolong tea", "600 ml water, at about 90 °C"],
        steps: [
          "Warm a small teapot or lidded bowl of about 120 ml and two small cups with hot water, and pour it away.",
          "Put the tea in the pot, fill it with hot water and pour it straight out to rinse the leaves and start them opening.",
          "Fill the pot again and pour the tea out after 20 to 30 seconds into a jug, then into the cups, so that every cup is the same strength.",
          "Infuse the leaves again five or six times, adding 10 to 15 seconds each time, and taste how the tea changes. Stop when it becomes thin.",
        ],
      },
    ],
  },
  {
    slug: "white-tea",
    kind: "ingredient",
    parent: "tea",
    name: "White tea",
    summary: "The least processed tea, buds and young leaves withered and dried with little handling, pale, delicate and sweet.",
    aka: ["silver needle tea", "white peony tea", "bai mu dan", "bai hao yin zhen"],
    body: `White tea is made with the least processing of any tea. The buds and youngest leaves are withered for a long time, often outdoors, and then dried, without the rolling or pan-firing of other teas. Some slight oxidation takes place during the slow withering. The liquor is pale yellow, and its flavour is gentle and sweet, with notes of hay, melon or honey. White tea comes chiefly from Fujian province in China.

## Kinds

*Silver Needle*, *Bai Hao Yin Zhen*, is made only from the downy buds, which give it its silvery appearance and its name; it is the finest and most expensive. *White Peony*, *Bai Mu Dan*, includes a bud and the first two leaves, and is fuller in flavour. Lower grades use larger leaves and are stronger and darker. White tea is sometimes pressed into cakes and aged, when it becomes deeper and sweeter.

## Brewing it

White tea is brewed at about 75 to 85 °C, for longer than green tea, four to five minutes or more, since the unrolled leaves give up their flavour slowly. It is rarely bitter even when left a little long. Good white tea can be infused several times, and its delicacy makes it a good base for cold-brewed iced tea.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    related: ["brewing-tea", "green-tea"],
    practice: [
      {
        name: "Cold-brewed white tea with peach",
        serves: 4,
        shows: "Extraction in cold water over many hours, which draws out the sweetness and aroma of a delicate tea and leaves its tannins behind.",
        ingredients: ["10 g white tea", "1 l cold water", "1 yellow peach, thinly sliced", "honey, to taste"],
        steps: [
          "Put the tea and the peach slices in a jug, pour over the cold water and stir.",
          "Cover and refrigerate for 8 to 12 hours.",
          "Strain out the leaves, keeping the peach slices if wanted, and sweeten lightly with honey stirred in until dissolved. Serve it cold, without ice, which would dilute its delicate flavour.",
        ],
      },
    ],
  },
  {
    slug: "herbal-infusions",
    kind: "ingredient",
    parent: "tea",
    name: "Herbal infusions",
    summary: "Drinks made like tea from leaves, flowers, roots and seeds of other plants: peppermint, chamomile, rooibos, ginger, hibiscus and lemon myrtle.",
    aka: ["herbal tea", "herb tea", "tisane", "chamomile tea", "peppermint tea", "rooibos", "rooibos tea", "hibiscus tea", "lemon myrtle tea"],
    body: `A herbal infusion, called herbal tea or, in French, a *tisane*, is a drink made by steeping the leaves, flowers, roots, bark or seeds of a plant other than the tea plant in hot water. It contains no tea and, unless an ingredient such as yerba mate is included, no caffeine. Infusions have been drunk for pleasure and as remedies in every culture that drinks tea, and many that do not.

## The common infusions

*Peppermint* gives a cool, clean, strongly menthol infusion, and *spearmint* a sweeter one. *Chamomile*, the dried flower heads of a daisy, is mild, apple-like and drunk as a calming drink at night. *Rooibos*, red bush, is the needle-like leaf of a South African shrub, fermented and dried to a red-brown colour; it is sweet, nutty and contains no caffeine, and can be taken with milk like black tea. *Hibiscus*, the dried red calyces of *Hibiscus sabdariffa*, known in Australia as rosella and made into jam, gives a deep red, tart infusion drunk hot or cold. *Ginger*, fresh or dried, gives a warming, pungent infusion. *Lemon myrtle*, an Australian native, gives an infusion with an intense lemon aroma from its high content of citral, and is sold dried, often blended with black or green tea.

## Brewing them

Leaves and flowers are infused like black tea, with water just off the boil for five minutes or more; since there are no tea tannins to make them bitter, a longer steep only makes them stronger. Roots, bark, seeds and fresh ginger give up their flavour more slowly and are best simmered for ten minutes or more, a *decoction* rather than an infusion. About 1 to 2 teaspoons of dried herbs, or a small handful of fresh, serves a 250 ml cup.

## Care

A herbal infusion is not necessarily harmless in quantity because it is natural. Liquorice root, in large amounts over time, raises blood pressure. Some herbs are advised against in pregnancy or interact with medicines, and a person who is pregnant or taking medication checks with a doctor or pharmacist before drinking unfamiliar infusions regularly. Plants gathered from the wild must be identified with certainty.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse" }, { work: "anfab" }],
    related: ["brewing-tea", "mint", "ginger", "lemon-myrtle", "herbs"],
    practice: [
      {
        name: "Ginger, lemon and honey infusion",
        serves: 2,
        shows: "A decoction rather than an infusion: a root simmered to draw out its pungency, then finished with acid and sweetness off the heat.",
        ingredients: ["40 g ginger, thinly sliced", "600 ml water", "2 tbsp lemon juice", "1 tbsp honey"],
        steps: [
          "Simmer the ginger in the water in a small covered saucepan for 10 to 15 minutes, until the liquid is pale gold and strongly gingery.",
          "Take it off the heat and stir in the lemon juice and honey until the honey dissolves.",
          "Strain it into two cups and taste it, adding more honey or lemon to balance.",
        ],
      },
    ],
  },
  {
    slug: "brewing-tea",
    kind: "technique",
    name: "Brewing tea",
    summary: "Infusing tea leaves in water at the right temperature for the right time, in a pot, for iced tea and for masala chai.",
    body: `Brewing tea is the extraction of the flavour, colour and stimulant of tea leaves by water. The leaves give up their aromatic compounds and caffeine quickly and their tannins, the polyphenols that make tea astringent and bitter, more slowly and more completely in hotter water. The art lies in choosing the temperature and the time that draw out what the particular tea has to offer before the tannins take over.

## Why it works

Black tea's polyphenols have been converted in making into compounds that are less bitter, so it can be brewed with water just off the boil, which extracts its body and colour fully. Green and white teas keep their catechins, which hot water extracts quickly and which are harshly bitter, so they are brewed cooler. Most teas give the bulk of their flavour in the first three or four minutes; longer steeping adds mainly bitterness.

The water matters. Tea is brewed with freshly drawn cold water, which has its dissolved air; water boiled repeatedly tastes flat. Very hard water, high in calcium and magnesium, dulls tea's colour and flavour and forms a scum on its surface; filtered water helps where the tap water is hard.

When strong black tea cools, its caffeine and polyphenols combine into a complex that is not soluble in cold water and clouds the tea. Tea makers call this *creaming*. It does not affect the flavour much, but it spoils the look of iced tea, which is avoided by brewing iced tea cold, or by diluting hot tea with cold water rather than chilling it slowly.

## A short history

The Chinese first boiled tea pressed into cakes and later whisked powdered tea, as matcha is still whisked in Japan; steeping loose leaves in a pot became usual only under the Ming dynasty, from the fourteenth century. The teapot came to Europe with the tea. The British habit of milk in tea was established by the eighteenth century, and the order in which milk and tea go into the cup has been argued over ever since; George Orwell, in his essay "A Nice Cup of Tea" of 1946, put the tea in first. In Australia the bush made its own method: tea leaves thrown into a billy of water boiling over a campfire, and the billy swung in a circle at arm's length to settle the leaves.

Iced tea became popular in the American south in the nineteenth century. Masala chai, black tea simmered with milk, sugar and spices, became the everyday drink of India in the twentieth century, as Indian-grown tea became cheap and was sold to the home market, and it is now made and sold everywhere.

## The gear

A teapot large enough for the leaves to move and unfurl as they brew gives a better cup than a small infuser ball, which cramps the leaves. A pot with a removable basket infuser, or a plunger, allows the leaves to be taken out when the tea has brewed, so that the second cup is not stewed. Ceramic and glass pots hold heat well and take on no flavours. A kettle with a temperature setting is the most useful addition for green and white teas; without one, boiled water left to stand for two to four minutes falls to roughly 80 to 90 °C, or cold water can be added to boiled. A tea cosy keeps a pot hot for a second cup.

## Method for a pot of tea

1. Fill the kettle with freshly drawn cold water and bring it to the boil, or to the temperature the tea needs.
2. Warm the pot by swirling a little hot water in it, and pour it away.
3. Measure the tea, about 2 to 3 g, or a level teaspoon of most leaf tea, for each 250 ml cup.
4. Pour on the water and cover the pot. Brew for the time the tea needs, as below.
5. Remove the leaves, or pour all the tea out through a strainer, as soon as it is ready.

As a guide, black tea is brewed with water at 95 to 100 °C for 3 to 5 minutes; oolong at 85 to 95 °C for 3 to 5 minutes; green tea at 70 to 80 °C for 2 to 3 minutes; white tea at 75 to 85 °C for 4 to 5 minutes; and herbal infusions with boiling water for 5 minutes or more.

## Iced tea

Iced tea can be made in three ways. Hot tea can be brewed at double strength and poured over an equal volume of ice, which chills and dilutes it at once and limits creaming. Tea can be brewed at normal strength, cooled, then chilled and poured over ice, though it may cloud. Or it can be *cold brewed*, leaves steeped in cold water in the refrigerator for 8 to 12 hours, which gives a smoother, sweeter, clearer tea with less bitterness, since less of the tannin dissolves in cold water. Sugar is dissolved in hot tea or added as syrup, since it dissolves poorly in cold. Brewed iced tea is kept in the refrigerator and drunk within a day or two.

## Masala chai

Masala chai, spiced tea, is brewed differently from other teas, by simmering rather than steeping: strong black tea, usually a CTC Assam, is boiled with water, milk, sugar and spices until it is strong, sweet and creamy. The usual spices are cardamom and ginger, with cinnamon, cloves and black pepper as the household prefers. The spices are bruised or crushed and simmered in the water first, since they give up their flavour more slowly than the tea.

## Faults

Bitter, harsh tea has been brewed too long or, for green and white teas, too hot. Weak tea that is also bitter has had too little leaf for too long. Flat tea was made with reboiled water or stale leaves. A brown scum on the surface comes from hard water. Cloudy iced tea has creamed as it cooled.`,
    sources: [MCGEE_TEA_COFFEE, { work: "larousse", where: "Tea" }],
    suits: ["black-tea", "green-tea", "oolong-tea", "white-tea", "herbal-infusions"],
    related: ["tea", "brewing-coffee", "cardamom", "ginger", "spices"],
    practice: [
      {
        name: "A pot of black tea",
        serves: 4,
        shows: "The plain method for black tea: water at the boil, a warmed pot, a measured quantity of leaf and the leaves removed when the tea is ready.",
        ingredients: ["10 g black tea", "1 l water", "milk, to serve", "sugar, to serve"],
        steps: [
          "Bring the freshly drawn water to the boil. Swirl a little of it in the teapot and pour it away.",
          "Put the tea in the pot, in a basket infuser if the pot has one, and pour on the remaining water as soon as it boils.",
          "Cover the pot and brew for 4 minutes for a strong breakfast blend, 3 minutes for a lighter tea.",
          "Lift out the infuser, or pour the tea through a strainer into a second warmed pot. Serve it with milk and sugar as each person likes.",
        ],
      },
      {
        name: "Masala chai",
        serves: 2,
        shows:
          "Tea simmered rather than steeped, with the spices given time in the water before the tea and milk go in, so that each is extracted as it needs.",
        ingredients: [
          "250 ml water",
          "4 green cardamom pods, crushed",
          "10 g ginger, sliced",
          "1 cinnamon stick",
          "2 cloves",
          "4 black peppercorns, crushed",
          "2 tsp black tea",
          "250 ml milk",
          "2 tbsp white sugar",
        ],
        steps: [
          "Simmer the water with the cardamom, ginger, cinnamon, cloves and pepper in a small saucepan for 5 minutes, until fragrant.",
          "Add the tea and simmer for 2 minutes, until the liquid is dark.",
          "Add the milk and sugar and bring it back to the boil. As it rises, lower the heat and let it simmer for 2 to 3 minutes, until it is a deep tan colour. Watch it, since milk boils over quickly.",
          "Strain it into two cups.",
        ],
      },
      {
        name: "Iced lemon tea",
        serves: 4,
        shows: "Hot tea brewed at double strength and poured over ice, which chills and dilutes it at once so that it stays clear.",
        ingredients: ["12 g black tea", "500 ml water", "60 ml sugar syrup", "1 lemon, juiced and sliced", "ice, to serve", "4 sprigs mint"],
        steps: [
          "Bring the water to the boil and brew the tea in it for 4 minutes. Strain it.",
          "Stir the sugar syrup and lemon juice into the hot tea.",
          "Fill a large jug with 500 g ice and pour the hot tea over it, stirring until most of the ice has melted.",
          "Serve it in glasses over fresh ice with a slice of lemon and a sprig of mint.",
        ],
      },
    ],
  },
  {
    slug: "hot-chocolate",
    kind: "technique",
    name: "Cocoa and hot chocolate",
    summary:
      "Drinks made with cocoa powder or chocolate and hot milk: why cocoa is made into a paste first, the thick Spanish style, and the Australian malted drink.",
    body: `Hot chocolate is a drink of milk or water flavoured with cocoa or chocolate and usually sweetened. The words are used loosely: in Australia *hot chocolate* is usually made with cocoa or drinking chocolate, a sweetened cocoa powder, while a drink made from melted chocolate is richer and thicker. Malted chocolate drinks, Milo among them, are a further branch of the family.

## Why it works

Cocoa does not dissolve. It is a powder of finely ground cocoa solids that still carries 10 to 24 per cent fat, and that fat makes the dry powder repel water, so that cocoa stirred straight into hot milk floats in dry lumps. Mixing it first to a smooth paste with a little of the hot milk or with sugar and a little liquid wets every particle, after which the rest of the milk blends in evenly. Simmering the drink for a minute or two lets the cocoa's particles absorb liquid and swell, which gives the drink more body and a smoother taste. Even so, the particles settle in the cup if the drink stands. Dutch-processed cocoa disperses more readily than natural cocoa and has a milder, darker flavour, as the entry on cocoa describes.

Chocolate brings cocoa butter as well as cocoa solids. Melted into milk, the cocoa butter gives a fuller feel in the mouth, and since it sets as it cools below about 34 °C it thickens the drink as it cools. Thick Spanish and Italian drinking chocolates are thickened further with a little starch, cornflour or arrowroot, cooked until the drink coats a spoon.

## A short history

Chocolate was a drink for its first three thousand years. The Olmec, Maya and Aztec peoples of Mexico and Central America ground roasted cacao beans with water, maize, chilli and vanilla and poured the drink from a height to raise a foam, and cacao beans were used as money. The Spanish brought cacao to Europe in the sixteenth century and made the drink hot and sweet, with sugar and cinnamon, and it spread to the courts of France and Italy and to the chocolate houses of seventeenth-century London. In 1828 Coenraad van Houten's press made cocoa powder possible, and cocoa, cheaper and easier to mix, became the drink of ordinary households, while solid eating chocolate became a separate food.

In Australia, the chemist Thomas Mayne developed Milo for Nestlé in Sydney in 1934, a powder of malted barley, milk and cocoa that does not dissolve completely and leaves crunchy granules on the surface. It became the Australian children's drink, hot or cold. Malt itself is described with the milkshake.

## The gear

A small, heavy saucepan heats milk without scorching it, and a whisk, or a hand-held frother, mixes in the cocoa and raises a foam. A milk jug and steam wand make café hot chocolate. Nothing else is needed.

## Method

1. Put the cocoa and sugar in a saucepan and stir in a few tablespoons of the milk to make a smooth paste.
2. Whisk in the rest of the milk gradually.
3. Heat over a medium heat, whisking, until it steams and small bubbles appear at the edge, then simmer gently for 1 to 2 minutes.
4. For chocolate, add the chopped chocolate off the heat and whisk until it has melted.
5. Whisk the drink to a froth just before pouring.

## Faults

Lumps come from adding cocoa to hot milk without first making a paste. A thin, chalky drink was not simmered long enough. A skin forms on the surface as milk proteins dry; it is prevented by whisking or covering the pan. A scorched taste comes from too high a heat under milk, which sticks and burns on the base of a thin pan. Grains of chocolate that will not melt in the drink were added to milk too cool, or the drink was boiled after the chocolate went in.`,
    sources: [
      { work: "mcgee", where: "Chapter 12, Sugars, Chocolate, and Confectionery" },
      { work: "larousse", where: "Chocolate" },
    ],
    suits: ["cocoa", "chocolate", "milk-and-cream"],
    related: ["cocoa", "chocolate", "milk-and-cream", "steaming-milk", "milkshakes-and-smoothies"],
    practice: [
      {
        name: "Cocoa made properly",
        serves: 2,
        shows: "Cocoa wetted to a paste before the milk goes in, and simmered briefly so that its particles swell and the drink gains body.",
        ingredients: ["2 tbsp Dutch-processed cocoa", "2 tbsp caster sugar", "500 ml milk", "1 pinch salt"],
        steps: [
          "Mix the cocoa, sugar and salt in a small saucepan, then stir in 3 tbsp of the milk until it is a smooth, glossy paste.",
          "Whisk in the rest of the milk a little at a time.",
          "Heat over a medium heat, whisking, until small bubbles appear at the edge, then lower the heat and simmer gently for 2 minutes.",
          "Whisk it hard to a froth and pour it into warmed mugs.",
        ],
      },
      {
        name: "Thick drinking chocolate",
        serves: 4,
        shows: "Chocolate's cocoa butter and a little cornflour thickening milk to the Spanish style, thick enough to dip churros or bread into.",
        ingredients: ["500 ml milk", "2 tsp cornflour", "150 g dark chocolate, finely chopped", "2 tbsp caster sugar"],
        steps: [
          "Whisk the cornflour into 3 tbsp of the milk until smooth.",
          "Heat the rest of the milk with the sugar in a heavy saucepan until it steams. Take it off the heat, add the chocolate and whisk until it has melted.",
          "Whisk in the cornflour mixture and return the pan to a low heat. Whisk constantly for 3 to 5 minutes, as it comes to a simmer and thickens, until it coats a spoon thickly.",
          "Pour it into small cups and serve it at once, with churros or toast.",
        ],
      },
    ],
  },
  {
    slug: "lemonade-and-cordials",
    kind: "technique",
    name: "Lemonade, cordials and syrups",
    summary: "Sugar syrups, the fruit cordials made from them, and still and sparkling lemonade: their proportions, how they keep, and the Australian names.",
    body: `A sugar syrup is sugar dissolved in water. A cordial is a concentrated syrup flavoured with fruit juice, and usually sharpened with citric acid, that is diluted with water, still or sparkling, to make a drink. Lemonade, in the older sense, is lemon juice, sugar and water. In Australia the names need care. *Lemonade* on a shop shelf means a clear, sparkling, lemon-flavoured soft drink; the drink of lemon juice, sugar and water is called *cloudy lemonade* or homemade lemonade; and *cordial* means the concentrate, as in lime or passionfruit cordial, not the liqueur that the word means in the United States.

## Why it works

Sugar dissolves far more readily in hot water than in cold, which is why syrups are made by heating, and a concentrated syrup is a convenient way to sweeten a cold drink, where granulated sugar would sink undissolved. Syrups are made by weight. *Simple syrup*, equal weights of sugar and water, is the bartender's and the cook's standard; a *rich syrup* of two parts sugar to one of water is sweeter, more viscous and keeps longer, because its water activity is lower. A light syrup for poaching fruit is about one part sugar to four of water.

A cordial is preserved by its sugar and its acid together, as a jam is. The sugar, at a high concentration, binds the water; the acid, citric acid added and the fruit's own, lowers the pH and gives the drink its sharpness. Even so, a homemade cordial is less concentrated than a jam, and is kept in the refrigerator.

The balance of a drink lies between sweetness and acidity. Lemon juice contains about 5 to 6 per cent citric acid, and lime juice a little more. A good lemonade is sweet enough to soften the acid and sour enough to refresh; tasting, and adjusting with syrup or juice, is the only reliable guide, since lemons vary.

## A short history

Drinks of lemon juice, sugar and water were sold in the streets of Paris in the seventeenth century, and in Cairo earlier. Fruit cordials, concentrated syrups to be diluted, belong to the British household of the eighteenth and nineteenth centuries, and became a commercial product with the bottling industry. Australia took to cordial with enthusiasm, in a hot country where children drank it by the jug; lime and passionfruit cordials are the national flavours, and lemon, lime and bitters, lemonade with a dash of lime cordial and Angostura bitters, is a drink of Australian pubs and clubs. Cordial-making at home is part of the Country Women's Association tradition, using a backyard tree's lemons in winter.

## Choosing

Lemons for cordial and lemonade should be heavy for their size, with thin, smooth skins, which hold more juice. Eureka and Lisbon lemons, the common Australian varieties, are sharp; Meyer lemons are sweeter and more fragrant. Since the zest carries much of the flavour, unwaxed fruit is used where zest goes in. Citric acid is sold in the baking aisle of supermarkets as a white powder. White sugar gives the cleanest flavour.

## The gear

A citrus press or a reamer, a fine-holed grater for zest, a saucepan, a fine sieve, and clean glass bottles with tight lids. Bottles are washed in hot soapy water and rinsed, then sterilised in the oven or by boiling before hot cordial goes in, as for jam.

## Method for a cordial

1. Zest the fruit thinly, avoiding the bitter white pith, and juice it.
2. Heat the sugar and water with the zest, stirring until the sugar has dissolved, and simmer for a few minutes to draw the oils from the zest.
3. Take it off the heat, stir in the juice and citric acid, and leave it to infuse until cool.
4. Strain it into clean, sterilised bottles, seal them and refrigerate them.
5. To serve, dilute about one part cordial to four or five parts of water or soda water, to taste.

## Storage and faults

Homemade cordial keeps for about a month in the refrigerator. Fizzing, a yeasty smell or mould means it has begun to ferment or spoil, and it is thrown away. A cordial that tastes bitter has pith in it, or the zest was steeped too long in hot syrup. A syrup that crystallises in the bottle was made too concentrated or contained undissolved sugar; it can be redissolved by warming it gently with a little water.`,
    sources: [{ work: "larousse" }, { work: "mcgee", where: "Chapter 12, Sugars, Chocolate, and Confectionery" }, { work: "alexander" }],
    suits: ["lemon", "lime", "passionfruit", "citrus"],
    related: ["sugar", "white-sugar", "citrus", "acid", "ginger-beer", "mulled-wine-and-punch"],
    practice: [
      {
        name: "Lemon cordial",
        serves: 20,
        shows:
          "A cordial preserved by sugar and acid together: zest steeped in hot syrup for aroma, and citric acid for the sharpness and keeping that lemon juice alone cannot give.",
        ingredients: ["6 lemons", "1 kg white sugar", "500 ml water", "15 g citric acid"],
        steps: [
          "Sterilise two 750 ml bottles and their lids in a 120 °C (100 °C fan) oven for 15 to 20 minutes, and let them cool a little.",
          "Peel the zest from 3 of the lemons in thin strips with a vegetable peeler, leaving the white pith behind. Juice all 6 lemons; you need about 250 ml of juice.",
          "Heat the sugar, water and zest in a saucepan over a medium heat, stirring, until the sugar has dissolved. Simmer for 3 minutes.",
          "Take it off the heat and stir in the lemon juice and citric acid until the acid dissolves. Leave it to cool for 30 minutes.",
          "Strain the cordial into the bottles and seal them. Keep them in the refrigerator for up to a month.",
          "To serve, pour about 50 ml of cordial into a glass and top it up with 200 ml chilled still or soda water and ice.",
        ],
      },
      {
        name: "Cloudy lemonade",
        serves: 6,
        shows: "Lemonade built from a simple syrup and fresh juice, and balanced by taste between sweet and sour.",
        ingredients: ["200 g white sugar", "200 ml water", "250 ml lemon juice, about 5 lemons", "1 l soda water, chilled", "ice, to serve", "1 lemon, sliced"],
        steps: [
          "Heat the sugar and water in a small saucepan, stirring, until the sugar dissolves. Let the syrup cool.",
          "Mix the syrup and the lemon juice in a large jug and chill it.",
          "Just before serving, add ice and the lemon slices and top it up with the soda water. Taste it and add more juice or a little water if it is too sweet.",
        ],
      },
    ],
  },
  {
    slug: "ginger-beer",
    kind: "technique",
    name: "Ginger beer and fermented soft drinks",
    summary:
      "Soft drinks made fizzy by a short yeast fermentation in the bottle, from a ginger bug or a pinch of yeast, and how to keep the pressure from bursting the bottles.",
    body: `Fermented soft drinks are sweetened, flavoured liquids carbonated by a short fermentation. Yeast, sometimes with lactic acid bacteria, feeds on the sugar and produces carbon dioxide, which is trapped in a sealed bottle and dissolves in the drink, making it sparkle. Ginger beer is the classic example in Australia and Britain; root beer, kvass, water kefir and kombucha are relatives. They are made with a *ginger bug*, a starter of ginger, sugar and water that has gathered wild yeasts and bacteria, or with a small amount of baker's or brewer's yeast.

## Why it works

Yeast converts sugar to roughly equal weights of alcohol and carbon dioxide. In a fermented soft drink the fermentation is deliberately stopped early, so that only a small part of the sugar is used: enough to produce the gas, not so much that the drink becomes dry or alcoholic. The bottle is sealed so that the gas cannot escape. As more is produced, the pressure in the bottle rises and the gas dissolves into the liquid. Chilling the bottle then slows the yeast almost to a halt, and cold liquid holds more gas in solution.

The same process is the danger. If the bottles are left warm for too long, the yeast goes on producing gas, and the pressure rises until the bottle bursts. A glass bottle that bursts throws sharp fragments with force, and bottle explosions of home-brewed ginger beer have caused serious injuries. The amount of sugar, the temperature and the time all decide how fast the pressure rises, and none can be judged by looking at a glass bottle.

Fermented drinks also contain some alcohol. A ginger beer bottled with a modest amount of sugar and refrigerated as soon as it is carbonated usually contains well under 1 per cent, but a longer or warmer fermentation can take it to several per cent. A household that gives it to children, or to anyone avoiding alcohol, keeps the fermentation short.

## Safety in the bottle

The rules for carbonating in the bottle are these. Use bottles made to hold pressure: plastic PET soft drink bottles, or thick glass swing-top bottles sold for brewing. Never use jars, wine bottles, decorative bottles or bottles with chips or scratches. Fill one plastic bottle from every batch, even when the rest are glass; its firmness shows the pressure inside the batch, and when it is hard to squeeze, the batch is ready to be chilled. Keep fermenting bottles in a box, a closed cupboard or a covered tub, out of the sun and away from where people stand. Refrigerate as soon as the drink is carbonated, usually after one to three days at room temperature, and keep it cold until it is drunk. Open bottles over a sink, slowly, pointed away from faces, and release the pressure gradually. A bottle that has been forgotten in a warm place for days is chilled thoroughly before it is opened, or opened inside a bag or under a towel.

## A short history

Ginger beer was brewed in England from the mid-eighteenth century, from ginger, sugar, water and often cream of tartar, fermented with a starter called the *ginger beer plant*, a gelatinous colony of a yeast and a bacterium that was passed from household to household like a sourdough starter. Commercial ginger beer was sold in stoneware bottles across the British Empire, and many early Australian towns had their own cordial and ginger beer factories. In Australia homemade ginger beer from a ginger bug, bottled and left in the laundry, was a childhood ritual for much of the twentieth century, and the burst bottle a familiar hazard. Kombucha, a fermented sweet tea, became widely made and sold in Australia from the 2010s.

## The gear

PET bottles, washed thoroughly and rinsed, are the safest vessels, and swing-top glass bottles made for brewing are the alternative. A large jar or jug for the ginger bug, covered with cloth. A funnel and a fine sieve. A clean muslin cloth for straining. A cardboard box or a lidded plastic tub to hold the bottles while they ferment.

## Making a ginger bug

1. Stir 2 tablespoons of grated unpeeled ginger and 2 tablespoons of sugar into 500 ml of water in a clean jar.
2. Cover it with a cloth held by a rubber band, and leave it at room temperature.
3. Each day for five to eight days, add another tablespoon each of grated ginger and sugar and stir.
4. It is active when it fizzes when stirred, smells pleasantly yeasty and gingery, and has bubbles rising. It is then used, or kept in the refrigerator and fed weekly.

## Faults and their causes

A ferment that will not fizz is too cold, or its bug was not active; it is moved somewhere warmer or given more time. A flat finished drink was refrigerated too early, its bottle leaked, or its seal was poor. A drink that is dry, sour and alcoholic fermented too long. Mould on a ginger bug, or a putrid smell, means it has spoiled; it is thrown away and begun again.`,
    sources: [{ work: "katz" }, { work: "mcgee", where: "Chapter 13, Wine, Beer, and Distilled Spirits" }, { work: "fsanz" }],
    suits: ["ginger", "lemon"],
    related: ["lacto-fermentation", "yeast-and-fermentation", "ginger", "lemonade-and-cordials", "why-food-spoils"],
    practice: [
      {
        name: "Ginger beer from a ginger bug",
        serves: 8,
        shows: "A wild fermentation carried into sealed bottles and stopped by the refrigerator once a test bottle shows the pressure is high enough.",
        ingredients: ["100 g ginger, finely grated", "250 g white sugar", "2 l water", "125 ml lemon juice", "250 ml ginger bug, strained"],
        steps: [
          "Simmer the ginger with the sugar and 1 l of the water for 10 minutes. Take it off the heat, add the remaining water and leave it until it is at room temperature.",
          "Strain it through a fine sieve lined with muslin, pressing on the ginger. Stir in the lemon juice and the strained ginger bug.",
          "Pour it through a funnel into clean plastic soft drink bottles, leaving 3 to 5 cm of space at the top, and seal them tightly. Use at least one plastic bottle even if the rest are glass.",
          "Stand the bottles in a box or lidded tub at room temperature, out of the sun. Squeeze the plastic bottle twice a day.",
          "When the plastic bottle is hard and will not dent, usually after 1 to 3 days, move all the bottles to the refrigerator.",
          "Chill them for at least a day. Open them slowly over a sink, releasing the gas gradually. Keep them in the refrigerator and drink them within 2 weeks.",
        ],
      },
      {
        name: "Quick yeasted lemonade",
        serves: 8,
        shows: "The same carbonation in the bottle using a pinch of dried yeast instead of a wild starter, which is faster and more predictable.",
        ingredients: ["200 g white sugar", "2 l water", "250 ml lemon juice", "⅛ tsp dried yeast"],
        steps: [
          "Dissolve the sugar in 500 ml of the water, warmed. Add the remaining water, cold, and the lemon juice, and check that the mixture is no warmer than the hand.",
          "Stir in the yeast until it dissolves.",
          "Funnel it into clean plastic soft drink bottles, leaving 3 to 5 cm of space at the top, and seal them.",
          "Leave them at room temperature, squeezing a bottle twice a day. When they are hard, usually after 24 to 48 hours, refrigerate them.",
          "Chill for a day before opening slowly over a sink. Drink within a week, and keep it in the refrigerator throughout.",
        ],
      },
    ],
  },
  {
    slug: "milkshakes-and-smoothies",
    kind: "technique",
    name: "Milkshakes and smoothies",
    summary:
      "Milk, ice cream, fruit and yoghurt blended into cold, thick drinks: what makes them froth and thicken, the milk bar's malted, and the fruit smoothie.",
    body: `A milkshake is milk blended with flavouring and usually ice cream until it is cold, thick and frothy. A thickshake has a higher proportion of ice cream and is thick enough to need a spoon. A smoothie is fruit blended with milk, yoghurt, juice or ice into a drink thickened by the fruit itself. Both are made in a blender or on a milkshake mixer in a minute.

## Why it works

Blending beats air into the milk, and milk's proteins hold the air in a foam, as in steamed milk. Cold milk froths and holds its foam better in a shake than warm milk does, and the fat of ice cream softens the foam into a creamy one. Ice cream thickens the drink in two ways: its ice crystals, melting slowly, keep the shake cold and stiff, and its own fine air bubbles and fat add body. The thickness depends on the ratio of ice cream to milk and on the temperature, since a shake grows thin as the ice cream melts.

In a smoothie the body comes from the fruit's cell walls, broken into a fine pulp in which their pectin and other fibres hold the liquid. Banana and mango, which are dense and low in water, give the thickest smoothies; frozen fruit thickens and chills the drink without diluting it as ice does. Watery fruit, such as melon and citrus, makes a thin drink and is usually paired with banana or yoghurt.

## A short history

Malted milk powder, of dried milk and malted barley, was invented in the 1880s by James and William Horlick, English brothers working in the United States, as a food for infants and invalids, and soda fountains began to add it to milkshakes. In Australia the milkshake belongs to the milk bar. Greek immigrant Mick Adams opened the Black and White 4d. Milk Bar in Martin Place, Sydney, in 1932, selling milkshakes for fourpence, and milk bars, many run by Greek families, soon followed in suburbs and country towns throughout Australia. The spindle mixer, the aluminium cup and the malted were their signatures. Australians also named the *spider*, a scoop of ice cream in a glass of soft drink. The smoothie came from the health-food shops of California and spread to Australia with the juice bars of the turn of the century.

## The gear

A blender makes both milkshakes and smoothies and does many other jobs, which earns it its place; a powerful one is needed for frozen fruit and ice. A stick blender in a tall jug makes a good milkshake. The milk bar's spindle mixer whips a shake to a lighter foam than a blender, without chopping, but does nothing else. Metal cups, chilled in the freezer, keep a shake cold.

## Method

1. Chill the glasses or metal cups in the freezer.
2. Put the liquid in the blender first, then the flavouring, then the ice cream or fruit, so that the blades turn freely.
3. Blend in short bursts until smooth and frothy, no longer than necessary, since the blades warm and thin the drink.
4. Pour into the cold glasses and serve at once.

## Variations

A malted adds 1 to 2 tablespoons of malted milk powder to a shake. A thickshake uses two or three scoops of ice cream to a cup of milk. A frappé, in Australian cafés, is a blended drink of coffee, milk, ice and syrup. A smoothie can be thickened with rolled oats or chia seeds soaked in the liquid for a few minutes before blending. Fresh fruit with a lot of enzyme activity, such as kiwifruit or pineapple, may make a dairy smoothie bitter if left to stand, as their protein-digesting enzymes act on the milk's proteins, and such smoothies are drunk at once.`,
    sources: [MCGEE_MILK, { work: "mcgee", where: "Chapter 7, A Survey of Common Fruits" }],
    suits: ["milk-and-cream", "banana", "mango", "berries"],
    related: ["ice-cream-and-frozen-desserts", "milk-and-cream", "food-processor-and-blender", "yoghurt-and-cultured-cream", "hot-chocolate", "brewing-coffee"],
    practice: [
      {
        name: "Chocolate malted milkshake",
        serves: 2,
        shows: "The milk bar's shake: cold milk and ice cream blended briefly to a creamy foam, thickened by the ice cream and flavoured with malt.",
        ingredients: ["375 ml full-cream milk, cold", "3 tbsp chocolate syrup", "2 tbsp malted milk powder", "4 scoops vanilla ice cream"],
        steps: [
          "Put two glasses or metal cups in the freezer for 10 minutes.",
          "Put the milk, chocolate syrup and malted milk powder in a blender and blend for 5 seconds to mix.",
          "Add the ice cream and blend in short bursts for 15 to 20 seconds, until smooth and frothy.",
          "Pour into the cold glasses and serve at once with straws.",
        ],
      },
      {
        name: "Banana and mango smoothie",
        serves: 2,
        shows:
          "A drink thickened by fruit rather than ice cream: frozen banana and mango broken into a fine pulp that holds the liquid and chills it without dilution.",
        ingredients: ["1 banana, sliced and frozen", "150 g mango flesh, frozen", "200 g natural yoghurt", "250 ml milk", "1 tbsp honey"],
        steps: [
          "Put the milk and yoghurt in a blender, then the honey, banana and mango.",
          "Blend on high for 45 to 60 seconds, until completely smooth, stopping once to push the fruit down.",
          "Taste it, adding a little more honey if the fruit was not very ripe, or a splash of milk if it is too thick to pour. Serve at once.",
        ],
      },
    ],
  },
  {
    slug: "eggnog-and-custard-drinks",
    kind: "technique",
    name: "Eggnog and custard drinks",
    summary: "Drinks of milk or cream thickened with egg, from eggnog and the egg flip to advocaat, and why they are best made as a cooked custard.",
    body: `Eggnog is a drink of milk and cream, sweetened, enriched with egg and flavoured with nutmeg and often with spirits. It is the best known of a family of egg drinks that includes the *flip*, the *posset*, the Dutch *advocaat* and the Puerto Rican *coquito*, and the Australian *egg flip*, a beaten egg in sweetened milk. Traditionally many of these were made with raw egg. Made as a cooked custard instead, they are as rich and smooth and far safer.

## Why it works

An egg drink is a thin custard. The yolk's proteins and its lecithin, an emulsifier, thicken the milk slightly and give it a smooth, rich body and a pale yellow colour. When the mixture is heated gently, the egg proteins begin to unfold and bond to one another at about 70 °C, and at about 80 °C the custard thickens enough to coat the back of a spoon. Taken much further, the proteins bond too tightly and the custard curdles into scrambled egg. The same chemistry underlies stirred custards, described in the entry on custards. Whipped egg whites, folded in, give some eggnogs a light, frothy texture.

## Raw egg and safety

FSANZ and the state food authorities advise that raw and lightly cooked egg dishes are a leading cause of *Salmonella* poisoning in Australia, as the entry on raw and lightly cooked eggs describes, and that they should not be served to young children, pregnant women, older people or people with weakened immune systems. The traditional eggnog of raw egg in milk falls squarely among them. Alcohol at the strengths of a drinkable eggnog cannot be relied on to make raw egg safe.

There are two safer ways. The first, and the one used here, is to cook the eggs and milk together into a stirred custard, heated until it coats a spoon, which takes it to about 80 °C, and then to chill it quickly. The second is to use pasteurised egg, sold chilled in cartons in Australia. Raw whipped egg white, often folded into eggnog for lightness, is left out, or made with pasteurised egg white. A custard drink is perishable; it is kept in the refrigerator at 5 °C or below and drunk within two days.

## A short history

The ancestor of eggnog is the medieval English *posset*, hot milk curdled with wine or ale and spiced, sometimes enriched with egg, drunk as a remedy and a celebration. The *flip* of the seventeenth and eighteenth centuries was beer, rum and sugar, later with egg, heated by plunging a red-hot iron into it. Eggnog itself became a Christmas drink in the American colonies in the eighteenth century, where rum and later bourbon were cheaper than the brandy of English versions. Advocaat, a thick liqueur of egg yolks, sugar and brandy, is Dutch. In Australia the egg flip was given to children and invalids as nourishment, and eggnog is drunk at a Christmas that falls in summer, usually chilled.

## The gear

A heavy saucepan, a wooden spoon or heatproof spatula to stir the custard, a thermometer, which takes the guessing out of the thickening, and a fine sieve. A bowl set in iced water chills the custard quickly.

## Method

1. Whisk the egg yolks and sugar until pale and thick.
2. Heat the milk with any spices until it steams.
3. Pour the hot milk onto the yolks in a thin stream, whisking, to warm them without cooking them.
4. Return the mixture to the pan and stir it over a low heat, without letting it boil, until it reaches about 80 °C and coats the back of the spoon thickly enough that a finger drawn across it leaves a clear line.
5. Strain it at once into a cold bowl, and stir it over iced water to stop the cooking and cool it quickly.
6. Stir in cream and any spirits, and chill it.

## Faults

A custard that curdles has been heated too much or too quickly; at the first sign it is poured into a cold bowl and whisked, or blended, which may rescue it. A thin eggnog was not cooked long enough to thicken, or had too little egg for its milk. Eggnog that smells strongly of egg was overheated, or made with too many whites.`,
    sources: [{ work: "fsanz" }, { work: "mcgee", where: "Chapter 2, Eggs" }, { work: "larousse" }],
    suits: ["milk-and-cream"],
    related: ["custards", "raw-and-lightly-cooked-eggs", "the-egg", "nutmeg", "mulled-wine-and-punch", "food-safety-in-pregnancy"],
    practice: [
      {
        name: "Cooked eggnog",
        serves: 6,
        shows: "An egg drink made as a stirred custard, heated to about 80 °C so that it thickens and is safe, then chilled and lightened with cream.",
        ingredients: [
          "6 egg yolks",
          "100 g caster sugar",
          "500 ml full-cream milk",
          "½ tsp ground nutmeg",
          "1 cinnamon stick",
          "250 ml thickened cream, cold",
          "125 ml brandy or dark rum, optional",
          "nutmeg, freshly grated, to serve",
        ],
        steps: [
          "Whisk the yolks and sugar in a bowl for 2 to 3 minutes, until pale and thick. Set a second bowl in a larger bowl of iced water.",
          "Heat the milk with the nutmeg and cinnamon in a heavy saucepan until it steams.",
          "Pour the hot milk onto the yolks in a thin stream, whisking all the time. Return the mixture to the pan.",
          "Stir it over a low heat with a heatproof spatula, scraping the base and corners, for 5 to 8 minutes, until it reaches 80 °C and coats the back of a spoon. Do not let it boil.",
          "Strain it at once into the bowl over iced water and stir it until cool. Discard the cinnamon.",
          "Stir in the cream and the brandy or rum, if using. Cover and refrigerate for at least 2 hours.",
          "Serve it cold in small glasses with nutmeg grated over the top. Keep it in the refrigerator and drink it within 2 days.",
        ],
      },
      {
        name: "Hot egg flip",
        serves: 1,
        shows: "The Australian egg flip made safe by heat: a single egg whisked into hot milk and warmed until it thickens slightly and reaches 75 °C.",
        ingredients: ["250 ml milk", "1 egg", "2 tsp caster sugar", "¼ tsp vanilla extract", "nutmeg, freshly grated, to serve"],
        steps: [
          "Whisk the egg, sugar and vanilla in a heatproof jug until frothy.",
          "Heat the milk in a small saucepan until it steams. Pour it slowly onto the egg, whisking all the time.",
          "Return the mixture to the pan and stir it over a low heat for 2 to 3 minutes, until it thickens very slightly and reaches 75 °C. Do not let it boil.",
          "Pour it into a mug, whisk it to a froth and grate nutmeg over it. Drink it at once.",
        ],
      },
    ],
  },
  {
    slug: "mulled-wine-and-punch",
    kind: "technique",
    name: "Mulled wine and punch",
    summary:
      "Wine heated gently with spices and sugar, and punches balanced from sour, sweet, strong and weak; how heat affects the alcohol, and drinks for a crowd.",
    body: `Mulled wine is red wine heated with sugar, citrus and warm spices and served hot. A punch is a mixed drink made in quantity in a bowl, of spirits or wine, citrus, sugar, water or tea, and spice, served hot or cold. Both are drinks for a gathering, made ahead and ladled out, and both depend on balance more than on any single ingredient.

## Why it works

Mulling extracts the flavour of the spices into the wine, which needs heat and time, while losing as little of the wine's alcohol and aroma as possible. Alcohol boils at about 78 °C, below the boiling point of water, and a wine kept at a simmer loses its alcohol and its fresh fruit aromas steadily, while the spices, simmered hard, turn bitter and the wine tastes stewed. Mulled wine is therefore heated gently, kept below a simmer, at about 60 to 70 °C, hot enough to steam but not bubble. Heating does not remove all the alcohol even at a simmer, and a good part of it survives a short one.

Sugar rounds the wine's tannins and acidity, which taste harsher when the wine is hot. Citrus, as zest and juice, adds acidity and aroma. The spices are whole, since ground spices cloud the wine and leave a gritty sediment.

A punch is a matter of balance between sour, sweet, strong and weak. An old rhyme for rum punch gives the proportion: one of sour, two of sweet, three of strong and four of weak, that is lime juice, sugar syrup, rum and water. It is a starting point to be adjusted by tasting. The weak element can be water, tea, juice or soda water; tea adds tannin and body, and soda water sparkle, though it is added at the last minute, since it goes flat in the bowl.

## A short history

Spiced and sweetened wine is as old as wine. Apicius gives a recipe for *conditum paradoxum*, wine boiled with honey, pepper, saffron and dates, and medieval Europe drank *hippocras*, wine sweetened and spiced and strained through a cloth bag called Hippocrates' sleeve. The German *Glühwein*, glowing wine, sold at Christmas markets, the Scandinavian *glögg* with almonds and raisins, and the French *vin chaud* are its modern forms. In Australia mulled wine is a winter drink, served at the Christmas in July meals of the cold months as well as in the ski fields.

Punch reached England from India in the seventeenth century, carried home by sailors and merchants of the East India Company, and in the eighteenth century the punch bowl was the centre of English social drinking, made with rum, arrack or brandy, citrus, sugar and spice. In Australia the non-alcoholic fruit punch, with tinned pineapple and lemonade, became a fixture of twentieth-century parties and summer Christmases.

## Choosing

Wine for mulling should be a fruity, inexpensive red without strong oak or heavy tannin, which become harsh when heated; a young shiraz, grenache or merlot serves well. A fine wine is wasted, since its nuances do not survive. Spices are bought whole: cinnamon sticks, cloves, star anise and cardamom. For punch, fresh citrus juice is essential. Rum, brandy and gin are the classic spirits.

## The gear

A heavy saucepan or a slow cooker, which holds mulled wine at a steady low heat through a party without boiling it. A ladle, a fine sieve, heatproof glasses or mugs, and for punch a large bowl with a block of ice, which melts more slowly than cubes and dilutes the punch less. The ice block is made by freezing water in a loaf tin or a plastic container the day before.

## Method for mulled wine

1. Peel the zest of an orange in strips and juice it.
2. Warm the wine with the sugar, citrus and whole spices over a low heat, stirring until the sugar dissolves.
3. Keep it below a simmer, steaming gently, for 20 to 30 minutes, for the spices to infuse.
4. Taste for sweetness and spice, and strain or ladle it into heatproof glasses.

## Faults

Bitter mulled wine was boiled or simmered with its spices too long, or contained pith. Mulled wine that tastes flat and of stewed fruit has been held too hot and lost its alcohol and aroma. A cloudy, gritty wine was made with ground spices. A punch that is harsh with spirit needs more of the weak; one that is cloying needs more sour.`,
    sources: [{ work: "mcgee", where: "Chapter 13, Wine, Beer, and Distilled Spirits" }, { work: "larousse" }],
    suits: ["citrus", "orange"],
    related: ["lemonade-and-cordials", "spices", "cinnamon", "cloves", "star-anise", "slow-cooker"],
    practice: [
      {
        name: "Mulled wine",
        serves: 6,
        shows:
          "Whole spices and citrus infused into red wine below a simmer, so that the wine takes up their flavour without losing its alcohol or turning bitter.",
        ingredients: [
          "750 ml red wine",
          "250 ml water",
          "100 g brown sugar",
          "1 orange",
          "2 cinnamon sticks",
          "6 cloves",
          "2 star anise",
          "4 green cardamom pods, crushed",
          "60 ml brandy, optional",
        ],
        steps: [
          "Peel the zest from the orange in wide strips with a vegetable peeler, leaving the white pith behind. Juice the orange.",
          "Put the wine, water, sugar, orange zest and juice and the spices in a heavy saucepan. Warm it over a low heat, stirring until the sugar dissolves.",
          "Keep it steaming but not bubbling, at about 60 to 70 °C, for 20 to 30 minutes. Do not let it simmer.",
          "Taste it, adding more sugar if it is sharp. Stir in the brandy, if using, and ladle it through a sieve into heatproof glasses.",
        ],
      },
      {
        name: "Summer tea punch",
        serves: 12,
        shows:
          "A punch without spirit, balanced by taste between sour, sweet and weak, with cold tea giving the body and tannin that spirit would, and the sparkle added at the last minute.",
        ingredients: [
          "750 ml strong black tea, cold",
          "250 ml lemon juice",
          "250 ml sugar syrup",
          "750 ml pineapple juice, chilled",
          "1 l soda water, chilled",
          "1 orange, sliced",
          "250 g strawberries, hulled and halved",
          "1 bunch mint",
          "1 block ice",
        ],
        steps: [
          "The day before, freeze water in a loaf tin to make an ice block.",
          "Mix the cold tea, lemon juice, sugar syrup and pineapple juice in a large bowl. Taste it and adjust with more syrup or juice.",
          "Chill it for at least an hour.",
          "Just before serving, slide in the ice block, add the orange, strawberries and mint, and pour in the soda water. Ladle into glasses.",
        ],
      },
    ],
  },
];
