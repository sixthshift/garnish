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

As meat is heated, its proteins **denature**: their folded molecules unwind and bond to one another. Myosin begins to coagulate at around 50 °C, and the meat turns from translucent to opaque. Between about 60 and 70 °C the collagen sheaths shrink and squeeze the fibres, and the meat loses juice rapidly; by 70 °C most cuts have given up a good part of their moisture and become firm and dry. The progression from rare through medium to well done is the progression through these changes, and the core temperatures that mark each stage are set out in the doneness table.

Collagen behaves differently. Held in a moist environment above about 70 °C, it gradually dissolves into **gelatine**, which is soft and succulent and thickens the surrounding liquid. The conversion takes hours rather than minutes, and it is faster the higher the temperature. A tough cut can therefore be made tender, but only by cooking it well past the point at which its fibres have dried out, and relying on the gelatine to make it moist again in the mouth.

## The two approaches to cooking

These facts divide cuts into two broad groups. Tender cuts, with little collagen, are cooked quickly by dry heat (grilling, pan-frying, roasting) and taken off the heat while their fibres still hold most of their juice, typically between rare and medium. Further cooking gains them nothing and costs them moisture.

Tough cuts, rich in collagen, are cooked slowly, usually in liquid, at a temperature below the boil, for long enough to convert their collagen to gelatine. Braising, stewing and pot-roasting are the usual methods, and a pressure cooker accomplishes the same conversion in less time. Cooked quickly to a moderate temperature, these cuts remain tough; cooked long, they become tender and rich. Many cuts fall between the two groups and can be cooked either way with some care.

## Flavour and browning

The flavour of meat comes partly from the lean tissue and partly from the fat, which carries the compounds that distinguish beef from lamb or pork. Browning the surface at high heat produces a much wider range of flavours through the Maillard reaction, which proceeds rapidly only once the surface has dried and risen well above 100 °C. For this reason meat is browned in a hot pan before it is braised, and a steak is patted dry before it is seared. The browned residue left in the pan, the fond, is dissolved into the sauce.

## Resting and carving

When meat comes off the heat, its centre continues to rise in temperature for some minutes, a process known as carryover cooking, and the juices in the outer layers redistribute. A roast or a thick steak is therefore removed a few degrees short of its target and allowed to rest before carving. Meat is carved across the grain, so that each slice contains short lengths of fibre that are easily chewed.`,
    sources: [MCGEE, { work: "modernist" }, { work: "river-cottage" }],
    related: ["braising", "searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef",
    kind: "family",
    parent: "meat",
    name: "Beef",
    summary: "The meat of cattle, divided into cuts from the shoulder to the hind leg that range from very tender to very tough.",
    aka: ["beef"],
    body: `Beef is the meat of cattle, in Australia mostly of young steers and heifers. It is a dense, deeply coloured meat with a pronounced flavour, and because the animal is large and heavy, the difference in tenderness between its hardest-working and its least-used muscles is greater than in lamb or pork.

## The carcase and its divisions

The carcase is split along the backbone into two sides, and each side is divided between two ribs into a **forequarter** and a **hindquarter**. The forequarter carries the chuck and blade (the shoulder and neck), the rib, the brisket (the chest) and the fore shin. The hindquarter carries the loin, which comprises the striploin and the tenderloin, together with the rump, the flank, and the muscles of the hind leg: the topside, the silverside, the knuckle and the hind shin.

The general principle set out for meat applies directly. The muscles along the top of the back, the rib, the striploin and the tenderloin, do little work and are the tenderest; they are cut into steaks and roasts. The rump and the leg muscles are leaner and firmer and suit roasting or, sliced thin, quick cooking. The shoulder, chest and shins carry the animal's weight and are full of connective tissue; they are braised.

## Australian names

Australian cuts are described by the AUS-MEAT language, the industry standard maintained with Meat & Livestock Australia, and several retail names differ from those used in Britain or North America. *Scotch fillet* is the boneless rib eye, and the whole boneless rib section from which it is cut is the *cube roll*. *Eye fillet* is the tenderloin. *Porterhouse* and *sirloin* are both names for a boneless steak from the striploin, which in the United States is called a New York strip. *Gravy beef* is boneless shin. *Oyster blade* and *bolar blade* come from the blade, part of the shoulder. *Thick flank* is not flank at all but the knuckle, a lean muscle at the front of the hind leg above the knee.

## Grass-fed and grain-fed

Most Australian cattle are raised on pasture, and much of the beef sold is grass-fed throughout. Grain-fed beef comes from cattle finished for a period, usually some months, on a grain ration in a feedlot. Grain finishing tends to produce more marbling, whiter fat and a milder flavour; grass-fed beef is generally leaner, with more yellow fat and a stronger, more mineral taste. Wagyu, a Japanese breed and its crosses, is raised in Australia chiefly for its exceptional capacity to marble.

## Grading

Meat Standards Australia (MSA) is a voluntary grading system run by MLA that predicts eating quality from measurements taken on the carcase, including marbling, the colour of the meat and fat, the animal's maturity and the way it was handled before and after slaughter. Unlike most grading systems, it grades each cut for a particular method of cooking, and a label may read, for example, 4-star for grilling. The grades are 3-star (good everyday), 4-star (better than everyday) and 5-star (premium). Marbling is also scored separately under the AUS-MEAT scale, on which a higher number means more intramuscular fat.

## Ageing

Beef improves for some time after slaughter, as enzymes in the muscle break down the proteins that hold the fibres together. *Wet ageing*, in a vacuum bag under refrigeration, is the usual commercial practice and tenderises without much change in flavour. *Dry ageing*, with the meat exposed to cold, circulating air for several weeks, also concentrates the flavour and develops nutty, savoury notes, at the cost of weight lost to evaporation and a dried crust that must be trimmed away.

## Buying and storage

Fresh beef is a bright cherry red on its cut surfaces; meat that has been vacuum-packed is a darker purplish red until it is exposed to the air, which is normal. The fat should be firm and white to cream, or more yellow in grass-fed beef. Beef keeps for three to five days in its wrapping at or below 4 °C, mince for one to two days. It freezes well, and is best thawed slowly in the refrigerator.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }],
    diagram: "beef-cuts",
    groups: [
      { title: "Fast and hot", members: ["beef-tenderloin", "beef-rib", "beef-striploin", "beef-rump", "beef-flank"] },
      { title: "Roast", members: ["beef-topside"] },
      { title: "Low and slow", members: ["beef-chuck", "beef-brisket", "beef-short-rib", "beef-shin", "beef-silverside"] },
    ],
    related: ["braising", "searing", "doneness-temperatures"],
  },
  {
    slug: "beef-chuck",
    kind: "ingredient",
    parent: "beef",
    name: "Chuck",
    summary: "The shoulder and lower neck, a well-marbled cut with abundant connective tissue that is best braised.",
    aka: ["chuck steak", "beef chuck", "chuck beef", "casserole steak", "stewing steak", "diced beef"],
    body: `Chuck is the classic braising cut of beef, and the one most butchers sell diced for casseroles and stews.

## Where it comes from

The chuck lies in the forequarter, between the neck and the rib, above the brisket. It is made up of many separate muscles that move the shoulder and support the weight of the head and front of the body. The adjoining blade, over the shoulder blade, is closely related, and its oyster blade and bolar blade are sold separately.

## Structure

Because its muscles work continuously, chuck has coarse fibres and a large amount of connective tissue, which runs through it in visible seams between the individual muscles. It is also well marbled. The collagen makes it tough when cooked quickly, and the fat and the activity of the muscles give it a deep flavour.

## Cooking

Chuck is cooked slowly in liquid, at a bare simmer on the stove or in a low oven of about 150 to 160 °C, for two to three hours, until the collagen has dissolved and the meat can be broken apart with a spoon. The gelatine it releases gives the sauce body. It suits beef in red wine, ragù, curries and rendang, and pie fillings. In a pressure cooker the same result takes about an hour. The pieces are usually browned first for flavour, in batches so that the pan stays hot enough to sear rather than stew them.

Its fat and flavour also make chuck one of the best cuts for mince, and freshly minced chuck is a standard choice for hamburgers. Cooked quickly as a steak, it remains chewy.

## Buying

Chuck is sold as *chuck steak*, in thick slices across the muscles, or already diced as *casserole* or *stewing steak*. Diced beef of unstated origin may come from several cuts, which do not all cook in the same time, so buying chuck steak and dicing it at home gives a more even result. A good piece shows fine marbling and thin seams of connective tissue; these are what turn to gelatine, and need not be trimmed away.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "mla" }],
    substitutes: [
      { slug: "beef-shin", name: "Shin", note: "More gelatinous, and takes a little longer" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, with the bone in" },
      { slug: "beef-brisket", name: "Brisket", note: "Holds slices rather than falling to shreds" },
    ],
    related: ["braising", "pressure-cooker"],
  },
  {
    slug: "beef-rib",
    kind: "ingredient",
    parent: "beef",
    name: "Rib",
    summary: "The rib section of the back, sold as scotch fillet and rib eye, the most marbled of the tender cuts.",
    aka: ["scotch fillet", "rib eye", "ribeye", "rib eye steak", "cube roll", "rib roast", "standing rib roast", "prime rib", "rib fillet"],
    body: `The rib is the richest of the tender cuts of beef, prized for its marbling and generally regarded as the most flavourful steak.

## Where it comes from

The rib section lies along the top of the back, behind the chuck and in front of the striploin, at the rear of the forequarter. Its principal muscle, the *eye*, is a continuation of the long muscle that runs the length of the back, and it does little work. Over it curves a second muscle, the *rib cap* or spinalis, which is more marbled still and is considered by many the best-eating muscle on the animal.

## Structure

The eye has fine fibres and little connective tissue, and it carries more intramuscular fat than any other tender cut. A pocket of fat often separates the eye from the cap. The marbling melts as the steak cooks and keeps the meat moist, which makes rib more forgiving of slight overcooking than leaner cuts.

## Cooking

Rib is cooked by high, dry heat. Steaks are seared in a very hot pan or over coals until well browned and served medium-rare to medium, a little further than a lean steak, so that the marbling softens and renders. A thick steak may be browned and then finished in a moderate oven, or cooked gently first and seared at the end. A whole rib roast is roasted, rested for fifteen to twenty minutes, and carved. The rendering fat spits and may flare over coals, and a well-ventilated kitchen is an advantage.

## Buying

In Australia the boneless steak is *scotch fillet*, cut from the boneless section called the *cube roll*. With the rib bone left on, the steak is a *rib eye*, and several ribs roasted together are a *standing rib roast*, or in the United States *prime rib*. Some butchers also call scotch fillet *rib fillet*. Marbling should be visible as fine flecks through the eye, not only as fat around its edge. A steak at least 3 cm thick is easier to brown deeply without overcooking the centre.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "beef-striploin", name: "Striploin", note: "Leaner, with a firmer bite" },
      { slug: "beef-rump", name: "Rump", note: "Less tender, more beefy, much cheaper" },
    ],
    related: ["searing", "resting-meat", "doneness-temperatures", "cast-iron-pan"],
  },
  {
    slug: "beef-striploin",
    kind: "ingredient",
    parent: "beef",
    name: "Striploin",
    summary:
      "The muscle along the back behind the rib, sold in Australia as sirloin or porterhouse steak, firm and full-flavoured with a strip of fat along one edge.",
    aka: ["sirloin", "sirloin steak", "porterhouse", "porterhouse steak", "new york strip", "strip steak", "strip loin"],
    body: `The striploin gives the classic restaurant steak: firm, evenly shaped and full-flavoured, with a band of fat along one side.

## Where it comes from

The striploin is the continuation of the rib eye muscle along the back, behind the last ribs and in front of the rump, in the hindquarter. Beneath it, on the other side of the backbone, lies the tenderloin. Like the rib, it supports the spine rather than moving a limb, and it is tender.

## Structure

The muscle is a single, regular eye with fine fibres and little connective tissue, though a seam of gristle may run along the edge nearest the rump. It is less marbled than the rib and has a firmer, more pronounced texture. A thick layer of fat covers its outer edge.

## Cooking

Striploin is cooked by high, dry heat, as the rib is, and served medium-rare to medium. Standing the steak on its fat edge in the hot pan for a minute or two before searing the faces renders some of the fat and browns it. Roasted whole, the striploin carves into neat, uniform slices, and because it is of even thickness along its length it cooks evenly. Steaks are rested for a few minutes before serving.

## Buying

In Australia a boneless steak from the striploin is sold as *porterhouse* or as *sirloin*; the two names describe the same cut. This differs from Britain, where sirloin is the joint itself, and from the United States, where a porterhouse is a large bone-in steak including the tenderloin and the boneless striploin steak is a *New York strip*. In Australia a steak cut across the bone, with striploin on one side and tenderloin on the other, is a *T-bone*. The fat edge should be white to cream and firm, and the steak cut to an even thickness.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }],
    substitutes: [
      { slug: "beef-rib", name: "Rib", note: "Richer and more forgiving" },
      { slug: "beef-rump", name: "Rump", note: "Firmer and cheaper" },
    ],
    related: ["searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef-tenderloin",
    kind: "ingredient",
    parent: "beef",
    name: "Tenderloin",
    summary: "The eye fillet, a long lean muscle beneath the backbone that is the tenderest cut of beef and mild in flavour.",
    aka: ["eye fillet", "beef fillet", "fillet steak", "filet mignon", "beef tenderloin"],
    body: `The tenderloin, called *eye fillet* in Australia, is the tenderest muscle in the carcase and the most expensive by weight.

## Where it comes from

The tenderloin lies inside the body cavity, beneath the backbone, running from the rump forward under the striploin. It is a postural muscle that is barely used, and it is protected from work by its position.

## Structure

Its fibres are very fine and it has almost no connective tissue within the muscle, though its surface is covered by a thin, tough membrane, the *silverskin*, which does not soften with cooking and is removed. It carries little marbling. The flavour is accordingly mild, and the cut is valued for its texture rather than its taste.

## Cooking

Eye fillet is cooked quickly at high heat, as steaks, or roasted whole after being browned on all sides. Being lean, it loses moisture quickly once past medium-rare, and it is usually taken off the heat at rare to medium-rare, with allowance for carryover cooking during resting. Because it contributes little fat or flavour of its own, it is commonly paired with something rich: a pepper or béarnaise sauce, butter, a wrapping of bacon, or the pastry and mushroom duxelles of beef Wellington. A whole fillet is often tied at intervals to give it an even shape, and the thin tail folded under, so that it cooks evenly.

## Buying

A whole tenderloin tapers from a thick *head* at the rump end to a thin *tail*. The even centre section, from which the *chateaubriand* is cut, is the most useful for roasting, and steaks from it are sometimes sold as *filet mignon*. A trimmed fillet has had its side strap, a narrow muscle along one side, and its silverskin removed; an untrimmed one is cheaper, and the butcher will usually trim it on request.`,
    sources: [{ work: "mla" }, MCGEE, { work: "larousse" }],
    substitutes: [{ slug: "beef-striploin", name: "Striploin", note: "More flavour, a firmer bite" }],
    related: ["searing", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef-rump",
    kind: "ingredient",
    parent: "beef",
    name: "Rump",
    summary: "The top of the hip, a group of muscles giving a firm, full-flavoured steak at a moderate price.",
    aka: ["rump steak", "beef rump", "rump cap", "picanha"],
    body: `Rump is one of the most popular steaks in Australia, chosen for its flavour and its price rather than its tenderness.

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
    related: ["searing", "resting-meat"],
  },
  {
    slug: "beef-topside",
    kind: "ingredient",
    parent: "beef",
    name: "Topside",
    summary: "The large lean muscle on the inside of the hind leg, roasted to pink and carved thin.",
    aka: ["topside roast", "topside steak", "top round", "minute steak"],
    body: `Topside is a lean and economical roasting joint, and the usual source of minute steak.

## Where it comes from

Topside is the large muscle on the inside of the hind leg, the inner thigh, in the hindquarter. It lies beside the silverside, which forms the outside of the leg, and is known in the United States as *top round*.

## Structure

It is very lean, with fine, close-grained fibres, little marbling and relatively little connective tissue. It is tougher than the loin cuts but has too little collagen to gain much from long braising, which only dries it.

## Cooking

Topside is best roasted to rare or medium-rare, rested and carved thinly across the grain, as a Sunday roast or for cold roast beef. A moderate oven, or browning followed by a low oven, gives a more even pink through the joint than a very hot one. Because it has little fat to protect it, it becomes dry and firm if cooked beyond medium. Cut into thin slices and beaten flat, it makes *minute steaks*, which are seared for a minute a side, and the escalopes for schnitzel and beef olives.

## Buying

Topside is sold as a roasting joint, often tied into a regular shape and sometimes with a layer of fat tied over it to baste it in the oven, or as thin steaks. A joint of even thickness roasts more evenly than a tapering one.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, { work: "alexander" }],
    substitutes: [{ slug: "beef-silverside", name: "Silverside", note: "Better slow-cooked than roasted" }],
    related: ["resting-meat", "doneness-temperatures"],
  },
  {
    slug: "beef-silverside",
    kind: "ingredient",
    parent: "beef",
    name: "Silverside",
    summary: "The lean outside of the hind leg, sold in Australia mostly as corned beef.",
    aka: ["corned beef", "corned silverside", "bottom round", "silverside roast"],
    body: `Silverside is best known in Australia in its cured form, as corned beef, simmered and served hot with white sauce or cold in sandwiches.

## Where it comes from

Silverside is the outside of the hind leg, the outer thigh, in the hindquarter, lying beside the topside. It takes its name from the silvery membrane of connective tissue along one face. In the United States the corresponding cut is the *bottom round*.

## Structure

It is a lean, dense muscle with a coarser grain than topside and somewhat more connective tissue, being more heavily worked. It has little marbling. Roasted dry like topside, it is chewy.

## Corning

*Corning* is curing in a brine of salt, usually with sugar and sodium nitrite. The nitrite fixes the pink colour and gives the meat its characteristic cured flavour; the name comes from the coarse "corns" of salt once used. In Australia the cut corned is almost always silverside, whereas in Ireland and the United States corned beef is more often made from brisket.

## Cooking

Corned silverside is placed in cold water, often with onion, carrot, peppercorns, cloves, bay and a little vinegar or brown sugar, brought slowly to a simmer and kept there, below the boil, until tender: commonly about an hour to an hour and a half per kilogram. Vigorous boiling tightens the fibres and makes the meat stringy. It is best left to cool for a time in its liquid before slicing. Fresh, uncured silverside makes a good pot roast, braised slowly with a little liquid.

## Buying

Corned silverside is sold vacuum-packed in its brine and is pink throughout. If it is very salty, it may be rinsed or soaked briefly before cooking. A piece of regular shape slices more evenly.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "beef-topside", name: "Topside", note: "For roasting rather than simmering" },
      { slug: "beef-brisket", name: "Brisket", note: "Fattier, and corned in other countries" },
    ],
    related: ["braising"],
  },
  {
    slug: "beef-brisket",
    kind: "ingredient",
    parent: "beef",
    name: "Brisket",
    summary: "The chest, a coarse-grained cut with a heavy fat cover, cooked for many hours by smoking or braising.",
    aka: ["beef brisket", "point end brisket", "navel end brisket", "brisket point", "brisket flat"],
    body: `Brisket is the cut of American barbecue, of Jewish pot roast and of the Vietnamese beef noodle soup pho, and it rewards very long cooking more than almost any other.

## Where it comes from

The brisket is the chest of the animal, the lower part of the forequarter below the chuck and between the front legs. Its muscles bear a large share of the animal's weight when it stands and lies down.

## Structure

The fibres are long and coarse and the cut contains a great deal of connective tissue. It is covered on one side by a thick cap of fat, and in the whole brisket two muscles overlap, separated by a seam of fat: a lean, flat muscle and a thicker, fattier one lying partly over it. The grain of the two runs in different directions.

## Cooking

Brisket is cooked at a low temperature for many hours, typically eight hours or more for a whole brisket smoked in the American manner at around 110 to 120 °C, or three to four hours for a piece braised in a low oven. The collagen dissolves slowly, and the cut remains tough until it has. Unlike chuck, cooked brisket holds together and is served in slices. It is sliced across the grain, and since the grain changes direction between the two muscles, a whole brisket is usually separated at the seam of fat and each piece sliced in its own direction. Simmered in stock, it is the classic beef for pho and for the French pot-au-feu.

## Buying

Australian butchers divide the brisket into the *point end*, the forward part nearest the front legs, and the *navel end*, the rear part towards the belly. The navel end is the more regular in shape. The Australian names do not correspond exactly to the American *point* and *flat*, and the relative fattiness of the two ends varies between suppliers and with trimming, so a cook following an American recipe is best served by asking the butcher for the piece that matches. Some of the fat cap should be left on, as it bastes the meat during a long cook. Brisket is also sold corned, particularly for American and Irish dishes.`,
    sources: [MCGEE, { work: "mla" }, { work: "river-cottage" }, { work: "food-lab" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Shreds rather than slices" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, on the bone" },
    ],
    related: ["braising"],
  },
  {
    slug: "beef-short-rib",
    kind: "ingredient",
    parent: "beef",
    name: "Short rib",
    summary: "Lengths of rib bone with a thick layer of marbled meat, from below the rib and chuck, very rich when braised.",
    aka: ["short ribs", "beef short ribs", "beef ribs", "flanken"],
    body: `Short ribs are among the richest braising cuts of beef, with marbled meat and bones that add body to the sauce.

## Where it comes from

Short ribs are cut from the lower portion of the ribs, below the rib eye and the chuck, in the forequarter, where the rib bones run down towards the brisket. The meat on them is the muscle that lies between and over the bones.

## Structure

The meat is heavily marbled and threaded with connective tissue, and there is often a layer of fat and membrane between it and the bone. The bones and the tissue attached to them release gelatine during cooking, which gives braising liquids a notable richness.

## Cooking

Short ribs are usually braised for three hours or more in a low oven, until the meat comes away from the bone and can be cut with a spoon, and the fat is then skimmed from the liquid, which is easiest once it has been chilled. They are also smoked whole in the American barbecue style. Cut thinly across the bones, the style called *flanken*, they are marinated and grilled quickly over high heat for the Korean dish galbi; at this thinness the connective tissue does not need long cooking to be eaten.

## Buying

Short ribs are sold in two styles. *English cut* is a single bone with its meat in a block, for braising and smoking. *Flanken cut* is a thin strip cut across several bones, for grilling. In either case the layer of meat over the bone should be deep. A substantial part of the weight is bone, and around 400 to 500 g of bone-in short rib is usual for one serving.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Boneless, a little leaner" },
      { slug: "beef-shin", name: "Shin", note: "On the bone too, with marrow" },
    ],
    related: ["braising", "pressure-cooker"],
  },
  {
    slug: "beef-flank",
    kind: "ingredient",
    parent: "beef",
    name: "Flank",
    summary: "A flat muscle from the belly with long, visible fibres, marinated, seared quickly and sliced thinly across the grain.",
    aka: ["flank steak", "beef flank"],
    body: `Flank steak is a lean, flavourful cut that is tough or tender almost entirely according to how it is sliced.

## Where it comes from

The flank steak is a flat muscle from the abdominal wall of the hindquarter, below the loin and in front of the hind leg. In AUS-MEAT terms it is taken from the *thin flank*. It should not be confused with *thick flank*, the Australian name for the knuckle, a lean roasting muscle of the hind leg.

## Structure

The muscle is broad, thin and lean, and its fibres run in long, coarse, clearly visible lines along its length. It has little marbling but a strong beef flavour. The fibres are long rather than tough in themselves, and the cut's chewiness depends on the length of fibre left in each mouthful.

## Cooking

Flank is often marinated, which flavours its surface, and is then seared very quickly over high heat to rare or medium-rare, rested for a few minutes, and **sliced thinly across the grain**. Sliced across the grain, each piece contains only short lengths of fibre and is tender; sliced along it, the same steak is stringy and chewy. Cooking beyond medium makes it dry and tough whichever way it is cut. It is used for fajitas, stir-fries, steak salads and the American *London broil*.

## Buying

Flank is sold as a single flat steak, usually 500 g to 1 kg, of even thickness with the grain plainly visible. It is not always on display in Australian butchers and may need to be ordered. *Skirt steak*, from the diaphragm, is a close relative with a similar coarse grain and is cooked and sliced in the same way.`,
    sources: [MCGEE, { work: "mla" }, { work: "food-lab" }],
    substitutes: [{ slug: "beef-rump", name: "Rump", note: "Thicker, cut into strips" }],
    related: ["searing"],
  },
  {
    slug: "beef-shin",
    kind: "ingredient",
    parent: "beef",
    name: "Shin",
    summary: "The lower leg, sold boneless as gravy beef or cut through the bone as osso buco, the most gelatinous cut for braising.",
    aka: ["gravy beef", "beef shin", "shin", "osso buco", "beef osso buco", "shank", "beef shank"],
    body: `Shin is the toughest cut of beef and, cooked slowly, one of the most rewarding, giving a sauce of exceptional body.

## Where it comes from

The shin is the lower part of the leg, front or hind, between the knee and the hoof. In the United States it is called the *shank*. Its muscles move the leg with every step the animal takes, and they are the most heavily worked in the carcase.

## Structure

Shin is lean, but it is woven through with connective tissue, both in sheaths around the many small muscles and in tendons running through it. This collagen is what makes it so tough when cooked quickly and so rich when cooked slowly; on long cooking the gelatine it releases is enough that the cooking liquid sets to a jelly when cold. Cut across the bone, it also contains marrow, which melts into the sauce.

## Cooking

Shin needs long, slow, moist cooking, three hours or more at a bare simmer or in a low oven, or about an hour in a pressure cooker. It suits stews, pies, braises, rich soups and stocks, and in Italy cross-cut shin is braised as *osso buco*. When cooked, the meat separates easily into its small muscles and the sinew has become soft and translucent. Cooked for a shorter time, it is tough and rubbery.

## Buying

In Australia boneless shin is sold as *gravy beef*, diced or in pieces with visible seams of sinew; the sinew should be left in, as it is the source of the gelatine. Shin cut across the bone into thick slices is sold as *osso buco* (Italian for "bone with a hole"), traditionally made with veal but widely sold in beef. For osso buco, slices of even thickness with a good proportion of marrow are preferable. Shin is inexpensive, and the hind shin is generally meatier than the fore.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "mla" }, { work: "larousse" }],
    substitutes: [
      { slug: "beef-chuck", name: "Chuck", note: "Fattier, a little quicker" },
      { slug: "beef-short-rib", name: "Short rib", note: "Richer, on the bone" },
    ],
    related: ["braising", "pressure-cooker"],
  },
];
