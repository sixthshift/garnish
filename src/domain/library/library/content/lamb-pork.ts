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
    body: `Australia is one of the world's largest producers and exporters of sheep meat, and lamb has long held the place in the Australian kitchen that beef holds in North America, as the usual meat of the Sunday roast and the barbecue. Because the animal is small and slaughtered young, its cuts are smaller and more uniformly tender than those of beef, and many of them can be cooked either quickly or slowly with good results.

## Lamb, hogget and mutton

Australian sheep meat is classified by age, judged from the animal's teeth. Under the AUS-MEAT definitions, revised in 2019 to match New Zealand's, **lamb** is from a sheep under twelve months old or without any permanent incisor teeth in wear. **Hogget** is from a female or castrated male with one or two permanent incisors in wear, usually an animal of roughly one to two years. **Mutton** is from an older animal with more permanent incisors. The distinction matters to the cook because flavour and toughness both increase with age. Lamb is mild and tender; hogget is fuller in flavour and a little firmer, and suits the same cuts and methods with slightly longer cooking; mutton has a pronounced, gamey character and firm flesh that is best braised or stewed for a long time. Mutton was the everyday meat of colonial Australia and is now sold mainly by specialist butchers.

## What distinguishes lamb

Lamb has a finer grain than beef and a paler red colour, which deepens with age. Its characteristic flavour comes chiefly from its fat. McGee attributes the smell of sheep meat to branched-chain fatty acids peculiar to ruminant fat, together with compounds from the animal's diet, and the taste becomes stronger as the animal ages and in animals raised on certain pastures. For this reason trimming the external fat moderates the flavour, and recipes from regions that favour mutton often pair it with assertive spices. Lamb fat has a high melting point and is unpleasant when it congeals on a cooling plate, so lamb is served hot or carved thin when cold.

## The carcase and its cuts

A lamb carcase is small enough to be broken down by a butcher into a handful of primal cuts. From the front, the **forequarter** contains the neck, the shoulder, the fore shank and the breast; the **rack** follows along the ribs; the **loin** runs along the back behind it and holds the backstrap and the small tenderloin; and the **hindquarter** comprises the rump, or chump, and the leg with its hind shank. As in beef, the muscles along the back are the tenderest and the shoulder, neck and shanks the hardest-worked. The difference is narrower than in beef, and a lamb shoulder can be roasted as well as braised.

## Choosing a cut

The rack, the loin and its backstrap, and the rump are cooked quickly by dry heat and served pink. The leg is roasted, either pink or, in the older Australian manner, well done. The shoulder, neck, forequarter chops and shanks are cooked slowly, in liquid or in a covered dish in a low oven, until their connective tissue has softened. Where a recipe calls for lamb and names no cut, boneless shoulder is the most useful all-purpose choice for dicing, being well marbled and forgiving.

## Buying and storage

Lamb is produced throughout the year, though new-season or spring lamb, born in winter and early spring, reaches the market from late spring. Good lamb has firm, fine-grained flesh of a light to medium red and firm white fat. Much Australian lamb is graded under Meat Standards Australia, which, as for beef, rates each cut for a particular method of cooking. Fresh lamb keeps for three to five days at or below 4 °C, and mince for one to two days.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }],
    groups: [
      { title: "Fast and hot", members: ["lamb-rack", "lamb-loin", "lamb-backstrap", "lamb-rump"] },
      { title: "Roast", members: ["lamb-leg"] },
      { title: "Low and slow", members: ["lamb-shoulder", "lamb-shank", "lamb-neck", "lamb-forequarter-chops"] },
    ],
    related: ["roasting", "braising", "slow-cooking-tough-cuts", "doneness-temperatures"],
  },
  {
    slug: "lamb-shoulder",
    kind: "ingredient",
    parent: "lamb",
    name: "Shoulder",
    summary: "The front shoulder of the lamb, a well-marbled cut with plenty of connective tissue, slow-roasted on the bone or diced for braising.",
    aka: ["lamb shoulder", "shoulder of lamb", "boned lamb shoulder", "rolled lamb shoulder", "lamb shoulder roast", "diced lamb", "square cut shoulder"],
    body: `The shoulder is the most versatile of the lamb cuts and, for many cooks, the most flavourful, since it carries more fat and connective tissue than the leg.

## Where it comes from

The shoulder is cut from the forequarter, over the shoulder blade and upper foreleg, between the neck and the rack. It contains a number of small muscles running in different directions, separated by seams of fat and connective tissue, with the blade bone and part of the foreleg bone within it.

## Structure

The muscles work constantly in carrying the animal's weight, and their fibres are coarser than those of the loin. The shoulder is well marbled and has a substantial layer of external fat. Its collagen makes it chewy when cooked to pink, but it is not so tough that it cannot be roasted, and cooked long it becomes very tender and moist.

## Cooking

A whole shoulder on the bone is best slow-roasted, covered for most of the time, in an oven of about 150 to 160 °C for four hours or more, until the meat can be pulled from the bone with a fork. It is then uncovered and the oven raised to brown the surface. The Greek dish *kleftiko* and many Middle Eastern preparations treat it this way. Boned and rolled, it roasts more evenly and carves into neat slices, though it still benefits from slower cooking than the leg. Diced, it is the standard cut for curries, tagines, navarins and Irish stew, and is braised for one and a half to two hours.

## Buying

The shoulder is sold whole on the bone, as a *square-cut shoulder* with the neck and shank removed, boned and rolled, or diced. A whole shoulder on the bone of about 2 kg serves four to six. Diced lamb sold without a stated cut is usually shoulder, but may include leg, which cooks faster and drier.`,
    sources: [{ work: "mla" }, { work: "river-cottage" }, MCGEE],
    substitutes: [
      { slug: "lamb-neck", name: "Neck", note: "Richer still, with more bone" },
      { slug: "lamb-forequarter-chops", name: "Forequarter chops", note: "The same muscles, cut through the bone" },
      { slug: "lamb-leg", name: "Leg", note: "Leaner, for roasting to pink rather than slow cooking" },
    ],
    related: ["slow-cooking-tough-cuts", "braising", "roasting", "carving"],
  },
  {
    slug: "lamb-rack",
    kind: "ingredient",
    parent: "lamb",
    name: "Rack",
    summary: "The row of rib bones and their eye of meat between the shoulder and the loin, roasted whole or cut into cutlets.",
    aka: ["rack of lamb", "lamb rack", "lamb racks", "lamb cutlets", "lamb cutlet", "frenched lamb cutlets", "frenched rack", "crown roast"],
    body: `The rack is the most prized cut of lamb for roasting, and its individual chops, the cutlets, are the most elegant.

## Where it comes from

The rack is the rib section of the back, behind the shoulder and in front of the loin. An Australian rack usually carries eight ribs. Its main muscle, the eye, is the forward continuation of the backstrap that runs along the loin.

## Structure

The eye is fine-grained and tender, with moderate marbling. Over it lies a layer of fat and a thin outer muscle, the *cap*, which some butchers remove to leave the eye bare. The bones add flavour and some protection from the heat during roasting.

## Cooking

A whole rack is seared on its fat side until browned and then roasted in a hot oven, about 200 to 220 °C, for fifteen to twenty-five minutes depending on its size and the doneness required, and rested for ten minutes before it is cut between the bones. It is usually served pink. Cutlets are pan-fried or grilled over high heat for two to three minutes a side, or crumbed and shallow-fried, a dish long familiar in Australian households. Two racks may be tied in a ring, bones outward, as a *crown roast*, or interlocked as a *guard of honour*.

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
    body: `The loin is the tenderest part of the lamb, and its chops, each a small T-bone, are among the best for the grill.

## Where it comes from

The loin runs along the back from the last rib to the rump. On one side of the backbone lies the long *eye of loin*, sold boneless as the backstrap; on the other, beneath it, the small tenderloin. The section between the rack and the rump is the *shortloin*, and the two loins left joined across the backbone form the *saddle*, a classical roasting joint.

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
    body: `The backstrap is an Australian name, used throughout the trade and in recipes, for the boneless eye of the lamb loin. It is lean, tender and quick to cook, and among the dearest lamb cuts by weight.

## Where it comes from

It is the long muscle running along either side of the backbone through the loin, the same muscle that forms the eye of the rack and the larger part of the loin chop. It is sold fully trimmed of its fat cover and the tough membrane, the silverskin, beneath it. The much smaller tenderloin, from under the backbone, is sold as *lamb fillet* and is cooked in the same way in even less time.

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
    body: `The roast leg of lamb, studded with garlic and rosemary and served with roast vegetables and gravy, has been the centre of the Australian Sunday dinner for generations.

## Where it comes from

The leg is the hind leg from the hip to the shank, in the hindquarter. A whole leg may include the chump, the top of the hip, or have it removed; the *short-cut* leg has the chump off. It contains several large muscles, including the topside, silverside and knuckle, which in beef are sold separately.

## Structure

The leg muscles are lean, with moderate connective tissue and little marbling, and are covered with a thin layer of fat. They are tougher than the loin but tender enough to roast. Because the muscles run in different directions, carving is easiest by following the bone and slicing each muscle across its own grain.

## Cooking

A whole leg on the bone, typically 2 to 2.5 kg, is roasted at about 180 °C for one and a half to two hours to reach medium, a little less for pink, and rested for fifteen to twenty minutes. Many Australian recipes once cooked it well done; it is now more often served pink, though a leg slow-roasted for five or six hours until it falls from the bone is a well-established alternative. A *butterflied* leg, boned and opened flat, is grilled or barbecued over moderate heat in about thirty to forty minutes, and its uneven thickness gives slices from pink to well done. Diced leg suits kebabs and quick curries, and leg steaks are grilled.

## Buying

The leg is sold whole on the bone, as an *easy-carve* leg with the hip bone removed and the shank bone left in, boned and rolled, butterflied, or as smaller *mini roasts* from single muscles. A whole leg serves six to eight. Allow about 250 to 300 g of bone-in weight a person.`,
    sources: [{ work: "mla" }, { work: "alexander" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "lamb-shoulder", name: "Shoulder", note: "Fattier, better slow-roasted" },
      { slug: "lamb-rump", name: "Rump", note: "A small roast for two" },
    ],
    related: ["roasting", "carving", "resting-meat", "doneness-temperatures", "carryover-cooking"],
  },
  {
    slug: "lamb-rump",
    kind: "ingredient",
    parent: "lamb",
    name: "Rump",
    summary: "The boneless top of the hip between the loin and the leg, a small, full-flavoured roast for one or two, sold on the bone as chump chops.",
    aka: ["lamb rump", "lamb rumps", "lamb chump", "chump chops", "lamb chump chops", "chump"],
    body: `Lamb rump is a small, thick, boneless joint that roasts in less than half an hour, and it gives more flavour than the backstrap for less money.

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
    body: `Lamb shanks were once among the cheapest cuts in the butcher's case and became, through the 1990s, a fixture of Australian restaurant and home cooking in winter, braised whole and served one to a person.

## Where it comes from

The shank is the lower part of the leg, from the knee down. The *fore shank*, from the front leg, is the smaller and more common in Australian shops; the *hind shank*, from the rear leg, is larger and meatier and is often left attached to a whole leg.

## Structure

The shank's muscles are small and heavily worked, wrapped in connective tissue and attached to the bone by tendons. It has little intramuscular fat. Cooked quickly, it is tough and stringy; cooked slowly, its collagen dissolves into gelatine, which gives the meat a soft, sticky texture and the sauce a glossy body.

## Cooking

Shanks are browned and then braised, covered, in wine, stock or tomato at a bare simmer or in an oven at about 150 to 160 °C, for two to three hours, until the meat begins to come away from the bone. A pressure cooker takes about forty-five minutes to an hour. They suit red wine and rosemary, Moroccan spices and preserved lemon, and white beans. Cooked a day ahead and chilled in their liquid, they can be lifted from the set fat before reheating.

## Buying

Shanks are sold whole, often *frenched*, with the knuckle end trimmed and the bone cleaned to give a neat handle, or cut in half across the bone. A fore shank of about 350 to 450 g serves one. Shanks of similar size cook in the same time.`,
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
    body: `The neck is one of the cheapest and most flavourful cuts of lamb, the traditional meat of Irish stew and Lancashire hotpot.

## Where it comes from

The neck lies at the front of the forequarter, ahead of the shoulder. Butchers sell it cut across the vertebrae into *neck chops*, boned and rolled and sliced into *rosettes*, or as the *neck fillet*, the boneless muscle running along the top of the neck into the shoulder. In older British usage the bony lower end is the *scrag end* and the meatier part nearer the shoulder the *middle neck*.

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
    body: `Forequarter chops are the everyday Australian lamb chop, cheap, large and full-flavoured, and a staple of the barbecue as much as of the casserole.

## Where it comes from

They are cut across the shoulder of the lamb, through the blade and the end of the backbone, from the section between the neck and the rack. Each chop is a cross-section of the many muscles of the shoulder, with pieces of bone and seams of fat and connective tissue between them.

## Structure

Because each chop holds several muscles running in different directions, its texture is uneven. The meat is well marbled and flavourful, but the connective tissue makes it chewy when cooked quickly, particularly near the bone.

## Cooking

Forequarter chops can be cooked two ways. Grilled or barbecued over moderate to high heat for four to five minutes a side, to medium or a little beyond, so that the fat has rendered, they are chewy but well flavoured, and a marinade helps them. Braised, browned first and then cooked slowly in liquid for one and a half to two hours, they become tender, and the bone and fat enrich the sauce. Australian chop casseroles and curries, and many versions of Irish stew, use them.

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
    body: `Lamb mince is made from the shoulder, neck, breast and the trimmings of other cuts, and it is generally fattier than beef mince of the ordinary grade.

## Character

The fat carries lamb's characteristic flavour, which is stronger in mince than in a lean roast, and it stands up to spices. It is the usual meat for kofta and kebabs, moussaka, shepherd's pie (the lamb counterpart of the beef cottage pie), Middle Eastern pastries and stuffed vegetables, and lamb burgers.

## Cooking

Lamb mince is browned in a hot, dry pan without crowding, so that it fries rather than stews in its own liquid, and the rendered fat is often poured off before the other ingredients are added. For kofta and meatballs, its fat keeps the mixture moist on the grill. As with all mince, the surface bacteria of the original meat are distributed through it in mincing, and FSANZ advises cooking it to an internal temperature of 75 °C, so lamb burgers and kofta are cooked through rather than served pink.

## Buying and storage

Fat content varies by butcher; mince from shoulder alone is a reliable choice, and a butcher will mince a chosen piece on request. Fresh mince keeps for one to two days at or below 4 °C and freezes well, preferably flattened in its bag so that it thaws quickly in the refrigerator.`,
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
    body: `Pork is the most widely eaten meat in the world and, in Australia, a meat of two distinct traditions: the British roast with its crackling and the Christmas ham, and the Chinese, Vietnamese and other Asian cooking in which pork is the everyday meat. The pig is bred and fed to grow quickly and is slaughtered young, usually at around five to six months, so most of its cuts are tender, and its fat, rather than its connective tissue, is what most often decides how a cut is cooked.

## What distinguishes pork

Pork is pale pink when raw and turns white or pale grey when cooked through. It is classed as a red meat nutritionally but is lighter in colour than beef or lamb because its muscles contain less myoglobin, the pigment that stores oxygen in the muscle. Its flavour is mild and slightly sweet. The fat is softer than that of beef or lamb and melts at a lower temperature. Modern Australian pork is far leaner than that of a generation ago, the result of breeding to meet demand for lean meat, and the lean cuts, the loin and the fillet, have little marbling and dry quickly when overcooked. Many cooks now brine them for this reason.

The pig's skin is cooked and eaten, which is unusual among the meats. Roasted dry at high heat, the skin of the loin, belly, shoulder or leg puffs into **crackling**; simmered, it releases a great deal of gelatine, which is why trotters and hocks are added to stocks and terrines.

## The carcase and its cuts

The **shoulder**, at the front, contains the neck muscle sold as scotch fillet or collar butt, the blade, and the hand or forehock below it. Behind it, the **loin** runs the length of the back, giving the rack with its cutlets at the front, loin chops and roasts further back, and the fillet beneath. The **belly** lies beneath the loin and carries the spare ribs. The **leg**, the hind leg, is the largest joint and is the source of ham. The hocks are the lower legs.

## Choosing a cut

The fillet and cutlets are cooked fast at high heat. The loin and the leg are roasted, often with their skin on for crackling, and the loin is also cut into chops and steaks. The shoulder, belly, hocks and ribs are cooked slowly, by roasting at a low temperature, braising or smoking, until their fat has rendered and their connective tissue softened. The shoulder is the cut for pulled pork; the belly for crackling and for Chinese braised and roast pork.

## Doneness and safety

Pork was long cooked until grey throughout for fear of the parasite *Trichinella spiralis*. Australia's commercial pig herd is free of that parasite, and modern production has greatly reduced the risk elsewhere. Australian Pork Limited, the industry body, advises that whole cuts of pork may be eaten with a hint of pink in the centre, the exceptions being mince and sausages. The Food Safety Information Council recommends cooking pork steaks and pieces to 70 °C and roasts to 70 to 75 °C at the centre, then resting them. In the United States the Department of Agriculture lowered its figure for whole cuts in 2011 to 63 °C followed by a three-minute rest, at which pork is faintly pink and markedly juicier. Minced pork and sausages are another matter: mincing spreads surface bacteria through the meat, and FSANZ advises cooking them to 75 °C at the centre.

## Buying and storage

All fresh pork sold in Australia is Australian-grown; imported pork may be used only in processed products such as ham and bacon, and a large share of the ham and bacon sold here is made from it, which the country-of-origin label shows. Labels such as *free range* and *outdoor bred, raised indoors* describe the pigs' housing and are certified by industry schemes. Good pork is pale pink, firm and only slightly moist, with white fat; meat that is very pale, soft and wet gives up its water on cooking. It keeps for three to five days at or below 4 °C, mince for one to two days.`,
    sources: [{ work: "fsanz" }, MCGEE, { work: "river-cottage" }, { work: "food-lab" }, { work: "alexander" }],
    groups: [
      { title: "Fast and hot", members: ["pork-fillet", "pork-cutlets"] },
      { title: "Roast", members: ["pork-loin", "pork-leg"] },
      { title: "Low and slow", members: ["pork-shoulder", "pork-belly", "pork-hock", "pork-ribs"] },
    ],
    related: ["roasting", "slow-cooking-tough-cuts", "brining-and-dry-brining", "doneness-temperatures", "cured-meats"],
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
    body: `The shoulder is the pork cook's most forgiving cut: well marbled, generously fatty and full of flavour, it can be roasted, braised, smoked or minced and remain moist.

## Where it comes from

The shoulder is the forequarter of the pig, above the foreleg. Its upper part, along the neck, contains a long, marbled muscle that continues the eye of the loin forward; boned out, this is sold in Australia as *scotch fillet*, *collar butt* or *pork neck*, and in the United States the upper shoulder is the *Boston butt*. The lower part, over the foreleg, is the *hand* or, in American usage, the *picnic shoulder*.

## Structure

The shoulder's many muscles are separated by seams of fat and connective tissue and are well marbled. The scotch fillet in particular has an even distribution of intramuscular fat, unlike the lean loin it adjoins. The whole shoulder carries a thick layer of fat under its skin.

## Cooking

A whole shoulder, skin on, is slow-roasted at about 150 to 160 °C for four to six hours, until the meat pulls apart, with a blast of high heat at the end to crisp the skin. For American-style pulled pork it is smoked or roasted at 110 to 120 °C until the centre reaches about 90 to 95 °C, at which point the collagen has dissolved and the meat shreds easily. Scotch fillet is the usual cut for Cantonese *char siu*, marinated and roasted at high heat, and it can be cut into steaks and grilled, its marbling keeping it moist. Diced, the shoulder is the cut for braises, curries, vindaloo and pork and fennel sausages.

## Buying

The shoulder is sold bone-in with its skin, boned and rolled, as whole scotch fillet, as scotch fillet steaks, or diced. A boneless scotch fillet of about 1.5 to 2 kg is the most convenient piece for slow cooking and char siu.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "food-lab" }],
    substitutes: [
      { slug: "pork-belly", name: "Belly", note: "Fattier, in layers" },
      { slug: "pork-leg", name: "Leg", note: "Much leaner, drier when slow-cooked" },
      { slug: "pork-loin", name: "Loin", note: "Leaner, for steaks and roasts cooked to just done" },
    ],
    related: ["slow-cooking-tough-cuts", "smoking", "roasting", "braising"],
  },
  {
    slug: "pork-belly",
    kind: "ingredient",
    parent: "pork",
    name: "Belly",
    summary: "The underside of the pig, alternating layers of fat and lean beneath the skin, roasted for crackling or braised slowly.",
    aka: ["pork belly", "pork belly strips", "pork belly slices", "roast pork belly", "siu yuk"],
    body: `Pork belly is the richest cut of the pig, prized in Chinese cooking for centuries and, since the early 2000s, in Australian restaurants and homes for its crackling.

## Where it comes from

The belly is the underside of the pig, below the loin, between the shoulder and the leg. The bones of the lower ribs run through its upper part; they are sold separately as spare ribs, and boneless belly is the usual retail form. Cured, the belly becomes streaky bacon and pancetta.

## Structure

The belly consists of the skin, a thick layer of fat beneath it, and then alternating layers of lean muscle and fat, often three or five in all. The proportion of fat to lean varies considerably between pigs and between pieces. The muscles have a moderate amount of connective tissue, and the fat needs long cooking to render.

## Cooking

For crackling, the skin is scored, dried thoroughly, ideally uncovered in the refrigerator overnight, rubbed with salt and roasted. Cooks disagree on the order of temperatures: some start in a very hot oven, 220 to 240 °C, for twenty to thirty minutes to blister the skin, then lower it to about 160 °C for one and a half to two hours; others cook slowly first and finish with high heat. Either works so long as the skin is dry and level, so that it browns evenly. Cantonese *siu yuk* pricks the skin densely and salts it to the same end. Braised, belly is cooked in soy, sugar and rice wine for the Chinese red-cooked pork, *hong shao rou*, or in caramel for Vietnamese *thit kho*; simmered and sliced, it is used in buns and noodle soups.

## Buying

Belly is sold in a whole sheet, as a square for roasting, or as thick strips. For crackling, a piece with flat, dry skin and an even thickness is best. A piece with more lean than fat is less rich, but too little fat leaves the meat dry.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "pork-shoulder", name: "Shoulder", note: "Leaner, in one mass" },
      { slug: "pork-ribs", name: "Ribs", note: "Belly meat on the bone" },
    ],
    related: ["roasting", "render", "braising", "slow-cooking-tough-cuts"],
  },
  {
    slug: "pork-loin",
    kind: "ingredient",
    parent: "pork",
    name: "Loin",
    summary: "The long lean muscle along the pig's back, roasted with its skin for crackling or cut into loin chops and steaks.",
    aka: ["pork loin", "pork loin roast", "rolled pork loin", "pork loin chops", "pork loin chop", "pork loin steaks", "pork medallions", "pork rack"],
    body: `The loin is the leanest large cut of pork and the classic roasting joint with crackling, but its leanness also makes it the cut most often overcooked.

## Where it comes from

The loin runs along the back from the shoulder to the leg, above the belly. Its main muscle, the eye, continues forward into the shoulder as the scotch fillet. The front portion, with the rib bones, is the *rack*, from which cutlets are cut; the rear portion, behind the ribs, is the *middle* or *short loin*, which carries the fillet beneath the backbone.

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
    aka: ["pork cutlets", "pork cutlet", "frenched pork cutlets", "pork rib chops"],
    body: `Pork cutlets are the Australian butcher's name for the chop cut from the rack, the rib end of the loin, and they are the pork chop most often called for in Australian recipes.

## Where it comes from

Each cutlet is a slice through the rack, with a rib bone along one side and the eye of the loin as its main muscle, usually with its fat and sometimes its skin around the outer edge. Chops cut further back, from the middle loin, are *loin chops*, which may include part of the fillet. Chops from the shoulder end, sold as *forequarter cutlets* or forequarter chops, are fattier, with several muscles, and suit slower cooking or longer grilling.

## Structure

The eye is lean and tender, and the rib bone and the fat around it give some protection against drying. A thicker cutlet holds its moisture better than a thin one.

## Cooking

Cutlets are pan-fried, grilled or barbecued over moderately high heat, about three to five minutes a side for a cutlet 2.5 cm thick, until browned and just cooked, with the fat edge first rendered and crisped against the pan. Australian Pork notes that a cutlet a little thicker than 2.5 cm, cooked this way, will finish blushing pink at its centre, which many cooks prefer for its juiciness. Brining for an hour or two, or salting the cutlets some hours ahead, seasons them and helps them stay moist. They are rested for a few minutes before serving.

## Buying

Cutlets are sold singly or in packs, often *frenched*, with the end of the bone cleaned. Choose cutlets of even thickness, at least 2 cm and preferably more, with a good band of firm white fat.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "pork-loin", name: "Loin", note: "Loin chops or boneless steaks" },
      { slug: "pork-fillet", name: "Fillet", note: "Leaner and more tender, cut into medallions" },
      { slug: "pork-shoulder", name: "Shoulder", note: "Scotch fillet steaks, fattier and more forgiving" },
    ],
    related: ["searing", "brining-and-dry-brining", "resting-meat", "doneness-temperatures"],
  },
  {
    slug: "pork-fillet",
    kind: "ingredient",
    parent: "pork",
    name: "Fillet",
    summary: "The pork tenderloin, a small lean muscle from beneath the backbone, the tenderest cut of the pig and quick to cook.",
    aka: ["pork fillet", "pork fillets", "pork tenderloin", "pork tenderloins"],
    body: `Pork fillet, the tenderloin, is the pork counterpart of beef eye fillet: small, very tender, lean and mild, and ready in twenty minutes.

## Where it comes from

The fillet lies beneath the backbone, inside the body cavity, towards the rear of the loin. It is a little-used muscle, and each pig yields two. A whole fillet weighs about 300 to 500 g and tapers from a thick head to a thin tail.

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
    body: `The leg is the largest joint of the pig. Fresh, it is roasted with its skin for crackling; cured, it becomes ham, including the whole ham on the bone of the Australian Christmas table.

## Where it comes from

The leg is the hind leg, from the hip to the hock. Like the leg of beef, it is made up of several large muscles, which Australian butchers separate as the topside, silverside, knuckle and rump of the pork leg for smaller roasts and steaks. A whole leg may weigh 7 to 10 kg, and it is more often sold as half legs or boned and rolled.

## Structure

The leg muscles are lean, with modest marbling and connective tissue, and they are covered by a layer of fat beneath the skin. They are firmer than the loin and dry if cooked well past the point of doneness.

## Cooking

A leg roast is scored, dried and salted for crackling and roasted with an initial or final period of high heat, then at about 180 °C until the centre reaches 70 to 75 °C, the range the Food Safety Information Council gives for pork roasts, and rested for fifteen to twenty minutes before carving across the grain. Leg steaks are beaten thin for schnitzel or cut into strips for stir-frying. Cured in brine and then usually smoked, the leg becomes ham; a whole cooked ham on the bone is glazed with sugar, mustard and spices and baked for Christmas.

## Buying

The leg is sold as a whole or half leg on the bone, boned and rolled with skin on, as mini roasts from single muscles, and as steaks. For crackling, the skin should be dry and finely scored. Ham is labelled by country of origin, since much ham made in Australia uses imported pork.`,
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
    body: `The hock is a cut more valued for what it gives to a dish than for its meat, though in German and central European cooking it is a dish in its own right.

## Where it comes from

The hock is the section of the leg between the shank and the trotter, front or hind, around the joint. It is sold with its skin and bone. The front hock is sometimes called the *forehock*, and the term *pork knuckle* is used for the hock in European recipes.

## Structure

Under its thick skin, the hock contains small muscles, a good deal of tendon and connective tissue, and the joint. Its collagen content is very high, which makes it unpleasant when undercooked and very gelatinous when cooked long.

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
    body: `Pork ribs come in several cuts, and the names used for them in Australian shops do not always match those in the American recipes that made them popular.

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
    body: `Pork mince is a staple of Chinese, Vietnamese, Thai and Italian cooking, valued for its mild flavour and for the fat that keeps fillings moist.

## Character

It is made mostly from the shoulder and trimmings, and its fat content varies: ordinary mince is moderately fatty, and lean or premium mince much less so. The fattier grade gives juicier dumplings and meatballs; the leaner suits dishes where the rendered fat would otherwise be poured away. Its mildness lets it carry strong seasonings, and it is commonly mixed with beef or veal in Italian meatballs and ragù.

## Cooking

Pork mince is browned in a hot pan, broken up as it cooks, for stir-fries, *san choy bow*, *larb* and *mapo tofu*, or mixed raw with seasonings for dumplings, wontons, spring rolls, meatballs and sausages. A raw filling is often beaten or stirred in one direction until it becomes sticky, which binds it and gives a springy texture once cooked. Unlike whole cuts of pork, mince must be cooked through. Mincing distributes the bacteria from the meat's surface through the whole mass, and FSANZ advises cooking minced meat and sausages to 75 °C at the centre, so pork burgers and meatballs are checked with a thermometer or cut open to show no pink.

## Buying and storage

A butcher will mince shoulder to order, which gives a known cut and fat content. Fresh mince keeps for one to two days at or below 4 °C and freezes well.`,
    sources: [{ work: "fsanz" }, MCGEE, { work: "alexander" }],
    substitutes: [{ slug: "pork-shoulder", name: "Shoulder", note: "Minced by the butcher or chopped by hand" }],
    related: ["safe-internal-temperatures", "stir-frying", "the-temperature-danger-zone"],
  },
];
