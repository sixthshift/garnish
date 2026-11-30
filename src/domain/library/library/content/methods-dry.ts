import type { Entry } from "../entry";

const MCGEE_14 = { work: "mcgee", where: "Chapter 14, Cooking Methods and Utensil Materials" } as const;

export const methodsDry: readonly Entry[] = [
  {
    slug: "choosing-a-method",
    kind: "essay",
    name: "Choosing a method",
    summary:
      "How the cooking methods are classified by the medium that carries the heat, and how a cook matches a method to the size, structure and tenderness of a food.",
    body: `Every cooking method is a way of moving heat from a source into a food, and the methods differ chiefly in what carries that heat and at what temperature. Professional textbooks, *The Professional Chef* among them, sort the methods into three groups on this basis. In dry-heat methods the heat reaches the food through hot air, hot metal, hot fat or radiant energy, without water as the medium. In moist-heat methods it is carried by water or steam. Combination methods use both in sequence, most often a dry-heat browning followed by long cooking in liquid. The grouping matters in practice because the medium sets the temperature the surface of the food can reach, and that temperature decides whether the food will brown, how quickly it cooks, and what becomes of its proteins, connective tissue and starches.

## The dry-heat methods

The dry-heat methods are roasting and baking, grilling over or under a heat source, and the methods that cook in fat: sautéing, stir-frying, shallow frying and deep frying. Frying in fat is grouped with the dry methods because the fat contains no water and can be heated well beyond the boiling point; the cooking medium is liquid, but it is not wet.

What the dry methods share is a surface temperature well above 100 °C. Once a food's surface has dried, it can rise to the temperatures at which the Maillard reaction proceeds quickly, from about 140 °C, and at which sugars caramelise. Dry heat is the cook's means of developing a brown crust and the roasted, savoury flavours that go with it. The media differ widely in temperature. A sauté pan is usually worked with its surface somewhere around 200 °C or more; frying oil is held between about 160 and 190 °C; an oven for roasting is set anywhere between about 120 and 240 °C; and the glowing coals of a barbecue or the element of an oven grill radiate heat at several hundred degrees.

Because the heat is high and the surface browns rapidly, the dry methods are best suited to foods that are tender already, or that will become tender in the time it takes to brown them. In meat, these are the cuts with little connective tissue, from muscles that did little work: the striploin, the rib, the tenderloin and the rump in beef, the loin and the rack in lamb, the breast of a chicken. In vegetables they are those whose cell walls soften quickly, or whose sugars are worth concentrating and browning, as in roasted root vegetables.

## The moist-heat methods

The moist-heat methods are boiling, simmering, poaching and steaming. Water at atmospheric pressure cannot be heated above 100 °C, so these methods share a ceiling, and the food's surface cannot brown appreciably. The textbooks distinguish the methods by the behaviour of the water, which is a proxy for its temperature: poaching at about 70 to 80 °C, where the surface of the liquid barely moves; simmering at about 85 to 95 °C, with small bubbles rising gently; and boiling at 100 °C, with a full, rolling agitation. Steaming cooks the food in water vapour at about 100 °C, which transfers a great deal of heat as it condenses on the food's cooler surface.

Moist heat suits delicate foods that need gentle, even cooking, such as fish, eggs and chicken breast, which are poached; it suits starches that must absorb water, such as pasta, rice and legumes; and it suits vegetables that are to keep their colour and their shape. It does not develop browned flavour, and a cook who wants that flavour adds it before or after, by searing first or by finishing under a grill.

## The combination methods

Braising and stewing combine the two. The food, usually meat, is first browned in fat, a dry-heat step that develops flavour, and is then cooked slowly in liquid in a covered pot, a moist-heat step that softens connective tissue. The combination methods exist for the tough cuts: shin, chuck, brisket, short rib and shoulder. These come from muscles the animal used constantly, and their collagen dissolves into gelatine only after hours of moist heat at temperatures above about 70 °C. Dry heat alone would dry out the muscle fibres long before the collagen had softened.

The boundary between the groups is not absolute. A roast cooked in a covered tin with vegetables gives off steam and partly braises. A pressure cooker raises the boiling point of water to about 120 °C and so speeds the moist methods without changing their character. Cooking sous vide, in which the food is sealed in a bag and held in water at a precise temperature, is moist in its medium but is often finished with a dry-heat sear. That frying in liquid oil counts as dry shows the groups to be conventions rather than physics, but for most kitchen decisions they remain a sound guide.

## Matching the method to the food

The first question is tenderness. A tender cut is cooked quickly by dry heat, to an internal temperature that keeps it moist; a tough cut is cooked slowly with moisture, until its connective tissue has given way. Confusing the two gives familiar results: a grilled piece of chuck is chewy and tight, and a braised piece of tenderloin dry and grainy, since it has no collagen to gain from long cooking and loses moisture throughout it.

The second question is size. Heat enters a food from its surface and travels inward by conduction, slowly, and the time it takes to reach the centre rises roughly with the square of the thickness. A piece twice as thick takes about four times as long to cook through. A thin piece can be cooked at a high temperature, since its centre will be done at about the time its surface has browned. A thick piece cooked at the same temperature will be overcooked in a broad band beneath its surface, or burnt outside, before its centre is ready. Large roasts are therefore cooked at moderate or low oven temperatures, sometimes with a brief period of high heat at the beginning or the end to brown them, and the reverse sear carries the principle further for thick steaks. Small pieces, cut for a sauté or a stir-fry, are cooked fast and hot.

The third question is structure. Fish muscle is shorter in its fibres and weaker in its connective tissue than the meat of land animals, and its proteins set at lower temperatures, so fish cooks through in minutes and falls apart if handled roughly; gentle methods or brief, well-controlled high heat suit it. Vegetables are held together by pectin in their cell walls, which softens with heat and moisture; dense roots and tubers take longer than leaves, and green vegetables lose their colour if held at heat for long. Starchy foods, such as potatoes and grains, need water and time to gelatinise their starch, and a potato roasted without first being par-boiled takes much longer to become tender inside than to brown outside.

## Heat transfer in each medium

The media differ not only in temperature but in how efficiently they pass heat to the food. Air is a poor conductor and holds little heat; a hand can be put briefly into an oven at 200 °C but not into water at 100 °C. Moving air carries more heat than still air, so a fan-forced oven cooks faster than a conventional one at the same setting. Water conducts heat far better than air, and steam, which gives up a large quantity of energy when it condenses on a cooler surface, better still. Hot oil, at nearly twice the temperature of boiling water, cooks quickly and browns at the same time. Radiant heat from coals, flames or an oven grill travels in straight lines and falls away rapidly with distance, so the height of the food above coals or below a grill element governs how fast it cooks. Contact with hot metal, the basis of sautéing and searing, transfers heat very rapidly where the food touches the pan and hardly at all where it does not, so a flat, dry surface browns evenly and a wet or uneven one does not.

Nosrat frames the practical problem as two aims: the inside of a food cooked to the right degree and its outside browned to the right degree. Choosing the method, the temperature and the size of the piece is a matter of bringing those two to completion at the same moment. Where one would finish long before the other, the cook changes the method, cuts the food smaller, or splits the cooking into two stages.

## Choosing in practice

In an Australian household kitchen the decision usually begins with the cut or the vegetable bought. A rump steak, a lamb backstrap or a fillet of fish suits searing or the barbecue. A shoulder of lamb or a piece of beef cheek suits a braise. Root vegetables and pumpkin are roasted; leafy greens and peas are blanched, steamed or stir-fried. Where a cut sits between the groups, such as a whole chicken, a rolled pork loin or a piece of topside, the size and the time available decide: roasting at a moderate temperature gives a browned exterior and a moist interior, while poaching gives tender meat without browning. The entries on each method give its temperatures and its signs of doneness.`,
    sources: [{ work: "pro-chef" }, { work: "sfah", where: "Heat" }, MCGEE_14, { work: "modernist" }, { work: "food-lab" }],
    related: ["what-heat-does", "searing", "braising", "roasting", "boiling-and-simmering", "reverse-searing"],
  },
  {
    slug: "sauteing",
    kind: "technique",
    name: "Sautéing",
    summary:
      "Cooking small or thin pieces of tender food quickly in a little fat in a hot, wide pan, often with a pan sauce made afterwards from the browned residue.",
    body: `The French verb *sauter* means to jump, and the name describes the cook's habit of tossing small pieces of food in the pan with a flick of the wrist so that they turn over and cook evenly. In the professional kitchen the term covers the cooking of tender, portion-sized or bite-sized food in a small amount of fat over high heat, with the aim of browning its surface and cooking it through in a matter of minutes. A sautéed chicken breast, a pan of sliced mushrooms and the veal escalopes of a classical *piccata* are all cooked this way. The method is closely related to searing, which emphasises the crust, and to stir-frying, which is its counterpart in the wok.

## Why it works

Sautéing relies on conduction from hot metal. The food lies directly on the pan's surface, which is heated well beyond the boiling point of water, and a thin film of fat fills the small gaps between the food and the metal so that heat passes evenly across the whole contact area. Because only a little fat is used, it does not cook the food by immersion; its job is to transfer heat and to prevent sticking.

The pieces must be small or thin so that their centres are cooked by the time their surfaces are browned. A boneless chicken breast is usually pounded or butterflied to an even thickness of about 1.5 to 2 cm; vegetables are sliced or cut into even pieces. Food that is thicker than this, cooked at the high heat a sauté requires, browns before the inside is done, and must be finished in the oven.

## The pan

The classical pans are the *sauteuse*, with sloped sides that let food slide and be tossed, and the *sautoir*, with straight sides, which holds more and suits a sauce made in the same pan. Either should be wide enough for the food to lie in a single layer with space between the pieces, and heavy enough to hold its heat when cold food is added. Stainless steel with an aluminium or copper core, carbon steel and cast iron are all suitable. Non-stick pans sauté delicate foods such as fish well, but they produce little fond, the browned residue on which a pan sauce depends, and most manufacturers advise against heating them empty to the temperatures a hard sear requires.

## Method

1. Prepare the food: cut it into pieces of even size, pound meat to an even thickness if necessary, and dry the surfaces thoroughly. Dust meat or fish lightly with flour, if wanted, just before it goes into the pan, and shake off the excess.
2. Season the food with salt shortly before cooking.
3. Heat the pan over medium-high to high heat, then add a thin film of fat, enough to coat the base. Oil, clarified butter, or a mixture of oil and butter are usual; whole butter alone burns at sautéing temperatures.
4. When the fat shimmers and flows freely, add the food, placing each piece away from the cook. Leave space between the pieces, and cook in batches rather than crowd the pan.
5. Cook without moving the food until the underside is well browned and releases from the pan, then turn it, or toss small pieces, and cook until done.
6. Lift the food out and keep it warm. Pour off excess fat, then deglaze the pan with wine, stock or another liquid to make a pan sauce, if wanted, and return the food to the sauce or pour it over.

## Judging doneness

Small pieces of vegetable are judged by colour and by tasting a piece. Meat and fish cut into portions are judged by touch, by appearance at the thickest point, or most reliably with an instant-read thermometer. A chicken breast is done when its centre reaches 75 °C, the figure Australian food-safety guidance gives for poultry; a beef medallion at the temperatures given in the table of doneness, and a fish fillet when its flesh has turned opaque and just begins to separate into flakes. Sautéed food continues to cook for a short time after it leaves the pan, and thin pieces should be taken off slightly before they are ready.

## Common faults

Food that stews in its own liquid rather than browning has been added to a pan that was not hot enough, or to one too crowded, so that the moisture released could not evaporate as fast as it appeared. Mushrooms, spinach and zucchini release a great deal of water, and are best cooked in small batches over high heat.

Food that sticks has usually been moved too soon, or the pan was not hot enough when it went in, or there was too little fat. Fish and lean meat stick most readily.

A dark, bitter residue in the pan, and smoke, show that the heat was too high for the fat, or that the pan was left too long between batches. The pan should be wiped out before the next batch, since burnt fond will spoil a sauce.

A floured coating that is gummy or patchy was applied too far in advance and has absorbed moisture from the food.

## Variations

Many vegetables, once blanched, are finished by sautéing in butter. Fish *à la meunière* is a sauté in which the fillet is floured, cooked in butter, and served with the browned butter poured over it with lemon and parsley. Sautéing is also the first step in many braises and soups, where onions and other aromatics are cooked in fat before the liquid is added; when they are cooked gently, without colour, the process is known as sweating.`,
    sources: [{ work: "pro-chef" }, { work: "food-lab" }, { work: "pepin" }, MCGEE_14],
    suits: ["beef-tenderloin", "beef-striploin", "beef-rump", "chicken", "fish", "mushrooms", "asparagus", "green-beans"],
    related: ["searing", "pan-sauces", "fond", "deglaze", "stir-frying", "sweat"],
  },
  {
    slug: "stir-frying",
    kind: "technique",
    name: "Stir-frying",
    summary:
      "Cooking small, evenly cut pieces of food in a wok over very high heat in a little oil, keeping them in constant motion so that they sear without stewing.",
    body: `Stir-frying, *chao* in Mandarin, is the characteristic quick-cooking method of Chinese kitchens. Small pieces of meat, seafood and vegetables are cooked in a little oil in a very hot wok, and are kept moving with a spatula so that each piece in turn touches the hottest part of the metal and then moves away from it. A stir-fry takes only a few minutes from the first piece of food entering the wok to the dish being served, and nearly all the work is done beforehand, in the cutting and the arranging of ingredients.

## The wok and its heat

The traditional wok is a thin, round-bottomed pan of carbon steel or cast iron, seasoned with a layer of polymerised oil that makes it largely non-stick. Its shape concentrates intense heat at the base and leaves the sloping sides cooler. Food is seared at the bottom, pushed up the sides, and brought back down, and pieces that are done can be held on the sides while others cook. On a restaurant wok burner, which may produce many times the output of a household gas burner, the flames also lick up the sides of the pan and around its rim.

Domestic burners cannot match that output. Grace Young, in *The Breath of a Wok*, recommends a flat-bottomed carbon-steel wok of about 35 cm for most Western stoves, since it sits closer to the flame and on an electric or induction element makes the contact a round-bottomed wok cannot. López-Alt makes the same recommendation, and both insist that on a home stove the quantities be kept small, meat cooked in batches of a few hundred grams at most, so that the wok does not lose its heat.

## Wok hei

*Wok hei*, a Cantonese phrase that Young translates as the breath of a wok, is the smoky, slightly charred aroma of a stir-fry cooked over very high heat. It is prized in Cantonese cooking and is the quality most often missing from stir-fries cooked at home. Several things contribute to it: the Maillard browning and slight charring of the food where it touches the extremely hot metal; the breakdown of oil at high temperature into aromatic compounds; and, in restaurant cooking, the vaporising of fine droplets of oil and sauce as the food is tossed through the flame above the wok, where they briefly ignite. López-Alt, who tested the last effect, concludes that the flame plays a substantial part, and suggests that a cook at home can approximate it with a handheld blowtorch played over the food as it is tossed. Cantonese cooks themselves tend to speak of wok hei as the joint product of a well-seasoned wok, fierce heat and the cook's timing rather than of any one mechanism.

## Preparation

Because the cooking is so quick, everything must be ready before the wok is heated. Meat is sliced thinly across the grain, often while partly frozen to make slicing easier, and frequently marinated briefly in soy sauce, rice wine and a little cornflour; the cornflour coating, a form of *velveting*, protects the surface from drying and gives it a smooth texture. Vegetables are cut to sizes that will cook in the same time, with dense ones such as carrot cut smaller or thinner than tender ones such as snow peas. Aromatics, usually garlic, ginger and spring onion, are cut finely, and the sauce is mixed in a bowl, often with cornflour to thicken it. Each ingredient is set out in the order in which it will go into the wok.

## Method

1. Heat the wok over the highest heat until a drop of water evaporates within a second or two of touching the metal, the test Young gives.
2. Swirl in a little oil with a high smoke point, such as peanut or another refined oil, to coat the lower part of the wok.
3. Add the aromatics and stir for a few seconds, until fragrant, without letting them colour heavily. Some cooks add them after the meat to prevent burning.
4. Spread the meat in a single layer and leave it undisturbed for a short time, about a minute, to let it sear. Then stir and toss until it is barely cooked through. Lift it out if vegetables are to follow.
5. Add a little more oil if needed and stir-fry the vegetables, denser ones first. A splash of water or stock, added at the side of the wok, helps cook dense vegetables through by steaming them briefly.
6. Return the meat, stir the sauce and pour it in around the sides of the wok, and toss until the sauce has thickened and coats the food. Serve at once.

## Judging doneness

Meat is ready when it has just lost its rawness, since thin slices overcook within seconds; prawns turn opaque and curl loosely. Vegetables should be bright in colour and tender but still firm. A properly made stir-fry has little or no liquid pooling in the bottom of the dish.

## Common faults

A stir-fry that is watery, with pale, soft meat and limp vegetables, has been overcrowded or cooked over too little heat, and the food has stewed. Wet vegetables, washed and not dried, have the same effect.

Bitter, burnt garlic has been left too long in a very hot wok before other ingredients followed.

Food that sticks shows a wok that is poorly seasoned or not hot enough, or meat added in a thick clump. A well-seasoned carbon-steel wok, heated thoroughly before the oil is added, releases food readily.`,
    sources: [{ work: "young" }, { work: "food-lab" }, { work: "pro-chef" }],
    suits: ["beef-rump", "beef-flank", "beef-striploin", "chicken", "pork", "shellfish", "green-beans", "brassicas", "mushrooms"],
    related: ["wok", "sauteing", "mise-en-place", "oils-and-their-smoke-points", "maillard-reaction"],
  },
  {
    slug: "shallow-frying",
    kind: "technique",
    name: "Shallow frying",
    summary: "Cooking food in a layer of hot fat that comes partway up its sides, turning it once, usually after coating it in flour or crumbs.",
    body: `Shallow frying cooks food in more fat than a sauté and less than deep frying: enough fat to come partway up the sides of the food, so that the lower part is immersed and the upper part is cooked when the food is turned. It is the method for a crumbed schnitzel, fish cakes, fritters, a crumbed or floured fillet of fish and pieces of chicken fried in a flour coating. The food is usually larger than for a sauté, is coated before it goes into the pan, and is not tossed but turned once.

## Shallow frying and pan-frying

The terms are used loosely. *The Professional Chef* calls the method *pan frying* and distinguishes it from sautéing by the depth of the fat and by the coating the food usually wears. In British and Australian usage *shallow frying* is the common name for the same thing, while *pan-frying* is often used more loosely for any cooking in a frying pan with a little fat, which overlaps with sautéing. This entry uses shallow frying for cooking in a layer of fat that partly immerses the food, typically 5 mm to 1.5 cm deep, or about halfway up the sides of a thin piece.

## Why it works

The fat transfers heat to the immersed part of the food by convection and conduction, cooking it on the base and around its sides at the same time. Because the fat is much hotter than water, usually 170 to 180 °C, the coating dries and browns quickly and forms a crisp shell. That shell slows the escape of moisture from the food inside, so a coated piece of fish or meat stays moist while its exterior crisps. The heat must be high enough to set the coating before it soaks up fat, and low enough that the food cooks through before the coating burns.

## Crumbing

The standard coating, which the French call *à l'anglaise* and the textbooks the standard breading procedure, is made in three stages: flour, egg and crumbs. The flour dries the surface and gives the egg something to cling to; the egg, beaten with a little milk or water, glues the crumbs on; the crumbs form the crust. The cook keeps one hand for the dry stages and the other for the egg, so that the fingers do not themselves become coated. Japanese panko, made from crustless bread baked by electric current and then shredded, gives a lighter, crisper and more jagged crust than fine dry breadcrumbs, and has become common in Australian kitchens. Crumbed food holds its coating better if it rests on a rack in the refrigerator for twenty to thirty minutes before frying.

## Method

1. Cut or pound the food to an even thickness, not usually more than about 2 cm, so that it cooks through in the time the coating takes to brown. Season it.
2. Coat the food: dredge in seasoned flour and shake off the excess, dip in beaten egg and let the excess drain, then press into crumbs on both sides. Rest the crumbed pieces in the refrigerator if time allows.
3. Choose a heavy, wide pan large enough to hold the pieces without crowding. Pour in fat to the chosen depth and heat it to about 170 to 180 °C. Without a thermometer, a cube of bread dropped in turns golden in about 15 seconds at 180 °C and a little longer at 170 °C, and the end of a crumbed piece lowered into the fat should bubble briskly at once.
4. Lay the food in, away from the cook. Do not crowd the pan, which would lower the temperature of the fat.
5. Fry until the underside is golden brown, then turn the pieces once, with tongs or a fish slice, and fry the second side. Adjust the heat to keep the fat bubbling steadily around the food.
6. Lift the food out and drain it on a wire rack rather than on paper towel, which traps steam under the food and softens the underside of the crust. Season lightly with salt while hot.

## Judging doneness

The crust should be evenly golden and crisp. Thin pieces such as a schnitzel are cooked through by the time both sides are browned; for thicker items such as chicken on the bone, an instant-read thermometer is the reliable test, and poultry should reach 75 °C at the centre. Pieces too thick to cook through in the pan may be browned and then finished in an oven at about 180 °C.

## Common faults

A greasy, pale coating shows fat that was not hot enough, often because too much food went in at once. A coating that is dark outside while the food is raw within shows fat that was too hot, or a piece too thick for the method. A crust that falls away from the food usually means the food was wet under its flour, the flour was too thick, or the pieces were turned too soon and too often. Crumbs that burn in the pan and blacken later batches should be skimmed out, and the fat replaced if it darkens badly.

## Choice of fat

A neutral oil with a high smoke point, such as canola, sunflower, rice bran or peanut oil, suits most shallow frying. Clarified butter, or a mixture of oil and butter, gives the classic flavour of a Viennese schnitzel, which is traditionally fried in lard or clarified butter. Whole butter alone burns at these temperatures.`,
    sources: [{ work: "pro-chef" }, { work: "food-lab" }, { work: "pepin" }],
    suits: ["chicken", "pork", "fish", "beef-topside", "the-egg"],
    related: ["deep-frying", "sauteing", "oils-and-their-smoke-points", "fat", "thermometers"],
  },
  {
    slug: "deep-frying",
    kind: "technique",
    name: "Deep frying",
    summary: "Cooking food fully immersed in oil held at about 160 to 190 °C, which crisps its surface and cooks it quickly from all sides at once.",
    body: `In deep frying the food is submerged in a large quantity of hot oil, enough that it floats free and is surrounded on all sides. The oil is usually held between about 160 and 190 °C, nearly twice the temperature of boiling water, and transfers heat to the food far more efficiently than the air of an oven at the same temperature. The method produces the crisp, golden exterior of chips, battered fish, tempura and fried chicken, and when it is done well the food absorbs surprisingly little oil.

## Why it works

When food enters hot oil, the water at its surface boils immediately, and the vigorous bubbling seen around it is steam escaping. As long as water is leaving the surface, the steam pushes outward and limits the amount of oil that can enter the food. The surface dries, its temperature climbs, and the coating or the outer layer of the food browns and crisps. Meanwhile heat is conducted into the interior, which cooks in its own moisture, more nearly steamed than fried.

Most of the oil in fried food is taken up not during frying but in the moments after the food is lifted out. As the food cools, the steam inside condenses, the pressure falls, and oil clinging to the surface is drawn into the pores of the crust. Draining the food well and shaking it as it comes out of the oil reduces this. Food fried at too low a temperature absorbs more oil, because the surface takes longer to dry and seal, and the food spends longer in the oil.

## Oil temperatures by food

The right temperature depends on the size of the food and on how long it needs to cook through relative to how quickly its surface browns. Small, quick-cooking items take hotter oil; large or raw, dense items take cooler oil so that their centres are cooked before the outside darkens.

Most food is deep-fried at about 175 to 190 °C. Small seafood such as calamari and whitebait, and thin pieces of battered fish, are fried at the hotter end of that range and briefly. Thicker fillets, doughnuts and other yeast-raised doughs sit lower in it. Fried chicken on the bone is fried cooler still, at or a little below the bottom of the range, since the meat near the bone takes several minutes to reach a safe temperature.

Chips are usually fried twice. In the first frying, at about 150 to 160 °C, the potato cooks through and its surface starch gelatinises without much colour. The chips are drained and cooled, and then fried again at about 180 to 190 °C, when they brown and crisp quickly. The method is traditional in Belgium and widely used by chip shops; Heston Blumenthal's triple-cooked chips add a simmer in water before the two fryings. López-Alt found that a short simmer in water acidulated with vinegar helps the chips keep their shape.

## Batters and coatings

A coating protects the food from the oil and becomes the crust. A flour-and-water batter, or one made with beer or soda water, gives the familiar crust of fish and chips; the carbon dioxide in beer or soda water lightens the batter, and the alcohol in beer evaporates quickly and helps it crisp. Tempura batter is mixed with ice-cold water, barely stirred and used immediately, so that little gluten develops and the crust is thin, lacy and brittle. Many cooks replace part of the wheat flour with cornflour or rice flour, which contain no gluten and fry crisper. Crumbed coatings, of flour, egg and crumbs, are used as for shallow frying. A dredge of seasoned flour alone, sometimes over a marinade of buttermilk, gives the craggy crust of Southern fried chicken.

## Choice and care of oil

An oil for deep frying should be neutral in flavour, stable at high temperatures for a long period, and affordable in quantity. Refined canola, sunflower, rice bran and peanut oils are the common choices in Australian homes; commercial fryers use blends, and beef dripping, once the standard for fish and chips in Australia and Britain, is still used by some shops for its flavour. Oils high in polyunsaturated fat break down more quickly under prolonged heating than those high in monounsaturated or saturated fat, and high-oleic varieties of sunflower and canola are favoured commercially for that reason.

Oil deteriorates each time it is used. Heat, water from the food, oxygen and food particles break its fats into free fatty acids and other compounds that lower its smoke point, darken it, thicken it and give it a stale, fishy or rancid smell. Oil can be reused several times if it is cooled, strained through fine mesh or muslin to remove crumbs, and stored covered in a cool, dark place. It should be discarded when it has darkened markedly, smells off, foams persistently or begins to smoke at ordinary frying temperatures. Oil used for fish takes on its flavour and is best kept for fish. Used oil should not be poured down the drain. Many Australian councils accept it at their recycling or household chemical collection points, and small quantities are usually sealed in a container and put in the general rubbish; local rules vary.

## Method

1. Use a deep, heavy saucepan or a Dutch oven, or an electric fryer with a thermostat. Fill it no more than about one-third to one-half full with oil, leaving room for the oil to bubble up when food is added.
2. Heat the oil to the chosen temperature, measured with a deep-fry or probe thermometer clipped to the side of the pan. Bring it up gradually over medium to medium-high heat.
3. Dry the food well, or coat it, immediately before frying. Lower it gently into the oil with a spider, a slotted spoon or tongs, away from the cook, in batches small enough that the oil temperature does not fall far.
4. Fry, turning the food if it floats, until golden and cooked through. Adjust the heat to bring the oil back to temperature between batches.
5. Lift the food out, let the excess oil drain back into the pan, and set it on a wire rack over a tray. Season with salt at once, while the surface is still slightly oily and the salt will cling. Keep fried food warm in a low oven, uncovered, while the rest is cooked.

## Judging doneness

Colour is the first guide: an even golden brown for battered food, a deeper brown for chips and crumbed food. The bubbling around the food also slows as the moisture near its surface is driven off. Small items float when done, but floating alone is not a reliable sign. Chicken pieces should be checked with an instant-read thermometer, reaching 75 °C at the thickest point near the bone.

## Faults and their causes

Greasy, pale food was fried in oil that was too cool or overloaded. Food dark outside and raw within was fried in oil that was too hot for its size. A batter that slides off the food was applied to a wet surface; a light dusting of flour first helps it adhere. Oil that foams excessively or smells acrid is spent and should be replaced.

## Safety

Unattended cooking, and hot oil in particular, causes a large share of household kitchen fires. The pan should never be left unattended, and the oil should not be heated past its smoke point; oil that is heated further will eventually reach its flash point and can ignite. Water must never be added to hot oil or poured on a burning pan, since it turns to steam explosively and throws burning oil out of the pan. Australian fire services, Fire and Rescue NSW among them, advise that if a pan of oil catches fire, the heat be turned off if it is safe to do so and the pan covered with a lid or a fire blanket, then left covered and unmoved until it has cooled; a general-purpose extinguisher should not be used on burning oil. A cook who cannot control the fire leaves the house and calls Triple Zero (000). Food going into the oil should be as dry as possible, frozen food should be shaken free of ice, and the handle of the pan turned inward, away from the edge of the stove.`,
    sources: [MCGEE_14, { work: "food-lab" }, { work: "pro-chef" }, { work: "modernist" }],
    suits: ["chicken", "fish", "shellfish", "roots-and-tubers", "potatoes-waxy-and-floury"],
    related: ["shallow-frying", "oils-and-their-smoke-points", "thermometers", "dutch-oven", "fat"],
  },
  {
    slug: "roasting",
    kind: "technique",
    name: "Roasting",
    summary: "Cooking meat, poultry or vegetables uncovered in the dry, hot air of an oven, so that the surface browns while the interior cooks through.",
    body: `Roasting originally meant cooking meat on a spit before an open fire, turning it so that each side faced the radiant heat in turn. In modern kitchens the word describes cooking in an oven, uncovered, in hot dry air, a method the English once called baking and distinguished from roasting. Roasting is suited to large, tender pieces of meat, to whole birds, and to vegetables whose surfaces benefit from browning. As in every dry-heat method, the cook wants a well-browned exterior and an interior cooked to the right degree, both arriving at the same time.

## Why it works

The oven heats food chiefly by convection, as hot air moves around it, and partly by radiation from the oven's walls and elements. Air carries heat poorly, so roasting is slow compared with frying or grilling; a roast cooks from the outside in, with its surface far hotter than its centre throughout. Once the surface has dried, it rises well above 100 °C and browns. The interior heats more slowly by conduction from the surface.

The oven temperature governs the gradient between the outside and the centre. At a high temperature the surface browns quickly and the outer layers become considerably hotter than the centre by the time it is done, leaving a band of overcooked grey meat beneath the crust and causing a large rise in temperature after the roast leaves the oven. At a low temperature the meat cooks more evenly from edge to centre and loses less moisture, but it browns slowly or hardly at all. McGee and López-Alt both favour low temperatures for large roasts, with the browning done separately, either by searing before roasting or by a short blast of high heat at the end.

## Oven temperatures

For a conventional oven, the textbook temperatures fall into three broad bands.

Small, tender pieces that cook quickly, such as a rack of lamb, a pork fillet, a whole chicken of 1.5 to 2 kg and most vegetables, are roasted at a high temperature, about 200 to 230 °C, which browns them in the time they take to cook through. Larger joints, such as a leg of lamb, a rolled loin of pork or a beef topside, are roasted at a moderate temperature, about 160 to 180 °C, often after a short period at a higher temperature to start the browning. Large prime roasts, such as a standing rib roast, are cooked most evenly at a low temperature, about 100 to 130 °C, and browned at the end or in a pan beforehand, which is the reverse sear applied to a roast.

These are conventional temperatures; in a fan-forced oven, the usual Australian setting, they are lowered by about 20 °C, as described under ovens. The fan also dries surfaces more quickly and so improves the browning and crisping of potatoes and poultry skin.

## Racks, tins and position

A roast is set on a rack in a shallow roasting tin, or on a bed of thickly sliced vegetables, so that hot air can circulate beneath it and the base does not sit in its own juices and stew. The tin should be only a little larger than the meat; a tin with large areas of bare metal allows the juices to burn, and a deep tin shields the lower part of the roast from the heat. The roast is placed in the centre of the oven unless the recipe says otherwise.

## Basting

Basting is spooning fat or juices over meat as it roasts. It has long been held to keep the meat moist, but the liquid does not penetrate below the surface, and López-Alt, among others, finds it has little effect on juiciness. Each opening of the oven door lowers the oven temperature, and the liquid cools the surface as it evaporates, so frequent basting slows cooking. Its effect on the surface is more definite: fat spooned over poultry skin or a lean roast helps it brown, and basting with a glaze builds a lacquered coating. *Arroser*, the spooning of foaming butter over a steak or a piece of fish in a pan, is a different technique, used on the stove to cook the top surface quickly.

## Method

1. Bring the meat out of the refrigerator a little ahead of time if convenient, dry it, and season it, ideally well in advance; salting large roasts a day ahead seasons them more deeply and dries the surface.
2. Preheat the oven fully to the chosen temperature.
3. Brown the roast in a hot pan first if it will be cooked at a low temperature; otherwise put it straight into a hot oven.
4. Set the roast on a rack or on vegetables in the roasting tin, fat side up for joints with a fat cap, and roast.
5. Begin checking the internal temperature well before the estimated time, with a probe in the thickest part away from bone. Take the roast out a few degrees short of the target temperature.
6. Rest the roast loosely covered, for fifteen to thirty minutes depending on its size, while the gravy is made from the juices in the tin.

## Judging doneness

Times per kilogram, given in older recipes, are only a guide, since the time depends on the shape of the joint as much as its weight; a long, thin roast cooks faster than a compact one of the same mass. A thermometer is the reliable test. Beef and lamb are taken out at the temperatures in the table of doneness. For pork the Food Safety Information Council gives 70 °C for steaks and pieces and 70 to 75 °C for roasts, followed by a rest, and Australian Pork accepts a hint of pink in whole cuts (never in mince or sausages). Poultry is done when the thickest part of the thigh reaches 75 °C. The old test of juices running clear from a pierced thigh is unreliable, and the food-safety authorities advise a thermometer instead.

## Roasting vegetables

Vegetables roast best at a high temperature, about 200 to 220 °C, cut into pieces of similar size, tossed in enough oil to coat, and spread in a single layer with space between them. Crowded vegetables steam and soften without browning. Potatoes roast crisper if they are first par-boiled, drained and shaken to roughen their surfaces, so that the gelatinised starch forms a crust in the hot fat. Dense vegetables such as potato, pumpkin and carrot take forty-five minutes to an hour; softer ones such as zucchini, capsicum and broccoli take twenty to thirty minutes.

## Common faults

A pale, flabby roast was cooked at too low a temperature without a separate browning step, or crowded in a tin with vegetables that released steam. A grey ring under the crust shows a temperature too high for the size of the joint. Burnt juices in the tin, which cannot be used for gravy, result from a tin too large for the meat; a little water or stock added to the tin prevents this.`,
    sources: [MCGEE_14, { work: "food-lab" }, { work: "pro-chef" }, { work: "alexander" }],
    suits: ["beef-rib", "beef-striploin", "beef-tenderloin", "beef-topside", "beef-rump", "lamb", "pork", "chicken", "duck", "roots-and-tubers", "squash"],
    related: ["roasting-a-whole-bird", "roasting-vegetables", "reverse-searing", "resting-meat", "ovens", "roasting-tin"],
  },
  {
    slug: "grilling-and-barbecuing",
    kind: "technique",
    name: "Grilling and barbecuing",
    summary: "Cooking over an open source of heat, on the bars or the hotplate of an Australian barbecue or on a chargrill, by direct or indirect heat.",
    body: `In Australia the barbecue is the appliance and the occasion as well as the method: a gas or charcoal unit in the back yard, or one of the electric public barbecues found in parks and on foreshores, on which sausages, chops, steak and prawns are cooked over high heat. The words used for cooking over a fire differ between countries. In American usage *grilling* means cooking quickly over direct heat, and *barbecue* means the slow cooking of large, tough cuts over smouldering wood at a low temperature, a practice closer to smoking. In Australian and British usage *grilling* is more often the cooking of food under the top element of an oven, which Americans call broiling, while the American sense of grilling is called barbecuing or chargrilling. This entry covers cooking over heat, outdoors on a barbecue or indoors on a ridged chargrill pan; cooking under the oven grill has its own entry.

## The Australian barbecue

A typical Australian gas barbecue has two cooking surfaces over its burners. The *grill*, of cast-iron or steel bars with gaps between them, lets the flame's heat and the fat's smoke reach the food and marks it with dark lines. The *hotplate*, a solid flat sheet of cast iron or steel, works like a very large frying pan, holding juices and fat and cooking by conduction; it suits onions, eggs, sliced vegetables, small seafood and anything that would fall through the bars. Many models have a hood, which turns the barbecue into an oven for indirect cooking. A *chargrill* is either the grill side of a barbecue or a ridged cast-iron pan heated on the stove, and *chargrilled* on a menu usually means food with grill marks and some charring.

## Why it works

Over coals or a gas flame, food is heated chiefly by radiation, the infrared energy given off by the glowing heat source, and partly by contact with the hot bars and by the rising hot air. Radiant heat is intense close to its source and falls away rapidly with distance, so the cook controls the heat by moving the food nearer to or further from the coals, or by turning the gas up or down. The surface of the food, exposed to this heat, dries and browns quickly, and drippings of fat that fall onto the coals or the heat shield vaporise and rise again as smoke, contributing much of the characteristic flavour. Grill marks are the result of conduction from the hot bars, and they brown only part of the surface; López-Alt and others prefer an evenly browned surface to marks for flavour, though marks are the convention.

## Direct and indirect heat

Direct heat is cooking with the food directly over the fire. It suits pieces that are thin and tender enough to cook through in the time they take to brown: steaks up to about 3 cm thick, chops, sausages, chicken thighs, fish fillets, prawns, kebabs, and sliced vegetables.

Indirect heat is cooking beside the fire rather than over it, with the hood or lid closed so that the barbecue acts as an oven. Large or thick items, such as a whole chicken, a butterflied leg of lamb, a thick rib roast or a whole fish, cook through without burning, and can be moved over the direct heat at the end to brown. On a charcoal barbecue the coals are banked to one side; on a gas barbecue one or more burners are left off and the food placed above them. Most cooks set up a barbecue with two zones, one hot and one cooler, so that food can be moved between them as it browns or flares.

## Charcoal and gas

Charcoal burns hotter than most domestic gas barbecues and gives a drier heat. Lump charcoal, made by burning hardwood in the absence of air, lights quickly and burns hot and somewhat unevenly; briquettes, made from compressed charcoal dust and binders, burn more steadily for longer. Charcoal is ready when the coals are covered in a light layer of grey ash, which normally takes twenty to thirty minutes from lighting with a chimney starter. Gas is quicker and easier to control and is by far the more common fuel in Australian back yards. Neither imparts much flavour of its own: most of the barbecued taste comes from browning and from the smoke of fat and juices falling onto the heat. Wood chips or chunks placed on the coals, or in a smoker box on a gas barbecue, add wood smoke.

A rough measure of the heat is the number of seconds a hand can be held, palm down, about 12 cm above the grill before the heat forces it away. Weber's guide gives two to four seconds for a high heat, five to seven for a medium one and eight to ten for a low one. A barbecue thermometer in the hood measures the air temperature for indirect cooking.

## Method for direct grilling

1. Clean the grill with a wire brush while it is hot, and oil the bars lightly with a folded paper towel held in tongs.
2. Heat the barbecue thoroughly, with the hood down, for ten to fifteen minutes, or light the charcoal and wait until it is ashed over. Arrange a hotter and a cooler zone.
3. Dry the food, oil it lightly rather than oiling the grill heavily, and season it.
4. Lay the food on the hot zone and leave it until it releases easily from the bars. Turn it with tongs, not a fork, which pierces the meat.
5. Move food to the cooler zone if it browns too fast or if fat causes flare-ups. Close the hood to finish thick pieces by indirect heat.
6. Check doneness with an instant-read thermometer, and rest meat briefly before serving.

## Judging doneness

The table of doneness applies to steaks and lamb; chicken and sausages must be cooked through, to 75 °C at the centre for chicken and minced meat. Sausages in particular are often charred outside and undercooked within if cooked too hot; they are better cooked over moderate heat and turned often. Fish is done when it is opaque and just flakes.

## Faults and safety

Flare-ups, flames leaping from burning fat, blacken the food with soot. They are controlled by trimming excess fat, moving the food away from the flame and closing the lid briefly to cut off air; water should not be sprayed on a gas barbecue. Food that sticks to the bars has gone onto a grill that was dirty or not hot enough, or was moved too soon. Charring meat at high temperatures forms heterocyclic amines and polycyclic aromatic hydrocarbons, compounds that cause cancer in laboratory studies; trimming fat, avoiding heavy charring and marinating meat beforehand reduce them. Gas cylinders should be checked for leaks at the start of each season by brushing soapy water over the connections and looking for bubbles, and a barbecue should be used outdoors only, since burning gas and charcoal produce carbon monoxide. Raw meat and cooked meat should be kept on separate plates with separate tongs.`,
    sources: [{ work: "food-lab" }, MCGEE_14, { work: "pro-chef" }, { work: "modernist" }, { work: "alexander" }],
    suits: ["beef-rump", "beef-rib", "beef-striploin", "beef-flank", "lamb", "pork", "chicken", "fish", "shellfish", "sweet-corn", "nightshades", "squash"],
    related: ["grilling-under-the-oven-grill", "smoking", "cooking-a-steak", "searing", "safe-internal-temperatures", "cross-contamination"],
  },
  {
    slug: "grilling-under-the-oven-grill",
    kind: "technique",
    name: "Grilling under the oven grill",
    summary: "Cooking or browning food beneath the intense radiant heat of an overhead element, the method Americans call broiling.",
    body: `In an Australian kitchen *the grill* is the heating element at the top of the oven, or in a separate compartment above it, and grilling is the cooking of food on a rack or tray beneath it. American cooks call the same appliance the broiler and the method broiling; in a professional kitchen the equivalent is the *salamander*, a wall-mounted overhead grill used mainly for browning and gratinating. Unlike cooking on a barbecue, where the heat rises from below, the heat here comes from above, and the fat and juices fall away from the source rather than onto it.

## Why it works

The grill heats food almost entirely by radiation. An electric element glowing red-hot, or a gas burner playing over a ceramic or metal radiant, emits intense infrared energy that is absorbed by the food's surface. Radiant heat falls off sharply with distance, roughly with the square of the distance from a small source, so the height of the rack is the chief control: food a few centimetres from the element browns in a minute or two, while food 15 cm away may take several times as long. Because the heat comes from one direction only, food must be turned to cook both sides, and the surface facing the element browns far faster than the interior heats.

Grilling is at its best for thin, tender foods that cook through quickly, such as lamb cutlets, thin steaks, fish fillets, kebabs, halved tomatoes and slices of eggplant, and for browning the surface of food that is already cooked: the cheese on a gratin, toast, the sugar on a crème brûlée, the top of a moussaka or shepherd's pie.

## The appliance

Most Australian electric ovens have the grill element in the oven's roof, and some separate the grill into its own compartment above a main oven. Some include a fan grill setting, which circulates the hot air to cook thicker items more evenly from both sides. Some electric ovens are designed to grill with the door partly open, which keeps the element from cycling off; others with the door closed. The manufacturer's instruction should be followed, since the wrong practice can overheat the controls and knobs. A grill should be preheated for several minutes so that the element is glowing before the food goes under.

## Method

1. Preheat the grill on its highest setting for five minutes or so, with the rack set so that the top of the food will be about 5 to 10 cm from the element. Thicker food is placed further away.
2. Line the grill tray with foil for easier cleaning, and set a rack in it so that fat drains away from the food.
3. Dry the food, brush it lightly with oil, and season it. Fish skin, scored, crisps well under a grill.
4. Grill the food on one side until browned, then turn it and grill the second side. Thin fish fillets may be grilled on one side only, skin side up, without turning.
5. For thicker items that brown before they are done, lower the rack or reduce the heat, or finish them in a moderate oven.
6. When browning a dish, place it close to the element and watch it throughout; sugar and cheese can go from golden to burnt in well under a minute.

## Judging doneness

Thin meat and fish are judged as for any quick dry-heat method, by colour, touch or an instant-read thermometer. For browning, the cook watches the surface, which should be blistered and golden. The heat under a domestic grill is uneven, usually strongest beneath the centre of the element, and the tray may need to be turned or the food rearranged partway through.

## Faults and safety

Food that burns outside while still raw inside was too close to the element, or was too thick for grilling. Fat spitting and smoking on the tray shows a grill too hot for a fatty food, or a tray with old fat on it, which can catch fire; trays should be cleaned after each use. Paper, including baking paper, should not be placed under a grill, as it can ignite. A fire on a grill tray is smothered by turning the grill off and keeping the oven door closed, or by covering the tray with a fire blanket or a metal tray; water must not be used on burning fat.`,
    sources: [{ work: "pro-chef" }, MCGEE_14, { work: "food-lab" }, { work: "alexander" }],
    suits: ["lamb", "beef-rump", "beef-flank", "fish", "shellfish", "nightshades", "cheese"],
    related: ["grilling-and-barbecuing", "ovens", "roasting", "browning"],
  },
  {
    slug: "reverse-searing",
    kind: "technique",
    name: "Reverse searing",
    summary: "Cooking a thick steak or roast slowly in a low oven to just short of its target temperature, then searing it hard to brown the outside.",
    body: `The reverse sear inverts the usual order of cooking a thick piece of meat. Instead of browning the surface first and then cooking the interior through in a moderate oven, the cook warms the meat gently in a low oven until its centre is nearly at the desired doneness, and only then sears it, briefly and at high heat. The technique was popularised for home cooks by López-Alt in the late 2000s, and it is now widely used for steaks at least 4 cm thick, for thick pork chops and for prime roasts such as a rib of beef.

## Why it works

The conventional method of searing first and then finishing in an oven produces a steep temperature gradient within the meat. At the end of cooking, the surface is far hotter than the centre, and a band of grey, overcooked meat lies beneath the crust, sometimes a centimetre deep, before the meat turns pink. In a low oven, at about 95 to 135 °C, the outside of the meat stays only moderately hotter than the inside, and the whole piece rises slowly and evenly towards the target. When it is seared at the end, the sear lasts only a minute or two a side, too short for much heat to penetrate, and the band of overcooked meat beneath the crust is very thin. The meat comes out evenly pink almost to the crust.

The low oven also dries the surface of the meat as it cooks. A dry surface browns much faster than a wet one, since the heat of the pan goes into raising the surface temperature rather than evaporating water, so the final sear produces a deeper crust in less time.

A further advantage is control. Because the interior rises slowly, the cook has a wide window in which to take the meat from the oven at the right temperature, and carryover cooking after the sear is small, since the surface is not hot for long. The method requires no special equipment beyond an oven and a reliable thermometer, and its results are close to those of cooking sous vide followed by a sear.

## Method

1. Season the meat with salt, ideally a day ahead, leaving it uncovered on a rack in the refrigerator so that its surface dries.
2. Heat the oven to a low temperature, about 100 to 120 °C for most steaks and roasts. Set the meat on a rack over a tray so that air circulates around it.
3. Cook until the centre is about 5 to 8 °C below the final target temperature. For a medium-rare steak with a target of about 57 °C, remove it at about 49 to 52 °C. A 4 to 5 cm steak takes roughly forty-five minutes to an hour; a large roast takes several hours. Use a probe thermometer left in the meat, or check frequently with an instant-read one.
4. Take the meat from the oven. A rest at this stage is unnecessary, and the meat may wait for a short time before the sear without harm.
5. Heat a heavy pan of cast iron or carbon steel over high heat until smoking, add a thin film of high-smoke-point oil, and sear the meat for one to two minutes a side, turning it often, until deeply browned. Butter, thyme and garlic may be added for the last half-minute and spooned over. Sear the edges as well. A hot barbecue or a very hot oven may be used instead for a large roast.
6. Serve at once or after a brief rest of a minute or two; the long rest needed by conventionally seared meat is unnecessary.

## Judging doneness

The method depends on a thermometer. The meat looks nearly raw when it comes from the oven, pale outside and with no crust, and only a probe reading can show how close it is to the target. The sear raises the centre by a few more degrees, and the final temperatures are those in the table of doneness.

## When it suits and when it does not

The reverse sear suits thick cuts, from about 4 cm upward. Thin steaks, of 2 to 2.5 cm or less, cook through in the time they take to brown in a hot pan, and gain nothing from the oven stage; they are best seared conventionally. Tough, collagen-rich cuts need long moist cooking rather than this treatment. Some cooks point out that with a very thick steak cooked hot in a pan and turned every thirty seconds or so, the band of overcooked meat can also be kept narrow, and that the reverse sear's main advantage is its predictability.

## Common faults

A thick grey band under the crust means the sear went on too long or the pan was not hot enough, so that the surface took several minutes to brown. Meat overcooked at the centre was left too long in the oven or taken out too close to the target, without allowing for the rise during the sear. A weak crust usually means the surface was wet; salting a day ahead and drying the meat uncovered avoid it.`,
    sources: [{ work: "food-lab" }, { work: "modernist" }, MCGEE_14],
    suits: ["beef-rib", "beef-striploin", "beef-tenderloin", "beef-rump", "lamb", "pork"],
    related: ["searing", "cooking-a-steak", "carryover-cooking", "doneness-temperatures", "low-and-slow-and-sous-vide", "thermometers"],
  },
  {
    slug: "oils-and-their-smoke-points",
    kind: "table",
    name: "Oils and their smoke points",
    summary:
      "The approximate temperatures at which common cooking oils and fats begin to smoke, refined and unrefined, and what else decides whether an oil suits high heat.",
    body: `The smoke point of a fat is the temperature at which it begins to give off a continuous wisp of bluish smoke when heated under standard conditions. At that temperature the fat is breaking down: its triglycerides are splitting into free fatty acids and glycerol, the glycerol is breaking down further into acrolein, a compound with an acrid smell that irritates the eyes and throat, and other volatile products are forming. Food cooked in fat beyond its smoke point takes on harsh, burnt flavours. Heated further, the fat eventually reaches its flash point, at which its vapour can ignite, and then its fire point, at which it sustains a flame.

## Why the figures vary

Published smoke points for the same oil differ by 20 to 50 °C and occasionally more, and the table gives ranges for this reason. The smoke point depends less on the kind of oil than on how much free fatty acid and other minor material it contains. Refining, which removes free fatty acids, proteins, pigments and other impurities, raises the smoke point considerably; an unrefined, cold-pressed oil, which keeps these along with its flavour, smokes at a much lower temperature than the refined oil from the same seed. Within one category, the smoke point varies with the quality of the crop and the oil's age and storage. Extra virgin olive oil of high quality, low in free fatty acids, smokes at a higher temperature than poor or old oil. Oil that has been used for frying smokes at progressively lower temperatures, since each use increases its content of free fatty acids. Differences in testing method account for some of the spread.

## Smoke point and suitability

Smoke point is a useful guide, but it is not the only measure of whether an oil suits high-heat cooking, and it is not a measure of safety or health. Two other properties matter. The first is *oxidative stability*, the oil's resistance to breaking down when heated in air for a long time, which depends chiefly on its fatty-acid composition: oils high in polyunsaturated fats, such as sunflower and grapeseed, oxidise more readily than those high in monounsaturated fats, such as olive and high-oleic canola, or in saturated fats, such as coconut oil and beef dripping, even where their smoke points are similar. The second is the oil's content of natural antioxidants, such as the polyphenols and tocopherols of extra virgin olive oil, which slow oxidation. A study published in 2018 by De Alzaa, Guillaume and Ravetti, of Modern Olives, the laboratory of an Australian olive oil producer, heated common cooking oils to 240 °C and held them at 180 °C for six hours. Extra virgin olive oil formed fewer polar compounds, the usual measure of degradation, than several oils with higher smoke points, and the authors concluded that smoke point did not predict how an oil behaved under heat; oxidative stability and the proportion of polyunsaturated fat predicted it better. The study's industry connection has been noted, but its central point agrees with the wider literature.

In practice, the common cooking temperatures set the requirements. Sautéing and searing take the pan's surface to around 200 °C or above for short periods; deep frying holds oil at 160 to 190 °C for long periods; shallow frying sits between them. Any oil whose smoke point is comfortably above the temperature used is suitable for brief use. For deep frying, where the oil is held hot for a long time and reused, stability and cost matter more, and refined oils high in monounsaturated fat are the usual choice. Extra virgin olive oil is suitable for most sautéing and shallow frying, despite a common belief to the contrary, though its flavour is lost at high heat and its price makes it uneconomical for deep frying. Unrefined nut and seed oils, and toasted sesame oil, are kept for dressings and finishing, where their flavour is the point.

## How to read the table

The smoke points are approximate ranges for typical commercial products, drawn from published compilations and laboratory reports that themselves disagree. They should be read as indications of where each oil stands relative to the others, not as fixed values.`,
    columns: ["Oil or fat", "Smoke point", "Character", "Best used for"],
    rows: [
      ["Butter", "150 to 175 °C", "Milk solids brown and burn first", "Gentle sautéing, basting, finishing"],
      ["Ghee, clarified butter", "230 to 250 °C", "Milk solids removed; nutty", "Sautéing, shallow frying, Indian cooking"],
      ["Extra virgin olive oil", "190 to 215 °C", "Unrefined; high in monounsaturated fat and polyphenols", "Sautéing, shallow frying, roasting, dressings"],
      ["Olive oil, refined (light, pure)", "210 to 240 °C", "Refined; little flavour", "Frying, roasting, general cooking"],
      ["Canola oil, refined", "200 to 230 °C", "Neutral; high in monounsaturated fat", "Frying, deep frying, baking, general cooking"],
      ["Sunflower oil, refined", "225 to 230 °C", "Neutral; high in polyunsaturated fat unless high-oleic", "Frying, general cooking"],
      ["Peanut oil, refined", "225 to 235 °C", "Neutral to faintly nutty", "Stir-frying, deep frying"],
      ["Peanut oil, unrefined", "about 160 °C", "Strongly nutty", "Dressings, finishing"],
      ["Rice bran oil", "230 to 255 °C", "Neutral; stable", "Stir-frying, deep frying, searing"],
      ["Grapeseed oil", "200 to 215 °C", "Neutral; high in polyunsaturated fat", "Sautéing, dressings"],
      ["Avocado oil, refined", "250 to 270 °C", "Neutral", "Searing, high-heat cooking"],
      ["Avocado oil, unrefined", "about 200 to 250 °C", "Green, grassy; varies widely", "Dressings, moderate heat"],
      ["Coconut oil, virgin", "about 175 °C", "Coconut flavour; mostly saturated", "Moderate-heat cooking, baking"],
      ["Coconut oil, refined", "200 to 230 °C", "Neutral; mostly saturated", "Frying, baking"],
      ["Sesame oil, toasted", "about 175 °C", "Strongly flavoured", "Seasoning and finishing, not frying"],
      ["Lard", "about 180 to 200 °C", "Mild; mostly saturated and monounsaturated", "Shallow frying, roasting, pastry"],
      ["Beef dripping, tallow", "about 205 °C", "Beefy; mostly saturated and monounsaturated", "Roasting potatoes, deep frying"],
    ],
    notes: `Home-rendered lard and dripping contain more impurities than commercial ones and smoke at the lower end of their ranges. The figure for dripping and tallow is the one given in the University of Nebraska–Lincoln's peer-reviewed extension guide to cooking fats, 400 °F or about 205 °C; the 250 °C often quoted for tallow appears in compilations without a measurement behind it.

A fat that has begun to smoke in the pan should be taken off the heat and allowed to cool slightly before food goes in; the first wisps of smoke are a signal that the surface of the pan is at or above the oil's smoke point, which in searing is often deliberate and brief.

Fat heated well beyond its smoke point can ignite; what to do then is set out under deep frying.`,
    sources: [{ work: "mcgee", where: "Chapter 15, The Four Basic Food Molecules" }, { work: "food-lab" }, { work: "modernist" }, { work: "unl" }],
    related: ["fat", "oils-and-fats", "deep-frying", "searing", "stir-frying"],
  },
];
