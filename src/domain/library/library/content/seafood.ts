import type { Entry } from "../entry";

const MCGEE = { work: "mcgee", where: "Chapter 4, Fish and Shellfish" } as const;

export const seafood: readonly Entry[] = [
  {
    slug: "fish",
    kind: "family",
    name: "Fish",
    summary: "The fin fish sold in Australia, grouped by how their flesh behaves in the pan rather than by their biology.",
    aka: ["fish", "fish fillets", "white fish", "fresh fish"],
    body: `Several hundred species of fish are sold in Australia, wild-caught from tropical reefs to the cold waters south of Tasmania, farmed in sea cages and ponds, or imported. A cook does not need to know them all. What matters in the kitchen is how a fish's flesh behaves when it is cooked, and on that score most fish fall into a handful of groups, within which one species can usually stand in for another.

## What fish have in common

All fish share the traits set out in the essay on what makes fish different: short muscle fibres in thin sheets that part into flakes, little connective tissue and that of a weak kind, and proteins that set at low temperatures. Fish therefore cooks through in minutes, is never tough for want of long cooking, and passes quickly from moist to dry. Most fish are done when the centre has just turned opaque and the flakes begin to separate under gentle pressure.

## How fish differ

**Firm white fish** have lean, dense flesh in large flakes that holds together when it is turned in a pan, threaded on a skewer or simmered in a curry. Snapper, barramundi, ling, blue-eye trevalla and coral trout belong here. They are the most adaptable group and suit nearly every method.

**Delicate white fish** are equally lean but have finer flakes and thinner fillets, which break easily and overcook in moments. Flathead, whiting and John Dory are the common examples. They are best pan-fried briefly, battered or crumbed and fried, steamed, or cooked whole on the bone, which protects the flesh.

**Flat fish**, the flounders and soles, lie on one side on the sea floor and carry both eyes on the upper surface. Their fillets are thin and fine-textured, and they are most often cooked whole, grilled or pan-fried in butter.

**Oily fish** store fat in their flesh rather than in the liver, as lean fish do, and have a richer flavour, darker or more coloured flesh and more tolerance of high heat. Atlantic salmon and ocean trout, farmed in Tasmanian sea cages, are the most familiar; mackerel and sardines are smaller, stronger in flavour and cheaper. Their fat oxidises readily, so they spoil faster than white fish and are best bought and eaten fresh.

**Meaty fish** such as tuna and yellowtail kingfish are large, fast-swimming fish with dense, deeply coloured muscle. They are eaten raw as sashimi, seared and left rare at the centre, or cut into steaks, and they dry out quickly if cooked through.

## Names

Many Australian fish once went by different names in different states, and one name often covered several species. The Australian Fish Names Standard, AS 5300, sets a single standard name for each species sold, and the entries here give that name, with the others people use. Some trade names remain in use for a farmed product, such as ocean trout for rainbow trout grown in sea water. Unpackaged seafood sold at retail must be labelled with its country of origin, and the label is the readiest way to tell local fish from imported.

## Choosing among them

A recipe written for one fish can almost always be made with another from the same group. Where a recipe names a fish that is unavailable, the fishmonger's best fish of the day from the same group is usually the better buy. Moving between groups changes the dish: an oily fish makes a richer and stronger curry than a white one, and a delicate fillet falls apart in a stew that a firm one would survive. Each fish's entry gives its closest substitutes.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    groups: [
      { title: "Firm white fish", members: ["snapper", "barramundi", "ling", "blue-eye-trevalla", "coral-trout"] },
      { title: "Delicate white fish", members: ["flathead", "whiting", "john-dory"] },
      { title: "Flat fish", members: ["flounder"] },
      { title: "Oily fish", members: ["salmon", "ocean-trout", "mackerel", "sardine"] },
      { title: "Meaty fish, eaten rare", members: ["tuna", "kingfish"] },
    ],
    related: ["what-makes-fish-different", "buying-fresh-fish", "cooking-fish-through", "filleting-a-round-fish", "fish-stock"],
  },
  {
    slug: "snapper",
    kind: "ingredient",
    parent: "fish",
    name: "Snapper",
    summary: "A pink, blue-spotted sea bream of southern and eastern Australian waters, with sweet, moist white flesh, prized cooked whole.",
    aka: ["snapper fillets", "snapper fillet", "pink snapper", "squire", "red bream", "whole snapper"],
    body: `Few Australian fish are held in higher regard at the table, and snapper is one of the few sold whole as often as filleted. It is a sea bream, of the same family as the yellowfin and black bream of the estuaries, and is caught wild from central Queensland around the southern coast to central Western Australia, including Bass Strait and Tasmania. It is not farmed commercially in Australia, and some of what is sold is imported from New Zealand.

## Character

The skin is pink to reddish with fine blue spots, and large old fish develop a bony hump on the forehead. Small snapper are sold in New South Wales as *red bream* or *squire*. The flesh is white, lean and moist, with a mild, sweet flavour and fairly coarse flakes that hold together well. Very large fish have softer flesh than those of a few kilograms. The skin is edible and crisps in a pan.

## Cooking

A whole snapper of about a kilogram is one of the best fish to bake, barbecue or steam on the bone, which keeps the flesh moist; the skin is slashed at the thickest part so that the heat reaches the centre evenly. Fillets are pan-fried skin side down until the skin is crisp, then turned briefly. The flesh is firm enough for curries and soups, and very fresh snapper is eaten raw. The head and frame make an excellent fish stock.

## Buying

Snapper is sold whole, from plate-sized fish of 500 to 800 grams to fish of several kilograms, as cutlets, and as fillets with the skin on or off. Plate-sized fish often cost more by weight than larger ones. The yield of fillet is a little under half the whole weight. Supply is steady through the year and greatest in winter. Several regional stocks have been depleted, those of South Australia's gulfs severely enough to be closed to fishing, and the others are managed under catch limits.`,
    sources: [{ work: "afns" }, { work: "alexander" }, MCGEE],
    substitutes: [
      { slug: "barramundi", name: "Barramundi", note: "Softer, milder flesh" },
      { slug: "coral-trout", name: "Coral trout", note: "Firmer and finer, and dearer" },
      { slug: "john-dory", name: "John Dory", note: "Finer flakes, thinner fillets" },
    ],
    months: [6, 7, 8],
    related: ["buying-fresh-fish", "filleting-a-round-fish", "cooking-fish-through", "fish-stock", "steaming"],
  },
  {
    slug: "flathead",
    kind: "ingredient",
    parent: "fish",
    name: "Flathead",
    summary: "Bottom-dwelling fish with broad, flattened heads, whose sweet, finely flaked white fillets are a favourite for frying.",
    aka: ["flathead fillets", "flathead fillet", "dusky flathead", "tiger flathead", "sand flathead", "southern sand flathead"],
    body: `The flatheads lie half-buried on sandy and muddy bottoms, waiting for prey, with a broad, flattened head and the eyes on top. Several species are sold in Australia, each under its own standard name. *Tiger flathead*, the main commercial species, is trawled on the continental shelf off south-eastern Australia and Tasmania. *Dusky flathead*, the largest, lives in the estuaries of New South Wales, Victoria and southern Queensland and is mostly a recreational fish. *Southern sand flathead* is a smaller fish of the bays of Victoria, Tasmania and southern New South Wales.

## Character

The flesh is white, lean and slightly sweet, with fine flakes and few bones, most of them at the head end of the fillet, and it is a little drier than snapper. Fillets are long and fairly thin, tapering to the tail, and often show a dark line of blood along the centre that does not affect the flavour.

## Cooking

Flathead is a favourite for battering or crumbing and frying, especially in New South Wales, and the coating protects the thin fillets from drying. It is also pan-fried, steamed or baked in a parcel. Because the fillets are lean and thin they overcook quickly and are best cooked fast. Small whole fish can be grilled or barbecued.

## Buying

Flathead is sold mostly as skinless fillets; whole fish are sold gilled and gutted, commonly at 400 grams to a little over a kilogram. The head is large, and the yield of fillet is low, about 30 per cent of the whole weight. Tiger flathead is in greatest supply from July to September. The spines on the head and gill covers are sharp and can cause a painful wound, and a whole fish is handled with care.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "whiting", name: "Whiting", note: "Finer and sweeter" },
      { slug: "ling", name: "Ling", note: "Firmer, in thicker pieces" },
      { slug: "john-dory", name: "John Dory", note: "Dearer, with a finer texture" },
    ],
    related: ["deep-frying", "shallow-frying", "batters", "cooking-fish-through"],
  },
  {
    slug: "barramundi",
    kind: "ingredient",
    parent: "fish",
    name: "Barramundi",
    summary: "A large perch of tropical Australian rivers and coasts, wild and widely farmed, with mild, moist white flesh in big flakes.",
    aka: ["barra", "barramundi fillets", "barramundi fillet", "asian sea bass", "giant perch"],
    body: `The name barramundi is usually traced to an Aboriginal language of central Queensland, in which it described a large-scaled river fish. The fish is a big predatory perch of the tropical north and of south-east Asia, living in rivers, estuaries and coastal waters from the Pilbara in Western Australia to the Noosa River in Queensland. It is caught wild, chiefly in the Northern Territory, Queensland and Western Australia, and farmed in those states and in New South Wales and South Australia, in sea cages, ponds and tanks. Most barramundi begin life as males and become female as they grow larger.

## Character

The flesh is white, moist and mild, with medium to large flakes, soft to medium in firmness, and a low to moderate oil content that varies with the season. Fish from the sea or estuaries have a clean flavour; those grown or caught in still fresh water sometimes taste earthy or muddy, from compounds produced by algae in the water. The skin is thick and crisps well.

## Cooking

Barramundi suits almost every method. Fillets are pan-fried skin side down until the skin is crisp and then turned for a moment; the flesh is firm enough for curries, stir-fries and the barbecue. Plate-sized farmed fish are steamed or baked whole. A traditional northern method wraps the fish in paperbark or banana leaf and cooks it over coals.

## Buying

Farmed barramundi is sold whole at 400 to 600 grams, a size for one person, and as fillets cut from fish of two to five kilograms. Wild fish are larger and are sold as thick fillets, mostly between February and November. The yield of fillet is a little under half the whole weight. Imported barramundi, farmed in south-east Asia and elsewhere, is widely sold, and the country-of-origin label distinguishes it. Nile perch, a closely related African fish that is almost impossible to tell apart as a fillet, has its own standard name and may not be sold as barramundi.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "snapper", name: "Snapper", note: "Sweeter, slightly firmer" },
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Thicker, denser fillets" },
      { slug: "coral-trout", name: "Coral trout", note: "Firmer and finer" },
    ],
    related: ["cooking-fish-through", "en-papillote", "grilling-and-barbecuing", "steaming"],
  },
  {
    slug: "ling",
    kind: "ingredient",
    parent: "fish",
    name: "Ling",
    summary: "Pink ling and rock ling, eel-like fish of southern waters sold as thick, boneless white fillets that hold together in any method.",
    aka: ["pink ling", "rock ling", "rockling", "ling fillets", "ling fillet", "kingklip"],
    body: `Two related fish of southern Australian waters are sold as ling, both long and eel-shaped, living near the bottom on the continental shelf and slope. *Pink ling*, the more common, is trawled and longlined from Perth around the south coast to Port Macquarie, including Bass Strait and Tasmania. *Rock ling* is caught in smaller numbers along the south-east coast and is the fish often sold in Melbourne as *rockling*. Both are cusk-eels, unrelated to the ling of the North Atlantic, and the South African kingklip is a close relative.

## Character

The flesh is white, lean and dense, with large flakes and almost no bones once filleted. It is mild in flavour and markedly firm, so that it does not break up when stirred, skewered or simmered, and it is among the most forgiving white fish to cook.

## Cooking

Ling suits methods that would break a more delicate fillet: curries, soups and stews, kebabs, fish pies and fish cakes. It is also pan-fried, roasted, battered for fish and chips, and grilled. Because it can be turned and moved without falling apart, it is a good fish for a cook new to fish.

## Buying

Ling is seldom sold whole, since its skin carries a thick coat of slime, and is almost always sold as skinless, boneless fillets. Good fillets are pale pink-white and lustrous, with no brown marks. They are thick at the head end and taper towards the tail; for even cooking the thick and thin portions are cooked separately or the tail is folded under. It is available all year.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Moister and richer" },
      { slug: "flathead", name: "Flathead", note: "Finer and less firm" },
      { slug: "barramundi", name: "Barramundi", note: "Softer" },
    ],
    related: ["cooking-fish-through", "soups", "deep-frying", "stewing"],
  },
  {
    slug: "blue-eye-trevalla",
    kind: "ingredient",
    parent: "fish",
    name: "Blue-eye trevalla",
    summary: "A deep-water fish of southern Australia sold as thick, moist white fillets with large flakes and a mild flavour.",
    aka: ["blue-eye", "blue eye", "blue eye trevalla", "blue-eye cod", "deep sea trevalla", "trevalla"],
    body: `Restaurant kitchens favour blue-eye trevalla for its thick, even fillets. It is a large fish of the continental slope, living in deep water off the southern half of the continent and around Tasmania, and is caught by longline and trawl. Despite its name it is not one of the trevallies; it belongs to the family of the warehous and trevallas. Its large eyes, adapted to the dim light of deep water, have a blue sheen.

## Character

The flesh is white, moist and dense, with large flakes, few bones and a mild, slightly sweet flavour. It carries a little more fat than most white fish, which keeps it moist and makes it tolerant of a little overcooking, and it varies less from fish to fish than most.

## Cooking

Thick blue-eye fillets are cut into portions and pan-roasted: seared on one face in a hot pan, then finished in the oven or turned and cooked gently, which suits their thickness. The flesh is firm enough to grill, barbecue, steam, poach or add to curries and soups.

## Buying

Blue-eye is sold almost entirely as skinless, boneless fillets or cutlets from fish of commonly about 3 kg and 60 cm, and rarely whole. The fillets are easy to portion. It is a slow-growing deep-water fish, which can reach 1.4 m and whose females mature only at eleven or twelve years old, and the Australian Fisheries Management Authority manages its catch by quota in the Southern and Eastern Scalefish and Shark Fishery. It is relatively expensive.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "ling", name: "Ling", note: "Leaner and firmer" },
      { slug: "barramundi", name: "Barramundi", note: "Softer and milder" },
      { slug: "snapper", name: "Snapper", note: "Thinner fillets" },
    ],
    related: ["cooking-fish-through", "searing", "roasting", "steaming"],
  },
  {
    slug: "john-dory",
    kind: "ingredient",
    parent: "fish",
    name: "John Dory",
    summary: "A thin, deep-bodied fish marked with a dark spot on each side, with fine, sweet white flesh that is among the most prized in Australia.",
    aka: ["john dory fillets", "john dory fillet", "st peter's fish"],
    body: `Found in temperate seas around much of the world, John Dory is caught in Australia chiefly by trawl and Danish seine off south-eastern New South Wales and Victoria, with smaller catches from Tasmania, South Australia and Western Australia. Its body is tall and very thin, with a large mouth that it shoots forward to take small fish, and a dark spot ringed in pale on each flank. The French call it *Saint-Pierre*, from the legend that the spot is the thumbprint of the apostle Peter.

## Character

The flesh is white, lean and moist, with a fine texture, small flakes and a mild, slightly sweet flavour. Each side yields a thin fillet that divides naturally into three sections along its seams. The skin is thin and edible.

## Cooking

John Dory is cooked simply and quickly: pan-fried in butter, steamed, poached or baked whole. The fillets are thin and overcook easily, and are usually cooked skin side down and barely turned. In French cookery it is a classic fish for poaching in white wine and serving with a butter sauce. The frames make a fine, clear stock.

## Buying

It is sold whole, usually at 500 grams to 1.5 kilograms, and as skin-on fillets. The head and frame are large and the yield of fillet is only about a third of the whole weight, which partly accounts for the price. *Mirror dory* and *silver dory* are cheaper relatives with similar flesh and are reasonable substitutes. The word *dory* alone is no guide: imported basa, a farmed Asian catfish, has been sold as "Pacific dory", a name with no standing under the Fish Names Standard.`,
    sources: [{ work: "afns" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { name: "Mirror dory", note: "Very similar, and cheaper" },
      { slug: "whiting", name: "Whiting", note: "Sweeter, smaller fillets" },
      { slug: "snapper", name: "Snapper", note: "Thicker, with larger flakes" },
    ],
    related: ["fish-stock", "beurre-blanc", "cooking-fish-through", "poaching"],
  },
  {
    slug: "whiting",
    kind: "ingredient",
    parent: "fish",
    name: "Whiting",
    summary: "Small, slender sand-dwelling fish of Australian coasts, King George whiting above all, with delicate, sweet white flesh.",
    aka: ["king george whiting", "sand whiting", "school whiting", "whiting fillets", "whiting fillet"],
    body: `The Australian whitings, slender fish of sandy shallows, bays and estuaries, are unrelated to the whiting of the North Atlantic. Three are commonly sold. *King George whiting*, the largest and most prized, is caught along the southern coast from southern New South Wales to Perth, above all in South Australia. *Sand whiting* is caught on the east coast, chiefly in southern Queensland and New South Wales. *School whiting* is a smaller, cheaper fish, trawled mostly off New South Wales and in eastern Bass Strait.

## Character

Whiting has fine, white, moist flesh with a delicate, sweet flavour, which King George whiting has in the highest degree. The flakes are small and the fillets thin and fragile. Fine pin bones run along the fillets and are hard to remove entirely.

## Cooking

Whiting needs very little cooking. Fillets are dusted with flour and pan-fried in butter for a minute or two a side, or coated in a light batter or crumb and fried, a South Australian tradition for King George whiting. School whiting are fried whole, or butterflied and fried, and the soft bones of the smallest can be eaten. Whiting is also steamed. Strong sauces overwhelm it, and butter, lemon and a little parsley are its usual accompaniments.

## Buying

King George whiting is sold whole, commonly at 300 to 500 grams and occasionally much larger, and as butterflied or skin-on fillets; it is in greatest supply from March to August. Sand whiting is usually smaller, and school whiting is sold whole at up to about 200 grams, much of it frozen. The flesh deteriorates quickly and is best cooked the day it is bought.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "flathead", name: "Flathead", note: "Firmer, a little drier" },
      { slug: "flounder", name: "Flounder", note: "Similarly fine, cooked whole" },
      { slug: "john-dory", name: "John Dory", note: "Larger fillets, dearer" },
    ],
    related: ["shallow-frying", "pin-bones", "cooking-fish-through", "butter"],
  },
  {
    slug: "coral-trout",
    kind: "ingredient",
    parent: "fish",
    name: "Coral trout",
    summary: "Red, blue-spotted groupers of the tropical reefs, with firm, moist and very fine white flesh.",
    aka: ["coral trout fillets", "coral trout fillet", "common coral trout", "leopard coral trout"],
    body: `Several closely related groupers of the tropical reefs are sold as coral trout. The one most often seen is the *common coral trout* of the Great Barrier Reef, its standard name; the passionfruit and vermicular coral trouts are rarer. They are caught wild by line on reefs across the north, from Geraldton in Western Australia to northern New South Wales, chiefly off Queensland. The fish are red to orange, finely spotted with blue. A large share of the Queensland catch is exported live to Asian markets, where it commands a high price.

## Character

The flesh is white, firm and moist, with fine flakes, few bones and a mild, clean, sweet flavour. It is regarded as one of the best eating fish of the north and is priced accordingly. The skin is thick and is usually removed for fillets, though it is left on a fish cooked whole.

## Cooking

Coral trout is at its best cooked whole: steamed in the Cantonese manner with ginger, spring onion and soy, or baked or barbecued. Fillets are pan-fried, grilled or poached, and the firm flesh also suits curries and is eaten raw. Its delicacy recommends simple treatment.

## Buying

It is sold whole, commonly at 500 grams to 4 kilograms, and as skinless fillets; the yield of fillet is about half the whole weight. Supply on the east coast is greatest from September to November. Imported fish from south-east Asia and the Pacific is also sold.

## Safety

Large reef predators can accumulate ciguatoxins from the reef food chain, and coral trout is, with Spanish mackerel, among the fish most often implicated in ciguatera poisoning in Queensland. Cooking and freezing do not destroy the toxin. Fish bought from a licensed seller carry a much lower risk than a large fish caught on a reef with a history of cases.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "snapper", name: "Snapper", note: "Softer, coarser flakes" },
      { slug: "barramundi", name: "Barramundi", note: "Softer and milder" },
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Richer, larger flakes" },
    ],
    related: ["steaming", "cooking-fish-through", "buying-fresh-fish", "mackerel"],
  },
  {
    slug: "flounder",
    kind: "ingredient",
    parent: "fish",
    name: "Flounder",
    summary: "Flat fish of southern Australian bays, with both eyes on one side and thin, delicate fillets, usually cooked whole.",
    aka: ["flounders", "greenback flounder", "whole flounder"],
    body: `As a flounder grows from its larva, one eye migrates across the head, and the adult lies on the sea floor on its blind side with both eyes facing upward. The upper side is brown or olive and mottled to match the sand; the underside is white. The usual species of southern markets is the *greenback flounder*, which lives in bays, estuaries and inshore waters from Jervis Bay in New South Wales to the Great Australian Bight and around Tasmania, and grows to about 45 cm. Soles are a separate family of flat fish, with a more elongated shape; a little is caught locally and much is imported.

## Character

Flounder flesh is white, lean and fine, with a delicate, sweet flavour. A flat fish yields four thin fillets, two from each side, and there are few bones once these are removed.

## Cooking

Flounder is most often cooked whole, on the bone, which gives it more flavour and protects the thin flesh. A plate-sized fish is grilled or baked with butter, or cooked *à la meunière*: floured, fried in butter and finished with browned butter, lemon and parsley. It takes a few minutes a side. The flesh near the backbone is the last to turn opaque, and a knife slipped along the bone shows when it is done. Fillets are steamed, poached or fried.

## Buying

Flounder is usually sold whole and plate-sized, at a few hundred grams. The upper surface should be bright, the flesh firm and the underside clean and white. Like other thin fish it keeps poorly and is best cooked the day it is bought.`,
    sources: [{ work: "afns" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "whiting", name: "Whiting", note: "Similarly fine and sweet" },
      { slug: "john-dory", name: "John Dory", note: "Thicker fillets" },
      { name: "Sole", note: "The classic alternative, firmer still" },
    ],
    related: ["shallow-frying", "grilling-under-the-oven-grill", "butter", "cooking-fish-through"],
  },
  {
    slug: "salmon",
    kind: "ingredient",
    parent: "fish",
    name: "Atlantic salmon",
    summary: "Salmon farmed in Tasmanian sea cages, a rich, oily fish with orange-pink flesh, sold fresh all year.",
    aka: ["salmon", "salmon fillets", "salmon fillet", "tasmanian salmon", "salmon portions", "salmon steaks"],
    body: `Australia has no native salmon, and the salmon sold fresh here is Atlantic salmon, a fish of the North Atlantic introduced in the 1960s and farmed in Tasmania since the mid-1980s. Young fish are raised in freshwater hatcheries and grown on in sea cages in the south-east of the state and in Macquarie Harbour on the west coast, and are harvested at three to six kilograms. The fish sold as *Australian salmon* is an unrelated wild fish of southern coasts, with darker, stronger flesh.

## Character

The flesh is orange-pink, rich and oily, moist and medium-firm, with large flakes. Its colour comes from carotenoid pigments, chiefly astaxanthin, which wild salmon obtain from crustaceans and farmed salmon from their feed. The fat makes it tolerant of high heat and of a little overcooking, and gives it a pronounced flavour.

## A short history

Salmon has been a staple wherever it runs up rivers to spawn. The peoples of the north-west coast of North America caught it on its runs and smoked and dried it for the winter. The Scandinavian *gravlax* takes its name from the old practice of salting the fish and burying it in the ground to ferment, *grav* meaning grave and *lax* salmon; the modern cure of salt, sugar and dill is a refinement of it. Salmon farming in sea cages was developed in Norway in the 1960s and 1970s, and Norwegian exporters, promoting their farmed fish in Japan in the 1980s, made raw salmon a common sushi fish, which it had not been before. Tasmanian farming began in the mid-1980s, and fresh salmon has been sold all year in Australia since.

## Buying

It is sold whole, as sides, as skin-on or skinless portions and as cutlets, and is available all year. Good fillets are bright, firm and moist, without brown marks or pooling water. Fish to be eaten raw should be bought from a seller who sells it for that purpose. Allow about 150 to 180 g of fillet for each person. The effects of salmon farming on the Tasmanian environment, in particular on the endangered Maugean skate of Macquarie Harbour, are a matter of continuing public dispute.

## Cooking

Salmon is pan-fried skin side down until the skin is crisp and then briefly turned, roasted, poached, steamed or barbecued. Many cooks serve it with the centre still slightly translucent, when it is moist and silky; cooked through, it becomes drier and white albumin seeps out and sets on the surface. A low oven, at about 120 °C, cooks it so gently that little albumin appears and the flesh is evenly set from edge to centre. It is cured as gravlax, cold- and hot-smoked, and eaten raw as sashimi when bought for the purpose. The pin bones are pulled before cooking with fish tweezers.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    practice: [
      {
        name: "Slow-roasted side of salmon with dill",
        serves: 6,
        shows: "Gentle heat on an oily fish. In a low oven the whole side sets evenly, without a dry outer band or the white curd that high heat squeezes out.",
        ingredients: [
          "1 kg side of salmon, skin on and pin-boned",
          "1½ tsp salt",
          "1 tbsp olive oil",
          "1 lemon, zested and cut into wedges",
          "15 g dill, chopped",
        ],
        steps: [
          "Salt the salmon on the flesh side and leave it for 15 minutes. Heat the oven to 120 °C (100 °C fan).",
          "Line a tray with baking paper, lay the salmon on it skin side down and brush the flesh with the oil.",
          "Roast for 25 to 35 minutes, until the thickest part reads 50 °C for flesh that is just set and silky, or 63 °C, the household figure, for flesh that flakes. The fish will look almost raw, a deeper orange than usual; it is judged by the thermometer, or by a knife parting the flakes at the thickest part.",
          "Scatter with the lemon zest and dill and serve warm or at room temperature, with the lemon wedges.",
        ],
      },
      {
        name: "Salmon with teriyaki glaze",
        serves: 4,
        shows: "Salmon's fat put to use under a sugary glaze. The fish stays moist through the high heat that the glaze needs to reduce and shine.",
        ingredients: [
          "4 salmon fillets, skin on, about 170 g each",
          "60 ml soy sauce",
          "60 ml mirin",
          "2 tbsp sake",
          "1 tbsp caster sugar",
          "1 tbsp vegetable oil",
        ],
        steps: [
          "Stir the soy sauce, mirin, sake and sugar together until the sugar dissolves.",
          "Pat the salmon dry. Heat the oil in a heavy frying pan over a medium-high heat and cook the fillets skin side down for 4 minutes, until the skin is crisp and the flesh is opaque a third of the way up.",
          "Turn the fillets and cook for 1 minute. Pour off any fat, lower the heat to medium and add the sauce.",
          "Let it bubble for 1 to 2 minutes, spooning it over the fish as it thickens to a glossy glaze, until the centre of the thickest fillet has just lost its translucence. Serve with rice, the glaze from the pan poured over.",
        ],
      },
    ],
    substitutes: [
      { slug: "ocean-trout", name: "Ocean trout", note: "Very similar, a little deeper in colour" },
      { slug: "kingfish", name: "Kingfish", note: "Leaner, for raw dishes" },
      { slug: "mackerel", name: "Mackerel", note: "Stronger and cheaper" },
    ],
    related: ["cooking-fish-through", "pin-bones", "curing", "smoking"],
  },
  {
    slug: "ocean-trout",
    kind: "ingredient",
    parent: "fish",
    name: "Rainbow trout",
    summary:
      "Rainbow trout, grown small in fresh water or large in sea cages and sold as ocean trout, the latter with rich, deep orange flesh much like salmon.",
    aka: ["ocean trout", "ocean trout fillets", "ocean trout fillet", "rainbow trout", "trout", "steelhead"],
    body: `Ocean trout is the market name for rainbow trout grown in sea water; the species itself goes under its standard name, *rainbow trout*. Native to the Pacific coast of North America, it was introduced to Australian rivers in the 1890s and is now the main trout farmed here. Freshwater farms in New South Wales, Victoria and Tasmania harvest it small, at half a kilogram to a kilogram. Ocean trout are grown on in sea cages, chiefly in Tasmania, to about 2.5 to 3.5 kilograms.

## Character

Sea-farmed trout has firm, moist, oily flesh of a deeper orange than salmon, with a rich flavour and a slightly finer texture. Freshwater trout is paler and more delicate, with a mild flavour and many fine bones, and it behaves in the kitchen more like a white fish.

## Cooking

Ocean trout is cooked as salmon is: pan-fried with the skin crisp, roasted, poached or barbecued and left slightly translucent at the centre, or cured, smoked or served raw. A whole side baked and served cold suits a summer table. Its roe, bright orange and large-grained, is sold separately. Freshwater trout is cooked whole, pan-fried in butter or grilled, and hot-smoked trout is widely sold.

## Buying

Ocean trout is sold as sides, fillets and portions, and whole, gilled and gutted, and is available all year. Freshwater trout is sold whole, fresh or smoked.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "salmon", name: "Atlantic salmon", note: "Interchangeable in nearly every dish" },
      { slug: "kingfish", name: "Kingfish", note: "For raw dishes" },
    ],
    related: ["cooking-fish-through", "pin-bones", "curing", "smoking"],
  },
  {
    slug: "kingfish",
    kind: "ingredient",
    parent: "fish",
    name: "Yellowtail kingfish",
    summary: "A large, fast-swimming fish of temperate waters, wild and farmed in South Australia, with firm, pale flesh much used raw.",
    aka: ["kingfish", "kingie", "hiramasa", "yellowtail", "kingfish fillets", "kingfish fillet"],
    body: `A powerful, streamlined fish of the jack family, yellowtail kingfish is silver-blue above with a yellow tail and a yellow stripe along the flank. It is caught wild off New South Wales, southern Queensland and south-western Western Australia, and is a celebrated sport fish. Since the late 1990s it has also been farmed in sea cages in Spencer Gulf, South Australia, and most of the kingfish sold is farmed. Farmed fish are often sold under the Japanese name for the species, *hiramasa*.

## Character

The flesh is pale pink to white, firm and moderately oily, with a clean, rich flavour that strengthens in larger fish. Farmed fish, harvested at three to five kilograms, are milder and more consistent than large wild fish, whose flesh can be coarse and soft. A band of darker, stronger-tasting muscle runs along the lateral line and is often trimmed for raw dishes.

## Cooking

Kingfish is best known raw, as sashimi, in crudo dressed with citrus and oil, or as ceviche. Cooked, it is seared or grilled to medium, cut into steaks, or roasted on the bone; it dries out if cooked through. Cutlets and the collar suit the barbecue.

## Buying

It is sold whole, as fillets and as portions, all year. For eating raw, fish is bought from a seller who sells it for that purpose, kept very cold and eaten the same day. The flesh should be bright and translucent.`,
    sources: [{ work: "afns" }, { work: "alexander" }, { work: "tsuji" }],
    substitutes: [
      { slug: "tuna", name: "Tuna", note: "Meatier, for raw and seared dishes" },
      { slug: "salmon", name: "Atlantic salmon", note: "Richer and softer" },
      { slug: "snapper", name: "Snapper", note: "Leaner, for ceviche" },
    ],
    related: ["ceviche", "cooking-fish-through", "buying-fresh-fish", "searing"],
  },
  {
    slug: "mackerel",
    kind: "ingredient",
    parent: "fish",
    name: "Mackerel",
    summary: "Spanish mackerel of the tropics, sold as firm cutlets, and the small blue mackerel of southern waters, both oily and full-flavoured.",
    aka: ["spanish mackerel", "blue mackerel", "slimy mackerel", "mackerel fillets", "mackerel cutlets", "narrow-barred spanish mackerel"],
    body: `Two quite different mackerels are sold in Australia. *Spanish mackerel*, standard name *narrow-barred Spanish mackerel*, is a large, fast fish of tropical and subtropical waters, caught by line off Queensland, the Northern Territory and northern Western Australia and commonly weighing several kilograms. *Blue mackerel*, long known as *slimy mackerel*, is a small schooling fish of temperate waters from southern Queensland to southern Western Australia, much of it taken by purse seine off New South Wales, and long used chiefly as bait.

## Character

Spanish mackerel has firm, rather dry, pale flesh with a pronounced flavour and moderate to high oil content. Blue mackerel is oilier and stronger, with darker flesh, large flakes and few bones, and tastes much like the European mackerel. Both are rich in omega-3 fatty acids, and both spoil faster than white fish because their fat oxidises.

## Cooking

Spanish mackerel cutlets are grilled, barbecued or pan-fried, and the flesh suits curries; in northern Australia it is a staple of the barbecue. Blue mackerel is grilled whole or as fillets under a hot grill or over coals, where the skin blisters and the fat bastes the flesh. Its strength takes well to acid, mustard and spice, and it is excellent pickled, cured or hot-smoked.

## Buying

Spanish mackerel is sold as skinned cutlets and steaks, with most supply from September to October. Blue mackerel is sold whole, at 200 to 700 grams, because its flesh darkens quickly once cut; it is cheap, plentiful in New South Wales from February to April, and regarded as an under-used and sustainably fished species.

## Safety

Mackerel, like tuna, can develop histamine if it is not kept cold from the moment it is caught, and histamine causes scombroid poisoning, a reaction of flushing, headache and a peppery taste in the mouth that cooking does not prevent. Large Spanish mackerel are also, with coral trout, the fish most often implicated in ciguatera poisoning in Queensland, and the NSW Food Authority advises against eating Spanish mackerel heavier than 10 kilograms.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "sardine", name: "Sardines", note: "Smaller, as strong" },
      { slug: "tuna", name: "Tuna", note: "For Spanish mackerel cutlets" },
      { slug: "salmon", name: "Atlantic salmon", note: "Milder and softer" },
    ],
    related: ["grilling-under-the-oven-grill", "quick-pickles", "curing", "buying-fresh-fish", "coral-trout"],
  },
  {
    slug: "sardine",
    kind: "ingredient",
    parent: "fish",
    name: "Australian sardine",
    summary: "A small, oily schooling fish of southern waters, also called pilchard, cheap and strong-flavoured, best grilled whole.",
    aka: ["sardine", "sardines", "pilchard", "pilchards", "fresh sardines", "mulies"],
    body: `Small, silvery and travelling in vast schools, the Australian sardine is caught in temperate waters from Fraser Island in Queensland around the southern coast to Kalbarri in Western Australia. Older books and fishers call it *pilchard*, and in Western Australia it is *mulies*. The South Australian sardine fishery lands more fish by weight than any other fishery in the country, some 47,000 tonnes in 2022 against an allowable catch of 50,000 tonnes, by the national *Status of Australian Fish Stocks* report, and almost all of its catch feeds the southern bluefin tuna fattened in pens off Port Lincoln.

## Character

Sardines have soft, dark, oily flesh with a strong, rich flavour, and are high in omega-3 fatty acids. Their bones are small and soft, and in small fish can be eaten. Like other oily fish they spoil quickly and are best cooked the day they are bought.

## A short history

The name comes, through Latin, from the island of Sardinia, around which the fish were once abundant. Grilled sardines are the food of the June festivals of Lisbon, when the smoke of charcoal grills fills the old quarters of the city, and on the beaches of Málaga they are threaded on canes and cooked beside a fire of driftwood in a beached boat filled with sand. In Venice, *sarde in saor* are fried sardines laid under onions softened in vinegar, which keep them for several days. Canning, begun in France in the early nineteenth century, made the sardine one of the first fish sold in tins.

## Cooking

Sardines are grilled or barbecued whole over high heat, which crisps the skin, in the Mediterranean manner. They are also butterflied, the head and backbone pulled out and the fish opened flat, then crumbed and fried or stuffed and baked. They take well to acid, and are marinated in vinegar or citrus, or pickled. The scales are so loose that they rub off under running water.

## Butterflying a sardine

1. Rub off the scales under cold running water.
2. Cut off the head just behind the gills.
3. Slit the belly from the head end to the tail and pull out the innards with a finger. Rinse the cavity.
4. Lay the fish open, skin side up, on a board and press firmly along the backbone with the thumb, from head to tail, to loosen it.
5. Turn the fish over, lift the backbone at the head end and peel it away towards the tail, snipping it off at the tail with scissors. The tail may be left on to hold the two fillets together.
6. Trim any fine bones left along the belly edges.

## Buying

Fresh sardines are sold whole or butterflied. They should be stiff, bright and silvery, with clear eyes and no smell beyond the sea; limp fish with dull or bloodied eyes are old. Tinned sardines, often of other species and imported, are a different product with soft, cooked bones.`,
    sources: [{ work: "afns" }, { work: "alexander" }, { work: "larousse", where: "Sardine" }],
    practice: [
      {
        name: "Grilled sardines with lemon and oregano",
        serves: 4,
        shows:
          "The oily fish at its plainest. Small sardines go whole over a fierce heat, which blisters the skin and cooks them through in a few minutes while the fat keeps them moist.",
        ingredients: ["12 fresh sardines, about 60 g each, gutted", "1 tsp salt", "3 tbsp olive oil", "1 tsp dried oregano", "1 lemon, cut into wedges"],
        steps: [
          "Rub the scales off the sardines under cold running water and pat them very dry. Salt them inside and out and leave them for 15 minutes.",
          "Heat a barbecue or a ridged grill pan over a high heat until very hot. Brush the sardines with a tablespoon of the oil.",
          "Grill them for 2 to 3 minutes on each side, turning once with tongs, until the skin is blistered and charred in places and the flesh at the thickest point lifts from the backbone.",
          "Lay them on a platter, drizzle with the rest of the oil, scatter with the oregano and serve with the lemon.",
        ],
      },
      {
        name: "Sardines in saor",
        serves: 4,
        shows: "Acid with an oily fish. The fried sardines rest under onions softened in vinegar, which sharpens their richness and keeps them for two days.",
        ingredients: [
          "500 g fresh sardines",
          "2 tbsp plain flour",
          "1 tsp salt",
          "125 ml olive oil",
          "2 white onions, thinly sliced",
          "125 ml white wine vinegar",
          "1 tsp caster sugar",
          "2 bay leaves",
          "30 g sultanas",
          "30 g pine nuts, toasted",
        ],
        steps: [
          "Butterfly the sardines as described above and pat them dry. Mix the flour with half the salt and dust the fish with it.",
          "Heat 80 ml of the oil in a frying pan over a medium-high heat and fry the sardines for about a minute on each side, until golden. Drain them on paper towels.",
          "Wipe the pan, add the rest of the oil and cook the onions with the rest of the salt over a low heat for 15 minutes, until very soft but not coloured. Add the vinegar, sugar, bay leaves and sultanas and simmer for 2 minutes.",
          "Layer the sardines and the onions in a dish, pouring over all the liquid, and scatter with the pine nuts. Cover and refrigerate for at least 12 hours, and up to 2 days. Serve at room temperature.",
        ],
      },
    ],
    substitutes: [
      { slug: "mackerel", name: "Blue mackerel", note: "Larger, as strong" },
      { name: "Garfish", note: "Milder, also cooked whole" },
    ],
    related: ["grilling-and-barbecuing", "quick-pickles", "buying-fresh-fish", "filleting-a-round-fish"],
  },
  {
    slug: "tuna",
    kind: "ingredient",
    parent: "fish",
    name: "Tuna",
    summary: "Yellowfin and southern bluefin tuna, large ocean fish with dense red flesh eaten raw or seared and rare.",
    aka: ["yellowfin tuna", "southern bluefin tuna", "bluefin tuna", "sashimi tuna", "tuna steaks", "tuna steak"],
    body: `Two tunas are sold fresh in Australia. *Yellowfin tuna* is caught by longline off the east and west coasts and is available all year. *Southern bluefin tuna* is a larger, cold-water fish of the Southern Ocean; young fish are caught in the Great Australian Bight and fattened for several months in sea pens off Port Lincoln, and most of the product is exported to Japan. Southern bluefin was heavily overfished in the twentieth century; the catch is now set under an international quota, and the stock has been rebuilding.

## Character

Tuna are fast-swimming fish that keep their muscles warmer than the surrounding water, and their muscle is dense, dark red and rich in myoglobin. The flesh is firm and meaty, with little connective tissue and no flakes to speak of. Bluefin carries much more fat than yellowfin, especially in the belly, the *toro* of Japanese cookery. The flesh is moist raw but dries quickly as it cooks, and a tuna steak cooked through is dry and grey.

## A short history

Bluefin tuna have been caught in the Mediterranean since antiquity in great fixed nets set across their migration routes, the *almadraba* of southern Spain and the *tonnara* of Sicily and Sardinia, where the season ended in the *mattanza*, the killing of the trapped fish. Most of that catch was salted or preserved in oil, and tuna in oil remains a staple of Italian and Spanish cooking. In Japan the fatty belly, now the dearest part of the fish, was little valued until the twentieth century, when refrigeration and a postwar taste for richer food made *toro* prized. In Australia the southern bluefin was long caught for canning, at Eden and Port Lincoln among other places; after the quota cuts of the 1980s the Port Lincoln industry turned to fattening wild-caught young fish in pens for the Japanese sashimi market.

## Buying

Tuna is sold as loins, steaks and sashimi blocks. Fish to be eaten raw or rare is bought from a seller who sells it for that purpose, kept very cold and eaten within a day. The flesh should be bright and glossy; it browns on exposure to air. Allow about 150 g for each person. Tinned tuna is mostly imported skipjack and is a different ingredient.

## Cooking

Tuna is eaten raw as sashimi, poke or tartare, or seared quickly in a very hot pan or over coals, with the centre left raw or rare. Steaks are best cut at least 2.5 cm thick so that the outside can be browned without cooking the middle. A heavy pan of cast iron or carbon steel, which holds its heat when the cold fish goes in, sears tuna best. Tuna also takes well to marinades and to the Mediterranean practice of confit, cooking gently submerged in olive oil, which keeps it moist even when it is cooked through. The darker strip of muscle along the side is strong-flavoured and is usually trimmed.

## Safety

Tuna that has not been kept cold from the moment of catch can develop histamine, which causes scombroid poisoning, described under mackerel; cooking does not destroy it.`,
    sources: [{ work: "afns" }, MCGEE, { work: "tsuji" }],
    practice: [
      {
        name: "Seared tuna with sesame and soy",
        serves: 4,
        shows:
          "The sear and nothing more. A thick block browns in a very hot pan in under a minute a side, leaving a thin cooked band around a centre that is still raw.",
        ingredients: [
          "500 g tuna loin, sold for eating raw, cut into 2 blocks about 5 cm thick",
          "½ tsp salt",
          "2 tbsp sesame seeds",
          "1 tbsp vegetable oil",
          "2 tbsp soy sauce",
          "1 tbsp rice vinegar",
          "1 tsp sesame oil",
          "1 tsp ginger, finely grated",
          "1 spring onion, thinly sliced",
        ],
        steps: [
          "Mix the soy sauce, vinegar, sesame oil and ginger for the dressing.",
          "Pat the tuna dry, salt it on all sides and roll it in the sesame seeds, pressing them on.",
          "Heat a heavy cast-iron or carbon-steel pan over a high heat until it is very hot, add the oil and sear the tuna for 30 to 45 seconds on each side, until the seeds are golden and an opaque band 3 to 4 mm deep shows at the edges.",
          "Rest the tuna on a board for 2 minutes, then slice it 1 cm thick with a sharp knife. Spoon over the dressing and scatter with the spring onion.",
        ],
      },
      {
        name: "Tuna poached in olive oil",
        serves: 4,
        shows:
          "Tuna cooked through and still moist. Held in oil at a low, steady heat, the fish sets gently instead of drying, and it keeps in its oil for a day or two.",
        ingredients: [
          "600 g tuna steaks, 2.5 cm thick",
          "2 tsp salt",
          "500 ml olive oil",
          "3 cloves garlic, lightly crushed",
          "1 lemon, zest peeled in strips",
          "2 bay leaves",
          "1 tsp black peppercorns",
        ],
        steps: [
          "Salt the tuna and leave it in the refrigerator for 30 minutes. Pat it dry.",
          "In a saucepan just large enough to hold the tuna in one layer, warm the oil with the garlic, lemon zest, bay and peppercorns over a low heat to 70 °C.",
          "Slip in the tuna, which should be covered by the oil, and hold the oil at 65 to 70 °C, adjusting the heat, for 10 to 12 minutes, until the fish is opaque almost to the centre with a trace of pink.",
          "Lift the tuna out and serve it warm, or cool it in the oil and keep it covered by the oil in the refrigerator for up to 2 days. It is good flaked over white beans, potatoes or a salad, with some of the oil as the dressing.",
        ],
      },
    ],
    substitutes: [
      { slug: "kingfish", name: "Kingfish", note: "Paler and milder, for raw dishes" },
      { slug: "mackerel", name: "Spanish mackerel", note: "For cooked steaks" },
      { slug: "salmon", name: "Atlantic salmon", note: "Softer and oilier" },
    ],
    related: ["searing", "cooking-fish-through", "buying-fresh-fish", "mackerel"],
  },
  {
    slug: "shellfish",
    kind: "family",
    name: "Shellfish",
    summary: "The crustaceans and molluscs of the Australian table, from prawns and crabs to oysters, mussels, squid and octopus.",
    aka: ["shellfish"],
    body: `In the kitchen, shellfish is a broad name for the edible invertebrates of the sea and fresh water. Biologically they belong to two unrelated groups. The **crustaceans** have a jointed external skeleton that they moult as they grow: prawns, crabs, rock lobsters, bugs and the freshwater crayfish, marron and yabbies. The **molluscs** are soft-bodied animals, most of which make a shell: the bivalves (mussels, clams, oysters and scallops), whose two hinged shells close around the body, and the cephalopods, squid and octopus, whose shell has been reduced to an internal quill or lost. Cephalopods are not shellfish in the strict sense, but the trade and most cookery books place them here.

## How crustaceans cook

The flesh of crustaceans is mostly the muscle of the tail and claws, which is lean, fine-fibred and sweet, owing to its high content of free amino acids such as glycine. It sets at low temperatures and toughens quickly when overcooked, and once cooked it is not cooked again. Their shells contain a red-orange pigment, astaxanthin, bound to protein in a blue-grey complex; heat frees it, and the shells turn red as they cook. Crustaceans also carry active enzymes that soften and break down the flesh soon after death, so they are bought live, freshly cooked or frozen, and a raw crustacean that has been dead for long goes mushy.

A live crab, lobster or crayfish is killed before it is cooked. The RSPCA's advice is to chill the animal until it is insensible, in the freezer for about 45 minutes for a lobster or a large crab, without letting it freeze, and then to kill it at once by cutting quickly through its nerve centres, as by splitting a lobster lengthwise through the head. Sydney Fish Market also accepts dropping the chilled animal into a large pot of rapidly boiling water. The individual entries refer to this as chilling and killing.

## How molluscs cook

Bivalves are bought live, with shells closed or closing when tapped, and are cooked only until they open, when the muscle has just set. Mussels and clams are steamed in a little liquid; oysters are mostly eaten raw; scallops are seared briefly. The cephalopods are almost pure muscle with a great deal of collagen, and they follow a rule of their own: cooked very briefly at high heat they are tender, cooked a little longer they become rubbery, and only long, gentle cooking makes them tender again.

## Safety

Shellfish cause food poisoning more often than fish. Bivalves feed by filtering water, and can concentrate bacteria, viruses and the toxins of algal blooms; those sold commercially come from harvest areas monitored under state shellfish quality assurance programs, while shellfish gathered from unmonitored waters are a real risk, and cooking does not destroy algal toxins. FSANZ advises people who are pregnant, elderly or have weakened immunity to avoid raw seafood, oysters among it. Shellfish are kept very cold, live ones under a damp cloth rather than sealed in plastic or under water, and are cooked or eaten as soon as possible.

## Choosing among them

Within each group, one member stands in reasonably for another: one prawn for another of similar size, rock lobster for bugs, mussels for clams. The flavours differ more between groups than within them, and the individual entries give the closest substitutes.`,
    sources: [MCGEE, { work: "alexander" }, { work: "afns" }, { work: "fsanz" }],
    groups: [
      { title: "Prawns and crabs", members: ["prawns", "blue-swimmer-crab", "mud-crab"] },
      { title: "Lobsters, bugs and crayfish", members: ["rock-lobster", "moreton-bay-bug", "balmain-bug", "marron", "yabby"] },
      { title: "Bivalves", members: ["mussels", "clams", "oysters", "scallops"] },
      { title: "Squid and octopus", members: ["squid", "octopus"] },
    ],
    related: ["what-makes-fish-different", "buying-fresh-fish", "cleaning-mussels", "cleaning-squid", "food-safety-in-pregnancy"],
  },
  {
    slug: "prawns",
    kind: "ingredient",
    parent: "shellfish",
    name: "Prawns",
    summary: "The most widely eaten shellfish in Australia, caught wild and farmed in the north, and sold raw as green prawns or cooked.",
    aka: ["prawn", "green prawns", "raw prawns", "cooked prawns", "king prawns", "tiger prawns", "banana prawns", "school prawns", "shrimp"],
    body: `Several prawns are sold in Australia, each under its standard name. *King prawns*, eastern and western, are large, wild-caught and sweet. Among the *tiger prawns*, the *black tiger prawn* is the main farmed prawn, raised in ponds in Queensland and northern New South Wales, and the *brown tiger prawn* is caught wild in the north. *Banana prawns* are trawled in the Gulf of Carpentaria and other northern waters, and also farmed. *School prawns* are small, sweet prawns of the New South Wales estuaries. What Americans call shrimp are prawns.

## Character

Prawn meat is lean, sweet and firm, from the free amino acids that give all crustaceans their flavour. Larger prawns are meatier; small school prawns are often sweeter. The head holds the digestive gland, which carries much of the flavour and also the enzymes that soften the flesh and blacken the shell when a raw prawn is kept too long.

## A short history

Prawns are eaten wherever they are caught, and nearly every coastal cuisine has a way with them: the Spanish *gambas al ajillo*, sizzled in oil with garlic and chilli and brought to the table still bubbling; the Cantonese prawn dumpling, *har gow*; the prawn curries of Kerala and Goa; the dried prawns and fermented prawn pastes of South-East Asia. In Britain and Australia the prawn cocktail, cold prawns in a mayonnaise coloured with tomato sauce and served in a glass on shredded lettuce, was the smart first course of the 1960s and 1970s. In Australia a platter of cold cooked prawns, peeled at the table, is now as much a part of Christmas as the ham, and Sydney Fish Market stays open through the night before Christmas Eve to meet the demand.

## Buying

Most prawns are frozen at sea or on landing, and many sold on ice have been thawed, which the label often shows. Cooked prawns should be firm, with shells tight to the flesh and heads firmly attached. Green prawns should be translucent, without black heads or a smell of ammonia. Prawns are graded by the number to the kilogram, or to the pound on some imported packs, and an imported prawn's label shows its country of origin. About half the weight of a whole prawn is head and shell, so 1 kg of whole prawns gives about 500 g of meat. Prawns bought frozen in a block are thawed overnight in the refrigerator.

## Peeling and deveining

1. Twist off the head, keeping it for stock if it is wanted.
2. Peel the shell away from the underside, where the legs are, unwrapping it from around the body. Leave the last segment and the tail on if the prawn is to be held by it.
3. Run a small knife along the back to a depth of a few millimetres to expose the dark intestinal tract, and lift it out with the tip of the knife. Alternatively, pierce the back between two segments with a toothpick, hook the tract and draw it out whole.
4. Rinse the prawns briefly if there is grit, and pat them dry.

## Cooking

Raw prawns are called *green*. They are cooked briefly, by grilling, barbecuing, stir-frying, poaching or steaming, until the flesh has just turned from translucent to opaque and the body curls into a loose C; a tightly curled prawn is overcooked and tough. Cooked prawns are eaten cold and are not cooked again, so a hot dish starts from green prawns. The dark intestinal tract along the back is pulled out for appearance and to remove grit. The heads and shells make a rich stock or a flavoured oil. Prawns cooked in the shell keep more of their moisture and flavour than those peeled first.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    practice: [
      {
        name: "Garlic prawns",
        serves: 4,
        shows:
          "Green prawns cooked hot and fast. They go into oil already flavoured with garlic and are taken off the moment they turn opaque and curl loosely.",
        ingredients: [
          "500 g green king prawns, peeled and deveined, tails on",
          "½ tsp salt",
          "125 ml olive oil",
          "6 cloves garlic, thinly sliced",
          "½ tsp chilli flakes",
          "1 tbsp parsley, chopped",
          "bread, to serve",
        ],
        steps: [
          "Pat the prawns very dry and toss them with the salt.",
          "Warm the oil and garlic in a small heavy frying pan or a terracotta dish over a medium-low heat for 3 to 4 minutes, until the garlic sizzles and just begins to turn pale gold. Add the chilli flakes.",
          "Raise the heat to medium-high and add the prawns in one layer. Cook for 1 to 1½ minutes on each side, until they have just turned opaque and curled into a loose C.",
          "Scatter with the parsley and serve at once, in the pan, with bread for the oil.",
        ],
      },
      {
        name: "Poached prawns with Marie Rose sauce",
        serves: 4,
        shows:
          "Prawns for eating cold, cooked at home in place of those bought cooked. Poached gently in the shell and cooled at once, they are sweeter and more tender, and the loose curl shows when they are done.",
        ingredients: [
          "750 g green king prawns, in the shell",
          "3 l water",
          "2 tbsp salt",
          "1 lemon, halved",
          "1 bay leaf",
          "125 g mayonnaise",
          "2 tbsp tomato sauce",
          "1 tsp Worcestershire sauce",
          "1 tsp lemon juice",
          "Tabasco sauce, to taste",
          "1 baby cos lettuce, shredded",
        ],
        steps: [
          "Bring the water to the boil in a large saucepan with the salt, the lemon squeezed into it and the bay leaf. Have ready a bowl of iced water.",
          "Add the prawns, and when the water returns to a bare simmer, cook them for 2 to 3 minutes, until the shells are pink, the flesh is opaque and the bodies have curled into a loose C.",
          "Lift them straight into the iced water and leave them for 5 minutes. Drain, then peel and devein them as described above.",
          "Mix the mayonnaise, tomato sauce, Worcestershire sauce and lemon juice, and season with a few drops of Tabasco.",
          "Divide the lettuce among four glasses or bowls, set the prawns on top and spoon the sauce over.",
        ],
      },
    ],
    substitutes: [
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Richer, dearer" },
      { slug: "scallops", name: "Scallops", note: "Softer, for searing" },
      { slug: "yabby", name: "Yabbies", note: "Smaller, freshwater, sweet" },
    ],
    related: ["stir-frying", "grilling-and-barbecuing", "thawing", "fish-stock"],
  },
  {
    slug: "mussels",
    kind: "ingredient",
    parent: "shellfish",
    name: "Blue mussel",
    summary: "The farmed blue mussel of southern Australia, sold live, cheap and steamed open in minutes.",
    aka: ["mussels", "mussel", "black mussels", "blue mussels", "pot-ready mussels"],
    body: `Every commercial mussel grown in Australia is the blue mussel, often sold as the black mussel, a bivalve with a smooth, blue-black shell. It is farmed on ropes hung in sheltered water in Victoria's Port Phillip Bay, eastern Tasmania, South Australia, southern Western Australia and at Eden in southern New South Wales, and is available all year. The larger green-lipped mussel, sold frozen on the half shell, is imported from New Zealand.

## Character

The meat is orange to cream, soft and juicy, with a rich, sweet and briny flavour. A mussel attaches itself to ropes and rocks by a tuft of fibres, the *beard* or byssus, which is pulled out before cooking. Farmed mussels are cleaner than wild ones and seldom gritty, and their meat is a little under a third of their weight.

## Cooking

Mussels are steamed in a covered pot with a little liquid, such as wine with shallots and garlic for *moules marinière*, or tomato, chilli or coconut milk, over a high heat for three to five minutes until the shells open. They are taken out as they open, because the meat shrinks and toughens with further cooking, and the strained liquid becomes the sauce. They are also grilled on the half shell, baked, added to soups and paella, or pickled. How to sort, clean and cook them, and what to make of one that stays shut, is set out under cleaning mussels.

## Buying

Mussels are sold live, loose or in bags, and many are sold already scrubbed and debearded in sealed packs as *pot-ready*. Shells should be closed, or close when tapped. Loose mussels keep for a day or two in the refrigerator under a damp cloth; sealed packs are kept closed until their date.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "clams", name: "Clams", note: "Smaller, sweeter, in the same dishes" },
      { slug: "oysters", name: "Oysters", note: "For grilling on the half shell" },
    ],
    related: ["cleaning-mussels", "steaming", "deglaze", "shellfish"],
  },
  {
    slug: "clams",
    kind: "ingredient",
    parent: "shellfish",
    name: "Clams",
    summary: "Vongole and pipis, small Australian bivalves sold live, steamed open for pasta and stir-fries.",
    aka: ["clam", "vongole", "pipis", "pipi", "goolwa cockles", "cockles", "sand cockles"],
    body: `Two kinds of small bivalve are sold as clams in Australia. *Pipis* are wedge-shaped clams with smooth, pale shells, raked by hand from the surf beaches of New South Wales, Victoria and South Australia; those from the Coorong are sold as *Goolwa cockles*. *Vongole*, which the Fish Names Standard adopts as the standard name, after the Italian, are several species of small, ridged sand cockle gathered from tidal flats and estuary mouths along the southern coast.

## Character

The meat is small and firm, with a strong, briny flavour, and the shells release a good deal of salty liquid as they open. Pipis are larger and a little chewier than vongole. The meat is only a fifth to a third of the weight. Both live in sand and may carry grit unless they have been purged.

## Cooking

Clams are cooked as mussels are: in a covered pan over high heat with a little wine, garlic and chilli, for three or four minutes until they open, and taken off the heat at once, since they turn chewy if cooked longer. The cooking liquid is the base of *spaghetti alle vongole*, in which the pasta is finished in the clams' liquor. Pipis stir-fried with black bean sauce, or with XO sauce, are a classic of Cantonese and Australian Chinese cooking.

## Buying

Clams are sold live, and should be closed or close when tapped. Most are sold purged; unpurged clams are soaked for an hour or longer in cool water salted to about the strength of the sea, 30 to 35 grams to the litre, so that they expel their sand. They are kept cool and damp, under a wet cloth, and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "hazan" }, { work: "alexander" }],
    substitutes: [
      { slug: "mussels", name: "Mussels", note: "Larger, richer" },
      { slug: "prawns", name: "Prawns", note: "For pasta, with fish stock for the liquor" },
    ],
    related: ["cooking-pasta", "spaghetti", "stir-frying", "steaming"],
  },
  {
    slug: "oysters",
    kind: "ingredient",
    parent: "shellfish",
    name: "Oysters",
    summary: "Sydney rock and Pacific oysters, farmed in Australian estuaries and eaten above all raw from the half shell.",
    aka: ["oyster", "sydney rock oysters", "sydney rock oyster", "pacific oysters", "pacific oyster", "rock oysters", "angasi oysters", "natural oysters"],
    body: `Two oysters account for nearly all of the Australian harvest. The *Sydney rock oyster* is a native species farmed in estuaries from south-east Queensland to the far south coast of New South Wales, an industry that dates from the late nineteenth century and is the oldest form of aquaculture in Australia. The *Pacific oyster*, introduced from Japan to Tasmania in the 1940s, is farmed in Tasmania and South Australia, where Coffin Bay oysters come from, and in a few New South Wales estuaries. The native flat oyster, the *angasi*, is farmed in small quantities and is scarce and dear.

## Character

Sydney rock oysters are smaller, with a dense, creamy texture and an intense, mineral flavour that lingers. Pacific oysters grow faster and larger, with a deeper cup, a milder and creamier flavour and a frilled, black-edged mantle. The flavour of any oyster reflects the water it grew in, chiefly its salinity, and oysters from different estuaries taste distinctly different. An oyster that is spawning becomes soft, milky and less pleasant. Pacific oysters are in their best condition from autumn to early spring and at their poorest in January and February; Sydney rock oysters are most plentiful from September to March, though some prefer their leaner, flintier flavour in winter.

## A short history

Oysters were eaten in great numbers by the Aboriginal peoples of the New South Wales coast, and the shell middens they left, some of them very large, lined the estuaries in which the Sydney rock oyster grows. Colonial Sydney burnt those middens to make lime for mortar, and through the nineteenth century the wild beds were dredged until they were exhausted; oyster farming began on the rivers of New South Wales as the beds failed. In Europe, the Romans farmed oysters in coastal lakes, and in nineteenth-century London and New York oysters were cheap enough to be sold from street stalls before pollution and overfishing ruined the beds. Oysters Rockefeller, baked under a green sauce, were first served at Antoine's in New Orleans in 1889, and are the best known of the dishes of cooked oysters.

## Buying

Oysters are sold live in the shell, by the dozen, or opened on the half shell. A live oyster is heavy for its size, its shell closed tight, and smells of the sea. Live oysters in the shell keep for several days in the refrigerator, cup side down and covered with a damp cloth; Sydney rock oysters survive out of water longer than Pacifics. Opened oysters are best eaten the day they are shucked, and those opened and rinsed in advance have lost their liquor and much of their flavour. Half a dozen makes a first course for one person. Disease has affected both species, Pacific Oyster Mortality Syndrome and the parasitic QX disease among them, and supply varies with it. Raw oysters carry the risks described under shellfish.

## The oyster knife

An oyster knife has a short, stiff, blunt-edged blade, often with a guard between blade and handle, made to be twisted into the hinge of the shell without bending or snapping. It does one job, but no other tool does that job safely: a kitchen knife breaks or slips, and a screwdriver crushes the shell into the meat. A household that opens oysters more than once a year should have one. The oyster is held in a folded tea towel, or in a cut-resistant glove, since the knife slipping from the hinge is the usual cause of injury.

## Shucking an oyster

1. Scrub the shells under cold water if they are muddy.
2. Hold the oyster in a folded tea towel, cup side down, so that the flatter shell is uppermost and the hinge, the pointed end, faces the hand holding the knife.
3. Work the tip of the knife into the gap at the hinge and twist it firmly, as a key is turned, until the hinge pops.
4. Slide the blade along the inside of the top shell to cut through the muscle that holds it, keeping the blade against the shell so as not to cut the oyster. Lift the top shell away.
5. Slide the knife under the oyster to cut it free of the bottom shell, keeping the shell level so that the liquor stays in it. Pick out any fragments of shell with the tip of the knife.

## Serving and cooking

Oysters are best eaten raw and freshly opened, *natural*, with nothing or a little lemon or a mignonette of vinegar and shallot. If cooked, they need only a minute's heat: grilled on the half shell with a topping, as in oysters Kilpatrick with bacon and Worcestershire sauce, poached in their liquor, or crumbed and fried. A cooked oyster is done when its edges begin to curl.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }, { work: "fsanz" }],
    practice: [
      {
        name: "Oysters with mignonette",
        serves: 4,
        shows: "The oyster raw, opened at the last moment so that it keeps its liquor, with a sharp dressing that sets off its salt without masking it.",
        ingredients: [
          "24 oysters in the shell",
          "60 ml red wine vinegar",
          "1 shallot, very finely chopped",
          "½ tsp black pepper, coarsely ground",
          "crushed ice, to serve",
        ],
        steps: [
          "Mix the vinegar, shallot and pepper at least 30 minutes ahead, so that the shallot softens.",
          "Shuck the oysters as described above, keeping them level so that none of the liquor is lost.",
          "Set them on a platter of crushed ice and spoon about half a teaspoon of the mignonette onto each. Serve at once.",
        ],
      },
      {
        name: "Oysters Kilpatrick",
        serves: 4,
        shows: "How little heat an oyster needs. Under the grill the bacon crisps in the time it takes the oyster to warm through and its edges to curl.",
        ingredients: ["24 oysters in the shell", "3 rashers bacon, finely diced", "2 tbsp Worcestershire sauce", "500 g rock salt"],
        steps: [
          "Fry the bacon in a dry frying pan over a medium heat for 5 to 6 minutes, until just crisp, and drain it on paper towels.",
          "Heat the oven grill on high. Spread the rock salt on a tray to hold the shells steady.",
          "Shuck the oysters and set them on the salt. Put a few drops of Worcestershire sauce on each and top with the bacon.",
          "Grill about 10 cm below the element for 2 to 3 minutes, until the bacon sizzles and the edges of the oysters just begin to curl. Serve at once.",
        ],
      },
    ],
    substitutes: [
      { slug: "clams", name: "Clams", note: "For cooked dishes, smaller" },
      { slug: "scallops", name: "Scallops", note: "For cooked dishes" },
    ],
    related: ["shellfish", "vinegars", "bacon", "food-safety-in-pregnancy"],
  },
  {
    slug: "scallops",
    kind: "ingredient",
    parent: "shellfish",
    name: "Scallops",
    summary: "The sweet adductor muscle of a swimming bivalve, sold roe on from Tasmania and Victoria and roe off from Queensland and Western Australia.",
    aka: ["scallop", "scallop meat", "tasmanian scallops", "commercial scallops", "saucer scallops", "queensland scallops", "scallops on the half shell"],
    body: `Scallops swim by clapping their shells together, and the part eaten is chiefly the large muscle that closes them, the *adductor*, with or without the crescent of roe beside it. Two are sold in Australia. The *commercial scallop*, often called the Tasmanian scallop, is wild-caught chiefly off Tasmania and Victoria, with smaller catches in New South Wales and South Australia, and is sold with its orange roe attached. The *saucer scallop*, trawled off Queensland and Western Australia, has a larger, smoother shell and is sold with the roe removed.

## Character

Scallop meat is white to cream, sweet and tender, owing to its high content of glycogen and free amino acids, and becomes firm and stringy if overcooked. Saucer scallops are a little firmer and whiter. The roe is softer, with a stronger, richer flavour, and is eaten in Europe and Australia but usually removed in North America.

## A short history

The scallop shell is the emblem of St James, whose shrine at Santiago de Compostela in Galicia drew pilgrims from across medieval Europe, and pilgrims wore the shell as their badge; the French name of the scallop, *coquille Saint-Jacques*, comes from it, and the classical French dish of that name is scallops baked in their shells under a sauce. In Tasmania the scallop pie, scallops in a curried cream sauce under pastry, is a dish of the island's bakeries.

## Cooking

Scallops are cooked very briefly, most often seared in a hot pan for about a minute on each side, until a brown crust has formed and the centre is still translucent. They must be thoroughly dry, and the pan not crowded, for them to brown rather than stew. On the half shell they are grilled or steamed with butter, ginger or a sauce. Very fresh scallops are eaten raw, sliced thin. The small tough side muscle that attached the meat to the shell is pulled off before cooking. A heavy pan of cast iron, carbon steel or thick stainless steel, which holds its heat when a dozen cold scallops go in, gives the best crust; a thin pan cools and the scallops stew.

## Buying

Scallops are sold as loose meat, on the half shell and frozen. Fresh scallop meat is translucent, slightly sticky and sweet-smelling. Scallops sitting in milky liquid have usually been soaked, which adds weight and prevents browning. Wild commercial scallops come chiefly from September to December, under seasons each fishery sets year by year, and saucer scallops from January to October; at other times much of the supply is frozen.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    practice: [
      {
        name: "Seared scallops with brown butter and lemon",
        serves: 2,
        shows:
          "The sear in its shortest form. Dry scallops in a very hot pan form a deep brown crust in about a minute, while the centre stays translucent and sweet.",
        ingredients: [
          "12 scallops, roe on, side muscle removed",
          "¼ tsp salt",
          "1 tbsp vegetable oil",
          "30 g butter",
          "1 tbsp lemon juice",
          "1 tbsp parsley, chopped",
        ],
        steps: [
          "Lay the scallops on paper towels, cover with more and leave them in the refrigerator for 15 minutes to dry.",
          "Heat a heavy frying pan over a high heat until very hot, then add the oil. Salt the scallops and lay them in the pan one at a time, in a clockwise ring, so that the order is remembered.",
          "Leave them untouched for about a minute, until a deep brown crust has formed underneath. Turn them in the same order and cook for 30 to 60 seconds more; the sides should be opaque and the centre still translucent. Lift them onto warm plates.",
          "Lower the heat to medium, add the butter and let it foam until it smells nutty and the solids turn light brown. Add the lemon juice and parsley and spoon it over the scallops.",
        ],
      },
      {
        name: "Scallops steamed on the shell with black beans",
        serves: 4,
        shows:
          "Gentle, moist heat for the same muscle. Steamed on the half shell, the scallops cook in 3 or 4 minutes and are judged by the change to opaque, with no crust to read.",
        ingredients: [
          "12 scallops on the half shell",
          "1 tbsp fermented black beans, rinsed and chopped",
          "1 clove garlic, finely chopped",
          "1 tsp ginger, finely grated",
          "1 tsp Shaoxing wine",
          "1 tbsp light soy sauce",
          "2 spring onions, finely sliced",
          "2 tbsp vegetable oil",
        ],
        steps: [
          "Loosen each scallop on its shell and pull off the side muscle. Mix the black beans, garlic, ginger and wine, and spoon a little onto each scallop.",
          "Set the shells in a bamboo steamer or on a plate in a steamer over a wok of boiling water, cover and steam over a high heat for 3 to 4 minutes, until the scallops have just turned opaque.",
          "Lift out the shells, spoon a little soy sauce over each and scatter with the spring onions.",
          "Heat the oil in a small pan until it just smokes and spoon it over the spring onions, which will sizzle. Serve at once.",
        ],
      },
    ],
    substitutes: [
      { slug: "prawns", name: "Prawns", note: "Firmer, for searing" },
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Sweet, firmer" },
    ],
    related: ["searing", "browning", "maillard-reaction"],
  },
  {
    slug: "squid",
    kind: "ingredient",
    parent: "shellfish",
    name: "Squid",
    summary: "Southern calamari and the cheaper Gould's squid, cephalopods with a white tube of flesh that is cooked either very fast or very slowly.",
    aka: ["calamari", "southern calamari", "squid tubes", "squid tube", "calamari rings", "arrow squid", "gould's squid"],
    body: `Squid are cephalopods, molluscs whose shell has shrunk to a thin, transparent internal *quill*. The body is a tapering tube, the *mantle* or hood, with a fin on either side, and the head carries the eyes, the beak, eight arms and two longer tentacles. Two species are commonly sold in Australia. *Southern calamari* is an inshore squid of the southern coast, caught mostly in South Australia by jigging at night; in Australian markets *calamari* properly means this squid and its close relatives, though menus use the word for any squid. *Gould's squid*, also sold as *arrow squid*, is jigged mainly in Bass Strait and off western Victoria and is cheaper. Much frozen squid, including most calamari rings, is imported and of other species.

## Character

Squid flesh is almost pure muscle, white, lean and mildly sweet, reinforced by layers of collagen that run in different directions and covered by a thin, mottled skin. Southern calamari is the more tender of the two; Gould's squid is firmer and can be tougher if it is badly handled. Cleaned squid yields about four-fifths of its weight as flesh. The ink sac yields a black ink used to colour and flavour pasta and rice.

## Cooking

Cooked very briefly at high heat, for a minute or two until it has just turned opaque, squid is tender. A few minutes more and the collagen contracts, and the flesh becomes tough and rubbery; it softens again only when it has been simmered gently for 45 minutes to an hour or more. Squid is therefore cooked very fast, as in salt and pepper squid, grilled calamari and stir-fries, or very slowly, braised or stewed in tomato and wine or stuffed, and never for times in between. Scoring the inner surface of the opened tube in a crosshatch makes the pieces curl and cook evenly. Very fresh calamari is eaten raw.

## Buying

Squid is sold whole, as cleaned tubes and as rings. Fresh whole squid has bright, unbroken skin with visible pigment spots, firm flesh and a clean sea smell; the skin darkens and dulls with age. A whole squid is cleaned in a minute or two and gives better flesh than ready-cut rings. Gould's squid is most plentiful from February to May; calamari is caught all year.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "octopus", name: "Octopus", note: "For slow dishes" },
      { name: "Cuttlefish", note: "Thicker and sweeter, cooked the same ways" },
      { slug: "prawns", name: "Prawns", note: "For a stir-fry" },
    ],
    related: ["cleaning-squid", "deep-frying", "stir-frying", "braising"],
  },
  {
    slug: "octopus",
    kind: "ingredient",
    parent: "shellfish",
    name: "Octopus",
    summary: "An eight-armed cephalopod with dense, gelatinous flesh, fished in Western Australia and Tasmania and cooked long or tenderised first.",
    aka: ["baby octopus", "western rock octopus", "pale octopus", "fremantle octopus", "octopus tentacles"],
    body: `Without any shell at all, the octopus is a muscular body and eight arms lined with suckers. Two Australian fisheries supply most of the local catch. The Western Australian fishery traps octopus along the south-west coast, the source of what is sold as *Fremantle octopus*, and has been certified by the Marine Stewardship Council since 2019. Tasmania's fishery, in Bass Strait, takes the smaller *pale octopus*. *Baby octopus*, cleaned and often marinated, is mostly imported and of other species.

## Character

Octopus flesh is dense, purplish under the skin and white within, with a sweet, rich flavour. It contains a great deal of collagen, more than squid, and is tough unless it is either cooked very briefly in small pieces or cooked long enough for the collagen to soften. Cooks have long tenderised it first, by beating it on rocks or, now, by freezing and thawing it, which damages the muscle fibres; frozen octopus is not inferior to fresh.

## Cooking

A whole octopus is simmered gently in a covered pot with no added water or very little, since it releases its own liquid, for 45 minutes to an hour and a half according to size, until a skewer slides easily into the thickest part of an arm. It is then cooled in its liquid, cut up and dressed, or grilled over high heat to char the outside, as in Greece and Spain. Braised in red wine or tomato it becomes a stew. Baby octopus can be marinated and grilled quickly in a few minutes.

## Buying

Octopus is sold whole, fresh or frozen, and as cleaned and pre-cooked arms; much Western Australian octopus is tenderised and par-cooked before sale. It should smell of the sea. A whole octopus loses roughly half its weight in cooking.`,
    sources: [MCGEE, { work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "squid", name: "Squid", note: "For long braises or quick grilling" },
      { name: "Cuttlefish", note: "Thicker, sweeter" },
    ],
    related: ["braising", "grilling-and-barbecuing", "freezing", "thawing"],
  },
  {
    slug: "blue-swimmer-crab",
    kind: "ingredient",
    parent: "shellfish",
    name: "Blue swimmer crab",
    summary: "A blue-shelled swimming crab of Australian bays, with sweet, delicate meat, sold cooked or raw and at its best in the warmer months.",
    aka: ["blue swimmer crabs", "blue swimmer", "blue manna crab", "sand crab", "blue crab"],
    body: `Sandy and muddy bays and estuaries around most of the Australian coast are home to the blue swimmer crab, the males a bright mottled blue and the females duller and greener. Its last pair of legs is flattened into paddles. About half the commercial catch comes from southern Queensland, where it is called the *sand crab*, and most of the rest from New South Wales, South Australia and Western Australia, where it is the *blue manna crab*. It is caught in traps, nets and dillies, and is a favourite of recreational crabbers.

## Character

The meat is white, sweet, delicate and slightly nutty, with a soft, moist texture; the claw meat is firmer than that of the body. A crab averages about 300 grams, and the yield of meat is about a third of its weight.

## A short history

The blue swimmer has been eaten on Australian coasts for as long as people have lived beside the bays, and catching it with a drop net from a jetty or a scoop net in the shallows at night is a long-standing summer pastime; Mandurah, south of Perth, holds a festival for it each year. Its nearest counterpart elsewhere is the blue crab of the Chesapeake Bay, a related swimming crab, which is boiled or steamed with spices and picked at the table in Maryland or made into crab cakes. In South-East Asia the swimming crabs of the region go into curries, soups and the crab omelettes of Thai street cooking.

## Buying

Blue swimmers are sold cooked or raw, and seldom live, since they die quickly out of water. A good crab is heavy for its size, and cooked crabs should smell sweet. Picked crab meat is sold fresh or frozen. Allow one or two crabs for each person if they are to be picked at the table, or about 75 g of picked meat for a pasta or salad. Females carrying eggs are protected, and in Queensland the taking of any female is prohibited. Supply is greatest from November to April.

## Picking a crab

The tools are those of any kitchen: a heavy knife, a skewer or a small fork, and the back of a heavy knife, a rolling pin or a nutcracker for the claws. Crab crackers and mallets sold for the purpose do nothing these do not.

1. Turn the cooked crab on its back and lift off the *apron*, the flap on the underside, with a thumb.
2. Hold the body and pull off the top shell. Keep any yellow-brown *mustard* in it, which is rich and well flavoured, if it is wanted.
3. Pull away the grey, feathery gills on each side of the body and the small stomach sac behind the mouth, and discard them. Rinse the body briefly.
4. Cut the body in half down the middle, then cut each half between the legs into two or three pieces, which opens the chambers of meat.
5. Pick out the meat from each chamber with a skewer. Crack the claws with the back of a heavy knife and draw out the meat in one piece if possible.
6. Run the picked meat between the fingers to find any fragments of shell.

## Cooking

A live crab is first chilled and killed, as described under shellfish. Whole crabs are steamed or boiled in well-salted water until the shell is bright orange. Sydney Fish Market gives eight minutes for each 500 g of crab up to a kilogram, counted from when the water returns to the boil, so a blue swimmer of 250 to 300 g needs about four to five minutes. Halved or quartered raw crabs are stir-fried with chilli, ginger and garlic or added to pasta and curries. Cooked crabs are picked for their meat, which goes into salads, omelettes, pasta and sandwiches and is only gently warmed, never cooked again. The shells make a good stock or bisque.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    practice: [
      {
        name: "Boiled blue swimmer crabs",
        serves: 4,
        shows:
          "Cooking a crab by its weight. Each crab goes into well-salted boiling water for a time set by its size, comes out as the shell turns bright orange, and is picked when cool.",
        ingredients: ["8 raw blue swimmer crabs, about 300 g each", "5 l water", "150 g salt", "2 lemons, cut into wedges", "125 g mayonnaise"],
        steps: [
          "If the crabs are alive, chill and kill them as described under shellfish. Scrub the shells under cold water.",
          "Bring the water and salt to a rolling boil in a large pot. Have ready a bowl of iced water.",
          "Add four crabs, and when the water returns to the boil, cook them for 5 minutes, until the shells are bright orange. Lift them into the iced water for a few minutes to stop the cooking. Bring the water back to the boil and cook the rest.",
          "Drain the crabs and pick them as described above, or serve them whole for each person to pick, with the lemon, the mayonnaise and a bowl for the shells.",
        ],
      },
      {
        name: "Crab linguine with chilli and lemon",
        serves: 4,
        shows: "Cooked crab meat is warmed, never cooked again. It goes into the pasta off the heat, where the hot linguine warms it without toughening it.",
        ingredients: [
          "400 g linguine",
          "1 tbsp salt",
          "250 g picked crab meat",
          "60 ml olive oil",
          "2 cloves garlic, thinly sliced",
          "1 long red chilli, finely chopped",
          "1 lemon, zested and juiced",
          "15 g parsley, chopped",
        ],
        steps: [
          "Boil the linguine in a large pot of water with the salt until al dente, following the time on the packet. Keep a cup of the cooking water.",
          "Meanwhile warm the oil, garlic and chilli in a wide frying pan over a low heat for 2 to 3 minutes, until the garlic is soft but not coloured. Add the lemon zest.",
          "Drain the pasta and toss it in the pan with 60 ml of the cooking water over the heat for 30 seconds.",
          "Take the pan off the heat, add the crab, the lemon juice and the parsley and toss until the crab is warmed through, adding a little more of the water if the pasta is dry. Taste for salt and serve at once.",
        ],
      },
    ],
    substitutes: [
      { slug: "mud-crab", name: "Mud crab", note: "Richer, with much larger claws" },
      { slug: "balmain-bug", name: "Balmain bug", note: "Firmer, tail meat only" },
      { slug: "prawns", name: "Prawns", note: "For pasta and salads" },
    ],
    months: [11, 12, 1, 2, 3, 4],
    related: ["boiling-and-simmering", "steaming", "fish-stock", "shellfish"],
  },
  {
    slug: "mud-crab",
    kind: "ingredient",
    parent: "shellfish",
    name: "Mud crab",
    summary: "A large, heavy-clawed crab of tropical mangroves, sold live and prized for its rich, sweet claw meat.",
    aka: ["mud crabs", "muddies", "muddy", "mangrove crab", "giant mud crab"],
    body: `In the mangroves and muddy estuaries of the north, from New South Wales around Queensland and the Northern Territory to Shark Bay, lives the mud crab, caught in pots and dillies mostly in Queensland and the Territory. The common species, the giant mud crab, is dark olive-green; a smaller *orange mud crab* is caught in the north. Both have two massive claws, strong enough to break a finger.

## Character

The meat is sweet, rich and moist, with a stronger flavour than the blue swimmer, and the best of it is in the claws, whose meat is dense and firm. Crabs are commonly 500 grams to a kilogram, and the yield of meat is about a quarter of the weight.

## Cooking

A mud crab is chilled and killed, as described under shellfish, and then steamed or boiled, by Sydney Fish Market's rule eight minutes for each 500 g up to a kilogram and five minutes for each further 500 g, so that a 1.5 kg crab takes about 20 minutes, or cut into pieces raw for the wok, as in Singapore chilli crab or crab with black pepper. The claws are cracked before cooking so that the sauce reaches the meat, and the pieces may be part-cooked by steaming before they go into the wok. Cooked whole and served cold, a mud crab needs nothing more than mayonnaise or melted butter.

## Buying

Mud crabs are sold live, with their claws tied, and survive several days out of water if kept cool and damp. A dead uncooked mud crab is not bought. A good crab is heavy for its size; one that has recently moulted, with a thin, flexible shell, is light and watery. Queensland prohibits the taking of females, and every state sets a minimum size. Supply in Queensland and New South Wales is greatest from January to April, and in the Northern Territory from May to August.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    practice: [
      {
        name: "Chilli mud crab",
        serves: 2,
        shows:
          "A crab cut up raw for the wok. The cracked pieces cook in their sauce, which reaches the meat through the cracks, and the shells turning red throughout show when the crab is done.",
        ingredients: [
          "1 live mud crab, about 1.2 kg",
          "2 tbsp vegetable oil",
          "4 cloves garlic, finely chopped",
          "1 tbsp ginger, finely grated",
          "3 long red chillies, finely chopped",
          "125 ml tomato sauce",
          "2 tbsp sweet chilli sauce",
          "1 tbsp light soy sauce",
          "1 tbsp caster sugar",
          "1 tbsp rice vinegar",
          "250 ml water",
          "1 tsp cornflour",
          "1 egg, beaten",
          "2 spring onions, sliced",
        ],
        steps: [
          "Chill and kill the crab as described under shellfish.",
          "Scrub the crab. Lift off the apron and the top shell, pull away the gills and the stomach sac, and rinse. Cut the body into quarters, twist off the claws and crack each one firmly with the back of a heavy knife, without shattering it.",
          "Heat the oil in a wok over a medium-high heat and fry the garlic, ginger and chillies for a minute, until fragrant.",
          "Add the crab and toss it for 2 minutes. Add the tomato sauce, sweet chilli sauce, soy sauce, sugar, vinegar and all but a tablespoon of the water. Bring to the boil, cover and simmer for 10 to 12 minutes, turning the pieces once or twice, until the shells are red throughout and the meat in the thickest claw is opaque.",
          "Mix the cornflour with the remaining water, stir it into the sauce and simmer until it thickens. Take the wok off the heat, pour in the egg in a thin stream and stir gently so that it sets in ribbons. Scatter with the spring onions.",
        ],
      },
    ],
    substitutes: [
      { slug: "blue-swimmer-crab", name: "Blue swimmer crab", note: "Lighter, less meat in the claws" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Sweeter, no claws" },
    ],
    months: [1, 2, 3, 4],
    related: ["steaming", "stir-frying", "wok", "shellfish"],
  },
  {
    slug: "moreton-bay-bug",
    kind: "ingredient",
    parent: "shellfish",
    name: "Moreton Bay bug",
    summary: "A flat, shovel-nosed slipper lobster of northern waters, with a sweet, firm tail of meat.",
    aka: ["moreton bay bugs", "bay bugs", "bay lobster", "slipper lobster"],
    body: `Named for the bay off Brisbane, the Moreton Bay bug is a slipper lobster: a crustacean with a broad, flattened head, short flat antennae like a shovel, and no claws. It lives on muddy and sandy bottoms from northern New South Wales around the north to Shark Bay, and is caught as a bycatch of the prawn and scallop trawls, mostly between Cairns and Bundaberg. Compared with its southern relative the Balmain bug, it is heavier and more compact, with a narrower head and eyes at its outer edges.

## Character

All the meat is in the tail, which is white, firm and sweet, with more flavour than rock lobster and less than the Balmain bug. A bug averages about 250 grams, and the yield of meat is about 30 per cent, less in large bugs, whose heads are bigger.

## Cooking

Bugs are cooked as rock lobster is, but more quickly. Raw bugs are halved lengthwise and grilled or barbecued flesh side up with garlic butter, or the tail meat is taken out and pan-fried, stir-fried or added to pasta, soups and curries, which its firmness survives. Whole bugs are steamed or poached for a few minutes. Cooked bugs are served cold, in salads or on a seafood platter, and are not cooked again. Overcooked bug is tough and dry.

## Buying

Bugs are sold whole, raw or cooked, sometimes live, and as frozen tails and meat. Raw bugs should be very fresh or frozen, because the meat softens quickly after death, and the shell should be intact without blackening at the joints. Supply depends on the northern prawn fisheries and is greatest in autumn.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "balmain-bug", name: "Balmain bug", note: "Stronger in flavour" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, dearer" },
      { slug: "prawns", name: "King prawns", note: "Softer, cheaper" },
    ],
    months: [3, 4, 5],
    related: ["grilling-and-barbecuing", "butter", "steaming", "rock-lobster"],
  },
  {
    slug: "balmain-bug",
    kind: "ingredient",
    parent: "shellfish",
    name: "Balmain bug",
    summary: "The southern slipper lobster, wider and flatter but lighter than the Moreton Bay bug, with a firm, strongly flavoured tail.",
    aka: ["balmain bugs", "southern bay lobster", "shovelnose lobster"],
    body: `The Balmain bug takes its name from the Sydney suburb and is the slipper lobster of the southern half of the continent, found from south of Fraser Island around to Geraldton. Most are caught off New South Wales as a bycatch of the fish and prawn trawls. Its shell is wider and flatter than the Moreton Bay bug's, with a scalloped edge and the eyes set close to the centre of the head, but it is the lighter of the two, averaging about 120 grams.

## Character

The tail meat is white, dense and firm, with a stronger, more pronounced flavour than that of the Moreton Bay bug, which some cooks prefer and others find too strong. The yield of meat is again about 30 per cent.

## Cooking

It is cooked in the same ways as the Moreton Bay bug: halved and grilled or barbecued with butter, the tail meat taken out and pan-fried or added to curries and soups, or steamed or poached briefly whole and served cold. It is not cooked a second time.

## Buying

Balmain bugs are sold whole, raw or cooked and occasionally live, and frozen as tails or meat. Raw bugs that have been dead for more than a day or two lose quality quickly and are better bought frozen. Supply is greatest in January and February.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Milder and sweeter" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, dearer" },
      { slug: "prawns", name: "King prawns", note: "Cheaper, softer" },
    ],
    months: [1, 2],
    related: ["grilling-and-barbecuing", "steaming", "moreton-bay-bug", "butter"],
  },
  {
    slug: "rock-lobster",
    kind: "ingredient",
    parent: "shellfish",
    name: "Rock lobster",
    summary: "The spiny, clawless lobster of Australian reefs, southern, eastern and western, with a sweet, rich tail and legs.",
    aka: ["crayfish", "cray", "lobster", "lobster tails", "southern rock lobster", "western rock lobster", "eastern rock lobster"],
    body: `Australia's lobsters are spiny or rock lobsters, with long, spiny antennae and no large claws, unlike the clawed lobster of the North Atlantic, and they are widely called *crayfish* or *crays*. Three temperate species are fished. The *southern rock lobster*, red, comes chiefly from South Australia, with Tasmania, Victoria and the south of Western Australia. The *western rock lobster* is caught in pots on the Western Australian coast between Shark Bay and Cape Leeuwin; in 2000 its fishery became the first in the world to be certified by the Marine Stewardship Council. The *eastern rock lobster*, greenish-black and the largest, is caught in a small fishery off New South Wales. The tropical *ornate rock lobster* is taken by divers in Torres Strait. Most of the catch is exported live to Asia.

## Character

The meat of the tail is white, sweet, rich and moist, and the legs and body of the southern rock lobster hold sweet meat as well. The yield is about a third of the whole weight. The flesh toughens and becomes leathery when overcooked, and since it goes on cooking in its shell after it leaves the heat, it is better taken off a little early.

## A short history

The lobsters of French and English cookery are the clawed lobsters of the North Atlantic, and the classical dishes were made for them: lobster *thermidor*, the meat returned to the shell in a mustard-flavoured cream sauce and browned, is named for *Thermidor*, a play by Victorien Sardou staged in Paris in 1891, and lobster *à l'américaine* is cooked in pieces in the shell with tomato, brandy and wine. Australian cooks adapted these to the rock lobster, which has the sweeter tail but no claws. In Australia rock lobster was long a local food, sold cooked from fish shops on the southern coast; as the export trade grew, first in frozen tails to the United States and then in live lobsters to China and elsewhere in Asia, the price at home rose until it became a dish for celebrations.

## Buying

Rock lobster is sold live, cooked whole, and as frozen raw tails, commonly at 500 grams to a little over a kilogram. A cooked lobster should have its tail curled tightly under, a sign that it was alive when it went into the pot. A lobster of about 1 kg serves two. Prices rise sharply before Christmas and the Lunar New Year. Each state's fishery has its own seasons and closures.

## Equipment

A pot large enough to hold the lobster submerged in plenty of water, a heavy chef's knife for splitting it, and strong kitchen shears for cutting along the underside of the tail are all that is needed. A lobster is split lengthwise by setting it belly down, placing the point of the knife at the centre of the head and bringing the blade down firmly through the head and then the tail; the dark intestinal tract along the tail and the stomach sac behind the eyes are removed. Lobster picks and crackers are of more use for clawed lobsters than for rock lobster, whose legs yield to the fingers and the handle of a teaspoon.

## Cooking

A live rock lobster is chilled and killed, as described under shellfish, then boiled or steamed: in boiling, well-salted water a lobster of about a kilogram takes about thirteen minutes from when the water returns to the boil, as Sydney Fish Market gives it, until the shell is red and the tail meat just opaque. It may instead be split raw and grilled or barbecued, flesh side up with butter, until just opaque. Cold, cooked lobster is served with mayonnaise; hot, with butter sauces or as thermidor. The shells and head make an excellent stock or bisque.`,
    sources: [{ work: "afns" }, { work: "larousse" }, { work: "alexander" }],
    practice: [
      {
        name: "Grilled rock lobster with herb butter",
        serves: 2,
        shows:
          "The lobster split raw and cooked by direct heat. The flesh is basted with butter and taken off as it turns opaque, a little before it seems done, since it goes on cooking in the shell.",
        ingredients: [
          "1 live southern rock lobster, about 1 kg",
          "60 g butter, softened",
          "1 clove garlic, crushed",
          "1 tbsp parsley, finely chopped",
          "1 tsp tarragon, finely chopped",
          "½ lemon, zested and juiced",
          "¼ tsp salt",
        ],
        steps: [
          "Chill and kill the lobster as described under shellfish.",
          "Mix the butter with the garlic, parsley, tarragon, lemon zest and juice and the salt.",
          "Split the lobster lengthwise as described above and remove the intestinal tract and the stomach sac. Heat the oven grill on high.",
          "Lay the halves flesh side up on a tray and spread them with half the butter. Grill about 10 cm below the element for 8 to 10 minutes, spooning the melted butter over the flesh halfway, until the tail meat has just turned opaque throughout.",
          "Serve with the rest of the butter melted over the top.",
        ],
      },
      {
        name: "Cold rock lobster with mayonnaise",
        serves: 2,
        shows:
          "Boiling a whole lobster by its weight and serving it cold, the oldest and plainest way, in which nothing hides whether the tail meat was taken off at the right moment.",
        ingredients: ["1 live southern rock lobster, about 1 kg", "5 l water", "150 g salt", "125 g mayonnaise", "1 lemon, cut into wedges"],
        steps: [
          "Chill and kill the lobster as described under shellfish.",
          "Bring the water and salt to a rolling boil in a large pot. Lower in the lobster, and when the water returns to the boil, cook it for 13 minutes, until the shell is bright red.",
          "Lift it out and let it cool on a tray, then refrigerate it for at least 2 hours.",
          "Split it lengthwise, remove the intestinal tract and the stomach sac, and crack the legs. Serve with the mayonnaise and lemon.",
        ],
      },
    ],
    substitutes: [
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Smaller, a fraction of the price" },
      { slug: "marron", name: "Marron", note: "Freshwater, very sweet" },
      { slug: "prawns", name: "King prawns", note: "For a cheaper dish" },
    ],
    related: ["boiling-and-simmering", "grilling-and-barbecuing", "mayonnaise-and-aioli", "fish-stock", "shellfish"],
  },
  {
    slug: "marron",
    kind: "ingredient",
    parent: "shellfish",
    name: "Marron",
    summary: "A large freshwater crayfish native to south-western Western Australia, farmed and prized for its sweet, delicate meat.",
    aka: ["smooth marron"],
    body: `Among the largest freshwater crayfish in the world, marron are native to the rivers of south-western Western Australia. They are farmed in ponds and dams in Western Australia and on Kangaroo Island in South Australia. A recreational fishery for wild marron in Western Australia is tightly controlled, and the *hairy marron* of the Margaret River is a separate, critically endangered species.

## Character

Marron have a dark shell, brown-black to blue, which turns red when cooked, and two large claws. The meat is white, sweet, delicate and firm, with a clean flavour often compared to rock lobster, and the claw meat is particularly sweet. Farmed marron are commonly sold at 150 to 250 grams, and the yield of meat is about 40 per cent, a higher share than most crustaceans give.

## Cooking

Marron are chilled and killed, as described under shellfish, then boiled or steamed for a few minutes, until the shell turns red, or halved and grilled or barbecued with butter. Overcooked marron is tough. They are served warm or cold, simply, with butter, lemon or mayonnaise.

## Buying

Marron are sold live, cooked or frozen, and farmed marron are available all year. Live marron are kept in a cool, ventilated container on damp paper and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "yabby", name: "Yabbies", note: "Smaller, similar flavour" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, from the sea" },
    ],
    related: ["boiling-and-simmering", "grilling-and-barbecuing", "yabby", "butter"],
  },
  {
    slug: "yabby",
    kind: "ingredient",
    parent: "shellfish",
    name: "Yabby",
    summary: "A small freshwater crayfish of inland dams and rivers, wild and farmed, with sweet meat in its tail and claws.",
    aka: ["yabbies", "yabbie", "gilgie", "freshwater crayfish"],
    body: `Farm dams, rivers and swamps across inland south-eastern Australia hold the yabby, a small freshwater crayfish that has been carried to Western Australia and elsewhere. Its name comes from Wemba Wemba, an Aboriginal language of western Victoria. Yabbies are caught wild in New South Wales, Victoria and South Australia, mostly from October to March, and farmed in those states and in Western Australia, where a related native crayfish is called the *gilgie*.

## Character

The shell varies from blue-black to brown or green and turns red when cooked. The meat, in the tail and the claws, is white, sweet and delicate. Most yabbies sold weigh under 70 grams and give about a quarter of their weight as meat, so a good many are needed for a meal.

## Cooking

Yabbies from dams are often kept for a day in clean fresh water so that they purge their gut, which can otherwise taste of mud. They are chilled and killed, as described under shellfish, then boiled or steamed for a few minutes until red, cooled and peeled, and the dark intestinal tract is pulled from the tail. The meat is served cold with mayonnaise, in salads, or warmed briefly in butter. The shells make a fine stock.

## Buying

Yabbies are sold live or cooked, and farmed yabbies are available all year. Live yabbies are kept cool and damp in a ventilated container and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "marron", name: "Marron", note: "Larger, dearer" },
      { slug: "prawns", name: "Prawns", note: "From the sea, easier to find" },
    ],
    related: ["boiling-and-simmering", "mayonnaise-and-aioli", "marron", "shellfish"],
  },
];
