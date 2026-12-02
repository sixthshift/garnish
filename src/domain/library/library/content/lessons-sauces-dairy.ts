import type { Entry } from "../entry";

const EGGS = { work: "mcgee", where: "Chapter 2, Eggs" } as const;
const DAIRY = { work: "mcgee", where: "Chapter 1, Milk and Dairy Products" } as const;

/** The lessons of chapters 4 and 8 that the library lacked (decisions.md row 236). */
export const lessonsSaucesDairy: readonly Entry[] = [
  {
    slug: "souffles",
    kind: "technique",
    name: "Soufflés",
    summary: "A thick sauce or purée lightened with whipped egg whites and baked until it rises above its dish, savoury or sweet, and why it rises and falls.",
    body: `A soufflé is a flavoured base into which stiffly whipped egg whites are folded, baked in a straight-sided dish until it has risen well above the rim. The base may be a thick white sauce enriched with egg yolks and flavoured with cheese, a purée of vegetables, fish or shellfish, or, for a sweet soufflé, a pastry cream, a fruit purée or melted chocolate. Baked, it is browned and lightly set outside and soft and creamy within, and it is eaten within minutes, since it begins to fall as soon as it leaves the oven. The name is the past participle of the French *souffler*, to blow or to puff.

## Why it rises

A soufflé rises because the gases in it expand as it heats. The whipped whites fill the base with a great many small bubbles of air, each surrounded by a film of protein. Heated from room temperature to the boiling point of water, air expands by only about a quarter of its volume, which is not enough to account for the rise. Most of it comes from water in the mixture evaporating into the bubbles as steam, which inflates them much further. Meanwhile the proteins of the whites and yolks set around the bubbles and give the risen mass enough structure to stand.

The fall follows from the same physics. When the soufflé leaves the oven, the gas in its bubbles cools, the steam condenses back to water, and the bubbles shrink. A soufflé baked until its centre is firm falls less, because its walls have set more completely, but it is drier; one served soft in the centre falls sooner and is creamier. Every soufflé falls in the end, and the cook can do no more than bring it to the table before it does. A soufflé that has fallen can be baked again: the bubbles reinflate when it is reheated, though not to the first height.

The whites decide how well it rises. Beaten to firm, glossy peaks, they are elastic enough to stretch as the gases expand. Underbeaten, they hold too little air; overbeaten, their protein films are already stretched to breaking, the foam is dry and lumpy, and it neither folds smoothly into the base nor expands in the oven. A pinch of cream of tartar steadies them, as it does a meringue.

## A short history

The soufflé belongs to the French kitchen of the late eighteenth and early nineteenth centuries. It depended on ovens that gave a steady, controllable heat, and Carême, who made many, did much to establish it in the professional repertoire. By the end of the nineteenth century the cheese soufflé and the sweet soufflés flavoured with liqueur, chocolate or fruit were standards of French restaurants and of bourgeois cooking, and Escoffier gives dozens. The twice-baked soufflé, made ahead in individual moulds, turned out and baked again with cream and cheese, became a restaurant favourite in the late twentieth century because it removes the soufflé's demand to be served on the instant. The *soufflé glacé*, or frozen soufflé, is not a soufflé at all but a mousse set in a dish collared with paper, so that when the collar is removed it appears to have risen above the rim.

## The eggs

Eggs for a soufflé are separated while cold, when the yolk is firm and less likely to break, and the whites are then left to come to room temperature, at which they whip more readily. Not a trace of yolk or fat may get into the whites. Most recipes use one or two more whites than yolks, since the whites give the rise and the yolks the richness, and too many yolks make the base heavy.

## The dish

A soufflé dish is round, with straight sides and a flat base, so that the mixture can climb straight up; the classical dish is of glazed porcelain, which heats gently and evenly. A dish of about 1.5 litres serves four. Individual soufflés are baked in ramekins of 200 to 250 ml, the same ramekins used for crème caramel and other baked custards. The dish is buttered generously and then coated with grated parmesan or fine breadcrumbs for a savoury soufflé, or with caster sugar for a sweet one, which gives the mixture a surface to grip as it rises. A collar of baking paper tied around the dish is not needed for a baked soufflé.

## Method

1. Heat the oven, usually to about 190 to 200 °C for a large soufflé and a little higher for small ones, with a shelf in the lower third and a baking tray on it.
2. Butter the dish and coat it with cheese, crumbs or sugar, tapping out the excess.
3. Make the base. For a savoury soufflé, cook a roux of butter and flour, whisk in milk to make a very thick béchamel, simmer it for a few minutes, take it off the heat and beat in the yolks and the flavouring. Season it a little more strongly than seems right, since the whites will dilute it. The base should be warm, not hot, when the whites go in.
4. Whisk the whites with a pinch of salt or cream of tartar to firm, glossy peaks that hold their shape but are not dry.
5. Stir about a quarter of the whites into the base to loosen it. Add the rest in two parts and fold them in with a large spatula, cutting down through the centre, drawing the spatula along the base and turning the mixture over, while turning the bowl. Stop when no large streaks of white remain; a few small ones are better than a mixture deflated by overfolding.
6. Pour the mixture into the dish, filling it nearly to the rim, and smooth the top. Running a thumb around the inside of the rim to clear a shallow groove helps the soufflé rise straight, with a raised crown.
7. Set the dish on the hot tray and bake without opening the door for at least the first two-thirds of the time: about 25 to 30 minutes for a 1.5 litre dish, 10 to 14 for ramekins.
8. Serve at once, breaking into the soufflé at the table with two spoons.

## Judging when it is done

A soufflé is ready when it has risen well above the rim, is browned on top, and moves only slightly at its centre when the dish is shaken gently. A thin skewer pushed into its side towards the centre comes out moist but not coated with liquid. French cooks prefer the centre creamy and barely set, so that it serves as a sauce for the firmer outside; a soufflé baked for a few minutes longer is set throughout and holds a little longer at the table.

## Common faults

A soufflé that does not rise had whites that were underbeaten, overbeaten or overfolded, a base that was too heavy or too hot when the whites went in, or an oven that was too cool. One that rises unevenly, or leans, was baked in an oven with an uneven heat, or had mixture on the rim of the dish that set and held one side down. A dense, eggy layer at the bottom comes from base left unmixed with the whites. A soufflé that collapses as soon as it is taken out was underbaked; one that is dry and spongy throughout was overbaked. Opening the oven door early lets the heat out before the structure has set, and the soufflé may fall back.

## Variations

Cheese soufflés are made with gruyère, comté, cheddar or blue cheese, often with a little parmesan; others are flavoured with spinach, mushrooms, crab or smoked fish. Sweet soufflés are made on a base of pastry cream, of fruit purée cooked with sugar, or of melted chocolate and yolks, and the sugar in the base and the whites makes the foam steadier. Passionfruit, raspberry and Grand Marnier soufflés are familiar in Australian restaurants. A twice-baked soufflé is baked in buttered ramekins set in a water bath until just firm, cooled, turned out into a dish, and baked again with cream and cheese poured over, so that it can be prepared hours ahead.`,
    sources: [EGGS, { work: "pro-chef" }, { work: "larousse", where: "Soufflé" }, { work: "cookwise" }, { work: "escoffier" }],
    suits: ["gruyere", "cheddar", "parmesan"],
    related: ["meringue", "the-egg", "roux", "custards", "melting-cheese", "gruyere"],
    practice: [
      {
        name: "Cheese soufflé",
        serves: 4,
        shows:
          "The savoury soufflé in full. A very thick béchamel carries the yolks and cheese, a quarter of the whites loosens it before the rest are folded in, and the soufflé is served when it has risen well above its dish but still trembles at the centre.",
        ingredients: [
          "50 g butter",
          "2 tbsp finely grated parmesan",
          "35 g plain flour",
          "250 ml milk",
          "½ tsp salt",
          "1 tsp Dijon mustard",
          "1 pinch cayenne pepper",
          "nutmeg, to taste",
          "4 egg yolks",
          "100 g gruyère, grated",
          "5 egg whites, at room temperature",
          "1 pinch cream of tartar",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan) with a shelf in the lower third and a baking tray on it. Butter a 1.5 litre soufflé dish with 10 g of the butter and coat it with the parmesan, tipping out what does not stick.",
          "Melt the remaining 40 g of butter in a saucepan over a moderate heat, add the flour and stir for 2 minutes without colouring it. Whisk in the milk gradually and bring it to the boil, whisking, then simmer for 2 minutes. It will be very thick.",
          "Take the pan off the heat and beat in the salt, mustard, cayenne and a grating of nutmeg, then the yolks one at a time, then the gruyère. Turn it into a large bowl and leave it for 5 minutes to cool a little.",
          "Whisk the whites with the cream of tartar in a clean bowl to firm, glossy peaks.",
          "Stir a quarter of the whites into the cheese base. Fold in the rest in two parts with a large spatula, stopping when no large streaks of white remain.",
          "Pour the mixture into the dish and smooth the top. Run a thumb around the inside of the rim to make a shallow groove.",
          "Set the dish on the hot tray and bake for 25 to 30 minutes, without opening the oven for the first 20, until the soufflé has risen about 5 cm above the rim, is deep golden, and moves only slightly at the centre when the dish is shaken. Serve at once.",
        ],
      },
      {
        name: "Chocolate soufflés",
        serves: 4,
        shows:
          "A sweet soufflé on a base with no flour. Melted chocolate and yolks make the base, the sugar beaten into the whites makes a steadier meringue, and individual ramekins bake through in about twelve minutes.",
        ingredients: [
          "20 g butter, softened",
          "2 tbsp caster sugar",
          "150 g dark chocolate, about 70 per cent cocoa, chopped",
          "30 g butter",
          "3 egg yolks",
          "4 egg whites, at room temperature",
          "1 pinch cream of tartar",
          "60 g caster sugar",
          "icing sugar, to dust",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan) with a baking tray on the middle shelf. Brush four 250 ml ramekins with the softened butter, using upward strokes, and coat them with the 2 tablespoons of caster sugar.",
          "Melt the chocolate with the 30 g of butter in a heatproof bowl over a pan of barely simmering water, stirring until smooth. Take it off the heat, let it cool for 5 minutes, then beat in the yolks one at a time.",
          "Whisk the whites with the cream of tartar to soft peaks, then add the 60 g of sugar a spoonful at a time and whisk to firm, glossy peaks.",
          "Stir a quarter of the whites into the chocolate, then fold in the rest in two parts until no large streaks remain.",
          "Fill the ramekins to the rim, level the tops with a palette knife and run a thumb around each rim. Set them on the hot tray and bake for 10 to 12 minutes, until risen about 3 cm and set at the edges, with a soft centre. Dust with icing sugar and serve at once.",
        ],
      },
    ],
  },
  {
    slug: "cheesecake",
    kind: "technique",
    name: "Cheesecake",
    summary: "A sweetened mixture of fresh cheese and eggs baked gently on a crumb base, or set without baking, and how to keep it smooth and uncracked.",
    body: `A cheesecake is a sweetened mixture of soft fresh cheese, usually with eggs and often cream or sour cream, set on a base of biscuit crumbs, pastry or sponge. In Australia it is most often made with cream cheese, and less often with ricotta. Baked, it is a custard in which cheese stands in for much of the liquid, and it is made by the rules of custards: gentle heat, a water bath, and an end to the baking while the centre still wobbles. Unbaked, it is set in the refrigerator, with gelatine, with whipped cream, or by the thickening of sweetened condensed milk by lemon juice.

## Why it works

The eggs set the cheesecake. Their proteins, dispersed through the cheese and cream, unfold and bond into a network as the mixture heats, just as they do in a baked custard, and the cheese's own fat and casein are held in it. Because the mixture is so thick with cheese, it sets into a dense, smooth, creamy mass rather than a trembling gel. A baked cheesecake is done when its centre reaches about 65 to 70 °C; heated much further, the egg proteins tighten and squeeze out moisture, and the texture turns grainy and dry, with a sunken, weeping centre.

The cracks that spoil the top of so many cheesecakes have three causes. Air beaten into the mixture expands in the oven, puffs the cake up and lets it fall back as it cools, splitting the surface. The surface itself dries and sets before the inside has finished expanding. And as the cake cools and shrinks, an edge stuck to the tin holds it while the centre pulls away. Each has its remedy. The mixture is beaten slowly with a paddle rather than whisked, the eggs added last and mixed in only until combined; the cake is baked at a low temperature in a water bath, which keeps the surface moist and the heat even; and it is cooled slowly, in the turned-off oven with the door ajar, with a knife run around the edge to free it once it has begun to cool.

Sour cream and lemon juice add acidity, which sharpens the flavour, and a spoonful of flour or cornflour in the mixture gives a slightly firmer, more forgiving set, since the starch gets between the egg proteins and protects them from overcooking, as it does in a pastry cream.

## A short history

Cakes of fresh cheese, honey and flour are among the oldest recorded sweet dishes of Europe. The Roman writer Cato, in the second century BC, gives recipes for cakes of cheese and honey baked for offerings, and medieval English cooks made tarts of curd and eggs, of which the Yorkshire curd tart survives. Cream cheese, richer and smoother than the farm curds of Europe, was first made commercially in the United States in the 1870s, and the dense, rich baked cheesecake of cream cheese on a crumb base, the New York cheesecake, was established by the middle of the twentieth century. Europe has its own forms: the Italian *torta di ricotta*, the German *Käsekuchen* of quark, the Polish *sernik*. The Basque burnt cheesecake, baked at a high heat without a crust until its top is almost black, was created at the restaurant La Viña in San Sebastián in 1990 and travelled the world in the 2010s. In Australia both the baked cheesecake and the unbaked one on a biscuit base, set with gelatine or with condensed milk and lemon, have long been fixtures of home baking.

## Choosing the cheese

Cream cheese for a cheesecake is the full-fat kind sold in blocks. The spreadable cream cheese sold in tubs contains more water and stabilisers and gives a softer, less certain set; light cream cheese gives a thinner flavour and a rubbery texture. The cheese must be at room temperature, softened for an hour or more out of the refrigerator, or it will not beat smooth, and the lumps of cold cheese remain as white flecks in the finished cake. Ricotta gives a lighter, drier, slightly grainy cheesecake; it is drained well and pressed through a sieve before use. Mascarpone, richer still, is used in part with cream cheese or ricotta. For the base, plain sweet biscuits such as Marie biscuits or digestives are crushed and bound with melted butter.

## The tin and the mixer

A springform tin of 20 to 23 cm, whose side unclips from its base, lets the cheesecake be unmoulded without being turned upside down. It does not hold water, so for a water bath it is wrapped outside in two layers of heavy foil, or set inside a slightly larger cake tin, before it goes into the roasting tin of hot water. The same tin serves for tortes, mousse cakes and ice-cream cakes. A stand mixer with its flat beater, run at low speed, mixes the filling smoothly without beating in air; a wooden spoon and a strong arm, or a food processor, do the same.

## Method

1. Line the base of a springform tin with baking paper. Mix the biscuit crumbs with melted butter, press them firmly over the base, and bake for about 10 minutes at 160 °C (140 °C fan) to set them. Let the tin cool, then wrap it outside in foil.
2. Beat the softened cream cheese with the sugar at low speed until completely smooth, scraping down the bowl, then beat in the flour, the sour cream or cream, and the flavourings.
3. Add the eggs one at a time, mixing at low speed only until each is combined.
4. Pour the filling over the base and tap the tin on the bench to bring up any large bubbles.
5. Set the tin in a roasting tin, pour boiling water around it to come halfway up its side, and bake at about 150 to 160 °C until the edges are set and the centre still wobbles.
6. Turn off the oven, open the door a little, and leave the cheesecake inside for an hour. Run a thin knife around the edge, then let it cool completely and refrigerate it for at least six hours, or overnight, before unmoulding it.

## Judging when it is done

A baked cheesecake is ready when the outer 5 cm or so of its surface is set and matt, and the centre still wobbles like a jelly when the tin is nudged but no longer ripples like a liquid. A thermometer in the centre reads about 65 to 70 °C. The cheesecake firms as it cools and chills; one that seems fully set in the oven will be overcooked by the time it is cold.

## Common faults

Cracks come from air beaten into the filling, from too hot an oven or the lack of a water bath, from overbaking, or from cooling too fast. Lumps and white flecks are cold cream cheese that did not beat smooth. A grainy, dry or weeping texture, often with a sunken centre, is overbaking. A soggy base comes from water leaking into the tin from the water bath. A cheesecake that rises high in the oven and falls into a crater had too much air beaten into it.

## Variations

Ricotta cheesecakes, flavoured with lemon zest, vanilla and sometimes candied peel, are lighter and less sweet. Flavourings are added to the filling, such as melted chocolate, citrus zest or a fruit purée, or swirled through it, and a sour cream topping baked for a few minutes at the end hides any crack. The Basque burnt cheesecake reverses the method: it has no base, it is baked at about 220 °C in a tin lined with crumpled baking paper until the top is deep brown, and it is taken out while the centre is still liquid, to set as it cools to a soft, creamy middle. An unbaked cheesecake is set with dissolved gelatine and lightened with whipped cream, or made of cream cheese beaten with sweetened condensed milk and lemon juice, whose acid thickens the milk proteins enough to set it after a few hours in the refrigerator.`,
    sources: [{ work: "bakewise" }, { work: "larousse", where: "Cheesecake" }, { work: "alexander" }, DAIRY],
    related: ["cream-cheese", "ricotta", "custards", "mascarpone", "biscuits", "gelatine"],
    practice: [
      {
        name: "Baked vanilla cheesecake",
        serves: 12,
        shows:
          "The baked cheesecake made by the rules of a custard. The filling is mixed slowly so as not to beat in air, baked gently in a water bath until the centre still wobbles, and cooled slowly in the turned-off oven, so that it comes out smooth and uncracked.",
        ingredients: [
          "200 g plain sweet biscuits, finely crushed",
          "80 g butter, melted",
          "750 g cream cheese, softened",
          "200 g caster sugar",
          "1 tbsp cornflour",
          "250 g sour cream",
          "2 tsp vanilla extract",
          "1 tbsp lemon juice",
          "3 eggs, at room temperature",
        ],
        steps: [
          "Take the cream cheese, sour cream and eggs out of the refrigerator an hour ahead. Heat the oven to 160 °C (140 °C fan). Line the base of a 22 cm springform tin with baking paper.",
          "Mix the biscuit crumbs with the butter, press them firmly over the base of the tin and bake for 10 minutes. Let it cool, then wrap the outside of the tin in two layers of heavy foil. Boil a kettle.",
          "Beat the cream cheese and sugar with the flat beater of a stand mixer at low speed for 2 to 3 minutes, until completely smooth, scraping down the bowl twice. Beat in the cornflour, sour cream, vanilla and lemon juice.",
          "Add the eggs one at a time, mixing at low speed only until each disappears. Pour the filling over the base and tap the tin on the bench to bring up large bubbles.",
          "Set the tin in a roasting tin and pour boiling water around it to come halfway up its side. Bake for 60 to 75 minutes, until the edges are set and the centre wobbles like jelly when the tin is nudged, or a thermometer in the centre reads 65 to 70 °C.",
          "Turn off the oven, prop the door open a few centimetres and leave the cheesecake inside for 1 hour. Lift it out of the water, run a thin knife around the edge, and let it cool completely.",
          "Refrigerate it for at least 6 hours, or overnight, before unclipping the tin. Cut it with a knife dipped in hot water and wiped between slices.",
        ],
      },
      {
        name: "Basque burnt cheesecake",
        serves: 10,
        shows:
          "The opposite approach. Baked hot and fast without a water bath or a crust, the outside browns deeply while the centre is left almost liquid, and the cake sets to a soft, creamy middle only as it cools; the paper lining takes up the cracks that the method makes no attempt to prevent.",
        ingredients: [
          "750 g cream cheese, softened",
          "220 g caster sugar",
          "1 pinch salt",
          "4 eggs, at room temperature",
          "300 ml pure cream",
          "2 tbsp plain flour",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan). Crumple two large sheets of baking paper, flatten them out, and use them to line a 20 cm springform tin, overlapping, so that the paper stands about 5 cm above the rim.",
          "Beat the cream cheese, sugar and salt at low speed until smooth. Add the eggs one at a time, mixing until each is combined, then the cream. Sift in the flour and mix only until smooth.",
          "Pour the mixture into the tin. Bake for 40 to 50 minutes, until the top is a very deep brown, almost black in places, and the cake has risen; the centre should still wobble loosely when the tin is nudged.",
          "Let it cool in the tin at room temperature for at least 2 hours, during which it sinks and sets. Serve it at room temperature, or chill it for a firmer texture.",
        ],
      },
    ],
  },
  {
    slug: "melting-cheese",
    kind: "essay",
    name: "Melting cheese",
    summary:
      "Why some cheeses melt smoothly, some stretch into strings and others never melt at all, and how a cheese sauce or a fondue is kept from turning grainy and greasy.",
    body: `Cheese is a gel of casein proteins holding fat and water, and to melt it is to loosen that gel. Two things happen as a cheese is heated. First its fat softens and melts, from about 30 °C, so that a piece of cheese left in a warm room grows supple and beads with oil. Then, at higher temperatures, the bonds that hold the casein network together weaken, and the cheese slumps and flows. McGee gives the temperatures at which this happens as roughly 55 °C for soft, moist cheeses, about 65 °C for cheddar and the Swiss cooking cheeses, and around 80 °C for hard grating cheeses such as parmesan. The same heat that melts a cheese can also ruin it. Held too hot or for too long, the casein network tightens again, the proteins clump into a rubbery mass and squeeze out their fat, and the cheese separates into a tough curd and a pool of oil. Most of the craft of cooking with melted cheese lies in giving it enough heat to flow and no more.

## Why some cheeses melt and others do not

How a cheese melts depends chiefly on its moisture, its age and how it was curdled. Young, moist cheeses melt most smoothly, since there is plenty of water between the casein and the network is easily loosened. As a cheese ages it loses water, and the enzymes of ripening cut its proteins into ever smaller pieces; an aged cheese therefore melts into a liquid that does not hold together, and its fat separates more readily. A finely grated parmesan dissolves into a sauce or a risotto in small quantities, but a thick layer of it melted under a grill turns oily and crisp rather than smooth.

Cheeses curdled with acid and heat rather than rennet, such as ricotta, paneer and the Latin American *queso blanco*, do not melt at all. Their casein is held in a structure that heat tightens rather than loosens, so they soften, brown and keep their shape, which is why paneer can be fried in cubes. Haloumi, whose curd is cooked a second time in hot whey, behaves in the same way. Feta softens and crumbles but does not flow.

## Stretch and strings

A cheese that pulls into long strings when melted, as a mozzarella on a pizza does, has its casein still in long, linked chains. Mozzarella and the other *pasta filata* cheeses are made by kneading and stretching the curd in hot water, which aligns the casein into fibres, and they stretch more than any others; young cheddars and the Swiss cheeses stretch somewhat. Ripening cuts the chains, so aged cheeses do not string.

In a dish, strings are usually a fault. A cheese sauce or a fondue turns stringy when it is heated too long or too hot, and the casein draws together into a single elastic mass that winds around the spoon. Acid and starch both prevent it. Wine in a fondue does more than flavour it: its tartaric acid binds the calcium that links the casein molecules together, so that they stay dispersed in the liquid instead of clumping, and lemon juice added to a fondue made with a wine of low acidity does the same. Starch, from the flour of a béchamel or a spoonful of cornflour tossed with the grated cheese, coats the fat droplets and gets between the proteins, keeping them apart.

## Why a cheese sauce splits

A cheese sauce is an emulsion of cheese fat in a watery liquid, held there by the cheese's proteins and by whatever else the sauce contains. Too much heat, as above, makes the proteins clump and release their fat, and the sauce turns grainy and greasy. Acid in the wrong amount, salt and long boiling all hasten it. There are several ways to keep it whole. A béchamel base, the *Mornay* of the French kitchen, surrounds the cheese with starch, and a sauce made on one can be baked and even boiled briefly without splitting. Without flour, a spoonful of cornflour tossed through the grated cheese does much the same. Evaporated milk, whose proteins are concentrated and which usually contains a stabilising salt, makes a smooth sauce with cheese alone, a method López-Alt uses for a quick macaroni cheese. And emulsifying salts, sodium citrate above all, bind the calcium in the cheese and so let even an aged cheddar melt into a sauce as smooth as a processed cheese; Modernist Cuisine popularised the technique for home cooks.

Whatever the base, the cheese is grated finely so that it melts quickly and evenly, and it is added off the heat or over a very low one, a handful at a time, each stirred in until it melts before the next. The sauce is not boiled hard once the cheese is in unless it is protected by starch.

## A short history

Melting cheese over a fire is old in the cheesemaking regions of the Alps. *Raclette*, from the French *racler*, to scrape, is the face of a half-wheel of cheese softened before a fire and scraped onto potatoes, and fondue, from the French *fondre*, to melt, is cheese melted in wine in a communal pot. Fondue was a regional dish until the twentieth century, when the Swiss cheese industry promoted it as a national one, and from the 1950s to the 1970s fondue sets and fondue parties spread across Europe, North America and Australia. The English have Welsh rarebit, cheese melted with ale or milk and mustard and poured over toast, and macaroni with cheese appears in English cookery books from the eighteenth century. Processed cheese, first made in Switzerland and the United States in the 1910s, used emulsifying salts to make a cheese that would melt smoothly whatever was done to it, and the cheese slice on a hamburger is its descendant.

## Choosing cheese for melting

The best melting cheeses are moist, young to medium-aged and made with rennet: gruyère, emmental, comté, raclette, fontina, young gouda, young and medium cheddar, mozzarella and taleggio. Aged cheddar, gruyère and parmesan give more flavour and are used with one of the smoother cheeses, or with starch or an emulsifier, to keep them from separating. Pre-grated cheese is coated with an anti-caking agent, often cellulose or starch, which keeps the shreds apart in the packet but makes them melt less smoothly; cheese grated from the block is better for a sauce.

## The pot

A cheese sauce needs nothing more than a heavy saucepan and a whisk or spatula. A fondue pot, the Swiss *caquelon*, is a wide, heavy pot of glazed earthenware or enamelled cast iron set over a spirit burner or a candle, which keeps the cheese warm at the table without letting it boil. It is a tool with one job; a heavy enamelled saucepan does as well in the kitchen, and it can be kept warm at the table on a small burner.

## Method for a cheese sauce

1. Make a béchamel, with about 40 g each of butter and flour to 500 ml of milk, and simmer it for 10 minutes.
2. Take it off the heat and season it with salt, mustard, a pinch of cayenne or nutmeg.
3. Add 100 to 150 g of finely grated cheese a handful at a time, stirring until each has melted before adding the next.
4. Taste, and use the sauce at once, or bake it, as for a gratin, where the starch keeps it smooth.

## Faults and their causes

A grainy sauce, with small curds and a greasy surface, has been overheated, or had too much cheese for its liquid, or was made with a very aged cheese and no starch. A stringy sauce or fondue was heated too long or too hot, or lacked acid. A fondue that separates into a mass of cheese and a layer of wine can usually be brought back by whisking in a teaspoon of cornflour mixed with a little wine or lemon juice over a gentle heat. A sauce that is smooth but bland had too mild a cheese, or too little salt or mustard to bring its flavour forward.`,
    sources: [DAIRY, { work: "food-lab" }, { work: "modernist" }, { work: "larousse", where: "Fondue" }, { work: "pro-chef" }],
    related: ["cheese", "gruyere", "cheddar", "fresh-mozzarella", "roux", "emulsions"],
    practice: [
      {
        name: "Cauliflower cheese",
        serves: 6,
        shows:
          "A cheese sauce protected by starch. The cheese goes into the béchamel off the heat a handful at a time, and because the flour keeps the proteins apart, the sauce can then bubble in a hot oven without splitting.",
        ingredients: [
          "1 cauliflower, about 1.2 kg, cut into florets",
          "40 g butter",
          "40 g plain flour",
          "500 ml milk",
          "½ tsp salt",
          "1 tsp Dijon mustard",
          "nutmeg, to taste",
          "120 g vintage cheddar, finely grated",
          "30 g parmesan, finely grated",
        ],
        steps: [
          "Heat the oven to 200 °C (180 °C fan). Cook the cauliflower in a large pot of salted boiling water for 4 to 5 minutes, until just tender at the stem. Drain it well, letting it steam dry for a few minutes, and spread it in a baking dish.",
          "Melt the butter in a saucepan over a moderate heat, add the flour and stir for 2 minutes. Whisk in the milk gradually, bring it to the boil and simmer for 10 minutes, stirring often.",
          "Take the pan off the heat. Stir in the salt, mustard and a grating of nutmeg, then 100 g of the cheddar a handful at a time, letting each melt before adding the next.",
          "Pour the sauce over the cauliflower, scatter with the rest of the cheddar and the parmesan, and bake for 20 to 25 minutes, until bubbling and browned on top.",
        ],
      },
      {
        name: "Cheese fondue",
        serves: 4,
        shows:
          "A cheese melted with wine alone. The wine's acid keeps the casein from clumping into strings, the cornflour tossed with the cheese holds the fat in, and the pot is kept below a simmer from start to finish.",
        ingredients: [
          "250 g gruyère, coarsely grated",
          "250 g emmental, coarsely grated",
          "1 tbsp cornflour",
          "1 clove garlic, halved",
          "300 ml dry white wine",
          "1 tbsp lemon juice",
          "2 tbsp kirsch",
          "nutmeg, to taste",
          "black pepper, to taste",
          "1 baguette, cut into 3 cm cubes, each with some crust",
        ],
        steps: [
          "Toss the cheeses with the cornflour.",
          "Rub the inside of a fondue pot or heavy enamelled saucepan with the cut garlic. Add the wine and lemon juice and heat over a medium-low heat until it steams and small bubbles form at the edge. It should not boil.",
          "Add the cheese a handful at a time, stirring in a figure of eight with a wooden spoon, and let each handful melt before adding the next. This takes about 10 minutes.",
          "When the fondue is smooth and creamy, stir in the kirsch and season with nutmeg and pepper.",
          "Set the pot over its burner at the table, at the lowest flame that keeps it just bubbling at the edges. Each diner stirs the pot with the bread on their fork as they dip, which keeps it from setting at the base.",
        ],
      },
    ],
  },
  {
    slug: "chicken-soup",
    kind: "technique",
    name: "Chicken soup",
    summary:
      "A broth made by simmering a chicken, served with its meat and vegetables or with noodles, rice or dumplings, and its relatives across the world's kitchens.",
    body: `Chicken soup is a broth made by simmering a chicken, or its meatier parts, in water with aromatic vegetables, and served with some of the meat, with vegetables, and often with noodles, rice, barley or dumplings. It differs from a chicken stock in two ways. It is made with meat for flavour rather than with bones for body, and it is seasoned to be eaten as it is, where a stock is left unsalted to be used in something else. Nearly every cuisine that keeps chickens has its chicken soup, and in most of them it is the food given to the sick.

## Why it works

The flavour of the broth comes from the meat: its amino acids, nucleotides and salts dissolve into the water as it simmers. Its body comes from the gelatine of the skin, the joints and the cartilage, of which wings, backs and feet hold the most. A whole bird gives a broth with good flavour and moderate body; frames and wings added to it give more body.

The meat and the broth want different things. The broth goes on improving for two or three hours, but the meat of a young chicken is cooked through in under an hour and after that only grows dry and stringy, as its fibres go on contracting and losing water. The usual answer, and the method below, is to cook the bird until the meat is just done, lift it out and take the meat off the bones, and return the bones and skin to the pot to go on giving flavour to the broth. The meat goes back into the soup at the end.

The broth is made as a stock is: started in cold water, brought slowly to the boil and skimmed, then held at a bare simmer. Boiling churns fat and protein into the liquid and makes a cloudy, greasy broth. A little of the fat is worth leaving on the surface, since it carries flavour; the rest is skimmed off.

## A short history

A chicken boiled in a pot with vegetables is among the oldest dishes of any kitchen that kept fowls, and in Europe it was a dish for Sundays and feast days, since a hen was more valuable for her eggs than for her meat. Henri IV of France is credited with wishing that every peasant might have a *poule au pot*, a chicken in the pot, every Sunday. The soup has relatives everywhere. Jewish cooking serves it with *kneidlach*, dumplings of matzo meal, and its reputation as a remedy for colds has earned it the joking name of Jewish penicillin. The Greek *avgolemono* thickens the broth with egg and lemon. The Korean *samgyetang* is a small whole chicken stuffed with glutinous rice, ginseng and jujubes, simmered in its broth; Vietnam has *phở gà* and Indonesia *soto ayam*; Mexican *caldo de pollo* is made with chicken pieces and large chunks of vegetables. Chicken and sweet corn soup, a Chinese dish thickened with cornflour and threaded with beaten egg, has long been a fixture of Chinese restaurants in Australia.

## Choosing the chicken

A whole chicken of about 1.6 to 1.8 kg makes soup for six. Australian chickens are sold young, at a few weeks old, and their meat is tender but mild; a free-range bird, raised more slowly, has a little more flavour. An older laying hen, sometimes sold as a boiling chicken by Asian butchers, gives the most flavour of all and was the traditional bird for the pot, but its meat needs two or three hours to become tender. Chicken wings, backs or feet added to the pot give the broth more body. Thighs and drumsticks on the bone can replace the whole bird and stand longer cooking than the breast.

## The pot

A stockpot or a Dutch oven of 6 litres or more holds a whole chicken covered by water. Its other tools are those of stock: a ladle, a skimmer and a fine sieve.

## Method

1. Put the chicken in the pot, with wings or frames if used, and cover it with cold water by a few centimetres.
2. Bring it slowly to the boil over a moderate heat, skimming the foam as it rises, then lower the heat to a bare simmer.
3. Simmer for about 45 minutes to an hour, until the thickest part of the thigh reaches 75 °C and the juices run clear when it is pierced.
4. Lift the chicken out. When it can be handled, pull the meat from the bones in large pieces and set it aside, covered.
5. Return the bones and skin to the pot with the aromatic vegetables and herbs, and simmer for an hour more.
6. Strain the broth, skim off most of the fat and season it with salt.
7. Cook the vegetables for serving in the broth until just tender. Cook noodles or rice separately, so that they do not drink up the broth or cloud it.
8. Return the meat to the broth to heat through, and serve with the noodles or rice.

## Judging when it is done

The chicken is cooked when the thigh reaches 75 °C at its thickest part, the temperature FSANZ advises for poultry, and the broth when it tastes clearly of chicken once salted; a spoonful tasted with a pinch of salt shows whether it needs longer.

## Common faults

A cloudy, greasy broth has been boiled. Dry, stringy meat was cooked for the whole time with the broth instead of being lifted out when done. A thin, bland broth had too much water for the chicken, too short a simmer after the meat was taken off, or too little salt; salt makes more difference to a broth than to almost any other dish. Noodles that turn soft and leave the soup thick and starchy were cooked in it, or left in it too long.

## Variations

Chicken and barley soup cooks pearl barley in the broth for about 40 minutes, so that its starch thickens the soup. Avgolemono, below, is thickened with egg and lemon, by the method of a custard. An Asian chicken soup flavours the broth with ginger, spring onion and a little rice wine instead of carrot and celery, and is served with rice noodles or wontons. A chicken soup made in a pressure cooker is ready in about half the time, with a clear broth, since the sealed liquid does not boil.`,
    sources: [{ work: "pro-chef" }, { work: "alexander" }, { work: "larousse", where: "Poule au pot" }, { work: "fsanz" }],
    suits: ["chicken", "chicken-thigh", "chicken-wing"],
    related: ["white-chicken-stock", "stock", "soups", "chicken", "custards", "egg-noodles"],
    practice: [
      {
        name: "Chicken noodle soup",
        serves: 6,
        shows:
          "The whole method. The bird is lifted out as soon as its thigh reaches 75 °C, its bones go back to enrich the broth for another hour, and the noodles are cooked apart so that the broth stays clear.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "500 g chicken wings",
          "3 l cold water",
          "1 brown onion, halved",
          "1 carrot, cut into large pieces",
          "1 stick celery, cut into large pieces",
          "1 bay leaf",
          "6 black peppercorns",
          "4 stalks parsley",
          "salt, to taste",
          "2 carrots, diced",
          "2 sticks celery, diced",
          "150 g dried egg noodles",
          "2 tbsp chopped parsley",
        ],
        steps: [
          "Put the chicken and wings in a large pot and cover them with the cold water. Bring slowly to the boil over a moderate heat, skimming off the foam, then lower the heat to a bare simmer.",
          "Simmer for 45 minutes to an hour, until a thermometer in the thickest part of the thigh reads 75 °C. Lift the chicken out onto a board.",
          "When it can be handled, pull the meat from the chicken in bite-sized pieces, cover it and refrigerate it. Return the bones and skin to the pot with the onion, the carrot and celery cut into large pieces, the bay leaf, peppercorns and parsley stalks, and simmer for 1 hour more.",
          "Strain the broth through a fine sieve and skim off most of the fat. Season it with salt until it tastes full; it will take more than seems likely.",
          "Bring the broth back to a simmer, add the diced carrots and celery and cook for 10 minutes, until tender. Meanwhile, cook the noodles in a separate pot of boiling salted water and drain them.",
          "Return the chicken to the broth for a few minutes to heat through. Divide the noodles among bowls, ladle the soup over and scatter with parsley.",
        ],
      },
      {
        name: "Avgolemono",
        serves: 4,
        shows:
          "A broth thickened as a custard is. The eggs and lemon are tempered with hot broth before they go into the pot, and the soup is then heated only until it thickens, well short of the boil at which the eggs would curdle.",
        ingredients: [
          "1.5 l chicken stock",
          "2 chicken breast fillets",
          "100 g medium-grain rice",
          "3 eggs",
          "80 ml lemon juice",
          "salt, to taste",
          "black pepper, to taste",
          "1 tbsp chopped dill",
        ],
        steps: [
          "Bring the stock to a simmer in a saucepan. Add the chicken, lower the heat so that the stock barely trembles, and poach it for 12 to 15 minutes, until the centre of the thickest part reaches 75 °C. Lift it out and shred it.",
          "Add the rice to the stock and simmer for 15 to 18 minutes, until tender. Season the stock with salt and return the chicken to it. Take the pan off the heat.",
          "Whisk the eggs in a bowl until frothy, then whisk in the lemon juice. Whisk in two ladlefuls of the hot broth, one spoonful at a time at first.",
          "Stir the egg mixture into the pot. Return it to a low heat and stir for 2 to 3 minutes, until the soup thickens slightly and turns silky. It must not boil.",
          "Season with pepper, and with more salt or lemon if needed, and serve at once scattered with dill.",
        ],
      },
    ],
  },
  {
    slug: "french-onion-soup",
    kind: "technique",
    name: "French onion soup",
    summary: "Onions cooked slowly to a deep brown, simmered in beef stock, and served under toasted bread and melted gruyère.",
    body: `French onion soup, *soupe à l'oignon gratinée*, is onions cooked slowly in butter until they are soft and a deep, even brown, then simmered in beef stock, often with wine, and served in ovenproof bowls under a slice of toasted bread covered with grated gruyère and browned under the grill. Almost all its flavour comes from the onions and the stock, and the patience given to the onions decides the soup.

## Why it works

Onions are sweet. Their sugars, several per cent of their weight, and their amino acids brown together as they cook, by the Maillard reaction and by the caramelisation of the sugars, producing the deep colour and the sweet, roasted, savoury flavour of the soup. Neither reaction proceeds while the onions are wet. For the first part of the cooking the heat goes into driving off their water, which is close to nine-tenths of their weight, and only as they dry do they begin to colour. A large potful of sliced onions cooks down to a small fraction of its volume.

The browning happens most quickly where the onions touch the hot base of the pot, and a brown film forms there before the onions themselves have coloured. Adding a few spoonfuls of water whenever the film is well browned, and scraping it up, returns that flavour to the onions and allows the pot to be kept at a higher heat without burning. A pinch of bicarbonate of soda speeds the browning by making the onions more alkaline, but it also softens them to a paste. The stock gives the soup its body. A home-made beef stock, set with gelatine, gives a soup that coats the spoon; a commercial stock is better for a teaspoon or two of powdered gelatine dissolved in it.

## A short history

Soups of onions cooked in fat and moistened with water or broth, poured over bread, are old peasant food across France. The gratinéed version, with its lid of bread and cheese, belongs to Paris, where it was eaten in the early hours at the cafés around Les Halles, the central market, by porters and market workers and by those on their way home from a night out, and its reputation as a restorative after a late night has followed it. The bread in the bowl is a survival of the oldest meaning of soup, the slice of bread onto which the broth was poured.

## Choosing the onions

Brown onions, the everyday onion in Australia, are the right choice: they have enough sugar to brown well and enough sharpness to keep the soup from tasting merely sweet. White onions serve too. Red onions give a duller colour, and the mild, sweet salad onions give a soup that is one-dimensional. A generous quantity is needed, since the onions lose most of their weight; about 1.5 kg makes soup for six. A gruyère or comté of medium age is the cheese, grated coarsely; emmental melts more readily but has less flavour.

## The pot and the bowls

The onions are cooked in a heavy, wide pot, such as an enamelled cast-iron Dutch oven, which holds them in a shallow layer and spreads the heat so that they brown evenly without scorching. The soup is served in ovenproof bowls, traditionally of thick, glazed earthenware with lugs for lifting, that can go under the grill. These are worth having only for this and for baked dishes such as individual gratins and pot pies; ramekins or a single shallow baking dish, with the toasts laid over the soup, are a fair substitute.

## Method

1. Melt butter in a heavy, wide pot over a medium heat and add thinly sliced onions with a little salt, which draws out their water. Stir them to coat them in butter.
2. Cook them, stirring every few minutes, until they have softened and released their water, about 15 minutes.
3. Raise the heat to medium-high and keep cooking and stirring. When the base of the pot is coated with brown film, add two or three tablespoons of water and scrape it up. Repeat each time the film darkens, for 45 minutes to an hour in all, until the onions are a deep, even mahogany brown and very soft.
4. Add a spoonful of flour, if used, and stir for a minute, then deglaze with wine or sherry and let it bubble.
5. Add the stock and a sprig of thyme and a bay leaf, and simmer for 20 to 30 minutes. Season with salt and pepper.
6. Toast thick slices of baguette until dry and crisp. Ladle the soup into ovenproof bowls, lay the toast on top, cover it thickly with grated cheese and grill until the cheese is melted, bubbling and browned in spots.

## Judging the onions

The onions are ready when they are a deep, even brown throughout, the colour of strong tea or darker, and so soft that they collapse under the spoon, with a sweet smell and no sharpness left. Onions that are golden rather than brown give a pale, sweet soup lacking depth.

## Common faults

A pale, thin-tasting soup was made with onions that were not browned long enough, or with a weak stock. A bitter soup had its onions or the film in the pot burnt black. A sweet, cloying soup lacks salt, acid or the depth of a good stock; a splash of sherry vinegar or dry sherry at the end corrects it. A soggy, sunken lid of bread was not toasted dry before it went on the soup.

## Variations

Some cooks add a spoonful of brandy or cognac to the finished soup. A soup without the gratin is served with croutons and grated cheese at the table. A vegetarian version uses a brown vegetable stock with dried mushrooms in place of beef stock, though it lacks the body that gelatine gives. Onion soup made with chicken stock is lighter and sweeter.`,
    sources: [{ work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" }, { work: "larousse", where: "Onion soup" }, { work: "pro-chef" }],
    related: ["brown-onion", "caramelisation", "maillard-reaction", "brown-stock", "gruyere", "soups"],
    practice: [
      {
        name: "French onion soup",
        serves: 6,
        shows:
          "The slow browning of onions. They give up their water first, then brown in the pot, with water added to lift the brown film back into them each time it darkens, until after about an hour they are a deep mahogany and the soup needs little else but stock.",
        ingredients: [
          "50 g butter",
          "1.5 kg brown onions, halved and thinly sliced",
          "1 tsp salt",
          "1 tbsp plain flour",
          "125 ml dry white wine",
          "1.5 l beef stock",
          "2 tsp powdered gelatine",
          "3 sprigs thyme",
          "1 bay leaf",
          "black pepper, to taste",
          "12 slices baguette, about 1.5 cm thick",
          "180 g gruyère, coarsely grated",
        ],
        steps: [
          "If the stock is bought, sprinkle the gelatine over it and leave it to soften.",
          "Melt the butter in a large, heavy pot over a medium heat. Add the onions and salt and stir to coat them. Cook, stirring every few minutes, for about 15 minutes, until they are soft and have released their water.",
          "Raise the heat to medium-high and keep cooking, stirring often. Each time the base of the pot is coated with a brown film, add 2 to 3 tablespoons of water and scrape it up. Continue for 45 minutes to an hour, until the onions are a deep, even brown and very soft. Lower the heat if the film begins to blacken.",
          "Stir in the flour for a minute, then pour in the wine and scrape the pot as it bubbles. Add the stock, thyme and bay leaf and simmer for 25 minutes. Remove the herbs and season with pepper, and with salt if needed.",
          "Meanwhile, heat the oven grill. Toast the baguette slices on a tray under the grill until dry and golden on both sides.",
          "Set six ovenproof bowls on a baking tray and fill them with the soup. Lay two slices of toast on each, cover them with the cheese, and grill for 3 to 5 minutes, until the cheese is bubbling and browned in spots. Serve with care, since the bowls are very hot.",
        ],
      },
    ],
  },
  {
    slug: "chowder",
    kind: "technique",
    name: "Chowder",
    summary:
      "The thick soups of clams or fish with potato, onion and salt pork from the North Atlantic coast of America, made with milk and cream or, in the Manhattan style, with tomato.",
    body: `A chowder is a thick soup from the north-east of the United States and the Atlantic coast of Canada, made of clams or fish with potatoes, onion and salt pork or bacon, and finished with milk or cream. New England clam chowder is the best known. Manhattan clam chowder replaces the milk with tomato, and corn chowder, made with sweet corn and potatoes and without seafood, is the other common form. A chowder is thick with potato and with the starch it gives up, and sometimes with a little flour, but it should not be pasty; it is a soup to be eaten with a spoon, not a sauce.

## Why it works

A chowder is built in layers, each cooked for the time it needs. The pork or bacon is rendered first, and its fat, with butter, softens the onion and celery and gives the soup its smoky, savoury base. The potatoes simmer in the stock or the clams' liquor until tender; as they cook, starch from their cut surfaces thickens the liquid, more from a floury potato than a waxy one. The seafood goes in last, since fish is cooked through in a few minutes and clams toughen if they are cooked again after opening.

The milk and cream are added near the end, and the soup is not boiled after they go in. Milk proteins curdle readily when they are heated with salt and acid, both of which a chowder has in its clam liquor, its bacon and, for some cooks, its wine. Cream, with far more fat in proportion to its protein, is more stable than milk; a chowder of cream and milk together, heated only to a bare simmer, stays smooth. In a Manhattan chowder, where the tomato supplies the liquid, there is no milk to curdle.

## A short history

The word is generally traced to the French *chaudière*, a cauldron, by way of the fishing communities of Brittany and the Atlantic coast of Canada, where a pot of fish stewed with whatever else the boat carried was a fisherman's meal. In New England the chowder of the eighteenth century was a layered stew of fish or clams, salt pork, onions and ship's biscuit, the hard bread of the sea voyage, which thickened it; potatoes and milk became usual in the nineteenth century. The tomato chowder associated with Manhattan appeared later and has long been disliked by New Englanders, who regard it as no chowder at all. In Australia seafood chowders are made in coastal towns from local fish, pipis and clams, and the Scottish *Cullen skink*, a soup of smoked haddock, potato, onion and milk, is a near relation that suits the smoked fish sold here.

## Choosing the seafood

Australia does not have the quahog and soft-shell clams of New England. The small clams sold as vongole, and pipis, are the usual substitutes; they are bought alive, with tightly closed shells or shells that close when tapped, and they are soaked in salted water for half an hour before cooking so that they release their sand. For a fish chowder, a firm white fish that holds together in a soup, such as ling, blue-eye trevalla, snapper or gemfish, is cut into large pieces. Smoked fish gives a chowder of a different, deeper character. Streaky bacon or speck stands in for the salt pork of American recipes. A waxy or all-purpose potato holds its shape; a floury one breaks down and thickens the soup more, and many cooks use some of each.

## The pot

A heavy pot or a Dutch oven that holds about 4 litres suits a chowder for four to six, since its base renders the bacon and softens the vegetables without catching, and it is wide enough for the clams to open in a single layer if they are steamed in it. A lid is needed for steaming the clams.

## Method

1. If clams are used, soak them, then steam them open in a covered pot with a little water or wine for 3 to 5 minutes, shaking the pot. Discard any that do not open. Strain the liquor through muslin to remove sand, and take most of the clams from their shells.
2. Render diced bacon in the pot over a moderate heat until its fat runs and it begins to crisp.
3. Add butter, onion and celery and cook gently until soft, about 8 minutes. Stir in a spoonful of flour, if used, and cook it for a minute.
4. Add the clam liquor or fish stock gradually, stirring, then the potatoes, thyme and bay. Simmer until the potatoes are tender, 12 to 15 minutes.
5. Add the milk and cream and heat to just below a simmer.
6. Add the fish and cook gently for 3 to 5 minutes, until it has just turned opaque, or return the cooked clams just to heat them through.
7. Season with pepper, and with salt only after tasting, since the clams and bacon are salty. Finish with parsley.

## Judging the chowder

A good chowder is creamy but not thick enough to hold a spoon upright, the potatoes are tender but whole, and the fish holds together in large flakes. It tastes of the sea, of smoke from the bacon and of cream, with none of these overwhelming the others. Many cooks hold that a chowder is better after resting for an hour or so, or the next day, when the flavours have settled; it is reheated gently without boiling.

## Common faults

A curdled, grainy chowder was boiled after the milk went in. A gluey chowder had too much flour or too many floury potatoes cooked too long. Rubbery clams were cooked again in the soup after opening; tough, dry or broken fish was cooked too long or stirred too much. A gritty chowder had clams that were not soaked or liquor that was not strained. An over-salted one was seasoned before the clams and bacon had given their salt.

## Variations

Manhattan clam chowder is made with tomatoes, carrot and celery and no milk, and is closer to a vegetable soup with clams. Corn chowder uses the kernels of fresh sweet corn, with stock made from the cobs, in place of seafood. A smoked fish chowder, close to Cullen skink, poaches smoked fish in the milk first and uses the milk as the liquid.`,
    sources: [{ work: "pro-chef" }, { work: "larousse", where: "Chowder" }, DAIRY, { work: "afns" }],
    suits: ["clams", "fish", "potatoes-waxy-and-floury"],
    related: ["soups", "clams", "fish-stock", "bacon", "potatoes-waxy-and-floury", "curdle"],
    practice: [
      {
        name: "Fish chowder",
        serves: 6,
        shows:
          "A chowder built in layers. The bacon is rendered and the vegetables softened in its fat, the potatoes thicken the stock as they cook, the milk and cream go in near the end without boiling, and the fish is added last and cooked only until opaque.",
        ingredients: [
          "150 g streaky bacon, diced",
          "20 g butter",
          "1 brown onion, diced",
          "2 sticks celery, diced",
          "1 tbsp plain flour",
          "600 ml fish stock",
          "600 g potatoes, peeled and cut into 1.5 cm cubes",
          "2 sprigs thyme",
          "1 bay leaf",
          "400 ml milk",
          "125 ml pure cream",
          "700 g skinless firm white fish fillets, such as ling or blue-eye trevalla, cut into 3 cm pieces",
          "salt, to taste",
          "black pepper, to taste",
          "2 tbsp chopped parsley",
        ],
        steps: [
          "Cook the bacon in a heavy pot over a moderate heat for 6 to 8 minutes, until its fat has run and it begins to crisp.",
          "Add the butter, onion and celery and cook gently for 8 minutes, until soft but not coloured. Stir in the flour and cook for a minute.",
          "Add the stock gradually, stirring, then the potatoes, thyme and bay. Bring to the boil and simmer, partly covered, for 12 to 15 minutes, until the potatoes are tender.",
          "Pour in the milk and cream and heat until the soup is steaming, with only a bubble or two at the edge. It must not boil.",
          "Add the fish and cook gently for 4 to 5 minutes, without stirring more than once, until it has just turned opaque and flakes when pressed. Taste, then season with salt and pepper, remove the herbs, and serve scattered with parsley.",
        ],
      },
      {
        name: "Manhattan chowder of vongole",
        serves: 4,
        shows:
          "Clams handled for a soup, and the chowder's range. The clams are purged, steamed open and their liquor strained of sand to become the soup's stock, they go back in only to heat through, and tomato takes the place of milk.",
        ingredients: [
          "1.5 kg vongole",
          "125 ml dry white wine",
          "100 g streaky bacon, diced",
          "1 brown onion, diced",
          "1 carrot, diced",
          "2 sticks celery, diced",
          "2 cloves garlic, crushed",
          "400 g potatoes, peeled and cut into 1.5 cm cubes",
          "400 g tinned whole peeled tomatoes, crushed",
          "2 sprigs thyme",
          "1 bay leaf",
          "black pepper, to taste",
          "2 tbsp chopped parsley",
        ],
        steps: [
          "Soak the vongole in cold salted water for 30 minutes, then lift them out, leaving the sand behind. Discard any with broken shells or that stay open when tapped.",
          "Put the vongole and wine in a wide pot, cover and steam over a high heat for 3 to 5 minutes, shaking the pot, until they open. Discard any that do not. Strain the liquor through a sieve lined with muslin and make it up to 750 ml with water. Take most of the vongole from their shells, keeping a few whole.",
          "Wipe out the pot. Cook the bacon over a moderate heat until its fat runs, then add the onion, carrot and celery and cook for 8 minutes, until soft. Add the garlic for a minute.",
          "Add the strained liquor, the potatoes, tomatoes, thyme and bay. Simmer, partly covered, for 15 minutes, until the potatoes are tender.",
          "Return all the vongole to the pot for a minute to heat through. Season with pepper and taste before adding any salt. Serve scattered with parsley.",
        ],
      },
    ],
  },
];
