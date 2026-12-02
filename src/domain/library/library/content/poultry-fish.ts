import type { Entry } from "../entry";

const MCGEE_MEAT = { work: "mcgee", where: "Chapter 3, Meat" } as const;
const MCGEE_FISH = { work: "mcgee", where: "Chapter 4, Fish and Shellfish" } as const;

export const poultryFish: readonly Entry[] = [
  {
    slug: "chicken",
    kind: "family",
    parent: "meat",
    name: "Chicken",
    summary: "The most widely eaten meat in Australia, sold whole or in cuts of pale breast meat and darker, richer leg meat.",
    aka: ["chook", "chooks", "chicken pieces", "chicken meat"],
    body: `Chicken is the most widely eaten meat in Australia, ahead of beef, lamb and pork, and almost all of it is grown in Australia. A commercial meat chicken is a young bird of a fast-growing breed, raised on the floor of a large shed and processed at an age of a few weeks, so that its meat is tender throughout and has a mild flavour. What distinguishes one cut from another is less tenderness, as it is in beef, than the colour of the muscle and the amount of fat and connective tissue it carries.

## White and dark meat

The breast and the leg of a chicken are made of different kinds of muscle fibre. The breast muscles power the wings, which a domestic chicken uses only in brief bursts. They are made largely of *fast-twitch* fibres, which work quickly and tire quickly, drawing their energy from glycogen stored in the cell. These fibres need little oxygen and so contain little **myoglobin**, the red pigment that stores oxygen in muscle, and the meat is pale. The legs carry the bird all day. Their muscles are made largely of *slow-twitch* fibres, which work for long periods on fat burned with oxygen, and they are rich in myoglobin and in the enzymes and fat that go with it. The leg meat is therefore darker, fattier and more strongly flavoured, and because the legs bear the weight, it carries more connective tissue.

These differences decide how each part is cooked. Breast meat is lean and fine-grained, and it dries quickly once its temperature passes the mid-60s. Leg meat has enough fat and collagen to stay moist at higher temperatures, and it improves when cooked to the point at which some of that collagen has softened. A whole bird roasted until the thighs are well done will have breast meat that has gone further than it should, and the methods of roasting, spatchcocking and jointing described in their own articles are largely ways of bringing the two to their proper points together.

## Cooking temperatures and safety

Raw chicken commonly carries *Salmonella* and *Campylobacter*. Food Standards Australia New Zealand (FSANZ) advises that all poultry, whole, in pieces or minced, be cooked until the centre reaches at least 75 °C, measured with a thermometer at the thickest part. Bacteria are killed by a combination of temperature and time, and some authorities, López-Alt and the authors of *Modernist Cuisine* among them, point out that breast meat held for a few minutes at about 65 °C is made as safe as meat taken briefly to 75 °C, with much less loss of juice. New Zealand's Ministry for Primary Industries publishes such combinations, including 65 °C held for 15 minutes. The FSANZ figure is the one given to households because it needs no timing, and this library uses it wherever a single figure is given. Raw chicken is not washed before cooking, since rinsing spreads bacteria about the sink and bench without removing them from the meat.

## A short history

The domestic chicken descends chiefly from the red junglefowl of South-East Asia. For most of its history it was kept for its eggs, for cockfighting and for ritual as much as for its meat, and a bird for the table was usually a hen past laying or a surplus cockerel. The fast-growing meat chicken is a creation of the twentieth century. It was bred in the United States in the years after the Second World War, when breeding programs, among them the "Chicken of Tomorrow" contests of the late 1940s, selected for birds that put on breast meat quickly on little feed, and the breeds and the large indoor shed spread from there to most of the world.

In Australia chicken was for a long time a dear meat, roasted on Sundays and at Christmas. The commercial chicken meat industry grew from the late 1950s and through the 1960s, the price of chicken fell steadily against that of beef and lamb, and it has since become the most eaten meat in the country. Migration after the war brought other ways with the bird, and the Lebanese charcoal chicken shop, with its garlic sauce, and the Portuguese chicken grilled with piri piri are now as much a part of Australian eating as the English roast.

## The cuts

Australian chicken is sold whole, as halves, as the leg quarter called a **maryland**, and as separate breasts, thighs, drumsticks, wings and tenderloins. A *fillet* in Australian usage is boneless and usually skinless; a *cutlet* is a piece on the bone, as in the thigh cutlet. The breast and tenderloin together make up the white meat; the thigh and drumstick are the dark. The wing is in between: its meat is pale, but there is little of it, and its skin and connective tissue make it behave more like the leg.

## Choosing among them

For quick cooking by dry heat, such as grilling, pan-frying or stir-frying, breast and tenderloin are the leanest and most even, and are best taken off the heat as soon as they are done. Thigh fillets suit the same methods with a much wider margin for error, and they are the better choice for skewers, curries and any dish that simmers for longer than a few minutes. Bone-in pieces with the skin on, such as marylands, thigh cutlets and drumsticks, suit roasting, braising and the barbecue, where the bone slows the cooking and the skin crisps and bastes the meat beneath. A whole bird is the most economical way to buy chicken, and its carcase makes stock.

## Buying and storing

Fresh chicken should be pale pink to cream, with no grey patches, and should smell of very little. Skin colour depends on feed and breed rather than freshness: a yellow-skinned bird has usually been fed maize. Chicken keeps for two days, or three at most, in the coldest part of the refrigerator at or below 5 °C, on a plate on the lowest shelf so that its juices cannot drip onto other food. It freezes well for several months, and is thawed in the refrigerator, never on the bench. The labels free range, barn-raised and RSPCA Approved are explained in a separate article.

## Equipment

Chicken needs little that a kitchen does not already have. A probe thermometer is the one tool that settles the question of doneness, and it serves equally for meat, oil and sugar. Strong kitchen shears cut through the small bones of the back and the wing tips more safely than a knife and spatchcock a bird in a minute, and since they also trim fat, snip herbs and open packets, they are worth buying well. A boning knife with a narrow, slightly flexible blade makes jointing easier, though a sharp chef's knife does the same work. Spring-loaded poultry shears with a curved blade do nothing that good kitchen shears do not, and a vertical roasting stand is no improvement on a rack in a tin. Raw chicken is cut on a board that goes straight into hot, soapy water afterwards, and many cooks keep one board for raw meat alone.`,
    sources: [{ work: "acmf" }, MCGEE_MEAT, { work: "food-lab" }, { work: "fsanz" }],
    practice: [
      {
        name: "Pan-fried chicken breast",
        serves: 2,
        shows:
          "The lean white meat handled as the article advises: salted ahead, pounded to an even thickness so that the thin end does not dry before the thick end is done, and taken from the pan as soon as it reaches 75 °C.",
        ingredients: ["2 chicken breast fillets, about 250 g each", "1 tsp salt", "1 tbsp olive oil", "20 g butter", "2 sprigs thyme", "½ lemon"],
        steps: [
          "Salt the breasts at least an hour ahead, or up to a day ahead, and keep them uncovered on a plate in the refrigerator.",
          "Lay each breast between two sheets of baking paper and pound the thick end with a rolling pin or the base of a heavy pan until the whole fillet is an even 2 cm thick. Pat them dry.",
          "Heat the oil in a heavy frying pan over a medium-high heat. Lay the breasts in smooth side down and cook without moving them for 4 to 5 minutes, until the underside is golden brown.",
          "Turn the breasts, lower the heat to medium and add the butter and thyme. As the butter foams, tilt the pan and spoon it over the chicken. Cook for 3 to 4 minutes more, until a thermometer in the thickest part reads 75 °C.",
          "Rest the breasts on a warm plate for 5 minutes, squeeze the lemon over them and pour the pan butter over to serve.",
        ],
      },
      {
        name: "Chicken thigh curry with tomato and yoghurt",
        serves: 4,
        shows:
          "The dark meat's tolerance of long cooking. Thigh simmered for half an hour stays moist and becomes more tender, where breast cooked the same way would turn dry and fibrous.",
        ingredients: [
          "1 kg chicken thigh fillets, cut into 4 cm pieces",
          "1½ tsp salt",
          "3 tbsp vegetable oil",
          "2 brown onions, thinly sliced",
          "4 cloves garlic, crushed",
          "1 tbsp ginger, finely grated",
          "2 tsp ground coriander",
          "1 tsp ground cumin",
          "1 tsp ground turmeric",
          "½ tsp chilli powder",
          "400 g crushed tomatoes",
          "125 g plain yoghurt",
          "125 ml water",
          "2 tsp garam masala",
          "15 g coriander, chopped",
        ],
        steps: [
          "Toss the chicken with the salt and leave it while the onions cook.",
          "Heat the oil in a heavy saucepan over a medium heat and cook the onions, stirring often, for 15 to 20 minutes, until soft and a deep golden brown.",
          "Add the garlic and ginger and cook for a minute. Add the ground coriander, cumin, turmeric and chilli and stir for 30 seconds, until fragrant.",
          "Add the tomatoes and cook for about 5 minutes, until they have broken down and the oil begins to separate at the edges.",
          "Add the chicken and stir for about 5 minutes, until the pieces have lost their raw colour. Stir in the yoghurt a spoonful at a time, then the water.",
          "Partly cover the pan and simmer gently for 30 to 35 minutes, stirring now and then, until the chicken is tender and the sauce has thickened. Stir in the garam masala, taste for salt and scatter with the coriander.",
        ],
      },
    ],
    groups: [
      { title: "Breast and wing", members: ["chicken-breast", "chicken-tenderloin", "chicken-wing"] },
      { title: "Leg", members: ["chicken-maryland", "chicken-thigh", "chicken-drumstick"] },
      { title: "Whole", members: ["whole-chicken"] },
    ],
    related: ["breaking-down-a-chicken", "roasting-a-whole-bird", "free-range-barn-and-caged-in-australia", "safe-internal-temperatures", "duck"],
  },
  {
    slug: "chicken-breast",
    kind: "ingredient",
    parent: "chicken",
    name: "Breast",
    summary: "The large muscle on either side of the keel bone, lean, pale and fine-grained, and the most easily overcooked part of the bird.",
    aka: ["chicken breast", "chicken breasts", "chicken breast fillet", "chicken breast fillets", "chicken fillet", "chicken fillets"],
    body: `The breast is the largest muscle on the chicken and the most popular cut in Australia, valued for being lean, boneless and quick to cook.

## Where it comes from

Each side of the bird's chest carries one breast, the *pectoralis major*, which in a flying bird draws the wing down. It lies against the keel, the ridge of the breastbone, and beneath it lies the smaller tenderloin. Most breasts are sold as fillets, boned and skinned. A breast left on the bone with the skin on is sold by some butchers as a breast cutlet, and with the first joint of the wing attached it is a *supreme*.

## Structure

Breast meat is made of fast-twitch fibres with little myoglobin, little fat and little connective tissue. Skinless, it is among the leanest meats sold. The fibres are fine and run lengthwise, and the fillet is thick at the end that lay near the wing and tapers to a thin point. That taper is the chief cause of uneven cooking, since the thin end dries out while the thick end is still coming up to temperature.

## Cooking

Breast is cooked quickly and taken off the heat promptly. Its fibres begin to squeeze out juice in earnest above about 65 °C, and a breast cooked well beyond the FSANZ figure of 75 °C becomes dry and stringy. A thermometer is the surest guide; the carryover of a few degrees during resting is allowed for. A fillet cooks more evenly if it is first pounded to an even thickness between sheets of baking paper, or cut horizontally into two thinner pieces, sometimes called butterflying. Salting or brining an hour or more ahead helps the meat hold its moisture. On the bone and under its skin, the breast is better protected, and the skin browns and crisps while the meat beneath stays moist.

Breast suits schnitzel, stir-fries, poaching for salads and sandwiches, and any recipe in which the chicken is cooked briefly. In long simmering, as in a curry or a braise, it becomes dry and fibrous, and thigh is the better choice.

## Buying

Fillets vary widely in size; a large one can weigh more than 300 g. Fillets with pale stripes running along the grain or with a hard, ridged texture show conditions of fast-grown birds known as white striping and woody breast, which do not make the meat unsafe but make it tougher and less pleasant to eat. Breast keeps for two days in the refrigerator.`,
    sources: [{ work: "acmf" }, MCGEE_MEAT, { work: "food-lab" }, { work: "fsanz" }],
    substitutes: [
      { slug: "chicken-tenderloin", name: "Tenderloin", note: "Smaller and quicker to cook" },
      { slug: "chicken-thigh", name: "Thigh fillet", note: "Richer and harder to overcook" },
    ],
    related: ["brining-and-dry-brining", "supreme", "safe-internal-temperatures", "carryover-cooking"],
  },
  {
    slug: "chicken-thigh",
    kind: "ingredient",
    parent: "chicken",
    name: "Thigh",
    summary: "The upper leg, sold boneless as thigh fillets or on the bone as thigh cutlets, a dark, rich meat that stays moist.",
    aka: [
      "chicken thigh",
      "chicken thighs",
      "chicken thigh fillet",
      "chicken thigh fillets",
      "chicken thigh cutlet",
      "chicken thigh cutlets",
      "boneless chicken thighs",
    ],
    body: `The thigh is the upper part of the chicken's leg, between the hip and the knee, and in many kitchens it has displaced the breast as the everyday cut.

## Fillets and cutlets

In Australia a **thigh fillet** is the boned thigh, usually skinless, and a **thigh cutlet** is the thigh on its bone, usually with the skin left on. A cutlet can be boned at home by cutting along the length of the bone on the inner side and scraping the meat away from it. Fillets are trimmed of most of their fat by the processor, though pockets of fat and some sinew remain.

## Structure

Thigh meat is made largely of slow-twitch fibres, rich in myoglobin, and it is darker, fattier and more flavourful than breast. It contains several small muscles separated by thin seams of connective tissue, which soften as the meat cooks past about 70 °C. Because of its fat and collagen, thigh remains juicy at temperatures well above those that dry out a breast, and many cooks deliberately take it to 80 °C or beyond, where its texture becomes more tender. It is safe at the FSANZ figure of 75 °C and is better a little over.

## Cooking

Thigh fillets suit almost every method. They are grilled and barbecued, threaded on skewers, stir-fried, and pan-fried, and they hold up to long simmering in curries, braises and pies without drying. Their irregular shape matters less than a breast's because they forgive a few extra minutes. Thigh cutlets roast and braise well; set skin side down in a pan over moderate heat, the skin renders and crisps in fifteen to twenty minutes, and the cutlets are then turned and finished in the pan or the oven.

## Buying

Thigh fillets are sold in trays or loose by weight. Cutlets are less common in supermarkets than fillets, and a butcher will usually cut them from marylands on request. Both keep for two days in the refrigerator and freeze well.`,
    sources: [{ work: "acmf" }, MCGEE_MEAT, { work: "food-lab" }],
    substitutes: [
      { slug: "chicken-maryland", name: "Maryland", note: "The thigh with its drumstick, on the bone" },
      { slug: "chicken-breast", name: "Breast", note: "Leaner; cook it for less time" },
    ],
    related: ["chicken-drumstick", "chicken-maryland", "braising", "grilling-and-barbecuing"],
  },
  {
    slug: "chicken-drumstick",
    kind: "ingredient",
    parent: "chicken",
    name: "Drumstick",
    summary: "The lower leg of the chicken, dark meat on a single bone, with skin and tendons that suit roasting, braising and the barbecue.",
    aka: ["chicken drumstick", "chicken drumsticks", "chicken drummies"],
    body: `The drumstick is the lower part of the chicken's leg, from the knee to the ankle joint, and one of the cheapest cuts of the bird.

## Structure

The meat is dark and well flavoured, like the thigh's, but it surrounds a single bone and is threaded with stiff tendons, which run along the bone to the foot. The tendons do not soften in ordinary cooking and are pulled out or eaten around. The thick end, at the knee, carries most of the meat; the narrow end is mostly skin, tendon and bone.

## Cooking

Drumsticks are roasted, barbecued, braised and fried. The bone and the shape slow the cooking, and they need a moderate oven for 35 to 45 minutes, or about the same time over medium heat on a covered barbecue, turned so that the skin browns all round. As with the thigh, the meat improves when cooked a little past the FSANZ figure of 75 °C, to 80 °C or so near the bone, at which point the connective tissue has softened and the meat pulls away easily. Slashing the thick part to the bone two or three times helps a marinade penetrate and the heat reach the centre. Braised, as in a curry or a cacciatore, drumsticks give body to the sauce from their skin and tendons.

A *lollipop* drumstick is one from which the meat has been scraped up the bone into a ball at the thick end, and the knuckle cut away, so that the bone serves as a handle.

## Buying

Drumsticks are sold in trays by weight and vary considerably in size; pieces of similar size cook in the same time. They keep for two days in the refrigerator.`,
    sources: [{ work: "acmf" }, MCGEE_MEAT],
    substitutes: [
      { slug: "chicken-thigh", name: "Thigh cutlet", note: "More meat, cooks in about the same time" },
      { slug: "chicken-maryland", name: "Maryland", note: "The drumstick with its thigh" },
    ],
    related: ["chicken-thigh", "roasting", "grilling-and-barbecuing", "braising"],
  },
  {
    slug: "chicken-wing",
    kind: "ingredient",
    parent: "chicken",
    name: "Wing",
    summary: "The chicken's wing, in three joints, small in meat but rich in skin and gelatine, roasted, fried or simmered for stock.",
    aka: ["chicken wing", "chicken wings", "chicken nibbles", "wingette", "wingettes", "drumette", "drumettes", "chicken wing tips"],
    body: `The wing carries little meat, but its high proportion of skin and connective tissue gives it a richness that few other cuts have, and it is among the most popular cuts for roasting, frying and the barbecue.

## The three joints

A whole wing has three sections. The *drumette* is the joint nearest the body, a single bone with a small knob of meat, and it resembles a miniature drumstick. The *wingette*, also called the mid-joint or flat, has two thin parallel bones with meat between them. The *tip* is mostly skin and cartilage. Wings are sold whole, or cut at the joints into drumettes and wingettes, often sold together as *nibbles*. The tips are usually removed and are good in stock.

## Cooking

The meat of the wing is pale, but the skin and tendons make it behave more like the leg. Wings are cooked until the skin is crisp and the connective tissue has softened, well past the FSANZ figure of 75 °C. They roast in a hot oven, at about 200 to 220 °C, in 35 to 45 minutes, turned once, and benefit from being dried well beforehand; a light coat of baking powder mixed with salt, a method López-Alt popularised, raises the pH of the skin and helps it brown and blister. They are also deep-fried, barbecued, and braised in soy and sugar in Chinese cooking. Simmered with the other bones, wings give a stock body from their gelatine.

## Buying

Wings are sold by weight and are cheap. Wings for a single dish should be of a similar size so that they cook evenly. They keep for two days in the refrigerator, and the tips can be frozen and saved for stock.`,
    sources: [{ work: "acmf" }, { work: "food-lab" }, MCGEE_MEAT],
    substitutes: [{ slug: "chicken-drumstick", name: "Drumsticks", note: "More meat to each piece, and longer cooking" }],
    related: ["white-chicken-stock", "deep-frying", "roasting", "grilling-and-barbecuing"],
  },
  {
    slug: "whole-chicken",
    kind: "ingredient",
    parent: "chicken",
    name: "Whole chicken",
    summary: "The whole dressed bird, sold in Australia by a size number that gives its weight in hundreds of grams.",
    aka: ["whole chicken", "whole chickens", "whole bird", "roasting chicken", "spatchcock", "spatchcocks", "poussin", "poussins", "spring chicken"],
    body: `A whole chicken is the dressed bird: plucked, eviscerated, with the head and feet removed, and in Australia usually with the giblets taken out as well. It is the most economical way to buy chicken, since the cook does the jointing, and the carcase that remains makes stock.

## Sizes

Australian whole chickens are labelled with a size number that gives the weight in hundreds of grams, so a size 16 weighs about 1.6 kg and a size 20 about 2 kg. A size 16 or 18 bird serves four. Larger birds have a higher proportion of meat to bone, and a little more flavour, but take longer to cook through, and their breast is more likely to dry before the legs are done.

The smallest birds are sold in Australia as **spatchcock**: young chickens of roughly 400 to 600 g, enough for one person, known elsewhere as poussin or spring chicken. In British and American usage spatchcock is a method of preparation rather than a kind of bird, and the two senses are explained under spatchcocking. Their meat is very tender and mild, and they are usually split and grilled or roasted whole for a short time in a hot oven.

## Cooking

A whole bird is roasted, poached, braised in a pot, or split and flattened for the grill. In each case the breast and legs reach their ideal temperatures at different times, and the methods differ chiefly in how they manage that. Roasting is described in its own article. Poaching a whole bird gently in stock, as for Hainanese chicken rice or white-cut chicken, gives moist, silky meat and a well-flavoured broth.

## Buying and storing

A whole chicken should be plump, with the breast rounded and the skin unbroken and free of dark patches. Air-chilled birds, cooled by cold air rather than in a water bath after processing, take up less water and crisp more readily when roasted, and some producers state this on the label. Free-range, organic and corn-fed birds are discussed separately. A whole chicken keeps for two days in the refrigerator, unwrapped and uncovered on a rack for the last day if crisp skin is wanted, since the air dries the skin.`,
    sources: [{ work: "acmf" }, { work: "alexander" }, { work: "food-lab" }],
    substitutes: [{ slug: "chicken-maryland", name: "Marylands", note: "For roasting when only leg meat is wanted" }],
    related: ["roasting-a-whole-bird", "breaking-down-a-chicken", "spatchcocking", "white-chicken-stock", "poaching"],
  },
  {
    slug: "chicken-maryland",
    kind: "ingredient",
    parent: "chicken",
    name: "Maryland",
    summary: "The whole leg of the chicken, thigh and drumstick joined, on the bone and skin on.",
    aka: ["chicken maryland", "chicken marylands", "chicken leg", "chicken legs", "chicken leg quarter", "chicken leg quarters"],
    body: `A maryland is the Australian name for the whole leg of a chicken: the thigh and the drumstick still joined at the knee, on the bone and with the skin on. Elsewhere it is called a leg quarter or simply a chicken leg. The name is taken from *chicken Maryland*, a dish of fried chicken named for the American state, which became an international hotel dish in the early twentieth century; how it came to name the cut in Australia is not recorded with any certainty.

## Structure

The maryland carries all the dark meat of one side of the bird, with its skin, fat and connective tissue. Some marylands include part of the back, which is trimmed away. The joint at the knee is marked by a line of fat on the underside and can be found with a knife and cut through cleanly to separate the thigh from the drumstick.

## Cooking

Marylands are roasted, braised, barbecued and grilled. In a hot oven of about 200 °C they take 40 to 50 minutes, skin side up, until the skin is crisp and the meat near the bone reaches at least 75 °C; like all leg meat, they are better for being taken a little further. They are the usual cut for coq au vin and other braises in which the chicken is cooked in pieces, and for confit, where they are salted and cooked slowly in fat in the manner of duck.

## Buying

Marylands are sold in trays, and butchers will separate them into thighs and drumsticks on request. A maryland of a size 16 bird weighs about 300 g and serves one. They keep for two days in the refrigerator.`,
    sources: [{ work: "acmf" }, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "chicken-thigh", name: "Thigh cutlets", note: "The same meat, less bone" },
      { slug: "chicken-drumstick", name: "Drumsticks", note: "Cheaper, with less meat" },
    ],
    related: ["maryland", "braising", "roasting", "duck"],
  },
  {
    slug: "chicken-tenderloin",
    kind: "ingredient",
    parent: "chicken",
    name: "Tenderloin",
    summary: "The small inner muscle beneath each breast, a narrow strip of tender white meat that cooks in a few minutes.",
    aka: ["chicken tenderloin", "chicken tenderloins", "chicken tenders", "chicken inner fillet", "chicken inner fillets"],
    body: `The tenderloin is a narrow strip of muscle that lies beneath each breast, against the breastbone. It is the *pectoralis minor*, the muscle that raises the wing in flight, and in a whole breast fillet it is the loose flap on the underside. Processors remove it and sell it separately as tenderloins, called *inner fillets* in some shops.

## Structure

The tenderloin is pale, lean and very tender, slightly finer in texture than the breast. A white tendon runs along part of its length, and it toughens when cooked. It is removed by holding the exposed end of the tendon with a paper towel and sliding the flat of a knife along it, pressing the blade against the board, so that the meat is pushed off as the tendon is pulled away.

## Cooking

Being small and even in thickness, tenderloins cook through in three to four minutes in a hot pan, and they dry as quickly as the breast once overcooked. They are crumbed and fried, threaded on skewers, stir-fried and grilled, and they suit any dish that calls for strips of breast meat, without the need to cut them. Like the breast, they are taken off the heat as soon as they reach 75 °C.

## Buying

Tenderloins are sold in trays by weight and are usually a little cheaper than breast fillets. They keep for two days in the refrigerator.`,
    sources: [{ work: "acmf" }, { work: "pepin" }],
    substitutes: [{ slug: "chicken-breast", name: "Breast fillet", note: "Cut into strips" }],
    related: ["chicken-breast", "stir-frying", "shallow-frying"],
  },
  {
    slug: "breaking-down-a-chicken",
    kind: "technique",
    name: "Breaking down a chicken",
    summary: "Cutting a whole chicken into its joints: two legs, two breasts and two wings, with the carcase left for stock.",
    body: `Breaking down a chicken, also called jointing, is the division of a whole bird into its serving pieces. The usual result is eight pieces, the two breasts, two thighs, two drumsticks and two wings, with the backbone and the rest of the carcase left over for stock. The method follows the bird's anatomy: each piece is separated at a joint or along a bone, so that very little cutting through bone is needed and a sharp boning or chef's knife is the only tool required. The sequence below follows the one Pépin teaches.

## Why it is done

A whole chicken costs considerably less per kilogram than the same bird bought in pieces, and the carcase, neck and wing tips give the cook a stock at no further expense. Jointing at home also lets the cook choose the cut: the breast left on the bone or taken off it, the leg left whole as a maryland or divided. And because the white and dark meat cook at different rates, a jointed bird can be cooked with each piece taken out when it is done, which a whole roast does not allow.

## Choosing the bird

A bird of size 14 to 16, about 1.4 to 1.6 kg, is the easiest to learn on: its joints are large enough to find and it fits on an ordinary board. A bird straight from the refrigerator is firmer and cuts more cleanly than one that has warmed. Air-chilled birds are drier on the surface and less slippery to hold. A bird labelled self-basting has been injected with brine and fat and is better avoided if the pieces are to be salted at home.

## The knife and the board

A boning knife, with a narrow blade of 12 to 15 cm that is stiff or slightly flexible, is the tool designed for the work, since its point finds the joints and its narrow blade follows the bones. A sharp chef's knife does it nearly as well, and a cook who joints a bird only now and then need buy nothing else. Kitchen shears make the cut through the ribs that separates the back from the breast easier and safer than a knife. A cleaver is needed only for chopping through bone in the Chinese manner. The board should be large and should not slip; a damp cloth beneath it holds it still. Raw poultry is cut on a board that can be washed in hot, soapy water at once, and the knife and the hands are washed before anything else is touched.

## Method

1. Pat the chicken dry and set it breast up on a board, the legs towards you. Remove any giblets from the cavity and the lumps of fat at its opening.
2. Pull one leg away from the body and cut through the skin between the leg and the breast. Bend the leg back firmly until the ball of the thigh bone pops out of its socket in the hip.
3. Turn the bird on its side. Cut around the thigh close to the backbone, keeping the knife against the carcase so that the *oyster*, the small round muscle in a hollow of the back above the thigh, comes away with the leg. Cut through the hip joint and remove the leg. Repeat on the other side.
4. To divide each leg, lay it skin side down and find the line of fat that marks the knee. Cut straight down through the joint, which offers no resistance when the knife is in the right place.
5. Pull a wing away from the body, feel for the shoulder joint where it meets the breast, and cut through it. Repeat. Cut off the wing tips at the outer joint and keep them for stock.
6. To take the breasts off the bone, stand the bird on its neck end, breast facing away, and cut down through the ribs on each side to separate the back from the breast. Then lay the breast skin side up and cut down one side of the keel bone, keeping the knife against the bone and lifting the meat away as it frees. Repeat on the other side. For bone-in breasts, instead split the whole breast in two along the keel with heavy shears or a firm cut through the bone.

The breasts may be halved crosswise to give pieces of a similar size to the thighs, which helps them cook in the same time. With the wing left on the boneless breast, the piece is a *supreme*.

## Judging the work

Well-jointed pieces have their skin intact and covering the meat, edges cut cleanly at the joints rather than hacked through bone, and very little meat left on the carcase. The oyster should be on the thigh, not the back. The breast meat should come away in one piece with the tenderloin still attached beneath it.

## Faults and their causes

Splintered bone at a joint means the knife cut through bone rather than finding the gap; bending the joint before cutting shows where it is. Torn skin comes from pulling rather than cutting, and leaves the meat exposed to drying in the oven. A great deal of meat left on the carcase, particularly along the breastbone, means the knife was held away from the bone. Fragments of bone are a hazard in the finished dish and should be felt for and removed.

## Variations

A whole bird may be cut into ten pieces by halving each breast crosswise on the bone, or into smaller pieces for a curry or a Chinese braise by chopping through the bone with a cleaver. Spatchcocking, in which only the backbone is removed and the bird is flattened, is described separately. For chicken stock, the carcase is broken up with the neck, wing tips and any trimmings, and the scraps of skin and fat may be rendered for cooking.`,
    sources: [{ work: "pepin" }, { work: "pro-chef" }, { work: "food-lab" }],
    suits: ["whole-chicken", "chicken-maryland", "chicken-breast"],
    related: ["knives", "spatchcocking", "white-chicken-stock", "supreme", "carving"],
    practice: [
      {
        name: "Roast chicken pieces with potatoes and lemon",
        serves: 4,
        shows:
          "The reason for jointing a bird. The legs go into the oven first and the breasts follow, so that each piece is taken to its own proper point and all come out together.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "2 tsp salt",
          "800 g desiree potatoes, cut into 3 cm pieces",
          "3 tbsp olive oil",
          "1 lemon, cut into 8 wedges",
          "6 cloves garlic, unpeeled",
          "4 sprigs thyme",
        ],
        steps: [
          "Joint the chicken into two thighs, two drumsticks, two breasts and two wings, as the method describes, and halve each breast across. Keep the back and wing tips for stock. Salt the pieces and leave them uncovered in the refrigerator for at least an hour, or overnight.",
          "Heat the oven to 220 °C (200 °C fan). Toss the potatoes in a large roasting tin with 2 tablespoons of the oil and a pinch of salt and roast them for 15 minutes.",
          "Pat the chicken dry. Push the potatoes to the edges, add the thighs, drumsticks and wings skin side up with the lemon, garlic and thyme, brush them with the rest of the oil and roast for 15 minutes.",
          "Add the breast pieces skin side up and roast for 20 to 25 minutes more, turning the potatoes once, until the skin is deep golden and a thermometer reads 75 °C in the thickest breast piece and in a thigh near the bone.",
          "Rest the tin for 5 minutes. Squeeze the roasted garlic from its skins over the potatoes and serve with the lemon wedges.",
        ],
      },
      {
        name: "Chicken cacciatore",
        serves: 4,
        shows: "The jointed bird in a braise. The legs simmer longer than the breast, which goes in later, and the back and trimmings are left for stock.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "1½ tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, thinly sliced",
          "1 red capsicum, cut into strips",
          "3 cloves garlic, sliced",
          "1 sprig rosemary",
          "125 ml dry white wine",
          "400 g crushed tomatoes",
          "100 g kalamata olives",
          "2 tbsp parsley, chopped",
        ],
        steps: [
          "Joint the chicken into eight pieces as the method describes and halve each breast across. Salt the pieces and pat them dry.",
          "Heat the oil in a wide, heavy pan with a lid over a medium-high heat. Brown the pieces skin side down in batches, 6 to 8 minutes a batch, until the skin is golden, then turn them briefly and lift them out.",
          "Pour off all but 2 tablespoons of the fat. Lower the heat to medium and cook the onion and capsicum for 8 minutes, until soft. Add the garlic and rosemary and cook for a minute.",
          "Pour in the wine, scrape the base of the pan and boil until it has reduced by half. Add the tomatoes and 125 ml of water and bring to a simmer.",
          "Return the thighs, drumsticks and wings to the pan, cover and simmer gently for 15 minutes. Add the breast pieces and the olives, cover again and simmer for 20 minutes more, until a thermometer reads 75 °C in the thickest breast piece and the thigh meat is tender at the bone.",
          "If the sauce is thin, lift out the chicken and boil the sauce for a few minutes to thicken it. Taste for salt, return the chicken and scatter with the parsley.",
        ],
      },
    ],
  },
  {
    slug: "roasting-a-whole-bird",
    kind: "technique",
    name: "Roasting a whole bird",
    summary: "Cooking a whole chicken in a hot oven so that the skin browns and crisps while the breast and legs are each cooked through without drying.",
    body: `Roasting a whole chicken is among the plainest dishes in any cook's repertoire and one of the most often done badly. The problem is the bird's construction. The breast is lean white meat that is at its best when taken just to a safe temperature, while the legs are dark meat with fat and connective tissue that improve when cooked further. On a whole bird the breast sits uppermost and exposed, and the legs are tucked against the body where the heat reaches them more slowly. Left to itself, the breast finishes first and goes on cooking while the legs catch up.

## Why the methods work

Every method of roasting a whole bird is a way of narrowing that gap, either by cooking the legs faster or by slowing the breast. Starting the bird in a hot oven, around 220 °C, browns the skin and cooks the outside quickly. Spreading the legs away from the body, rather than trussing them tightly against it, exposes more of their surface to the oven's heat; López-Alt found that a trussed bird cooks less evenly for this reason, though trussing gives a neater shape for presentation and carving, and many classical texts prefer it. Placing the bird on a preheated pan or skillet sends heat into the legs from below. Setting a bag of ice on the breast for a short time before roasting, while the legs warm on the bench, gives the breast a cooler start. Flattening the bird by spatchcocking does most of this at once, and is the most even method of all.

Crisp skin depends on dryness. Skin is largely water and collagen, and it cannot brown until the water at its surface has evaporated. A bird left uncovered in the refrigerator overnight, ideally after being salted, has a drier skin that browns sooner and crisps better. Salting a day ahead also seasons the meat and helps it retain juice.

## A short history

Until the closed kitchen range became common in the nineteenth century, a roast bird was cooked on a spit before an open fire, turned by a servant, by a dog running in a wheel or by a weighted clockwork jack, and basted from a dripping pan set beneath it. What is now called roasting in an oven was, in the older sense, baking, and English cookery books long kept the two apart. The spit survives in the rotisserie, and in the chicken shop, where birds turn on rods before gas or charcoal. In Britain and Australia the roast chicken was a Sunday dish, and a mark of some prosperity, until the cheap meat chicken of the 1960s made it an ordinary dinner.

## Choosing the bird

A bird of size 16 to 18, weighing 1.6 to 1.8 kg, roasts most evenly in a domestic oven and serves four. Larger birds give more meat for the bone but make the gap between breast and leg wider. An air-chilled bird crisps more readily than one chilled in water. A bird labelled self-basting has been injected with a brine of salt and fat, and is not salted again at home. Free-range and organic birds are often a little older and firmer, and are roasted the same way.

## The tin and the thermometer

A heavy roasting tin just larger than the bird, or a large cast-iron or heavy ovenproof frying pan, is the right vessel. In a tin much larger than the bird the juices spread thinly and scorch, and a thin aluminium tin buckles and scorches them sooner still. A rack lifts the bird so that hot air reaches its underside, though a bed of thickly sliced onion does the same and flavours the juices. A probe thermometer is the one essential tool; one with a lead and an alarm can stay in the thigh while the oven door stays shut. Trussing string is needed only for a neat shape. A vertical roasting stand, a bulb baster and a dedicated roasting dish with a lid add nothing that a tin, a spoon and a rack do not.

## Method

1. A day ahead, if possible, pat the bird dry, salt it inside and out at about 1 per cent of its weight, and leave it uncovered on a rack in the refrigerator.
2. Heat the oven to 220 °C, or 200 °C fan-forced. Put a roasting tin or a heavy ovenproof pan in the oven to heat if the bird will sit directly on it.
3. Pat the bird dry again. Rub it lightly with oil or softened butter, and season the cavity, into which a halved lemon, a few cloves of garlic or herbs may be put. Leave the cavity loosely filled or empty; a dense stuffing slows the cooking of the centre.
4. Set the bird breast up in the hot tin or on a rack within it, with the legs splayed slightly outward.
5. Roast until the thickest part of the thigh, measured near but not touching the bone, reads at least 75 °C, and the breast about 70 to 72 °C, which will rise during resting. A 1.6 kg bird takes about 60 to 75 minutes. If the skin is browning too fast before the legs are done, the oven is turned down to 180 °C.
6. Lift the bird, tilting it so that the juices in the cavity run into the tin, and rest it on a board for 10 to 15 minutes before carving. The juices and fat in the tin are the base of a gravy or a pan sauce.

## Judging doneness

A probe thermometer in the thickest part of the thigh is the only reliable test. FSANZ advises that poultry reach 75 °C at the centre. The older tests, that the juices from the thigh run clear rather than pink and that the leg moves freely in its joint, are useful signs but not dependable: the juices of a young bird can stay pink beyond a safe temperature because of the pigment in the bone marrow, and run clear in a bird that is not yet safe. Pink colour near the bone in a fully cooked bird is common and is not a sign of undercooking.

## Faults and their causes

A dry breast with properly cooked legs is the usual fault, and it is corrected by any of the measures above, or by removing the bird when the thigh reaches temperature rather than leaving it for a fixed time. Pale, flabby skin comes from a wet bird, an oven not hot enough, or a bird crowded in a tin with vegetables that release steam; the vegetables are better roasted in a separate tin or added later. Burnt juices in the tin, which spoil the gravy, mean the tin was too large for the bird and the juices spread thinly and scorched; a splash of water or stock in the tin prevents this. Undercooked meat at the thigh joint, with the breast done, is a sign that the bird went in straight from the refrigerator with a cold, wet cavity.

## Variations

A bird can be roasted at a lower temperature, around 160 to 180 °C, for longer, which gives a more even result through the meat at the cost of less crisp skin, and finished at high heat. Butter or a herb paste may be pushed under the skin of the breast to baste it. Duck, guinea fowl and turkey are roasted on the same principles, with allowance for their size and fat. A crown, the breast left on its bone with the legs removed, is roasted alone when only white meat is wanted, and the legs cooked separately by a slower method.`,
    sources: [{ work: "food-lab" }, { work: "alexander" }, { work: "fsanz" }, MCGEE_MEAT],
    suits: ["whole-chicken", "duck"],
    related: ["spatchcocking", "roasting", "gravy", "carving", "resting-meat", "crown"],
    practice: [
      {
        name: "Roast chicken with lemon and thyme",
        serves: 4,
        shows:
          "The plain roast done as the article describes: salted and dried a day ahead, started in a hot oven on a preheated tin with the legs splayed, and taken out by the thermometer in the thigh rather than by the clock.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "3 tsp salt",
          "1 lemon, halved",
          "1 head garlic, halved crosswise",
          "6 sprigs thyme",
          "20 g butter, softened",
          "250 ml chicken stock",
        ],
        steps: [
          "A day ahead, pat the chicken dry, salt it inside and out and leave it uncovered on a rack over a plate in the refrigerator.",
          "Heat the oven to 220 °C (200 °C fan) with a heavy roasting tin inside it.",
          "Pat the bird dry again. Put the lemon, garlic and half the thyme in the cavity and rub the skin with the butter.",
          "Set the bird breast up in the hot tin, pull the legs slightly away from the body and roast it. After 30 minutes, pour 125 ml of the stock into the tin so that the juices do not scorch. If the skin is browning too fast, lower the oven to 180 °C (160 °C fan).",
          "Roast for 60 to 75 minutes in all, until a thermometer in the thickest part of the thigh, near but not touching the bone, reads 75 °C.",
          "Tilt the bird so that the juices in the cavity run into the tin, lift it onto a board and rest it for 15 minutes.",
          "Skim the fat from the tin, add the rest of the stock and the remaining thyme, and boil on the stove for 3 to 4 minutes, scraping the base, until the juices have reduced a little. Strain them into a jug and serve with the carved bird.",
        ],
      },
      {
        name: "Pot-roast chicken with leeks and white wine",
        serves: 4,
        shows:
          "The other end of the method's range. Covered in a heavy pot, the bird cooks in moist heat that protects the breast, and the leeks and wine become the sauce, at the cost of the crisp skin an open roast gives.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "2 tsp salt",
          "1 tbsp olive oil",
          "20 g butter",
          "3 leeks, white and pale green parts, sliced 2 cm thick",
          "2 cloves garlic, sliced",
          "4 sprigs thyme",
          "125 ml dry white wine",
          "125 ml chicken stock",
          "60 ml thickened cream",
        ],
        steps: [
          "Salt the chicken inside and out, at least an hour ahead. Heat the oven to 170 °C (150 °C fan).",
          "Pat the bird dry. Heat the oil and butter in a heavy pot just large enough to hold the bird over a medium heat and brown it on all sides, about 10 minutes in all. Lift it out.",
          "Cook the leeks in the fat for 8 minutes, until soft. Add the garlic and thyme for a minute, then the wine, and boil for a minute. Add the stock.",
          "Set the bird breast up on the leeks, cover the pot and cook it in the oven for 1¼ to 1½ hours, until a thermometer in the thickest part of the thigh reads 75 °C.",
          "Lift the bird onto a board and rest it for 10 minutes. Skim the fat from the pot, stir in the cream and boil for 3 to 4 minutes, until the sauce coats a spoon. Taste for salt and serve the carved bird on the leeks.",
        ],
      },
    ],
  },
  {
    slug: "spatchcocking",
    kind: "technique",
    name: "Spatchcocking",
    summary: "Removing the backbone of a bird and pressing it flat, so that it cooks quickly and evenly on the grill or in the oven.",
    body: `To spatchcock a bird is to cut out its backbone, open it like a book and press it flat. The term is old; it is usually explained as a contraction of "dispatch the cock", describing a bird killed, split and grilled at once, though the derivation is not certain. Butterflying is the same preparation under another name.

In Australia the word has a second meaning. A **spatchcock** in a butcher's window is a small young chicken, of roughly 400 to 600 g, sold whole and known elsewhere as a poussin. The name presumably passed from the preparation to the bird because such small chickens were so often split and grilled. A spatchcock in this sense can itself be spatchcocked, and the two meanings are distinguished by context.

## Why it works

A whole bird is a hollow, uneven shape, and its legs sit lower and further from the heat than the breast. Flattening it changes the geometry. The legs are brought out to the edges, where the heat reaches them most directly, and the breast lies in the middle at the same height. All of the skin faces up, so it browns evenly, and the bird is little more than the thickness of a thigh, so it cooks in a fraction of the time. López-Alt, who favours the method for most roast chicken, gives about 45 minutes in a hot oven for a bird of average size, against an hour or more for the same bird whole, with the breast and legs reaching their proper temperatures at much the same moment. The flattened bird also lies flat on a grill or barbecue, which a whole one does not.

## A short history

The split and flattened bird belongs to many kitchens that cook over a fierce, direct heat. In Tuscany, *pollo al mattone* is a flattened chicken cooked in a heavy pan under a brick, which presses the skin against the hot metal so that it browns evenly. Georgia's *tabaka* is a young chicken flattened and fried under a weight in a heavy pan, the *tapa*, from which the dish takes its name. Chicken grilled with piri piri, the small hot chilli that the Portuguese came to know in their African colonies, is a split bird cooked over charcoal, and it came to Australia with Portuguese migration and the restaurants and chicken shops that followed.

## Shears and skewers

Strong kitchen shears with long blades are the best tool for removing the backbone; a pair that comes apart at the pivot can be washed properly after raw poultry. A heavy chef's knife will do the work, pressed down through the bones from the inside of the bird. Two long metal skewers keep a bird flat on the barbecue and give something to lift it by. For cooking under a weight, a brick wrapped in foil or a second heavy pan serves; nothing need be bought for the purpose.

## Method

1. Set the bird breast down on a board, the neck end away from you.
2. With strong kitchen shears, cut along one side of the backbone from the tail to the neck, through the small rib bones. Cut along the other side and lift the backbone out. Keep it for stock.
3. Open the bird and make a short nick through the cartilage at the top of the breastbone, which helps it lie flat.
4. Turn it breast up, spread the legs outward, and press firmly on the breast with the heel of the hand until the breastbone cracks and the bird lies flat.
5. Tuck the wing tips behind the breast, or cut them off for stock, so that they do not burn.
6. For grilling, two long metal skewers may be pushed diagonally through the bird, each from a thigh to the opposite wing, to keep it flat and make it easier to turn.

The bird is then seasoned and cooked as it would be whole, skin side up in a hot oven, or skin side down first over moderate heat on the barbecue and then turned. A small bird such as a spatchcock or a quail is done in 20 to 30 minutes.

## Judging doneness

The test is the same as for any chicken: the thickest part of the thigh should reach at least 75 °C, as FSANZ advises for all poultry. Because the bird is flat, the probe is easier to place.

## Faults and their causes

A bird that curls up as it cooks has not been pressed flat enough or the breastbone has not been cracked; skewers prevent it. Burnt wing tips and thin edges come from leaving them exposed. Uneven colour on the barbecue usually means the fire was too hot directly beneath the thickest part; the bird is better cooked over moderate heat with the lid closed. Cutting too far from the backbone, into the thigh, takes away part of the oyster and opens the meat to drying.

## Variations

The backbone can be cut out with a heavy knife rather than shears, pressing down through the bones. A bird may be partly boned once flattened, the breastbone and ribs removed and the leg and wing bones left in, which gives a flat piece that cooks and carves very easily. Quail, guinea fowl, poussin and small turkeys are all spatchcocked the same way. Marinades penetrate a flattened bird well, and the method is the basis of many grilled chicken dishes, among them the Portuguese style with piri piri.`,
    sources: [{ work: "food-lab" }, { work: "alexander" }, { work: "larousse" }],
    suits: ["whole-chicken"],
    related: ["roasting-a-whole-bird", "grilling-and-barbecuing", "breaking-down-a-chicken", "knives"],
    practice: [
      {
        name: "Spatchcocked chicken roasted over potatoes",
        serves: 4,
        shows:
          "The flattened bird in the oven. It cooks in about three-quarters of an hour, the breast and legs reach their temperatures together, and the juices fall onto the potatoes beneath.",
        ingredients: [
          "1 whole chicken, about 1.6 kg",
          "3 tsp salt",
          "1 kg desiree potatoes, cut into 1 cm slices",
          "2 tbsp olive oil",
          "4 cloves garlic, unpeeled and lightly crushed",
          "3 sprigs rosemary",
        ],
        steps: [
          "Spatchcock the chicken as the method describes and keep the backbone for stock. Salt it on both sides and leave it uncovered in the refrigerator for at least an hour, or overnight.",
          "Heat the oven to 220 °C (200 °C fan). Toss the potatoes in a roasting tin with the oil, garlic, rosemary and a pinch of salt and spread them in an even layer.",
          "Pat the chicken dry and lay it skin side up on the potatoes, the legs spread outward and the wing tips tucked under.",
          "Roast for 45 to 50 minutes, until the skin is deep brown and a thermometer in the thickest part of the thigh reads 75 °C.",
          "Lift the chicken onto a board to rest for 10 minutes. Meanwhile return the potatoes to the oven to crisp. Cut the bird into quarters with shears to serve.",
        ],
      },
      {
        name: "Barbecued spatchcocks with piri piri",
        serves: 4,
        shows:
          "Small birds flattened for the barbecue, where a whole bird would char outside before cooking through. The lid and a moderate fire finish them evenly.",
        ingredients: [
          "4 spatchcocks, about 500 g each",
          "6 red bird's eye chillies, chopped",
          "4 cloves garlic, chopped",
          "2 tsp sweet paprika",
          "2 tsp salt",
          "80 ml olive oil",
          "2 tbsp red wine vinegar",
          "1 lemon, juiced",
        ],
        steps: [
          "Spatchcock each bird as the method describes and press it flat.",
          "Blend the chillies, garlic, paprika, salt, oil, vinegar and lemon juice to a coarse paste. Set aside 3 tablespoons for basting, before it touches the raw chicken. Rub the rest over the birds and leave them in the refrigerator for 2 hours, or overnight.",
          "Heat a barbecue with a lid to a moderate heat, about 180 to 200 °C under the lid.",
          "Lay the birds skin side down and cook for 8 to 10 minutes, until the skin is browned and marked. Turn them, close the lid and cook for 12 to 15 minutes more, brushing with the reserved paste in the last few minutes, until a thermometer in the thickest part of the thigh reads 75 °C.",
          "Rest the birds for 5 minutes before serving.",
        ],
      },
    ],
  },
  {
    slug: "duck",
    kind: "ingredient",
    parent: "meat",
    name: "Duck",
    summary: "A rich, dark-fleshed bird with a thick layer of fat beneath the skin, cooked by rendering that fat while keeping the breast pink.",
    aka: ["duck breast", "duck breasts", "duck leg", "duck legs", "duck maryland", "duck marylands", "whole duck", "pekin duck", "duckling"],
    body: `Duck is a water bird whose meat is entirely dark, its breast as red as a chicken's leg, and whose body is wrapped in a layer of fat that insulates it against cold water. Most duck sold in Australia is of the Pekin breed, raised indoors, and is sold whole, as breasts, and as legs, which Australian butchers also call duck marylands. Muscovy duck, a separate species that is leaner and more strongly flavoured, is occasionally available.

## Structure

A duck flies, or its wild ancestors did, for long distances, and both its breast and its legs are made largely of slow-twitch fibres rich in myoglobin. The breast is therefore dark red and has a flavour closer to that of red meat than of chicken. Beneath the skin lies a layer of fat that can be a centimetre thick over the breast. The legs are dense, with plenty of connective tissue, and need long cooking to become tender.

## A short history

The domestic duck descends from the wild mallard, except the Muscovy, which was domesticated separately in South and Central America. China has kept ducks longer than anywhere and made the most of them. The roast duck of Beijing, its skin dried and glazed and roasted until it shatters, was a dish of the imperial court before it was sold in the city's restaurants, and the Cantonese roast duck hanging in the window of a barbecue shop is its southern relative. The Pekin breed, a white duck developed in China, reached the United States in 1873 and is the breed of most commercial duck in the West, Australia's included. In the south-west of France, where ducks and geese were fattened for foie gras, the legs were preserved as confit in their own fat, and the breast of the fattened duck, the *magret*, came to be cooked like a steak and served pink.

## Buying and storing

Duck is sold fresh and frozen in supermarkets, poultry shops and Asian butchers. Breasts weigh about 200 to 300 g each, and one serves one or two. A whole duck of about 2 kg serves three or four. It keeps for two to three days in the refrigerator.

## The pan

A heavy frying pan of stainless steel or cast iron, wide enough to hold the breasts without crowding, does everything a duck breast needs; a non-stick pan works but browns less well. A whole duck is roasted on a rack over a deep tin, since the bird gives up a great deal of fat, and the tin is emptied once or twice during the cooking. The fat is strained into a clean jar and kept in the refrigerator, where it lasts for months and serves for roasting potatoes and for the next confit.

## Rendering the skin

Most of the cooking of duck is the management of its fat. Left as it is, the layer beneath the skin stays thick and rubbery, and the skin cannot crisp. The fat is *rendered*, melted out by slow, steady heat, until the skin is thin, brown and brittle. For a breast, the skin is scored in a close crosshatch without cutting into the meat, which lets the fat escape. The breast is set skin side down in a cold, dry pan, then heated gently over medium-low heat, so that the fat melts out before the skin colours. After 10 to 15 minutes, when much of the fat has melted out and the skin is deep golden, the breast is turned to cook briefly on the flesh side, and then rested. The fat is poured off as it collects and kept; duck fat is excellent for roasting potatoes.

## Breast and legs

The breast and the legs are best cooked differently. Restaurants serve the breast pink, at a core temperature in the mid-50s, as one would serve lamb, and French cookery has long treated the *magret* as a red meat in this respect. This is below the 75 °C that FSANZ advises for all poultry, a figure that would make duck breast grey and dry, and the cook should know that the choice to serve it pink departs from the official guidance. The legs, by contrast, are cooked long and slowly, braised or confited, until their connective tissue has softened.

**Confit** is the classical method for the legs, from the south-west of France. They are salted overnight with garlic, thyme and pepper, rinsed and dried, then submerged in duck fat and cooked very gently, in an oven at about 120 to 140 °C, for two to three hours, until the meat is tender enough to pull from the bone. Stored covered in their fat in the refrigerator, they keep for weeks, and are crisped skin side down in a pan or a hot oven before serving.

## Roasting a whole duck

A whole duck has proportionally less meat than a chicken and much more fat. The skin is pricked all over, without piercing the flesh, so the fat can run out, and the bird is roasted on a rack over a tin to catch it. A preliminary blanching in boiling water, or a scalding as used for Peking duck, tightens the skin and helps it crisp. Because the breast is done long before the legs, many cooks roast the whole bird only when they intend it well done, as Chinese roast duck is, and otherwise cook the breasts and legs separately.`,
    sources: [{ work: "larousse" }, { work: "alexander" }, MCGEE_MEAT, { work: "fsanz" }],
    substitutes: [{ slug: "chicken-maryland", name: "Chicken maryland", note: "For confit or braising; milder and much leaner" }],
    related: ["render", "roasting-a-whole-bird", "chicken", "safe-internal-temperatures", "duck-fat"],
    practice: [
      {
        name: "Duck breast with orange",
        serves: 2,
        shows:
          "Rendering the fat: the scored skin set in a cold pan and heated slowly, so that the fat melts out before the skin browns and what is left is thin and crisp.",
        ingredients: [
          "2 duck breasts, about 250 g each",
          "1 tsp salt",
          "1 orange, zested and juiced",
          "1 tsp honey",
          "60 ml chicken stock",
          "1 tsp red wine vinegar",
          "10 g butter, cold",
        ],
        steps: [
          "Score the skin of each breast in a close crosshatch, the lines about 1 cm apart, cutting through the fat but not into the meat. Salt both sides, ideally an hour ahead, and pat dry.",
          "Heat the oven to 180 °C (160 °C fan). Lay the breasts skin side down in a cold, dry, heavy ovenproof frying pan and set it over a medium-low heat. Cook for 12 to 15 minutes without moving them, pouring off the fat into a heatproof jar as it gathers, until the skin is thin, deep golden and crisp.",
          "Turn the breasts and cook the flesh side for a minute. FSANZ advises that all poultry be cooked to 75 °C; for that, put the pan in the oven for 8 to 10 minutes, until a thermometer in the thickest part reads 75 °C. Restaurants take duck breast off at about 55 °C, when it is pink, a choice the article explains and one that departs from the official advice.",
          "Rest the breasts skin side up on a board for 5 minutes. Pour all but a teaspoon of fat from the pan, add the orange zest and juice, the honey, the stock and the vinegar and boil for 2 to 3 minutes, until syrupy. Off the heat, swirl in the butter.",
          "Slice the breasts across and serve with the sauce spooned beside, not over, the skin.",
        ],
      },
      {
        name: "Duck leg confit",
        serves: 4,
        shows:
          "The legs cooked as their connective tissue requires: salted overnight, then held submerged in fat at a low heat for hours until the meat falls from the bone, and finished by crisping the skin.",
        ingredients: [
          "4 duck marylands, about 300 g each",
          "2 tbsp salt",
          "4 cloves garlic, crushed",
          "6 sprigs thyme",
          "2 bay leaves, crumbled",
          "1 tsp black peppercorns, crushed",
          "1 l duck fat",
        ],
        steps: [
          "Rub the duck legs with the salt, garlic, thyme, bay and pepper. Lay them in a dish, cover and refrigerate for 12 to 24 hours.",
          "Heat the oven to 130 °C (110 °C fan). Rinse the salt from the legs and pat them very dry. Lay them in a single layer in an ovenproof dish into which they fit snugly.",
          "Melt the duck fat and pour it over the legs to cover them completely.",
          "Cook in the oven for 2½ to 3 hours, until the meat is tender enough to pull from the bone with a fork. The fat should barely shiver, never bubble.",
          "Use at once, or cool the legs in their fat and keep them covered by it in the refrigerator for up to two weeks.",
          "To serve, lift the legs from the fat, scraping off the excess, and crisp them skin side down in a heavy frying pan over a medium heat for 8 to 10 minutes, then turn and heat through for a few minutes, until the skin is brown and crackling.",
        ],
      },
    ],
  },
  {
    slug: "free-range-barn-and-caged-in-australia",
    kind: "essay",
    name: "Free range, barn and caged in Australia",
    summary: "What the housing claims on Australian chicken meat and eggs mean, who sets them, and what they do and do not promise.",
    body: `Chicken meat and eggs in Australian shops carry words that describe how the birds were kept: caged, cage-free, barn-laid, barn-raised, free range, organic, RSPCA Approved. A cook can taste little difference between most of them and cannot see the farm, so they are taken on trust. What each claim promises depends on whether it appears on meat or on eggs, since the two industries keep different birds in different ways and the claims are governed by different rules.

## Two industries

The chickens raised for meat and the hens kept for eggs are different birds. Meat chickens, called *broilers* in the industry, are bred to grow quickly and are processed young, at a few weeks of age. Laying hens are lighter breeds that produce an egg on most days and are kept for a year or more. The housing problems the two industries face are correspondingly different. A meat chicken lives a short time on the floor of a shed, and the main questions about its welfare are how crowded the shed is, how fast the bird is made to grow, and whether it can go outside. A laying hen lives much longer, and the main questions are whether she is kept in a cage, how much space she has, and whether she can range outdoors.

## Chicken meat

Meat chickens in Australia are not kept in cages, whatever the label says or omits. The Australian Chicken Meat Federation (ACMF), the industry's peak body, states that all commercial meat chickens are raised on the floor of large sheds, on a litter of wood shavings or rice hulls, and a conventional bird spends its whole life indoors. A "cage-free" claim on chicken meat is therefore true of all of it, and distinguishes nothing.

Nor are meat chickens given hormones. The belief that they are is widespread, but hormones are not approved for use in Australian poultry and have not been used for decades; the ACMF and independent sources such as CHOICE agree on this. The speed at which modern meat chickens grow is the result of breeding and feeding.

The welfare claims on chicken meat concern space and outdoor access. The ceiling on stocking density in a conventional shed, set by the code of practice the states adopt, is 40 kg of live bird per square metre of floor. The RSPCA Approved scheme, a certification run by the RSPCA, sets a lower ceiling, of 28 to 34 kg per square metre according to how the shed is ventilated, with a further reduction due from 2031, and requires enrichment such as perches and bales for the birds to use. RSPCA Australia reports that most Australian meat chickens are now raised to its standard, so much of the supermarket's ordinary chicken carries the RSPCA mark without any claim to be free range.

Free-range meat chickens are housed in sheds by night and given access to an outdoor range by day, once they are old enough to be feathered. The term is not defined in law for chicken meat in the way it is for eggs. It is given meaning by certification schemes, among them the RSPCA's free-range standard, Free Range Egg and Poultry Australia, and the organic certifiers, which set the conditions of outdoor access, range area and stocking density, and audit farms against them. A free-range claim without the name of a scheme behind it is backed only by the general prohibition on misleading conduct in the Australian Consumer Law.

That prohibition has been tested. In 2013 the Federal Court found, in proceedings brought by the Australian Competition and Consumer Commission (ACCC), that the processors of Steggles chicken had misled consumers by describing their barn-raised birds as "free to roam" when the birds were kept in sheds at densities that left each less space than a sheet of A4 paper; the companies were ordered to pay $400,000 in penalties between them. The ACMF, which had made similar claims on its website, was ordered to pay $20,000. The court held that a phrase evoking open space has to correspond to what the birds actually experience.

## Eggs

Eggs are sold under three housing systems. **Caged** eggs, called cage eggs in the industry, come from hens kept in groups in wire cages inside a shed. **Barn-laid** or cage-free eggs come from hens that move freely about the floor of a shed, often on several levels, but do not go outside. **Free-range** eggs come from hens that are housed in a shed and have access to an outdoor range during the day.

The conventional cage is being phased out. The national Animal Welfare Standards and Guidelines for Poultry, endorsed by the state and territory agriculture ministers, provide for an end to conventional cages, with 2036 as the latest date; each state and territory must enact the change in its own law and sets its own timetable. Furnished cages, which give hens more space and a nest and perch, are not part of that phase-out. The shift in buying has run ahead of the regulation. Figures published by Australian Eggs, the industry's research body, for 2024-25 show free-range eggs at about 57 per cent of supermarket sales by volume, barn-laid at about 28 per cent and cage eggs at about 13 per cent, a share that has fallen steadily for a decade.

## The free-range egg standard

Free range is the one housing term with a national legal definition, and it applies only to eggs. The Australian Consumer Law (Free Range Egg Labelling) Information Standard 2017, which the ACCC enforces, has applied to all eggs sold since 26 April 2018. Under it, eggs may be labelled free range only if they were laid by hens that had meaningful and regular access to an outdoor range during daylight hours during the laying cycle, that were able to roam and forage on the range, and that were kept at an outdoor stocking density of no more than 10,000 hens per hectare. The stocking density must be stated prominently on the carton.

The figure of 10,000 hens per hectare was the most contested part of the standard. The earlier Model Code of Practice for poultry had recommended no more than 1,500 hens per hectare for free range, and consumer and welfare groups, CHOICE and the RSPCA among them, argued that the new ceiling was too high to match what shoppers imagined the words to mean. Industry groups argued that higher densities were workable with good range management. The standard settled the question by requiring disclosure: a carton must say how many hens were kept on each hectare, and the buyer can compare. Cartons commonly state 1,500 or fewer, 2,500, or 10,000.

The standard says nothing about conditions inside the shed, the size of the flock, beak trimming, or how many hens in a large flock actually go outside. "Meaningful and regular access" is assessed on the farm as a whole, and a producer whose hens rarely use the range can still meet it if the access is genuinely provided and the hens are not prevented from using it.

## Certification schemes

Beyond the legal minimum, independent schemes set stricter conditions and audit farms against them. RSPCA Approved covers barn and free-range eggs, and its free-range farms keep no more than 1,500 hens per hectare outdoors, or up to 2,500 where the hens are rotated between areas of range. Certified organic eggs and chicken, under certifiers such as Australian Certified Organic and NASAA, require free-range access at lower outdoor densities, organic feed and restrictions on routine medication. Free Range Egg and Poultry Australia certifies its own members. Each scheme's standards are published and differ in detail, and the logo of a recognised scheme carries more information than an unqualified claim.

## What the labels do and do not tell the cook

The housing of a hen has little direct effect on the eating quality of her eggs. As McGee explains, the flavour of an egg depends chiefly on its freshness and on the hen's feed, and a hen on range eats a more varied diet than one indoors but not necessarily a better one; the colour of the yolk follows the pigments in the feed, and a deep yellow yolk can be produced in any system by adding marigold or capsicum extracts to the ration. The colour of the shell depends on the breed.

For chicken meat, most free-range birds in Australia are of the same fast-growing breeds as conventional birds, sometimes grown a little longer, and the difference in flavour and texture is generally slight. A bird of a slower-growing breed, or one grown to an older age whatever its housing, has firmer meat and a more pronounced flavour, and some small producers sell birds on this basis, stating the breed and age on the label.

For the most part the labels describe the life of the animal rather than the food. A household that chooses among them is choosing on welfare, and the reliable guide to what it is paying for is the standard named on the packet: the ACCC's definition and the stated stocking density for free-range eggs, and the name of a certification scheme for anything else.`,
    sources: [{ work: "accc" }, { work: "acmf" }, { work: "mcgee", where: "Chapter 2, Eggs" }],
    related: ["chicken", "the-egg", "buying-meat-in-australia", "whole-chicken"],
  },
  {
    slug: "maryland",
    kind: "term",
    name: "Maryland",
    summary: "The Australian name for a chicken's whole leg, the thigh and drumstick joined at the knee.",
    body: `In Australia a *maryland* is the whole leg of a chicken, the thigh and the drumstick in one piece, on the bone and with the skin on. It is called a leg quarter in the United States and simply a chicken leg in Britain. The term is also applied to the legs of duck, and duck marylands are the usual cut for confit.

The name is borrowed from *chicken Maryland*, a dish of fried chicken named for the American state. Escoffier gave a version, crumbed and fried in butter, in *Ma Cuisine*, and hotel kitchens served it with garnishes such as fried banana and corn fritters. The dish has largely gone from Australian menus, while the name has stayed with the cut. In a recipe, a maryland may be roasted or braised whole, or divided at the knee into a thigh cutlet and a drumstick.`,
    sources: [{ work: "acmf" }, { work: "larousse" }],
    see: "chicken-maryland",
    related: ["chicken-maryland", "chicken-thigh", "chicken-drumstick", "duck"],
  },
  {
    slug: "supreme",
    kind: "term",
    name: "Supreme",
    summary: "A chicken breast with the first joint of the wing left attached, the skin on.",
    body: `A *supreme* (in French *suprême*) is a breast of chicken taken from the carcase with the first joint of the wing, the drumette, left attached, usually with the skin on and the wing bone cleaned of meat. The rest of the breast is boned. In restaurant use it is also called an airline breast or a French-trimmed breast, and it is sold by specialist poultry shops in Australia, often to order.

The wing bone gives the piece a handle and a shape that holds well on the plate, and it slows the cooking a little at the thick end of the breast. A supreme is usually seared skin side down until the skin is crisp, then finished in the oven and rested before serving. In older French usage *suprême* also named the breast fillet of any bird, and *sauce suprême* is a velouté of chicken stock enriched with cream, a classical accompaniment to it.`,
    sources: [{ work: "larousse" }, { work: "pepin" }],
    see: "chicken-breast",
    related: ["chicken-breast", "breaking-down-a-chicken", "chicken-wing"],
  },
  {
    slug: "crown",
    kind: "term",
    name: "Crown",
    summary: "A whole bird with the legs, and usually the back, removed, leaving both breasts on the bone.",
    body: `A *crown* is the two breasts of a bird left joined on the breastbone, with the legs removed and usually the backbone and the lower part of the carcase cut away. The wings are sometimes left on. The term is most used of turkey and chicken, and in Australia a turkey crown is a common choice for Christmas when a whole bird would be too large.

Roasting the breast as a crown keeps it on the bone and under its skin, which protects the meat from drying, while sparing it the long cooking that the legs would need. The legs, removed beforehand, are cooked separately, often braised or confited, and each part reaches its proper temperature without the compromise that a whole roast requires. A crown is carved by cutting each breast from the bone in one piece and slicing it across the grain. The term should not be confused with a *crown roast*, a rack of lamb or pork tied into a ring with the bones upward.`,
    sources: [{ work: "larousse" }, { work: "pepin" }],
    see: "roasting-a-whole-bird",
    related: ["roasting-a-whole-bird", "chicken-breast", "carving", "breaking-down-a-chicken"],
  },
  {
    slug: "what-makes-fish-different",
    kind: "essay",
    name: "What makes fish different",
    summary: "Why the flesh of fish is soft, pale and quick to cook, why it spoils sooner than meat, and where its smell comes from.",
    body: `Fish and the meat of land animals are both muscle, built of the same proteins and changed by heat in broadly the same way. Yet a fillet of fish cooks in a few minutes where a steak of the same thickness takes much longer, falls into flakes where meat holds together, and turns stale in days where beef improves for weeks. The differences arise from the conditions in which fish live. A fish is supported by water, lives at the temperature of the water around it, and moves in a way quite unlike an animal on legs, and each of these facts leaves its mark on the flesh.

## Muscle built for swimming

The muscle of a fish is arranged in a series of short blocks called *myotomes*, stacked along the body like the segments of a folding screen, each joined to the next by a thin sheet of connective tissue, the *myocomma* (plural *myocommata*). The fibres within each block are short, running only from one sheet to the next. Contracting the blocks in sequence flexes the body from side to side and drives the fish forward. When fish is cooked, the thin sheets of connective tissue soften and give way, and the blocks separate. These blocks are the flakes of cooked fish, and their size and shape, broad in a snapper, fine in a whiting, reflect the arrangement of the muscle in each species.

Most of the muscle in most fish is white. A fish spends much of its time drifting or cruising slowly, and moves fast only in short bursts, to strike prey or escape. The white muscle that powers those bursts is made of fast-twitch fibres, like the breast of a chicken, with little myoglobin. A narrow band of darker muscle runs along each side beneath the skin, following the lateral line; this is slow-twitch muscle, rich in myoglobin and fat, which keeps the fish cruising steadily. In fish that swim continuously over great distances, such as tuna, the dark muscle is far more extensive, and the flesh as a whole is red. The pink to orange colour of salmon and trout has another cause: it is a pigment, astaxanthin, that the fish take from the crustaceans they eat in the wild and from their feed when farmed.

## Little connective tissue

Because a fish's body is buoyed up by water, its muscles do not have to bear its weight against gravity, and it needs much less of the connective tissue that gives the meat of land animals its strength. McGee notes that fish muscle has only a fraction of the collagen found in beef, and that the collagen it has is weaker. In cold-water species, whose bodies never become warm, the collagen is adapted to low temperatures and breaks down at much lower temperatures than the collagen of a mammal, dissolving into gelatine at temperatures that would leave a beef tendon unchanged. There is therefore no tough fish in the sense that there is tough beef, and no fish needs long cooking to become tender; the exceptions, such as octopus and squid, are not fish.

## Proteins adapted to the cold

The proteins of fish muscle are also adapted to the temperature at which the fish lives, and those of cold-water fish unfold at lower temperatures than those of warm-blooded animals. McGee gives the stages for fish as a whole: the flesh begins to shrink as its proteins coagulate at about 50 °C, and begins to lose juice and become dry at about 60 °C, some ten degrees below the corresponding points for meat, so that the margin between underdone and overdone is both narrow and low. A fillet a couple of centimetres thick reaches 55 °C at its centre within minutes in a hot pan, and a minute or two later it has gone too far.

Fish muscle also contains enzymes that break down protein, and in some species these become more active as the flesh warms, before heat destroys them at about 55 to 60 °C. Cooking such fish very slowly, so that they spend a long time in the range in which the enzymes are active, can leave the flesh soft and mushy. Quick cooking passes through that range before the enzymes have done much harm.

## Fat

Fish vary in fat far more than meat does. Lean white fish such as flathead, whiting and snapper store most of their fat in the liver and have less than 2 or 3 per cent in their flesh. Oily fish such as salmon, mackerel, sardines and mullet carry fat in the flesh itself, sometimes more than 10 per cent and varying with the season and the fish's condition. The fat of fish is liquid at the temperature of cold water, and it is highly unsaturated, rich in the omega-3 fatty acids for which fish is valued in the diet. The same unsaturation makes it prone to oxidation, which gives stale oily fish a rancid, painty flavour and shortens the keeping life of oily fish, frozen as well as fresh.

Oily fish tolerate cooking better than lean, for the same reason marbled beef does: the fat lubricates the fibres and masks some of the dryness of overcooking. They also suit methods, such as grilling and smoking, that would dry a lean fish quickly.

## Why fish smells

Perfectly fresh fish smells faintly of the sea, or of very little. The smell recognised as fishy develops after death. Saltwater fish contain a compound called trimethylamine oxide (TMAO), which they use to balance the salt in the water around them and which has no smell. After the fish dies, bacteria and enzymes in its flesh convert TMAO into **trimethylamine** (TMA), which has the characteristic stale, fishy odour. The amount of TMA grows with time, and its smell is a direct measure of staleness. Freshwater fish contain little TMAO and seldom develop this smell, though they may have muddy or earthy flavours of their own, from compounds produced by algae in the water.

Two practical consequences follow. Acids such as lemon juice or vinegar react with TMA and bind it into a form that does not evaporate, so the old habit of serving lemon with fish does reduce a fishy smell; rinsing the surface of a fillet in cold water also removes some. And the oxidation of the unsaturated fats, particularly during cooking, produces other smells that fill the kitchen when fish is fried, which ventilation and quick cooking keep down.

## Why fish spoils quickly

The enzymes and bacteria of fish are adapted to the temperature of the water the fish lived in, which for many species is not far above that of a refrigerator. They remain active at temperatures that would slow those of a land animal almost to a halt, and the flesh deteriorates correspondingly sooner. Fish is therefore kept as cold as possible, ideally on ice at close to 0 °C, and eaten within a day or two of purchase. The ageing that improves beef has no counterpart in most fish; though some Japanese chefs rest certain species for a short time after the stiffness of rigor mortis has passed, fish is generally at its best as fresh as it can be had.

## A short history

Because fish spoils so quickly, most of the fish eaten away from the coast was for most of history preserved. The cod of the North Atlantic was dried in the wind as stockfish in Norway, or salted and dried as salt cod, which became a staple of Portugal and Spain and remains one. Herring was salted and packed in barrels in the Baltic and the North Sea. The Romans made *garum*, a sauce of fish fermented in salt, much as the cooks of South-East Asia make fish sauce today. The fast days of the Church, on which meat was forbidden, kept the demand for these preserved fish high across Catholic Europe for centuries. Fresh sea fish became ordinary food far inland only with the railways and ice in the nineteenth century, and with refrigeration in the twentieth.

## What this means for the cook

These facts explain most of the rules for cooking fish. It is cooked briefly and to a low temperature, judged by the change from translucent to opaque and by the readiness of the flakes to separate, and taken from the heat a moment before it seems done. It is handled gently once cooked, because there is little connective tissue to hold it together. It is bought by smell and appearance, kept cold, and cooked soon. And because its proteins set at such low temperatures, it can be cured in acid, as in ceviche, or eaten raw, in which case its freshness and its source become a matter of safety as well as quality.`,
    sources: [MCGEE_FISH, { work: "modernist" }, { work: "food-lab" }],
    related: ["cooking-fish-through", "buying-fresh-fish", "fish", "proteins-and-heat", "ceviche"],
    practice: [
      {
        name: "Snapper ceviche",
        serves: 4,
        shows:
          "How readily the proteins of fish are set. Lime juice alone turns the surface of the fish opaque and firm in minutes, with no heat at all. Acid does not make fish safe, so the fish is bought for eating raw.",
        ingredients: [
          "400 g snapper fillet, skinless and pin-boned, sold for eating raw",
          "1 tsp salt",
          "½ red onion, very thinly sliced",
          "125 ml lime juice",
          "1 long red chilli, finely chopped",
          "15 g coriander, chopped",
        ],
        steps: [
          "Keep the fish in the coldest part of the refrigerator until the moment it is cut, and chill the serving bowl.",
          "Soak the onion in iced water for 10 minutes to soften its bite, then drain it well.",
          "Cut the fish into 1.5 cm dice, put it in the chilled bowl and toss it with the salt. Leave it for 2 minutes.",
          "Add the lime juice and chilli and toss. Leave the bowl in the refrigerator for 5 to 10 minutes, until the outside of each piece has turned opaque and the centre is still translucent.",
          "Fold in the onion and coriander and serve at once, with the juice.",
        ],
      },
      {
        name: "Grilled blue mackerel with lemon",
        serves: 4,
        shows:
          "Why oily fish suit fierce heat. The fat in the flesh keeps mackerel moist under a grill hot enough to blister the skin, where a lean fillet would dry in the same time.",
        ingredients: ["4 blue mackerel, about 300 g each, scaled and gutted", "2 tsp salt", "2 tbsp olive oil", "1 lemon, cut into wedges"],
        steps: [
          "Cut three slashes to the bone on each side of each fish. Salt them inside and out and leave them for 15 minutes.",
          "Heat the oven grill on high, or a barbecue, for 10 minutes. Pat the fish dry and rub them with the oil.",
          "Grill the fish on an oiled tray about 10 cm below the element, or directly on the barbecue, for 4 to 5 minutes on each side, until the skin is blistered and browned and the flesh at the thickest point lifts easily from the backbone.",
          "Serve at once with the lemon.",
        ],
      },
    ],
  },
  {
    slug: "buying-fresh-fish",
    kind: "essay",
    name: "Buying fresh fish",
    summary:
      "How to judge the freshness of whole fish and fillets, what the names on Australian fish labels mean, how to choose sustainably, and how to store what is bought.",
    body: `Fish deteriorates faster than any other flesh the cook buys, and its quality depends more on how it has been handled between the water and the kitchen than on almost anything the cook does afterwards. Buying it well means judging freshness by eye, nose and touch, knowing what the fish actually is, and knowing whether its stock can bear being fished.

## Signs of freshness in whole fish

A whole fish shows its condition more plainly than a fillet, and is the easier to judge. The eyes should be clear, bright and full, standing proud of the head; as a fish ages they cloud, flatten and sink. The gills, lifted at the edge of the gill cover, should be bright red to deep pink and moist; with time they turn brown or grey and become slimy. The skin should be shiny, with the scales firmly attached and the natural colours of the species vivid, and any coating of slime should be clear rather than milky or yellow. The flesh should be firm and spring back when pressed with a finger; a dent that remains marks a fish that has softened with age or rough handling.

The smell is the surest test. A fresh sea fish smells of the sea, of seaweed or cucumber, or of very little. A sour, fishy or ammoniac smell, from the trimethylamine produced as the flesh deteriorates, means the fish is stale, and no cooking will remove it. The belly cavity of a gutted fish should be clean, with no discoloration along the backbone.

## Fillets and steaks

A fillet hides some of these signs, and it is judged by the flesh alone. Fresh fillets look moist and slightly translucent, with a bright, even colour and a cut surface that shines. The flakes should hold together without gaps or tears, a condition called *gaping* that comes with age and with rough handling. Edges that have dried, yellowed or browned, flesh that looks dull or chalky, and liquid pooling in the tray all suggest a fillet that has been cut for some time. Fillets with the skin on keep better than skinned ones, and the skin is a further guide to identity and freshness.

## Whole fish or fillets

Buying whole fish has several advantages. Its freshness can be judged more surely; the fish can be identified by its appearance; it keeps a little longer, because its flesh is not exposed; and its head and frame make stock. The price per kilogram is lower, but the yield of fillet from a round fish is often less than half of its whole weight, so the cost of the edible meat is not always lower. A fishmonger will scale, gut and fillet a fish on request, which gives the cook the assurance of the whole fish with none of the work. Fillets are the practical choice for most households, and a good fishmonger with a quick turnover sells fillets as fresh as the whole fish beside them.

## Frozen fish

Fresh is not always better than frozen. Fish frozen quickly on the boat soon after it is caught, and kept frozen without interruption, may be in better condition when thawed than a fresh fish that has spent a week on ice between the boat and the counter. Much of the prawns, squid and fish sold as "fresh" in Australia has been frozen and thawed for display, and the ticket does not always say so; a fishmonger will say on request. Thawed fish should not be refrozen.

## The Australian Fish Names Standard

The same fish has often been sold under several names in different states, and the same name has been used for several unrelated fish. The Australian Fish Names Standard, AS 5300, maintained by a committee under the Fisheries Research and Development Corporation, sets out a single standard name for each species of fish and seafood produced or traded in Australia, together with its scientific name. The standard is voluntary for the domestic market, but it is widely followed by fish markets and retailers, and it is the reference for anyone who wants to know which fish a name refers to. It covers some thousands of species, and it has particular value for names that were once used loosely. "Flake", for instance, had been applied to many sharks, some of them imported, and is now reserved for gummy shark and its New Zealand relative, rig.

Separately from the name, the Food Standards Code requires fish and seafood sold unpackaged in Australian shops to be labelled with its country of origin, and packaged seafood carries the country of origin label common to other packaged foods. Imported fish, which makes up a large share of what Australians eat, can be identified this way.

## Sustainability

Many of the world's fisheries are fully exploited or overfished, and some fishing and farming methods damage habitats or take a heavy bycatch of other species. The most widely used guide for Australian shoppers is *GoodFish: Australia's Sustainable Seafood Guide*, published by the Australian Marine Conservation Society, which assesses the species and fisheries sold in Australia and rates each as Better Choice, Eat Less or Say No, on the familiar green, amber and red pattern. The ratings depend on the fishery and method as well as the species, so the same fish may be rated differently according to where and how it was caught or farmed, and the guide is updated as stocks change.

Certification labels offer a second guide. The blue label of the Marine Stewardship Council (MSC) marks wild-caught seafood from fisheries certified against its standard, and the Aquaculture Stewardship Council (ASC) certifies farmed seafood. Neither covers every well-managed fishery, and small Australian fisheries that are well managed may carry no label at all. A fishmonger who can say where and how a fish was caught is a further guide.

## Storing fish at home

Fish is kept as cold as possible from the moment it is bought. It travels home in an insulated bag with an ice brick, and goes at once into the coldest part of the refrigerator, which should be at or below 5 °C. It keeps best on ice: a whole fish or fillets are set on a rack or in a colander over a container, covered with a sealed bag of ice or set on ice under plastic wrap, so that the meltwater drains away and does not soak the flesh. Kept this way, a whole gutted fish may keep for two or three days, and fillets for a day or two; without ice, they are best cooked the day they are bought. Whole fish should be gutted promptly, since the gut contains the enzymes and bacteria that spoil the flesh fastest.

Fish to be frozen is wrapped closely to exclude air, which causes freezer burn and the oxidation of its fats. Lean white fish keeps for several months at −18 °C; oily fish for less, as its fat turns rancid even when frozen. Frozen fish is thawed overnight in the refrigerator, or, sealed in a bag, in cold water, and is cooked soon after it has thawed.`,
    sources: [{ work: "afns" }, MCGEE_FISH, { work: "alexander" }, { work: "fsanz" }],
    related: ["what-makes-fish-different", "fish", "shellfish", "filleting-a-round-fish", "freezing", "thawing"],
    practice: [
      {
        name: "Fish of the day with brown butter and capers",
        serves: 2,
        shows:
          "Buying by group rather than by name. The recipe asks for a firm white fish, and the cook buys whichever snapper, barramundi or blue-eye trevalla on the counter passes the tests of eye and nose, and cooks it the same day.",
        ingredients: [
          "2 firm white fish fillets, skin on, about 180 g each",
          "½ tsp salt",
          "1 tbsp vegetable oil",
          "40 g butter",
          "1 tbsp capers, rinsed",
          "1 tbsp lemon juice",
          "1 tbsp parsley, chopped",
        ],
        steps: [
          "At the fishmonger, choose fillets that are moist, bright and slightly translucent, without gaping or pooled liquid, and smell them. Carry them home with an ice brick and keep them on ice in the refrigerator until they are cooked, the same day.",
          "Salt the fillets on both sides 10 minutes before cooking, then pat them very dry, the skin especially.",
          "Heat the oil in a heavy frying pan over a medium-high heat until it shimmers. Lay the fillets in skin side down and press them flat with a fish slice for 15 seconds, so that the skin does not curl.",
          "Cook without moving them for 3 to 4 minutes, until the band of opaque flesh has risen about two-thirds of the way up the sides. Turn them and cook for 30 seconds to a minute, until the centre has just lost its translucence. Lift them onto warm plates, skin side up.",
          "Wipe the pan, add the butter and cook it over a medium heat until it foams and smells nutty and the solids turn light brown. Add the capers, then the lemon juice and parsley, and spoon it around the fish.",
        ],
      },
    ],
  },
  {
    slug: "filleting-a-round-fish",
    kind: "technique",
    name: "Filleting a round fish",
    summary: "Cutting the two boneless sides from a round-bodied fish such as snapper, bream or salmon, leaving the head and frame for stock.",
    body: `Fish are divided for the kitchen into two shapes. *Round fish*, which include most of those sold in Australia, such as snapper, bream, barramundi, trout, salmon and whiting, have a body that is roughly oval in section, with the eyes on either side of the head and a single fillet on each side of the backbone. *Flat fish*, such as flounder and sole, lie on one side on the sea floor, have both eyes on the upper side, and yield four narrower fillets. Filleting a round fish means cutting each side away from the backbone and ribs in a single piece, leaving a frame of bone with as little flesh on it as possible.

## Why it is done

A fishmonger will fillet a fish on request, but a cook who can do it can buy whole fish, whose freshness is easier to judge, and keep the head and frame, which make a fish stock in half an hour. Filleting at home also lets the cook choose how the fish is prepared, with the skin on or off and the belly trimmed or kept.

## Choosing a fish to fillet

A round fish of about 1 to 2 kg is the easiest to learn on: snapper, bream, barramundi and trout have a regular frame and fillets thick enough to hold together. Very small fish are fiddly and are better butterflied, and flathead, with its broad, bony head, is awkward for a beginner. The fishmonger will scale and gut the fish, which saves the messiest part of the work. A fish that has been dead for some hours, past the stiffness of rigor, gives up its pin bones more easily than one straight from the water.

## Equipment

A filleting knife has a thin, flexible blade about 15 to 20 cm long, which bends to follow the bones. A sharp boning knife or a small chef's knife will do. A filleting knife does one job, and for a household that fillets fish only now and then a flexible boning knife, which also bones meat and joints poultry, is the better buy. Fish scales are removed with a scaler or the back of a knife; a pair of fish tweezers or clean needle-nose pliers removes the pin bones. The work is easiest on a board set on a damp cloth, with paper towels to hand, since the fish is slippery.

## Method

1. Scale the fish if the skin is to be eaten. Hold it by the tail, ideally in a sink or inside a large plastic bag to contain the scales, and scrape from the tail towards the head against the lie of the scales. Rinse it and pat it dry.
2. If the fish has not been gutted, slit the belly from the vent to the gills and pull out the innards, then rinse the cavity and scrape away the dark blood line along the backbone.
3. Lay the fish on its side with its back towards you. Make a cut behind the head and the gill cover, angled towards the head, down to the backbone but not through it.
4. Turning the knife flat, cut along the back from the head to the tail, just above the dorsal fin, through the skin and a little way into the flesh, so that the knife can be felt riding on the spine.
5. Return to the head end and with long, smooth strokes work the knife along the top of the backbone, keeping the blade angled slightly down against the bone, lifting the fillet away with the other hand as it frees. Over the rib cage, cut through the fine pin bones that join the backbone to the ribs, or follow the ribs over their curve; the ribs are removed later in either case. Continue to the tail, and cut the fillet free.
6. Turn the fish over and repeat on the second side, cutting again from head to tail along the back. The second side is harder because the fish no longer lies flat; working with the head away from you can help.
7. Trim each fillet. Slide the knife under the ribs at the belly end and cut them away in a thin layer. Trim the thin, fatty belly edge if it is ragged.
8. Run a fingertip along the centre of each fillet from head to tail to find the pin bones. Pull each out with tweezers, in the direction in which it points, towards the head end, holding the flesh down with a finger so that it does not tear.
9. To skin a fillet, lay it skin side down with the tail end towards you. Cut down through the flesh to the skin a centimetre from the tail, then hold the skin firmly and work the knife along between skin and flesh, the blade almost flat against the board, moving the skin from side to side against the blade rather than pushing the blade forward.

The frame, with the head (its gills removed, since they make stock bitter), is used for fish stock the same day.

## Judging the work

A well-filleted fish leaves a clean frame with the bones visible through a thin film of flesh, and two fillets with smooth surfaces, of the same shape, and without tears or steps where the knife changed angle. The yield of skinless fillet from a round fish is commonly between a third and a half of the whole weight, according to the species and the size of the head.

## Faults and their causes

A thick layer of flesh left on the frame comes from holding the blade away from the bone or from a blade too stiff to follow it. Ragged, stepped fillets come from short sawing strokes; long strokes using the whole blade give a smooth surface. A torn fillet usually results from lifting it too hard before it is free, or from a blunt knife. Fragments of rib left in the fillet show that the ribs were cut through rather than followed or trimmed. Flesh that tears as the pin bones are pulled has been pulled against the direction of the bones, or the fish is very fresh and still in rigor, when the bones hold fast; they come away more easily after some hours.

## Variations

Small fish such as sardines and garfish are often butterflied instead: the head is removed, the belly opened, and the backbone pulled out with the fingers or cut free, leaving the two fillets joined along the back. A fish to be stuffed or served whole and boneless can be boned through the back, leaving the belly intact. Flat fish are filleted by cutting down the middle line of the fish to the backbone and working each fillet away towards the edge, giving four fillets. Large fish such as salmon are filleted the same way as small, with a longer knife.`,
    sources: [{ work: "pepin" }, { work: "pro-chef" }, { work: "alexander" }],
    suits: ["fish"],
    related: ["knives", "fish-stock", "pin-bones", "buying-fresh-fish", "sharpening-and-honing"],
    practice: [
      {
        name: "Snapper in a broth from its own frame",
        serves: 4,
        shows:
          "The whole fish used. The fillets are cut from the frame, and the frame and head, their gills removed, are simmered into the broth in which the fillets are poached.",
        ingredients: [
          "1 whole snapper, about 1.5 kg, scaled and gutted",
          "1 tsp salt",
          "2 leeks, washed and thinly sliced",
          "1 bulb fennel, thinly sliced",
          "1 stick celery, sliced",
          "125 ml dry white wine",
          "1.25 l water",
          "3 sprigs thyme",
          "1 tbsp olive oil",
          "1 tbsp lemon juice",
          "1 tbsp parsley, chopped",
        ],
        steps: [
          "Fillet the snapper as the method describes, remove the pin bones and leave the skin on. Cut each fillet into two pieces and keep them on ice in the refrigerator.",
          "Pull the gills from the head and rinse the head and frame under cold water, scraping away the blood along the backbone. Cut the frame into three or four pieces.",
          "Put the head and frame in a saucepan with half the leeks, the trimmings from the fennel, the celery, wine, water and thyme. Bring slowly to a simmer, skim off the grey foam, and simmer gently for 20 to 25 minutes, no longer, or the broth turns bitter. Strain it through a fine sieve; there should be about 1 litre.",
          "In a wide, shallow pan with a lid, cook the remaining leeks and the sliced fennel in the oil over a medium heat for 5 minutes, until soft. Add the broth and simmer for 5 minutes. Taste it for salt.",
          "Salt the fish, lay it in the broth skin side up, cover and poach over a low heat, the broth barely moving, for 4 to 6 minutes, until the flesh has just turned opaque at the thickest point.",
          "Lift the fish into shallow bowls, add the lemon juice and parsley to the broth and ladle it over.",
        ],
      },
    ],
  },
  {
    slug: "cooking-fish-through",
    kind: "technique",
    name: "Cooking fish through",
    summary: "Judging when fish is done, by the change from translucent to opaque, by the readiness of the flakes to part, and by temperature.",
    body: `Fish is cooked by every method used for meat, but by any method it is done within a narrow range of temperature, and a few minutes either side of it separates fish that is moist and just set from fish that is raw at the centre or dry and woolly throughout. What follows applies whether the fish is pan-fried, roasted, grilled, steamed or poached: how to recognise the moment, and how to arrive at it.

## Why fish is done so quickly

The proteins of fish muscle are adapted to the cold of the water and set at lower temperatures than those of meat. McGee gives about 50 °C as the point at which fish flesh begins to shrink and turn opaque, and about 60 °C as the point at which it begins to lose juice and dry. There is little connective tissue to soften and no reason to cook further. The flesh changes visibly as it cooks. Raw fish is translucent because its proteins are dispersed and let light pass; as they coagulate, they bond into masses large enough to scatter the light, and the flesh turns white and opaque. At the same time, the thin sheets of connective tissue between the blocks of muscle soften, and the flakes begin to separate.

## Temperatures

Cooks and authorities differ on the temperature at which fish is best served, and the difference is one of taste as well as safety. McGee and most chefs place the best texture for most white fish at about 55 to 60 °C at the centre, where the flesh is opaque, moist and just firm. Salmon and ocean trout are often preferred at around 50 °C, when the flesh is barely set, pink and silky, and tuna is usually served rare. Australian food safety guidance for households, as given by the Food Safety Information Council and the NSW Food Authority, is that fish fillets be cooked to 63 °C, or until the flesh flakes easily. The household figure is the safe default, particularly for anyone pregnant, very young, elderly or with a weakened immune system. Fish served below it should be very fresh and from a reliable source.

A thin probe thermometer inserted from the side into the thickest part of a fillet gives the most dependable reading. For most thin fillets, however, the visual and tactile signs are adequate.

## Tools

A thin probe thermometer is the surest guide for thick pieces and whole fish. A fish slice, a thin, flexible, slotted spatula with an angled blade, slides under a fillet without breaking it, and it turns eggs and fritters as well, so that it earns its place even in a kitchen that cooks fish seldom. A thin metal skewer or cake tester serves for the touch test described below. Skin releases cleanly from a well-heated pan of stainless steel, carbon steel or cast iron once it has browned; a non-stick pan is more forgiving but browns the skin less.

## Method of judging

1. Note the thickest part of the piece of fish; that is where it will be done last.
2. Watch the sides of the fillet as it cooks. In a pan, with the fish skin side down, a band of opaque flesh rises from the pan up the side of the fillet, and its height shows how far the cooking has progressed. When it has reached a little more than halfway, the fillet is turned to finish briefly on the other side, or left skin side down and basted.
3. Test the thickest part by pressing gently with a finger or a spatula. Raw fish is soft and springy; cooked fish is firm and begins to separate under pressure.
4. Insert the point of a small knife or a thin skewer into the thickest part and part the flesh slightly. When the flakes separate easily and the centre has just lost its glassy translucence, the fish is ready. A thin metal skewer left in the centre for a few seconds and then touched to the lip feels warm, not hot, at about 55 °C; it is a cook's test rather than a measurement.
5. Take the fish from the heat at this point, slightly before it seems entirely done. A thick piece continues to cook as it rests.

## Carryover and resting

Carryover cooking, the rise in temperature at the centre after the food leaves the heat, applies to fish as to meat, though with smaller pieces it is smaller. A thin fillet rises perhaps a degree or two; a thick piece of salmon or a whole roasted fish may rise several degrees, enough to carry it from barely set to well done. Large pieces are therefore taken off a few degrees short of their target, and rested for a few minutes before serving. A fillet cooked in a hot pan is best served quickly, before its crisp skin softens in its own steam.

## Faults and their causes

Dry, chalky, crumbly fish has been overcooked, and the fault cannot be undone; a sauce or a dressing helps the mouth but not the flesh. The usual cause is cooking for a fixed time without testing, or leaving the fish in the hot pan. Fish raw at the centre and overcooked outside was cooked in too hot a pan, or the piece was too thick or too cold from the refrigerator. White beads or a curd that oozes onto the surface of salmon and trout is a protein, albumin, squeezed out as the muscle fibres contract; a little is normal, but much of it is a sign of high heat or overcooking, and a short soak in a mild brine before cooking reduces it. Mushy, soft flesh in a fish cooked very slowly comes from the enzymes in some species that break down muscle protein while the flesh is warm but below about 55 to 60 °C; cooking more quickly avoids it.

## Variations

Steamed and poached fish are judged by the same signs, though they do not colour, and the flakes are tested with a knife. A whole fish is done when the flesh at the thickest point, behind the head, comes away from the backbone easily, and when a thermometer there reads the chosen temperature; the dorsal fin of a cooked whole fish pulls out easily. Fish cooked *en papillote* is judged by time and by the swelling of the parcel, since it cannot be seen. Fish cured in acid, as in ceviche, turns opaque without heat, which is a sign of the proteins' coagulation but not a guarantee of safety.`,
    sources: [MCGEE_FISH, { work: "food-lab" }, { work: "modernist" }],
    suits: ["fish"],
    related: ["what-makes-fish-different", "carryover-cooking", "thermometers", "poaching", "en-papillote"],
    practice: [
      {
        name: "Crisp-skinned barramundi",
        serves: 2,
        shows:
          "Judging by eye in a pan. Cooked skin side down, the fillet shows its progress in the band of opaque flesh rising up its side, and it is turned only for the last moment.",
        ingredients: ["2 barramundi fillets, skin on, about 180 g each", "½ tsp salt", "1 tbsp vegetable oil", "1 lemon, cut into wedges"],
        steps: [
          "Pat the fillets dry and scrape the back of a knife firmly along the skin to press out the moisture. Salt both sides and leave for 10 minutes, then pat dry again.",
          "Heat the oil in a heavy frying pan over a medium-high heat until it shimmers. Lay the fillets in skin side down, laying them away from you, and press them flat with a fish slice for 15 to 20 seconds.",
          "Cook without moving them for 4 to 5 minutes, watching the side of each fillet as the opaque band rises. When it has reached about two-thirds of the way up and the skin releases from the pan when nudged, turn the fillets.",
          "Cook for 30 to 60 seconds, then part the thickest point with the tip of a knife. The flakes should separate easily and the centre should have just lost its glassy look, or a thermometer should read 55 to 60 °C; for the household figure of 63 °C, leave them a little longer.",
          "Serve skin side up, with the lemon.",
        ],
      },
      {
        name: "Ling curry with coconut",
        serves: 4,
        shows:
          "The same judgement in a sauce, where the fish cannot be watched. The sauce is finished first, the fish goes in last at a bare simmer, and a piece is pressed to test it.",
        ingredients: [
          "600 g ling fillets, skinless, cut into 4 cm pieces",
          "1 tsp salt",
          "½ tsp ground turmeric",
          "2 tbsp vegetable oil",
          "1 brown onion, thinly sliced",
          "3 cloves garlic, crushed",
          "1 tbsp ginger, finely grated",
          "10 curry leaves",
          "1 tsp ground coriander",
          "1 tsp ground cumin",
          "½ tsp chilli powder",
          "2 tomatoes, chopped",
          "400 ml coconut milk",
          "1 tbsp lime juice",
        ],
        steps: [
          "Toss the fish with half the salt and the turmeric and keep it in the refrigerator while the sauce is made.",
          "Heat the oil in a wide pan with a lid over a medium heat and cook the onion for 8 to 10 minutes, until soft and golden. Add the garlic, ginger and curry leaves and cook for a minute, then the ground spices for 30 seconds.",
          "Add the tomatoes and cook for 5 minutes, until soft. Add the coconut milk and the rest of the salt and simmer for 10 minutes, until slightly thickened.",
          "Lower the heat until the sauce barely bubbles. Lay the fish in it in a single layer, spoon the sauce over, cover and cook for 5 to 7 minutes without stirring, until a piece pressed with a spoon begins to flake and is opaque at the centre.",
          "Shake the pan gently rather than stirring, so that the pieces stay whole, and finish with the lime juice.",
        ],
      },
    ],
  },
  {
    slug: "cleaning-squid",
    kind: "technique",
    name: "Cleaning squid",
    summary: "Separating the body of a squid from its head and innards, removing the quill and skin, and keeping the tentacles and ink.",
    body: `Squid is sold in Australia whole, cleaned as tubes and tentacles, or cut into rings, and the whole squid is both cheaper and generally better than the prepared kinds, which are often imported and frozen. The two local species, southern calamari and the cheaper Gould's squid, are described under squid. The cleaning is the same for both, and for imported squid, and takes a minute or two for each once the parts are familiar.

## The parts of a squid

A squid has a long tubular body, the *hood* or mantle, with a fin on either side towards the tip. Inside the hood lie the innards, and along its inner back runs the *quill* or *pen*, a clear, flexible strip of chitin that is the remnant of a shell. The head, with its two large eyes, emerges from the open end of the hood, and the eight arms and two longer tentacles grow from the head. At the centre of the ring of arms is a hard *beak*, the squid's mouth. The ink sac is a small silvery pouch attached to the innards. The body is covered by a thin, mottled skin, purple to brown, that comes away easily.

## A short history

Squid and cuttlefish have been eaten around the Mediterranean since antiquity, and its kitchens still fry them in rings, stuff the hoods, and stew them in their own ink, as in the Spanish *calamares en su tinta* and the Venetian cuttlefish cooked black with its ink and served with polenta. In Japan squid is eaten raw as sashimi, grilled, and dried. Fried calamari came into general eating in Australia with Greek and Italian migration after the Second World War, and salt and pepper squid, from the Cantonese kitchen, is now found on the menus of Chinese restaurants and pubs alike.

## Method

1. Rinse the squid in cold water. Work over a board or a sink, as the ink can stain.
2. Hold the hood in one hand and the head in the other, just below the eyes, and pull gently but firmly. The head comes away, bringing most of the innards with it.
3. Cut the arms and tentacles from the head just in front of the eyes, so that they remain joined by a ring of flesh. Push the beak out from the centre of the ring with a finger, and discard it with the head and innards. If the ink is wanted, cut the silver ink sac carefully from the innards before discarding them.
4. Reach into the hood and pull out the quill, which slides out whole. Scrape or rinse out anything left inside.
5. Peel the skin from the hood with the fingers, starting at the open end where it is loose. The fins may be pulled away with it, and then skinned separately, or left on.
6. Rinse the hood inside and out and pat it dry.
7. Cut as the recipe requires. For rings, slice across the hood. For pieces to grill or stir-fry, slit the hood down one side and open it flat, then score the inner surface in a close crosshatch with the knife at an angle, without cutting through, and cut into squares; the scoring makes the pieces curl and helps them cook evenly and hold a sauce.

## Cooking

Cleaned squid is cooked either for a minute or two at high heat or for the best part of an hour at a gentle simmer, and never for times in between, for the reasons given under squid. Pieces for quick cooking are patted dry first.

## Faults and their causes

Rubbery squid has been cooked too long for quick cooking and not long enough for slow. Squid that weeps liquid in a stir-fry and stews instead of browning was wet, crowded in the pan, or the pan was not hot enough; it should be patted dry and cooked in small batches. Burst ink sacs stain the flesh grey, which is harmless.

## Variations

Cuttlefish is cleaned the same way, except that its quill is replaced by a hard, white, oval cuttlebone, which is pressed out through a cut in the back of the body, and its ink sac is larger. Its flesh is thicker and is often scored before cooking. Small squid may be cooked whole after the quill and innards have been removed through the open end, and the hoods of larger squid are stuffed and braised. Squid ink is used to colour and flavour pasta and risotto.`,
    sources: [{ work: "alexander" }, MCGEE_FISH, { work: "larousse" }],
    suits: ["squid", "octopus"],
    related: ["squid", "stir-frying", "deep-frying", "braising", "grilling-and-barbecuing"],
    practice: [
      {
        name: "Salt and pepper squid",
        serves: 4,
        shows:
          "The short way with squid. Scored, dried and fried for little more than a minute at a high heat, the pieces are tender and crisp before the muscle has time to tighten.",
        ingredients: [
          "800 g whole squid",
          "1 tsp Sichuan peppercorns",
          "1 tsp black peppercorns",
          "2 tsp sea salt flakes",
          "60 g cornflour",
          "30 g rice flour",
          "1 l vegetable oil, for deep-frying",
          "1 long red chilli, thinly sliced",
          "2 spring onions, thinly sliced",
          "1 lemon, cut into wedges",
        ],
        steps: [
          "Clean the squid as the method describes, keeping the tentacles. Open the hoods flat, score the inner surface in a close crosshatch and cut them into pieces about 4 cm square. Pat the squid very dry with paper towels.",
          "Toast the Sichuan and black peppercorns in a dry frying pan over a medium heat for 1 to 2 minutes, until fragrant, then grind them with the salt.",
          "Mix the cornflour and rice flour with half of the salt and pepper.",
          "Heat the oil in a wok or a heavy, deep saucepan, no more than a third full, to 190 °C.",
          "Toss a third of the squid in the flour, shake off the excess and fry it for 1 to 1½ minutes, until pale gold and curled. Lift it onto a rack and fry the rest in two more batches, letting the oil return to 190 °C between them.",
          "Fry the chilli and spring onions in the oil for 10 seconds and lift them out. Toss the squid with them and the rest of the salt and pepper, and serve at once with the lemon.",
        ],
      },
      {
        name: "Squid braised with tomato and red wine",
        serves: 4,
        shows: "The long way. Simmered gently for most of an hour, squid passes through the rubbery stage and becomes tender again as its collagen softens.",
        ingredients: [
          "1 kg whole squid",
          "3 tbsp olive oil",
          "1 brown onion, finely chopped",
          "3 cloves garlic, sliced",
          "125 ml dry red wine",
          "400 g crushed tomatoes",
          "125 ml water",
          "1 bay leaf",
          "½ tsp chilli flakes",
          "salt, to taste",
          "2 tbsp parsley, chopped",
        ],
        steps: [
          "Clean the squid as the method describes. Cut the hoods into rings 1.5 cm wide and halve the tentacles.",
          "Heat the oil in a heavy saucepan over a medium heat and cook the onion for 8 minutes, until soft. Add the garlic and cook for a minute.",
          "Add the squid and stir for 2 minutes, until it has turned opaque. Pour in the wine and boil until it has reduced by half.",
          "Add the tomatoes, water, bay leaf and chilli flakes and bring to a simmer. Cover and cook over a low heat, the sauce barely bubbling, for 45 minutes to an hour, until a ring of squid yields easily to a fork.",
          "Taste for salt, scatter with the parsley and serve with bread or soft polenta.",
        ],
      },
    ],
  },
  {
    slug: "cleaning-mussels",
    kind: "technique",
    name: "Cleaning mussels",
    summary: "Sorting live mussels, scrubbing their shells and pulling out the beard immediately before cooking.",
    body: `Mussels are sold alive and must be alive when they are cooked. The Australian mussel is the blue mussel, farmed on ropes in Victoria, Tasmania, South Australia, southern Western Australia and southern New South Wales, and farmed mussels are much cleaner than wild ones, with less grit, fewer barnacles and thinner beards. Many are now sold already scrubbed and debearded in sealed packs, ready for the pot. Loose mussels need cleaning, which consists of checking that each is alive, scrubbing the shell, and removing the *beard*, the tuft of fibres with which the mussel attaches itself to a rope or rock.

## Why the order matters

A mussel removed from the water can live for several days if kept cool and moist, as it closes its shell and stops feeding. Pulling out the beard, however, damages the mussel, and it dies soon afterwards, after which it spoils quickly. For this reason mussels are debearded only immediately before cooking. Nor should mussels be stored in fresh water or a sealed container, in which they suffocate or drown.

## Storing

Live mussels are kept in the refrigerator in a bowl or open container, covered with a damp cloth or damp paper, and eaten within a day or two of purchase. Sealed vacuum packs are kept closed and used by the date on the pack.

## A short history

Mussels have been gathered from rocks since prehistory and farmed in Europe since the Middle Ages. On the Atlantic coast of France they are grown on *bouchots*, rows of wooden stakes driven into the tidal mud, a method that tradition credits to an Irishman shipwrecked near La Rochelle in the thirteenth century. Belgium made a national dish of mussels steamed in a pot and served with chips. Rope culture, in which young mussels are grown on lines hung in the water, keeps the shells off the sea floor, and it is the method of the Australian farms, whose mussels are accordingly cleaner than those gathered wild.

## The pot

A wide, heavy pot with a close-fitting lid is all that mussels need. It should be large enough that the mussels fill it no more than halfway, so that they have room to open and the steam can reach them all; a deep frying pan or a wok with a lid serves for a kilogram. A stiff brush cleans the shells. A slotted spoon lifts out the mussels as they open, and a fine sieve, lined with a damp cloth if the liquor is gritty, strains the sauce.

## Method

1. Tip the mussels into a colander in the sink and rinse them under cold running water.
2. Sort through them one by one. Discard any with cracked or broken shells. A mussel that is open should close when its shell is tapped sharply against the side of the sink or squeezed shut for a moment; one that stays open is dead and is discarded. Discard also any that feel unusually heavy, which may be full of sand or mud, or unusually light.
3. Scrub the shells with a stiff brush under running water, and scrape off any barnacles with the back of a small knife.
4. Find the beard, emerging from the straight edge of the shell. Grip it between the thumb and the flat of a knife, or in a cloth, and pull it sharply towards the hinge end of the shell, where it comes away; pulling it towards the open edge can tear the mussel. A beard that will not come out can be cut off flush with the shell.
5. Rinse once more and cook at once.

## Cooking and judging doneness

Mussels are most often steamed open in a covered pot with a small quantity of wine, water or stock and aromatics, as in *moules marinière*, over high heat for three to five minutes, shaking the pot once or twice, until the shells have opened. They are taken out as they open, since mussels left to cook further shrink and become rubbery. The liquid they release is well flavoured and forms the sauce, strained if there is any grit.

A mussel that has not opened after cooking has traditionally been discarded, on the grounds that it was dead before it went into the pot. Some authorities have argued that a closed mussel is often merely one whose shell is held tightly by a strong muscle, and that it can be prised open and eaten if it looks and smells normal. The traditional rule remains the safer one and is still widely taught.

## Faults and their causes

Gritty mussels were wild-harvested or not rinsed well; the sauce can be strained through a fine sieve or a cloth. Mussels that smell strongly or have shrivelled meat after cooking were dead or stale. Tough, shrunken meat comes from overcooking.

## Safety

Farmed mussels come from harvest areas tested under state shellfish programs, as described under shellfish. Mussels gathered from the shore have had no such testing, and are not gathered near towns or drains or after warnings of algal blooms, whose toxins survive cooking.

## Variations

Clams and pipis are cleaned in a similar way, but since they live buried in sand they are first purged, by being left in a bowl of salted water, at about the salinity of the sea, for an hour or so to expel their grit. Mussels can also be opened by roasting in a hot oven or on a barbecue plate.`,
    sources: [{ work: "alexander" }, MCGEE_FISH, { work: "larousse" }],
    suits: ["mussels", "clams"],
    related: ["mussels", "clams", "steaming", "shellfish"],
    practice: [
      {
        name: "Mussels with white wine and garlic",
        serves: 2,
        shows: "The classical way, moules marinière. The mussels steam open in a little wine in a few minutes, and the liquor they release becomes the sauce.",
        ingredients: [
          "1 kg mussels",
          "20 g butter",
          "2 shallots, finely chopped",
          "2 cloves garlic, finely chopped",
          "125 ml dry white wine",
          "2 tbsp parsley, chopped",
        ],
        steps: [
          "Clean the mussels as the method describes, discarding any that are broken or stay open, and debeard them just before cooking.",
          "Melt the butter in a wide, heavy pot with a lid over a medium heat and cook the shallots and garlic for 3 minutes, until soft. Add the wine and bring it to the boil.",
          "Tip in the mussels, cover and cook over a high heat for 3 to 5 minutes, shaking the pot once or twice. Lift out the mussels into warm bowls as they open.",
          "Boil the liquor for a minute, strain it through a fine sieve if it is gritty, stir in the parsley and pour it over the mussels. Serve with bread.",
        ],
      },
      {
        name: "Mussels in coconut and lemongrass broth",
        serves: 2,
        shows: "The same method with a South-East Asian broth. Only the liquid and the aromatics change; the mussels are judged, as always, by their opening.",
        ingredients: [
          "1 kg mussels",
          "1 tbsp vegetable oil",
          "2 shallots, sliced",
          "2 cloves garlic, sliced",
          "1 tbsp ginger, finely grated",
          "1 stalk lemongrass, bruised and cut into 4 cm lengths",
          "1 long red chilli, sliced",
          "270 ml coconut milk",
          "1 tbsp fish sauce",
          "1 tbsp lime juice",
          "15 g coriander, leaves picked",
        ],
        steps: [
          "Clean the mussels as the method describes and debeard them just before cooking.",
          "Heat the oil in a wide, heavy pot with a lid over a medium heat and cook the shallots, garlic, ginger, lemongrass and chilli for 2 to 3 minutes, until fragrant. Add the coconut milk and fish sauce and bring to the boil.",
          "Tip in the mussels, cover and cook over a high heat for 3 to 5 minutes, shaking the pot once or twice, lifting them into bowls as they open.",
          "Add the lime juice to the broth, taste it, pour it over the mussels and scatter with the coriander.",
        ],
      },
    ],
  },
  {
    slug: "pin-bones",
    kind: "term",
    name: "Pin bones",
    summary: "The fine bones that run in a line through the upper half of a fillet of many round fish.",
    body: `Pin bones are the slender, unattached bones that lie in a single row along the centre of a fillet of many round fish, among them salmon, ocean trout, snapper and barramundi. They are intermuscular bones, which grow within the connective tissue between the blocks of muscle rather than joining the skeleton, and they are left in the fillet when it is cut from the backbone. They run from the head end for about half to two-thirds of the fillet's length.

They are found by running a fingertip along the centre of the fillet, from the head end towards the tail, where their ends catch. Each is pulled out with fish tweezers or clean needle-nose pliers, gripped close to the flesh and drawn out in the direction in which it points, towards the head, while the other hand holds the flesh down. Pulling against the direction of the bone tears the fillet. Bones are easier to remove once the fish has passed out of rigor mortis. Alternatively, a narrow strip containing the bones can be cut from the fillet with a knife, which is often done with large fish, at the cost of dividing the fillet.`,
    sources: [{ work: "pepin" }, { work: "pro-chef" }],
    see: "filleting-a-round-fish",
    related: ["filleting-a-round-fish", "salmon", "snapper", "whiting"],
  },
  {
    slug: "en-papillote",
    kind: "term",
    name: "En papillote",
    summary: "Cooking food sealed in a parcel of baking paper or foil, so that it steams in its own juices.",
    body: `*En papillote*, French for "in paper", describes food cooked sealed inside a parcel, traditionally of greaseproof or baking paper and now often of foil. The food, usually a fillet of fish, sometimes chicken breast or vegetables, is laid on the paper with aromatics such as herbs, citrus, ginger, thinly sliced vegetables, butter or a splash of wine; the paper is folded over and the edges crimped tightly to seal it, and the parcel is baked in a hot oven, at about 200 °C. As the food heats, the moisture it gives off is trapped, and it steams in its own juices and those of the aromatics. The parcel puffs up as the steam builds. A fillet of fish 2 cm thick usually takes 10 to 15 minutes.

The method suits lean, delicate fish, which it keeps moist, and it concentrates the flavour of the aromatics in the juices, which form a small sauce. The classical presentation cuts the paper into a heart, seals it with egg white, and sends the parcel to the table to be opened before the diner. The Italian equivalent is *al cartoccio*. Because the food cannot be seen, it is judged by time and by the swelling of the parcel, and pieces of even thickness give the most reliable result.`,
    sources: [{ work: "larousse" }, { work: "pro-chef" }],
    see: "steaming",
    related: ["steaming", "cooking-fish-through", "barramundi", "john-dory"],
  },
  {
    slug: "ceviche",
    kind: "term",
    name: "Ceviche",
    summary: "Raw fish cured in citrus juice, the national dish of Peru, whose flesh is firmed and turned opaque by acid rather than heat.",
    body: `Ceviche, also spelt *cebiche* and *seviche*, is a dish of raw fish or shellfish dressed with citrus juice, usually lime, with salt, chilli, onion and coriander. It is the national dish of Peru and is made throughout Latin America. The acid **denatures** the proteins of the fish much as heat does, so that the surface turns opaque and the flesh firms, though it keeps a texture and flavour distinct from cooked fish. The liquid left in the bowl, sharp, salty and flavoured by the fish, is called *leche de tigre*, "tiger's milk", and is drunk or served alongside.

Older recipes leave the fish in the acid for several hours, by which time it is opaque throughout and firm; modern Peruvian practice is to dress it only minutes before serving, so that the outside is just set and the centre still translucent. Firm white fish such as snapper and kingfish suit it well.

Acid does not cook fish in the sense of making it safe: it kills few bacteria and does not kill parasites. Fish for ceviche should therefore be very fresh and from a reliable source. Freezing kills parasites, and fish intended to be eaten raw is required in the European Union to be frozen at −20 °C or below for at least 24 hours, and recommended in the United States to be frozen at −20 °C for seven days; a domestic freezer may not reach these temperatures reliably. The Philippine *kinilaw* and the Fijian *kokoda* are related dishes.`,
    sources: [MCGEE_FISH, { work: "larousse" }],
    see: "what-makes-fish-different",
    related: ["what-makes-fish-different", "kingfish", "snapper", "lime", "acid", "denature"],
  },
];
