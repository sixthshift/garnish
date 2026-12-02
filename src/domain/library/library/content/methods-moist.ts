import type { Entry } from "../entry";

export const methodsMoist: readonly Entry[] = [
  {
    slug: "boiling-and-simmering",
    kind: "technique",
    name: "Boiling and simmering",
    summary: "Cooking food submerged in water or stock, at a full boil of 100 °C or at a simmer a little below it.",
    body: `Boiling and simmering cook food submerged in water, stock or another largely watery liquid. A pot of water cannot rise above its boiling point, which is 100 °C at sea level, so food cooked in it is never exposed to the temperatures at which surfaces scorch and brown. Below that ceiling there is still a wide range of heat. A liquid that barely moves and one at a rolling boil may be twenty or thirty degrees apart, and that difference is enough to dry out a piece of chicken or break up a potato.

## The stages of heated water

Cooks have long judged the heat of water by its appearance. The figures below are those generally given in professional texts. They are approximate, and vary with the depth of the pot, the burner and what is dissolved in the liquid.

At about 70 to 80 °C the surface begins to move slightly, a condition sometimes called a shiver or a tremble, and small bubbles form on the base and sides of the pot without rising. This is the range used for poaching. Between about 85 and 95 °C, small bubbles detach from the base and rise steadily but gently, breaking the surface here and there. This is a simmer; some texts distinguish a slow simmer at the lower end, in which a bubble rises only occasionally, from a full simmer at the upper. At 100 °C the water boils: large bubbles of steam form throughout the liquid and break the surface continuously, and the whole body of water churns. Once it has reached this point, turning up the heat does not make the water hotter; the extra energy only turns more of it to steam. A rolling boil is one so vigorous that stirring does not interrupt it.

The boiling point falls with altitude, by roughly 1 °C for every 300 metres, so at 2,000 metres, a little below the summit of Mount Kosciuszko, water boils at about 93 °C. Dissolved salt raises the boiling point, but at the concentrations used for cooking the effect is a fraction of a degree and of no practical consequence.

## A short history

Boiling is among the oldest ways of cooking, and it was practised before there were vessels that could stand on a fire. Many peoples heated stones in the fire and dropped them into water held in a container of hide, bark or wood, or in a lined pit, adding fresh stones as the first ones cooled. Fired pottery, which can be set over the heat directly, appeared in East Asia some twenty thousand years ago, and with it the pot of simmering food that underlies a great part of the world's cooking. Most cuisines keep a dish of meat and vegetables simmered together, whose broth is often served apart from the meat: the French *pot-au-feu*, the Italian *bollito misto* and the Spanish *cocido* are of this kind.

In Australia the boiled dish with the longest history is corned beef. Salted beef was among the staple rations of the early colony, and corned silverside, simmered with vegetables and served with a white or parsley sauce, has remained a household dish.

## What each suits

A full boil suits foods that need to be cooked quickly and are not harmed by agitation. Pasta and green vegetables are boiled in a large volume of well-salted water so that the temperature recovers quickly after they are added, the pasta does not stick, and the vegetables cook through before their colour dulls. Dried red kidney beans, and some other beans that contain the lectin phytohaemagglutinin, are boiled hard for at least ten minutes before they are simmered, since gentle heat alone does not destroy it; some authorities advise thirty.

A simmer suits almost everything that cooks for longer. Stocks are simmered, not boiled, because a boil clouds them, for reasons set out under stock. Meat cooked in liquid, as in a stew, a corned silverside or a *pot-au-feu*, is simmered or held below a simmer, since a boiling liquid drives the interior of the meat toward 100 °C and squeezes moisture from its fibres. Potatoes and other starchy roots are started in cold water and brought to a simmer, so that the outside does not turn to mush before the centre has softened; a hard boil also knocks pieces against one another and breaks them. Rice cooked by absorption, other grains and most soups are simmered as well, since the heat is easier to hold steady and nothing catches on the base.

## The pot

Boiling asks less of a pot than most methods do. Water spreads heat evenly through itself and cannot rise above 100 °C, so a thin-based pot boils pasta or vegetables as well as a heavy one. A heavy base matters when the liquid is thick, as in a soup, a pot of simmering grains or a sauce, where a thin base lets the contents catch and scorch over the hottest part of the burner. A lid matters for speed, since an uncovered pot loses much of its heat as steam and takes considerably longer to come to the boil.

One large pot of about eight litres serves for pasta, for blanching vegetables in quantity, for a stock and for a corned silverside, and a heavy-based saucepan of two to three litres for potatoes, grains and sauces. A pasta insert, a perforated inner pot, is convenient but has no other use. A spider, a wide skimmer of wire mesh on a long handle, lifts pasta, vegetables and dumplings from the water and skims a stock as well, and a colander drains the rest.

## Method

1. Choose a pot large enough to hold the food with ample liquid, and bring the water or stock to the temperature the food requires, covered if speed matters, since a lid shortens the time to the boil considerably.
2. Salt the water where the food will absorb it. For pasta and vegetables a proportion of about 10 g of salt per litre is common; for a stock the salt is better left until the end.
3. Add the food. Foods that cook from the outside in and benefit from a gentle start, such as potatoes, dried legumes and the bones for a stock, are put into cold water and brought up to heat; foods that should cook quickly, such as pasta and green vegetables, go into water that is already boiling.
4. Adjust the heat to hold the liquid at the chosen stage. A boil returns quickly over high heat; a simmer is held by lowering the heat until the bubbles rise steadily but slowly, and the pot may be moved partly off the burner so that one side bubbles and the other is still.
5. Skim any foam or scum that rises, particularly in the early stages of a stock or of meat cooked in liquid.
6. Test the food for doneness and drain it, or lift it out, as soon as it is ready.

## Judging doneness

Boiled food is judged by texture rather than temperature. Pasta is tasted; vegetables are pierced with the point of a knife or tasted; potatoes are done when a skewer meets no resistance at the centre. Meat simmered in liquid is done when a fork or skewer slides into it easily, as with a braise.

## Faults and their causes

A cloudy, greasy stock has been boiled. Pasta that is gummy and stuck together was cooked in too little water, or the water returned to the boil too slowly after it went in. Vegetables that are olive-drab rather than green were cooked too long; time matters more than anything else, though a lid also keeps in some of the acids they release. They are better boiled briefly, uncovered, then drained or refreshed in cold water. Potatoes that are broken outside and hard within were put into boiling water or boiled too hard. Meat that is tough and stringy after long cooking in liquid has generally been boiled rather than simmered.`,
    sources: [
      { work: "pro-chef" },
      { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" },
      { work: "food-lab" },
      { work: "larousse", where: "Pot-au-feu" },
    ],
    suits: ["pasta", "green-beans", "peas", "potatoes-waxy-and-floury", "legumes", "stock"],
    related: ["water-in-cooking", "poaching", "blanch", "cooking-pasta", "legumes", "stock"],
    practice: [
      {
        name: "Potatoes and green beans",
        serves: 4,
        shows:
          "The two ways food goes into the water, side by side. The potatoes start in cold water and come up to a simmer, so that their centres soften before their outsides break; the beans go into water at a full boil, which cooks them quickly enough to keep their colour.",
        ingredients: [
          "1 kg waxy potatoes, peeled and cut into 4 cm pieces",
          "400 g green beans, trimmed",
          "50 g salt",
          "30 g butter",
          "black pepper, to taste",
        ],
        steps: [
          "Put the potatoes in a saucepan with 2 litres of cold water and 20 g of the salt. Bring to the boil over a high heat, then lower the heat until small bubbles rise steadily but gently, and simmer for 12 to 15 minutes, until a skewer meets no resistance at the centre of a piece.",
          "Meanwhile bring 3 litres of water to a full boil in a large pot with the remaining 30 g of salt. Add the beans, keep the heat high so that the water returns to the boil quickly, and cook them uncovered for 3 to 5 minutes, until tender to the bite but still bright green.",
          "Drain the potatoes and leave them in the colander for a minute or two, so that the steam rises off them and their surfaces dry. Drain the beans.",
          "Return the potatoes and the beans to the warm saucepan with the butter and a grinding of pepper, and turn them gently until the butter has melted.",
        ],
      },
      {
        name: "Corned silverside with parsley sauce",
        serves: 6,
        shows:
          "A long simmer applied to meat. The silverside starts in cold water and is held below the boil for two hours or more, which softens it without drying it, and the vegetables go in towards the end so that they are done with the meat rather than before it.",
        ingredients: [
          "1.5 kg corned silverside",
          "1 brown onion, halved",
          "4 whole cloves",
          "2 bay leaves",
          "8 black peppercorns",
          "1 tbsp brown sugar",
          "1 tbsp malt vinegar",
          "500 g small waxy potatoes, halved",
          "3 carrots, cut into 5 cm lengths",
          "1/4 cabbage, cut into 4 wedges",
          "30 g butter",
          "2 tbsp plain flour",
          "375 ml milk",
          "3 tbsp flat-leaf parsley, finely chopped",
          "black pepper, to taste",
        ],
        steps: [
          "Rinse the silverside under cold water and put it in a large pot with the onion halves stuck with the cloves, the bay leaves, the peppercorns, the sugar and the vinegar. Cover with cold water by about 5 cm.",
          "Bring slowly to a simmer over a medium heat, which takes about 20 minutes, and skim off the grey foam as it rises. Lower the heat until the surface shows only small, slow bubbles, partly cover the pot and simmer for 2 to 2½ hours, until a skewer slides into the thickest part of the meat with little resistance. Check from time to time that the water has not come to the boil.",
          "Add the potatoes and the carrots about 40 minutes before the end, and the cabbage for the last 15 minutes, keeping the liquid at a simmer.",
          "Lift out the meat and rest it on a board, loosely covered, for 10 minutes. Keep the vegetables warm in a little of the liquid.",
          "For the sauce, melt the butter in a small saucepan over a medium heat, stir in the flour and cook for a minute without letting it colour. Whisk in the milk a little at a time, then simmer, stirring, for 3 to 4 minutes, until the sauce coats the back of a spoon. Stir in the parsley, season with pepper, and thin the sauce if needed with a few spoonfuls of the cooking liquid, tasting before adding any salt, since the liquid is salty.",
          "Slice the silverside across the grain and serve it with the vegetables and the sauce.",
        ],
      },
    ],
  },
  {
    slug: "poaching",
    kind: "technique",
    name: "Poaching",
    summary: "Cooking delicate food gently in liquid held below a simmer, at about 70 to 80 °C.",
    body: `Poaching cooks food in a liquid that is hot but not bubbling, generally at about 70 to 80 °C, where the surface moves only slightly and small bubbles cling to the base of the pan. The method is kept for foods that are tender to begin with and easily toughened or broken, such as eggs, fish, chicken breast and fruit. With the liquid well below the boil, the outside of the food is not driven far past the temperature of its centre, and the food is not knocked about by the movement of the liquid.

## Why it works

The proteins of fish, chicken and egg begin to set between about 55 and 70 °C, and they shrink and expel moisture progressively as the temperature rises beyond that. In a boiling liquid the surface of a chicken breast reaches 100 °C long before its centre is cooked, and the outer layers become dry and fibrous. In a poaching liquid the difference between surface and centre is much smaller, and the meat comes out moist and evenly cooked. The gentle movement of the liquid also matters for fragile foods: a fillet of fish or a shelled egg holds together in a still liquid where a rolling boil would tear it apart.

## A short history

The word comes from the French *pocher*, to put into a pocket, after the way the white of a poached egg closes round its yolk. Gentle cooking in liquid is common to many cuisines. In Cantonese cookery, white-cut chicken, *bai qie ji*, is cooked in water held below the boil and then plunged into iced water, so that the skin is firm and the meat only just set; the poached chicken of Hainanese chicken rice, familiar in Australia from Singaporean and Malaysian cooking, is a close relative. The French kitchen poaches whole salmon in a court bouillon and pears in red wine, and in a *confit* it cooks duck legs slowly in their own fat, which is poaching in fat rather than in water.

## Deep and shallow poaching

Professional texts distinguish two forms. In deep poaching, also called submersion poaching, the food is covered completely by the liquid, as for whole fish, chicken, eggs and fruit. In shallow poaching the food, usually portions of fish or chicken breast, is set in a buttered pan on a bed of chopped shallots or other aromatics, with liquid such as fish stock and white wine coming only partway up its sides. The pan is covered with a sheet of buttered paper, known as a *cartouche*, and the food cooks partly in the liquid and partly in the steam it gives off, either on the stove or in a moderate oven. The liquid, the *cuisson*, is then reduced and finished with butter or cream as a sauce, so that shallow poaching produces its own sauce in a way deep poaching does not.

## The liquid

Fish is classically poached in a *court bouillon*, a short-cooked broth of water with an acid, such as white wine, wine vinegar or lemon juice, aromatic vegetables (onion, carrot, celery), herbs and peppercorns, simmered for about twenty to thirty minutes before use. The acid firms the flesh slightly and helps it stay white, and the aromatics flavour it. For a whole fish the court bouillon is usually cooled first and the fish brought up to heat in it, which cooks it more evenly than lowering it into hot liquid. Chicken is poached in a light stock, or in water with aromatics, and the liquid becomes a stock in its own right. Fruit such as pears and quinces is poached in a syrup, often with wine and spices. Milk, coconut milk and olive oil are also used: fish poached in oil at a low temperature, around 60 °C, has a soft, almost custard-like texture.

## The pan

A poaching pan should be wide rather than deep, so that the food lies in a single layer and needs no more liquid than will cover it. A deep frying pan or a sauté pan with a lid serves for eggs, fillets of fish and chicken breasts, and one that can go into the oven serves for shallow poaching as well. A saucepan holds pears or a whole chicken. The fish kettle, a long, narrow pan with a lifting rack, is made for poaching a whole fish and has no other use; it is worth buying only in a kitchen that poaches whole fish often, and a large fish can otherwise be cut in two, or poached in a roasting tin set over two burners. A thermometer is the more useful purchase, since the difference between a poach and a simmer is hard to see until the eye has learnt it.

## Method

1. Prepare the poaching liquid and bring it to a simmer, or, for a whole fish or a large piece of chicken, start the food in cold or warm liquid.
2. Add the food, making sure it is covered for deep poaching or that the liquid comes partway up for shallow poaching.
3. Lower the heat until the liquid is no longer bubbling. Its surface should tremble, with only an occasional bubble. A thermometer is useful until the appearance becomes familiar.
4. Cook until the food is just done, then lift it out with a slotted spoon or fish slice. For shallow poaching, keep the food warm while the liquid is reduced and finished as a sauce.
5. Poached chicken intended to be served cold may be left to cool in its liquid, where it stays moist.

## Eggs

Eggs are the exception to the rule of a still liquid. They are slipped into water at about 80 to 90 °C, rather hotter than for other foods, so that the white sets before it can spread, and they are ready in three to four minutes. The details, from the freshness of the egg to the vinegar in the water, are in the entry on poached eggs.

## Judging doneness

Fish is done when its flesh has turned from translucent to opaque and begins to separate into flakes under gentle pressure. Chicken breast is judged by the temperature at its centre. FSANZ advises cooking poultry to 75 °C at the centre; poaching it to a lower temperature and holding it there is safe only under the time-and-temperature rules of low-temperature cooking.

## Faults and their causes

Fish that breaks up, or chicken that is dry and stringy, has been cooked in liquid that was allowed to boil. Food that tastes of very little was poached in water with no seasoning or aromatics. Fruit that collapses was too ripe, or was cooked in water or thin syrup rather than a syrup heavy enough to firm it.`,
    sources: [
      { work: "pro-chef" },
      { work: "mcgee", where: "Chapter 4, Fish and Shellfish" },
      { work: "escoffier" },
      { work: "larousse", where: "Poaching" },
      { work: "fsanz" },
    ],
    suits: ["fish", "chicken-breast", "poached-eggs", "apples-and-pears", "stone-fruit"],
    related: ["poached-eggs", "boiling-and-simmering", "cooking-fish-through", "fish-stock", "beurre-blanc", "low-and-slow-and-sous-vide"],
    practice: [
      {
        name: "Poached chicken with ginger and spring onion",
        serves: 4,
        shows:
          "Deep poaching at its plainest. The breasts are held in liquid that trembles but does not bubble until their centres reach 75 °C, so that the outer layers are not driven far past the centre and the meat stays moist, and the liquid is left as a light stock.",
        ingredients: [
          "4 skinless chicken breasts, about 220 g each",
          "2 tsp salt",
          "30 g ginger, sliced",
          "3 spring onions, cut into lengths",
          "4 spring onions, finely sliced",
          "2 tbsp ginger, finely grated",
          "1/2 tsp salt",
          "60 ml peanut oil",
        ],
        steps: [
          "Put 2 litres of water in a wide saucepan with the 2 tsp of salt, the sliced ginger and the spring onion lengths, and bring it to a simmer for 5 minutes to flavour it.",
          "Lower the chicken into the liquid, which should cover it, and turn the heat down until the surface only trembles, with an occasional bubble, at about 80 °C. Keep it there, adjusting the heat as needed, for 20 to 30 minutes, until a thermometer in the thickest part of a breast reads 75 °C.",
          "Lift out the chicken and rest it for 5 minutes. Strain the liquid and keep it as a stock.",
          "For the sauce, put the sliced spring onion, the grated ginger and the 1/2 tsp of salt in a heatproof bowl. Heat the oil in a small pan until it shimmers, pour it over and stir.",
          "Slice the chicken across the grain and spoon the sauce over it. Serve with rice.",
        ],
      },
      {
        name: "Fish poached in white wine",
        serves: 4,
        shows:
          "Shallow poaching, in which the fish cooks partly in the liquid and partly in its steam under a paper lid, and the liquid, reduced and mounted with butter, becomes the sauce.",
        ingredients: [
          "4 white fish fillets, skinless, about 150 g each",
          "1/2 tsp salt",
          "80 g cold butter, diced",
          "2 French shallots, finely chopped",
          "125 ml dry white wine",
          "125 ml fish stock",
          "1 tbsp lemon juice",
          "1 tbsp chives, finely chopped",
        ],
        steps: [
          "Heat the oven to 180 °C (160 °C fan). Cut a round of baking paper to fit a wide, ovenproof frying pan and butter one side of it.",
          "Rub the base of the pan with 20 g of the butter and scatter the shallots over it. Season the fish with the salt and lay it on the shallots in a single layer. Pour in the wine and the stock, which should come about a third of the way up the fillets, and lay the paper on top, buttered side down.",
          "Bring the liquid to a bare simmer on the stove, then move the pan to the oven for 8 to 10 minutes, until the fish has turned opaque and just begins to flake under gentle pressure.",
          "Lift the fish onto a warm plate and cover it. Boil the liquid in the pan over a high heat until about 3 tablespoons remain.",
          "Take the pan off the heat and whisk in the remaining butter a few pieces at a time, returning the pan briefly to a low heat if the butter stops melting, but never letting the sauce boil. Add the lemon juice and the chives, taste for salt, and spoon the sauce over the fish.",
        ],
      },
    ],
  },
  {
    slug: "steaming",
    kind: "technique",
    name: "Steaming",
    summary: "Cooking food above boiling water in the steam it gives off, quickly and without the food touching the liquid.",
    body: `In steaming, food is held above a pan of boiling water, on a rack or in a basket, and cooked by the steam that rises from it. The food is not immersed, so it does not lose soluble flavour, colour and nutrients to the water as boiled food does, and it is not jostled, so delicate things such as fish fillets, dumplings and custards keep their shape. Steaming is one of the principal methods of Chinese cookery, and in Japanese cookery steamed dishes, *mushimono*, form a category of their own. In Western kitchens it is used chiefly for vegetables, fish and puddings.

## Why steam cooks fast

Steam at normal pressure is no hotter than boiling water, at 100 °C, yet it cooks surprisingly quickly. Turning water into steam takes a large amount of energy, about 2,260 kilojoules for every kilogram, with no rise in temperature. When the steam meets the cooler food it condenses back into water and releases all of that energy directly onto the surface. The film of condensation runs off and fresh steam takes its place. Steam therefore carries heat into food far faster than dry air of the same or even a much higher temperature: a hand can be put briefly into a 200 °C oven, but not into the steam above a boiling kettle.

The same efficiency has its drawbacks. Steam at atmospheric pressure cannot exceed 100 °C, so steamed food never browns, and it keeps cooking food fast once it is done, so that thin pieces of fish or vegetables can pass from cooked to overcooked within a minute.

## A short history

Steaming is oldest and most developed in China. Pottery steamers, a pot of water with a second vessel with a perforated base set over it, are found at Neolithic sites there, and the bronze *yan*, made on the same plan, was among the ritual vessels of the Shang and Zhou dynasties. The woven bamboo steamer came later and is now the commonest form. Steamed breads, dumplings and whole fish remain central to Chinese cooking, and *yum cha*, the Cantonese meal of tea with small dishes, many of them steamed, has long been established in Australian cities. Elsewhere, the cooks of North Africa steam couscous in the upper part of a *couscoussier* over the stew that will be served with it, and Mexican tamales are steamed in their husks. The English pudding steamed for hours in a covered basin, of which the Christmas pudding is one, came to Australia with British settlement.

## The steamer

The Chinese bamboo steamer is a round, lidded basket of woven bamboo, made to sit inside a wok above a few centimetres of boiling water; several baskets can be stacked so that different foods cook at once. The bamboo lid absorbs some of the condensation, so less water drips back onto the food than from a metal lid. Food is set on a plate inside the basket, or on a lining of baking paper or cabbage or banana leaves to stop it sticking. Metal steamers, either a perforated insert in a saucepan or a folding basket, serve the same purpose in Western kitchens. Combination ovens with a steam function hold steam at a controlled temperature, and some allow it to be set below 100 °C for fish and custards.

A bamboo steamer about 25 cm across sits comfortably in a wok of 35 cm, and holds a shallow plate or a small whole fish. Since the wok also serves for stir-frying, deep frying and smoking, the pair cover a good deal of cooking for little cupboard space. Bamboo is washed in hot water without detergent, which the fibres absorb, and dried completely before it is put away, or it grows mould. A folding metal basket costs little and suits vegetables in an ordinary saucepan. An electric steamer does nothing that a basket over a pan does not, and needs a cupboard of its own.

## Method

1. Bring a few centimetres of water to the boil in the base of the steamer or wok. The water must stay below the level of the food and must not boil dry, so a kettle of hot water should be kept at hand to top it up during long steaming.
2. Arrange the food in a single layer with space around it so that the steam can circulate. Pieces should be cut to a similar size so they cook evenly.
3. Set the basket over the boiling water and cover it closely. Keep the water at a steady, vigorous boil.
4. Cook until the food is done, opening the lid as little as possible, and lifting it away from the body so the escaping steam does not scald.
5. Remove the food promptly, since it continues to cook in the residual heat.

## En papillote

Food sealed in a parcel of baking paper or foil and cooked in a hot oven, *en papillote*, is steamed in its own moisture; the method has its own entry.

## Judging doneness and faults

Steamed vegetables are done when tender to the point of a knife but still bright; fish when its flesh has just turned opaque. Food that is watery and soft was steamed too long. Food that cooks unevenly was crowded, or cut to unequal sizes. A pudding or custard that is pitted with holes, or has a wet surface, was steamed at too fierce a heat or under a lid that dripped condensation onto it; Chinese cooks steam egg custards over a lower heat and often cover the dish itself.`,
    sources: [{ work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" }, { work: "pro-chef" }, { work: "young" }, { work: "tsuji" }],
    suits: ["fish", "shellfish", "green-beans", "asparagus", "brassicas", "chicken-breast"],
    related: ["en-papillote", "wok", "boiling-and-simmering", "cooking-fish-through", "water-in-cooking"],
    practice: [
      {
        name: "Steamed whole fish with ginger and spring onion",
        serves: 4,
        shows:
          "Steaming over a vigorous boil, where the condensing steam cooks a whole fish through in about ten minutes without moving it, and the flesh is judged at the bone because a minute too long dries it.",
        ingredients: [
          "1 whole snapper or barramundi, about 750 g, cleaned and scaled",
          "1/2 tsp salt",
          "20 g ginger, cut into fine matchsticks",
          "4 spring onions, cut into fine strips",
          "2 tbsp light soy sauce",
          "1 tbsp Shaoxing wine",
          "1 tsp sugar",
          "2 tbsp water",
          "3 tbsp peanut oil",
          "coriander sprigs, to serve",
        ],
        steps: [
          "Dry the fish and cut two or three slashes down to the bone on each side of its thickest part. Rub it with the salt and lay it on a heatproof plate that fits inside the steamer with a little room around it, with half the ginger underneath and in the cavity.",
          "Bring about 5 cm of water to a vigorous boil in a wok, set the steamer over it, put in the plate and cover. Steam over a high heat for 10 to 12 minutes, until the flesh at the thickest part has turned opaque right through to the backbone and comes away from it when pushed with a chopstick.",
          "Meanwhile warm the soy sauce, the wine, the sugar and the water in a small pan until the sugar has dissolved.",
          "Lift out the plate, taking care with the steam, and pour off the liquid that has collected around the fish. Scatter the spring onion and the remaining ginger over the fish.",
          "Heat the oil in a small pan until it just begins to smoke and pour it over the spring onion and ginger, which will sizzle. Pour the warm soy mixture around the fish and finish with the coriander.",
        ],
      },
      {
        name: "Steamed egg custard",
        serves: 2,
        shows:
          "The other end of the method's range. Egg sets at temperatures well below that of steam, so the custard is steamed over a gentle heat with its dish covered, and it comes out smooth instead of pitted with holes.",
        ingredients: ["3 eggs", "250 ml chicken stock, warm", "1/2 tsp salt", "1 tsp light soy sauce", "1 tsp sesame oil", "1 spring onion, thinly sliced"],
        steps: [
          "Beat the eggs gently with the salt, without making them foam, then stir in the stock, which should be warm, not hot. Strain the mixture through a fine sieve into a shallow heatproof bowl and lift off any bubbles from the surface with a spoon.",
          "Cover the bowl with a plate or a sheet of foil. Bring water to the boil in the base of a steamer or wok, then lower the heat so that it simmers steadily rather than boils hard.",
          "Steam the custard for 12 to 15 minutes, until it is set at the centre and trembles as a whole when the bowl is moved, like soft tofu. A thin skewer pushed into the centre should come out without liquid egg.",
          "Spoon the soy sauce and the sesame oil over the surface and scatter with the spring onion.",
        ],
      },
    ],
  },
  {
    slug: "stewing",
    kind: "technique",
    name: "Stewing",
    summary: "Cooking small pieces of meat or vegetables slowly while covered completely by a liquid that becomes the sauce.",
    body: `A stew is meat, and often vegetables, cut into pieces of a similar size and cooked slowly in a liquid that covers them, until the meat is tender and the liquid has become a sauce. Stewing is a close relative of braising and works on the same principle, the slow conversion of connective tissue to gelatine in moist heat. The two differ in scale. A braise is usually one large piece, or a few, with liquid coming partway up; a stew is small pieces submerged. The pieces cook more quickly than a whole cut, there is more liquid in proportion to the meat, and the dish is served as one mixture rather than as meat carved and sauced. Classical French cookery has many subdivisions of the stew, among them the *ragoût*, which is browned first, and the *fricassée* and *blanquette*, which are not; in Australian home cooking the word covers all of them, as well as the casserole, which is simply a stew cooked in the oven.

## A short history

The stew is as old as the cooking pot, and almost every cuisine has its own. The French *ragoût* takes its name from *ragoûter*, to revive the appetite. Hungarian *gulyás* was the dish of the cattle herders of the plains, cooked in a kettle over an open fire. Irish stew is made of mutton or lamb with potatoes and onions, none of them browned, and the potatoes break down to thicken the liquid. The North African tagine is named for the conical earthenware pot it is cooked in, and many of the dishes of India and South-East Asia called curries in English are stews of meat or vegetables in a spiced sauce. The casserole, too, takes its name from its pot, the French word for a cooking pan.

## Choosing and cutting the meat

The cuts for stewing are those for braising, listed in that entry: beef chuck, blade and shin (gravy beef), lamb shoulder and neck, pork shoulder. Lean cuts such as topside or rump contain too little collagen to become tender and only dry out. Meat sold as "diced beef" or "stewing steak" is often a mixture of trimmings from several muscles, which cook at different rates; buying a whole piece of chuck or shin and cutting it at home gives more even results. Pieces of about 4 to 5 cm suit most stews. Smaller pieces cook faster but dry out more readily and are easily shredded, and larger pieces keep more moisture. Allow about 200 to 250 g of boneless meat for each person, at the lower end when the stew also carries potatoes or beans.

## The pot

The pot for a stew is the pot for a braise, described under braising and the Dutch oven: heavy, closely lidded, and able to go from the stove into the oven. A stew wants one that is deeper in proportion, since the pieces are covered by the liquid, and a pot of five to six litres holds a stew of 1 to 1.5 kg of meat with its vegetables. A wide base shortens the browning, since more pieces fit in each batch. On the stove, the lowest setting of a domestic burner is often still too fierce to hold a bare simmer, and a stew left there may catch on the base; an oven at 140 to 160 °C holds it more evenly.

## Browning

For a brown stew the meat is seared first, as for a braise. Small pieces have a great deal of surface and release a lot of moisture, so they are browned in batches in a hot, heavy pot with space between them, or they stew grey in their own juice. López-Alt browns the meat as whole steaks and cuts it up afterward, which gives the pot its fond with less moisture lost from the pieces themselves. Flouring the meat before browning helps thicken the sauce but browns the flour more than the meat, and the flour can scorch on the base of the pot. For a white stew, such as a blanquette, the meat is not browned at all, and may be blanched instead to remove the scum that would cloud the sauce.

## The liquid

Stock, wine, beer, tomatoes or water, alone or in combination, form the liquid. Enough is added to cover the pieces, but no more, since every extra cupful dilutes the sauce and will need to be reduced at the end. A stock rich in gelatine gives the sauce body. The liquid may be thickened at the outset with flour, at the end with a roux or *beurre manié*, or simply by reduction.

## Method

1. Trim the meat of large lumps of fat and silverskin, cut it into even pieces, dry it and season it with salt.
2. Brown the meat in batches in a little fat in a heavy pot, and set it aside.
3. Soften the aromatic vegetables in the same pot, add any paste or spices, and deglaze with the first of the liquid, scraping up the fond.
4. Return the meat and any juices, and add liquid to just cover it.
5. Bring to a bare simmer, cover, and cook on a low heat or in an oven at about 140 to 160 °C until the meat is tender, usually one and a half to three hours depending on the cut and the size of the pieces.
6. Add vegetables that need less time, such as potatoes or carrots, part-way through so that they are done with the meat rather than before it.
7. Skim the fat, adjust the thickness of the sauce by reducing or thickening, and season.

## Judging doneness and faults

A stew is done when a piece of meat yields easily to a fork and can be cut with a spoon. Like a braise, it is better made a day ahead, when the fat can be lifted from the chilled surface. Tough meat has not cooked long enough or has been boiled; dry, stringy meat has been cooked too hot or too long, or was a lean cut. A watery sauce had too much liquid or was not reduced, and a pale, flat one was not browned well. Vegetables that have collapsed into the sauce were added too early.`,
    sources: [{ work: "pro-chef" }, { work: "river-cottage" }, { work: "food-lab" }, { work: "escoffier" }, { work: "larousse", where: "Ragoût" }],
    suits: ["beef-chuck", "beef-shin", "lamb-shoulder", "lamb-neck", "pork-shoulder"],
    related: ["braising", "slow-cooking-tough-cuts", "searing", "dutch-oven", "slow-cooker", "thickening-a-sauce"],
    practice: [
      {
        name: "Navarin of lamb",
        serves: 6,
        shows:
          "A brown stew whose vegetables go in at stages. The lamb is browned in batches, floured and stewed until nearly tender, the potatoes and carrots are added for the last part of the cooking and the peas for the last few minutes, so that each is done as the meat is.",
        ingredients: [
          "1.2 kg boneless lamb shoulder, cut into 4 cm pieces",
          "2 tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "2 cloves garlic, crushed",
          "1 tbsp tomato paste",
          "2 tbsp plain flour",
          "125 ml dry white wine",
          "750 ml chicken stock",
          "2 bay leaves",
          "4 sprigs thyme",
          "500 g small waxy potatoes, halved",
          "3 carrots, cut into 3 cm pieces",
          "150 g frozen peas",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Heat the oven to 160 °C (140 °C fan). Trim the lamb of thick fat, dry it and season it with the salt.",
          "Heat the oil in a heavy ovenproof pot over a medium-high heat and brown the lamb in three batches, with space between the pieces, about 6 minutes a batch. Lift each batch out as it is done.",
          "Lower the heat to medium and cook the onion in the fat left in the pot for about 8 minutes, until soft and golden. Add the garlic and the tomato paste and stir for a minute.",
          "Return the lamb and its juices, sprinkle the flour over and stir for 2 minutes, until the flour has coated the meat and no dry patches remain.",
          "Pour in the wine and scrape up the browned residue from the base, then add the stock, the bay and the thyme. The liquid should just cover the meat; add water if it does not.",
          "Bring to a bare simmer, cover and cook in the oven for 1 hour.",
          "Add the potatoes and the carrots, pushing them under the liquid, cover again and cook for 45 minutes to 1 hour more, until the lamb yields easily to a fork and the potatoes are tender.",
          "Skim the fat from the surface. If the sauce is thin, simmer it uncovered on the stove for a few minutes until it coats a spoon. Stir in the peas and cook for 3 minutes, then taste for salt and finish with the parsley.",
        ],
      },
      {
        name: "Chicken fricassée",
        serves: 4,
        shows:
          "A white stew of a meat that is tender to begin with. The chicken is not browned, so the sauce stays pale, and it needs only about half an hour in the liquid, the time to cook it through, rather than the hours a shoulder or a shin requires.",
        ingredients: [
          "1 kg skinless chicken thigh fillets, halved",
          "1 tsp salt",
          "40 g butter",
          "1 brown onion, finely diced",
          "250 g button mushrooms, quartered",
          "2 tbsp plain flour",
          "125 ml dry white wine",
          "375 ml chicken stock",
          "3 sprigs thyme",
          "125 ml pouring cream",
          "1 tbsp lemon juice",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Season the chicken with the salt. Melt half the butter in a wide, heavy pan with a lid over a medium heat. Cook the chicken for 4 to 5 minutes, turning it, until the outside has turned white all over; lower the heat if it begins to colour. Lift it out.",
          "Add the remaining butter and the onion and cook gently for 6 to 8 minutes, until soft and translucent but not coloured. Add the mushrooms and cook for 3 to 4 minutes more.",
          "Stir in the flour and cook for a minute without letting it colour. Add the wine, stirring, then the stock and the thyme, and bring to a simmer, stirring until the liquid thickens slightly.",
          "Return the chicken and its juices. Cover and cook at a bare simmer for 25 to 30 minutes, until the chicken is tender and a thermometer in the thickest piece reads 75 °C.",
          "Lift out the chicken. Add the cream and simmer the sauce uncovered for about 5 minutes, until it coats a spoon. Add the lemon juice, taste for salt, return the chicken to heat through, and finish with the parsley.",
        ],
      },
    ],
  },
  {
    slug: "low-and-slow-and-sous-vide",
    kind: "technique",
    name: "Low and slow, and sous vide",
    summary:
      "Cooking at temperatures close to the desired final temperature of the food, in a low oven or a controlled water bath, for precise and even doneness.",
    body: `Conventional cooking applies heat well above the temperature the food is meant to reach. An oven at 200 °C roasts a joint whose centre should end at 55 °C, and a pan at 230 °C sears a steak meant to be medium-rare. The outside of the food overshoots its target while the inside catches up, and the cook must judge the moment to stop. Low-temperature cooking narrows or removes that gap. The food is cooked in surroundings held at, or only a little above, the temperature its centre should reach, so that it is done evenly from edge to centre and, within limits, cannot overcook however long it is left.

## The low oven

The simplest form is a domestic oven set as low as it will hold, commonly between about 80 and 120 °C. A roast or a thick steak cooked in this way comes out the same colour almost to the surface, with no band of grey, overcooked meat beneath it, and it loses less juice. A low oven does not brown the meat, so it is usually seared at the end, the sequence known as the reverse sear. Tough cuts such as brisket and short rib, held for many hours at the low end of the braising range, also become tender without passing through the drying temperatures of a simmer. Domestic ovens cycle above and below their set point and are often inaccurate at their lowest settings, so a probe thermometer in the food is the more reliable guide.

## Sous vide

*Sous vide*, French for "under vacuum", is cooking in a water bath held at a precise temperature, usually by an immersion circulator, a device that clips to a pot and heats and circulates the water. The food is sealed in a plastic bag, either vacuum-packed or with the air pressed out, so that it is in close contact with the water and does not lose flavour or moisture to it. Water conducts heat far better than air, and a bath holds its temperature to within a fraction of a degree, so food in it reaches the temperature of the bath throughout and stays there.

The method separates two things that conventional cooking runs together. Temperature decides doneness, so a steak held at 55 °C is medium-rare from edge to edge whether it has been in the bath for one hour or three. Time decides the slower changes, notably the softening of collagen and the destruction of bacteria. *Modernist Cuisine* sets out tables of both for the common foods.

## Time, temperature and pasteurisation

Bacteria are not killed at a single temperature. They die at a rate that increases with temperature, so that a given reduction in their numbers can be reached by a short time at a high temperature or a longer time at a lower one. FSANZ advises home cooks to take poultry, mince, sausages and stuffed meats to 75 °C at the centre, where the common pathogens die almost at once. Guidance for food businesses works instead from a benchmark of 70 °C held for two minutes, and accepts lower temperatures held for longer as equivalent; the British Food Standards Agency's table, for example, gives 60 °C for 45 minutes and 65 °C for 10 minutes. Sous vide tables rest on the same principle. The holding time counts from the moment the centre reaches the bath temperature, so it depends on the thickness of the piece, and is taken from published tables rather than estimated. Below about 55 °C the time required becomes impractically long, and FSANZ's guidance to food businesses gives 55 °C as the minimum temperature for a sous vide bath. Food cooked lower, such as rare beef or fish at 45 to 50 °C, is not pasteurised and should be treated as lightly cooked.

## A short history

Cooking in a sealed bag in water grew out of the vacuum packing the food industry took up in the 1960s. In 1974 Georges Pralus, working for the Troisgros restaurant in Roanne, found that foie gras cooked sealed in plastic lost much less of its fat and kept its shape better than when cooked by the usual methods. Bruno Goussault, a food scientist, did much of the early work on the temperatures and times for cooking meat in this way, and later trained many chefs in the method. Until the 2000s it remained largely a technique of restaurants and food manufacturers, which could afford laboratory circulators and commercial vacuum sealers. Thomas Keller's *Under Pressure* (2008) brought it to wider notice, and inexpensive immersion circulators for home kitchens followed in the early 2010s.

## The equipment

An immersion circulator clips to the side of any deep pot or plastic tub, heats the water and keeps it moving, so that the temperature is the same throughout. A lid, or a sheet of cling film over the container, slows evaporation on long cooks, which otherwise lowers the water and can leave the food uncovered. A vacuum sealer gives the closest contact between bag and food and suits food that is to be stored afterwards, but it is not necessary, since a zip-lock freezer bag lowered into the water to press out the air serves for most cooking, with a clip or a weight to keep it under. For the low oven, the useful tools are a probe thermometer on a lead, which reads the centre of the food without the door being opened, and an oven thermometer, since a domestic oven at its lowest settings can be well away from its dial.

## Safety

Low-temperature cooking calls for more care than conventional cooking, because the food spends longer at temperatures near the top of the range in which bacteria grow, the danger zone of 5 to 60 °C. Food should go into a bath already at temperature, and a bath should not be allowed to sit for hours at temperatures below 55 °C. Cooking at low temperatures does not destroy the spores of *Clostridium botulinum* and some other bacteria, which survive pasteurisation and can grow without air in a sealed bag. Food cooked sous vide and not eaten at once should therefore be chilled quickly in its bag in iced water, kept at 5 °C or below and eaten within a few days, or frozen. Fish, and food for people who are pregnant, elderly or immunocompromised, call for particular caution. Bags should be food-grade and rated for the temperature; most sold for sous vide are made of polyethylene and are stable at cooking temperatures.

## Method

1. Season the food and seal it in a bag, removing as much air as possible, either with a vacuum sealer or by lowering a zip-lock bag into the water so that the pressure pushes the air out before sealing.
2. Heat the bath to the chosen temperature before the food goes in.
3. Submerge the bag fully, clipping it to the side or weighting it if it floats, and cook for at least the time the table gives for its thickness, or for the longer time a tough cut needs to soften.
4. Remove the food, dry its surface thoroughly, and sear it briefly in a very hot pan or with a blowtorch to brown it.
5. If the food is to be kept, chill it in its bag in iced water, then refrigerate or freeze it.

## Faults and their causes

Meat with a grey, overcooked band below the crust was seared too long, or was not dried before searing. Meat with a soft, mushy texture was held far too long at a temperature high enough for its enzymes or collagen to keep working. A bag that floats has air in it, or the food has released gas; food in a floating bag cooks unevenly. Fish cooked sous vide can become pasty when held too long, and is generally cooked for the shortest time that heats it through.`,
    sources: [
      { work: "modernist", where: "Volume 2, Cooking Sous Vide" },
      { work: "food-lab" },
      { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" },
      { work: "fsanz" },
    ],
    suits: ["beef-striploin", "beef-tenderloin", "beef-rib", "beef-short-rib", "chicken-breast", "pork-belly"],
    related: ["reverse-searing", "thermometers", "the-temperature-danger-zone", "safe-internal-temperatures", "proteins-and-heat"],
    practice: [
      {
        name: "Sous vide porterhouse steak",
        serves: 2,
        shows:
          "Temperature decides doneness. Held at 55 °C, the steak is medium-rare from edge to edge whether it has been in the bath for one and a half hours or three, and the sear at the end adds the crust and nothing more.",
        ingredients: ["2 porterhouse steaks, about 3 cm thick", "1 tsp salt", "black pepper, to taste", "1 tbsp vegetable oil", "20 g butter"],
        steps: [
          "Heat the water bath to 55 °C.",
          "Season the steaks with the salt and pepper and seal each in a bag, either with a vacuum sealer or by lowering the open bag into the water so that the water presses the air out before the bag is closed.",
          "Put the bags into the bath once it has reached temperature, making sure the steaks are fully submerged, and cook for 1½ to 3 hours.",
          "Lift out the steaks and dry them very thoroughly with paper towel.",
          "Heat the oil in a heavy frying pan over a high heat until it begins to smoke. Sear the steaks for about 45 seconds a side, adding the butter for the last turn, until deeply browned. Serve at once; the steaks need no resting, since the centre is no hotter than the rest of the meat.",
        ],
      },
      {
        name: "Sous vide chicken breast",
        serves: 4,
        shows:
          "Time standing in for temperature. FSANZ advises home cooks to take poultry to 75 °C; this recipe relies instead on the equivalent given above, 65 °C held for 10 minutes at the centre, and the breast stays moister for it. The two hours allow the centre to come up to the temperature of the bath and then hold it.",
        ingredients: ["4 skinless chicken breasts, about 220 g each", "1 tsp salt", "4 sprigs thyme", "1 tbsp olive oil"],
        steps: [
          "Heat the water bath to 65 °C.",
          "Season the chicken with the salt and seal the breasts in a single layer, in one or two bags, with the thyme, pressing out as much air as possible.",
          "Put the bags into the bath once it has reached 65 °C, fully submerged, and cook for 2 hours. The time allows for breasts no more than about 3 cm thick at their thickest; thicker pieces need longer, taken from a published table.",
          "Serve the chicken at once, or dry it well and sear it in the oil in a very hot pan for about a minute a side to brown it.",
          "Chicken that is not to be eaten at once is chilled in its bag in iced water until cold through, about 30 minutes, then refrigerated at 5 °C or below and eaten within two days.",
        ],
      },
    ],
  },
  {
    slug: "smoking",
    kind: "technique",
    name: "Smoking",
    summary: "Flavouring and often cooking food in the smoke of smouldering wood, hot enough to cook it or cool enough to leave it raw.",
    body: `Smoking exposes food to the smoke from wood that is burning slowly, with too little air for a clear flame. It began as a means of preservation: smoke deposits compounds on the food that slow the growth of bacteria and the oxidation of fat, and the drying that goes with it removes water that microbes need. Today salt and refrigeration do the preserving, and smoking is valued for flavour and colour. Two distinct methods share the name. Hot smoking cooks the food as it flavours it, while cold smoking flavours food that remains, in effect, raw.

## What smoke is

When wood is heated, its three main components break down at different temperatures. Cellulose and hemicellulose produce sweet, caramel-like and fruity compounds, and lignin, the material that binds the wood, produces the phenols, among them guaiacol and syringol, that give smoke its characteristic smell and much of its preservative effect. The most pleasant smoke comes from wood smouldering at roughly 300 to 400 °C. Wood burning hotter, with a clear flame, produces little flavour; wood starved of air and burning too cool produces a thick white smoke that leaves the food bitter and sooty. The smoke wanted is thin and pale blue, sometimes barely visible.

Smoke also contains compounds that are harmful in quantity, including polycyclic aromatic hydrocarbons, which form in greater amounts at higher temperatures and in heavy, sooty smoke. Clean combustion and a moderate period of exposure keep them low, and drips of fat burning on coals add to them.

## Hot smoking

In hot smoking the food is cooked in the smoker at the same time as it takes on flavour. For American-style barbecue, which has become widespread in Australia, the cooking chamber is kept between about 105 and 135 °C, and large, tough cuts such as brisket, pork shoulder and beef short ribs are cooked for many hours until their collagen has dissolved, much as in a braise. Meathead Goldwyn recommends about 107 °C (225 °F) for cooking low and slow, and Aaron Franklin, in *Franklin Barbecue*, takes 135 °C (275 °F) as his reference point. A dark, firm crust called the bark forms from the rub, the smoke and the drying surface, and a pink layer known as the smoke ring forms just beneath it, where gases from the fire react with the meat's pigment. Fish such as salmon, trout and mullet is brined or salted and then hot-smoked at a gentler heat, with the chamber at about 50 to 80 °C, until it is cooked through and flakes. Hot-smoked food must reach the same safe internal temperatures as food cooked by any other method.

## Cold smoking

In cold smoking the food is held in smoke kept below about 30 °C, so that it is flavoured and dried but not cooked. Smoked salmon, bacon, many hams and some cheeses are cold-smoked. The smoke is produced away from the food, in a separate firebox or a smoulder tray of fine sawdust, and led to it through a cool chamber. Because the food never reaches a temperature that kills bacteria, and spends a long time at temperatures at which they grow, cold smoking is safe only for food that has first been cured with salt, often with nitrite, to the strength that controls them. It is the more demanding of the two methods and is best done in cool weather. FSANZ lists chilled, ready-to-eat smoked seafood among the foods that pregnant women and others at higher risk from *Listeria* should avoid; heated until steaming hot throughout, it is safe.

## A short history

Smoke was used to preserve meat and fish long before written records, usually together with salting and drying. Smoked fish was a staple of the coasts and rivers of northern Europe, among it the North Sea herring, cold-smoked as kippers or hot-smoked as buckling, and the salmon of Scotland and Scandinavia. Chinese cooks smoke duck over tea leaves, and on a small scale smoke food in a covered wok over a mixture of tea, rice and sugar. Barbecue took its name, through Spanish, from the *barbacoa*, a wooden frame on which the Taíno of the Caribbean cooked and dried food over a fire, and in the southern United States it developed into the regional styles of slow-smoked pork and beef. In Australia the barbecue long meant grilling over a hot fire, and the American method of smoking low and slow has become common only in recent decades.

## Woods in Australia

Only hardwoods are used, seasoned and free of bark, paint, treatment or glue; softwoods such as pine produce a resinous, sooty smoke. Native eucalypts are the traditional Australian choice. Ironbark and red gum burn hot and long and give a strong, clean smoke, and are often used as the fuel in an offset smoker or a barbecue. Fruitwoods, chiefly apple and cherry, give a milder, sweeter smoke that suits pork, poultry and fish. Hickory, pecan and mesquite, the woods of American barbecue, are sold in Australia as chips and chunks, hickory being strong and mesquite stronger still. Chips burn quickly and suit short smoking in a kettle barbecue or a stovetop smoker; chunks and split logs suit long cooking. Soaking chips in water delays their burning but mainly produces steam, and many cooks no longer do it.

## The smoker

A kettle barbecue with a lid is the most useful single piece of equipment for smoking at home, since it also grills and roasts. Set up for indirect heat, with the coals banked to one side and the food on the other and its vents mostly closed, it holds the temperatures of hot smoking for several hours, and a row of briquettes lit at one end and burning slowly around the edge of the grate, the arrangement known as the snake, extends that to a long cook. A bullet smoker, an upright drum with the fire at the base, a pan of water above it and the food above that, holds a low, steady heat with less attention. An offset smoker, with a firebox beside a horizontal cooking chamber, burns split wood and suits large quantities, but one made of thin steel loses heat quickly and is hard to hold at an even temperature. A pellet grill feeds compressed wood pellets to a burner under electronic control and holds its temperature with almost no attention, at the cost of a milder smoke.

Whichever is used, a thermometer with two probes, one for the air of the chamber at the level of the food and one for the centre of the meat, matters more than the smoker itself. The dial set into a lid reads the air at the top of the dome, which can be well away from the temperature at the grill. For fish and small pieces, a stovetop smoker, a lidded tray with a rack over a bed of fine wood chips, or a wok lined with foil, smokes on the stove in twenty minutes or so, under an extractor fan.

## Method for hot smoking

1. Season or brine the food in advance; a dry surface takes smoke better, so fish is often left uncovered in the refrigerator for a few hours to form a tacky skin, called a pellicle.
2. Light the fire and bring the smoker to its working temperature, adding wood so that it smoulders with a thin, pale smoke.
3. Put the food in the cooking chamber, away from direct heat, with space around it, and close the lid.
4. Hold the chamber temperature steady by adjusting the air vents, adding fuel and wood as needed. Opening the lid loses both heat and smoke.
5. Cook until the food reaches its target internal temperature, measured with a probe thermometer, or, for barbecue cuts, until a probe slides into the meat with little resistance.
6. Rest large cuts, wrapped, before carving.

## Faults and their causes

Food that is bitter and acrid, or coated in black, was smoked over a dirty, smouldering fire with thick white smoke, or was exposed to smoke for too long. Food with little smoke flavour had a wet surface, or the wood was burning too cleanly. A brisket whose internal temperature stalls for hours at about 65 to 75 °C is not at fault. Evaporation from its surface is cooling it as fast as the smoker heats it, and the temperature will resume rising, more quickly if the meat is wrapped in butcher's paper or foil.`,
    sources: [{ work: "modernist" }, { work: "goldwyn" }, { work: "food-lab" }, { work: "mcgee", where: "Chapter 3, Meat" }, { work: "fsanz" }],
    suits: ["beef-brisket", "beef-short-rib", "pork-shoulder", "pork-ribs", "salmon", "duck"],
    related: ["low-and-slow-and-sous-vide", "curing", "cured-meats", "grilling-and-barbecuing", "thermometers"],
    practice: [
      {
        name: "Hot-smoked salmon",
        serves: 6,
        shows:
          "Hot smoking at its gentlest. The fish is cured, dried until its surface is tacky enough to take the smoke, and cooked through in about an hour at a heat far below that of barbecue.",
        ingredients: [
          "1 kg salmon fillet, skin on, pin-boned",
          "60 g salt",
          "60 g brown sugar",
          "1 tsp coarsely ground black pepper",
          "2 cups apple wood chips",
        ],
        steps: [
          "Mix the salt, the sugar and the pepper. Lay the salmon skin side down in a dish, cover the flesh evenly with the mixture, and refrigerate it, covered, for 4 hours.",
          "Rinse off the cure under cold water and pat the fish dry. Set it on a rack over a tray and leave it uncovered in the refrigerator for 2 to 3 hours, until the surface is dry and slightly tacky.",
          "Set up a kettle barbecue for indirect heat with a small fire of about ten briquettes banked to one side. Wrap the wood chips in a parcel of foil pierced with a few holes and set it on the coals. Close the lid and adjust the vents to bring the chamber to about 70 to 80 °C, measured at the level of the grill.",
          "Lay the salmon skin side down on the grill on the side away from the coals and close the lid. Smoke it for 1 to 1½ hours, holding the temperature with the vents and a few more briquettes if it falls, until the thickest part is opaque throughout and flakes under gentle pressure.",
          "Serve it warm or cold. Covered and refrigerated, it is eaten within three days.",
        ],
      },
      {
        name: "Smoked pork shoulder",
        serves: 10,
        shows:
          "The long barbecue cook. The shoulder is held in smoke at a low heat until its collagen has dissolved, as in a braise, passing through the stall on the way, and the wrapping that carries it through the stall softens the crust a little in exchange.",
        ingredients: [
          "3.5 kg bone-in pork shoulder",
          "2 tbsp salt",
          "2 tbsp brown sugar",
          "1 tbsp sweet paprika",
          "1 tbsp coarsely ground black pepper",
          "4 chunks hickory or apple wood",
        ],
        steps: [
          "The day before, mix the salt, the sugar, the paprika and the pepper and rub them over the whole of the pork. Leave it uncovered on a rack in the refrigerator overnight.",
          "Bring a smoker, or a kettle barbecue set up for indirect heat, to 110 to 120 °C, measured at the level of the grill, and add two of the wood chunks to the coals.",
          "Put the pork on the grill fat side up, away from the direct heat, with a probe thermometer in the thickest part, clear of the bone, and close the lid. Add the remaining wood over the first 2 to 3 hours, and after that only the fuel needed to hold the temperature.",
          "After 5 to 6 hours the centre will reach about 65 to 75 °C and stall there. Once the crust is firm and dark, wrap the pork tightly in two layers of butcher's paper or foil and return it to the smoker.",
          "Cook until the centre reads about 95 °C and a probe slides into the meat with little resistance, 8 to 12 hours in all, depending on the size of the shoulder and the steadiness of the fire.",
          "Rest the pork in its wrapping for at least an hour, in an insulated cool box lined with towels. Unwrap it over a tray, pull the meat into pieces with two forks, discard the bone and any large pieces of fat, and toss the meat with the juices from the wrapping.",
        ],
      },
    ],
  },
  {
    slug: "sweat",
    kind: "term",
    name: "Sweat",
    summary: "To cook vegetables gently in a little fat until they soften and release their moisture without browning.",
    body: `To sweat vegetables is to cook them over a low heat in a small amount of fat, usually butter or oil, until they soften and turn translucent but take on no colour. The heat is kept low enough that the moisture they release evaporates slowly, and the vegetables stew in it rather than fry. A pinch of salt draws out moisture and hastens the process, and a lid, or a piece of baking paper laid on the surface, holds in steam and keeps the temperature from rising high enough to brown them.

Onions, leeks, celery, carrots and garlic are the vegetables most often sweated, as the base of a soup, a risotto, a stock or a white sauce, where browned flavours and colour would be out of place. Sweated onion is soft and sweet, and its harsh, sulphurous edge is gone. The term is distinguished from sautéing, in which the heat is higher and some browning is wanted, and from caramelising, in which onions are cooked much longer until deeply brown.`,
    sources: [{ work: "pro-chef" }, { work: "peterson" }],
    see: "sauteing",
  },
  {
    slug: "blanch",
    kind: "term",
    name: "Blanch",
    summary: "To cook food briefly in boiling water or steam, usually as a step before further cooking, freezing or serving cold.",
    body: `To blanch is to plunge food into a large pot of boiling water, and sometimes into steam, for a short time, usually from a few seconds to a few minutes, and then to lift it out. The word comes from the French *blanchir*, to whiten. It serves several distinct purposes. Green vegetables are blanched to cook them partly or fully while setting their colour bright, so that they can be finished quickly in a pan or served cold. Tomatoes and peaches are blanched for a few seconds to loosen their skins. Vegetables are blanched before freezing to inactivate the enzymes that would otherwise dull their colour and flavour in the freezer. Bones and some meats are blanched to draw out blood and impurities before a clear stock or a white stew is made, and bacon to remove some of its salt.

Blanching is effective only when the water returns to the boil quickly, which means using plenty of it, several litres to each half-kilogram of food, and adding the food in batches if necessary. Vegetables are usually blanched in well-salted water and then refreshed in iced water to stop the cooking.`,
    sources: [{ work: "pro-chef" }, { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" }],
    see: "boiling-and-simmering",
  },
  {
    slug: "refresh",
    kind: "term",
    name: "Refresh",
    summary: "To plunge just-cooked food into iced or very cold water to stop it cooking.",
    body: `To refresh, or shock, food is to transfer it from boiling water straight into a bowl of iced water, or under cold running water, so that the cooking stops at once. Without it, blanched vegetables continue to cook in their own retained heat as they sit, and green vegetables lose their bright colour as the chlorophyll in them is altered by heat and by the acids the vegetables release. Refreshed vegetables keep their colour and texture and can be held, drained, for reheating or dressing later, which is how professional kitchens prepare green vegetables ahead of service.

The water should be really cold, with plenty of ice, and the food left only until it is cold through, a minute or two for most vegetables; long soaking makes them waterlogged and leaches their flavour. Some cooks prefer to spread vegetables on a tray to cool instead, accepting some carryover cooking to avoid the loss of flavour. Pasta for a hot dish is not refreshed, since rinsing removes the surface starch that helps a sauce cling.`,
    sources: [{ work: "pro-chef" }, { work: "food-lab" }],
    see: "blanch",
  },
  {
    slug: "baste",
    kind: "term",
    name: "Baste",
    summary: "To spoon or brush fat or liquid over food while it cooks.",
    body: `To baste is to moisten food during cooking by spooning, brushing or pouring over it the fat or juices in which it is cooking, or a separate liquid such as melted butter or a marinade. It is most associated with roasting, where the fat and juices that collect in the tin are spooned over a joint or a bird at intervals.

The common belief that basting makes a roast juicier does not survive testing. Liquid on the surface does not penetrate the meat, and each opening of the oven lets heat escape and lengthens the cooking. What basting changes is the surface. Fat spooned over a roast helps it brown evenly and adds flavour, while a watery liquid cools the surface by evaporation and slows browning. In pan cooking, the French technique of *arroser*, tilting the pan and repeatedly spooning foaming butter, often with garlic and thyme, over a steak or a fillet of fish, cooks the upper side as the lower one browns and flavours the crust.`,
    sources: [{ work: "food-lab" }, { work: "pro-chef" }],
    see: "roasting",
  },
  {
    slug: "render",
    kind: "term",
    name: "Render",
    summary: "To melt fat out of meat or fatty tissue by slow, gentle heat.",
    body: `To render is to heat fatty meat or fat tissue slowly, so that the solid fat melts and runs out, leaving the remaining tissue crisp. The term is used in two related ways. In cooking a piece of meat, it describes the gradual melting of the fat beneath the skin of a duck breast, the fat cap of a pork belly or the fat in bacon and pancetta, which leaves the skin or the meat crisp and the pan holding the liquid fat. In preparing fats, it describes cooking down pieces of pork fat, beef suet or chicken skin, usually with a little water, until the clear fat has separated and the remaining solids, the cracklings, have browned; the fat is then strained and kept as lard, dripping or schmaltz.

The heat must be low at first. Fat sits in a network of connective tissue that must be heated through before it releases what it holds, and too high a heat browns and toughens the outside while much of the fat remains. For a duck breast, the skin is often scored and the breast started skin side down in a cold pan, which is then heated gently.`,
    sources: [{ work: "pro-chef" }, { work: "river-cottage" }, { work: "larousse" }],
    see: "duck",
  },
  {
    slug: "reduce",
    kind: "term",
    name: "Reduce",
    summary: "To boil or simmer a liquid uncovered so that water evaporates and the liquid becomes more concentrated and thicker.",
    body: `To reduce a liquid is to cook it uncovered so that part of its water evaporates, concentrating its flavour and, where it contains gelatine, sugar or starch, thickening it. Reduction is the oldest and simplest way of finishing a sauce. A stock reduced to a tenth or less of its volume becomes a glace, thick enough to set firm when cold, and a pan sauce or braising liquid is reduced until it coats a spoon. Recipes may call for a liquid to be reduced by half, or to a stated volume, or *à sec*, until almost dry, as is done with wine and shallots at the start of a beurre blanc.

Reduction is faster in a wide, shallow pan, which exposes more surface. Because water is what evaporates, everything else is concentrated, including salt, so a liquid to be reduced is seasoned only at the end. A gentle simmer keeps a stock clear as it reduces; a hard boil, which reduces faster, suits a liquid that is already clear or will be strained. Long reduction can dull the fresh aromas of wine or stock, so some cooks prefer a short reduction combined with another means of thickening.`,
    sources: [{ work: "peterson" }, { work: "pro-chef" }, { work: "mcgee", where: "Chapter 11, Sauces" }],
    see: "thickening-a-sauce",
  },
  {
    slug: "nappe",
    kind: "term",
    name: "Nappe",
    summary: "The consistency of a sauce thick enough to coat the back of a spoon evenly.",
    body: `*Nappe*, from the French *napper*, to coat, describes a sauce or custard that has reached the consistency at which it coats the back of a spoon in an even, opaque film. The usual test is to dip a wooden or metal spoon into the sauce, lift it out, and draw a finger across the coated back. If the line holds clean and the sauce does not run back across it, the sauce is *à la nappe*. A sauce thinner than this runs off the food on the plate; one much thicker sits on it in a heavy layer.

The test is used for sauces thickened by reduction, by a roux or by a starch, and above all for custards thickened with egg yolk, such as crème anglaise, which reach the stage at about 80 °C and curdle a few degrees above it. The verb *napper* is also used, as in English "to nap", for the act of spooning a sauce over food so that it is evenly covered.`,
    sources: [{ work: "pro-chef" }, { work: "peterson" }, { work: "larousse" }],
    see: "custards",
  },
];
