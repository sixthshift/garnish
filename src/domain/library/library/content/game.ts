import type { Entry } from "../entry";

const MCGEE = { work: "mcgee", where: "Chapter 3, Meat" } as const;

export const game: readonly Entry[] = [
  {
    slug: "game-and-other-meats",
    kind: "family",
    parent: "meat",
    name: "Game and other meats",
    summary:
      "The meats an Australian kitchen uses beyond beef, lamb, pork and chicken, from wild-harvested kangaroo to farmed venison, rabbit, goat, veal and quail.",
    aka: ["game", "game meat", "wild game", "wild boar", "buffalo meat", "water buffalo", "hare"],
    body: `In European cookery *game* means animals hunted in the wild: deer, hare, wild boar, pheasant and partridge, taken in a season and hung before cooking. Larousse still uses the word in that sense. In Australia the word covers a broader and less tidy group. Some of the meats sold as game are from wild animals shot in the field, some from animals farmed much as cattle are, and some, such as rabbit and goat, from either source depending on the supplier. This family gathers those meats together with two that are not game at all, veal and quail, because they are bought from the same specialist butchers and share a place at the edge of the ordinary meat counter.

## Wild-harvested and farmed

Kangaroo is the one meat in this family that comes only from the wild. It is shot under state harvest management plans, processed in licensed works, and sold through supermarkets and butchers. Wild deer, goats, rabbits, pigs and water buffalo are also shot and sold for meat, all of them introduced animals that are managed as pests. Meat from a wild animal may be sold only if it has passed through an approved game processor, so the wild meat a cook can buy has been inspected as farmed meat is, unlike the meat of animals shot by hunters for their own use.

Farmed game is a smaller industry. Australia farms red and fallow deer for venison, rabbits for the table, goats of meat breeds such as the Boer, and Japanese quail, which make up most of the country's game-bird production. Farmed animals are younger, more uniform and more tender than wild ones, with a milder flavour. Wild animals vary with their age, their diet and the season, and the cook should expect to judge each piece rather than follow a fixed time.

## Leanness and flavour

What unites the wild meats, and most of the farmed ones, is how little fat they carry. A wild animal works for its food and stores little fat within its muscles, and McGee notes that game meat is generally darker, leaner and more strongly flavoured than that of domesticated animals, because its muscles hold more myoglobin and are more often made of the slow-twitch fibres used for sustained effort. Kangaroo contains less than 2 per cent fat. Venison and wild rabbit are not much fattier.

Leanness changes the cooking in two ways. The first is that the tender cuts dry out quickly once they pass medium. Marbling in beef or lamb lubricates the meat as it cooks and masks some overcooking; in lean game nothing does, and a fillet of kangaroo or a venison backstrap cooked to well done is dry, grainy and livery in flavour. These cuts are therefore cooked fast and hot and served rare to medium-rare, rested, and sliced across the grain. The second is that the tough cuts, the shoulders, shanks and necks, must be braised in liquid, since there is no fat within them to baste them in the dry heat of an oven. Traditional recipes for game supply the missing fat from outside, by larding, by barding with bacon or pork fat, or by marinating in wine and oil, and Fearnley-Whittingstall recommends cooking a lean roast with a generous covering of fat for the same reason.

## A short history

Kangaroo, wallaby, possum and emu were the meat of Aboriginal people for tens of thousands of years before 1788, hunted and cooked whole in the coals or in earth ovens, and the first colonists, short of meat, ate kangaroo as well. Recipes for it appear in the colonial cookery books of the nineteenth century, among them the *kangaroo steamer*, a stew of the meat with salt pork. As sheep and cattle multiplied, kangaroo fell from the settler's table and became for a century a pest and a source of skins and pet food, until its sale for human consumption was allowed again from 1980 in South Australia and 1993 in the other states.

The other meats of this family arrived with the settlers. Rabbits came with the First Fleet and were released in the wild in 1859; deer were released by acclimatisation societies in the nineteenth century to give the colonists something to hunt; goats escaped from early settlements and pastoral runs. Each became a feral animal before it became a food. In Europe, meanwhile, game remained the food of the hunting season and of the landowner's table, with its own cookery of marinades, rich sauces and sweet-sharp jellies, which Larousse records at length and from which the classical accompaniments for venison come.

## Others the butcher may have

Two further wild meats appear occasionally. **Water buffalo**, introduced to the Northern Territory in the nineteenth century, is both farmed and harvested there, and its meat resembles lean beef. **Wild boar** is the meat of feral pigs; most of it is exported to Europe, and what is sold in Australia is darker and firmer than pork, cooked in the slow braises and ragùs of the Italian tradition. Hare, a feral animal in the south-east, is sometimes sold whole in the cooler months and is cooked as rabbit is, though its meat is dark and much stronger in flavour.

## Buying and storing

Specialist and game butchers, farmers' markets and online suppliers carry most of these meats; supermarkets reliably carry only kangaroo, and sometimes veal and quail. Much game is sold frozen, which does it little harm if it is thawed slowly in the refrigerator. Fresh game keeps as other red meat does, for three to five days at or below 5 °C, and its mince for a day or two.`,
    sources: [{ work: "larousse" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }, { work: "fsanz" }],
    groups: [
      { title: "Wild-harvested", members: ["kangaroo"] },
      { title: "Farmed or wild", members: ["venison", "rabbit", "goat"] },
      { title: "Farmed", members: ["veal", "quail"] },
    ],
    related: ["buying-meat-in-australia", "what-meat-is", "cooking-a-steak", "braising", "doneness-temperatures"],
    practice: [
      {
        name: "Seared kangaroo fillet with pepperberry",
        serves: 4,
        shows:
          "The leanest meat on the counter cooked as it must be: oiled rather than the pan, seared very hot for a few minutes, taken off rare and rested as long as it cooked, then sliced thin across the grain.",
        ingredients: [
          "600 g kangaroo fillet",
          "1 tsp salt",
          "½ tsp ground pepperberry",
          "1 tbsp olive oil",
          "125 ml dry red wine",
          "125 ml beef stock",
          "20 g butter, cold",
        ],
        steps: [
          "Trim any silverskin from the fillets. Season them with the salt and pepperberry just before cooking and brush them with the oil.",
          "Heat a heavy pan over a high heat until it is very hot. Sear the fillets for 2 to 3 minutes a side, turning them once or twice, until browned and the thickest part reads 50 °C. Rest them on a warm plate for as long as they cooked.",
          "Lower the heat, pour the wine into the pan and scrape up the residue. Boil until reduced by half, add the stock and boil again until about 80 ml remains. Take it off the heat and swirl in the butter.",
          "Slice the kangaroo thinly across the grain and spoon over the sauce. It should be red to deep pink in the middle.",
        ],
      },
      {
        name: "Rabbit with mustard and white wine",
        serves: 4,
        shows:
          "A lean meat braised, with fat supplied from outside as bacon and cream. The legs go in first; the tender saddle, which would dry with long cooking, joins them for the last twenty minutes.",
        ingredients: [
          "1 farmed rabbit, about 1.5 kg, jointed into legs and saddle",
          "1 tsp salt",
          "2 tbsp plain flour",
          "2 tbsp olive oil",
          "150 g speck or bacon, cut into batons",
          "1 brown onion, diced",
          "2 cloves garlic, sliced",
          "2 tbsp Dijon mustard",
          "250 ml dry white wine",
          "250 ml chicken stock",
          "4 sprigs thyme",
          "125 ml thickened cream",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Season the rabbit pieces with the salt and dust them with the flour. Brown them in the oil in a heavy lidded pan over a medium-high heat, about 4 minutes a side, then lift them out, keeping the saddle pieces apart.",
          "Cook the speck in the pan until its fat has rendered, then add the onion and cook for 8 minutes, until soft. Add the garlic for a minute.",
          "Stir in the mustard, then the wine, scraping the base clean, and boil for 2 minutes. Add the stock, thyme and the leg pieces. Cover and simmer gently for 40 minutes.",
          "Add the saddle pieces, cover again and simmer for 20 minutes more, until the legs are tender and the saddle just cooked through.",
          "Lift out the rabbit, stir the cream into the sauce and boil it for 2 to 3 minutes, until it coats a spoon. Return the rabbit, scatter with parsley and serve with mashed potato or bread.",
        ],
      },
    ],
  },
  {
    slug: "kangaroo",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Kangaroo",
    summary: "A very lean, dark red meat from wild kangaroos harvested under state management plans, cooked quickly and served rare to medium-rare.",
    aka: [
      "roo",
      "kangaroo fillet",
      "kangaroo fillets",
      "kangaroo loin",
      "kangaroo steak",
      "kangaroo steaks",
      "kangaroo rump",
      "kangaroo mince",
      "kangaroo sausages",
      "kangaroo tail",
    ],
    body: `Kangaroo is the only meat sold in quantity in Australia that comes entirely from wild animals. Kangaroos are not farmed. The commercial harvest takes four species, the red kangaroo, the eastern grey, the western grey and the common wallaroo, though not every species in every state, and it is carried out by licensed shooters in the field under harvest management plans that each state sets and the Commonwealth approves, a condition of the meat's export. Each plan sets an annual quota for each zone from regular counts of the population. The carcasses go to licensed processors and are inspected as other meat is. Kangaroo was sold for human consumption first in South Australia, from 1980, and in the other states from 1993; before that it was sold only as pet food in most states.

## Character

The meat is a deep red, darker than beef, with a fine grain and almost no visible fat. Its fat content is below 2 per cent, and it is rich in iron. The flavour is fuller than beef's and slightly gamey, stronger in meat from older animals. Because there is no marbling, the texture depends almost entirely on how far the meat is cooked.

## Cuts

Kangaroo is sold in a small number of cuts. The **fillet**, or loin, is the long muscle along the back, equivalent to a beef striploin or a lamb backstrap, and is the cut most often sold in supermarkets, whole or cut into **steaks**. The **rump**, from the hindquarter, is a little coarser and is sold as steaks or as a small roast. **Mince**, **sausages** and burgers are made from the trimmings and usually have other fat added. The tail, once the basis of a well-known soup, is now uncommon but can be braised as oxtail is.

## Cooking

The fillet and steaks are cooked hot and briefly, by searing in a pan or on a barbecue, and served rare to medium-rare. Taken past medium they toughen, dry out and develop a livery taste. Because the meat has no fat of its own, it is brushed with oil rather than the pan oiled, and a whole fillet of three or four centimetres' thickness needs only a few minutes on each side in a very hot pan, followed by resting for as long as it cooked. It is sliced thinly across the grain. Marinades of red wine, juniper, pepperberry or garlic suit it, as do the sharp, sweet sauces traditional with venison. Mince, like all mince, should be cooked through; FSANZ advises 75 °C at the centre for minced meat and sausages. Mince and sausages are best cooked in a pan with some added fat, or combined with fattier meat, since they dry out quickly.

## Buying and storing

Kangaroo fillets, steaks and mince are sold in most supermarkets, usually vacuum-packed, and by butchers. The meat should be dark red to purple in the pack and turn brighter on opening. It keeps for three to five days in the refrigerator unopened, and freezes well.`,
    sources: [{ work: "alexander" }, MCGEE, { work: "fsanz" }],
    substitutes: [
      { slug: "venison", name: "Venison", note: "As lean, slightly milder" },
      { slug: "beef-tenderloin", name: "Eye fillet", note: "Milder and more forgiving of longer cooking" },
    ],
    related: ["searing", "cooking-a-steak", "resting-meat", "doneness-temperatures", "safe-internal-temperatures"],
  },
  {
    slug: "venison",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Venison",
    summary: "The meat of deer, farmed or wild in Australia, dark and lean, its loin seared and served pink and its shoulder and shank braised.",
    aka: [
      "deer",
      "venison backstrap",
      "venison loin",
      "venison steak",
      "venison steaks",
      "venison leg",
      "venison denver leg",
      "venison shoulder",
      "venison shank",
      "venison mince",
      "venison sausages",
    ],
    body: `Venison is the meat of deer. In Australia it comes from two sources. Most is farmed, chiefly from red deer and fallow deer, with smaller numbers of rusa and chital and the industry is small. The rest is wild, from the feral deer that have spread through the south-east and are shot under state pest control programs; wild venison, often from sambar or fallow, is sold by game processors and some butchers.

## Character

Venison is a dark red, close-grained meat with very little fat within the muscle, and what fat there is lies on the outside and has a strong, waxy taste that is usually trimmed off. Farmed venison is from young animals and is tender and comparatively mild. Wild venison varies with the animal's age, sex and season, and can be markedly stronger. The older European practice of hanging deer for a week or more developed a gamey flavour that is now less often sought; McGee explains the softening of hung meat as the work of the muscle's own enzymes, which proceed in game as in beef.

## Cuts and cooking

The tender cuts are the **loin**, sold as backstrap, and the **fillet** beneath it, together with the separated muscles of the leg, which in Australia are often sold under the New Zealand name **Denver leg** and cut into steaks or small roasts. These are cooked as kangaroo is, seared hot and served rare to medium-rare, then rested and carved across the grain. A whole backstrap is seared in a hot pan and turned often, or seared and finished briefly in a hot oven. Being lean and of no fixed thickness, it is judged by thermometer rather than by the clock, the meat coming off at about 52 °C for medium-rare.

The **shoulder**, **neck** and **shanks** are hard-worked and full of connective tissue. They are braised or stewed slowly in red wine or stock, often after a marinade, until the meat yields; with no fat to keep it moist, venison is not slow-roasted dry as lamb shoulder is. Diced shoulder makes a good ragù or pie filling. Venison mince and sausages usually have pork fat added.

Classical accompaniments are the flavours of the northern European autumn: juniper, red wine, port, redcurrant jelly, chestnuts, mushrooms and root vegetables. Larousse lists a long repertoire of sauces for it, the *grand veneur* and *poivrade* among them.

## Buying and storing

Farmed venison is sold by specialist butchers and online, fresh or frozen, all year. Wild venison is more seasonal and harder to find. Venison keeps as beef does, three to five days refrigerated, and freezes well.`,
    sources: [MCGEE, { work: "larousse" }, { work: "river-cottage" }, { work: "alexander" }],
    substitutes: [
      { slug: "kangaroo", name: "Kangaroo", note: "As lean, stronger in flavour" },
      { slug: "beef-tenderloin", name: "Eye fillet", note: "For the loin; milder and fattier" },
    ],
    related: ["braising", "searing", "dry-and-wet-ageing", "doneness-temperatures"],
  },
  {
    slug: "rabbit",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Rabbit",
    summary: "A small, lean, pale meat, farmed or wild in Australia, whose tender saddle and tougher legs are usually jointed and cooked by different methods.",
    aka: ["rabbits", "wild rabbit", "farmed rabbit", "whole rabbit", "rabbit legs", "rabbit leg", "rabbit saddle", "rabbit loin"],
    body: `The European rabbit was brought to Australia with the First Fleet, and the release of wild rabbits in Victoria in 1859 began the plague that has troubled the country's farms ever since. For much of the twentieth century wild rabbit was cheap, everyday food, sold by the rabbit-oh from a cart and trapped for both meat and fur, until myxomatosis, released in 1950, cut the population sharply. Rabbit eaten in Australia today is either farmed or wild. Most of what butchers sell is farmed, from rabbits raised in sheds and vaccinated against calicivirus; a menu or label that does not say "wild" usually means farmed. Wild rabbit is shot and processed by licensed game processors, and is sold by some butchers and at farmers' markets.

## Farmed and wild

Farmed and wild rabbit differ enough to be treated as separate meats. A farmed rabbit is young, plump and pale, with a mild flavour often compared to chicken's, and a whole one weighs about 1.2 to 1.8 kg. A wild rabbit is smaller, darker, firmer and leaner, with a more pronounced flavour, and its age is unknown, so it needs longer and gentler cooking. Both are very lean, with almost no fat outside the kidneys and the belly.

## Jointing and cooking

A rabbit is usually bought whole and jointed into the two hind legs, the two forelegs, and the saddle, the loin section of the back, which may be cut in two or three. The parts cook differently. The hind legs are the meatiest and the most worked; the forelegs are small and bony; the saddle is tender but thin and quickly overcooked. A whole jointed rabbit is therefore most often braised, as in the Italian *coniglio in umido* or the French *lapin à la moutarde*, with the saddle pieces added for the last part of the cooking. The legs also make good confit, and the meat of a braised rabbit, picked from the bones, a ragù for pappardelle. The saddle, boned and rolled, can be roasted or pan-fried and served just cooked through.

Because the meat is so lean, it is cooked with fat from outside, as bacon, pancetta or a good deal of olive oil or butter, and it suits mustard, white wine, prunes, garlic, rosemary and thyme. Roast rabbit, cooked dry and whole, is easily overdone.

## Buying and storing

Farmed rabbit is sold fresh and frozen by specialist butchers and poultry shops all year. Fresh rabbit should be pale pink, moist and without smell. It keeps for two to three days in the refrigerator.`,
    sources: [{ work: "alexander" }, { work: "larousse" }, { work: "river-cottage" }],
    substitutes: [{ slug: "chicken-maryland", name: "Chicken maryland", note: "For braising; fattier and milder" }],
    related: ["braising", "stewing", "pappardelle", "carving"],
  },
  {
    slug: "goat",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Goat",
    summary:
      "A lean, full-flavoured red meat, mostly from harvested rangeland goats, sold as young kid or capretto and as older goat for slow braises and curries.",
    aka: ["goat meat", "kid", "kid goat", "capretto", "chevon", "goat leg", "goat shoulder", "diced goat", "goat curry meat"],
    body: `Goat is the most widely eaten red meat in the world, central to the cooking of South Asia, the Middle East, Africa, the Caribbean and southern Europe. In Australia it has long been eaten in the communities that brought those cuisines with them, and has lately reached a wider market. Australia is the world's largest exporter of goat meat, most of it as frozen carcases. Most Australian goats are not farmed in the usual sense but harvested: *rangeland goats*, descended from escaped domestic stock, run wild across the arid pastoral country and are mustered and sold. A smaller and growing share comes from farmed meat breeds, chiefly the Boer goat from South Africa.

## Kid and goat

Goat meat is sold by the age of the animal, and the difference is greater than that between lamb and mutton. **Kid**, called by its Italian name **capretto** in Australia, is the meat of a young, milk-fed goat. It is pale pink, very lean, tender and mild, and is roasted whole or in large joints, traditionally at Easter in Italian and Greek households. Meat from older goats, sometimes sold as **chevon**, is darker, firmer and much more strongly flavoured. It carries little fat within the muscle and has a great deal of connective tissue, and it is the goat of curries, stews and slow roasts.

## Cooking

Goat is leaner than lamb and its connective tissue is more abundant, so it is cooked either briefly, as young kid only, or for a long time. A leg or shoulder of older goat is braised or slow-roasted covered, with liquid, at a low temperature for three to four hours, until the meat comes from the bone. Diced goat on the bone, the form most halal and Indian butchers sell it in, is the meat for curries such as the Indian *rogan josh* and the Caribbean curry goat, for Middle Eastern stews with tomato and spices, and for Mexican *birria*. The bones and connective tissue give the sauce body. A marinade of yoghurt or an acid with spices, as in many of these traditions, flavours the meat but does little to tenderise it, which is the work of the long cooking.

## Buying and storing

Goat is sold by halal butchers, by Indian, African and Caribbean grocers, and increasingly by specialist butchers; capretto is easiest to find before Easter. It keeps as lamb does, three to five days in the refrigerator.`,
    sources: [{ work: "mla" }, { work: "alexander" }, { work: "river-cottage" }],
    substitutes: [
      { slug: "lamb-shoulder", name: "Lamb shoulder", note: "Fattier and milder; cooks in less time" },
      { slug: "lamb-shank", name: "Lamb shank", note: "For braises on the bone" },
    ],
    related: ["lamb", "braising", "slow-cooking-tough-cuts", "spices"],
  },
  {
    slug: "veal",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Veal",
    summary: "The meat of young cattle, pale and fine-grained with little fat, sold in Australia mainly as schnitzel, scaloppine, cutlets and osso buco.",
    aka: [
      "veal schnitzel",
      "veal schnitzels",
      "veal scaloppine",
      "veal escalope",
      "veal escalopes",
      "veal cutlet",
      "veal cutlets",
      "veal shank",
      "veal shanks",
      "veal osso buco",
      "veal shin",
      "veal mince",
      "veal steak",
      "veal bones",
      "milk-fed veal",
      "vealer",
    ],
    body: `Veal is the meat of young cattle, the same animal as beef taken before it has grown. Under the AUS-MEAT language and the export rules a carcase is veal when the animal shows no permanent incisor teeth and the carcase is light, no more than 190 kg hot weight for export since 2025; but in practice Australian veal comes from calves of a few weeks to several months old. Much of it is from the bull calves of the dairy industry, which are not needed for milk; some is from beef breeds.

## Milk-fed and grass-fed

The pale colour that defines veal in European cookery comes from a diet of milk, which keeps the muscle low in myoglobin. McGee describes how the classical white veal of France and the Netherlands was produced by confining calves and feeding them milk alone, a system whose individual crates the European Union has banned since 2007. **Milk-fed** veal in Australia is from calves raised on milk or milk replacer, often with their mothers, and is pale pink. Meat from calves that have also grazed beside their mothers, sold as *vealer* or grass-fed veal from animals of up to about ten months, is pinker and fuller in flavour, and shades towards young beef. Australian veal is in general pinker than the veal of European recipes, and it is much less commonly sold.

## Character

Veal has a fine grain, very little fat and a mild, delicate flavour. Its connective tissue is plentiful but young, with few of the cross-links that make the collagen of older animals resistant, so it softens readily into gelatine, and veal bones and knuckles make the classical stocks for that reason: *fond de veau*, brown or white, gives more gelatine and a more neutral flavour than beef.

## Cuts and cooking

The tender cuts, from the leg and loin, are sliced thin and beaten into **escalopes**, called scaloppine in Italian and sold in Australia as schnitzel. These are cooked very quickly. The **Wiener Schnitzel** is a veal escalope crumbed and shallow-fried in butter or lard until golden, which in Vienna is veal by definition; the Australian schnitzel, now most often chicken, descends from it. Italian cookery uses the escalope for *saltimbocca*, with prosciutto and sage, and *scaloppine al limone* or *al marsala*. **Cutlets**, cut from the rack, are grilled or pan-fried to just pink. The leg or a rolled loin is roasted, and cold roast veal is the basis of *vitello tonnato*.

The **shin**, cut across the bone into thick slices with the marrow in the centre, is **osso buco**, braised with white wine and served in Milan with *risotto alla milanese* and gremolata. Because veal is lean and its tender cuts dry quickly, it is cooked to no more than medium in its quick cuts, and braised gently in its tough ones.

## Buying and storing

Veal schnitzel, cutlets, osso buco and mince are carried by most butchers and some supermarkets; bones and the larger joints are usually ordered. Good veal is pale to light pink and fine-grained, with white fat. It keeps for two to four days in the refrigerator.`,
    sources: [MCGEE, { work: "mla" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "pork", name: "Pork", note: "Thinly sliced loin for escalopes; a little fattier" },
      { slug: "chicken-breast", name: "Chicken breast", note: "Butterflied and beaten, for schnitzel" },
      { slug: "beef-shin", name: "Beef shin", note: "For osso buco; coarser, needs longer" },
    ],
    related: ["beef", "beef-shin", "brown-stock", "shallow-frying", "braising"],
  },
  {
    slug: "quail",
    kind: "ingredient",
    parent: "game-and-other-meats",
    name: "Quail",
    summary: "A small farmed game bird, sold whole or butterflied, with tender, faintly gamey flesh that is grilled, roasted or fried in minutes.",
    aka: ["quails", "jumbo quail", "butterflied quail", "boneless quail", "whole quail"],
    body: `Quail sold in Australia are farmed Japanese quail, *Coturnix japonica*, a domesticated bird that is the largest part of the country's game-bird industry. The native quails, such as the stubble quail, are protected and not sold. Quail are raised quickly and processed at a few weeks old, and a whole dressed bird weighs about 150 to 250 g, the larger ones sold as jumbo quail, and some specialist breeders' birds reach about 400 g. One makes a first course, and two a main course.

## Character

Quail is entirely dark-fleshed, though paler than duck, with a fine texture and a mild flavour closer to chicken thigh than to wild game. Farmed birds are young and tender throughout. Because the bird is small and its skin thin, there is little fat, and the breast cooks very quickly.

## Preparing

Quail are sold whole, butterflied, or partly boned, with the rib cage removed and the leg and wing bones left in. A whole bird is butterflied, or spatchcocked, by cutting out the backbone with scissors and pressing the bird flat, so that it cooks evenly and quickly under a grill or on a barbecue. Quail are often marinated first, in garlic, lemon and olive oil, or in the soy, five-spice and ginger of Chinese cookery.

## Cooking

Butterflied quail is grilled or barbecued over high heat for about three to four minutes a side, until the skin is browned and the breast just firm. Restaurants often serve quail pink at the bone, but quail is poultry, and FSANZ advises cooking all poultry to 75 °C at the centre; at home it is cooked just through, which for so small a bird takes only a minute or two more. A whole bird is roasted in a hot oven, around 220 °C, for 12 to 15 minutes, often after browning in a pan, and wrapped in vine leaves or bacon in the European manner to protect the breast. In Cantonese restaurants quail is deep-fried whole or in pieces with salt and pepper, and in the Middle East and the Mediterranean it is grilled over charcoal. Overcooked, the breast becomes dry and stringy; the legs are more forgiving.

## Buying and storing

Quail are sold fresh and frozen by poultry shops, Asian grocers, game butchers and some supermarkets, all year. They keep for two days in the refrigerator.`,
    sources: [{ work: "alexander" }, { work: "larousse" }, { work: "fsanz" }],
    substitutes: [
      { name: "Spatchcock", note: "A small young chicken; larger and milder, takes about twice as long" },
      { slug: "chicken-thigh", name: "Chicken thigh", note: "Similar flavour and texture; cook through" },
    ],
    related: ["spatchcocking", "grilling-and-barbecuing", "roasting-a-whole-bird", "duck", "chicken"],
  },
];
