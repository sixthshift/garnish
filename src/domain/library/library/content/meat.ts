import type { Entry } from "../entry";

const MCGEE = { work: "mcgee", where: "Chapter 3, Meat" } as const;

export const meat: readonly Entry[] = [
  {
    slug: "meat",
    kind: "family",
    name: "Meat",
    summary: "How a cut of meat should be cooked depends chiefly on how much work its muscle did in the living animal.",
    body: `Meat is the skeletal muscle of an animal, together with the fat and connective tissue that come with it. Lean muscle is roughly three-quarters water and one-fifth protein, with the remainder fat, minerals and small amounts of carbohydrate. The proportions vary from cut to cut and from animal to animal, and those differences account for most of what a cook needs to know about any particular piece.

## Muscle, connective tissue and fat

A muscle is a bundle of long, thin cells called fibres, each packed with the contractile proteins myosin and actin. The fibres are grouped into larger bundles, and each fibre, each bundle and the whole muscle is wrapped in a sheath of **connective tissue**, made largely of the protein collagen. The connective tissue transmits the pull of the fibres to the bone. The direction in which the bundles run is visible on a cut surface as the *grain* of the meat.

A muscle that works constantly, such as those of the shoulder, the chest and the legs, develops thicker fibres and a heavier framework of collagen to bear the load. A muscle that is used little, such as those along the middle of the back, has fine fibres and comparatively little collagen. This difference, more than any other, determines whether a cut is tender or tough.

Fat is stored in two places that matter to the cook. *Intermuscular* fat lies in layers between muscles and around the outside of a cut, and can be trimmed. *Intramuscular* fat, called **marbling**, is deposited in fine streaks within the muscle itself. Marbling lubricates the fibres as the meat is chewed, carries much of the flavour particular to the species, and gives some protection against dryness when a cut is cooked a little further than intended.

## What heat does to meat

As meat is heated, its proteins **denature**: their folded molecules unwind and bond to one another. Myosin begins to coagulate at around 50 °C, and the meat turns from translucent to opaque. From about 60 °C the collagen sheaths shrink and squeeze the fibres, and the meat loses juice rapidly; by 70 °C most cuts have given up a good part of their moisture and become firm and dry. Rare, medium and well done are stages along this progression, and the core temperatures that mark each are set out in the doneness table. The entry on what meat is treats the structure and chemistry in more depth.

Collagen behaves differently. Held in a moist environment above about 70 °C, it gradually dissolves into **gelatine**, which is soft and succulent and thickens the surrounding liquid. The conversion takes hours rather than minutes, and it is faster the higher the temperature. A tough cut can therefore be made tender, but only by cooking it well past the point at which its fibres have dried out, and relying on the gelatine to make it moist again in the mouth.

## The two approaches to cooking

These facts divide cuts into two broad groups. Tender cuts, with little collagen, are cooked quickly by dry heat (grilling, pan-frying, roasting) and taken off the heat while their fibres still hold most of their juice, typically between rare and medium. Cooking them further costs moisture and gains nothing in tenderness.

Tough cuts, rich in collagen, are cooked slowly, usually in liquid, at a temperature below the boil, for long enough to convert their collagen to gelatine. Braising, stewing and pot-roasting are the usual methods, and a pressure cooker accomplishes the same conversion in less time. Cooked quickly to a moderate temperature, these cuts remain tough; cooked long, they become tender and rich. Many cuts fall between the two groups and can be cooked either way with some care.

## Flavour and browning

The flavour of meat comes partly from the lean tissue and partly from the fat, which carries the compounds that distinguish beef from lamb or pork. Browning the surface at high heat produces a much wider range of flavours through the Maillard reaction, which proceeds rapidly only once the surface has dried and risen well above 100 °C. Meat is therefore browned in a hot pan before it is braised, and a steak is patted dry before it is seared. The browned residue left in the pan, the fond, is dissolved into the sauce.

## Resting and carving

When meat comes off the heat, its centre continues to rise in temperature for some minutes, a process known as carryover cooking, and the juices in the outer layers redistribute. A roast or a thick steak is therefore removed a few degrees short of its target and allowed to rest before carving. Meat is carved across the grain, so that each slice contains short lengths of fibre that are easily chewed.`,
    sources: [MCGEE, { work: "modernist" }, { work: "river-cottage" }],
    related: ["what-meat-is", "buying-meat-in-australia", "braising", "searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef",
    kind: "family",
    parent: "meat",
    name: "Beef",
    summary: "The meat of cattle, divided into cuts from the shoulder to the hind leg that range from very tender to very tough.",
    aka: ["beef"],
    body: `In Australia beef comes mostly from young steers and heifers. It is a dense, deeply coloured meat with a pronounced flavour, and because the animal is large and heavy, the difference in tenderness between its hardest-working and its least-used muscles is greater than in lamb or pork.

## The carcase and its divisions

The carcase is split along the backbone into two sides, and each side is divided between two ribs into a **forequarter** and a **hindquarter**. The forequarter carries the chuck and blade (the shoulder and neck), the rib, the brisket (the chest) and the fore shin. The hindquarter carries the loin, which comprises the striploin and the tenderloin, together with the rump, the flank, and the muscles of the hind leg: the topside, the silverside, the knuckle and the hind shin.

The principle set out under meat applies directly. The muscles along the top of the back, in the rib, the striploin and the tenderloin, do little work and are the tenderest; they are cut into steaks and roasts. The rump and the leg muscles are leaner and firmer and suit roasting or, sliced thin, quick cooking. The shoulder, chest and shins carry the animal's weight and are full of connective tissue; they are braised.

## A short history

Cattle came to Australia with the First Fleet in 1788. A few strayed from the settlement at Sydney within months, and in 1795 their descendants were found grazing south-west of the town as a herd of some sixty head, at the place since called the Cowpastures. Through the nineteenth century the herds spread across the continent, but distance limited the trade: beef could be salted, tinned or boiled down for tallow, and little else left the country. Refrigeration changed that. In 1880 the *Strathleven* landed the first successful cargo of frozen Australian meat in London, and chilled and frozen beef became one of the country's great exports. Australia remains among the largest beef exporters in the world, and the descriptions and grading of its beef, set out under buying meat in Australia, were built for that trade.

The beef of the Australian kitchen came from the British tradition, the roast and the steak, the corned silverside and the pie, and later from every cuisine that migrants brought: the beef noodle soups of Vietnam, the rendang of Indonesia and Malaysia, the ragù and the braises of Italy.

## Australian names

Australian cuts are described by the AUS-MEAT language, the industry standard maintained with Meat & Livestock Australia, and several retail names differ from those used in Britain or North America. *Scotch fillet* is the boneless rib eye, and the whole boneless rib section from which it is cut is the *cube roll*. *Eye fillet* is the tenderloin. *Porterhouse* and *sirloin* are both names for a boneless steak from the striploin, which in the United States is called a New York strip. *Gravy beef* is boneless shin. *Oyster blade* and *bolar blade* come from the blade, part of the shoulder. *Thick flank* is not flank at all but the knuckle, a lean muscle at the front of the hind leg above the knee.

## Feeding, grading and ageing

Most Australian cattle are raised on pasture, and the labels *grass-fed* and *grain-fed* describe how they were finished in the months before slaughter. Grain finishing tends to give more marbling, whiter fat and a milder flavour; grass-fed beef is generally leaner, with creamier or more yellow fat and a stronger, more mineral taste. Wagyu, a Japanese breed and its crosses, is raised in Australia chiefly for its capacity to marble. Meat Standards Australia (MSA), a voluntary program run by MLA, grades each cut for a particular method of cooking, as 3-star, 4-star or 5-star; marbling is scored separately, on the AUS-MEAT scale of 0 to 9. Nearly all beef is wet-aged in its vacuum bag on the way to the shop, and some is dry-aged in open air for flavour. The meanings of these labels, and what each guarantees, are set out under buying meat in Australia, and ageing under dry and wet ageing.

## Buying and storage

Fresh beef is a bright cherry red on its cut surfaces; meat from a vacuum pack is a darker purplish red until it has been exposed to the air for a few minutes, which is normal. The fat should be firm and white to cream, or more yellow in grass-fed beef. Beef keeps for three to five days in its wrapping at or below 5 °C, mince for one to two days. It freezes well, and is best thawed slowly in the refrigerator.

As a guide to quantity, allow about 150 g of boneless beef a person for a stir-fry or a salad, 200 to 250 g for a steak, 250 g of boneless braising meat, which shrinks as it cooks, and 350 to 400 g of a cut on the bone.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }],
    practice: [
      {
        name: "Thai beef salad",
        serves: 4,
        shows:
          "A tender cut cooked fast: rump seared to medium-rare, rested and sliced thin across the grain, then dressed while warm so that it takes up the sharp, salty dressing.",
        ingredients: [
          "500 g rump steak, cut 2.5 cm thick",
          "1 tsp salt",
          "1 tbsp vegetable oil",
          "2 tbsp fish sauce",
          "3 tbsp lime juice",
          "1 tsp caster sugar",
          "1 red bird's eye chilli, finely chopped",
          "1 Lebanese cucumber, halved and sliced",
          "3 red Asian shallots, thinly sliced",
          "1 cup mint leaves",
          "1 cup coriander leaves",
          "200 g cherry tomatoes, halved",
        ],
        steps: [
          "Salt the steak at least 40 minutes ahead and leave it uncovered in the refrigerator. Stir the fish sauce, lime juice, sugar and chilli together until the sugar dissolves.",
          "Dry the steak, rub it with the oil and sear it in a very hot heavy pan or on a barbecue, turning it every minute, until the centre reads 52 °C, about 6 to 8 minutes.",
          "Rest the steak for 5 minutes, then slice it thinly across the grain and toss the slices with half the dressing.",
          "Toss the cucumber, shallots, herbs and tomatoes with the beef and the rest of the dressing, and serve at once.",
        ],
      },
      {
        name: "Chilli con carne with diced chuck",
        serves: 6,
        shows:
          "A working cut cooked slowly: chuck in large dice, browned and then held below the simmer for hours until its collagen has turned to gelatine and thickened the sauce.",
        ingredients: [
          "1.2 kg chuck steak, cut into 2.5 cm dice",
          "2 tsp salt",
          "2 tbsp vegetable oil",
          "2 brown onions, diced",
          "4 cloves garlic, crushed",
          "2 tbsp mild chilli powder",
          "2 tsp ground cumin",
          "1 tsp dried oregano",
          "2 tbsp tomato paste",
          "400 g tinned crushed tomatoes",
          "500 ml beef stock",
          "400 g tinned red kidney beans, drained and rinsed",
        ],
        steps: [
          "Salt the beef an hour ahead. Heat the oven to 150 °C (130 °C fan).",
          "Dry the beef and brown it well in the oil in a heavy ovenproof pot over a medium-high heat, in three batches, about 6 minutes a batch. Lift it out.",
          "Cook the onions in the same pot over a medium heat for 10 minutes, until soft. Add the garlic, chilli powder, cumin and oregano and stir for a minute, then the tomato paste for a minute more.",
          "Add the tomatoes and stock, scraping the base clean, and return the beef with its juices. Bring to a bare simmer, cover with the lid slightly ajar and cook in the oven for 2½ to 3 hours, until the beef breaks apart under a spoon.",
          "Stir in the beans and cook uncovered for 20 minutes more, until the sauce is thick. Taste for salt and serve with rice or tortillas.",
        ],
      },
    ],
    diagram: "beef-cuts",
    groups: [
      { title: "Fast and hot", members: ["beef-tenderloin", "beef-rib", "beef-striploin", "beef-rump", "beef-flank"] },
      { title: "Roast", members: ["beef-topside"] },
      { title: "Low and slow", members: ["beef-chuck", "beef-brisket", "beef-short-rib", "beef-shin", "beef-silverside"] },
    ],
    related: ["buying-meat-in-australia", "dry-and-wet-ageing", "cooking-a-steak", "slow-cooking-tough-cuts", "doneness-temperatures"],
  },
  {
    slug: "beef-chuck",
    kind: "ingredient",
    parent: "beef",
    name: "Chuck",
    summary: "The shoulder and lower neck, a well-marbled cut with abundant connective tissue that is best braised.",
    aka: ["chuck steak", "beef chuck", "chuck beef", "casserole steak", "stewing steak", "diced beef"],
    body: `Most of the diced beef sold for casseroles and stews is chuck, the classic braising cut.

## Where it comes from

The chuck lies in the forequarter, between the neck and the rib, above the brisket. It is made up of many separate muscles that move the shoulder and support the weight of the head and front of the body. The adjoining blade, over the shoulder blade, is closely related, and its oyster blade and bolar blade are sold separately.

## Structure

The muscles work continuously, so the fibres are coarse and the connective tissue plentiful, running in visible seams between the individual muscles. Chuck is also well marbled. Its collagen makes it tough when cooked quickly; its fat and the work its muscles did give it a deep flavour.

## Cooking

Chuck is cooked slowly in liquid, at a bare simmer on the stove or in a moderate oven of about 160 to 180 °C, for two to three hours, until the collagen has dissolved and the meat can be broken apart with a spoon, and the gelatine it releases gives the sauce body. The pieces are usually browned first, in batches so that the pan stays hot enough to sear rather than stew them. Australian Beef allows two to two and a half hours for chuck diced into 2 to 3 cm cubes. In a pressure cooker the same result takes about an hour. Beef in red wine, ragù, curries, rendang and pie fillings are all made with it.

Its fat and flavour also make chuck one of the best cuts for mince, and freshly minced chuck is a standard choice for hamburgers. Cooked quickly as a steak, it remains chewy.

## Buying

Chuck is sold as *chuck steak*, in thick slices across the muscles, or already diced as *casserole* or *stewing steak*. Diced beef of unstated origin may come from several cuts, which do not all cook in the same time, so buying chuck steak and dicing it at home gives a more even result. A good piece shows fine marbling and thin seams of connective tissue, which turn to gelatine and need not be trimmed away.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "mla" }],
    substitutes: [
      { slug: "beef-shin", name: "Shin", note: "More gelatinous, and takes a little longer" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, with the bone in" },
      { slug: "beef-brisket", name: "Brisket", note: "Holds slices rather than falling to shreds" },
    ],
    related: ["braising", "stewing", "slow-cooking-tough-cuts", "pressure-cooker"],
  },
  {
    slug: "beef-rib",
    kind: "ingredient",
    parent: "beef",
    name: "Rib",
    summary: "The rib section of the back, sold as scotch fillet and rib eye, the most marbled of the tender cuts.",
    aka: ["scotch fillet", "rib eye", "ribeye", "rib eye steak", "cube roll", "rib roast", "standing rib roast", "prime rib", "rib fillet"],
    body: `Of the tender cuts of beef the rib carries the most marbling, and many cooks rank its steaks as the most flavourful.

## Where it comes from

The rib section lies along the top of the back, behind the chuck and in front of the striploin, at the rear of the forequarter. Its principal muscle, the *eye*, is a continuation of the long muscle that runs the length of the back, and it does little work. Over it curves a second muscle, the *rib cap* or spinalis, which is more marbled still and is considered by many the best-eating muscle on the animal.

## Structure

The eye has fine fibres and little connective tissue, and it carries more intramuscular fat than any other tender cut. A pocket of fat often separates the eye from the cap. The marbling melts as the steak cooks and keeps the meat moist, which makes rib more forgiving of slight overcooking than leaner cuts.

## A short history

The roast rib of beef was the emblem of English cooking for three centuries. Henry Fielding's song *The Roast Beef of Old England*, of 1731, set it against French cookery, and the French returned the compliment by calling the English *les rosbifs*. Roasted on a spit before an open fire and served with its dripping and a Yorkshire pudding baked beneath it, it was the dish of the Sunday table in prosperous households, and it came to Australia with the rest of that table. The American *prime rib*, roasted in the oven and carved thick, is its descendant, as is the restaurant rib eye steak.

## Buying

In Australia the boneless steak is *scotch fillet*, cut from the boneless section called the *cube roll*; some butchers call it *rib fillet*. With the rib bone left on, the steak is usually sold as *rib eye* or *rib steak*, though *rib eye* is also used loosely for the boneless steak, and a recipe that needs one or the other should say so. Several ribs roasted together are a *standing rib roast*, in the United States *prime rib*. Marbling should be visible as fine flecks through the eye, not only as fat around its edge. A steak at least 3 cm thick is easier to brown deeply without overcooking the centre. For a standing rib roast allow one rib for every two people; a roast of three ribs weighs about 3 kg and serves six.

## The gear

A rib roast needs a heavy roasting tin, a rack or the roast's own bones to keep it off the fat, a probe thermometer that can be left in the meat with its reading outside the oven, and a long carving knife. The bones make their own rack when the roast is stood on them, and a butcher will cut the meat from the bones and tie it back on, so that it roasts on the bone and carves off it.

## Cooking

Steaks from the rib are seared in a very hot pan or over coals until well browned and served medium-rare to medium, a little further than a lean steak, so that the marbling softens and renders. A thick steak may be browned and then finished in a moderate oven, or cooked gently first and seared at the end. A whole rib roast is roasted, rested for fifteen to twenty minutes, and carved. The rendering fat spits in a pan and may flare over coals.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "beef-striploin", name: "Striploin", note: "Leaner, with a firmer bite" },
      { slug: "beef-rump", name: "Rump", note: "Less tender, more beefy, much cheaper" },
    ],
    related: ["cooking-a-steak", "searing", "resting-meat", "doneness-temperatures", "dry-and-wet-ageing", "reverse-searing", "carving"],
    practice: [
      {
        name: "Standing rib roast",
        serves: 6,
        shows:
          "The roast cooked gently first and browned at the end, so that the pink runs evenly from edge to centre with only a thin band of grey beneath the crust. Salting a day ahead seasons it through and dries the surface for the final blast of heat.",
        ingredients: [
          "1 beef rib roast of 3 ribs, about 3 kg, chined and tied",
          "30 g cooking salt",
          "1 tbsp black pepper, coarsely ground",
          "1 tbsp vegetable oil",
        ],
        steps: [
          "The day before, rub the roast all over with the salt and leave it uncovered on a rack in the refrigerator.",
          "Heat the oven to 120 °C (100 °C fan). Rub the roast with the oil and pepper and stand it on its bones in a roasting tin. Insert a probe thermometer into the centre of the eye, away from the bone.",
          "Roast for 2½ to 3½ hours, until the centre reads 50 °C for medium-rare; the time varies with the shape of the roast, and the thermometer decides. Lift the roast out, cover it loosely with foil and rest it for 30 minutes to an hour. Its temperature will hold steady.",
          "Meanwhile raise the oven to its highest setting, 250 °C (230 °C fan) or more. Return the roast for 8 to 12 minutes, until the fat is crisp and deeply browned all over.",
          "Cut the strings, slice the meat away from the bones in one piece by running the knife along them, and carve it across the grain into slices 1 to 2 cm thick. Serve the bones separately for those who want them.",
        ],
      },
    ],
  },
  {
    slug: "beef-striploin",
    kind: "ingredient",
    parent: "beef",
    name: "Striploin",
    summary:
      "The muscle along the back behind the rib, sold in Australia as sirloin or porterhouse steak, firm and full-flavoured with a strip of fat along one edge.",
    aka: ["sirloin", "sirloin steak", "porterhouse", "porterhouse steak", "new york strip", "strip steak", "strip loin"],
    body: `Sold in Australia as sirloin or porterhouse, the striploin gives the classic restaurant steak, firm, evenly shaped and full-flavoured, with a band of fat along one side.

## Where it comes from

The muscle continues the rib eye along the back, behind the last ribs and in front of the rump, in the hindquarter. Beneath it, on the other side of the backbone, lies the tenderloin. Like the rib, it supports the spine rather than moving a limb, and it is tender.

## Structure

The muscle is a single, regular eye with fine fibres and little connective tissue, though a seam of gristle may run along the edge nearest the rump. It is less marbled than the rib and has a firmer, more pronounced texture. A thick layer of fat covers its outer edge.

## Cooking

Striploin is cooked as the rib is, by high, dry heat, and served medium-rare to medium. Standing the steak on its fat edge in the hot pan for a minute or two before searing the faces renders some of the fat and browns it. Roasted whole, the striploin carves into neat, uniform slices, and because it is of even thickness along its length it cooks evenly. Steaks are rested for a few minutes before serving.

## Buying

In Australia a boneless steak from the striploin is sold as *porterhouse* or as *sirloin*; the two names describe the same cut. This differs from Britain, where sirloin is the joint itself, and from the United States, where a porterhouse is a large bone-in steak including the tenderloin and the boneless striploin steak is a *New York strip*. In Australia a steak cut across the bone, with striploin on one side and tenderloin on the other, is a *T-bone*. The fat edge should be white to cream and firm, and the steak cut to an even thickness.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }],
    substitutes: [
      { slug: "beef-rib", name: "Rib", note: "Richer and more forgiving" },
      { slug: "beef-rump", name: "Rump", note: "Firmer and cheaper" },
    ],
    related: ["cooking-a-steak", "searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef-tenderloin",
    kind: "ingredient",
    parent: "beef",
    name: "Tenderloin",
    summary: "The eye fillet, a long lean muscle beneath the backbone that is the tenderest cut of beef and mild in flavour.",
    aka: ["eye fillet", "beef fillet", "fillet steak", "filet mignon", "beef tenderloin"],
    body: `Called *eye fillet* in Australia, the tenderloin is the tenderest muscle in the carcase and the most expensive by weight.

## Where it comes from

It lies inside the body cavity, beneath the backbone, running from the rump forward under the striploin, and its position spares it almost all work.

## Structure

Its fibres are very fine and it has almost no connective tissue within the muscle, though its surface is covered by a thin, tough membrane, the *silverskin*, which does not soften with cooking and is removed. It carries little marbling, its flavour is mild, and it is bought for its texture rather than its taste.

## Cooking

Eye fillet is cooked quickly at high heat, as steaks, or roasted whole after being browned on all sides. Being lean, it loses moisture quickly once past medium-rare, and it is usually taken off the heat at rare to medium-rare, with allowance for carryover cooking during resting. Because it contributes little fat or flavour of its own, it is commonly paired with something rich: a pepper or béarnaise sauce, butter, a wrapping of bacon, or the pastry and mushroom duxelles of beef Wellington. A whole fillet is often tied at intervals to give it an even shape, and the thin tail folded under, so that it cooks evenly.

## Buying

A whole tenderloin tapers from a thick *head* at the rump end to a thin *tail*. The even centre section, from which the *chateaubriand* is cut, is the most useful for roasting, and steaks from it are sometimes sold as *filet mignon*. A trimmed fillet has had its side strap, a narrow muscle along one side, and its silverskin removed; an untrimmed one is cheaper, and the butcher will usually trim it on request.`,
    sources: [{ work: "mla" }, MCGEE, { work: "larousse" }],
    substitutes: [{ slug: "beef-striploin", name: "Striploin", note: "More flavour, a firmer bite" }],
    related: ["cooking-a-steak", "roasting", "searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef-rump",
    kind: "ingredient",
    parent: "beef",
    name: "Rump",
    summary: "The top of the hip, a group of muscles giving a firm, full-flavoured steak at a moderate price.",
    aka: ["rump steak", "beef rump", "rump cap", "picanha"],
    body: `Australians buy rump for its flavour and its price rather than its tenderness, and it is one of the country's most popular steaks.

## Where it comes from

The rump sits at the top of the hindquarter, over the hip bone, between the striploin and the leg. It is not a single muscle but several, which Australian butchers and the AUS-MEAT system separate into cuts including the *rump cap*, a flat, triangular muscle covered by a thick layer of fat; the *eye of rump*; the *centre-cut rump*; and the *rump tail*.

## Structure

The muscles of the rump work harder than those of the loin and differ from one another in tenderness, so a steak cut across the whole rump varies across its width. The fibres are coarser and the meat firmer than striploin, with moderate marbling and a pronounced beef flavour.

## Cooking

Rump is grilled or pan-fried at high heat and served no further than medium, then rested and sliced across the grain, which shortens its fibres and makes it noticeably more tender to eat. A whole rump or a rump cap roasts well. The cap is the *picanha* of Brazilian barbecue, where it is cut into thick pieces, curved on skewers with the fat outward, and grilled over coals. Cut into strips, rump is one of the better cuts for stir-frying.

## Buying

Rump steaks are best cut at least 2.5 cm thick, which allows a good crust while the centre stays pink. Steaks cut from a single muscle, such as eye of rump or centre-cut rump, are more even than those cut across the whole rump. A whole rump cap is recognised by its triangular shape and its fat cover, which should be kept on during cooking and may be scored.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }],
    substitutes: [
      { slug: "beef-striploin", name: "Striploin", note: "More tender, dearer" },
      { slug: "beef-flank", name: "Flank", note: "For slicing thin after a marinade" },
    ],
    related: ["cooking-a-steak", "searing", "resting-meat", "stir-frying", "carving"],
  },
  {
    slug: "beef-topside",
    kind: "ingredient",
    parent: "beef",
    name: "Topside",
    summary: "The large lean muscle on the inside of the hind leg, roasted to pink and carved thin.",
    aka: ["topside roast", "topside steak", "top round", "minute steak"],
    body: `A lean and economical roasting joint, topside is also the usual source of minute steak.

## Where it comes from

This is the large muscle on the inside of the hind leg, the inner thigh. It lies beside the silverside, which forms the outside of the leg, and is known in the United States as *top round*.

## Structure

It is very lean, with fine, close-grained fibres, little marbling and relatively little connective tissue. It is tougher than the loin cuts but has too little collagen to gain much from long braising, which only dries it.

## Cooking

Topside is best roasted to rare or medium-rare, rested and carved thinly across the grain, as a Sunday roast or for cold roast beef. A moderate oven, or browning followed by a low oven, gives a more even pink through the joint than a very hot one. Because it has little fat to protect it, it becomes dry and firm if cooked beyond medium. Cut into thin slices and beaten flat, it makes *minute steaks*, which are seared for a minute a side, and the escalopes for schnitzel and beef olives.

## Buying

Topside is sold as a roasting joint, often tied into a regular shape and sometimes with a layer of fat tied over it to baste it in the oven, or as thin steaks. A joint of even thickness roasts more evenly than a tapering one.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, { work: "alexander" }],
    substitutes: [{ slug: "beef-silverside", name: "Silverside", note: "Better slow-cooked than roasted" }],
    related: ["roasting", "resting-meat", "carving", "doneness-temperatures"],
  },
  {
    slug: "beef-silverside",
    kind: "ingredient",
    parent: "beef",
    name: "Silverside",
    summary: "The lean outside of the hind leg, sold in Australia mostly as corned beef.",
    aka: ["corned beef", "corned silverside", "bottom round", "silverside roast"],
    body: `Most Australians know silverside as corned beef, simmered and served hot with white sauce or cold in sandwiches.

## Where it comes from

The cut is the outside of the hind leg, the outer thigh, lying beside the topside. It takes its name from the silvery membrane of connective tissue along one face. In the United States the corresponding cut is the *bottom round*.

## Structure

A lean, dense muscle that works harder than the topside, it has a coarser grain, somewhat more connective tissue and little marbling. Roasted dry like topside, it is chewy.

## Corning

*Corning* is curing in a brine of salt, usually with sugar and sodium nitrite, which fixes the pink colour and gives the cured flavour; the name comes from the coarse "corns" of salt once used. In Australia the cut corned is almost always silverside, whereas in Ireland and the United States corned beef is more often made from brisket.

The cure changes how the meat cooks. Salt dissolves part of the muscle protein, so that corned meat holds its water better than fresh meat when it is simmered, and nitrite fixes the pigment so that the meat stays pink however long it cooks. Simmering does the rest: the meat is held well below the boil for long enough that what collagen the silverside has softens, while the gentle heat keeps the lean fibres from tightening and drying more than they must.

## A short history

Salt beef was the meat of navies, armies and colonial stores for centuries, packed in casks of brine and soaked before cooking. Ireland exported it in quantity in the seventeenth and eighteenth centuries, through Cork, to provision British ships and the Caribbean colonies. Salt beef was a staple of the rations of the early colony in New South Wales, and the corned silverside of the Australian household, simmered with vegetables and served hot with a white sauce, then cold in sandwiches with pickles, descends from it. The tinned corned beef issued to troops in both world wars, the *bully beef* of Gallipoli, is a cousin. Jewish delicatessen cooking keeps the brisket version as salt beef in London and corned beef in New York, and pastrami is the same cure, spiced and smoked.

## Buying

Corned silverside is sold vacuum-packed in its brine and is pink throughout. If it is very salty, it may be rinsed or soaked briefly before cooking. A piece of regular shape slices more evenly. A piece of 1.5 to 2 kg serves six, with some left for sandwiches; corned beef loses less weight than a roast, and about 200 g raw is allowed for each person at a meal.

## The pot

Corned beef needs only a pot large enough to hold the meat covered by water with room to spare, so that the liquid can be kept at a gentle simmer without boiling over; a stockpot or a large enamelled cast-iron pot of 6 to 8 litres serves for a piece of 2 kg. A slow cooker suits it well, since it holds the liquid below the boil without attention, and a pressure cooker does it in about an hour and a half, at some cost to its moisture. An instant-read thermometer, a long knife for slicing and a board finish the list.

## Cooking

Corned silverside is placed in cold water, often with onion, carrot, peppercorns, cloves, bay and a little vinegar or brown sugar, brought slowly to a simmer and kept there, below the boil, until a skewer passes easily through the thickest part, commonly after about an hour to an hour and a half per kilogram. Vigorous boiling tightens the fibres and makes the meat stringy. It is best left to cool for a time in its liquid before slicing. Fresh, uncured silverside makes a good pot roast, braised slowly with a little liquid.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, MCGEE, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "beef-topside", name: "Topside", note: "For roasting rather than simmering" },
      { slug: "beef-brisket", name: "Brisket", note: "Fattier, and corned in other countries" },
    ],
    related: ["boiling-and-simmering", "curing", "braising", "carving", "slow-cooker"],
    practice: [
      {
        name: "Corned silverside with parsley sauce",
        serves: 6,
        shows:
          "Corned beef simmered, never boiled, until tender, then rested in its liquid. The white sauce made partly with the cooking liquor is the Australian household's way with it.",
        ingredients: [
          "1.8 kg corned silverside",
          "1 brown onion, peeled and studded with 4 whole cloves",
          "1 carrot, cut into chunks",
          "2 bay leaves",
          "8 black peppercorns",
          "2 tbsp brown sugar",
          "2 tbsp malt vinegar",
          "40 g butter",
          "40 g plain flour",
          "250 ml milk",
          "1 tbsp Dijon mustard",
          "½ cup flat-leaf parsley, finely chopped",
        ],
        steps: [
          "Rinse the silverside and put it in a large pot with the onion, carrot, bay, peppercorns, sugar and vinegar. Cover it with cold water by 5 cm.",
          "Bring it slowly to a simmer over a medium-low heat, skimming off any foam. Lower the heat so that the surface barely trembles and cook, partly covered, for 1¾ to 2½ hours, until a skewer slides into the thickest part with little resistance.",
          "Take the pot off the heat and leave the beef in its liquid for 20 minutes. Keep 250 ml of the liquid for the sauce.",
          "For the sauce, melt the butter in a saucepan, stir in the flour and cook for 2 minutes without colouring. Whisk in the milk and the reserved liquid a little at a time and simmer, stirring, for 5 minutes, until smooth and thick. Stir in the mustard and parsley; taste before adding any salt.",
          "Lift out the beef and slice it across the grain about 5 mm thick. Serve it with the sauce, boiled potatoes and cabbage. Keep the rest in a little of its liquid in the refrigerator.",
        ],
      },
      {
        name: "Corned beef hash",
        serves: 4,
        shows:
          "Leftover corned beef and potato fried slowly in a heavy pan until a brown crust forms, then turned in pieces. The cured meat stays pink and holds its texture through the second cooking.",
        ingredients: [
          "400 g cooked corned silverside, diced",
          "600 g cooked potatoes, diced",
          "40 g butter",
          "1 brown onion, diced",
          "1 tsp Worcestershire sauce",
          "2 tbsp flat-leaf parsley, chopped",
          "4 eggs",
          "black pepper, to taste",
        ],
        steps: [
          "Melt half the butter in a heavy frying pan of about 26 cm over a medium heat and cook the onion for 6 to 8 minutes, until soft.",
          "Add the remaining butter, the beef and the potatoes, and stir in the Worcestershire sauce and pepper. Press the mixture flat with a spatula.",
          "Cook without stirring for 8 to 10 minutes, until a deep brown crust has formed underneath. Turn it in sections, press it flat again and cook for 5 minutes more.",
          "Make four hollows in the hash, break an egg into each, cover the pan and cook for 4 to 5 minutes, until the whites are set. Scatter with parsley and serve.",
        ],
      },
    ],
  },
  {
    slug: "beef-brisket",
    kind: "ingredient",
    parent: "beef",
    name: "Brisket",
    summary: "The chest, a coarse-grained cut with a heavy fat cover, cooked for many hours by smoking or braising.",
    aka: ["beef brisket", "point end brisket", "navel end brisket", "brisket point", "brisket flat"],
    body: `Texan barbecue, the Jewish pot roast and the Vietnamese beef noodle soup phở all depend on brisket, a cut that rewards very long cooking more than almost any other.

## Where it comes from

This is the chest of the animal, the lower part of the forequarter below the chuck and between the front legs. Its muscles bear a large share of the animal's weight when it stands and lies down.

## Structure

The fibres are long and coarse and the cut contains a great deal of connective tissue. It is covered on one side by a thick cap of fat, and in the whole brisket two muscles overlap, separated by a seam of fat: a lean, flat muscle and a thicker, fattier one lying partly over it. The grain of the two runs in different directions.

## A short history

Brisket was a cheap cut for most of its history, and it was made into the dishes of households that could not afford better. In the Jewish cooking of Eastern Europe it was braised slowly with onions for the Sabbath and the holidays, and salted it became the salt beef and corned beef of the delicatessens of London and New York, and, spiced and smoked, pastrami. In Vietnam it is one of the cuts simmered for phở. Its elevation came from central Texas, where the meat markets opened by German and Czech immigrants in the late nineteenth century smoked their meat over post oak, and where in the twentieth century brisket, cooked for half a day and sliced to order, became the defining meat of Texas barbecue. The style reached Australia in the 2010s, and smoked brisket is now sold by barbecue restaurants in every capital city.

## Buying

Australian butchers divide the brisket into the *point end*, the forward part nearest the front legs, and the *navel end*, the rear part towards the belly. The navel end is the more regular in shape. The Australian names do not correspond exactly to the American *point* and *flat*, and the relative fattiness of the two ends varies between suppliers and with trimming, so a cook following an American recipe is best served by asking the butcher for the piece that matches. Some of the fat cap should be left on, as it bastes the meat during a long cook. Brisket is also sold corned, particularly for American and Irish dishes. A whole brisket of 5 to 7 kg is too large for most domestic barbecues and ovens; a piece of 2 to 3 kg is easier to manage. Brisket loses about a third of its weight in long cooking, so about 350 g raw is allowed for each person.

## The gear

For braising, brisket needs a heavy lidded pot or a deep roasting tin it fits closely, covered with a double layer of foil. For smoking, a kettle barbecue set up for indirect heat will cook a piece of 2 to 3 kg; a dedicated smoker holds a steadier low temperature for a whole brisket. In either case a probe thermometer that stays in the meat and is read from outside, so that the lid need not be lifted, does more for the result than any particular smoker. Unwaxed butcher's paper for wrapping lets some steam escape and keeps the bark firmer than foil does. A long, thin slicing knife is needed to cut tender brisket without tearing it.

## Cooking

Brisket is cooked at a low temperature for many hours, typically eight hours or more for a whole brisket smoked in the American manner at around 110 to 120 °C, or three to four hours for a piece braised in a low oven. The collagen dissolves slowly, and the cut remains tough until it has. Unlike chuck, cooked brisket holds together and is served in slices. It is sliced across the grain, and since the grain changes direction between the two muscles, a whole brisket is usually separated at the seam of fat and each piece sliced in its own direction. Simmered in stock, it goes into phở and the French pot-au-feu.

## Judging when it is done

As with every slow-cooked cut, a temperature tells only part of the story. A smoked brisket is usually tender somewhere between 90 and 96 °C at the centre, but the test is a probe or skewer sliding into the thickest part of the flat with no more resistance than into soft butter. During smoking the internal temperature often stops rising for hours at about 65 to 75 °C, the *stall*, while evaporation from the surface cools the meat as fast as the heat warms it; wrapping the brisket at that point stops the evaporation and carries it through. A brisket is rested, wrapped, for at least an hour before slicing, and it holds for several hours in a warm, insulated box.`,
    sources: [MCGEE, { work: "mla" }, { work: "river-cottage" }, { work: "food-lab" }, { work: "goldwyn" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Shreds rather than slices" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, on the bone" },
    ],
    related: ["braising", "smoking", "slow-cooking-tough-cuts", "carving", "beef-silverside", "thermometers"],
    practice: [
      {
        name: "Brisket braised with onions",
        serves: 6,
        shows:
          "Brisket cooked the household way, covered in a low oven on a bed of onions that give up their water and become the sauce. Cooked a day ahead, it slices cleanly when cold and is reheated in its gravy.",
        ingredients: [
          "2 kg beef brisket, navel end, with some fat left on",
          "2½ tsp salt",
          "2 tbsp vegetable oil",
          "1 kg brown onions, thickly sliced",
          "4 cloves garlic, sliced",
          "1 tbsp sweet paprika",
          "2 tbsp tomato paste",
          "250 ml beef stock",
          "2 bay leaves",
          "black pepper, to taste",
        ],
        steps: [
          "Salt the brisket the day before, or at least a few hours ahead. Heat the oven to 150 °C (130 °C fan).",
          "Dry the brisket and brown it well on both sides in the oil in a large heavy pot or flameproof roasting tin, about 6 minutes a side. Lift it out.",
          "Cook the onions in the fat over a medium heat for 15 minutes, stirring often, until soft and golden. Stir in the garlic, paprika and tomato paste for a minute, then the stock and bay.",
          "Set the brisket on the onions, fat side up. Cover tightly with the lid or a double layer of foil and cook in the oven for 3½ to 4 hours, until a skewer slides into the thickest part with little resistance.",
          "Cool the brisket in its liquid and refrigerate it overnight. Lift off the set fat, take out the meat and slice it across the grain about 5 mm thick.",
          "Bring the onion sauce to a simmer, taste it for salt and pepper, lay the slices in it and heat them through in the oven at 160 °C (140 °C fan) for 30 minutes, covered.",
        ],
      },
      {
        name: "Smoked brisket on a kettle barbecue",
        serves: 8,
        shows:
          "Brisket cooked by low, dry heat and smoke rather than in liquid. The collagen converts all the same, over a much longer time, and the wrap carries the meat through the stall without drying the surface.",
        ingredients: [
          "3 kg beef brisket, point end, fat trimmed to 5 mm",
          "2 tbsp cooking salt",
          "2 tbsp black pepper, coarsely ground",
          "4 chunks smoking wood, such as ironbark or hickory",
        ],
        steps: [
          "The night before, rub the brisket all over with the salt and pepper and refrigerate it uncovered.",
          "Light about 25 briquettes and bank them against one side of the kettle, with a tray of water on the other side under where the meat will sit. Adjust the vents until the lid thermometer, or a probe at grill level, holds 110 to 125 °C. Add two wood chunks to the coals.",
          "Set the brisket fat side up over the water tray, away from the coals, with the thicker end towards the fire. Insert a probe thermometer into the thickest part and close the lid.",
          "Cook for about 5 to 6 hours, adding 8 to 10 briquettes every hour or so to hold the temperature, and the remaining wood in the first two hours, until a dark crust has formed and the centre reads about 70 °C.",
          "Wrap the brisket tightly in two layers of butcher's paper or foil, return it and cook for a further 2 to 4 hours, until the probe slides into the thickest part with almost no resistance, usually at 93 to 96 °C.",
          "Rest it, still wrapped, in an empty esky lined with towels for at least an hour. Slice it across the grain about 6 mm thick, turning the knife where the grain changes.",
        ],
      },
    ],
  },
  {
    slug: "beef-short-rib",
    kind: "ingredient",
    parent: "beef",
    name: "Short rib",
    summary: "Lengths of rib bone with a thick layer of marbled meat, from below the rib and chuck, very rich when braised.",
    aka: ["short ribs", "beef short ribs", "beef ribs", "flanken"],
    body: `With marbled meat and bones that add body to the sauce, short ribs are among the richest braising cuts of beef.

## Where it comes from

They are cut from the lower portion of the ribs, below the rib eye and the chuck, where the rib bones run down towards the brisket. The meat on them is the muscle that lies between and over the bones.

## Structure

The meat is heavily marbled and threaded with connective tissue, and there is often a layer of fat and membrane between it and the bone. The bones and the tissue attached to them release gelatine during cooking, which gives braising liquids a notable richness.

## A short history

The two ways of cutting short ribs come from two traditions. Cut across the bones into thin strips, they are the *galbi* of Korea, marinated in soy, sugar, garlic and pear and grilled at the table over charcoal, a dish of celebration, and the *flanken* of Jewish cooking, simmered in soups and with vegetables. Cut between the bones into thick blocks, they were braised in English and Central European kitchens, and in the 1990s, braised in red wine and served on the bone, they became a fixture of American restaurant menus, from which they reached Australia. Korean cooking braises them too, in *galbi-jjim*.

## Buying

Short ribs are sold in two styles. *English cut* is a single bone with its meat in a block, for braising and smoking. *Flanken cut* is a thin strip cut across several bones, for grilling. In either case the layer of meat over the bone should be deep. A substantial part of the weight is bone, and around 400 to 500 g of bone-in short rib is usual for one serving. Australian butchers may need to be asked for flanken cut, which Korean grocers and butchers sell ready marinated or plain as *LA galbi*.

## Cooking

Short ribs are usually braised for three hours or more in a low oven, until the meat comes away from the bone and can be cut with a spoon, and the fat is then skimmed from the liquid, which is easiest once it has been chilled. They are also smoked whole in the American barbecue style. Cut thinly across the bones, the style called *flanken*, they are marinated and grilled quickly over high heat for the Korean dish galbi; at this thinness the connective tissue does not need long cooking to be eaten.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Boneless, a little leaner" },
      { slug: "beef-shin", name: "Shin", note: "On the bone too, with marrow" },
    ],
    related: ["braising", "slow-cooking-tough-cuts", "pressure-cooker", "grilling-and-barbecuing", "ribs"],
    practice: [
      {
        name: "Short ribs braised in stout",
        serves: 4,
        shows:
          "English-cut short ribs braised slowly until the meat slips from the bone. They carry so much fat that the braise is best chilled overnight and the fat lifted off before the sauce is reduced.",
        ingredients: [
          "2 kg beef short ribs, English cut",
          "2½ tsp salt",
          "2 tbsp vegetable oil",
          "2 brown onions, diced",
          "2 carrots, diced",
          "3 cloves garlic, crushed",
          "1 tbsp tomato paste",
          "440 ml stout",
          "375 ml beef stock",
          "1 tbsp brown sugar",
          "3 sprigs thyme",
        ],
        steps: [
          "Salt the ribs the day before or a few hours ahead. Heat the oven to 150 °C (130 °C fan).",
          "Dry the ribs and brown them well on all meaty sides in the oil in a heavy ovenproof pot over a medium-high heat, in batches, about 10 minutes a batch. Lift them out and pour off all but 2 tablespoons of fat.",
          "Cook the onions and carrots over a medium heat for 10 minutes. Stir in the garlic and tomato paste for a minute, then pour in the stout and scrape the base clean. Add the stock, sugar and thyme.",
          "Stand the ribs in the pot, bone side up, in a single layer; the liquid should come about two-thirds of the way up. Bring to a bare simmer, cover and braise in the oven for 3 to 3½ hours, until the meat is coming away from the bone.",
          "Cool and refrigerate the ribs in their liquid overnight. Lift off the fat, warm the pot gently until the liquid melts, take out the ribs and boil the liquid until it coats a spoon. Return the ribs to heat through, basting them with the sauce.",
        ],
      },
      {
        name: "Galbi",
        serves: 4,
        shows:
          "The same ribs cut thin across the bone, so that there is too little depth of meat for the connective tissue to matter. A pear-sweetened marinade, a hot fire and a few minutes' cooking are enough.",
        ingredients: [
          "1.2 kg beef short ribs, flanken cut 1 cm thick",
          "125 ml soy sauce",
          "2 tbsp brown sugar",
          "1 nashi pear, peeled and grated",
          "4 cloves garlic, crushed",
          "1 tbsp ginger, finely grated",
          "2 tbsp sesame oil",
          "3 spring onions, thinly sliced",
          "1 tbsp sesame seeds, toasted",
        ],
        steps: [
          "Rinse the ribs in cold water to remove any bone dust and pat them dry.",
          "Mix the soy sauce, sugar, pear, garlic, ginger, sesame oil and half the spring onion. Turn the ribs in it to coat, cover and refrigerate for 4 to 12 hours.",
          "Heat a barbecue or a charcoal grill to high. Shake the excess marinade from the ribs and grill them for 2 to 3 minutes a side, until well browned and slightly charred at the edges.",
          "Cut the meat into pieces between the bones with scissors, and scatter with the remaining spring onion and the sesame seeds. Serve with rice and lettuce leaves for wrapping.",
        ],
      },
    ],
  },
  {
    slug: "beef-flank",
    kind: "ingredient",
    parent: "beef",
    name: "Flank",
    summary: "A flat muscle from the belly with long, visible fibres, marinated, seared quickly and sliced thinly across the grain.",
    aka: ["flank steak", "beef flank"],
    body: `Whether flank steak eats tough or tender depends almost entirely on how it is sliced.

## Where it comes from

It is a flat muscle from the abdominal wall of the hindquarter, below the loin and in front of the hind leg. In AUS-MEAT terms it is taken from the *thin flank*. It should not be confused with *thick flank*, the Australian name for the knuckle, a lean roasting muscle of the hind leg.

## Structure

The muscle is broad, thin and lean, and its fibres run in long, coarse, clearly visible lines along its length. It has little marbling but a strong beef flavour. The fibres are long rather than tough in themselves, and the cut's chewiness depends on the length of fibre left in each mouthful.

## Cooking

Flank is often marinated, which flavours its surface, then seared very quickly over high heat to rare or medium-rare, rested for a few minutes and sliced thinly across the grain. Each slice then holds only short lengths of fibre and is tender; sliced along the grain, the same steak is stringy and chewy. Cooking beyond medium makes it dry and tough whichever way it is cut. It is used for fajitas, stir-fries, steak salads and the American *London broil*.

## Buying

Flank is sold as a single flat steak, usually 500 g to 1 kg, of even thickness with the grain plainly visible. It is not always on display in Australian butchers and may need to be ordered. *Skirt steak*, from the diaphragm, is a close relative with a similar coarse grain and is cooked and sliced in the same way.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }],
    substitutes: [{ slug: "beef-rump", name: "Rump", note: "Thicker, cut into strips" }],
    related: ["cooking-a-steak", "searing", "carving", "stir-frying"],
  },
  {
    slug: "beef-shin",
    kind: "ingredient",
    parent: "beef",
    name: "Shin",
    summary: "The lower leg, sold boneless as gravy beef or cut through the bone as osso buco, the most gelatinous cut for braising.",
    aka: ["gravy beef", "beef shin", "shin", "osso buco", "beef osso buco", "shank", "beef shank"],
    body: `The toughest cut of beef, shin gives, when cooked slowly, a sauce of exceptional body.

## Where it comes from

The shin is the lower part of the leg, front or hind, between the knee and the hoof. In the United States it is called the *shank*. Its muscles move the leg with every step the animal takes, and they are the most heavily worked in the carcase.

## Structure

Shin is lean, but it is woven through with connective tissue, both in sheaths around the many small muscles and in tendons running through it. The collagen makes it tough when cooked quickly and rich when cooked slowly; after long cooking the liquid holds enough gelatine to set to a jelly when cold. Cut across the bone, it also contains marrow, which melts into the sauce.

## Cooking

Shin needs long, slow, moist cooking, three hours or more at a bare simmer or in a low oven, or about an hour in a pressure cooker. It suits stews, pies, braises, rich soups and stocks, and in Italy cross-cut shin is braised as *osso buco*. It is ready when the meat separates easily into its small muscles and the sinew has turned soft and translucent; taken off sooner, it is tough and rubbery.

## Buying

In Australia boneless shin is sold as *gravy beef*, diced or in pieces with visible seams of sinew; the sinew should be left in, as it is the source of the gelatine. Shin cut across the bone into thick slices is sold as *osso buco* (Italian for "bone with a hole"), traditionally made with veal but widely sold in beef. For osso buco, slices of even thickness with a good proportion of marrow are preferable. Shin is inexpensive, and the hind shin is generally meatier than the fore.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "mla" }, { work: "larousse" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Fattier, a little quicker" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, on the bone" },
    ],
    related: ["braising", "slow-cooking-tough-cuts", "pressure-cooker", "bone-marrow", "stock"],
  },
];
