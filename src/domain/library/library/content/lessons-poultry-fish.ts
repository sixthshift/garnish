import type { Entry } from "../entry";

const MCGEE_MEAT = { work: "mcgee", where: "Chapter 3, Meat" } as const;
const MCGEE_FISH = { work: "mcgee", where: "Chapter 4, Fish and Shellfish" } as const;

// The lessons chapters 6 and 7 lacked (docs/development/library-contents.md#writing-a-lesson).
export const lessonsPoultryFish: readonly Entry[] = [
  {
    slug: "turkey",
    kind: "ingredient",
    parent: "meat",
    name: "Turkey",
    summary: "A large, lean bird native to North America, in Australia chiefly the Christmas roast, whose breast dries long before its legs are done.",
    aka: ["turkeys", "whole turkey", "turkey breast", "turkey crown", "turkey roll", "turkey breast roll", "turkey thigh", "turkey thighs"],
    body: `The turkey is a large bird of the pheasant family, native to North America, and the only poultry of any importance to come from the New World. In Australia it is chiefly a bird for Christmas, sold whole, as a crown of the two breasts on the bone, and as boneless breast rolled and netted for roasting; turkey breast steaks and mince are sold through the year. Its meat is lean, and the breast, which makes up a large share of a modern bird's weight, dries more easily than a chicken's.

## Why it is hard to roast

A turkey presents the problem of every roast bird on a larger scale. The breast is lean white meat, at its best when taken just to a safe temperature. The legs are dark meat, more worked than a chicken's, with more connective tissue, and they are better for being cooked well past that point. In a whole bird the breast sits high and exposed while the legs are tucked against the body, and because the bird is so large, the heat takes hours to reach the centre of the thighs, all the while working on the outer layers of the breast. The longer the roast, the wider the band of dry meat beneath the breast's skin.

Salt narrows the gap. As McGee explains, salt dissolves part of the structure of the muscle filaments, so that salted meat holds more of its water when heated, and a brined or dry-salted turkey breast loses noticeably less juice than an unsalted one cooked to the same temperature. Because the bird is so thick, salt takes time to travel inward: a wet brine needs twelve to twenty-four hours and dry salting two to three days, as the article on brining sets out. The other measures are those used for chicken. The breast may be shielded with foil once it has browned, the legs given a head start, or the bird taken apart and each part cooked to its own point.

Stuffing the cavity slows the cooking of the centre and must itself reach 75 °C to be safe, by which time the breast is overcooked. Most modern authorities, López-Alt among them, bake the stuffing in a separate dish.

## A short history

The turkey was domesticated in Mexico, long before the Spanish arrived, and was found by them in the markets of the Aztec capital. The Spanish brought it to Europe early in the sixteenth century, and it spread so quickly that within a few decades it was being raised in England. Its English name comes from a confusion with the guinea fowl, an African bird that had reached England through Turkish trade and was already called a turkey-cock. Turkey was eaten at English Christmas feasts by the late sixteenth century, but goose and beef remained as usual until the nineteenth century, when the turkey, fattened in Norfolk and driven or carried to London, became the Christmas bird; in Dickens's *A Christmas Carol* of 1843 Scrooge sends the prize turkey to the Cratchits in place of their goose. In the United States the turkey became the dish of Thanksgiving. Australian households kept the English Christmas dinner through the midsummer heat, and the roast turkey, often with a glazed ham beside it and now as often served cold, remains its centrepiece.

## Choosing and buying

Whole turkeys are sold from about 3 kg to 9 kg, most of them frozen, with fresh birds available from poultry shops and some butchers before Christmas, usually to order. Allow about 500 g of whole bird for each person, more if leftovers are wanted. A bird above about 7 kg is hard to cook evenly in a domestic oven and may not fit; two smaller birds, or a crown and a pair of legs cooked separately, are easier. Many turkeys sold in Australia are labelled *self-basting*, meaning they have been injected with a solution of salt and fat; these are not brined or salted at home. A turkey breast roll, boneless and netted, cooks evenly and carves easily but has none of the bird's bones to flavour the gravy.

A frozen turkey is thawed in the refrigerator, in its wrapping on a tray, which takes about a day for each 2 kg, so a 5 kg bird needs two to three days. It is never thawed on the bench. A partly frozen bird cooks unevenly, the centre lagging far behind the outside.

## Equipment

The tin should be heavy and rigid, large enough to hold the bird with a little room around it, and with handles that can be gripped through oven gloves, since a turkey and its juices together may weigh 6 kg or more. Disposable foil trays bend under the weight and are used, if at all, on a baking tray. A rack lifts the bird so that the heat reaches its underside. A probe thermometer with a lead and an alarm, left in the thigh, is the most useful single tool for the job. A wet brine needs a container large enough to submerge the bird and cold enough to hold it at or below 5 °C, which for most households means a brining bag in an esky packed with ice; dry salting needs only room in the refrigerator, and is easier for that reason. Injector syringes and bulb basters are not needed.

## Method

1. Thaw the bird completely in the refrigerator. Remove the neck and giblets from the cavities and keep the neck for the gravy.
2. Two to three days ahead, pat the bird dry and salt it evenly inside and out at about 1 per cent of its weight, more on the breast and thighs than on the back. Leave it uncovered on a rack in the refrigerator, where the skin also dries.
3. Heat the oven to 180 °C (160 °C fan). Put aromatics, such as an onion, a lemon and herbs, loosely in the cavity. Rub the skin with butter or oil.
4. Set the bird breast up on a rack in the tin, with a little stock or water in the tin to keep the juices from scorching.
5. Roast it, covering the breast loosely with foil once it is well browned, until a thermometer in the thickest part of the thigh, near but not touching the bone, reads 75 °C. A 5 kg bird, unstuffed, takes about 2½ to 3 hours; begin checking well before.
6. Rest the bird, loosely covered, for 30 minutes before carving. Make the gravy from the juices in the tin while it rests.

## Judging doneness and common faults

The thigh is the last part to reach temperature and the one to measure; FSANZ advises 75 °C for all poultry. A breast that is dry while the legs are just done is the common fault, and it is reduced by salting ahead, by shielding the breast, and above all by taking the bird out as soon as the thigh is done rather than at the end of a time from a chart. Pale, soft skin comes from a bird roasted wet from the brine or the refrigerator. A bird still frozen at the centre will show a cold, raw thigh joint long after the breast has cooked.`,
    sources: [MCGEE_MEAT, { work: "food-lab" }, { work: "fsanz" }, { work: "larousse", where: "Turkey" }],
    substitutes: [
      { slug: "whole-chicken", name: "Two chickens", note: "Roasted side by side, for a smaller gathering" },
      { slug: "chicken-maryland", name: "Chicken marylands", note: "For the legs, braised or roasted" },
    ],
    related: ["roasting-a-whole-bird", "brining-and-dry-brining", "crown", "carving", "gravy", "thawing", "resting-meat"],
    practice: [
      {
        name: "Dry-salted roast turkey",
        serves: 10,
        shows:
          "The whole bird managed as the article describes: salted and dried days ahead, roasted at a moderate heat with the breast shielded once it has browned, and taken out by the thermometer in the thigh.",
        ingredients: [
          "1 whole turkey, about 5 kg, thawed, not self-basting",
          "50 g salt",
          "1 brown onion, quartered",
          "1 lemon, halved",
          "6 sprigs thyme",
          "60 g butter, softened",
          "500 ml chicken stock",
        ],
        steps: [
          "Two to three days ahead, remove the neck and giblets and pat the turkey dry. Rub the salt evenly over it, inside and out, using more on the breast and thighs. Leave it uncovered on a rack over a tray in the refrigerator.",
          "On the day, heat the oven to 180 °C (160 °C fan). Pat the bird dry, put the onion, lemon and thyme in the cavity and rub the skin with the butter.",
          "Set the turkey breast up on a rack in a heavy roasting tin, add the neck and 250 ml of the stock to the tin, and roast it.",
          "After about 1¼ hours, when the breast is golden, cover it loosely with foil. Add a little water to the tin if the juices are drying out.",
          "Begin checking after 2 hours. The turkey is done when a thermometer in the thickest part of the thigh, near but not touching the bone, reads 75 °C, usually after 2½ to 3 hours in all.",
          "Lift the turkey onto a board, cover it loosely with foil and rest it for 30 minutes. Skim the fat from the tin, add the rest of the stock, and boil on the stove, scraping the base, for 5 minutes. Strain it, and thicken it if wished as the article on gravy describes.",
        ],
      },
      {
        name: "Turkey crown with sage butter",
        serves: 6,
        shows: "The breast cooked alone, which spares it the long wait for the legs. Butter under the skin bastes the meat as it roasts.",
        ingredients: [
          "1 turkey crown, about 2.5 kg",
          "25 g salt",
          "60 g butter, softened",
          "8 sage leaves, finely chopped",
          "1 clove garlic, crushed",
          "1 lemon, zested",
          "250 ml chicken stock",
        ],
        steps: [
          "A day ahead, salt the crown all over and leave it uncovered in the refrigerator.",
          "Heat the oven to 180 °C (160 °C fan). Mix the butter with the sage, garlic and lemon zest.",
          "Slide the fingers under the skin of each breast from the neck end to loosen it, without tearing it, and push the butter under the skin, spreading it evenly from outside.",
          "Set the crown in a roasting tin with the stock and roast for 1¼ to 1¾ hours, covering it loosely with foil if it browns too fast, until a thermometer in the thickest part of the breast reads 75 °C.",
          "Rest it for 20 minutes. Carve each breast from the bone in one piece and slice it across the grain.",
        ],
      },
    ],
  },
  {
    slug: "fried-chicken",
    kind: "technique",
    name: "Fried chicken",
    summary: "Pieces of chicken on the bone, soaked, floured and fried in deep fat until the crust is crisp and the meat at the bone is cooked through.",
    body: `Fried chicken is chicken cut into pieces, usually on the bone and with the skin on, coated and fried in hot fat until it has a thick, crisp, deep golden crust and the meat beneath is cooked through and moist. In its American form the pieces are soaked in buttermilk, dredged in seasoned flour and fried in deep or shallow oil. Other cuisines fry chicken in other coatings, among them the Japanese *karaage*, marinated boneless thigh coated in potato starch, and Korean fried chicken, fried twice and often glazed.

## Why it works

Fried chicken has two problems to solve at once, a crust that is crisp and well browned and meat that is cooked to the bone, and the time each takes is different. A piece of chicken on the bone needs twelve to fifteen minutes in oil to reach 75 °C at its centre. In oil at 190 °C, the temperature used for battered fish, the crust would burn long before then. The oil for fried chicken is therefore cooler, about 160 to 175 °C when the chicken goes in; it falls by 20 degrees or more when the cold pieces are added and is held at about 150 to 165 °C while they cook.

The cut matters for the same reason. Dark meat from the thigh and drumstick has the fat and connective tissue to stay moist through a long fry and is better for being taken past 75 °C. The breast is the hardest piece to fry well, since it is thick and lean, and it is cut in half across, on the bone, so that it cooks in about the same time as the legs.

The soak and the coating make the crust. Buttermilk, which is mildly acid and is usually salted for the purpose, seasons the meat as a brine does, and its thickness makes the flour cling. Flour alone gives a crust that is crisp but hard; replacing part of it with cornflour, which has no gluten-forming proteins, makes it lighter and more brittle, and a little baking powder releases gas as the coating heats, which leaves it full of small bubbles. López-Alt's practice of rubbing a few spoonfuls of the buttermilk into the dry flour before dredging gives small clumps that fry into the craggy surface for which American fried chicken is known. Letting the dredged pieces rest for ten minutes or more before frying lets the flour hydrate, so that the coating stays on in the oil.

Frying twice, the Korean method, cooks the meat through in a first fry at a moderate heat and drives the last of the water from the crust in a second, brief fry at a higher one, which leaves a crust that stays crisp for longer after it comes out of the oil.

## A short history

Frying chicken in fat was known in Europe, but fried chicken as the world now knows it comes from the American South. It was cooked in the kitchens of the plantations, very often by enslaved African-American cooks, and a recipe for fried chicken appears in Mary Randolph's *The Virginia House-Wife* of 1824. The dish travelled with African-American migration to the cities of the North, and in the second half of the twentieth century with the fast-food chains; the first Kentucky Fried Chicken shop in Australia opened at Guildford in Sydney in 1968. *Chicken Maryland*, the hotel dish of crumbed fried chicken that gave the Australian maryland its name, was a relative. Korean fried chicken took its present form in the 1970s and 1980s and spread from Seoul through Asia and beyond, and Japanese *karaage* is sold in convenience stores and *izakaya* across Japan.

## Choosing the chicken

Thigh cutlets and drumsticks are the best pieces for frying, alone or as part of a jointed bird. A whole chicken of size 14 to 16, jointed into ten pieces with the breasts halved across on the bone, gives pieces of similar size; a larger bird's pieces take longer to cook through and are harder to fry well. Wings fry quickly and well. For *karaage* and other boneless fried chicken, thigh fillets are used. The skin is left on, since it renders and crisps under the coating and protects the meat.

## Equipment

A heavy, deep pot, such as a cast-iron Dutch oven, holds its heat when the cold chicken goes in and keeps the oil steady through a long fry. It should be large enough that the oil comes no more than halfway up its sides, with at least 5 cm of oil for deep frying. A thermometer that clips to the side of the pot, or a probe held in the oil, is indispensable, since the oil must be held within a narrow range for a quarter of an hour; the same probe then tests the chicken. A wire rack set over a tray drains the fried pieces and keeps the crust crisp, where paper towels leave the underside to steam. Long tongs and a spider or slotted spoon complete the kit. A benchtop deep fryer holds its temperature well and confines the smell, but it fries and does nothing else, and it earns its space only in a household that fries every week.

## Method

1. Joint the chicken if it is whole. Soak the pieces in salted buttermilk in the refrigerator for at least four hours, or overnight.
2. Mix the flour, cornflour, baking powder, salt and spices. Rub a few spoonfuls of the buttermilk into the flour with the fingertips.
3. Lift each piece from the buttermilk, let the excess drip off, and press it firmly into the flour on all sides. Set the pieces on a rack for 10 to 15 minutes.
4. Heat the oil in a heavy, deep pot, no more than half full, to 175 °C.
5. Fry the chicken in batches without crowding, adjusting the heat to hold the oil at 150 to 165 °C, and turning the pieces now and then, for 12 to 15 minutes, until the crust is deep golden brown and a thermometer at the bone reads 75 °C.
6. Drain on a rack over a tray. Bring the oil back to 175 °C before each batch. Finished batches are kept hot on the rack in a low oven.

## Judging doneness

The colour of the crust says nothing reliable about the meat beneath it; a piece can be deep brown outside and raw at the bone. The test is a thermometer pushed into the thickest part of each piece, close to the bone, reading at least 75 °C, as FSANZ advises for all poultry. Dark meat is better at 80 °C or more. Pieces that brown before they are cooked can be finished on a rack in an oven at 180 °C until they reach temperature.

## Common faults

A crust that is dark outside while the meat is raw comes from oil that was too hot. A pale, greasy crust comes from oil that was too cool, usually because too many pieces went in at once and the temperature collapsed. A coating that falls away was not pressed on firmly, was not rested before frying, or was turned too often in the first minutes before it set. A soggy underside comes from draining on paper or stacking the pieces while hot.

## Safety

Oil for frying is kept well below its smoke point, the pot no more than half full so that it cannot boil over when the chicken goes in, and the handle turned inward. Pieces are lowered in away from the cook. A pot of oil that catches fire is covered with its lid or a fire blanket and the heat turned off; water is never thrown on it. The oil is cooled completely before it is strained for reuse or sealed in a container for disposal, never poured down the sink.`,
    sources: [{ work: "food-lab" }, MCGEE_MEAT, { work: "fsanz" }],
    suits: ["chicken-thigh", "chicken-drumstick", "chicken-wing", "chicken-maryland"],
    related: ["deep-frying", "shallow-frying", "chicken", "breaking-down-a-chicken", "brining-and-dry-brining", "maryland", "oils-and-their-smoke-points"],
    practice: [
      {
        name: "Buttermilk fried chicken",
        serves: 4,
        shows:
          "The American method whole: a long salted buttermilk soak, a flour coating lightened with cornflour and baking powder and roughened with a little of the buttermilk, and oil held at a moderate heat until the bone is reached.",
        ingredients: [
          "1.6 kg chicken thigh cutlets and drumsticks, skin on",
          "500 ml buttermilk",
          "3 tsp salt",
          "2 tsp sweet paprika",
          "1 tsp garlic powder",
          "1 tsp black pepper",
          "½ tsp cayenne pepper",
          "250 g plain flour",
          "60 g cornflour",
          "1 tsp baking powder",
          "2 l peanut oil, for deep-frying",
        ],
        steps: [
          "Whisk the buttermilk with 2 teaspoons of the salt and half of each spice. Submerge the chicken in it, cover and refrigerate for at least 4 hours, or overnight.",
          "In a wide bowl, mix the flour, cornflour, baking powder and the rest of the salt and spices. Drizzle in 3 tablespoons of the buttermilk marinade and rub it in with the fingertips until the flour has small clumps through it.",
          "Lift each piece of chicken from the buttermilk, let the excess drip off, and press it firmly into the flour on every side. Set the pieces on a wire rack and leave them for 15 minutes.",
          "Heat the oil in a heavy, deep pot, no more than half full, to 175 °C. Set a wire rack over a tray beside it, and heat the oven to 100 °C (80 °C fan).",
          "Fry four or five pieces at a time. The oil will drop to about 150 °C; adjust the heat to hold it between 150 and 165 °C. Fry for 12 to 15 minutes, turning the pieces every few minutes, until the crust is deep golden brown and a thermometer in the thickest piece, close to the bone, reads 75 °C.",
          "Drain the chicken on the rack and keep it in the oven while the rest is fried, letting the oil return to 175 °C before each batch.",
        ],
      },
      {
        name: "Karaage",
        serves: 4,
        shows:
          "Boneless dark meat in a starch coating, fried twice. The first fry cooks the chicken, a short rest lets the heat even out, and a brief second fry at a higher heat makes the crust shatter.",
        ingredients: [
          "800 g chicken thigh fillets, cut into 5 cm pieces",
          "2 tbsp soy sauce",
          "1 tbsp sake",
          "1 tsp ginger, finely grated",
          "1 clove garlic, crushed",
          "80 g potato starch",
          "1.5 l vegetable oil, for deep-frying",
          "1 lemon, cut into wedges",
          "mayonnaise, to serve",
        ],
        steps: [
          "Mix the chicken with the soy sauce, sake, ginger and garlic and leave it in the refrigerator for 30 minutes to 2 hours.",
          "Drain the chicken, toss it in the potato starch to coat each piece, and leave it for 5 minutes, until the starch looks damp.",
          "Heat the oil in a heavy, deep pot, no more than half full, to 170 °C. Fry the chicken in batches for about 3 minutes, until pale gold, and lift it onto a wire rack. Leave it for 4 minutes while the heat inside it evens out.",
          "Raise the oil to 190 °C and fry the chicken again, in batches, for 45 to 60 seconds, until deep golden and crisp. A piece cut open should be cooked through, and a thermometer in the thickest piece should read 75 °C.",
          "Drain on the rack and serve hot with the lemon and mayonnaise.",
        ],
      },
    ],
  },
  {
    slug: "cooking-chicken-wings",
    kind: "technique",
    name: "Cooking chicken wings",
    summary: "Rendering the fat from a wing's skin and softening its connective tissue, in the oven, the fryer or the pot, until the skin is crisp or glazed.",
    body: `A chicken wing is mostly skin, tendon and bone, with a little pale meat. What makes it good to eat is the skin, rendered of its fat until it is crisp or soaked in a sauce until it is glossy, and the connective tissue, softened until the meat pulls cleanly from the bones. Wings are deep-fried, roasted, grilled and braised, and the methods differ chiefly in how they treat the skin.

## Why it works

A wing's skin is largely water, fat and collagen. Before it can crisp, the water at its surface has to evaporate and much of the fat beneath has to melt out; if the heat is too fierce at the start, the surface browns while the fat layer is still thick, and the skin is leathery rather than crisp. Long cooking past the 75 °C that FSANZ advises for all poultry does a wing no harm, since its meat is held between skin and bone and its collagen needs temperatures of 80 °C and more, held for some time, to soften.

Several things help the skin crisp in an oven. Drying the wings uncovered in the refrigerator for some hours, or overnight, removes surface water before the cooking begins. A light coating of baking powder, a method López-Alt popularised, raises the alkalinity of the skin, which speeds browning and loosens the proteins of the skin so that it blisters; it also releases a little gas that roughens the surface. Baking powder is used rather than bicarbonate of soda, which in the same quantity leaves a soapy, metallic taste. Starting the wings in a low oven to render the fat, then finishing them in a hot one to crisp the skin, gives a result close to deep-frying without the oil.

## A short history

Buffalo wings, deep-fried and tossed in a sauce of hot chilli sauce and butter, served with celery and a blue cheese dressing, are generally traced to the Anchor Bar in Buffalo, New York, in 1964. They made a cheap and neglected cut into one of the most widely eaten bar foods in the United States, and from there they spread to Australia and elsewhere. The wing was valued long before in Asian cooking. Chinese cooks braise wings in soy sauce, sugar and spices; in Nagoya, *tebasaki* are wings fried and glazed with a sweet soy sauce and plenty of pepper; and Korean fried chicken shops sell wings fried twice and glazed with a sauce of chilli paste.

## Choosing and preparing wings

Wings are sold whole or cut into drumettes and wingettes, sold together as nibbles. Whole wings are cheaper and are easily jointed at home. Allow about 300 g of wings for each person as a main course, or half that as a starter. Wings of a similar size cook evenly together.

To joint a wing, it is laid on a board skin side up and the joint between drumette and wingette is found by bending it; a knife cuts through the line of white cartilage there with little resistance. The tip is cut off the same way and kept for stock.

## Equipment

For oven wings, a rimmed baking tray with a wire rack set in it lets hot air reach all sides of each wing and the fat drip away; foil or baking paper beneath the rack saves cleaning. An air fryer, which is a small, powerful fan oven, does wings particularly well, in smaller batches. For frying, the heavy pot and thermometer described under deep frying are needed. A sharp knife or strong kitchen shears joints the wings.

## Method for oven wings

1. Joint the wings and keep the tips for stock. Pat them dry.
2. Toss them with salt and a little baking powder, about a teaspoon of baking powder and half a teaspoon of salt for each 500 g, until thinly and evenly coated.
3. Set them on a rack over a tray, not touching, and leave them uncovered in the refrigerator for several hours or overnight if there is time.
4. Bake on a low shelf at 120 °C (100 °C fan) for 30 minutes to render the fat.
5. Move them to a higher shelf, raise the oven to 220 °C (200 °C fan) and bake for 40 to 50 minutes more, turning them once, until the skin is deep golden and blistered.
6. Toss them at once in any sauce, and serve.

## Common faults

Pale, soft skin comes from wet wings, from a crowded tray on which the wings steam, or from too short a time in the hot oven. Tough, rubbery skin comes from too fierce a heat at the start. Wings with a bitter or soapy taste were coated with bicarbonate of soda, or with too much baking powder. A sauce that slides off was put on wings that had cooled, or was too thin; the wings are sauced hot and served at once.`,
    sources: [{ work: "food-lab" }, MCGEE_MEAT, { work: "fsanz" }],
    suits: ["chicken-wing"],
    related: ["chicken-wing", "fried-chicken", "roasting", "deep-frying", "air-fryer", "white-chicken-stock"],
    practice: [
      {
        name: "Oven-baked Buffalo wings",
        serves: 4,
        shows:
          "Crisp skin without the fryer. The baking powder coat, a night uncovered in the refrigerator, and a low oven followed by a hot one render the fat and blister the skin.",
        ingredients: [
          "1.5 kg chicken wings, jointed, tips removed",
          "1 tbsp baking powder",
          "1½ tsp salt",
          "125 ml Louisiana-style hot sauce",
          "60 g butter",
          "100 g blue cheese, crumbled",
          "125 g sour cream",
          "60 g mayonnaise",
          "1 tbsp lemon juice",
          "4 sticks celery, cut into batons",
        ],
        steps: [
          "Pat the wings dry and toss them with the baking powder and salt until evenly coated. Set them on a wire rack over a tray and leave them uncovered in the refrigerator for 8 hours or overnight.",
          "Heat the oven to 120 °C (100 °C fan). Bake the wings on the rack on a low shelf for 30 minutes.",
          "Move the tray to the upper middle of the oven and raise the heat to 220 °C (200 °C fan). Bake for 40 to 50 minutes, turning the wings once, until they are deep golden and the skin is blistered and crisp.",
          "Meanwhile mash the blue cheese with the sour cream, mayonnaise and lemon juice for the dressing.",
          "Melt the butter into the hot sauce in a large bowl. Toss the hot wings in it and serve at once with the dressing and celery.",
        ],
      },
      {
        name: "Soy-braised chicken wings",
        serves: 4,
        shows:
          "The opposite treatment of the skin. Browned and then simmered in soy and sugar, the wings give their gelatine to the liquid, which reduces to a glaze that clings to the soft skin.",
        ingredients: [
          "1 kg chicken wings, jointed, tips removed",
          "1 tbsp vegetable oil",
          "4 slices ginger",
          "2 spring onions, cut into 4 cm lengths",
          "2 tbsp Shaoxing wine",
          "3 tbsp light soy sauce",
          "1 tbsp dark soy sauce",
          "2 tbsp brown sugar",
          "1 star anise",
          "250 ml water",
        ],
        steps: [
          "Pat the wings dry. Heat the oil in a wok or wide pan over a medium-high heat and brown the wings in batches, about 5 minutes a batch, until golden.",
          "Return all the wings to the pan with the ginger and spring onions and stir for a minute. Add the wine and let it bubble, then add the soy sauces, sugar, star anise and water.",
          "Bring to a simmer, cover and cook gently for 20 minutes, turning the wings once.",
          "Uncover, raise the heat and boil for 8 to 10 minutes, turning the wings often, until the liquid has reduced to a sticky glaze that coats them.",
        ],
      },
    ],
  },
  {
    slug: "fish-cakes",
    kind: "technique",
    name: "Fish cakes",
    summary: "Fish bound into cakes and fried: cooked fish with potato in the European way, or raw fish worked to a springy paste in the Asian.",
    body: `Fish cakes are patties of fish bound so that they hold together in the pan, then fried until crisp outside and hot within. Two families of them are made. In the European and Australian kind, cooked or tinned fish is flaked and mixed with mashed potato and egg, shaped, crumbed and shallow-fried. In the Asian kind, of which the Thai *tod man pla* and the Japanese fried fish cakes are examples, raw fish is pounded or processed with salt and seasoning to a sticky paste, which sets when it is fried into a dense, springy cake.

## Why it works

Cooked fish has almost nothing to hold it together, since its proteins have set and its little connective tissue has dissolved. In the European fish cake the binding is supplied from outside. Mashed potato provides starch, which holds the flakes in a soft matrix, and egg provides protein that sets when heated and fixes the shape. The mixture is chilled before frying, which firms the fat and the starch so that the cakes keep their shape when they go into the hot pan. Floury potatoes, cooked and dried well, bind better than waxy ones, which make a wet, gluey mash.

The Asian fish cake binds itself. When raw fish is worked with salt, the salt dissolves the muscle proteins, chiefly myosin, which come out of the fibres as a sticky solution. Worked further, the proteins tangle into a network, and when it is heated the network sets into a firm, elastic gel. McGee describes the same process in the manufacture of *surimi*, the washed and processed fish paste of Japan, from which imitation crab is made. Lean white fish makes the springiest paste, since fat interferes with the network. The paste must be kept cold while it is worked, since warmth lets the proteins set too soon and gives a crumbly cake.

## A short history

The fish cake of potato and flaked fish was an English way of using leftover fish, and it appears in the household books of the nineteenth century as a breakfast and supper dish. In Australia the salmon patty, made from tinned salmon, potato and egg, became a staple of home cooking in the middle of the twentieth century, when tinned salmon was cheap and fresh fish was hard to get away from the coast. The Asian fish paste is older and more varied. Japan has made *kamaboko*, steamed fish paste, for many centuries, and the fried *satsuma-age* is named for the old province of Satsuma in the south of Kyūshū. Thai *tod man pla*, seasoned with red curry paste and makrut lime leaf and studded with snake beans, are a fixture of Thai restaurants in Australia.

## Choosing the fish

For potato fish cakes almost any fish serves. Tinned salmon, hot-smoked salmon or trout, and leftover cooked fish are all used; fresh white fish is poached first and flaked. For the Asian kind, firm, lean white fish is needed, such as ling, flathead or barramundi, very fresh and very cold. Oily fish such as salmon make a soft, less springy paste.

## Equipment

A potato ricer or a masher makes a smooth mash without working it to glue. For the Asian kind, a food processor makes the paste in a minute or two, where a mortar and pestle takes much longer; the bowl and blade may be chilled beforehand. A heavy frying pan and a fish slice cook and turn the cakes.

## Method for potato fish cakes

1. Boil floury potatoes until tender, drain them and let them steam dry in the pot for a minute. Mash them and leave them to cool.
2. Flake the fish, removing any skin and bones. Mix it with the potato in roughly equal weights, with egg, herbs and seasoning.
3. Shape the mixture into cakes about 2.5 cm thick and chill them for at least 30 minutes.
4. Coat them in flour, then beaten egg, then breadcrumbs.
5. Shallow-fry them in oil over a medium heat for 3 to 4 minutes on each side, until deep golden and hot at the centre.

## Common faults

Cakes that fall apart in the pan were too wet, from waterlogged potato or wet fish, were not chilled, or were turned before the crust had set. Heavy, gluey cakes were made with waxy potatoes or overworked mash. Greasy cakes were fried in oil that was not hot enough. Asian fish cakes that are crumbly rather than springy were made from paste that was not worked enough, or that grew warm while it was processed.`,
    sources: [MCGEE_FISH, { work: "pro-chef" }, { work: "alexander" }],
    suits: ["fish", "salmon", "ling"],
    related: ["shallow-frying", "potatoes-waxy-and-floury", "tinned-fish", "cooking-fish-through", "curry-pastes-and-spice-pastes"],
    practice: [
      {
        name: "Salmon and potato fish cakes",
        serves: 4,
        shows: "Cooked fish bound from outside. Dry, floury mash and egg hold the flakes, and chilling before crumbing keeps the cakes whole in the pan.",
        ingredients: [
          "500 g floury potatoes, peeled and cut into chunks",
          "415 g tinned pink salmon, drained",
          "2 spring onions, finely sliced",
          "2 tbsp parsley, chopped",
          "1 lemon, zested and cut into wedges",
          "2 eggs",
          "½ tsp salt",
          "50 g plain flour",
          "100 g panko breadcrumbs",
          "125 ml vegetable oil",
        ],
        steps: [
          "Boil the potatoes in salted water for 15 minutes, until tender. Drain them, return them to the pot over a low heat for a minute to steam dry, then mash them and leave them to cool.",
          "Flake the salmon, removing the skin and the larger bones; the small soft bones can stay. Mix it gently into the potato with the spring onions, parsley, lemon zest, one of the eggs and the salt.",
          "Shape the mixture into eight cakes about 2.5 cm thick, set them on a tray lined with baking paper and chill them for 30 minutes.",
          "Beat the second egg in a shallow bowl. Dust each cake with flour, dip it in the egg and press it into the breadcrumbs.",
          "Heat the oil in a heavy frying pan over a medium heat and fry the cakes in two batches for 3 to 4 minutes on each side, until deep golden and hot at the centre. Drain them on a rack and serve with the lemon.",
        ],
      },
      {
        name: "Thai fish cakes",
        serves: 4,
        shows:
          "Raw fish that binds itself. Processed with the salty curry paste and fish sauce, it turns to a sticky paste that fries into a dense, springy cake.",
        ingredients: [
          "500 g ling fillets, skinless, cut into pieces and well chilled",
          "2 tbsp red curry paste",
          "1 tbsp fish sauce",
          "1 egg",
          "1 tsp palm sugar, grated",
          "4 makrut lime leaves, very finely shredded",
          "60 g snake beans, thinly sliced",
          "250 ml vegetable oil",
          "sweet chilli sauce, to serve",
        ],
        steps: [
          "Put the fish, curry paste, fish sauce, egg and sugar in a food processor and process for 1 to 2 minutes, scraping down the bowl once, until the mixture is a smooth, sticky paste that pulls away from the sides.",
          "Turn the paste into a bowl and fold in the lime leaves and beans.",
          "With wet hands, shape the paste into cakes about 5 cm across and 1 cm thick.",
          "Heat the oil in a frying pan over a medium heat and fry the cakes in batches for about 2 minutes on each side, until puffed and golden and firm when pressed. Drain them on a rack and serve with the sweet chilli sauce.",
        ],
      },
    ],
  },
  {
    slug: "cooking-a-whole-fish",
    kind: "technique",
    name: "Cooking a whole fish",
    summary: "Roasting, grilling, steaming or salt-baking a fish on the bone, which keeps the flesh moist, and judging it done at the backbone.",
    body: `A whole fish, scaled and gutted but left on the bone with its head and tail, can be roasted, grilled, barbecued, steamed or baked in a crust of salt. Cooked this way, fish is moister and more flavourful than the same fish filleted, and a whole fish brought to the table and served from the bone is one of the simplest ways of cooking for several people.

## Why it works

The skin and bones protect the flesh. The skin holds in moisture and takes the direct heat, and the frame slows the cooking of the flesh beside it, so that the thinner parts are not overcooked before the thickest is done. Skin and bones also carry gelatine, which seeps into the flesh and the juices as the fish cooks and gives them body.

A whole fish is done last at its thickest point, which in most round fish lies just behind the head, beside the backbone. The time depends on the thickness of the fish rather than its weight. As a rough guide at high heat, a fish takes about 10 minutes for every 2.5 cm of thickness, measured at the thickest point; a plate-sized fish of 3 cm takes 12 to 15 minutes, and a 1.5 kg snapper of 5 cm about 25 minutes. Slashing the thickest part of each side to the bone, two or three cuts a few centimetres apart, lets the heat in and evens out the cooking, and lets seasoning reach the flesh.

## A short history

The whole fish has a place at celebrations in many cuisines. In Chinese the word for fish, *yú*, sounds like the word for surplus, and a whole steamed fish is served at the New Year dinner for abundance in the year to come, its head and tail intact for a good beginning and a good end. Japanese cooks salt and grill small fish whole, as *shioyaki*. Around the Mediterranean, whole fish are grilled over charcoal or baked in a crust of salt, which in Spain is called *a la sal*. In Australia the whole snapper or barramundi on the barbecue, wrapped in foil or held in a fish-shaped wire basket, is a summer custom.

## Choosing the fish

Fish of firm or medium-firm flesh and moderate size suit whole cooking best: snapper, bream, barramundi, coral trout, whiting and flathead among the white fish, and trout, mackerel and sardines among the oily. A plate-sized fish of 400 to 600 g serves one; a fish of 1.5 to 2 kg serves four. The freshness of a whole fish is judged by its eyes, gills, skin and smell, as described in the article on buying fish. The fishmonger will scale and gut it and remove the gills, which turn bitter in cooking; the fins may be trimmed with scissors. For salt-baking the scales are left on, since they protect the skin from the salt.

## Equipment

A roasting tin or tray large enough to hold the fish flat, two fish slices or wide spatulas to lift it, and a probe thermometer are all that is needed. A large fish may be cooked on the diagonal of the tin or with its tail trimmed. For the barbecue, a hinged, fish-shaped wire basket holds the fish and lets it be turned without breaking, and it is worth having for a household that grills whole fish often. A fish kettle, the long, lidded pan made for poaching large fish whole, is seldom needed in a home kitchen, where a tin covered with foil in the oven does the same work.

## Method for roasting

1. Heat the oven to 220 °C (200 °C fan).
2. Rinse the fish inside and out and pat it dry. Cut two or three slashes to the bone on each side across the thickest part.
3. Season it inside and out, and in the slashes, with salt. Put aromatics, such as lemon, herbs, garlic or fennel, in the cavity.
4. Lay the fish in an oiled tin, or on a bed of sliced vegetables, rub it with oil and roast it.
5. Test it at the thickest point behind the head after the time the guide above suggests. It is done when the flesh lifts from the backbone easily and has just lost its translucence there, or when a thermometer beside the bone reads 55 to 60 °C; for the household figure of 63 °C, given in the article on cooking fish through, it is left a little longer.

## Serving

The fish is served from the tin or a platter. A knife is run along the backbone from head to tail and behind the head, and the top fillet is lifted off in two or three pieces with a fish slice and a spoon. The tail is then lifted, bringing the whole frame and the head away from the lower fillet, which is served in the same way. The cheeks, the small round muscles below the eyes, are tender and are worth finding with the tip of a spoon.

## Common faults

Skin that sticks to the tin or the grill was wet, or was laid on a surface that was not hot or not oiled. Flesh that is dry outside and raw at the bone came from too fierce a heat for the size of the fish, or a fish put in cold from the refrigerator without slashing. A fish that falls apart when lifted was overcooked, or was moved with a single narrow spatula; two wide ones support it.`,
    sources: [MCGEE_FISH, { work: "pro-chef" }, { work: "alexander" }, { work: "tsuji", where: "Grilled foods" }],
    suits: ["snapper", "barramundi", "coral-trout", "whiting", "flathead", "mackerel", "sardine"],
    related: ["cooking-fish-through", "buying-fresh-fish", "steaming", "roasting", "grilling-and-barbecuing", "en-papillote"],
    practice: [
      {
        name: "Whole snapper roasted with fennel and lemon",
        serves: 4,
        shows:
          "Roasting on the bone. The fish is slashed so that the heat reaches the thickest part, and it is judged done where the flesh lifts from the backbone behind the head.",
        ingredients: [
          "1 whole snapper, about 1.5 kg, scaled, gutted and gills removed",
          "2 tsp salt",
          "3 tbsp olive oil",
          "2 bulbs fennel, thinly sliced",
          "1 lemon, thinly sliced",
          "4 sprigs thyme",
          "125 ml dry white wine",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan). Rinse the snapper and pat it dry inside and out. Cut three slashes to the bone on each side across the thickest part.",
          "Season the fish with the salt inside and out and in the slashes, and leave it for 15 minutes.",
          "Toss the fennel with 2 tablespoons of the oil and a pinch of salt and spread it in a roasting tin large enough to hold the fish. Lay the fish on top, fill the cavity with half the lemon and the thyme, and lay the rest of the lemon over it. Rub the fish with the rest of the oil and pour the wine around it.",
          "Roast for 25 to 30 minutes, until the flesh at the thickest point behind the head lifts easily from the backbone, or a thermometer there, beside the bone, reads 55 to 60 °C; for the household figure of 63 °C, roast it a few minutes longer.",
          "Serve from the tin, lifting the fillets from the frame as the article describes, with the fennel and juices spooned over.",
        ],
      },
      {
        name: "Whole fish baked in salt",
        serves: 2,
        shows:
          "A fish cooked in a sealed crust. The salt holds a steady, moist heat around the fish, which steams in its own skin and comes out evenly cooked and seasoned but not salty.",
        ingredients: [
          "1 whole snapper or barramundi, about 800 g, gutted, scales left on",
          "1.5 kg rock salt",
          "2 egg whites",
          "60 ml water",
          "½ lemon, sliced",
          "3 sprigs thyme",
          "2 tbsp olive oil, to serve",
        ],
        steps: [
          "Heat the oven to 220 °C (200 °C fan). Rinse the fish inside and out, pat it dry and put the lemon and thyme in the cavity.",
          "Mix the salt with the egg whites and water until it has the texture of damp sand.",
          "Spread a layer of the salt about 1 cm thick on a tray, a little larger than the fish. Lay the fish on it and pack the rest of the salt over the fish, pressing it firmly so that the fish is completely sealed. The tail may be left out.",
          "Bake for 25 to 30 minutes. A thermometer pushed through the crust into the thickest part should read 55 to 60 °C, or 63 °C for the household figure.",
          "Rest for 5 minutes, then crack the crust with the back of a heavy spoon and lift it away. Peel back the skin with its scales, lift the fillets from the bone and serve with the oil.",
        ],
      },
    ],
  },
];
