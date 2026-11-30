import type { Entry } from "../entry";

export const methodsMoist: readonly Entry[] = [
  {
    slug: "boiling-and-simmering",
    kind: "technique",
    name: "Boiling and simmering",
    summary: "Cooking food submerged in water or stock, at a full boil of 100 °C or at a simmer a little below it.",
    body: `Boiling and simmering cook food submerged in water, stock or another largely watery liquid. A pot of water cannot rise above its boiling point, which is 100 °C at sea level, so food cooked in it is never exposed to the temperatures at which surfaces scorch and brown. Within that ceiling, however, there is a wide range of heat, and the difference between a liquid that barely moves and one at a rolling boil decides whether a piece of chicken is succulent or dry, a stock clear or cloudy, and a potato whole or broken.

## The stages of heated water

Water passes through recognisable stages as it is heated, and cooks have long judged its temperature by its appearance. The figures below are those generally given in professional texts; they are approximate, and depend on the depth of the pot, the vigour of the burner and what is dissolved in the liquid.

At about 70 to 80 °C the surface begins to move slightly, a condition sometimes called a shiver or a tremble, and small bubbles form on the base and sides of the pot without rising. This is the range used for poaching. Between about 85 and 95 °C, small bubbles detach from the base and rise steadily but gently, breaking the surface here and there. This is a simmer; some texts distinguish a slow simmer at the lower end, in which a bubble rises only occasionally, from a full simmer at the upper. At 100 °C the water boils: large bubbles of steam form throughout the liquid and break the surface continuously, and the whole body of water churns. Once it has reached this point, turning up the heat does not make the water hotter; the extra energy only turns more of it to steam. A rolling boil is one so vigorous that stirring does not interrupt it.

The boiling point falls with altitude, by roughly 1 °C for every 300 metres, so at 2,000 metres, a little below the summit of Mount Kosciuszko, water boils at about 93 °C. Dissolved salt raises the boiling point, but at the concentrations used for cooking the effect is a fraction of a degree and of no practical consequence.

## What each suits

A full boil suits foods that need to be cooked quickly and are not harmed by agitation. Pasta and green vegetables are boiled in a large volume of well-salted water so that the temperature recovers quickly after they are added, the pasta does not stick, and the vegetables cook through before their colour dulls. Dried legumes are boiled hard for the first ten minutes or so when the variety contains lectins, as red kidney beans do, and then simmered.

A simmer suits almost everything that cooks for longer. Stocks are simmered, not boiled, because the turbulence of a boil breaks fat and coagulated protein into fine particles and holds them in suspension, clouding the liquid and dulling its flavour. Meat cooked in liquid, as in a stew, a corned silverside or a *pot-au-feu*, is simmered or held below a simmer, since a boiling liquid drives the interior of the meat toward 100 °C and squeezes moisture from its fibres. Potatoes and other starchy roots are started in cold water and brought to a simmer, so that the outside does not turn to mush before the centre has softened; a hard boil also knocks pieces against one another and breaks them. Rice cooked by absorption, grains and many soups are simmered for the same reasons of evenness and control.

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

A cloudy, greasy stock has been boiled. Pasta that is gummy and stuck together was cooked in too little water, or the water returned to the boil too slowly after it went in. Vegetables that are olive-drab rather than green were cooked too long, or covered so that their volatile acids were held in the pot; they are better boiled uncovered and briefly, then drained or refreshed in cold water. Potatoes that are broken outside and hard within were put into boiling water or boiled too hard. Meat that is tough and stringy after long cooking in liquid has generally been boiled rather than simmered.`,
    sources: [{ work: "pro-chef" }, { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" }, { work: "food-lab" }],
    suits: ["pasta", "green-beans", "peas", "potatoes-waxy-and-floury", "legumes", "stock"],
    related: ["water-in-cooking", "poaching", "blanch", "cooking-pasta", "stock"],
  },
  {
    slug: "poaching",
    kind: "technique",
    name: "Poaching",
    summary: "Cooking delicate food gently in liquid held below a simmer, at about 70 to 85 °C.",
    body: `Poaching cooks food in a liquid that is hot but not bubbling, generally between about 70 and 85 °C, where the surface moves only slightly and small bubbles cling to the base of the pan. The method is reserved for foods that are tender to begin with and are easily toughened or broken: eggs, fish, chicken breast, and fruit. Because the liquid is well below the boil, the outside of the food is not driven far past the temperature of its centre, the proteins set without contracting hard, and the food is not knocked about by the movement of the liquid.

## Why it works

The proteins of fish, chicken and egg begin to set between about 55 and 70 °C, and they shrink and expel moisture progressively as the temperature rises beyond that. In a boiling liquid the surface of a chicken breast reaches 100 °C long before its centre is cooked, and the outer layers become dry and fibrous. In a poaching liquid the difference between surface and centre is much smaller, and the meat comes out moist and evenly cooked. The gentle movement of the liquid also matters for fragile foods: a fillet of fish or a shelled egg holds together in a still liquid where a rolling boil would tear it apart.

## Deep and shallow poaching

Professional texts distinguish two forms. In deep poaching, also called submersion poaching, the food is covered completely by the liquid, as for whole fish, chicken, eggs and fruit. In shallow poaching the food, usually portions of fish or chicken breast, is set in a buttered pan on a bed of chopped shallots or other aromatics, with liquid such as fish stock and white wine coming only partway up its sides. The pan is covered with a sheet of buttered paper, known as a *cartouche*, and the food cooks partly in the liquid and partly in the steam it gives off, either on the stove or in a moderate oven. The liquid, the *cuisson*, is then reduced and finished with butter or cream as a sauce, so that shallow poaching produces its own sauce in a way deep poaching does not.

## The liquid

Fish is classically poached in a *court bouillon*, a short-cooked broth of water with an acid, such as white wine, wine vinegar or lemon juice, aromatic vegetables (onion, carrot, celery), herbs and peppercorns, simmered for about twenty to thirty minutes before use. The acid firms the flesh slightly and helps it stay white, and the aromatics flavour it. For a whole fish the court bouillon is usually cooled first and the fish brought up to heat in it, which cooks it more evenly than lowering it into hot liquid. Chicken is poached in a light stock, or in water with aromatics, and the liquid becomes a stock in its own right. Fruit such as pears and quinces is poached in a syrup, often with wine and spices. Milk, coconut milk and olive oil are also used: fish poached in oil at a low temperature, around 60 °C, has a soft, almost custard-like texture.

## Method

1. Prepare the poaching liquid and bring it to a simmer, or, for a whole fish or a large piece of chicken, start the food in cold or warm liquid.
2. Add the food, making sure it is covered for deep poaching or that the liquid comes partway up for shallow poaching.
3. Lower the heat until the liquid is no longer bubbling. Its surface should tremble, with only an occasional bubble. A thermometer is useful until the appearance becomes familiar.
4. Cook until the food is just done, then lift it out with a slotted spoon or fish slice. For shallow poaching, keep the food warm while the liquid is reduced and finished as a sauce.
5. Poached chicken intended to be served cold may be left to cool in its liquid, where it stays moist.

## Eggs

A poached egg is cooked by sliding a shelled egg into water at about 80 to 90 °C, rather hotter than for other foods, so that the white sets before it can spread. The freshest eggs poach best, because their thick white holds together around the yolk; as an egg ages its white thins and runs into wisps. A little vinegar in the water helps the white coagulate faster, though it can be tasted, and draining the egg briefly in a fine sieve before poaching removes the thinnest part of the white. The egg is ready in about three to four minutes, when the white is set and the yolk is still liquid.

## Judging doneness

Fish is done when its flesh has turned from translucent to opaque and begins to separate into flakes under gentle pressure. Chicken breast is judged by temperature at its centre. FSANZ advises cooking poultry until it reaches 75 °C at the centre; some cooks poach breast to a lower temperature and hold it there, which is a matter for the method of low-temperature cooking and its own rules of time and temperature.

## Faults and their causes

Fish that breaks up, or chicken that is dry and stringy, has been cooked in liquid that was allowed to boil. Food that tastes of very little was poached in water with no seasoning or aromatics. Poached eggs with ragged, spreading whites are not fresh, or were dropped into water that was too cool or was boiling hard.`,
    sources: [{ work: "pro-chef" }, { work: "mcgee", where: "Chapter 4, Fish and Shellfish" }, { work: "escoffier" }, { work: "fsanz" }],
    suits: ["fish", "chicken", "the-egg", "apples-and-pears", "stone-fruit"],
    related: ["poached-eggs", "boiling-and-simmering", "cooking-fish-through", "fish-stock", "low-and-slow-and-sous-vide"],
  },
  {
    slug: "steaming",
    kind: "technique",
    name: "Steaming",
    summary: "Cooking food above boiling water in the steam it gives off, quickly and without the food touching the liquid.",
    body: `In steaming, food is held above a pan of boiling water, on a rack or in a basket, and cooked by the steam that rises from it. The food is not immersed, so it does not lose soluble flavour, colour and nutrients to the water as boiled food does, and it is not jostled, so delicate things such as fish fillets, dumplings and custards keep their shape. Steaming is one of the principal methods of Chinese cookery, and in Japanese cookery steamed dishes, *mushimono*, form a category of their own. In Western kitchens it is used chiefly for vegetables, fish and puddings.

## Why steam cooks fast

Steam at normal pressure is no hotter than boiling water, at 100 °C, yet it cooks surprisingly quickly. The reason lies in what happens when it touches the cooler food. To turn water into steam requires a large amount of energy, about 2,260 kilojoules for every kilogram, without any rise in temperature. When the steam meets the food it condenses back into water and gives up all that energy at once, directly onto the surface. A film of condensation forms and runs off, and fresh steam takes its place. McGee points out that this makes steam a more efficient conveyor of heat than hot air at the same or even a much higher temperature, which is why a hand held briefly in a 200 °C oven is unharmed but one held in the steam above a kettle is scalded.

The efficiency of steam has a corresponding drawback. It heats the surface of the food quickly and evenly, but it cannot exceed 100 °C, so steamed food never browns. It also continues to cook food fast once it is done, and thin pieces of fish or vegetables can pass from cooked to overcooked within a minute.

## Equipment

The Chinese bamboo steamer is a round, lidded basket of woven bamboo, made to sit inside a wok above a few centimetres of boiling water; several baskets can be stacked so that different foods cook at once. The bamboo lid absorbs some of the condensation, so less water drips back onto the food than from a metal lid. Food is set on a plate inside the basket, or on a lining of baking paper or cabbage or banana leaves to stop it sticking. Metal steamers, either a perforated insert in a saucepan or a folding basket, serve the same purpose in Western kitchens. Combination ovens with a steam function hold steam at a controlled temperature, and some allow it to be set below 100 °C for fish and custards.

## Method

1. Bring a few centimetres of water to the boil in the base of the steamer or wok. The water must stay below the level of the food and must not boil dry, so a kettle of hot water should be kept at hand to top it up during long steaming.
2. Arrange the food in a single layer with space around it so that the steam can circulate. Pieces should be cut to a similar size so they cook evenly.
3. Set the basket over the boiling water and cover it closely. Keep the water at a steady, vigorous boil.
4. Cook until the food is done, opening the lid as little as possible, and lifting it away from the body so the escaping steam does not scald.
5. Remove the food promptly, since it continues to cook in the residual heat.

## En papillote

Cooking *en papillote*, French for "in paper", is a form of steaming in which the food is sealed in a parcel of baking paper or foil with a little liquid, butter or oil, and aromatics, then cooked in a hot oven. The moisture from the food and liquid turns to steam within the parcel and cooks the contents, and the aromas are held in until the parcel is opened at the table. The method suits fillets of fish, chicken breast and thin vegetables; it has its own entry.

## Judging doneness and faults

Steamed vegetables are done when tender to the point of a knife but still bright; fish when its flesh has just turned opaque. Food that is watery and soft was steamed too long. Food that cooks unevenly was crowded, or cut to unequal sizes. A pudding or custard that is pitted with holes, or has a wet surface, was steamed at too fierce a heat or under a lid that dripped condensation onto it; Chinese cooks steam egg custards over a lower heat and often cover the dish itself.`,
    sources: [{ work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" }, { work: "pro-chef" }, { work: "young" }, { work: "tsuji" }],
    suits: ["fish", "shellfish", "green-beans", "asparagus", "brassicas", "chicken"],
    related: ["en-papillote", "wok", "boiling-and-simmering", "cooking-fish-through", "water-in-cooking"],
  },
  {
    slug: "stewing",
    kind: "technique",
    name: "Stewing",
    summary: "Cooking small pieces of meat or vegetables slowly while covered completely by a liquid that becomes the sauce.",
    body: `A stew is meat, and often vegetables, cut into pieces of a similar size and cooked slowly in a liquid that covers them, until the meat is tender and the liquid has become a sauce. Stewing is a close relative of braising and works on the same principle, the slow conversion of connective tissue to gelatine in moist heat. The two differ in proportion and in scale. A braise is usually a large piece, or a few large pieces, with liquid coming partway up; a stew is small pieces submerged. The pieces cook more quickly than a whole cut, the liquid is larger in proportion to the meat, and the dish is served as a single mixture rather than as meat carved and sauced. Classical French cookery has many subdivisions of the stew, among them the *ragoût*, which is browned first, and the *fricassée* and *blanquette*, which are not; in Australian home cooking the word covers all of them, as well as the casserole, which is simply a stew cooked in the oven.

## Choosing and cutting the meat

The cuts for stewing are the same as for braising: hard-working muscles rich in collagen, such as beef chuck, shin and blade, lamb shoulder and neck, and pork shoulder. Lean cuts such as topside or rump contain too little collagen to become tender and only dry out. Meat sold as "diced beef" or "stewing steak" is often a mixture of trimmings from several muscles, which cook at different rates; buying a whole piece of chuck or shin and cutting it at home gives more even results. Pieces of about 4 to 5 cm suit most stews. Smaller pieces cook faster but dry out more readily and are easily shredded, and larger pieces keep more moisture.

## Browning

For a brown stew the meat is seared first to develop the flavours of the Maillard reaction, which cannot form in a liquid at or below 100 °C. Small pieces have a great deal of surface, release a lot of moisture, and are easily crowded, so they must be browned in batches in a hot, heavy pot, with space between them. López-Alt suggests that browning only some of the meat, or browning it in larger pieces and cutting it afterward, gives nearly the flavour of full browning with less moisture lost from the meat. Flouring the meat before browning helps thicken the sauce but browns the flour more than the meat, and the flour can scorch on the base of the pot. For a white stew, such as a blanquette, the meat is not browned at all, and may be blanched instead to remove the scum that would cloud the sauce.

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

A stew is done when a piece of meat yields easily to a fork and can be cut with a spoon. It improves on standing, and most are better made a day ahead, when the fat can be lifted from the chilled surface. Tough meat has not cooked long enough or has been boiled; dry, stringy meat has been cooked too hot or too long, or was a lean cut. A watery sauce had too much liquid or was not reduced, and a pale, flat one was not browned well. Vegetables that have collapsed into the sauce were added too early.`,
    sources: [{ work: "pro-chef" }, { work: "river-cottage" }, { work: "food-lab" }, { work: "escoffier" }],
    suits: ["beef-chuck", "beef-shin", "beef-short-rib", "beef-brisket"],
    related: ["braising", "slow-cooking-tough-cuts", "searing", "fond", "dutch-oven"],
  },
  {
    slug: "low-and-slow-and-sous-vide",
    kind: "technique",
    name: "Low and slow, and sous vide",
    summary:
      "Cooking at temperatures close to the desired final temperature of the food, in a low oven or a controlled water bath, for precise and even doneness.",
    body: `Conventional cooking applies heat well above the temperature the food is meant to reach. An oven at 200 °C roasts a joint whose centre should end at 55 °C, and a pan at 230 °C sears a steak meant to be medium-rare. The outside of the food overshoots its target while the inside catches up, and the cook must judge the moment to stop. Low-temperature cooking narrows or removes that gap. The food is cooked in an environment held at, or only a little above, the temperature its centre should reach, so that it cannot overcook however long it is left, within limits, and it is done evenly from edge to centre.

## The low oven

The simplest form is a domestic oven set as low as it will hold, commonly between about 80 and 120 °C. A roast or a thick steak cooked in this way comes out the same colour almost to the surface, with no band of grey, overcooked meat beneath it, and it loses less juice. Because the surface stays moist and cool in a low oven, the meat does not brown, and it is usually seared at the end, a sequence known as the reverse sear. Tough cuts such as brisket and short rib, held for many hours at the low end of the braising range, also become tender without passing through the drying temperatures of a simmer. Domestic ovens cycle above and below their set point and are often inaccurate at their lowest settings, so a probe thermometer in the food is the more reliable guide.

## Sous vide

*Sous vide*, French for "under vacuum", is cooking in a water bath held at a precise temperature, usually by an immersion circulator, a device that clips to a pot and heats and circulates the water. The food is sealed in a plastic bag, either vacuum-packed or with the air pressed out, so that it is in close contact with the water and does not lose flavour or moisture to it. Water conducts heat far better than air, and a bath holds its temperature to within a fraction of a degree, so food in it reaches the temperature of the bath throughout and stays there.

The method brings two quantities into the cook's control that conventional cooking runs together. Temperature decides doneness: a steak held at 55 °C is medium-rare from edge to edge whether it has been in the bath for one hour or three. Time decides the other changes, notably the slow softening of collagen and the destruction of bacteria. *Modernist Cuisine*, which did more than any other work to bring the method into home kitchens, sets out tables of both for every common food.

## Time, temperature and pasteurisation

Bacteria are not killed at a single temperature. They die at a rate that increases with temperature, so that a given reduction in their numbers can be reached by a short time at a high temperature or a longer time at a lower one. FSANZ advises that poultry, mince, sausages and stuffed meats be cooked until they reach 75 °C at the centre, a temperature at which the common pathogens are destroyed almost instantly. In its guidance for food businesses, FSANZ also recognises lower temperatures held for longer as equivalent. This is the principle on which sous vide tables rest: chicken breast held at 60 °C, for example, reaches the same reduction in salmonella as chicken taken briefly to 75 °C, provided it is held at that temperature for long enough after its centre has reached it. The time required depends on the thickness of the piece, since the centre must first come up to the temperature of the bath, and is taken from published tables rather than estimated. Below about 55 °C the time required becomes impractically long, and food cooked at such temperatures, such as rare beef or fish at 45 to 50 °C, is not pasteurised and should be treated as lightly cooked.

## Safety

Low-temperature cooking calls for more care than conventional cooking, because the food spends longer at temperatures near the top of the range in which bacteria grow, the danger zone of 5 to 60 °C. Food should go into a bath already at temperature, and a bath should not be allowed to sit for hours at temperatures below 55 °C. Cooking at low temperatures does not destroy the spores of *Clostridium botulinum* and some other bacteria, which survive pasteurisation and can grow without air in a sealed bag. Food cooked sous vide and not eaten at once should therefore be chilled rapidly, in iced water, and kept refrigerated at 3 °C or below if it is to be held for more than a day or two, or frozen. Fish, and food for people who are pregnant, elderly or immunocompromised, call for particular caution. Bags should be food-grade and rated for the temperature; most sold for sous vide are made of polyethylene and are stable at cooking temperatures.

## Method

1. Season the food and seal it in a bag, removing as much air as possible, either with a vacuum sealer or by lowering a zip-lock bag into the water so that the pressure pushes the air out before sealing.
2. Heat the bath to the chosen temperature before the food goes in.
3. Submerge the bag fully, clipping it to the side or weighting it if it floats, and cook for at least the time the table gives for its thickness, or for the longer time a tough cut needs to soften.
4. Remove the food, dry its surface thoroughly, and sear it briefly in a very hot pan or with a blowtorch to brown it.
5. If the food is to be kept, chill it in its bag in iced water and refrigerate or freeze it.

## Faults and their causes

Meat with a grey, overcooked band below the crust was seared too long, or was not dried before searing. Meat with a soft, mushy texture was held far too long at a temperature high enough for its enzymes or collagen to keep working. A bag that floats has air in it, or the food has released gas; food in a floating bag cooks unevenly. Fish cooked sous vide can become pasty when held too long, and is generally cooked for the shortest time that heats it through.`,
    sources: [
      { work: "modernist", where: "Volume 2, Cooking Sous Vide" },
      { work: "food-lab" },
      { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" },
      { work: "fsanz" },
    ],
    suits: ["beef-striploin", "beef-tenderloin", "beef-rib", "beef-short-rib", "beef-brisket", "chicken"],
    related: ["reverse-searing", "thermometers", "the-temperature-danger-zone", "safe-internal-temperatures", "proteins-and-heat"],
  },
  {
    slug: "smoking",
    kind: "technique",
    name: "Smoking",
    summary: "Flavouring and often cooking food in the smoke of smouldering wood, hot enough to cook it or cool enough to leave it raw.",
    body: `Smoking exposes food to the smoke from wood that is burning slowly, with too little air for a clear flame. It was once chiefly a means of preservation, since smoke deposits compounds on the food that slow the growth of bacteria and the oxidation of fat, and the drying that accompanies it removes water that microbes need. Smoke alone no longer preserves anything in modern practice; refrigeration and salt do that work, and smoking is valued for its flavour and colour. Two distinct methods share the name. Hot smoking cooks the food as it flavours it. Cold smoking flavours food that remains, in effect, raw.

## What smoke is

When wood is heated, its three main components break down at different temperatures. Cellulose and hemicellulose produce sweet, caramel-like and fruity compounds, and lignin, the material that binds the wood, produces the phenols, among them guaiacol and syringol, that give smoke its characteristic smell and much of its preservative effect. The most pleasant smoke comes from wood smouldering at roughly 300 to 400 °C. Wood burning hotter, with a clear flame, produces little flavour; wood starved of air and burning too cool produces a thick white smoke that leaves the food bitter and sooty. Smoke that is thin and pale blue, sometimes barely visible, is the goal.

Smoke also contains compounds that are harmful in quantity, including polycyclic aromatic hydrocarbons, which form in greater amounts at higher temperatures and in heavy, sooty smoke. Clean combustion and a moderate period of exposure keep them low, and drips of fat burning on coals add to them.

## Hot smoking

In hot smoking the food is cooked in the smoker at the same time as it takes on flavour. For American-style barbecue, which has become widespread in Australia, the cooking chamber is kept between about 105 and 135 °C, and large, tough cuts such as brisket, pork shoulder and beef short ribs are cooked for many hours until their collagen has dissolved, much as in a braise. A dark, firm crust called the bark forms from the rub, the smoke and the drying surface, and a pink layer known as the smoke ring forms just beneath it, where gases from the fire react with the meat's pigment. Fish, such as salmon, trout and mullet, is hot-smoked at lower temperatures, often 70 to 90 °C, after salting or brining, until it is cooked through and flakes. Hot-smoked food must reach the same safe internal temperatures as food cooked by any other method.

## Cold smoking

In cold smoking the food is held in smoke kept below about 30 °C, so that it is flavoured and dried but not cooked. Smoked salmon, bacon, many hams and some cheeses are cold-smoked. The smoke is produced away from the food, in a separate firebox or a smoulder tray of fine sawdust, and led to it through a cool chamber. Because the food never reaches a temperature that kills bacteria, and spends a long time at temperatures at which they grow, cold smoking is safe only for food that has first been cured with salt, often with nitrite, to the strength that controls them. It is the more demanding of the two methods and is best done in cool weather. FSANZ advises that people at higher risk from *Listeria*, including pregnant women, avoid chilled ready-to-eat smoked seafood unless it is cooked until steaming hot.

## Woods in Australia

Only hardwoods are used, seasoned and free of bark, paint, treatment or glue; softwoods such as pine produce a resinous, sooty smoke. Native eucalypts are the traditional Australian choice. Ironbark and red gum burn hot and long and give a strong, clean smoke, and are often used as the fuel in an offset smoker or a barbecue. Fruitwoods, chiefly apple and cherry, give a milder, sweeter smoke that suits pork, poultry and fish. Hickory, pecan and mesquite, the woods of American barbecue, are sold in Australia as chips and chunks, hickory being strong and mesquite stronger still. Chips burn quickly and suit short smoking in a kettle barbecue or a stovetop smoker; chunks and split logs suit long cooking. Soaking chips in water delays their burning but chiefly produces steam, and many cooks no longer bother.

## Method for hot smoking

1. Season or brine the food in advance; a dry surface takes smoke better, so fish is often left uncovered in the refrigerator for a few hours to form a tacky skin, called a pellicle.
2. Light the fire and bring the smoker to its working temperature, adding wood so that it smoulders with a thin, pale smoke.
3. Put the food in the cooking chamber, away from direct heat, with space around it, and close the lid.
4. Hold the chamber temperature steady by adjusting the air vents, adding fuel and wood as needed. Opening the lid loses both heat and smoke.
5. Cook until the food reaches its target internal temperature, measured with a probe thermometer, or, for barbecue cuts, until a probe slides into the meat with little resistance.
6. Rest large cuts, wrapped, before carving.

## Faults and their causes

Food that is bitter and acrid, or coated in black, was smoked over a dirty, smouldering fire with thick white smoke, or was exposed to smoke for too long. Food with little smoke flavour had a wet surface, or the wood was burning too cleanly. A brisket that stalls for hours at about 65 to 75 °C is not faulty; evaporation from its surface is cooling it, and it will resume rising, more quickly if it is wrapped in butcher's paper or foil.`,
    sources: [{ work: "modernist" }, { work: "food-lab" }, { work: "mcgee", where: "Chapter 3, Meat" }, { work: "fsanz" }],
    suits: ["beef-brisket", "beef-short-rib", "pork", "fish", "duck"],
    related: ["low-and-slow-and-sous-vide", "curing", "cured-meats", "grilling-and-barbecuing", "thermometers"],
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

The common belief that basting makes a roast juicier has not held up. McGee and López-Alt both note that liquid on the surface cannot penetrate the meat, and that each opening of the oven lets heat escape and lengthens the cooking. What basting does do is affect the surface. Fat spooned over a roast helps it brown evenly and adds flavour, while a watery liquid cools the surface by evaporation and slows browning. In pan cooking, the French technique of *arroser*, tilting the pan and repeatedly spooning foaming butter, often with garlic and thyme, over a steak or a fillet of fish, cooks the upper side as the lower one browns and flavours the crust.`,
    sources: [{ work: "food-lab" }, { work: "mcgee", where: "Chapter 3, Meat" }, { work: "pro-chef" }],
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
