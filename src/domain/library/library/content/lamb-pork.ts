import type { Entry } from "../entry";

const MCGEE = { work: "mcgee", where: "Chapter 3, Meat" } as const;

export const lambPork: readonly Entry[] = [
  {
    slug: "lamb",
    kind: "family",
    parent: "meat",
    name: "Lamb",
    summary: "The meat of young sheep, a fine-grained red meat with a distinctive flavour, sold in Australia as lamb, hogget or mutton by the animal's age.",
    aka: ["lamb", "hogget", "mutton", "sheep meat"],
    body: `Australia is the world's largest exporter of sheep meat, and at home lamb has long been the meat of the Sunday roast and the barbecue chop. Because the animal is small and slaughtered young, its cuts are smaller and more uniformly tender than those of beef, and many of them can be cooked either quickly or slowly with good results.

## Lamb, hogget and mutton

Australian sheep meat is classified by age, judged from the animal's teeth. Under the AUS-MEAT definitions, revised in 2019 to match New Zealand's, **lamb** is from a sheep under twelve months old or without any permanent incisor teeth in wear. **Hogget** is from a female or castrated male with one or two permanent incisors in wear, usually an animal of roughly one to two years. **Mutton** is from an older female or castrated male. Flavour and firmness both increase with age. Lamb is mild and tender; hogget is fuller in flavour and a little firmer, and suits the same cuts and methods with slightly longer cooking; mutton has a pronounced, gamey character and firm flesh that is best braised or stewed for a long time. Mutton was the everyday meat of colonial Australia and is now sold mainly by specialist butchers.

## What distinguishes lamb

Lamb has a finer grain than beef and a paler red colour, which deepens with age. Its characteristic flavour lies chiefly in its fat. Research for the Australian industry attributes the "mutton" note mainly to branched-chain fatty acids in sheep fat, which increase with age, and a separate "pastoral" note to skatole and related compounds from a pasture diet. Trimming the external fat therefore moderates the flavour, and cuisines that favour mutton often pair it with assertive spices. Lamb fat has a high melting point and turns waxy as it cools on the plate, so lamb is served hot, or carved thin when cold.

## A short history

Sheep came to Australia with the First Fleet, and by the middle of the nineteenth century wool had made them the colonies' chief source of wealth; for a century afterwards the country was said to ride on the sheep's back. The meat that came with the wool was mutton, from wethers and ewes past their best years for fleece, and mutton was the everyday meat of colonial Australia, roasted, boiled, curried and stewed, and eaten at every meal on the stations. A boned leg of mutton, stuffed and roasted, was called *colonial goose*. Lamb became the usual meat in the second half of the twentieth century, as breeds raised for meat rather than wool and the export of frozen lamb grew, and the roast leg of lamb displaced mutton as the Sunday joint.

Sheep meat belongs to many other cuisines that have since become Australian: the lamb and mutton of Greece, Lebanon, Turkey and North Africa, roasted whole on the spit or slow-cooked with spices; the mutton curries of India and Pakistan; and the lamb skewers of western China.

## The carcase and its cuts

A lamb carcase is small enough to be broken down by a butcher into a handful of primal cuts. From the front, the **forequarter** contains the neck, the shoulder, the fore shank and the breast; the **rack** follows along the ribs; the **loin** runs along the back behind it and holds the backstrap and the small tenderloin; and the **hindquarter** comprises the rump, or chump, and the leg with its hind shank. As in beef, the muscles along the back are the tenderest and the shoulder, neck and shanks the hardest-worked. The difference is narrower than in beef, and a lamb shoulder can be roasted as well as braised.

## Choosing a cut

The rack, the loin and its backstrap, and the rump are cooked quickly by dry heat and served pink. The leg is roasted, either pink or, in the older Australian manner, well done. The shoulder, neck, forequarter chops and shanks are cooked slowly, in liquid or in a covered dish in a low oven, until their connective tissue has softened. Where a recipe asks for diced lamb and names no cut, boneless shoulder is the most useful choice, being well marbled and forgiving.

## Buying and storage

Lamb is produced throughout the year, though new-season or spring lamb, born in winter and early spring, reaches the market from late spring. Good lamb has firm, fine-grained flesh of a light to medium red and firm white fat. Much Australian lamb is sold under Meat Standards Australia, which for lamb sets requirements for how the animals and carcases are handled rather than awarding stars, as described under buying meat in Australia. Fresh lamb keeps for three to five days at or below 5 °C, and mince for one to two days. Allow about 200 g of boneless lamb a person, 250 to 300 g of a leg on the bone, and 350 to 400 g of a bony braising cut such as neck or shank.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }],
    practice: [
      {
        name: "Lamb loin chops with rosemary and lemon",
        serves: 4,
        shows: "The tender cuts of the back cooked fast and served pink, with the fat edge rendered first so that it is crisp rather than waxy.",
        ingredients: [
          "8 lamb loin chops, about 2.5 cm thick",
          "1½ tsp salt",
          "1 tbsp olive oil",
          "2 tsp rosemary, finely chopped",
          "1 clove garlic, crushed",
          "1 lemon, cut into wedges",
        ],
        steps: [
          "Salt the chops at least 40 minutes ahead and leave them uncovered in the refrigerator. Mix the oil, rosemary and garlic and rub it over the chops.",
          "Heat a large heavy pan over a medium-high heat. Stand the chops on their fat edges, several at a time, held together with tongs, for 2 to 3 minutes, until the fat is golden and rendered.",
          "Lay them flat and cook for 3 to 4 minutes a side, until well browned and the eye reads 55 °C.",
          "Rest the chops for 5 minutes and serve them with the lemon.",
        ],
      },
      {
        name: "Irish stew",
        serves: 4,
        shows:
          "The bony, hard-worked neck cooked slowly in water, without browning, into a pale stew. Part of the potato falls apart and thickens the liquid; the rest keeps its shape.",
        ingredients: [
          "1.2 kg lamb neck chops",
          "2 tsp salt",
          "1 kg floury potatoes, peeled",
          "2 brown onions, thickly sliced",
          "2 carrots, cut into thick rounds",
          "4 sprigs thyme",
          "1 bay leaf",
          "750 ml water",
          "2 tbsp flat-leaf parsley, chopped",
          "black pepper, to taste",
        ],
        steps: [
          "Heat the oven to 150 °C (130 °C fan). Cut a third of the potatoes into thin slices and the rest into large chunks.",
          "Layer the sliced potato, onions, lamb, carrots, thyme and bay in a heavy ovenproof pot, seasoning each layer with salt and pepper. Pour in the water, which should come almost to the top of the meat.",
          "Bring to a simmer on the stove, cover and cook in the oven for 1 hour.",
          "Lay the potato chunks on top, cover again and cook for a further 1 to 1¼ hours, until the meat comes from the bone and the chunks are tender. Skim off any fat, taste for salt and scatter with parsley.",
        ],
      },
    ],
    diagram: "lamb-cuts",
    groups: [
      { title: "Fast and hot", members: ["lamb-rack", "lamb-loin", "lamb-backstrap", "lamb-rump"] },
      { title: "Roast", members: ["lamb-leg"] },
      { title: "Low and slow", members: ["lamb-shoulder", "lamb-shank", "lamb-neck", "lamb-forequarter-chops"] },
    ],
    related: ["buying-meat-in-australia", "roasting", "braising", "slow-cooking-tough-cuts", "doneness-temperatures"],
  },
  {
    slug: "lamb-shoulder",
    kind: "ingredient",
    parent: "lamb",
    name: "Shoulder",
    summary: "The front shoulder of the lamb, a well-marbled cut with plenty of connective tissue, slow-roasted on the bone or diced for braising.",
    aka: ["lamb shoulder", "shoulder of lamb", "boned lamb shoulder", "rolled lamb shoulder", "lamb shoulder roast", "diced lamb", "square cut shoulder"],
    body: `Carrying more fat and connective tissue than the leg, the shoulder is the most versatile of the lamb cuts and, for many cooks, the most flavourful.

## Where it comes from

It is cut from the forequarter, over the shoulder blade and upper foreleg, between the neck and the rack. It contains a number of small muscles running in different directions, separated by seams of fat and connective tissue, with the blade bone and part of the foreleg bone within it.

## Structure

The muscles work constantly in carrying the animal's weight, and their fibres are coarser than those of the loin. The shoulder is well marbled and has a substantial layer of external fat. Its collagen makes it chewy when cooked to pink, but it is not so tough that it cannot be roasted, and cooked long it becomes very tender and moist. Its fat is what lets it be slow-roasted without liquid: as the collagen softens over hours, the fat melts and bastes the meat from within, so that it stays moist where a leaner cut would dry.

## A short history

Wherever sheep are kept, the shoulder is cooked slowly. In Greece *kleftiko*, lamb sealed in paper or a pot and baked for hours, takes its name from the *klephts*, the bandits of the mountains, who by tradition cooked meat in sealed pits so that no smoke would give them away. The *méchoui* of North Africa roasts a whole lamb or its shoulders slowly over embers or in a clay oven, and the shoulder is the cut of the Persian and Arab stews with fruit and the North African tagines. In Australia the roast leg was long the Sunday joint and the shoulder the cheaper cut for chops and stews; the whole shoulder slow-roasted until it can be pulled apart with a spoon is a more recent household dish.

## Buying

The shoulder is sold whole on the bone, as a *square-cut shoulder* with the neck and shank removed, boned and rolled, or diced. A whole shoulder on the bone of about 2 kg serves four to six. Diced lamb sold without a stated cut is usually shoulder, but may include leg, which cooks faster and drier.

## The roasting tin and the pot

A whole shoulder needs a heavy roasting tin that holds it with a little room, and either a lid or a tight covering of foil, since it is cooked covered for most of its time. A layer of baking paper under the foil keeps acid ingredients such as lemon or tomato from touching the metal. A lidded oval roaster or a large enamelled cast-iron pot serves as well and also braises. Diced shoulder needs a heavy pot of 4 to 5 litres. The roasting tin does several jobs in any kitchen; a clay *tagine* is attractive at the table but cooks no better than a heavy lidded pot.

## Cooking

A whole shoulder on the bone is best slow-roasted, covered for most of the time, in an oven of about 160 to 180 °C, until the meat can be pulled from the bone with a fork. Australian Lamb's recipes brown a shoulder of about 1.5 kg in a hot oven for half an hour and then cook it covered for two to two and a half hours more; a larger shoulder or a lower oven takes longer. The browning may instead be left to the end, with the shoulder uncovered and the oven raised. Greek *kleftiko* and many Middle Eastern dishes treat it this way. Boned and rolled, it roasts more evenly and carves into neat slices, though it still benefits from slower cooking than the leg. Diced, it is the standard cut for curries, tagines, navarins and Irish stew, and is braised for one and a half to two hours.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, MCGEE, { work: "larousse" }],
    substitutes: [
      { slug: "lamb-neck", name: "Neck", note: "Richer still, with more bone" },
      { slug: "lamb-forequarter-chops", name: "Forequarter chops", note: "The same muscles, cut through the bone" },
      { slug: "lamb-leg", name: "Leg", note: "Leaner, for roasting to pink rather than slow cooking" },
    ],
    related: ["slow-cooking-tough-cuts", "braising", "roasting", "carving", "roasting-tin"],
    practice: [
      {
        name: "Slow-roasted lamb shoulder with garlic and potatoes",
        serves: 6,
        shows:
          "A fatty, collagen-rich cut cooked covered in a moderate oven for hours, with no liquid but what the lamb and the potatoes give, until it can be pulled from the bone with a spoon.",
        ingredients: [
          "1 lamb shoulder on the bone, about 2 kg",
          "2½ tsp salt",
          "1 head garlic, cloves separated and peeled",
          "4 sprigs rosemary",
          "2 tbsp olive oil",
          "1.2 kg waxy potatoes, cut into thick slices",
          "1 brown onion, sliced",
          "1 lemon, juiced",
          "125 ml water",
        ],
        steps: [
          "Salt the lamb the day before, or a few hours ahead. Heat the oven to 160 °C (140 °C fan).",
          "Cut small slits all over the lamb with a knife and push a sliver of garlic and a few rosemary leaves into each. Rub it with the oil.",
          "Toss the potatoes and onion in a roasting tin with the remaining garlic, a pinch of salt, the lemon juice and the water. Lay the lamb on top, skin side up.",
          "Cover with baking paper and then tightly with foil and roast for 3½ to 4 hours, until the meat comes away from the bone when pressed with a spoon.",
          "Uncover, raise the oven to 220 °C (200 °C fan) and roast for 20 to 30 minutes, until the lamb is browned and the potatoes golden at the edges. Rest for 15 minutes, then pull the meat into pieces with two spoons and spoon over the juices.",
        ],
      },
      {
        name: "Lamb shoulder with apricots and spices",
        serves: 6,
        shows:
          "Diced shoulder braised in a spiced liquid in the North African manner. The fruit and spice suit the full flavour of the shoulder, and the shorter time suits meat cut small.",
        ingredients: [
          "1.4 kg boneless lamb shoulder, cut into 4 cm pieces",
          "2 tsp salt",
          "2 tbsp olive oil",
          "2 brown onions, diced",
          "3 cloves garlic, crushed",
          "1 tbsp ginger, finely grated",
          "2 tsp ground cumin",
          "2 tsp ground coriander",
          "1 tsp ground cinnamon",
          "½ tsp ground turmeric",
          "400 g tinned diced tomatoes",
          "500 ml chicken stock",
          "150 g dried apricots",
          "1 tbsp honey",
          "½ cup coriander leaves",
          "40 g flaked almonds, toasted",
        ],
        steps: [
          "Salt the lamb an hour ahead. Heat the oven to 160 °C (140 °C fan).",
          "Dry the lamb and brown it in the oil in a heavy ovenproof pot over a medium-high heat, in batches, about 6 minutes a batch. Lift it out.",
          "Cook the onions in the pot over a medium heat for 10 minutes. Add the garlic, ginger and spices and stir for a minute, until fragrant.",
          "Add the tomatoes and stock, scrape the base clean and return the lamb. Bring to a simmer, cover and cook in the oven for 1 hour.",
          "Stir in the apricots and honey and cook for a further 45 minutes to 1 hour, until the lamb is tender. Skim the fat, taste for salt, and scatter with the coriander and almonds. Serve with couscous.",
        ],
      },
    ],
  },
  {
    slug: "lamb-rack",
    kind: "ingredient",
    parent: "lamb",
    name: "Rack",
    summary: "The row of rib bones and their eye of meat between the shoulder and the loin, roasted whole or cut into cutlets.",
    aka: ["rack of lamb", "lamb rack", "lamb racks", "lamb cutlets", "lamb cutlet", "frenched lamb cutlets", "frenched rack", "crown roast"],
    body: `Roasted whole or cut into cutlets, the rack is the lamb cut most often chosen for an occasion.

## Where it comes from

This is the rib section of the back, behind the shoulder and in front of the loin. An Australian rack usually carries eight ribs, though the trade specification allows fewer or more. Its main muscle, the eye, is the forward continuation of the backstrap that runs along the loin.

## Structure

The eye is fine-grained and tender, with moderate marbling. Over it lies a layer of fat and a thin outer muscle, the *cap*, which some butchers remove to leave the eye bare. The bones give some protection from the heat during roasting.

## Cooking

A whole rack is seared on its fat side until browned and then roasted in a hot oven, about 200 to 220 °C, for fifteen to twenty-five minutes depending on its size and the doneness required, less than MLA's roasting chart allows for a rack put in unseared, 24 minutes per 500 g at 200 °C for rare and 33 for medium, and rested for ten minutes before it is cut between the bones. It is usually served pink. Cutlets are pan-fried or grilled over high heat for two to three minutes a side, or crumbed and shallow-fried, a dish long familiar in Australian households. Two racks may be tied in a ring, bones outward, as a *crown roast*, or interlocked as a *guard of honour*.

## Buying

A rack is sold with the bones *frenched*, scraped clean of meat and fat for a few centimetres, or with the bones left covered. It may be *cap on* or *cap off*. A rack of eight ribs serves two or three, allowing three or four cutlets each. The fat cover should be white and firm, and the eye of good size relative to the bone.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, { work: "larousse" }],
    substitutes: [
      { slug: "lamb-loin", name: "Loin", note: "Loin chops for cutlets, a little firmer" },
      { slug: "lamb-backstrap", name: "Backstrap", note: "The same eye without bone or fat" },
    ],
    related: ["searing", "roasting", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "lamb-loin",
    kind: "ingredient",
    parent: "lamb",
    name: "Loin",
    summary: "The back between the rack and the rump, holding the backstrap and the tenderloin, cut into loin chops or roasted whole.",
    aka: ["lamb loin", "loin of lamb", "lamb loin chops", "loin chops", "lamb shortloin", "saddle of lamb", "lamb noisettes"],
    body: `The tenderest part of the lamb, the loin is cut into chops that are each a small T-bone, among the best of all cuts for the grill.

## Where it comes from

It runs along the back from the last rib to the rump. On one side of the backbone lies the long *eye of loin*, sold boneless as the backstrap; on the other, beneath it, the small tenderloin. The section between the rack and the rump is the *shortloin*, and the two loins left joined across the backbone form the *saddle*, a classical roasting joint.

## Structure

Both muscles do little work and are fine-grained and tender. The eye is covered by a layer of fat and, along its outer edge, a flap of thinner, tougher belly meat, which butchers usually trim or roll around the eye.

## Cooking

Loin chops are grilled, barbecued or pan-fried over high heat for three to four minutes a side and served pink, with the fat edge first rendered against the hot pan. A boned and rolled loin, often stuffed, is roasted in a hot oven and served pink. Cut into thick rounds and tied, the boned loin gives *noisettes*. Because it is lean within the muscle, the loin dries quickly once cooked past medium.

## Buying

Loin chops are cut across the shortloin through the backbone, with the eye on one side of the bone and a smaller piece of tenderloin on the other. Chops of 2.5 to 3 cm hold their pinkness better than thin ones. A saddle or a whole rolled loin usually has to be ordered from a butcher.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, { work: "larousse" }],
    substitutes: [
      { slug: "lamb-rack", name: "Rack", note: "Cutlets in place of chops" },
      { slug: "lamb-backstrap", name: "Backstrap", note: "The same eye, boneless" },
      { slug: "lamb-rump", name: "Rump", note: "Firmer and fuller in flavour" },
    ],
    related: ["searing", "grilling-and-barbecuing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "lamb-backstrap",
    kind: "ingredient",
    parent: "lamb",
    name: "Backstrap",
    summary: "The boneless eye of the lamb loin, trimmed of fat and sinew, a small tender cut cooked quickly and served pink.",
    aka: ["lamb backstrap", "lamb backstraps", "backstraps", "eye of loin", "lamb eye of loin", "lamb fillet", "lamb fillets", "lamb tenderloin"],
    body: `*Backstrap* is the Australian name, used throughout the trade and in recipes, for the boneless eye of the lamb loin: lean, tender, quick to cook, and among the dearest lamb cuts by weight.

## Where it comes from

The muscle runs along either side of the backbone through the loin, and is the same one that forms the eye of the rack and the larger part of the loin chop. It is sold fully trimmed of its fat cover and the tough membrane, the silverskin, beneath it. The much smaller tenderloin, from under the backbone, is sold as *lamb fillet* and is cooked in the same way in even less time.

## Structure

The backstrap has very fine fibres, almost no connective tissue and little marbling. Without its fat or bone it has no protection against overcooking, and it becomes dry and grey if cooked much beyond medium.

## Cooking

A backstrap is seared over high heat in a pan or on the barbecue for three to four minutes a side, according to thickness, until well browned and pink within, then rested for five minutes and sliced across the grain. A short marinade of oil, garlic and herbs or spices suits it. Because the thin end cooks faster than the thick, backstraps of even shape, or two placed nose to tail, give the most even result. It is also used in salads and wraps, and sliced thin for stir-frying.

## Buying

Backstraps are usually 150 to 250 g each, enough for one or two serves, and are sold singly or in packs. The meat should be a fresh red, with any residual fat white and firm.`,
    sources: [{ work: "mla" }, { work: "alexander" }, MCGEE],
    substitutes: [
      { slug: "lamb-rump", name: "Rump", note: "Thicker, more flavour, a little firmer" },
      { slug: "lamb-loin", name: "Loin", note: "On the bone, with fat" },
    ],
    related: ["searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "lamb-leg",
    kind: "ingredient",
    parent: "lamb",
    name: "Leg",
    summary: "The hind leg, the traditional Australian roast, a large lean joint sold whole on the bone, easy-carve or butterflied.",
    aka: ["leg of lamb", "lamb leg", "lamb leg roast", "butterflied lamb leg", "butterflied leg of lamb", "easy carve leg", "lamb leg steaks"],
    body: `Studded with garlic and rosemary and served with roast vegetables and gravy, a roast leg of lamb has been the centre of the Australian Sunday dinner for generations.

## Where it comes from

The cut runs from the hip to the shank of the hind leg. A whole leg may include the chump, the top of the hip, or have it removed; the *short-cut* leg has the chump off. It contains several large muscles, including the topside, silverside and knuckle, which in beef are sold separately.

## Structure

The leg muscles are lean, with moderate connective tissue and little marbling, and are covered with a thin layer of fat. They are tougher than the loin but tender enough to roast. Because the muscles run in different directions, carving is easiest by following the bone and slicing each muscle across its own grain.

## A short history

The roast leg was the joint of the English Sunday dinner, served with mint sauce, the sharp sauce of chopped mint, vinegar and sugar that English cooks had long put with lamb, and in Australia it became the national roast as lamb replaced mutton in the second half of the twentieth century. The French *gigot*, roasted pink with garlic and served with white beans, and the Greek leg roasted with lemon, oregano and potatoes, are its relatives, and the butterflied leg cooked over coals belongs to the Middle Eastern and Mediterranean grill as much as to the Australian barbecue.

## Buying

The leg is sold whole on the bone, as an *easy-carve* leg with the hip bone removed and the shank bone left in, boned and rolled, butterflied, or as smaller *mini roasts* from single muscles. A whole leg serves six to eight. Allow about 250 to 300 g of bone-in weight a person.

## The gear

A leg needs a roasting tin with a rack, or a bed of thickly sliced onion, to lift it off its fat, and a probe thermometer, since the cooking times given by weight are only a starting point and a leg varies in thickness along its length. A long carving knife and a carving fork with a board large enough to hold the leg complete the set. A butterflied leg needs only a barbecue with a lid and a pair of long tongs.

## Cooking

A whole leg on the bone, typically 2 to 2.5 kg, is roasted at about 180 °C for about 30 minutes per 500 g to reach medium, some two to two and a half hours, a little less for pink, and rested for fifteen to twenty minutes. Older Australian recipes cooked it well done; it is now more often served pink, though a leg slow-roasted for five or six hours until it falls from the bone is a well-established alternative. A *butterflied* leg, boned and opened flat, is grilled or barbecued over moderate heat in about thirty to forty minutes, and its uneven thickness gives slices from pink to well done. Diced leg suits kebabs and quick curries, and leg steaks are grilled.`,
    sources: [{ work: "mla" }, { work: "alexander" }, { work: "river-cottage" }, { work: "larousse", where: "Gigot" }],
    substitutes: [
      { slug: "lamb-shoulder", name: "Shoulder", note: "Fattier, better slow-roasted" },
      { slug: "lamb-rump", name: "Rump", note: "A small roast for two" },
    ],
    related: ["roasting", "carving", "resting-meat", "doneness-temperatures", "carryover-cooking", "thermometers"],
  },
  {
    slug: "lamb-rump",
    kind: "ingredient",
    parent: "lamb",
    name: "Rump",
    summary: "The boneless top of the hip between the loin and the leg, a small, full-flavoured roast for one or two, sold on the bone as chump chops.",
    aka: ["lamb rump", "lamb rumps", "lamb chump", "chump chops", "lamb chump chops", "chump"],
    body: `A small, thick, boneless joint, the lamb rump roasts in less than half an hour and gives more flavour than the backstrap for less money.

## Where it comes from

The rump, also called the *chump*, is the section at the top of the hindquarter between the loin and the leg, over the hip bone. Boned out, it gives a compact muscle of about 200 to 300 g with a layer of fat on one side. Cut across the bone, the same section gives *chump chops*, which contain part of the hip bone.

## Structure

The rump works a little harder than the loin, so its fibres are slightly coarser and the meat firmer, with more marbling and a stronger flavour. It remains tender when cooked to pink.

## Cooking

A whole rump is seared on its fat side until the fat has rendered and browned, turned to brown the other faces, and finished in an oven at about 200 °C for ten to fifteen minutes, then rested for five to ten minutes and sliced across the grain. Scoring the fat in a fine crosshatch helps it render. It may also be grilled or barbecued whole over moderate heat. Chump chops are grilled or pan-fried like loin chops and are a little chewier around the bone.

## Buying

Rumps are sold singly, usually *cap on*, with the fat layer left in place, which is the better choice for roasting. One rump serves one generously or two with plenty of accompaniment. Chump chops are cheaper than loin chops and are sold alongside them.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "lamb-backstrap", name: "Backstrap", note: "Leaner, more tender, cooks faster" },
      { slug: "lamb-loin", name: "Loin", note: "Loin chops for chump chops" },
    ],
    related: ["searing", "roasting", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "lamb-shank",
    kind: "ingredient",
    parent: "lamb",
    name: "Shank",
    summary: "The lower leg of the lamb, a sinewy cut on the bone that becomes gelatinous and tender after long braising.",
    aka: ["lamb shank", "lamb shanks", "frenched lamb shanks"],
    body: `Once among the cheapest cuts in the butcher's case, lamb shanks have become a fixture of Australian winter cooking, in restaurants and at home, braised whole and served one to a person.

## Where it comes from

The cut is the lower part of the leg, from the knee down. The *fore shank*, from the front leg, is the smaller and more common in Australian shops; the *hind shank*, from the rear leg, is larger and meatier and is often left attached to a whole leg.

## Structure

The shank's muscles are small and heavily worked, wrapped in connective tissue and attached to the bone by tendons. It has little intramuscular fat. Cooked quickly, it is tough and stringy; cooked slowly, its collagen dissolves into gelatine, which gives the meat a soft, sticky texture and the sauce a glossy body.

## Cooking

Shanks are browned and then braised, covered, in wine, stock or tomato at a bare simmer or in an oven at about 150 to 160 °C, for two to three hours, until the meat begins to come away from the bone. A pressure cooker takes about forty-five minutes to an hour. They suit red wine and rosemary, Moroccan spices and preserved lemon, and white beans. Cooked a day ahead and chilled in their liquid, they can be lifted from the set fat before reheating, which also improves the sauce.

## Buying

Shanks are sold whole, often *frenched*, with the knuckle end trimmed and the bone cleaned to give a neat handle, or cut in half across the bone. A fore shank of about 350 to 450 g serves one, and shanks of similar size should be chosen so that they are ready together.`,
    sources: [{ work: "mla" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "lamb-neck", name: "Neck", note: "Similar texture, less tidy to serve" },
      { slug: "lamb-shoulder", name: "Shoulder", note: "More fat, less gelatine" },
    ],
    related: ["braising", "slow-cooking-tough-cuts", "pressure-cooker"],
  },
  {
    slug: "lamb-neck",
    kind: "ingredient",
    parent: "lamb",
    name: "Neck",
    summary: "The neck of the lamb, cut into chops, rosettes or a boneless fillet, rich and well marbled and best cooked slowly.",
    aka: ["lamb neck", "lamb neck chops", "neck chops", "lamb neck rosettes", "neck rosettes", "lamb neck fillet", "neck fillet", "scrag end"],
    body: `Cheap and full of flavour, the neck is the traditional meat of Irish stew and Lancashire hotpot.

## Where it comes from

It lies at the front of the forequarter, ahead of the shoulder. Butchers sell it cut across the vertebrae into *neck chops*, boned and rolled and sliced into *rosettes*, or as the *neck fillet*, the boneless muscle running along the top of the neck into the shoulder. In older British usage the bony lower end is the *scrag end* and the meatier part nearer the shoulder the *middle neck*.

## Structure

The neck is made up of many small, active muscles with a high proportion of connective tissue and generous marbling. The vertebrae add flavour and gelatine to a braise.

## Cooking

Neck chops and rosettes are braised or stewed for one and a half to two hours, until the meat is tender and falls from the bone. The gelatine they release gives body to the cooking liquid without the need for a thickener, and the fat that rises is best skimmed off. The neck fillet is more versatile; its marbling allows it to be grilled or barbecued to medium, sliced thinly across the grain, as well as braised.

## Buying

Neck chops are sold in most butchers and some supermarkets. Rosettes and neck fillets are less common and may need to be ordered. Bone-in neck carries a good deal of bone, and about 300 to 400 g a person is usual.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "lamb-shoulder", name: "Shoulder", note: "Diced, less bone" },
      { slug: "lamb-forequarter-chops", name: "Forequarter chops", note: "Larger, a little leaner" },
      { slug: "lamb-shank", name: "Shank", note: "More gelatinous, one to a serve" },
    ],
    related: ["stewing", "braising", "slow-cooking-tough-cuts"],
  },
  {
    slug: "lamb-forequarter-chops",
    kind: "ingredient",
    parent: "lamb",
    name: "Forequarter chops",
    summary: "Large, inexpensive chops cut across the lamb shoulder through the bone, grilled on the barbecue or braised.",
    aka: ["forequarter chops", "lamb forequarter chops", "forequarter chop", "shoulder chops", "lamb shoulder chops", "barbecue chops"],
    body: `Cheap, large and full-flavoured, the forequarter chop is the everyday Australian lamb chop, as much at home on the barbecue as in the casserole.

## Where it comes from

The chops are cut across the shoulder of the lamb, through the blade and the end of the backbone, from the section between the neck and the rack. Each chop is a cross-section of the many muscles of the shoulder, with pieces of bone and seams of fat and connective tissue between them.

## Structure

Because each chop holds several muscles running in different directions, its texture is uneven. The meat is well marbled and flavourful, but the connective tissue makes it chewy when cooked quickly, particularly near the bone.

## Cooking

Grilled or barbecued over moderate to high heat for four to five minutes a side, to medium or a little beyond, so that the fat has rendered, they are chewy but well flavoured, and a marinade helps them. Braised, browned first and then cooked slowly in liquid for one and a half to two hours, they become tender, and the bone and fat enrich the sauce. Australian chop casseroles and curries, and many versions of Irish stew, use them.

## Buying

The chops vary in size and in their proportion of bone across the shoulder. Thicker chops, about 2 cm, are better for grilling, as they brown before drying out. They are among the cheapest lamb cuts and are often sold in bulk packs.`,
    sources: [{ work: "mla" }, { work: "alexander" }],
    substitutes: [
      { slug: "lamb-shoulder", name: "Shoulder", note: "The same meat, diced or whole" },
      { slug: "lamb-neck", name: "Neck", note: "Richer, for braising" },
      { slug: "lamb-loin", name: "Loin", note: "Loin chops, more tender and dearer, for the grill" },
    ],
    related: ["grilling-and-barbecuing", "braising", "stewing"],
  },
  {
    slug: "lamb-mince",
    kind: "ingredient",
    parent: "lamb",
    name: "Mince",
    summary: "Minced lamb from the forequarter and trimmings, used for kofta, moussaka, shepherd's pie and spiced meatballs.",
    aka: ["lamb mince", "minced lamb", "ground lamb"],
    body: `Minced from the shoulder, neck, breast and the trimmings of other cuts, lamb mince is generally fattier than ordinary beef mince.

## Character

The fat carries lamb's characteristic flavour, which is stronger in mince than in a lean roast, and it stands up to spices. It is the usual meat for kofta and kebabs, moussaka, shepherd's pie (the lamb counterpart of the beef cottage pie), Middle Eastern pastries and stuffed vegetables, and lamb burgers.

## Cooking

Lamb mince is browned in a hot, dry pan without crowding, so that it fries rather than stews in its own liquid, and the rendered fat is often poured off before the other ingredients are added. For kofta and meatballs, its fat keeps the mixture moist on the grill. Mincing spreads the bacteria from the surface of the meat through the whole mass, and FSANZ advises cooking all mince to 75 °C at the centre, so lamb burgers and kofta are cooked through rather than served pink.

## Buying and storage

Fat content varies by butcher; mince from shoulder alone is a reliable choice, and a butcher will mince a chosen piece on request. Fresh mince keeps for one to two days at or below 5 °C and freezes well, preferably flattened in its bag so that it thaws quickly in the refrigerator.`,
    sources: [{ work: "fsanz" }, { work: "mla" }, { work: "alexander" }],
    substitutes: [{ slug: "lamb-shoulder", name: "Shoulder", note: "Minced at home or by the butcher" }],
    related: ["safe-internal-temperatures", "browning", "grilling-and-barbecuing"],
  },
  {
    slug: "pork",
    kind: "family",
    parent: "meat",
    name: "Pork",
    summary: "The meat of pigs, pale and mild, whose cuts range from the very lean loin and fillet to the fat-layered belly and shoulder.",
    aka: ["pork"],
    body: `Pork is among the most widely eaten meats in the world and, in Australia, belongs to two traditions: the British roast with its crackling and the Christmas ham, and the Chinese, Vietnamese and other Asian cooking in which pork is the everyday meat. Pigs are bred and fed to grow quickly and are slaughtered young, usually at around five to six months, so most cuts are tender, and a cut's fat, more than its connective tissue, usually decides how it is cooked.

## What distinguishes pork

Pork is pale pink when raw and turns white or pale grey when cooked through. It is classed as a red meat nutritionally but is lighter in colour than beef or lamb because its muscles contain less myoglobin, the pigment that stores oxygen in the muscle. Its flavour is mild and slightly sweet. The fat is softer than that of beef or lamb and melts at a lower temperature. Breeding for lean meat has made modern Australian pork far leaner than that of a generation ago, and the loin and the fillet have little marbling and dry quickly when overcooked; many cooks now brine them.

The pig's skin is cooked and eaten, which is unusual among the meats. Roasted dry at high heat, the skin of the loin, belly, shoulder or leg puffs into **crackling**; simmered, it releases a great deal of gelatine, and trotters and hocks are added to stocks and terrines for that reason.

## A short history

The pig was domesticated in the Near East and, separately, in China some nine to ten thousand years ago, and it became the meat animal of the household rather than of the herd: it eats scraps, needs little land and turns its feed into meat faster than any other domestic animal. Across Europe and China the household pig, fattened through the year and killed in the cold months, gave fresh pork for a feast and salted, smoked and dried pork for the rest of the year. Judaism and Islam forbid it, and so it is absent from much of the cooking of the Middle East and North Africa.

Pigs came to Australia with the First Fleet. Through the nineteenth century they were kept largely on dairy farms, fed on the skim milk and whey left from butter- and cheese-making, and much of their meat was cured as bacon and ham. Fresh pork came to the Australian table as the roast with crackling and apple sauce of the British tradition, and later as the Cantonese roast pork and char siu that hang in the windows of Chinatown barbecue shops, the pork mince of Vietnamese and Thai cooking, and the sausages and cured meats of the European migrants.

## The carcase and its cuts

The **shoulder**, at the front, contains the neck muscle sold as scotch fillet or collar butt, the blade, and the hand or forehock below it. Behind it, the **loin** runs the length of the back, giving the rack with its cutlets at the front, loin chops and roasts further back, and the fillet beneath. The **belly** lies beneath the loin and carries the spare ribs. The **leg**, the hind leg, is the largest joint and is the source of ham. The hocks are the lower legs.

## Choosing a cut

The fillet and cutlets are cooked fast at high heat. The loin and the leg are roasted, often with their skin on for crackling, and the loin is also cut into chops and steaks. The shoulder, belly, hocks and ribs are cooked slowly, by roasting at a low temperature, braising or smoking, until their fat has rendered and their connective tissue softened. The shoulder is the cut for pulled pork; the belly for crackling and for Chinese braised and roast pork.

## Doneness and safety

Pork was long cooked until grey throughout for fear of the parasite *Trichinella spiralis*. Wildlife Health Australia reports that *T. spiralis* has never been diagnosed in an animal in Australia and that the country's domestic pigs are free of the other species of the parasite too, and modern production has greatly reduced the risk elsewhere. Australian Pork Limited, the industry body, says that whole cuts may be eaten with a hint of pink in the middle, mince and sausages excepted. The Food Safety Information Council recommends cooking pork steaks and pieces to 70 °C and roasts to 70 to 75 °C at the centre, then resting them for three to five minutes. In the United States the Department of Agriculture lowered its figure for whole cuts in 2011 to 63 °C followed by a three-minute rest, at which pork is faintly pink and markedly juicier. Minced pork and sausages are different, as explained under pork mince, and are cooked to 75 °C at the centre.

## Buying and storage

All fresh pork sold in Australia is Australian-grown. Imported pork may be used only in processed products, and a large share of the ham and bacon sold here is made from it, as the country-of-origin label shows. Labels such as *free range* and *outdoor bred, raised indoors on straw* describe how the pigs were kept; there is no legal definition of either, and they mean most when certified, as set out under buying meat in Australia. Good pork is pale pink, firm and only slightly moist, with white fat; meat that is very pale, soft and wet gives up its water on cooking. It keeps for three to five days at or below 5 °C, mince for one to two days.`,
    sources: [{ work: "fsanz" }, MCGEE, { work: "river-cottage" }, { work: "food-lab" }, { work: "alexander" }],
    practice: [
      {
        name: "San choy bow",
        serves: 4,
        shows:
          "Pork mince stir-fried quickly over a high heat, broken up as it cooks and cooked through, as all mince must be, before it is seasoned and served in lettuce cups.",
        ingredients: [
          "500 g pork mince",
          "1 tbsp vegetable oil",
          "2 cloves garlic, finely chopped",
          "1 tbsp ginger, finely chopped",
          "6 dried shiitake mushrooms, soaked, stemmed and finely diced",
          "225 g tinned water chestnuts, drained and finely diced",
          "1 tbsp Shaoxing wine",
          "2 tbsp oyster sauce",
          "1 tbsp soy sauce",
          "1 tsp sesame oil",
          "3 spring onions, thinly sliced",
          "1 iceberg lettuce, leaves separated into cups",
        ],
        steps: [
          "Heat a wok over a high heat until it smokes, add the oil and the pork, and stir-fry for 4 to 5 minutes, breaking it up, until it has lost all its pink and begun to brown.",
          "Add the garlic, ginger and mushrooms and stir-fry for a minute, then the water chestnuts.",
          "Pour the Shaoxing wine around the edge of the wok, then add the oyster sauce, soy sauce and sesame oil and toss for a minute, until the mince is glossy and the liquid has almost gone. Stir in the spring onion.",
          "Spoon the mince into the lettuce cups at the table.",
        ],
      },
    ],
    diagram: "pork-cuts",
    groups: [
      { title: "Fast and hot", members: ["pork-fillet", "pork-cutlets"] },
      { title: "Roast", members: ["pork-loin", "pork-leg"] },
      { title: "Low and slow", members: ["pork-shoulder", "pork-belly", "pork-hock", "pork-ribs"] },
    ],
    related: ["buying-meat-in-australia", "roasting", "slow-cooking-tough-cuts", "brining-and-dry-brining", "cured-meats", "safe-internal-temperatures"],
  },
  {
    slug: "pork-shoulder",
    kind: "ingredient",
    parent: "pork",
    name: "Shoulder",
    summary: "The front shoulder of the pig, including the scotch fillet or collar butt, a well-marbled cut for slow roasting, pulled pork and char siu.",
    aka: [
      "pork shoulder",
      "pork scotch fillet",
      "pork scotch",
      "collar butt",
      "pork collar butt",
      "pork neck",
      "boston butt",
      "pork butt",
      "pulled pork",
      "pork shoulder roast",
      "diced pork",
    ],
    body: `Well marbled, generously fatty and full of flavour, the pork shoulder stays moist whether it is roasted, braised, smoked or minced, and it is the most forgiving cut of the pig.

## Where it comes from

The shoulder is the pig's forequarter, above the foreleg. Its upper part, along the neck, contains a long, marbled muscle that continues the eye of the loin forward; boned out, this is sold in Australia as *scotch fillet*, *collar butt* or *pork neck*, and in the United States the upper shoulder is the *Boston butt*. The lower part, over the foreleg, is the *hand* or, in American usage, the *picnic shoulder*.

## Structure

The shoulder's many muscles are separated by seams of fat and connective tissue and are well marbled. The scotch fillet in particular has an even distribution of intramuscular fat, unlike the lean loin it adjoins. The whole shoulder carries a thick layer of fat under its skin.

## A short history

Two traditions made the pork shoulder famous. In the barbecue of the American South, and above all of the Carolinas, whole hogs and then shoulders were cooked for many hours over hardwood coals in pits, pulled into shreds and dressed with vinegar and pepper or a tomato sauce, a style carried across the country in the twentieth century and to Australia in the 2010s. In Cantonese cooking the marbled neck muscle is cut into strips, marinated in a sweet, salty paste and roasted as *char siu*, which means fork-roasted, from the long forks on which the strips were once held over the fire. Italian *porchetta*, a boned pig or shoulder rolled with herbs and roasted, and the slow-cooked *carnitas* of Mexico belong to the same family of dishes.

## Buying

The shoulder is sold bone-in with its skin, boned and rolled, as whole scotch fillet, as scotch fillet steaks, or diced. A boneless scotch fillet of about 1.5 to 2 kg is the most convenient piece for slow cooking and char siu. A shoulder loses about a third of its weight in long cooking; allow about 300 g of raw boneless shoulder a person, or 400 g on the bone.

## The gear

A shoulder for pulling needs a roasting tin that holds it closely, foil or a lid for the covered part of the cooking, and a probe thermometer that can be left in the meat, since the point at which it pulls easily is best found by temperature and then confirmed by feel. Two forks pull it apart as well as the clawed tools sold for the purpose. Char siu needs a rack set over a tray lined with foil, so that the marinade that drips and burns does not ruin the tin.

## Cooking

A whole shoulder, skin on, is slow-roasted at about 150 to 160 °C for four to six hours, until the meat pulls apart, with a blast of high heat at the end to crisp the skin. For American-style pulled pork it is smoked or roasted at 110 to 120 °C until the centre reaches about 90 to 95 °C, at which point the collagen has dissolved and the meat shreds easily. Scotch fillet is the usual cut for Cantonese *char siu*, marinated and roasted at high heat, and it can be cut into steaks and grilled, its marbling keeping it moist. Diced, the shoulder is the cut for braises, curries, vindaloo and pork and fennel sausages.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "food-lab" }, { work: "goldwyn" }],
    substitutes: [
      { slug: "pork-belly", name: "Belly", note: "Fattier, in layers" },
      { slug: "pork-leg", name: "Leg", note: "Much leaner, drier when slow-cooked" },
      { slug: "pork-loin", name: "Loin", note: "Leaner, for steaks and roasts cooked to just done" },
    ],
    related: ["slow-cooking-tough-cuts", "smoking", "roasting", "braising", "thermometers"],
    practice: [
      {
        name: "Pulled pork in the oven",
        serves: 8,
        shows:
          "A marbled shoulder cooked well past any doneness temperature, to about 93 °C, at which its collagen has dissolved and the meat falls into shreds that stay moist in their own fat and juices.",
        ingredients: [
          "2.5 kg boneless pork shoulder, skin removed",
          "1 tbsp salt",
          "2 tbsp brown sugar",
          "1 tbsp sweet smoked paprika",
          "2 tsp black pepper",
          "1 tsp garlic powder",
          "1 tsp mustard powder",
          "125 ml apple cider vinegar",
          "125 ml water",
          "1 tsp chilli flakes",
        ],
        steps: [
          "The day before, mix the salt, sugar, paprika, pepper, garlic and mustard powders and rub them all over the pork. Refrigerate it uncovered overnight.",
          "Heat the oven to 150 °C (130 °C fan). Set the pork in a roasting tin it fits closely, pour the water around it, cover tightly with foil and roast for 4 hours.",
          "Uncover, insert a probe thermometer into the thickest part and roast for a further 1½ to 2½ hours, until the centre reads 93 to 95 °C and the meat yields completely to a fork. The surface will darken to a crust.",
          "Rest the pork for 30 minutes. Meanwhile warm the vinegar with the chilli flakes and a pinch of salt.",
          "Pull the pork into shreds with two forks, discarding any large pieces of fat, and toss it with the juices from the tin and as much of the vinegar as suits. Serve in soft rolls with coleslaw.",
        ],
      },
      {
        name: "Char siu",
        serves: 6,
        shows:
          "The same shoulder treated as a tender cut: the marbled scotch fillet cut into strips, marinated and roasted hot for less than an hour, its marbling keeping it moist while the glaze caramelises.",
        ingredients: [
          "1 kg pork scotch fillet, cut lengthwise into strips 5 cm thick",
          "3 tbsp hoisin sauce",
          "2 tbsp soy sauce",
          "2 tbsp Shaoxing wine",
          "2 tbsp honey",
          "1 tbsp brown sugar",
          "1 tsp five-spice",
          "2 cloves garlic, crushed",
          "2 tbsp honey, for glazing",
        ],
        steps: [
          "Mix the hoisin, soy sauce, Shaoxing wine, 2 tablespoons of honey, the sugar, five-spice and garlic. Turn the pork in it, cover and refrigerate for 12 to 24 hours.",
          "Heat the oven to 200 °C (180 °C fan). Line a tray with foil, pour in 250 ml water and set a rack over it. Lay the pork on the rack, keeping the marinade.",
          "Roast for 20 minutes, then turn the strips and brush them with the marinade. Roast for 15 to 20 minutes more, until the centre reads 70 °C.",
          "Warm the remaining 2 tablespoons of honey and brush it over the pork. Return it to the oven, or put it under a hot grill, for 3 to 5 minutes, until the edges are glossy and lightly charred. Rest for 5 minutes and slice across the grain.",
        ],
      },
    ],
  },
  {
    slug: "pork-belly",
    kind: "ingredient",
    parent: "pork",
    name: "Belly",
    summary: "The underside of the pig, alternating layers of fat and lean beneath the skin, roasted for crackling or braised slowly.",
    aka: ["pork belly", "pork belly strips", "pork belly slices", "roast pork belly", "siu yuk"],
    body: `The richest cut of the pig, belly has been prized in Chinese cooking for centuries, and in the last few decades it has become a favourite of Australian restaurants and home cooks for its crackling.

## Where it comes from

It is the underside of the pig, below the loin, between the shoulder and the leg. The bones of the lower ribs run through its upper part; they are sold separately as spare ribs, and boneless belly is the usual retail form. Cured, the belly becomes streaky bacon and pancetta.

## Structure

The belly consists of the skin, a thick layer of fat beneath it, and then alternating layers of lean muscle and fat, often three or five in all. The proportion of fat to lean varies considerably between pigs and between pieces. The muscles have a moderate amount of connective tissue, and the fat needs long cooking to render.

Crackling is skin turned to a brittle foam. The skin is mostly collagen and water. Dried beforehand and then heated, its remaining water turns to steam, while its collagen softens; the steam puffs the softened skin into bubbles, and as the last of the water leaves, the skin sets hard and browns. Skin that is wet when it goes into the oven spends its heat on evaporation, and where it stays wet it turns leathery rather than crisp, which is why the drying beforehand matters more than any order of temperatures.

## A short history

Pork belly is the everyday luxury of Chinese cooking. Red-cooked pork, braised in soy, rice wine and sugar until the fat is translucent and the sauce a glaze, is made throughout China, and the Hangzhou version, *Dongpo* pork, is named for Su Dongpo, the Song dynasty poet and official to whom its invention is credited. The Cantonese *siu yuk*, roasted until the skin is a sheet of crackling, hangs beside char siu in the barbecue shop. In Korea belly is sliced and grilled at the table as *samgyeopsal*, in the Philippines it is boiled and deep-fried as *lechon kawali*, and in Europe it is salted as bacon, pancetta and *lardo*. In Australia, where belly was long sold mostly as bacon, the roasted belly with its crackling became a restaurant favourite in the 2000s and then a household one.

## Buying

Belly is sold in a whole sheet, as a square for roasting, or as thick strips. For crackling, a piece with flat, dry skin and an even thickness is best. A piece with more lean than fat is less rich, but too little fat leaves the meat dry. Belly is rich and loses much of its fat in cooking; allow about 200 to 250 g raw a person for a main course.

## The gear

A roasting tin with a wire rack holds the belly out of its rendered fat, so that the underside does not fry and the skin stays level. A sharp knife, a clean Stanley knife or a razor-edged scoring tool cuts the skin cleanly; butchers will score it on request, finely and evenly. The cork studded with needles sold for pricking pork skin works, though a metal skewer does the same job. For red-cooking, a heavy pot or wok with a lid is all that is needed.

## Cooking

For crackling, the skin is scored, dried thoroughly, ideally uncovered in the refrigerator overnight, rubbed with salt and roasted. Cooks disagree on the order of temperatures: some start in a very hot oven, 220 to 240 °C, for twenty to thirty minutes to blister the skin, then lower it to about 160 °C for one and a half to two hours; others cook slowly first and finish with high heat. Either works if the skin is dry and level, so that it browns evenly. Cantonese *siu yuk* pricks the skin densely and salts it to the same end. Braised, belly is cooked in soy, sugar and rice wine for the Chinese red-cooked pork, *hong shao rou*, or in caramel for Vietnamese *thit kho*; simmered and sliced, it is used in buns and noodle soups.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "alexander" }, { work: "food-lab" }],
    substitutes: [
      { slug: "pork-shoulder", name: "Shoulder", note: "Leaner, in one mass" },
      { slug: "pork-ribs", name: "Ribs", note: "Belly meat on the bone" },
    ],
    related: ["roasting", "render", "braising", "slow-cooking-tough-cuts", "bacon"],
    practice: [
      {
        name: "Roast pork belly with crackling",
        serves: 6,
        shows:
          "Dry skin, salt and two stages of heat: a long, moderate roast that renders the fat and softens the meat, then a short blast that puffs the dried skin into crackling. The skin is kept level so that it crisps evenly.",
        ingredients: ["1.5 kg pork belly, skin on, boneless", "1 tbsp cooking salt", "1 tsp fennel seeds, crushed", "1 tbsp vegetable oil"],
        steps: [
          "Score the skin finely, 1 cm apart, cutting through the skin but not into the meat, or have the butcher do it. Pat it very dry and leave the belly uncovered, skin up, on a rack in the refrigerator overnight.",
          "Heat the oven to 160 °C (140 °C fan). Rub the meat side with a little salt and the fennel seeds. Set the belly skin up on a rack in a roasting tin, using balls of foil underneath to make the skin level. Rub the skin with the oil and the remaining salt.",
          "Roast for 1½ hours, until the meat is tender when pierced and much of the fat has rendered.",
          "Raise the oven to 240 °C (220 °C fan) and roast for 20 to 30 minutes, watching it closely, until the skin has blistered and puffed all over. Any patch that stays flat can be finished under a hot grill.",
          "Rest the belly for 10 minutes, then turn it skin side down on the board and cut it into pieces with a heavy knife.",
        ],
      },
      {
        name: "Red-braised pork belly",
        serves: 4,
        shows:
          "Belly cooked by moist heat instead, as Chinese cooks prefer. The skin and fat turn soft and translucent rather than crisp, and the braising liquid reduces to a glaze of soy, sugar and the pork's own gelatine.",
        ingredients: [
          "800 g pork belly, skin on, cut into 3 cm cubes",
          "1 tbsp vegetable oil",
          "2 tbsp caster sugar",
          "3 tbsp Shaoxing wine",
          "2 tbsp light soy sauce",
          "1 tbsp dark soy sauce",
          "4 slices ginger",
          "2 spring onions, cut into 5 cm lengths",
          "1 star anise",
          "500 ml water",
        ],
        steps: [
          "Put the pork in a pot of cold water, bring it to the boil and boil for 3 minutes. Drain and rinse it.",
          "Heat the oil and sugar in a wok or heavy pot over a medium-low heat, stirring, until the sugar melts and turns a deep amber. Add the pork and turn it for 2 to 3 minutes until coated and lightly coloured.",
          "Add the Shaoxing wine, both soy sauces, the ginger, spring onion, star anise and water. Bring to a simmer, cover and cook very gently for 1½ hours, until the skin is soft enough to cut with chopsticks.",
          "Uncover, raise the heat and boil, turning the pork, for 10 to 15 minutes, until the liquid has reduced to a sticky glaze that coats the cubes. Serve with rice.",
        ],
      },
    ],
  },
  {
    slug: "pork-loin",
    kind: "ingredient",
    parent: "pork",
    name: "Loin",
    summary: "The long lean muscle along the pig's back, roasted with its skin for crackling or cut into loin chops and steaks.",
    aka: ["pork loin", "pork loin roast", "rolled pork loin", "pork loin chops", "pork loin chop", "pork loin steaks", "pork medallions", "pork rack"],
    body: `The classic roasting joint with crackling, the pork loin is also the leanest large cut of the pig and the one most often overcooked.

## Where it comes from

It runs along the back from the shoulder to the leg, above the belly. Its main muscle, the eye, continues forward into the shoulder as the scotch fillet. The front portion, with the rib bones, is the *rack*, from which cutlets are cut; the rear portion, behind the ribs, is the *middle* or *short loin*, which carries the fillet beneath the backbone.

## Structure

The eye is fine-grained, tender and lean, with little marbling and almost no connective tissue. Along its outer side lies a layer of fat beneath the skin, and on a rolled loin a flap of belly is often wrapped around the eye.

## Cooking

A loin roast with its skin on is scored, dried and salted for crackling, roasted with a period of high heat to crisp the skin, and taken from the oven when its centre reaches about 63 to 70 °C, at which the meat is moist and, at the lower figure, faintly pink. Beyond that it dries rapidly. Brining the loin, or salting it the day before, helps it hold its juice. Loin chops and boneless loin steaks are seared or grilled and rested for a few minutes, and are better cut 2.5 cm thick or more. Thin boneless steaks are beaten flat for schnitzel.

## Buying

The loin is sold as a rolled roast, skin on or off, as a rack, as bone-in loin chops, and as boneless steaks or medallions. For crackling, the skin should be dry and finely scored, which a butcher will do on request.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "food-lab" }],
    substitutes: [
      { slug: "pork-cutlets", name: "Cutlets", note: "From the same muscle, on the rib" },
      { slug: "pork-leg", name: "Leg", note: "A larger roast, a little firmer" },
      { slug: "pork-fillet", name: "Fillet", note: "Smaller and more tender, no fat" },
    ],
    related: ["roasting", "brining-and-dry-brining", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "pork-cutlets",
    kind: "ingredient",
    parent: "pork",
    name: "Cutlets",
    summary: "Chops cut from the pork rack, each with a rib bone and an eye of loin, pan-fried or grilled.",
    aka: ["pork cutlets", "pork cutlet", "frenched pork cutlets", "pork rib chops", "pork chops", "pork chop"],
    body: `In Australian butchers' usage a pork cutlet is the chop cut from the rack, the rib end of the loin, and it is the pork chop most Australian recipes mean.

## Where it comes from

Each cutlet is a slice through the rack, with a rib bone along one side and the eye of the loin as its main muscle, usually with its fat and sometimes its skin around the outer edge. Chops cut further back, from the middle loin, are *loin chops*, which may include part of the fillet. Chops from the shoulder end, sold as *forequarter cutlets* or forequarter chops, are fattier, with several muscles, and suit slower cooking or longer grilling.

## Structure

The eye is lean and tender, and the rib bone and the fat around it give some protection against drying. A thicker cutlet holds its moisture better than a thin one.

The loin of a modern pig is leaner than it was a generation ago, and the cutlet has little marbling to forgive overcooking. Its muscle fibres begin to shed their juice rapidly above about 65 °C, so the difference between a cutlet taken off at 63 °C and one left until 75 °C is the difference between moist and dry. Salting or brining ahead helps a cutlet hold its moisture, as described under brining, and a thick cutlet gives the outside time to brown before the centre passes its mark.

## A short history

The pork chop has been plain household food in Britain and Australia for as long as there have been butchers, and its partners are old ones: apple, whether as a sauce, fried slices or cider, and sage, which English cooks put with pork for its sharpness against the fat. The crumbed cutlet, fried in a pan, belongs to the same household tradition as the crumbed lamb cutlet, and has a famous cousin in the *tonkatsu* of Japan, a thick pork cutlet coated in panko and deep-fried, which Tokyo restaurants developed in the early twentieth century from the European cutlet.

## Buying

Cutlets are sold singly or in packs, often *frenched*, with the end of the bone cleaned. Choose cutlets of even thickness, at least 2 cm and preferably more, with a good band of firm white fat. One cutlet of about 250 to 300 g serves one.

## The gear

A heavy frying pan of cast iron, carbon steel or clad stainless steel, large enough to hold the cutlets without crowding, browns them evenly, and an instant-read thermometer tells when to take them off. Cutlets that curl as they cook are held flat by snipping through the fat and rind at intervals, which needs only a sharp knife or kitchen scissors. A zip-lock bag holds them in a brine.

## Cooking

Cutlets are pan-fried, grilled or barbecued over moderately high heat, about three to five minutes a side for a cutlet 2.5 cm thick, until browned and just cooked, with the fat edge first rendered and crisped against the pan. Cooked this way, a cutlet a little over 2.5 cm thick finishes faintly pink at the centre, which many cooks prefer for its juiciness and which Australian Pork's guidance accepts for whole cuts. Brining for an hour or two, or salting the cutlets some hours ahead, seasons them and helps them stay moist. They are rested for a few minutes before serving.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "pork-loin", name: "Loin", note: "Loin chops or boneless steaks" },
      { slug: "pork-fillet", name: "Fillet", note: "Leaner and more tender, cut into medallions" },
      { slug: "pork-shoulder", name: "Shoulder", note: "Scotch fillet steaks, fattier and more forgiving" },
    ],
    related: ["searing", "brining-and-dry-brining", "resting-meat", "doneness-temperatures", "deep-frying"],
    practice: [
      {
        name: "Brined pork cutlets with apples and sage",
        serves: 4,
        shows:
          "A lean chop given a short brine, seared hard and taken off at 63 °C, then rested, so that it is faintly pink and juicy. The apples and sage are cooked in the pan's fat and juices.",
        ingredients: [
          "1 l water",
          "50 g cooking salt",
          "1 tbsp brown sugar",
          "4 pork cutlets, about 3 cm thick",
          "1 tbsp vegetable oil",
          "20 g butter",
          "2 green apples, cored and cut into 8 wedges each",
          "8 sage leaves",
          "125 ml apple cider",
          "black pepper, to taste",
        ],
        steps: [
          "Dissolve the salt and sugar in the water and chill it. Brine the cutlets in it in the refrigerator for 1 to 2 hours, no longer. Rinse and dry them very thoroughly.",
          "Snip through the fat around the edge of each cutlet at 3 cm intervals. Heat the oil in a large heavy pan over a medium-high heat and stand the cutlets on their fat edges, held together with tongs, for 2 minutes to render and brown the fat.",
          "Lay them flat and cook for 4 to 5 minutes a side, turning once or twice, until well browned and the centre reads 63 °C. Rest them on a warm plate while you make the apples.",
          "Lower the heat, add the butter to the pan and fry the apple wedges and sage for 4 to 5 minutes, until the apples are golden and the sage crisp. Pour in the cider and boil for 1 to 2 minutes, scraping up the residue, until syrupy. Add the resting juices, season with pepper and spoon over the cutlets.",
        ],
      },
      {
        name: "Tonkatsu",
        serves: 4,
        shows:
          "Boneless loin steaks crumbed and deep-fried. The coating browns and crisps at the oil's high temperature while it shelters the lean meat, which is cooked through in five or six minutes.",
        ingredients: [
          "4 boneless pork loin steaks, about 1.5 cm thick",
          "1 tsp salt",
          "50 g plain flour",
          "2 eggs, beaten",
          "100 g panko breadcrumbs",
          "1.5 l vegetable oil, for deep-frying",
          "¼ white cabbage, finely shredded",
          "80 ml tonkatsu sauce",
          "1 lemon, cut into wedges",
        ],
        steps: [
          "Snip through the fat on each steak in two or three places so that it does not curl, and season both sides with the salt.",
          "Coat each steak in flour, shaking off the excess, then in egg, then press it firmly into the panko on both sides.",
          "Heat the oil in a heavy pot or wok, no more than a third full, to 170 °C. Fry two steaks at a time for 5 to 6 minutes, turning once, until deep golden and the centre reads 70 °C. Drain them on a rack.",
          "Rest the steaks for 3 minutes, then slice them into strips 2 cm wide. Serve with the cabbage, the sauce and lemon.",
        ],
      },
    ],
  },
  {
    slug: "pork-fillet",
    kind: "ingredient",
    parent: "pork",
    name: "Fillet",
    summary: "The pork tenderloin, a small lean muscle from beneath the backbone, the tenderest cut of the pig and quick to cook.",
    aka: ["pork fillet", "pork fillets", "pork tenderloin", "pork tenderloins"],
    body: `Small, very tender, lean and mild, pork fillet is the pig's tenderloin, the counterpart of beef eye fillet, and it is ready in twenty minutes.

## Where it comes from

The muscle lies beneath the backbone, inside the body cavity, towards the rear of the loin, and does little work. Each pig yields two. A whole fillet weighs roughly 250 to 450 g and tapers from a thick head to a thin tail.

## Structure

The fibres are very fine and there is almost no fat or connective tissue within the muscle. Its surface carries a tough membrane, the silverskin, which shrinks and curls the fillet as it cooks and is removed with a thin knife beforehand. Being so lean, it dries rapidly once overcooked.

## Cooking

A whole fillet is browned on all sides in a hot pan and finished in an oven at about 200 °C for ten to fifteen minutes, until the centre reaches about 63 to 65 °C, then rested for five minutes and sliced. It may also be grilled whole over moderate heat. Cut into thick medallions and flattened slightly, it is pan-fried for two or three minutes a side; sliced thinly, it suits stir-fries. Because it has little flavour of its own, it takes marinades, spice rubs, a wrapping of prosciutto or a pan sauce well, and it is sometimes used for char siu. Folding the thin tail under and tying it gives a fillet an even thickness.

## Buying

Fillets are sold whole, singly or in pairs, and are often vacuum-packed. One fillet serves two. A fillet trimmed of its silverskin saves work but costs more.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "pork-loin", name: "Loin", note: "Boneless loin steaks, firmer" },
      { slug: "pork-cutlets", name: "Cutlets", note: "On the bone, with fat" },
    ],
    related: ["searing", "resting-meat", "doneness-temperatures", "stir-frying"],
  },
  {
    slug: "pork-leg",
    kind: "ingredient",
    parent: "pork",
    name: "Leg",
    summary: "The pig's hind leg, a large lean joint roasted with its crackling, and the cut that is cured as ham.",
    aka: ["pork leg", "leg of pork", "pork leg roast", "pork leg steaks", "pork schnitzel", "pork leg schnitzel"],
    body: `The largest joint of the pig is roasted fresh with its skin for crackling, or cured as ham, the whole ham on the bone of the Australian Christmas table among them.

## Where it comes from

The cut is the hind leg, from the hip to the hock. Like the leg of beef, it is made up of several large muscles, which Australian butchers separate as the topside, silverside, knuckle and rump of the pork leg for smaller roasts and steaks. A whole leg is too large for most households and is more often sold as half legs or boned and rolled.

## Structure

The leg muscles are lean, with modest marbling and connective tissue, and they are covered by a layer of fat beneath the skin. They are firmer than the loin and dry if cooked well past the point of doneness.

## Cooking

A leg roast is scored, dried and salted for crackling and roasted with an initial or final period of high heat, then at about 180 °C until the centre reaches 70 to 75 °C, the range the Food Safety Information Council gives for pork roasts, and rested for fifteen to twenty minutes before carving across the grain. Leg steaks are beaten thin for schnitzel or cut into strips for stir-frying. Cured in brine and then usually smoked, the leg becomes ham; a whole cooked ham on the bone is glazed with sugar, mustard and spices and baked for Christmas.

## Buying

The leg is sold as a whole or half leg on the bone, boned and rolled with skin on, as mini roasts from single muscles, and as steaks. For crackling, the skin should be dry and finely scored. Ham is treated in its own entry.`,
    sources: [{ work: "river-cottage" }, { work: "alexander" }, { work: "fsanz" }],
    substitutes: [
      { slug: "pork-loin", name: "Loin", note: "A more tender roast, smaller" },
      { slug: "pork-shoulder", name: "Shoulder", note: "Fattier, for slow roasting" },
    ],
    related: ["roasting", "carving", "curing", "cured-meats", "doneness-temperatures"],
  },
  {
    slug: "pork-hock",
    kind: "ingredient",
    parent: "pork",
    name: "Hock",
    summary: "The lower leg of the pig, skin, sinew and bone around a little meat, sold fresh or smoked and simmered for soup or roasted.",
    aka: ["pork hock", "pork hocks", "ham hock", "ham hocks", "smoked hock", "smoked hocks", "smoked pork hock", "pork knuckle", "eisbein", "schweinshaxe"],
    body: `Most cooks buy a hock for what it gives to a pot of soup rather than for its meat, though in German and central European cooking it is a dish in its own right.

## Where it comes from

It is the section of the leg above the trotter, front or hind, around the joint. It is sold with its skin and bone. The front hock is sometimes called the *forehock*, and the term *pork knuckle* is used for the hock in European recipes.

## Structure

Under its thick skin, the hock contains small muscles, a good deal of tendon and connective tissue, and the joint. Its collagen content is very high, so it is unpleasant when undercooked and very gelatinous when cooked long.

## Cooking

Smoked hocks, sold cured and smoked, are simmered for two to three hours in soups and braises, above all the Australian winter pea and ham soup made with split peas, and in pots of beans and greens. The hock gives the liquid smoke, salt and body, and the meat is then picked from the bone and returned to the pot. Fresh hocks are braised or simmered until tender, or, in the German *schweinshaxe*, simmered and then roasted until the skin crackles. The Berlin *eisbein* is a cured hock simmered and served with sauerkraut and pease pudding.

## Buying

Smoked hocks are widely sold in supermarkets and delicatessens; they vary in saltiness, and a very salty hock may be soaked or blanched first. Fresh hocks are more often found at butchers and Asian and European grocers. One hock flavours a pot of soup for six.`,
    sources: [{ work: "river-cottage" }, { work: "larousse" }, MCGEE],
    substitutes: [
      { slug: "pork-belly", name: "Belly", note: "Smoked bacon or speck for flavour, without the gelatine" },
      { slug: "pork-ribs", name: "Ribs", note: "Bone and meat, little gelatine" },
    ],
    related: ["boiling-and-simmering", "braising", "slow-cooking-tough-cuts", "cured-meats"],
  },
  {
    slug: "pork-ribs",
    kind: "ingredient",
    parent: "pork",
    name: "Ribs",
    summary: "Pork rib bones with their meat, from the belly as spare ribs or from the loin as back ribs, cooked slowly and glazed.",
    aka: [
      "pork ribs",
      "pork spare ribs",
      "spare ribs",
      "spareribs",
      "american style pork ribs",
      "american ribs",
      "baby back ribs",
      "pork back ribs",
      "st louis ribs",
      "chinese pork ribs",
    ],
    body: `Several cuts are sold as pork ribs, and the names on Australian labels do not always match those in the American recipes that made them popular.

## Where it comes from

Ribs are cut from two places. *Spare ribs* come from the lower part of the rib cage, in the belly, and carry the belly's layers of meat and fat over long, flatter bones. Trimmed of the breastbone and cartilage into a rectangular rack, they are the American *St Louis* cut. *Back ribs*, or *baby back ribs*, come from the upper part of the rib cage where it meets the backbone, beneath the loin; they are shorter, curved and leaner. In Australia, *American-style pork ribs* are usually whole racks of spare ribs, while *pork spare ribs* on a supermarket label often mean thick strips of belly, with or without bone, cut for Chinese-style dishes.

## Structure

Spare ribs are fattier and have more connective tissue; back ribs are leaner and more tender. Both have a thin, tough membrane on the bone side of the rack, which is usually peeled off before cooking so that seasoning penetrates and the ribs are easier to eat.

## Cooking

Ribs are cooked slowly until the meat is tender and begins to pull from the bone, then glazed and browned. In the American manner they are smoked or roasted at 110 to 135 °C for four to six hours for spare ribs, less for back ribs, often wrapped in foil for part of the time. A simpler method is to braise or bake them covered at about 150 to 160 °C for two to three hours and then finish them under the grill or on the barbecue with a sticky sauce. Chinese-style ribs are marinated in hoisin, soy and five-spice and roasted or braised. Strips of belly sold as spare ribs are cooked like belly.

## Buying

Allow about 400 to 500 g of bone-in ribs a person for a main course. A rack with an even covering of meat, and no bones showing through on the meat side, cooks evenly.`,
    sources: [{ work: "food-lab" }, { work: "river-cottage" }, MCGEE],
    substitutes: [
      { slug: "pork-belly", name: "Belly", note: "Boneless, fattier" },
      { slug: "pork-shoulder", name: "Shoulder", note: "Scotch fillet, glazed and roasted like char siu" },
    ],
    related: ["slow-cooking-tough-cuts", "smoking", "grilling-and-barbecuing"],
  },
  {
    slug: "pork-mince",
    kind: "ingredient",
    parent: "pork",
    name: "Mince",
    summary: "Minced pork, mild and moderately fatty, the meat of dumplings, meatballs, larb and sausage fillings, cooked to 75 °C.",
    aka: ["pork mince", "minced pork", "ground pork"],
    body: `Chinese, Vietnamese, Thai and Italian cooks rely on pork mince for its mild flavour and for the fat that keeps fillings moist.

## Character

It is made mostly from the shoulder and trimmings, and its fat content varies: ordinary mince is moderately fatty, and lean or premium mince much less so. The fattier grade gives juicier dumplings and meatballs; the leaner suits dishes where the rendered fat would otherwise be poured away. Its mildness lets it carry strong seasonings, and it is commonly mixed with beef or veal in Italian meatballs and ragù.

## Cooking

Pork mince is browned in a hot pan, broken up as it cooks, for stir-fries, *san choy bow*, *larb* and *mapo tofu*, or mixed raw with seasonings for dumplings, wontons, spring rolls, meatballs and sausages. A raw filling is often beaten or stirred in one direction until it becomes sticky, which binds it and gives a springy texture once cooked. Unlike whole cuts of pork, mince must be cooked through. Mincing distributes the bacteria from the meat's surface through the whole mass, and FSANZ advises cooking minced meat and sausages to 75 °C at the centre, so pork burgers and meatballs are checked with a thermometer or cut open to show no pink.

## Buying and storage

A butcher will mince shoulder to order, which gives a known cut and fat content. Fresh mince keeps for one to two days at or below 5 °C and freezes well.`,
    sources: [{ work: "fsanz" }, MCGEE, { work: "alexander" }],
    substitutes: [{ slug: "pork-shoulder", name: "Shoulder", note: "Minced by the butcher or chopped by hand" }],
    related: ["safe-internal-temperatures", "stir-frying", "the-temperature-danger-zone"],
  },
];
