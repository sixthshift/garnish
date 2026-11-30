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

Fish muscle differs from the meat of land animals in ways that govern all of its cooking. Its fibres are short and arranged in thin sheets, the *myotomes*, separated by delicate layers of connective tissue; these are the flakes into which cooked fish falls. The connective tissue is collagen of a kind that dissolves at a much lower temperature than that of beef or lamb, and a fish carries little of it, because water supports its body. Its muscle proteins are also adapted to cold water and begin to coagulate at lower temperatures. The result is that fish cooks through in minutes, is never tough for want of long cooking, and passes quickly from moist to dry. The flesh turns from translucent to opaque as it sets, and most fish are judged done when the centre has just turned opaque and the flakes begin to separate under gentle pressure.

## How fish differ

**Firm white fish** have lean, dense flesh in large flakes that holds together when it is turned in a pan, threaded on a skewer or simmered in a curry. Snapper, barramundi, ling, blue-eye trevalla and coral trout belong here. They are the most adaptable group and suit nearly every method.

**Delicate white fish** are equally lean but have finer flakes and thinner fillets, which break easily and overcook in moments. Flathead, whiting and John Dory are the common examples. They are best pan-fried briefly, battered or crumbed and fried, steamed, or cooked whole on the bone, which protects the flesh.

**Flat fish**, the flounders and soles, swim on one side and carry both eyes on the upper surface. Their fillets are thin and fine-textured, and they are most often cooked whole, grilled or pan-fried in butter.

**Oily fish** store fat in their flesh rather than in the liver, as lean fish do, and have a richer flavour, darker or more coloured flesh and more tolerance of high heat. Atlantic salmon and ocean trout, farmed in Tasmanian sea cages, are the most familiar; mackerel and sardines are smaller, stronger in flavour and cheaper. Their fat oxidises readily, so they spoil faster than white fish and are best bought and eaten fresh.

**Meaty fish** such as tuna and yellowtail kingfish are large, fast-swimming fish with dense, deeply coloured muscle. They are eaten raw as sashimi, seared and left rare at the centre, or cut into steaks, and they dry out quickly if cooked through.

## Names

Many Australian fish once went by different names in different states, and one name often covered several species. The Australian Fish Names Standard, AS 5300, sets a single standard name for each species sold, and this library uses those names, with the others given as alternatives. Some long-established trade names remain in use for the farmed product, such as ocean trout for sea-farmed rainbow trout. Unpackaged seafood sold at retail must be labelled with its country of origin, and the label is the readiest way to tell local fish from imported.

## Choosing among them

A recipe written for one fish can almost always be made with another from the same group. Where a recipe names a fish that is unavailable or out of season, the fishmonger's best choice of the day from the same group is usually the better buy. Moving between groups changes the dish: an oily fish will make a richer and stronger curry than a white one, and a delicate fillet will fall apart in a stew that a firm one would survive. The individual entries below give each fish's substitutes.`,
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
    summary: "A pink-skinned sea bream of southern and eastern Australian waters, with sweet, moist white flesh, prized cooked whole.",
    aka: ["snapper fillets", "snapper fillet", "pink snapper", "squire", "red bream", "whole snapper"],
    body: `Snapper is among the most esteemed table fish in Australia, and one of the few sold whole as often as filleted. It is a sea bream, related to the yellowfin and black bream of the estuaries, and is caught wild from southern Queensland around the southern coast to central Western Australia, including Bass Strait and Tasmania. It is not farmed in Australia, and some is imported from New Zealand.

## Character

The skin is pink to reddish with fine blue spots, and large old fish develop a bony hump on the head. Small snapper are sold as *squire* or *red bream*. The flesh is white, lean and moist, with a mild, sweet flavour and medium-sized flakes that hold together well. The skin is edible and crisps well in a pan.

## Cooking

A whole snapper of about a kilogram is one of the best fish to bake, barbecue or steam on the bone, which keeps the flesh moist; the skin is scored at the thickest part so that the heat reaches the centre evenly. Fillets are pan-fried skin side down until the skin is crisp, then turned briefly. The flesh is firm enough for curries and soups, and very fresh snapper is eaten raw. The head and frame make an excellent fish stock.

## Buying

Snapper is sold whole, from plate-sized fish of 500 to 800 grams to fish of several kilograms, and as fillets, skin on or off. Plate-sized fish often cost more by weight. A whole fish should have bright, clear eyes, red gills and a clean sea smell. Some regional snapper stocks, notably in South Australia's gulfs, have been heavily depleted and closed to fishing in recent years, and Western Australian and eastern stocks are managed under catch limits.`,
    sources: [{ work: "afns" }, { work: "alexander" }, MCGEE],
    substitutes: [
      { slug: "barramundi", name: "Barramundi", note: "Softer, milder flesh" },
      { slug: "coral-trout", name: "Coral trout", note: "Firmer, and dearer" },
      { slug: "john-dory", name: "John Dory", note: "Finer flakes, thinner fillets" },
    ],
    related: ["buying-fresh-fish", "filleting-a-round-fish", "cooking-fish-through", "fish-stock"],
  },
  {
    slug: "flathead",
    kind: "ingredient",
    parent: "fish",
    name: "Flathead",
    summary: "A family of bottom-dwelling fish with broad, flattened heads, whose sweet, fine white fillets are a staple of fish and chips.",
    aka: ["flathead fillets", "flathead fillet", "dusky flathead", "tiger flathead", "sand flathead", "southern sand flathead"],
    body: `Flathead is the name of a family of fish that lie half-buried on sandy and muddy bottoms, with a broad, flattened head and eyes on top. Several species are sold in Australia under standard names. *Dusky flathead*, the largest, comes from the estuaries of New South Wales and southern Queensland. *Tiger flathead*, the main commercial species, is trawled on the continental shelf off south-eastern Australia and Tasmania. *Southern sand flathead* is a smaller fish of the bays of Victoria and southern New South Wales, much caught by recreational fishers.

## Character

The flesh is white, lean and slightly sweet, with fine flakes and few bones, and it is somewhat drier than snapper. Fillets are long and fairly thin, tapering to the tail, and often show a dark line of blood along the centre that does not affect the flavour.

## Cooking

Flathead is the classic fish for battering or crumbing and deep-frying, and for fish and chips in Victoria and New South Wales; the coating protects the thin fillets from drying out. It is also pan-fried, steamed or baked in a parcel. Because the fillets are lean and thin they overcook quickly and are best cooked fast. Small whole fish can be grilled or barbecued.

## Buying

Flathead is sold mostly as skinless fillets, and whole fish are usually headed because the head is large and bony. Whole fish should be handled with care: the spines on the head and gill covers are sharp and can cause a painful wound.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "whiting", name: "Whiting", note: "Finer and sweeter" },
      { slug: "ling", name: "Ling", note: "Firmer, in thicker pieces" },
      { slug: "john-dory", name: "John Dory", note: "Dearer, with a finer texture" },
    ],
    related: ["deep-frying", "shallow-frying", "cooking-fish-through"],
  },
  {
    slug: "barramundi",
    kind: "ingredient",
    parent: "fish",
    name: "Barramundi",
    summary: "A large perch of northern Australia, wild and widely farmed, with mild, moist white flesh in big flakes.",
    aka: ["barra", "barramundi fillets", "barramundi fillet", "asian sea bass", "giant perch"],
    body: `Barramundi is a large predatory perch of tropical northern Australia and south-east Asia, found in rivers, estuaries and coastal waters from the Pilbara to southern Queensland. The name comes from an Aboriginal language of central Queensland. It is caught wild, chiefly in the Northern Territory, Queensland and Western Australia, and is farmed in all those states and in New South Wales and South Australia, in sea cages, ponds and tanks. Most fish are born male and change to female as they grow larger.

## Character

The flesh is white, moist and mild, with large, soft to medium flakes and low to medium oil content. Wild fish from the sea or estuaries have a clean flavour; fish raised or caught in still fresh water sometimes have an earthy, muddy taste, caused by compounds produced by algae in the water. The skin is thick and crisps well.

## Cooking

Barramundi suits almost every method. Fillets are pan-fried skin side down until the skin is crisp and then turned for a moment; the flesh is firm enough for curries, stir-fries and the barbecue. Plate-sized farmed fish are steamed or baked whole. A traditional northern method wraps the fish in paperbark or banana leaf and cooks it over coals.

## Buying

Farmed barramundi is sold whole at about 400 to 600 grams, a size suited to one person, and as fillets cut from fish of two to five kilograms. Wild fish are larger and are sold as thick fillets. Imported barramundi, mostly farmed in south-east Asia, is also widely sold, and the country-of-origin label distinguishes it. Nile perch, a related African fish, may not legally be sold as barramundi.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "snapper", name: "Snapper", note: "Sweeter, slightly firmer" },
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Thicker, denser fillets" },
      { slug: "coral-trout", name: "Coral trout", note: "Firmer and finer" },
    ],
    related: ["cooking-fish-through", "en-papillote", "grilling-and-barbecuing"],
  },
  {
    slug: "ling",
    kind: "ingredient",
    parent: "fish",
    name: "Ling",
    summary: "Pink ling and rock ling, eel-like fish of southern waters sold as thick, boneless white fillets that hold together in any method.",
    aka: ["pink ling", "rock ling", "rockling", "ling fillets", "ling fillet", "kingklip"],
    body: `Ling is the name for two related fish of southern Australian waters, long and eel-like in shape, which live near the bottom on the continental shelf and slope. *Pink ling*, the more common, is trawled and longlined from southern Western Australia around to central New South Wales, including Bass Strait and Tasmania. *Rock ling* is caught in smaller quantities along the south-east coast and is the fish sold in Melbourne as *rockling*; in Sydney pink ling is the more usual. Neither is related to the ling of the North Atlantic.

## Character

The flesh is white, lean and dense, with large flakes and almost no bones once filleted. It is mild in flavour and markedly firm, so that it does not break up when stirred, skewered or simmered. It is one of the most forgiving white fish to cook.

## Cooking

Ling suits methods that would break a more delicate fillet: curries, soups and stews, kebabs, fish pies and fish cakes. It is also pan-fried, roasted, battered for fish and chips, and grilled. Its firmness makes it a good choice for a cook new to fish, since it can be turned and moved without falling apart.

## Buying

Ling is rarely sold whole, because the skin carries a thick coating of slime, and is almost always sold as skinless, boneless fillets. These are thick at the head end and taper towards the tail; for even cooking the thick and thin portions may be cooked separately or the tail folded under.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Moister and richer" },
      { slug: "flathead", name: "Flathead", note: "Finer and less firm" },
      { slug: "barramundi", name: "Barramundi", note: "Softer" },
    ],
    related: ["cooking-fish-through", "soups", "deep-frying"],
  },
  {
    slug: "blue-eye-trevalla",
    kind: "ingredient",
    parent: "fish",
    name: "Blue-eye Trevalla",
    summary: "A deep-water fish of southern Australia sold as thick, moist white fillets with large flakes and a mild flavour.",
    aka: ["blue-eye", "blue eye", "blue eye trevalla", "blue-eye cod", "deep sea trevalla", "trevalla"],
    body: `Blue-eye trevalla is a large fish of the continental slope, living in deep water off southern Australia from New South Wales to Western Australia, including Tasmania, and is caught by longline and trawl. Despite its name it is not one of the trevallies; it belongs to the family of the warehous and trevallas. Its large eyes, adapted to the dim light of deep water, have a blue sheen, from which it takes its name.

## Character

The flesh is white, moist and dense, with large flakes, few bones and a mild, slightly sweet flavour. It carries more fat than most white fish, which keeps it moist and makes it more tolerant of a little overcooking. It is one of the most consistent fish in the shop.

## Cooking

Thick blue-eye fillets are cut into portions and pan-roasted: seared on one face in a hot pan, then finished in the oven or turned and cooked gently, which suits their thickness. The flesh is firm enough to grill, barbecue, steam, poach or add to curries and soups, and it is a favourite of restaurant kitchens for that reason.

## Buying

Blue-eye is sold almost entirely as skinless, boneless fillets or cutlets from fish of several kilograms, rarely whole. The fillets are thick and even, which makes them easy to portion. As a slow-growing deep-water fish it is managed under quotas in the Commonwealth fisheries, and it is relatively expensive.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "ling", name: "Ling", note: "Leaner and firmer" },
      { slug: "barramundi", name: "Barramundi", note: "Softer and milder" },
      { slug: "snapper", name: "Snapper", note: "Thinner fillets" },
    ],
    related: ["cooking-fish-through", "searing", "roasting"],
  },
  {
    slug: "john-dory",
    kind: "ingredient",
    parent: "fish",
    name: "John Dory",
    summary: "A thin, deep-bodied fish marked with a dark spot on each side, with fine, sweet white flesh that is among the most prized in Australia.",
    aka: ["john dory fillets", "john dory fillet", "st peter's fish"],
    body: `John Dory is found in temperate seas around much of the world, and in Australia is caught chiefly by trawl off New South Wales and Victoria, with smaller catches in Tasmania, South Australia and Western Australia. Its body is tall and very thin, with a large mouth that it shoots forward to take small fish, and a dark spot ringed in pale on each flank. The French call it *Saint-Pierre*, from the legend that the spot is the thumbprint of the apostle Peter.

## Character

The flesh is white, lean and moist, with a fine texture, small flakes and a mild, slightly sweet flavour. Each side yields a thin fillet that divides naturally into three sections along its seams. The head and frame are large, so the yield of flesh is low, which partly accounts for its price.

## Cooking

John Dory is cooked simply and quickly: pan-fried in butter, steamed, poached or baked whole. The fillets are thin and overcook easily, and are usually cooked skin side down and barely turned. In French cookery it is a classic fish for poaching in white wine and serving with a butter sauce. The frames make a fine, clear stock.

## Buying and related fish

It is sold whole, usually at 500 grams to 1.5 kilograms, and as skin-on fillets. *Mirror dory* and *silver dory* are cheaper relatives with similar flesh, and are reasonable substitutes. The name *dory* alone is not reliable: imported basa, a farmed Asian catfish, has been sold as "Pacific dory", and the name has no standing under the Fish Names Standard.`,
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
    summary: "Small, slender sand-dwelling fish of Australian coasts, King George above all, with delicate, sweet white flesh.",
    aka: ["king george whiting", "sand whiting", "school whiting", "whiting fillets", "whiting fillet"],
    body: `The Australian whitings are slender fish of sandy shallows, bays and estuaries, unrelated to the whiting of the North Atlantic. Three are commonly sold. *King George whiting*, the largest and most prized, is caught along the southern coast and above all in South Australia. *Sand whiting* is caught on the east coast, chiefly in southern Queensland and New South Wales. *School whiting* is a smaller fish, caught mostly in eastern Bass Strait and on the south-east coast, and is cheaper.

## Character

Whiting has fine, white, moist flesh with a delicate, sweet flavour, which King George whiting has in the highest degree. The flakes are small and the fillets thin and fragile. Fine pin bones run along the fillets and are hard to remove entirely.

## Cooking

Whiting needs very little cooking. Fillets are dusted with flour and pan-fried in butter for a minute or two a side, or coated in a light batter or crumb and fried, a South Australian tradition for King George whiting. Small whole fish and school whiting are fried whole, or butterflied and fried, and the soft bones of the smallest can be eaten. It is also steamed. Strong sauces overwhelm it, and butter, lemon and a little parsley are its usual accompaniments.

## Buying

King George whiting is sold whole at 300 grams to over a kilogram and as butterflied or skin-on fillets; sand whiting is usually smaller, around 300 grams. School whiting is sold whole, at up to 200 grams, and much of the catch is frozen. The flesh deteriorates quickly and is best cooked the day it is bought.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "flathead", name: "Flathead", note: "Firmer, a little drier" },
      { slug: "flounder", name: "Flounder", note: "Similarly fine, cooked whole" },
      { slug: "john-dory", name: "John Dory", note: "Larger fillets, dearer" },
    ],
    related: ["shallow-frying", "pin-bones", "cooking-fish-through"],
  },
  {
    slug: "coral-trout",
    kind: "ingredient",
    parent: "fish",
    name: "Coral Trout",
    summary: "A red, blue-spotted grouper of the tropical reefs, with firm, moist and very fine white flesh.",
    aka: ["coral trout fillets", "coral trout fillet", "leopard coral trout"],
    body: `Coral trout is the name under which several closely related groupers of the tropical reefs are sold, the most common being the common coral trout of the Great Barrier Reef. They are caught wild by line on reefs from northern New South Wales around the north to Western Australia, chiefly off Queensland. The fish are red to orange with fine blue spots. A large share of the Queensland catch is exported live to Asian markets, where the fish commands a high price.

## Character

The flesh is white, firm and moist, with fine flakes, few bones and a mild, clean, sweet flavour. It is regarded as one of the best eating fish of the north and is priced accordingly. The skin is thick and is often removed.

## Cooking

Coral trout is ideal cooked whole: steamed in the Cantonese manner with ginger, spring onion and soy, or baked or barbecued. Fillets are pan-fried, grilled, or poached, and the firm flesh also suits curries and is eaten raw. Its delicacy recommends simple treatment.

## Buying and safety

It is sold whole, commonly at 500 grams to 4 kilograms, and as skinless fillets; imported fish from south-east Asia and the Pacific is also sold. Large reef predators can accumulate ciguatoxins from the reef food chain, and coral trout is among the fish occasionally implicated in ciguatera poisoning; the risk rises with the size of the fish, and those sold commercially are generally of moderate size.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "snapper", name: "Snapper", note: "Softer, coarser flakes" },
      { slug: "barramundi", name: "Barramundi", note: "Softer and milder" },
      { slug: "blue-eye-trevalla", name: "Blue-eye trevalla", note: "Richer, larger flakes" },
    ],
    related: ["steaming", "cooking-fish-through", "buying-fresh-fish"],
  },
  {
    slug: "flounder",
    kind: "ingredient",
    parent: "fish",
    name: "Flounder",
    summary: "Flat fish of southern Australian bays, with both eyes on one side and thin, delicate fillets, usually cooked whole.",
    aka: ["flounders", "greenback flounder", "whole flounder"],
    body: `Flounders are flat fish: as each grows from its larva, one eye migrates across the head, and the adult lies on the sea floor on its blind side with both eyes facing upward. The upper side is brown or olive and mottled to match the sand; the underside is white. The species most sold in Australia is the *greenback flounder*, caught in the bays and estuaries of Tasmania, Victoria and South Australia, and the *large-toothed flounder* on the east coast. Soles are a separate family of flat fish, with a more elongated shape; a little is caught locally and much is imported.

## Character

Flounder flesh is white, lean and fine, with a delicate, sweet flavour. A flat fish yields four thin fillets, two from each side, and there are few bones once these are removed.

## Cooking

Flounder is most often cooked whole, on the bone, which gives it more flavour and protects the thin flesh. A plate-sized fish is grilled or baked with butter, or pan-fried in butter and served with lemon, as in the French *meunière*, in which the fish is floured, fried in butter and finished with browned butter, lemon and parsley. It cooks in a few minutes a side. The flesh near the backbone is the last to turn opaque, and a knife slipped along the bone shows when it is done. Fillets are steamed, poached or fried.

## Buying

Flounder is usually sold whole, at 300 to 600 grams. The upper surface should be bright, the flesh firm, and the underside clean and white.`,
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
    name: "Atlantic Salmon",
    summary: "Salmon farmed in sea cages in Tasmania, a rich, oily fish with orange-pink flesh, the most widely eaten fish in Australia.",
    aka: ["salmon", "salmon fillets", "salmon fillet", "tasmanian salmon", "salmon portions", "salmon steaks"],
    body: `The salmon sold fresh in Australia is Atlantic salmon, a fish of the North Atlantic that has been farmed in Tasmania since the mid-1980s. Young fish are raised in freshwater hatcheries and grown on in sea cages in the south-east of the state and in Macquarie Harbour on the west coast, and are harvested at three to six kilograms. Australia has no native salmon. The fish sold as *Australian salmon* is an unrelated wild fish of southern coasts, with darker, stronger flesh.

## Character

The flesh is orange-pink, rich and oily, moist and medium-firm, with large flakes. Its colour comes from carotenoid pigments, astaxanthin chiefly, which wild salmon obtain from crustaceans and farmed salmon from their feed. Its high fat content makes it tolerant of high heat and of a little overcooking, and gives it a pronounced flavour.

## Cooking

Salmon is pan-fried skin side down until the skin is crisp and then briefly turned, roasted, poached, steamed or barbecued. Many cooks serve it with the centre still slightly translucent, at which stage it is moist and silky; cooked through, it becomes drier and the white albumin seeps out and sets on the surface. It is cured as gravlax, cold- and hot-smoked, and eaten raw as sashimi when bought for the purpose.

## Buying and the industry

It is sold whole, as sides, as skin-on or skinless portions, and as cutlets, and is available all year. Good fillets are bright, firm and moist, without brown marks or pooling water. Fish to be eaten raw should be bought as sashimi grade. The environmental effects of salmon farming in Tasmania, in particular on the endangered Maugean skate of Macquarie Harbour, are a matter of continuing public dispute.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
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
    name: "Rainbow Trout",
    summary: "Rainbow trout grown in sea cages and sold as ocean trout, with rich, deep orange flesh much like salmon.",
    aka: ["ocean trout", "ocean trout fillets", "ocean trout fillet", "rainbow trout", "trout", "steelhead"],
    body: `Ocean trout is the trade name under which rainbow trout raised in sea water is sold; the standard name of the species is *rainbow trout*. The fish is native to the Pacific coast of North America and was introduced to Australian rivers in the 1890s. Freshwater trout are farmed in New South Wales, Victoria and Tasmania and harvested small, at about half a kilogram to a kilogram. Ocean trout are grown on in sea cages, chiefly in Tasmania, to two and a half to three and a half kilograms.

## Character

Sea-farmed trout has firm, moist, oily flesh of a deeper orange than salmon, with a rich flavour and a slightly finer texture. Freshwater trout is much smaller, paler and more delicate, with a mild flavour and many fine bones, and it behaves in the kitchen more like a white fish.

## Cooking

Ocean trout is cooked as salmon is: pan-fried with the skin crisp, roasted, poached, barbecued, left slightly translucent at the centre, or cured, smoked or served raw. A whole side baked and served cold is a traditional dish for a summer table. Its roe, bright orange and large-grained, is sold separately. Freshwater trout is cooked whole, pan-fried in butter or grilled, and hot-smoked trout is widely sold.

## Buying

Ocean trout is sold as sides, fillets and portions, available all year, and also whole, gilled and gutted. Freshwater trout is sold whole, fresh or smoked.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "salmon", name: "Atlantic salmon", note: "Interchangeable in nearly every dish" },
      { slug: "kingfish", name: "Kingfish", note: "For raw dishes" },
    ],
    related: ["cooking-fish-through", "pin-bones", "curing"],
  },
  {
    slug: "kingfish",
    kind: "ingredient",
    parent: "fish",
    name: "Yellowtail Kingfish",
    summary: "A large, fast-swimming fish of temperate waters, wild and farmed in South Australia, with firm, pale flesh much used raw.",
    aka: ["kingfish", "kingie", "hiramasa", "yellowtail", "kingfish fillets", "kingfish fillet"],
    body: `Yellowtail kingfish is a powerful, streamlined fish of the jack family, silver-blue above with a yellow tail and a yellow stripe along the flank. It is caught wild off New South Wales, southern Queensland and south-western Western Australia, and is a celebrated sport fish. Since the early 2000s it has also been farmed in sea cages in Spencer Gulf, South Australia, and much of the kingfish sold is farmed. In Japan the same species is *hiramasa*, a name used for the farmed product.

## Character

The flesh is pale pink to white, firm and moderately oily, with a clean, rich flavour that strengthens in larger fish. Farmed fish, harvested at three to five kilograms, are more consistent and milder than large wild fish, whose flesh can be coarse. A band of darker, stronger-tasting muscle runs along the lateral line and is often trimmed for raw dishes.

## Cooking

Kingfish is best known raw, as sashimi, in crudo dressed with citrus and oil, or as ceviche. Cooked, it is seared or grilled to medium, cut into steaks, or roasted on the bone; it dries out if cooked through. Cutlets and the collar suit the barbecue.

## Buying

It is sold whole, as fillets and as portions. For eating raw, sashimi-grade fish is bought from a supplier who sells it as such, kept very cold and eaten the same day. The flesh should be bright and translucent.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "tuna", name: "Tuna", note: "Meatier, for raw and seared dishes" },
      { slug: "salmon", name: "Atlantic salmon", note: "Richer and softer" },
      { slug: "snapper", name: "Snapper", note: "Leaner, for ceviche" },
    ],
    related: ["ceviche", "cooking-fish-through", "buying-fresh-fish"],
  },
  {
    slug: "mackerel",
    kind: "ingredient",
    parent: "fish",
    name: "Mackerel",
    summary: "Spanish mackerel of the tropics, sold as firm cutlets, and the small blue mackerel of southern waters, both oily and full-flavoured.",
    aka: ["spanish mackerel", "blue mackerel", "slimy mackerel", "mackerel fillets", "mackerel cutlets", "narrow-barred spanish mackerel"],
    body: `Two quite different mackerels are sold in Australia. *Spanish mackerel*, standard name *narrow-barred Spanish mackerel*, is a large, fast fish of tropical and subtropical waters, caught by line off Queensland, the Northern Territory and northern Western Australia and commonly weighing several kilograms. *Blue mackerel*, long known as *slimy mackerel*, is a small schooling fish of temperate waters, caught around the southern half of the continent, much of it by purse seine, and long used chiefly as bait.

## Character

Spanish mackerel has firm, rather dry, pale flesh with a pronounced flavour and moderate to high oil content. Blue mackerel is oilier and stronger, with darker flesh, large flakes and few bones, and its flavour is that of the European mackerel. Both are rich in omega-3 fatty acids. Oily fish of this kind spoil faster than white fish because their fat oxidises, and mishandled mackerel, like tuna, can develop histamine and cause scombroid poisoning; they should be kept very cold and eaten fresh. Large Spanish mackerel, like other big predators of tropical reefs, are among the fish most often implicated in ciguatera poisoning in Queensland, and Queensland Health advises against eating very large fish.

## Cooking

Spanish mackerel cutlets are grilled, barbecued or pan-fried, and the flesh suits curries; in northern Australia it is a common fish for the barbecue. Blue mackerel is grilled whole or as fillets under a hot grill or over coals, where the skin blisters and the fat bastes the flesh. Its strength takes well to acid, mustard and spice, and it is excellent pickled, cured or hot-smoked. Wrapping it in foil keeps it from drying out on the barbecue.

## Buying and sustainability

Spanish mackerel is sold as skinned cutlets and steaks. Blue mackerel is sold whole, at 200 to 700 grams, because its flesh darkens quickly once cut; it is cheap and is regarded as an under-used and sustainably fished species.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "sardine", name: "Sardines", note: "Smaller, as strong" },
      { slug: "tuna", name: "Tuna", note: "For Spanish mackerel cutlets" },
      { slug: "salmon", name: "Atlantic salmon", note: "Milder and softer" },
    ],
    related: ["grilling-under-the-oven-grill", "quick-pickles", "curing", "buying-fresh-fish"],
  },
  {
    slug: "sardine",
    kind: "ingredient",
    parent: "fish",
    name: "Australian Sardine",
    summary: "A small, oily schooling fish of southern waters, also called pilchard, cheap and strong-flavoured, best grilled whole.",
    aka: ["sardine", "sardines", "pilchard", "pilchards", "fresh sardines", "mulies"],
    body: `The Australian sardine is a small, silvery schooling fish of temperate waters, caught from southern Queensland around the southern coast to Western Australia. Older books and fishers call it *pilchard*, and in Western Australia *mulies*. The South Australian sardine fishery, centred on Spencer Gulf, lands more fish by weight than any other single-species fishery in Australia, and much of its catch is used to feed the southern bluefin tuna ranched off Port Lincoln.

## Character

Sardines have soft, dark, oily flesh with a strong, rich flavour, and are high in omega-3 fatty acids. Their bones are small and soft, and in small fish can be eaten. Like other oily fish they spoil quickly and are best cooked the day they are bought.

## Cooking

Sardines are grilled or barbecued whole over high heat, which crisps the skin; this is the classic Mediterranean treatment. They are also butterflied, the head and backbone pulled out and the fish opened flat, then crumbed and fried or stuffed and baked. They take well to acid, and are marinated in vinegar or citrus, or pickled. The fish need not be scaled, as the scales rub off easily under running water.

## Buying

Fresh sardines are sold whole or butterflied. They should be stiff, bright and silvery, with clear eyes and no smell beyond the sea; limp fish with dull or bloodied eyes are old. Tinned sardines, often of other species and imported, are a different product with soft, cooked bones.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "mackerel", name: "Blue mackerel", note: "Larger, as strong" },
      { name: "Garfish", note: "Milder, also cooked whole" },
    ],
    related: ["grilling-and-barbecuing", "quick-pickles", "buying-fresh-fish"],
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

Tuna are warm-bodied, fast-swimming fish whose muscle is dense, dark red and rich in myoglobin. The flesh is firm and meaty, with little connective tissue and no flakes to speak of. Bluefin carries much more fat than yellowfin, especially in the belly, the *toro* of Japanese cookery. The flesh is moist raw but dries quickly as it cooks, and a tuna steak cooked through is dry and grey.

## Cooking

Tuna is eaten raw as sashimi, poke or tartare, or seared quickly in a very hot pan or over coals, with the centre left raw or rare. Steaks are best cut at least 2.5 cm thick so that the outside can be browned without cooking the middle. Tuna also takes well to marinades and to the Mediterranean practice of confit, cooking gently submerged in olive oil. The darker strip of muscle along the side is strong-flavoured and is usually trimmed.

## Buying

Tuna is sold as loins, steaks and sashimi blocks. Fish to be eaten raw or rare should be bought as sashimi grade, kept very cold and eaten within a day. The flesh should be bright and glossy; it browns on exposure to air. Mishandled tuna can develop histamine and cause scombroid poisoning. Tinned tuna is mostly imported skipjack and is a different ingredient.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "kingfish", name: "Kingfish", note: "Paler and milder, for raw dishes" },
      { slug: "mackerel", name: "Spanish mackerel", note: "For cooked steaks" },
      { slug: "salmon", name: "Atlantic salmon", note: "Softer and oilier" },
    ],
    related: ["searing", "cooking-fish-through", "buying-fresh-fish"],
  },
  {
    slug: "shellfish",
    kind: "family",
    name: "Shellfish",
    summary: "The crustaceans and molluscs of the Australian table, from prawns and crabs to oysters, mussels, squid and octopus.",
    aka: ["shellfish"],
    body: `In the kitchen, shellfish is a broad name for the edible invertebrates of the sea and fresh water. Biologically they belong to two unrelated groups. The **crustaceans** have a jointed external skeleton that they moult as they grow: prawns, crabs, rock lobsters, bugs and the freshwater crayfish, marron and yabbies. The **molluscs** are soft-bodied animals, most of which make a shell: the bivalves (mussels, clams, oysters and scallops), whose two hinged shells close around the body, and the cephalopods, squid and octopus, whose shell has been reduced to an internal quill or lost. Cephalopods are not shellfish in the strict sense, but the trade and most cookery books place them here.

## How crustaceans cook

The flesh of crustaceans is mostly the muscle of the tail and claws, which is lean, fine-fibred and sweet, owing to its high content of free amino acids such as glycine. It sets at low temperatures and toughens quickly when overcooked. Their shells contain a red-orange pigment, astaxanthin, bound to protein in a blue-grey complex; heat releases it, which is why the shells turn red as they cook. Crustaceans also carry active enzymes that begin to soften and break down the flesh soon after death, so they are bought live, freshly cooked or frozen, and a raw crustacean that has been dead for long goes mushy.

## How molluscs cook

Bivalves are bought live, with shells closed or closing when tapped, and are cooked only until they open, when the muscle has just set. Mussels and clams are steamed in a little liquid; oysters are mostly eaten raw; scallops are seared briefly. The cephalopods are almost pure muscle with a great deal of collagen, and they follow a rule of their own: cooked very briefly at high heat they are tender, cooked a little longer they become rubbery, and only long, gentle cooking makes them tender again.

## Safety

Shellfish are more often a cause of food poisoning than fish. Bivalves feed by filtering water, and can concentrate bacteria, viruses and the toxins of algal blooms; those sold commercially come from harvest areas monitored under state shellfish quality programs, and wild-gathered shellfish from unmonitored waters are a real risk. Shellfish are kept very cold, live ones in a damp cloth rather than sealed in plastic or under water, and are cooked or eaten as soon as possible.

## Choosing among them

Within each group, one member stands in reasonably for another: one prawn for another of similar size, rock lobster for bugs, mussels for clams. The flavours differ more between groups than within them, and the individual entries give the closest substitutes.`,
    sources: [MCGEE, { work: "alexander" }, { work: "afns" }],
    groups: [
      { title: "Prawns and crabs", members: ["prawns", "blue-swimmer-crab", "mud-crab"] },
      { title: "Lobsters, bugs and crayfish", members: ["rock-lobster", "moreton-bay-bug", "balmain-bug", "marron", "yabby"] },
      { title: "Bivalves", members: ["mussels", "clams", "oysters", "scallops"] },
      { title: "Squid and octopus", members: ["squid", "octopus"] },
    ],
    related: ["what-makes-fish-different", "buying-fresh-fish", "cleaning-mussels", "cleaning-squid", "fish-stock"],
  },
  {
    slug: "prawns",
    kind: "ingredient",
    parent: "shellfish",
    name: "Prawns",
    summary: "The most widely eaten shellfish in Australia, caught wild and farmed in the north, and sold raw as green prawns or cooked.",
    aka: ["prawn", "green prawns", "raw prawns", "cooked prawns", "king prawns", "tiger prawns", "banana prawns", "school prawns", "shrimp"],
    body: `Prawns are crustaceans with a long, muscular tail, and several species are sold in Australia, each under its standard name. *King prawns*, eastern and western, are large, wild-caught and sweet. *Tiger prawns* include the *black tiger prawn*, the main farmed prawn, raised in ponds in Queensland and northern New South Wales, and the wild *brown tiger prawn* of the north. *Banana prawns* are trawled in the Gulf of Carpentaria and northern waters, and also farmed. *School prawns* are small, sweet prawns caught in the estuaries of New South Wales. What Americans call shrimp are prawns.

## Character

Prawn meat is lean, sweet and firm, from the free amino acids that give all crustaceans their flavour. Larger prawns are meatier; small school prawns are often sweeter. The head holds the digestive gland, which carries much flavour and also enzymes that soften the flesh and blacken the shell if a raw prawn is kept too long.

## Cooking

Raw prawns are called *green*. They are cooked briefly, by grilling, barbecuing, stir-frying, poaching or steaming, until the flesh has just turned from translucent to opaque and the body curls into a loose C; a tightly curled prawn is overcooked and tough. Cooked prawns are eaten cold and should not be cooked again, which toughens them, so a hot dish starts from green prawns. The heads and shells make a rich stock or flavoured oil. The dark intestinal tract along the back is removed for appearance and to avoid grit.

## Buying

Most prawns are frozen at sea or on landing, and many sold on ice have been thawed, which is often shown on the label. Cooked prawns should be firm, with shells tight to the flesh and heads firmly attached. Green prawns should be translucent, without black heads or a smell of ammonia. Prawns are sold by count per kilogram or per pound, and the label of an imported prawn shows its country of origin.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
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
    name: "Blue Mussel",
    summary: "The farmed blue mussel of southern Australia, sold live, cheap and steamed open in minutes.",
    aka: ["mussels", "mussel", "black mussels", "blue mussels", "pot-ready mussels"],
    body: `The mussel sold in Australia is the blue mussel, also called the black mussel, a bivalve with a smooth, blue-black shell. It is farmed on ropes hung in sheltered waters in Victoria's Port Phillip Bay, eastern Tasmania, South Australia, southern Western Australia and at Eden in southern New South Wales, and is available all year. The larger green-lipped mussel sold frozen is imported from New Zealand.

## Character

The meat is orange to cream, soft and juicy, with a rich, sweet and briny flavour. A mussel attaches itself to ropes and rocks by a tuft of fibres, the *beard* or byssus, which is pulled out before cooking. Farmed mussels are cleaner than wild ones and seldom gritty.

## Cooking

Mussels are steamed in a covered pot with a little liquid, such as wine with shallots and garlic for *moules marinière*, or tomato, chilli or coconut milk, over a high heat for three to five minutes, until the shells open. They are taken out as they open, because the meat toughens and shrinks with further cooking, and the strained liquid becomes the sauce. They are also grilled on the half shell, baked, added to soups and paella, or pickled. Most cookery books direct that mussels which do not open be discarded; some recent writers argue that a closed mussel may simply be held shut by a strong muscle and is safe if it smells sweet, but the traditional rule is the cautious one.

## Buying and storing

Mussels are sold live, loose or in bags, often already cleaned and debearded as *pot-ready*. Shells should be closed, or close when tapped; broken shells and gaping mussels that stay open are discarded. They are kept in the refrigerator under a damp cloth, not sealed in plastic or immersed in fresh water, and are best cooked within a day or two.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "clams", name: "Clams", note: "Smaller, sweeter, in the same dishes" },
      { slug: "oysters", name: "Oysters", note: "For grilling on the half shell" },
    ],
    related: ["cleaning-mussels", "steaming", "deglaze"],
  },
  {
    slug: "clams",
    kind: "ingredient",
    parent: "shellfish",
    name: "Clams",
    summary: "Vongole and pipis, small Australian bivalves sold live, steamed open for pasta and stir-fries.",
    aka: ["clam", "vongole", "pipis", "pipi", "goolwa cockles", "cockles", "sand cockles"],
    body: `Two small bivalves are sold as clams in Australia. *Pipis* are wedge-shaped clams with smooth, pale shells, hand-gathered from surf beaches in New South Wales, Victoria and South Australia, where those from the Coorong are sold as *Goolwa cockles*. The small, ridged clams sold as *vongole*, after the Italian name, are several species of sand cockle harvested in South Australia and Tasmania and on the southern coast generally.

## Character

The meat is small, firm and sweet, with a strong, briny flavour, and the shells release a good deal of salty liquid as they open. Pipis are larger and slightly chewier than vongole. Both live in sand and may carry grit unless they have been purged.

## Cooking

Clams are cooked as mussels are: in a covered pan over high heat with a little wine, garlic and chilli, for three or four minutes until they open, and taken off the heat at once. The cooking liquid is the base of *spaghetti alle vongole*, in which the pasta is finished in the clams' liquor. Pipis stir-fried with black bean sauce, or with XO sauce, are a classic of Cantonese and Australian Chinese cooking. Clams that stay closed after the rest have opened are discarded.

## Buying and storing

Clams are sold live, and should be closed or close when tapped. Most are sold purged; unpurged clams are soaked for an hour or longer in cool salted water, about 30 grams of salt to the litre, so that they expel their sand. They are kept cool and damp, under a wet cloth, and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "hazan" }, { work: "alexander" }],
    substitutes: [
      { slug: "mussels", name: "Mussels", note: "Larger, richer" },
      { slug: "oysters", name: "Oysters", note: "For raw dishes only" },
    ],
    related: ["cooking-pasta", "stir-frying", "steaming"],
  },
  {
    slug: "oysters",
    kind: "ingredient",
    parent: "shellfish",
    name: "Oysters",
    summary: "Sydney rock and Pacific oysters, farmed in Australian estuaries and eaten above all raw from the half shell.",
    aka: ["oyster", "sydney rock oysters", "sydney rock oyster", "pacific oysters", "pacific oyster", "rock oysters", "angasi oysters", "natural oysters"],
    body: `Two oysters account for nearly all of the Australian harvest. The *Sydney rock oyster* is a native species farmed in estuaries from south-east Queensland to the far south coast of New South Wales, and is Australia's oldest aquaculture industry. The *Pacific oyster*, introduced from Japan to Tasmania in the mid-twentieth century, is farmed in Tasmania and South Australia, where Coffin Bay oysters come from, and in a few New South Wales estuaries. The native flat oyster, the *angasi*, is farmed in small quantities and is scarce and dear.

## Character

Sydney rock oysters are smaller, with a dense, creamy texture and an intense, mineral flavour that lingers. Pacific oysters grow faster and larger, with a deeper cup, a milder and creamier flavour and a frilled, black-edged mantle. The flavour of any oyster reflects the water it grew in, chiefly its salinity, and oysters from different estuaries taste distinctly different. An oyster that is spawning becomes soft, milky and less pleasant; Pacific oysters are at their poorest in high summer, and Sydney rock oysters hold their condition across more of the year.

## Serving and cooking

Oysters are best eaten raw and freshly opened, *natural*, with nothing or a little lemon or a mignonette of vinegar and shallot. If cooked, they need only a minute's heat: grilled on the half shell with a topping, as in oysters Kilpatrick with bacon and Worcestershire sauce, poached in their liquor, or crumbed and fried.

## Buying and safety

Oysters bought unopened keep for a week or more in a cool place, cup side down and covered with a damp cloth; Sydney rock oysters survive out of water longer than Pacifics. Opened oysters are best eaten the day they are shucked, and those opened and rinsed in advance have lost their liquor and much of their flavour. Disease has affected both species, Pacific Oyster Mortality Syndrome and the parasitic QX disease among them, and supply varies with it. Raw oysters carry a risk of food poisoning, and people who are pregnant or immune-compromised are advised by FSANZ to avoid raw shellfish.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "clams", name: "Clams", note: "For raw dishes, smaller" },
      { slug: "scallops", name: "Scallops", note: "For cooked dishes" },
    ],
    related: ["buying-fresh-fish", "vinegars", "the-temperature-danger-zone"],
  },
  {
    slug: "scallops",
    kind: "ingredient",
    parent: "shellfish",
    name: "Scallops",
    summary: "The sweet adductor muscle of a swimming bivalve, sold roe on from Tasmania and roe off from Queensland and Western Australia.",
    aka: ["scallop", "scallop meat", "tasmanian scallops", "commercial scallops", "saucer scallops", "queensland scallops", "scallops on the half shell"],
    body: `A scallop is a bivalve that swims by clapping its shells together, and the part eaten is chiefly the large muscle that closes them, the *adductor*, with or without the crescent of roe beside it. Two are sold in Australia. The *commercial scallop*, often called the Tasmanian scallop, is wild-caught in Bass Strait and off Tasmania and Victoria, and sold with its orange roe attached. The *saucer scallop*, caught by trawl off Queensland and Western Australia, is larger-shelled and is sold with the roe removed.

## Character

Scallop meat is white to cream, sweet and tender, owing to its high content of glycogen and free amino acids, and becomes firm and stringy if overcooked. Saucer scallops are a little firmer and whiter. The roe is softer, with a stronger, richer flavour, and is valued in Europe and Australia but often removed elsewhere.

## Cooking

Scallops are cooked very briefly, most often seared in a hot pan for about a minute on each side, until a brown crust has formed and the centre is still translucent. They must be thoroughly dry, and the pan not crowded, for them to brown rather than stew. On the half shell they are grilled or steamed with butter, ginger or a sauce. Very fresh scallops are eaten raw, sliced thin. The small tough side muscle that attached the meat to the shell is pulled off before cooking.

## Buying

Scallops are sold as loose meat, on the half shell, and frozen. Fresh scallop meat is translucent, slightly sticky and sweet-smelling. Scallops sitting in milky liquid have usually been soaked, which adds weight and prevents browning. Wild commercial scallops are fished mainly from late winter to early summer under seasonal openings, and much of the supply at other times is frozen.`,
    sources: [{ work: "afns" }, MCGEE, { work: "alexander" }],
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
    summary: "Southern calamari and the cheaper arrow squid, cephalopods with a white tube of flesh that is cooked either very fast or very slowly.",
    aka: ["calamari", "southern calamari", "squid tubes", "squid tube", "calamari rings", "arrow squid", "gould's squid"],
    body: `Squid are cephalopods, molluscs whose shell has shrunk to a thin, transparent internal *quill*. The body is a tapering tube, the *mantle*, with two fins, and the head carries the eyes, the beak and ten arms, two of them long tentacles. Two species are commonly sold in Australia. *Southern calamari* is an inshore squid caught along the southern coast, mostly in South Australia, and in Australian usage the name *calamari* belongs to it. *Gould's squid*, also called *arrow squid*, is caught mainly by jigging in Bass Strait and off western Victoria, and is cheaper. Much frozen squid, including most calamari rings, is imported and of other species.

## Character

Squid flesh is almost pure muscle, white, lean and mildly sweet, wrapped in layers of collagen and a thin coloured skin. Southern calamari has thinner, more tender flesh; Gould's squid is thicker and may be tougher. The ink sac yields a black ink used to colour and flavour pasta and rice.

## Cooking

Squid follows the rule of the cephalopods: it is tender after very brief cooking at high heat, and tough after a few minutes more, and becomes tender again only after long, gentle cooking. Fast methods are frying, as in salt and pepper squid, grilling over coals and stir-frying, taking a minute or two; scoring the inner surface of the opened tube in a crosshatch makes it curl and cook evenly. Slow methods are braising or stewing, often in tomato and wine or stuffed, for an hour or more. Very fresh calamari is eaten raw.

## Buying

Squid is sold whole, as cleaned tubes, and as rings. Fresh whole squid has bright, unbroken skin with visible pigment spots, firm flesh and a clean sea smell; the skin darkens and dulls with age. Cleaning a whole squid takes a few minutes and yields better flesh than ready-cut rings.`,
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
    body: `The octopus is a cephalopod without any shell, a body and eight arms lined with suckers. Two Australian fisheries supply most of the local catch. The Western Australian fishery, which catches the *western rock octopus* in traps along the south-west coast and is certified by the Marine Stewardship Council, is the source of octopus sold as *Fremantle octopus*. Tasmania's fishery, in Bass Strait, takes the smaller *pale octopus*. *Baby octopus*, cleaned and often marinated, is mostly imported and of other species.

## Character

Octopus flesh is dense, purplish under the skin and white within, with a sweet, rich flavour. It contains a great deal of collagen, more than squid, and is tough unless it is either cooked very briefly in small pieces or cooked long enough for the collagen to soften. Traditional methods of tenderising, from beating the octopus on rocks to freezing it, break down its structure; freezing and thawing is effective and is why frozen octopus is not inferior to fresh.

## Cooking

A whole octopus is simmered gently in a covered pot, with no added water or very little, since it releases its own liquid, for 45 minutes to an hour and a half according to size, until a skewer slides easily into the thickest part of an arm. It is then cooled in its liquid, cut up and dressed, or grilled over high heat to char the outside, as in Greece and Spain. Braised in red wine or tomato it becomes a stew. Baby octopus can be marinated and grilled quickly in a few minutes.

## Buying

Octopus is sold whole, fresh or frozen, and as cleaned and pre-cooked arms; much Western Australian octopus is tenderised and par-cooked before sale. It should smell of the sea. A whole octopus loses about half its weight in cooking.`,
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
    name: "Blue Swimmer Crab",
    summary: "A blue-shelled swimming crab of Australian bays, with sweet, delicate meat, sold cooked or raw and at its best in the warmer months.",
    aka: ["blue swimmer crabs", "blue swimmer", "blue manna crab", "sand crab", "blue crab"],
    body: `The blue swimmer crab is a swimming crab of sandy and muddy bays and estuaries, the males a bright mottled blue and the females duller and greener. Its last pair of legs is flattened into paddles. It is caught in traps, nets and dillies in southern Queensland, New South Wales, South Australia and Western Australia, where it is called the *blue manna crab*, and is a favourite of recreational crabbers.

## Character

The meat is white, sweet, delicate and slightly nutty, with a soft, flaky texture; the claw meat is firmer than that of the body. The crab is light for its size, and the yield of meat is about a third of its weight.

## Cooking

Raw crabs are cooked by steaming or by boiling in well-salted water, for about eight to twelve minutes according to size, until the shell is bright orange. Chilled first until it is insensible, the crab is then killed quickly before cooking, which is the humane method recommended by the RSPCA. Halved or quartered raw crabs are stir-fried with chilli, ginger and garlic or added to pasta and curries. Cooked crabs are picked for their meat, which is used in salads, omelettes, pasta and sandwiches, and should not be heated again for long. The shells make a good stock or bisque.

## Buying

Blue swimmers are sold cooked or raw, and seldom live, since they die quickly out of water. A good crab is heavy for its size, and cooked crabs should smell sweet. Picked crab meat is sold fresh or frozen. Females carrying eggs are protected, and in Queensland the taking of female crabs is prohibited. The supply is best in the warmer months.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "mud-crab", name: "Mud crab", note: "Richer, with much larger claws" },
      { slug: "balmain-bug", name: "Balmain bug", note: "Firmer, tail meat only" },
      { slug: "prawns", name: "Prawns", note: "For pasta and salads" },
    ],
    months: [11, 12, 1, 2, 3, 4],
    related: ["boiling-and-simmering", "steaming", "fish-stock"],
  },
  {
    slug: "mud-crab",
    kind: "ingredient",
    parent: "shellfish",
    name: "Mud Crab",
    summary: "A large, heavy-clawed crab of tropical mangroves, sold live and prized for its rich, sweet claw meat.",
    aka: ["mud crabs", "muddies", "muddy", "mangrove crab", "giant mud crab"],
    body: `Mud crabs live in the mangroves and muddy estuaries of northern Australia, from northern New South Wales around Queensland and the Northern Territory to Western Australia. They are caught in pots and dillies, mostly in Queensland and the Territory. The common species, the *giant mud crab*, is dark olive-green, and a smaller *orange mud crab* is caught in the north. They have two massive claws, strong enough to break a finger.

## Character

The meat is sweet, rich and moist, with a stronger flavour than the blue swimmer, and most of it is in the claws, whose meat is dense and firm. Yield is about a quarter of the crab's weight.

## Cooking

Mud crabs are chilled until insensible and then killed quickly before cooking, as the RSPCA recommends. They are steamed or boiled, for about 12 to 20 minutes according to size, or cut into pieces raw and stir-fried, as in Singapore chilli crab or crab with black pepper; the claws are cracked before cooking so that the sauce reaches the meat, and the pieces may be part-cooked by steaming before they go into the wok. Cooked whole and served cold, they need nothing more than mayonnaise or melted butter.

## Buying

Mud crabs are sold live, with their claws tied, and survive several days out of water if kept cool and damp. A dead uncooked mud crab should not be bought. A good crab is heavy for its size, and one that has recently moulted, with a thin, flexible shell, is light and watery. Regulations protect females in several states and set a minimum size. Supply in Queensland and New South Wales is usually greatest in the late summer and autumn.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "blue-swimmer-crab", name: "Blue swimmer crab", note: "Lighter, less meat in the claws" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Sweeter, no claws" },
    ],
    related: ["steaming", "stir-frying", "wok"],
  },
  {
    slug: "moreton-bay-bug",
    kind: "ingredient",
    parent: "shellfish",
    name: "Moreton Bay Bug",
    summary: "A flat, shovel-nosed slipper lobster of northern waters, with a sweet, firm tail of meat.",
    aka: ["moreton bay bugs", "bay bugs", "bay lobster", "slipper lobster"],
    body: `The Moreton Bay bug is a slipper lobster, a crustacean with a broad, flattened head, short flat antennae like a shovel, and no claws. It is caught as a bycatch of the prawn and scallop trawl fisheries across the northern half of the coast, mostly between Cairns and Bundaberg, and is named for the bay off Brisbane. It is smaller and more rounded than its southern relative the Balmain bug, with eyes at the outer edges of its head.

## Character

All the meat is in the tail, which is white, firm and sweet, with a richer flavour than rock lobster and a milder one than the Balmain bug. The yield is about 30 per cent of the whole weight.

## Cooking

Bugs are cooked as rock lobster is, but more quickly. Raw bugs are halved lengthwise and grilled or barbecued flesh side up with garlic butter, or the tail meat is removed and pan-fried, stir-fried or added to pasta. Whole bugs are steamed or poached for a few minutes. Cooked bugs are served cold, in salads or on a seafood platter, and the meat toughens if heated again. Overcooked bug is tough and dry.

## Buying

Bugs are sold whole, raw or cooked, sometimes live, and as frozen tails and meat. Raw bugs should be very fresh or frozen, because the meat softens quickly after death, and the shell should be intact without blackening at the joints.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "balmain-bug", name: "Balmain bug", note: "Stronger in flavour" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, dearer" },
      { slug: "prawns", name: "King prawns", note: "Softer, cheaper" },
    ],
    related: ["grilling-and-barbecuing", "butter", "steaming"],
  },
  {
    slug: "balmain-bug",
    kind: "ingredient",
    parent: "shellfish",
    name: "Balmain Bug",
    summary: "The southern slipper lobster, larger and flatter than the Moreton Bay bug, with a firm, distinctly flavoured tail.",
    aka: ["balmain bugs", "southern bay lobster", "shovelnose lobster"],
    body: `The Balmain bug is a slipper lobster of the southern half of Australia, caught chiefly off New South Wales as a bycatch of the fish and prawn trawls. It is the largest of the Australian *Ibacus* species, broader and flatter than the Moreton Bay bug, with a wide, scalloped shell and eyes set close to the centre of the head. It takes its name from the Sydney suburb.

## Character

The tail meat is white, dense and firm, and has a stronger, more pronounced flavour than that of the Moreton Bay bug, which some cooks prefer and others find too strong. The yield is again about 30 per cent.

## Cooking

It is cooked in exactly the same ways as the Moreton Bay bug: halved and grilled or barbecued with butter, the tail meat removed and pan-fried, steamed or poached briefly whole, and served cold once cooked. It is best not cooked a second time.

## Buying

Balmain bugs are sold whole, raw or cooked and occasionally live, and frozen as tails or meat. Raw bugs that have been dead for more than a day or two lose quality quickly and should be bought frozen instead. Supply is greatest in the summer.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Milder and sweeter" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, dearer" },
    ],
    related: ["grilling-and-barbecuing", "steaming"],
  },
  {
    slug: "rock-lobster",
    kind: "ingredient",
    parent: "shellfish",
    name: "Rock Lobster",
    summary: "The spiny, clawless lobster of Australian reefs, southern, eastern and western, with a sweet, rich tail and legs.",
    aka: ["crayfish", "cray", "lobster", "lobster tails", "southern rock lobster", "western rock lobster", "eastern rock lobster"],
    body: `Australia's lobsters are spiny or rock lobsters, which have long, spiny antennae and no large claws, unlike the clawed lobster of the North Atlantic. They are widely called *crayfish* or *crays*. Three temperate species are fished. The *southern rock lobster*, red, comes from South Australia, Tasmania, Victoria and the south of Western Australia. The *western rock lobster* is caught in pots on the Western Australian coast from Shark Bay to Albany; its fishery was the first in the world to be certified by the Marine Stewardship Council, in 2000. The *eastern rock lobster*, green and larger, is caught in a small fishery off New South Wales. Most of the catch is exported live to Asia.

## Character

The meat of the tail is white, sweet, rich and moist, and the legs and the body of the southern rock lobster hold sweet meat as well. The flesh toughens and becomes leathery when overcooked.

## Cooking

A live rock lobster is chilled until insensible and killed quickly, as the RSPCA recommends, then boiled or steamed: in boiling, well-salted water a lobster of about a kilogram commonly needs ten to twelve minutes, until the shell is red and the tail meat just opaque. It may instead be halved raw and grilled or barbecued, flesh side up with butter, until just opaque. Cold, cooked lobster is served with mayonnaise; hot, with butter sauces or in the classic thermidor. The shells and head make an excellent stock or bisque.

## Buying

Rock lobster is sold live, cooked whole, and as frozen raw tails. A cooked lobster should have its tail curled tightly under, a sign that it was alive when cooked. Prices rise sharply before Christmas and the Lunar New Year. Seasons and closures differ between states; the western fishery is managed by quota and fished much of the year.`,
    sources: [{ work: "afns" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "moreton-bay-bug", name: "Moreton Bay bug", note: "Smaller, a fraction of the price" },
      { slug: "marron", name: "Marron", note: "Freshwater, very sweet" },
      { slug: "prawns", name: "King prawns", note: "For a cheaper dish" },
    ],
    related: ["boiling-and-simmering", "grilling-and-barbecuing", "mayonnaise-and-aioli", "fish-stock"],
  },
  {
    slug: "marron",
    kind: "ingredient",
    parent: "shellfish",
    name: "Marron",
    summary: "A large freshwater crayfish native to south-western Western Australia, farmed and prized for its sweet, delicate meat.",
    aka: ["smooth marron"],
    body: `Marron is a large freshwater crayfish native to the rivers of south-western Western Australia, and the third largest freshwater crayfish in the world. It is farmed in ponds and dams in Western Australia and on Kangaroo Island in South Australia. A recreational fishery for wild marron in Western Australia is tightly controlled, and the *hairy marron* of the Margaret River is a separate, critically endangered species.

## Character

Marron has a dark shell, brown-black to blue, which turns red when cooked, and two large claws. Its meat is white, sweet, delicate and firm, with a clean flavour often compared to rock lobster, and the claw meat is particularly sweet. Farmed marron are sold commonly at 150 to 250 grams, and the yield of meat is about 40 per cent.

## Cooking

Marron are chilled until insensible and killed quickly before cooking. They are boiled or steamed briefly, a few minutes for a fish of that size, until the shell turns red, or halved and grilled or barbecued with butter. Overcooked marron is tough. They are served warm or cold, simply, with butter, lemon or a mayonnaise.

## Buying

Marron are sold live, cooked or frozen, and farmed marron are available through most of the year. Live marron are kept in a cool, ventilated container on damp paper and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "yabby", name: "Yabbies", note: "Smaller, similar flavour" },
      { slug: "rock-lobster", name: "Rock lobster", note: "Larger, from the sea" },
    ],
    related: ["boiling-and-simmering", "grilling-and-barbecuing"],
  },
  {
    slug: "yabby",
    kind: "ingredient",
    parent: "shellfish",
    name: "Yabby",
    summary: "A small freshwater crayfish of inland dams and rivers, wild and farmed, with sweet meat in its tail and claws.",
    aka: ["yabbies", "yabbie", "gilgie", "freshwater crayfish"],
    body: `The yabby is a small freshwater crayfish of the inland waters of south-eastern Australia, living in rivers, swamps and farm dams, and has spread to Western Australia and elsewhere. The name comes from Wemba Wemba, an Aboriginal language of western Victoria. Yabbies are caught wild in New South Wales, Victoria and South Australia and farmed in dams in those states and in Western Australia, where a related native species is called the *gilgie*.

## Character

The shell varies in colour from blue-black to brown or green and turns red when cooked. The meat, in the tail and the claws, is white, sweet and delicate. Yabbies are small, most under 70 grams, and the yield of meat is about a quarter of the weight, so a good many are needed for a meal.

## Cooking

Yabbies from dams are often kept for a day in clean fresh water before cooking so that they purge their gut, which can otherwise taste of mud. They are chilled until insensible and then boiled or steamed for a few minutes until red, cooled, and peeled; the dark intestinal tract is removed from the tail. The meat is served cold with mayonnaise, in salads, or warmed briefly in butter. The shells make a fine stock.

## Buying

Yabbies are sold live or cooked, and farmed yabbies are available all year. Live yabbies are kept cool and damp in a ventilated container and cooked within a day or two.`,
    sources: [{ work: "afns" }, { work: "alexander" }],
    substitutes: [
      { slug: "marron", name: "Marron", note: "Larger, dearer" },
      { slug: "prawns", name: "Prawns", note: "From the sea, easier to find" },
    ],
    related: ["boiling-and-simmering", "mayonnaise-and-aioli"],
  },
];
