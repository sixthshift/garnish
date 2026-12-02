import type { Entry } from "../entry";

const MCGEE = { work: "mcgee", where: "Chapter 3, Meat" } as const;

export const meatMore: readonly Entry[] = [
  {
    slug: "what-meat-is",
    kind: "essay",
    name: "What meat is",
    summary: "The structure and chemistry of muscle, fat and connective tissue, and how they decide the colour, tenderness and flavour of a cut.",
    body: `How hard a muscle worked, how old the animal was, what it ate and how it was treated in the hours around slaughter all show in the texture, colour and flavour of the meat, and most of them can be read by a cook who knows what to look for. The family entry on meat sets out the broad division between tender and tough cuts; this essay goes further into the material itself.

## The muscle fibre

The working unit of a skeletal muscle is the **fibre**, a single cell that may be a few centimetres long and only a fraction of a millimetre thick. Each fibre is filled with bundles of finer filaments of the proteins **actin** and **myosin**, which slide past one another when the muscle contracts. These contractile proteins make up most of the protein in meat. They are the proteins that coagulate as meat cooks, firming it and squeezing out its juice, and the fibres they fill are what the teeth must break in chewing.

The thickness of the fibres varies with the work the muscle does. Exercise causes fibres to grow thicker rather than more numerous, so a muscle that has carried weight for years has coarser fibres than one that has done little, and an older animal coarser fibres than a younger one. Coarse fibres are felt in the mouth as a coarse grain. Fine-grained meat, such as eye fillet or veal, is a sign of muscles that worked little or were young.

## Red and white fibres

Not all fibres are alike. Muscles contain two broad kinds in different proportions. **Fast** fibres contract quickly and powerfully for short bursts; they fuel themselves mainly from glycogen, a store of glucose, without needing a steady supply of oxygen, and they are pale. **Slow** fibres contract more slowly but can work for long periods; they burn fat as well as glucose, need a constant supply of oxygen, and are red, because they hold the oxygen-storing pigment myoglobin and are packed with the structures that use it.

The balance between them is the reason for the light and dark meat of a chicken. The breast moves the wings in brief flapping and is almost all fast, white fibre; the legs support and move the bird all day and are largely slow, red fibre. In cattle, sheep and pigs the distinction is less stark, since almost all their muscles do sustained work, but the same logic holds. Red, slow fibres carry more fat within them and more of the compounds that become flavour on cooking, so the working muscles of an animal, such as the chuck, taste fuller than idle ones such as the eye fillet.

## Connective tissue

Every fibre is sheathed in a fine film of connective tissue, every bundle of fibres in a thicker one, and the whole muscle in a tough outer layer that runs into the tendon at either end. This framework is made principally of **collagen**, a fibrous protein built of three chains wound together like a rope. Collagen is strong and inelastic, which is what a muscle needs to transmit force to the bone, and it is the main source of toughness in meat.

Two properties of collagen matter in the kitchen. The first is its quantity, which rises with the work a muscle does: the shin, which moves the whole weight of the animal, has several times the connective tissue of the tenderloin. The second is the degree to which its chains are linked to one another. As an animal ages, collagen forms more and stronger cross-links, so it becomes less soluble and slower to break down. The collagen of a young animal dissolves into gelatine readily when it is cooked moist; that of an old animal needs longer and may never soften entirely. Veal and lamb therefore braise more quickly than mature beef and mutton, and an old laying hen, the classic boiling fowl, needs hours.

A second connective protein, **elastin**, forms the yellowish, rubbery sheets found especially in the neck and around some muscles, and the thin, pearly membrane called silverskin that covers the tenderloin and the backstrap of lamb. Elastin does not dissolve at cooking temperatures however long it is cooked, so it is trimmed away rather than cooked tender.

## Fat and marbling

Fat in meat is stored in cells grouped into tissue, and it is laid down in a particular order as the animal grows and fattens: first around the organs, then under the skin and between muscles, and last within the muscles themselves. The fine flecks of fat within a muscle are the **marbling**, or intramuscular fat. Because it is laid down last, marbling is the mark of an animal that has been well fed for a long time, and it varies with breed (Wagyu and Angus marble more readily than most), with diet, and with the muscle, the rib and the chuck marbling more than the round of the hind leg.

Marbling contributes to eating quality in three ways. It interrupts the bundles of fibres, so that the meat parts more easily under the teeth. As it melts, it lubricates the meat in the mouth and stimulates saliva, which reads as juiciness even when the meat has lost much of its own water. And it carries flavour, because many of the aromatic compounds characteristic of a species are soluble in fat. The difference in taste between beef, lamb and pork lies largely in their fat; lean muscle from the three, cooked plain, tastes much more alike than their fat does.

The fat of ruminants (cattle and sheep) is more saturated and firmer than that of pigs and poultry, because microbes in the ruminant's stomach saturate the fats in its feed before they are absorbed. Lamb fat in particular sets hard as it cools, and lamb is best eaten hot. The colour of fat also records diet. Cattle grazed on green pasture take in beta-carotene, the orange pigment of grass, and store it in their fat, which is therefore creamy to yellow; grain-finished cattle have whiter fat. Yellow fat is not a fault, though it is penalised in some markets.

## Myoglobin and colour

The red colour of meat comes almost entirely from **myoglobin**, a protein in the muscle cells that holds oxygen for the fibres to use. The more a muscle depends on sustained work, and the older and larger the animal, the more myoglobin it contains. Chicken breast has very little; pork and veal have more, and are pink; beef and mature lamb have much more, and are a deep red. Mutton and game are darker still.

Myoglobin changes colour according to what is bound to the iron at its centre, and these changes explain most of what a shopper sees at the counter. Freshly cut meat, or meat sealed away from air, is a dull purplish red, the colour of myoglobin without oxygen. Exposed to the air for a quarter of an hour or so, the surface takes up oxygen and blooms to the bright cherry red of **oxymyoglobin**, which is the colour usually taken to mean fresh. Over days, as the meat ages in the presence of a little oxygen, the iron is oxidised and the pigment becomes **metmyoglobin**, which is brown. Browning on the surface of raw meat is therefore a sign of age and exposure rather than of spoilage as such, though the two tend to go together. Vacuum-packed meat, being kept from the air, is purplish when opened and reddens within minutes.

Heat changes myoglobin too. As meat cooks, the pigment begins to denature at around 60 °C, and the meat turns from red through pink to the grey-brown of well-done meat as more of it is altered. Colour is therefore a guide to doneness, though an imperfect one. Some conditions keep meat pink well past the temperature that would normally turn it brown: the nitrite of curing salts, and the nitric oxide and carbon monoxide in wood smoke, bind to the pigment and fix it pink, producing the pink of ham and the pink ring beneath the surface of smoked brisket. Conversely, meat that has been held some time before cooking may turn brown at a lower temperature than usual, and only a thermometer gives a reliable reading.

## From muscle to meat

Muscle does not become meat at the moment of slaughter. When the blood supply stops, the fibres go on consuming their store of glycogen without oxygen, producing lactic acid, and the acidity of the muscle rises: its pH falls from about 7, the neutral value of living tissue, to about 5.5 over the following day. As the fibres exhaust their energy, the actin and myosin lock together, and the muscle stiffens in **rigor mortis**. Meat cooked in rigor is very tough. Over the following days, enzymes within the fibres, chiefly the calpains, begin to break down the proteins that anchor the contractile filaments, and the meat slowly becomes more tender. This is the basis of ageing.

The handling of the animal and carcase affects all of this. An animal stressed before slaughter uses up its glycogen in advance, so its muscle cannot become sufficiently acid; the meat stays at a high pH, holds water tightly, and is dark, firm and dry, with a shorter keeping life. In beef this is called **dark cutting**, and Meat Standards Australia excludes carcases whose final pH is above 5.70. In pigs, stress shortly before slaughter can have the opposite effect, the acid developing while the carcase is still warm and producing pale, soft, watery pork. A carcase chilled too quickly, before rigor has set in, may suffer **cold shortening**, in which the cold makes the fibres contract hard and the meat sets tough; this is guarded against by controlling the rate of chilling, by electrical stimulation of the carcase to hasten rigor, and in some plants by hanging the carcase from the pelvis rather than the hind leg, a method called tenderstretch, so that the valuable loin muscles are held stretched as they set.

## Water in meat

About three-quarters of lean meat is water, most of it held among the filaments within the fibres. How much of it stays in the meat during cooking determines whether the result is juicy. Two things drive water out as meat heats. The contractile proteins coagulate and tighten from around 50 °C, squeezing fluid from the fibres; and between about 60 and 70 °C the collagen sheaths shrink lengthwise and wring the fibres further. By the time the centre of a steak is well done it may have lost a quarter or more of its weight.

The pH of the meat affects how much water it holds. Muscle proteins hold water least well at about pH 5.1 to 5.2, close to the acidity of normal meat, and better the further the pH is from that point, so dark-cutting beef is unusually moist, and brining and certain marinades increase juiciness. Salt also loosens the structure of the filaments and allows them to take up more water, as the entry on brining describes.

## Flavour

The flavour of raw meat is mild: a little salty, faintly sour from the lactic acid, with some savouriness from free amino acids and from the breakdown products of the energy molecule ATP, which include inosinate, one of the substances that taste of umami. Cooking transforms it. Fats and the fatty membranes of the cells oxidise into aromatic fragments that give each species its character; sugars and amino acids react in the Maillard reaction to produce the roasted, browned notes of a seared surface; and the long, moist cooking of a stew breaks down proteins into a broth rich in savoury compounds.

The more a muscle has worked and the older the animal, the more of these flavour precursors the meat holds, and as a general rule flavour and tenderness pull in opposite directions. Veal is tender and mild, mutton tougher and much more pronounced; the eye fillet is the tenderest and blandest beef, the shin and the cheek among the toughest and most flavourful.

## A short history

For most of history the qualities of meat were known by experience alone. Cooks knew that the ox that had pulled a plough was tough and the stall-fed calf tender, that meat improved with hanging, and that the fat carried the flavour, and the division of the carcase into cuts for roasting and cuts for the pot rests on that knowledge. The explanations came in the twentieth century. The mechanism of contraction, the sliding of actin past myosin, was described in 1954 by two pairs of physiologists working independently. The toughening of meat chilled too soon after slaughter, cold shortening, was identified in New Zealand in the 1960s by researchers working for the frozen lamb trade, which depended on chilling carcases quickly for the voyage to Britain.

Much of the later research on eating quality was done in Australia and New Zealand for the same reason: both countries sold meat across the world and needed to know what made it eat well at the end of a long chain of handling. The control of chilling, the electrical stimulation of carcases and the consumer taste panels behind Meat Standards Australia, described under buying meat in Australia, all came out of that work.`,
    sources: [MCGEE, { work: "modernist" }, { work: "river-cottage" }, { work: "mla" }],
    related: ["meat", "proteins-and-heat", "dry-and-wet-ageing", "buying-meat-in-australia", "brining-and-dry-brining", "denature"],
    practice: [
      {
        name: "Seared lamb backstrap",
        serves: 2,
        shows:
          "A muscle that did little work, with fine fibres and almost no collagen, needs only to be heated to the point where its proteins have set but not yet wrung out their juice. A few minutes over high heat is the whole of the cooking.",
        ingredients: [
          "2 lamb backstraps, about 400 g in all",
          "1 tsp salt",
          "1 tbsp olive oil",
          "1 clove garlic, crushed",
          "1 tsp rosemary, finely chopped",
          "1 tbsp lemon juice",
        ],
        steps: [
          "Salt the backstraps at least 40 minutes before cooking and leave them uncovered in the refrigerator, or salt them immediately before they go into the pan.",
          "Dry the backstraps with paper towel and rub them with the oil, garlic and rosemary.",
          "Heat a heavy frying pan over a high heat until it is very hot. Sear the backstraps for 3 to 4 minutes a side, turning them every minute, until well browned and the thickest part reads 52 °C on a thermometer.",
          "Rest them on a warm plate for 5 minutes, during which the centre rises to about 57 °C, medium-rare. Slice across the grain and pour over the lemon juice and any juices from the plate.",
        ],
      },
      {
        name: "Lamb neck with white beans",
        serves: 4,
        shows:
          "The neck of the same animal worked constantly and is full of collagen. Cooked as the backstrap is, it would be tough; held below the simmer for two hours, its connective tissue becomes gelatine and thickens the liquid without flour.",
        ingredients: [
          "1.2 kg lamb neck chops",
          "2 tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "1 carrot, diced",
          "3 cloves garlic, sliced",
          "2 sprigs rosemary",
          "250 ml dry white wine",
          "400 g tinned crushed tomatoes",
          "250 ml chicken stock",
          "800 g tinned cannellini beans, drained and rinsed",
          "2 tbsp flat-leaf parsley, chopped",
        ],
        steps: [
          "Salt the neck chops an hour ahead. Heat the oven to 160 °C (140 °C fan).",
          "Dry the chops and brown them well in the oil in a heavy ovenproof pot over a medium-high heat, in batches, about 5 minutes a side. Lift them out.",
          "Lower the heat to medium and cook the onion and carrot in the fat left in the pot for 8 minutes, until soft. Add the garlic and rosemary and cook for a minute more.",
          "Pour in the wine and scrape up the browned residue from the base. Boil for 2 minutes, then add the tomatoes and stock and return the chops with their juices.",
          "Bring to a bare simmer, cover and cook in the oven for 1½ to 2 hours, until the meat comes away from the bone when pressed with a fork.",
          "Skim the fat from the surface, stir in the beans and return the pot to the oven uncovered for 20 minutes, until the sauce has thickened. Taste for salt and scatter with the parsley.",
        ],
      },
    ],
  },
  {
    slug: "buying-meat-in-australia",
    kind: "essay",
    name: "Buying meat in Australia",
    summary: "How Australian meat is described and graded, from the AUS-MEAT language and MSA stars to marble scores, feeding claims and the age of a sheep.",
    body: `Australian meat is described under one of the most fully specified systems in the world. It was built for the export trade rather than the household shopper, but enough of it reaches the label, the butcher's ticket and the supermarket tray that a cook who understands it can buy with far more precision than the price alone allows. What follows sets out what the common terms mean and which of them carry a guarantee.

## A short history

The system grew out of the export trade. In 1981 it was found that kangaroo and horse meat had been shipped to the United States as Australian beef, and the Royal Commission into the meat industry that followed led to a national body to set and audit the descriptions of meat and the accreditation of the plants that pack it. That body is AUS-MEAT, and its handbook gave the trade one language for every cut. Grading for eating quality came later. Through the 1990s the industry's own surveys found that Australian shoppers were dissatisfied with the inconsistency of the beef they bought, and Meat & Livestock Australia began the consumer taste testing on which Meat Standards Australia was built; graded beef reached the shops at the end of the decade. Few other countries grade meat in this way, and the American and Japanese systems, which grade the carcase on its marbling and appearance, are older.

## The AUS-MEAT language

AUS-MEAT is the industry body that sets the national standards for describing meat, and its *Handbook of Australian Meat*, maintained with Meat & Livestock Australia (MLA), defines every primal and cut by where it is taken from the carcase and how it is trimmed, each with a reference number. The handbook is the language in which processors, wholesalers and butchers trade, and it is the source of the Australian names for cuts that differ from British and American usage: scotch fillet, eye fillet, rump, topside, silverside and the rest, which are described under beef.

The same standards define the categories into which carcases fall, by the sex of the animal and its maturity. Maturity is judged mostly by **dentition**, the number of permanent incisor teeth that have erupted, because teeth can be checked on the slaughter floor where birth dates often cannot. A grader's description of a carcase may also record its fat depth, the colour of its meat and fat, and its marbling, each on a defined scale. Little of this appears at retail, but it explains the terms that do.

## Meat Standards Australia

Meat Standards Australia (MSA) is a grading program run by MLA for beef and sheepmeat. It differs from most grading schemes in two respects. It grades for eating quality as measured by consumers, having been built on many thousands of taste tests by untrained panels, rather than on the appearance of the carcase alone. And it grades each cut for a method of cooking rather than the carcase as a whole, since the same muscle may eat well grilled and poorly roasted, or the reverse.

An MSA beef carcase is assessed by an accredited grader after chilling. The inputs include the marbling of the rib eye, the colour of meat and fat, the depth of fat, the carcase weight, the degree of **ossification** (the hardening of the cartilage of the spine into bone, which is the measure of physiological maturity), the proportion of tropical *Bos indicus* breeding, whether the carcase was hung by the hind leg or by the pelvis, and the final acidity of the meat. Carcases whose pH remains above 5.70, the sign of a stressed animal, are excluded. From these the model predicts an eating-quality score for each cut and method, and summarises the carcase as an **MSA index**.

At retail the result is expressed as stars: 3-star for good everyday quality, 4-star for better than everyday, and 5-star for premium, attached to a cut and a cooking method, so that a label may read *4-star grill* or *3-star slow cook*. Many supermarket and butcher's beef ranges are MSA graded without showing the stars, and use the MSA logo alone. A cut that does not carry the logo is not necessarily poor, since grading is voluntary and costs the processor money, but it carries no assurance. For lamb, MSA works differently: it sets requirements for how the animals and carcases are handled, and lamb meeting them is sold as MSA lamb without a star grade.

## Marble scores

Marbling is scored in two ways in Australia, and the two are sometimes confused. The **AUS-MEAT marble score** runs from 0, no visible marbling, to 9, abundant, and is assessed on the cut surface of the rib eye against reference pictures. The **MSA marble score** runs from 100 to 1190 in steps of ten and takes account of the fineness and distribution of the marbling as well as its amount. There is no exact conversion between them.

A marble score is a statement about fat, not quality as a whole. Grass-fed beef generally scores toward the bottom of the scale, beef finished on grain for a short period somewhat higher, and the long-fed beef sold to restaurants higher again. Wagyu and Wagyu-cross beef is often sold by its AUS-MEAT score, written as *MB 6–7* or *MB 9+*, the last meaning beef beyond the top of the scale. Japan uses its own beef marbling standard, which runs from 1 to 12, so a Japanese figure is not comparable with an Australian one. Beef of a very high score is extremely rich and is best served in small portions, cooked to medium-rare or beyond so that the fat softens.

## Grass-fed and grain-fed

Most Australian cattle spend most of their lives on pasture, and the distinction drawn on labels concerns how they are finished, in the months before slaughter. Under the AUS-MEAT standards, beef sold as **grain fed** must come from cattle fed in an accredited feedlot on a ration of which grain is the largest part, for at least 100 days; *grain-fed young beef* for at least 70 days (60 for heifers); and a shorter category, *grain fed finished*, for at least 35 days with MSA grading. Long-fed beef, typically sold to restaurants and export markets, may spend 150 days or more on feed.

There is no equivalent legal minimum for *grass-fed*. For many years the industry's Pasturefed Cattle Assurance System (PCAS) certified cattle that had grazed pasture all their lives and had never been confined or fed grain, but it closed at the end of 2025, and certified grass-fed claims are now made mostly under the audited programs of individual processors, whose brand names appear on the pack. Beef simply labelled grass-fed, without a named program behind it, may well be truthful but carries no audited standard.

The differences in the meat are general rather than absolute. Grain-finished beef is usually more marbled and more uniform, with whiter fat and a milder, sweeter flavour. Grass-fed beef is leaner, with creamy or yellow fat and a stronger, more mineral and grassy flavour that some prefer. Grass-fed beef varies more with season and region, since it depends on the condition of the pasture. The distinction matters more in a steak than in a slow-cooked shin.

## Lamb, hogget and mutton

Sheep meat is classed by the animal's teeth, as set out under lamb. Since 1 July 2019 **lamb** has been meat from a sheep under twelve months old or with no permanent incisor in wear; before then, a lamb could have no erupted permanent incisor at all, so the change admits slightly older animals. **Hogget** has one or two permanent incisors in wear, and **mutton** comes from older sheep.

Mutton and hogget have largely disappeared from supermarkets, though specialist butchers increasingly sell both. *Milk-fed* or *suckling* lamb is very young and pale. *New-season* or *spring* lamb, by tradition the young lambs first available in the southern spring, is less meaningful now that lamb is produced year round. Sheep breed, feed (pasture, saltbush or grain) and region each have their following, and some are sold by name.

## Pork, veal and other labels

Pork has no equivalent of MSA grading in Australia. Labels describe how the pigs were raised. There is no legal definition of free-range pork, and the claims are defined by certifying schemes. Under the industry's Australian Pork Industry Quality (APIQ) program, **free range** pork comes from pigs kept outdoors, with shelter, at every stage of their lives, while **outdoor bred, raised indoors on straw** means the breeding sows live outdoors but their young are raised in sheds after weaning. That second label was once *bred free range*, and was renamed after the ACCC found it misleading. RSPCA Approved is a separate certification. Pork labelled simply *Australian pork* may have been raised in any system, most often indoors. Much of the bacon and ham sold in Australia is made from imported pork, which may be brought in only for processing and is not sold fresh; the country-of-origin label, required by law on most foods, shows the proportion of Australian ingredients as a bar.

Veal in Australia is the meat of young cattle, generally under a year old; it is much less commonly sold than in Europe and is usually pale pink rather than white. *Yearling* beef is from cattle somewhat older, and is mild and tender.

Organic meat is certified by one of several bodies accredited under the national standard for organic produce, and the logo of the certifier on the pack is the only reliable sign of it.

## Reading the meat itself

Labels aside, the meat can be judged by eye. Fresh beef and lamb exposed to air should be bright red on the cut surface, pork a pale pink, with no grey-green tinge, no sour or sulphurous smell and no tacky film. Vacuum-packed meat is purplish until opened and may have a slight smell for a few moments afterwards that clears in the air. Marbling should be seen as fine flecks within the muscle, not merely fat around it. The fat should be firm, white to cream in grain-fed beef and pork, cream to yellow in grass-fed beef. A cut should be of even thickness, and steaks for grilling at least 2.5 cm thick.

A good butcher can say where the animal came from, how long the meat has been aged, and which of the less familiar cuts will serve a particular purpose. Packaged meat carries a use-by date, after which it should not be eaten, and keeps best in the coldest part of the refrigerator, at or below 5 °C.`,
    sources: [{ work: "mla" }, MCGEE, { work: "river-cottage" }, { work: "alexander" }],
    related: ["beef", "lamb", "pork", "dry-and-wet-ageing", "what-meat-is"],
    practice: [
      {
        name: "Grass-fed and grain-fed rump, side by side",
        serves: 4,
        shows:
          "Two steaks of the same cut and thickness, one from each kind of finishing, cooked identically and tasted together. The difference the labels describe, in fat colour, marbling, flavour and chew, is easier to judge on the plate than at the counter.",
        ingredients: [
          "400 g grass-fed rump steak, cut 2.5 cm thick",
          "400 g grain-fed rump steak, cut 2.5 cm thick",
          "2 tsp salt",
          "1 tbsp vegetable oil",
          "black pepper, to taste",
        ],
        steps: [
          "Before cooking, compare the raw steaks: the colour of the fat, the amount and fineness of the marbling in the lean, and the colour of the meat once it has been out of its pack for 15 minutes.",
          "Salt both steaks equally at least 40 minutes ahead and leave them uncovered in the refrigerator. Dry them with paper towel just before cooking.",
          "Heat a large heavy pan over a high heat until very hot and add the oil. Cook both steaks at once, turning them every minute, until each reads 52 °C at the centre, about 6 to 8 minutes. Grass-fed beef, being leaner, may reach the temperature a little sooner.",
          "Rest both for 5 minutes, then slice each across the grain, keeping the two apart. Season with pepper and taste them in turn, noting which is the more tender, which the more beefy, and how the fat of each tastes.",
        ],
      },
    ],
  },
  {
    slug: "dry-and-wet-ageing",
    kind: "essay",
    name: "Dry and wet ageing",
    summary:
      "Holding meat under refrigeration for days or weeks after slaughter, in a vacuum bag or in open air, to make it more tender and, when dry, more flavoursome.",
    body: `Meat eats better some days after slaughter than at once. In the first hours the muscle sets hard in rigor mortis, and cooked then it would be tough; over the following days and weeks it softens, and in the right conditions it also gains flavour. Holding meat under refrigeration for this purpose is called **ageing**, and it is done either sealed in plastic or exposed to the air.

## What happens during ageing

The tenderising of meat after rigor is the work of enzymes already present in the muscle. The most important are the **calpains**, which become active as the calcium held in the fibres is released after death. They cut the proteins that anchor the contractile filaments to the structure of the fibre and hold the fibres in register, so that the muscle loses its rigidity and breaks more easily under the teeth. Later, and more slowly, a second group of enzymes, the **cathepsins**, begin to break down proteins more generally. The collagen of the connective tissue is little affected, so ageing improves the tender and moderately tender cuts much more than the tough ones, which owe their toughness to collagen.

The rate of change falls off with time. In beef, much of the gain in tenderness is achieved in the first week or two after slaughter, and further ageing brings smaller improvements. Lamb, with its smaller muscles and more active enzymes, ages faster, and a week is commonly enough; pork and poultry age faster still and are seldom aged deliberately. Game birds and venison have traditionally been hung for flavour as much as for tenderness.

At the same time the enzymes break proteins into amino acids and smaller fragments, and the fats and the remnants of the energy molecule ATP break down into further compounds. Several of these products, including glutamate and inosinate, have a savoury taste, and others contribute aroma once the meat is cooked. In sealed meat these flavours develop only modestly. In meat aged in air they are joined by the effects of drying and of the surface, and the flavour changes substantially.

## A short history

Meat has been hung for as long as it has been kept. In Britain and France game was hung, sometimes for weeks, until it was tender and strongly flavoured, and the degree of hanging was a matter of household taste. Beef carcases were hung in the butcher's cool room for some days as a matter of course, and until the middle of the twentieth century all ageing was, in effect, dry ageing. The change came with vacuum packaging. Once carcases were broken into primals at the abattoir and sealed in plastic, the meat aged in its bag on the way to the shop, the butcher's hanging room went out of use, and wet ageing became the norm. Dry-aged beef survived as the speciality of steakhouses, notably in New York, and in the last two decades it has returned to Australian butchers, often hanging in glass-fronted ageing cabinets where the shopper can see it.

## Wet ageing

Almost all beef sold in Australia is **wet aged**. After the carcase is broken into primals, the cuts are vacuum-packed in plastic and kept under refrigeration, often for several weeks during distribution and export. Since the meat is sealed, it loses no water to evaporation and keeps its weight, and its enzymes go on working, so it becomes more tender. Wet ageing is efficient and cheap, and for practical purposes all good supermarket beef has been aged this way for some time before sale.

Its effect on flavour is less favourable. Sealed in its own juice, the meat develops a somewhat sour, metallic or bloody quality, sometimes called a bag flavour, which some cooks find acceptable and others dislike. The characteristic flavours of dry ageing do not appear.

## Dry ageing

In **dry ageing**, whole primals or bone-in sections, often the rib and the striploin, are held unwrapped in a cold room with controlled humidity and constantly moving air, for anything from about two weeks to two months, and occasionally much longer. The conditions are a balance. MLA's guidance for long ageing is a temperature close to 0 °C, around −0.5 °C plus or minus one degree, with somewhat higher temperatures of 2 to 3 °C acceptable for shorter periods; relative humidity in commercial rooms is commonly kept at about 70 to 85 %. Lower humidity restricts the growth of bacteria on the surface but increases drying and the waste trimmed away; higher humidity encourages spoilage. Requirements differ between states: Victoria's regulator, PrimeSafe, for example, sets upper limits of 3 °C and 85 % relative humidity, and within those limits each producer has its own practice.

The enzymes tenderise the meat as they do in wet ageing. Meanwhile the surface dries to a hard, dark crust, and the meat beneath it loses water, concentrating its flavour. And the surface, being exposed, oxidises and is colonised to some degree by moulds and yeasts, which contribute flavour of their own. The result is meat with a deeper, more savoury taste, often described as nutty, and in long-aged beef as resembling blue cheese or mushrooms. Steaks cut from it brown readily because their surface is already relatively dry.

The cost is considerable. The crust must be trimmed off before the meat is cut into steaks, and evaporation and trimming together commonly take a fifth or more of the weight of a long-aged primal. Dry ageing also ties up cold-room space and stock for weeks, and only well-marbled meat with a good covering of fat ages well, since the fat protects the lean beneath from drying out. Dry-aged beef is priced accordingly.

## The question of length

How long to dry-age beef is a matter of taste rather than of right and wrong. Most of the tenderising has happened by about three weeks. Beyond that, flavour continues to develop and becomes stronger and more funky, and the gain in tenderness is small. Many butchers and steakhouses sell beef at around 28 to 45 days. Some sell it at 60 days or 100 days and more, where the flavour has become very pronounced and appeals to fewer people.

## Ageing at home

Dry ageing in a household refrigerator is often attempted and seldom worth it, as López-Alt's tests in *The Food Lab* found. Individual steaks have too much surface relative to their volume; they dry out through and lose much of their weight before any useful flavour has developed. A whole bone-in rib section, by contrast, can be aged on a rack in a refrigerator that is used for nothing else, but a household refrigerator is opened often, fluctuates in temperature and humidity, and holds other food whose odours the meat will take up and to which its moulds may spread. Bags made of a film that lets water vapour through, sold for home dry ageing, give a result between dry and wet ageing and keep the meat cleaner.

Leaving a steak uncovered on a rack in the refrigerator for a day or two before cooking is a different and useful practice. It does not age the meat in any meaningful sense, but it dries the surface, so that the steak sears quickly and well. It combines naturally with dry-brining.

## Buying aged meat

Dry-aged beef is sold by specialist butchers and should be labelled with its age. The meat beneath the trimmed crust should be a deep red, darker than fresh beef, with firm, creamy fat and a smell that is savoury rather than sour. Because the surface of the meat is the most flavourful part, dry-aged beef is best cooked by methods that brown it well, and need not be cooked further than medium-rare to show its flavour; its lower water content means it also cooks somewhat faster than fresh beef of the same thickness. Wet-aged beef bought in its vacuum pack can be kept unopened in the refrigerator until its use-by date, during which it continues to age a little.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "mla" }, { work: "modernist" }, { work: "river-cottage" }],
    related: ["what-meat-is", "buying-meat-in-australia", "beef-rib", "beef-striploin", "cooking-a-steak"],
    practice: [
      {
        name: "Dry-aged rib steak for two",
        serves: 2,
        shows:
          "A dry-aged steak has a drier surface and less water within, so it browns faster and reaches its temperature sooner than fresh beef of the same thickness. Its flavour is in the crust, and it is taken off at medium-rare.",
        ingredients: [
          "1 dry-aged beef rib steak on the bone, about 4 cm thick and 800 g",
          "1½ tsp salt",
          "1 tbsp vegetable oil",
          "20 g butter",
          "2 sprigs thyme",
          "sea salt flakes, to serve",
        ],
        steps: [
          "Salt the steak the day before, or at least an hour ahead, and leave it uncovered on a rack in the refrigerator.",
          "Heat a heavy cast-iron or carbon-steel pan over a high heat until it is very hot. Add the oil, then stand the steak on its fat edge for 2 minutes to render and brown the fat.",
          "Lay the steak flat and cook it, turning it every 30 seconds to a minute, until both faces are deeply browned and the centre, read from the side away from the bone, is 50 °C. Expect it to take a few minutes less than a fresh steak of the same size.",
          "Lower the heat, add the butter and thyme, and spoon the foaming butter over the steak for a minute.",
          "Rest the steak for 8 minutes. Cut the meat from the bone, slice it across the grain and season the slices with salt flakes.",
        ],
      },
    ],
  },
  {
    slug: "brining-and-dry-brining",
    kind: "technique",
    name: "Brining and dry-brining",
    summary:
      "Salting meat some hours or days before cooking, either in a solution of salt and water or with dry salt on its surface, so that it is seasoned through and loses less juice.",
    body: `Lean meats that are easily overcooked, such as chicken and turkey breast and pork loin, benefit more than most from being salted well ahead of cooking. Salt applied in advance seasons the meat to its centre rather than only at the surface, and it changes the muscle proteins so that the meat holds more of its moisture when heated. There are two ways of doing it. In **brining** the meat is immersed in a solution of salt in water; in **dry-brining** salt is rubbed onto its surface and left to work.

## How salt works on meat

Salt dissolved in the fluid of the meat moves inward by diffusion, which is slow: in a thick piece it takes hours to travel a short distance and days to reach the centre. As it penetrates, it partly dissolves the filaments of the protein myosin and loosens the structure of the fibres, so that they can hold more water, and the proteins so altered do not contract as tightly when they coagulate in the heat. The meat therefore squeezes out less fluid as it cooks. Meat that has been brined also absorbs water from the brine, commonly gaining several per cent of its weight, and so begins cooking with more to lose. McGee and the *Food Lab* both report that brined meat loses noticeably less weight on cooking than unbrined meat cooked to the same temperature.

In dry-brining, the salt first draws liquid out of the surface by osmosis, and for a time the meat sits in a film of concentrated brine. Over the following hour or so the salt dissolves into this liquid and the brine is drawn back into the meat, carrying the salt with it. The meat ends up seasoned and with the same loosened proteins, though without the added water of a wet brine. Its surface, left uncovered in the refrigerator, dries, which helps it brown and allows poultry skin to crisp.

## A short history

Salting meat in brine or in dry salt is far older than refrigeration, and for most of its history its purpose was to keep meat rather than to improve it. Cato the Elder, writing on farming in the second century BC, gave directions for packing hams in salt, and the salt beef and salt pork of navies, armies and colonial stores were brined in casks and kept for months. A cure of that kind uses enough salt to stop bacteria, and the meat has to be soaked before it is eaten.

The light brine, used for hours rather than weeks and meant only to season and moisten a roast, is recent. It spread from American restaurant kitchens in the 1990s, where turkeys and pork chops were brined before roasting and grilling, and food writers carried it into home cooking. Dry-salting a day or two ahead has a longer history in professional kitchens, and it was made widely known by Judy Rodgers of Zuni Café in San Francisco, who salted her roast chickens days ahead; López-Alt's tests later showed why it works as well as it does, and it has largely displaced the wet brine for meat that is to be browned.

## Choosing between them

The two methods have their advocates. A wet brine gives the juiciest result in the strict sense of retained water, and it is the traditional treatment for the Christmas turkey and for pork chops. Its disadvantages are that it needs a container large enough to submerge the meat and room in the refrigerator for it, that the added water dilutes the meat's flavour slightly, and that the wet surface browns and crisps less readily. López-Alt prefers dry-brining for most purposes for these reasons. Dry-brining is simpler, needs no extra space, intensifies rather than dilutes flavour, and gives better browning and crisper skin. For steaks, chops and roasts of red meat, which are not usually brined in liquid, dry-salting in advance is the standard practice.

## Concentrations and quantities

A brine for meat is usually made at 3 to 6 % salt by weight, that is, 30 to 60 g of salt dissolved in each litre of water; about 5 % is a common choice. Stronger brines work faster but are easily overdone, leaving the meat ham-like and too salty. Sugar is often added, in roughly equal or lesser weight, to balance the salt and help browning, and aromatics such as bay, peppercorns, garlic and citrus peel may be included, though their flavour penetrates little beyond the surface.

For dry-brining, salt at about 1 % of the weight of the meat seasons it fully; 0.75 to 1.5 % covers most tastes. Salt should be weighed. Table salt, cooking salt and flaked sea salts differ greatly in how much of their volume is air, so a spoonful of one may weigh twice as much as a spoonful of another.

## The gear

Digital scales are the one piece of equipment that matters, since both methods depend on the weight of salt relative to the weight of water or meat; scales that read to the gram also serve every other use in the kitchen. A wet brine needs a non-reactive container that holds the meat submerged and fits in the refrigerator: a lidded food-grade plastic tub, a large stainless-steel pot, or, for chops and pieces, a heavy zip-lock bag, which uses less brine because it can be pressed close around the meat. A dry brine needs only a wire rack set over a tray, so that air reaches every side of the meat. Brining bags sold for turkeys are a convenience but not a necessity. Injecting syringes, used to drive brine into hams and turkeys, are worth having only for those who cure their own hams.

## Method

For a wet brine:

1. Weigh the water and dissolve the salt, and sugar if used, in part of it, warming it if necessary, then add the remainder of the water cold. The brine must be fully cold before the meat goes in.
2. Submerge the meat completely, weighting it with a plate if it floats, in a non-reactive container: plastic, glass, stainless steel or a food-safe bag.
3. Refrigerate it for the time it needs. At about 5 % salt, chicken pieces and pork chops need one to two hours, a whole chicken four to eight hours, and a whole turkey twelve to twenty-four hours.
4. Remove the meat, rinse it briefly if the brine was strong, and dry it very thoroughly with paper towel. For crisp skin, leave it uncovered on a rack in the refrigerator for some hours.
5. Discard the brine. It has been in contact with raw meat and is never reused.

For a dry brine:

1. Weigh the meat and calculate the salt at about 1 % of its weight.
2. Pat the meat dry and sprinkle the salt evenly over all its surfaces, a little more heavily on thick parts. For poultry, some of the salt may be rubbed beneath the skin of the breast and thighs.
3. Set the meat on a rack over a tray and refrigerate it uncovered. A steak or chop needs at least forty minutes and benefits from overnight; a whole chicken or a roast one to two days; a turkey two to three days.
4. Cook it without rinsing and without adding more salt, after drying any moisture from the surface.

## Timing and the forty-minute rule

The period immediately after salting is the worst time to cook. For roughly the first fifteen to forty minutes, the surface is wet with drawn-out brine that has not yet been reabsorbed, and the meat will steam rather than sear. Salt should therefore be applied either just before the meat goes into the pan, or at least forty minutes ahead, and preferably much longer. The entry on searing gives the same advice.

## Judging the result

Properly brined meat is seasoned evenly to the centre, and the cooked meat is noticeably moister than unbrined meat taken to the same temperature, with a slightly firmer, springier texture. Overbrined meat is salty throughout and has a dense, almost cured texture, closer to ham than to roast meat; the remedy next time is a weaker brine or a shorter time. Brined poultry skin that will not crisp was not dried well enough.

## Cautions

Meat that has already been salted or injected should not be brined. Many turkeys and some chickens sold in Australia are labelled *self-basting* or *basted*, meaning they have been injected with a solution of salt, fat and flavourings, and brining these makes them too salty. Kosher poultry, salted as part of its preparation, is treated the same way, and corned meats and ham are already salted.

Brining must be done in the refrigerator, at or below 5 °C, and if a container is too large for the refrigerator it should be kept cold with ice packs sealed in bags rather than with loose ice, which dilutes the brine. Brined drippings are saltier than usual, and gravy made from them should be tasted before any salt is added.

## Variations

An **equilibrium brine**, favoured in *Modernist Cuisine*, is made at the concentration of salt the finished meat should have, usually about 1 to 2 %, and the meat is left in it until salt inside and out are equal, often a day or more. It cannot oversalt, whatever the time. Brines may also be injected with a syringe into large pieces such as hams and turkeys to speed penetration, which is how commercial hams are made. A brine made with buttermilk or yoghurt, as for fried chicken, combines salting with a mild acid marinade.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "modernist" }, { work: "fsanz" }],
    suits: ["chicken", "pork", "beef-rib", "beef-striploin", "beef-rump"],
    related: ["salt", "osmosis", "searing", "cooking-a-steak", "curing", "scales-and-measuring"],
    practice: [
      {
        name: "Brined pork loin roast",
        serves: 6,
        shows:
          "A wet brine on the leanest roasting cut of the pig. The loin takes up water and salt overnight and loses less juice in the oven, so it stays moist at the temperature that would leave an unbrined loin dry.",
        ingredients: [
          "2 l water",
          "100 g cooking salt",
          "50 g brown sugar",
          "2 bay leaves",
          "1 tsp black peppercorns",
          "1.5 kg boneless pork loin, rind removed and tied",
          "1 tbsp olive oil",
          "1 tsp fennel seeds, crushed",
        ],
        steps: [
          "Warm 500 ml of the water with the salt, sugar, bay and peppercorns, stirring until the salt has dissolved. Add the remaining water cold and let the brine cool completely in the refrigerator.",
          "Put the pork in a container just large enough to hold it, pour over the brine to cover it, weighting it with a plate if it floats, and refrigerate it for 8 to 12 hours.",
          "Lift out the pork, rinse it briefly and dry it very thoroughly with paper towel. Leave it uncovered on a rack in the refrigerator for an hour if there is time. Discard the brine.",
          "Heat the oven to 180 °C (160 °C fan). Rub the pork with the oil and fennel seeds; do not salt it. Brown it on all sides in a heavy pan over a medium-high heat, about 8 minutes, then transfer it to a rack in a roasting tin.",
          "Roast for 50 to 70 minutes, until the centre reads 68 °C. Rest it for 15 minutes, during which it rises to about 70 °C, then carve it into slices 1 cm thick. Taste the pan juices before adding any salt to a gravy, since they will be salty.",
        ],
      },
      {
        name: "Dry-brined rump cap",
        serves: 4,
        shows:
          "The dry brine: salt at 1 % of the meat's weight, left for two days uncovered. The salt seasons the meat through and the dry surface browns quickly, without any water added.",
        ingredients: ["1.2 kg beef rump cap, fat on", "12 g cooking salt", "1 tbsp vegetable oil", "black pepper, to taste"],
        steps: [
          "Weigh the rump cap and weigh out salt at 1 % of its weight, 12 g for 1.2 kg. Score the fat in a crosshatch 1 cm apart without cutting into the meat, then sprinkle the salt evenly over every surface.",
          "Set the meat on a rack over a tray and refrigerate it uncovered for 1 to 2 days.",
          "Heat the oven to 160 °C (140 °C fan). Dry any moisture from the surface. Heat the oil in a heavy ovenproof pan over a medium heat and brown the fat side for 6 to 8 minutes, until much of the fat has rendered and it is deep golden, then brown the other faces briefly.",
          "Turn the cap fat side up and roast it for 30 to 45 minutes, until the thickest part reads 50 °C.",
          "Rest it for 15 minutes, then slice it across the grain about 1 cm thick and season with pepper. Taste before adding any salt.",
        ],
      },
    ],
  },
  {
    slug: "cooking-a-steak",
    kind: "technique",
    name: "Cooking a steak",
    summary:
      "Cooking a tender cut of beef by high, dry heat in a pan or over a barbecue so that it is deeply browned outside and evenly cooked to the chosen doneness within.",
    body: `A steak is a slice of a tender muscle cooked quickly by direct heat, and the aim in cooking one is always the same: a dark, well-flavoured crust over an interior cooked evenly to the chosen point, with as narrow a band of grey, overcooked meat between them as possible. The two goals pull against each other, since the heat that browns the surface also travels inward, and most of the technique of cooking a steak concerns balancing them.

## A short history

Meat has been cut into slices and cooked over coals since there have been knives and fires, but the steak as a dish with its own name and rules is British. The word comes from the Old Norse *steik*, a piece of meat roasted on a stick. In eighteenth-century London the beefsteak clubs, of which the Sublime Society of Beef Steaks, founded in 1735, was the best known, met to eat steaks grilled over coals as a declaration of English taste, and the French took the dish and the word together as *bifteck*, which became the *steak frites* of the Paris bistro. Other cuisines have their own: the *bistecca alla fiorentina* of Florence, a thick T-bone grilled over wood and served rare; the *asado* of Argentina and Uruguay, with its many cuts cooked slowly over embers; and the American steakhouse, which made the thick, well-marbled, dry-aged steak its emblem.

In Australia beef was plentiful and cheap through most of the twentieth century, and steak was an everyday meal rather than an occasion, eaten at breakfast with eggs, in the counter meals of country pubs and from the barbecue on any weekend. The usual Australian steak was thinner and cooked further than the restaurant steak of today; the thicker cut and the pink centre came with the steakhouses and with better beef.

## The cuts

The steaks commonly sold in Australia come from the tender muscles along the back and the rump. Scotch fillet, from the rib, is the most marbled and the most forgiving; porterhouse or sirloin, from the striploin, is firmer and leaner with a strip of fat along one edge; eye fillet, from the tenderloin, is the most tender and the mildest; rump is less tender, with more flavour, and best sliced across the grain to serve. T-bone and rib eye carry bone, which slows cooking of the meat beside it. Flank, skirt and the thin steaks of the topside are cooked fast and sliced thinly across the grain. Each cut has its own entry under beef.

## Thickness

Thickness affects the result more than the cut does. A steak of 2.5 to 4 cm is the easiest to cook well in a pan or on a barbecue, since it takes long enough to cook through that the outside can brown fully, but not so long that a deep band of overcooked meat develops beneath the crust. A thin steak of 1 to 1.5 cm cooks through before it can brown much and is best cooked as fast and hot as possible, for a minute or so each side, and accepted as medium. A very thick steak, 5 cm or more, is better started gently in the oven and seared at the end, as described under reverse searing.

## Preparation

Salt the steak either at least forty minutes before cooking, and up to a day or two ahead uncovered in the refrigerator, or immediately before it goes into the pan; salt applied in between leaves a wet surface that will not brown, as explained under dry-brining. Pepper may go on before cooking or after; it scorches somewhat over very high heat. Dry the surface well with paper towel just before cooking.

Taking the steak out of the refrigerator half an hour before cooking is traditional advice. Its effect on the internal temperature is small, since a thick steak warms only a few degrees in that time, and López-Alt and others have shown that it makes little difference to the result. The dryness of the surface has a much larger effect on the crust.

## The gear

A steak needs a pan that holds a great deal of heat, so that it does not cool when the meat goes in: cast iron or carbon steel of about 26 to 30 cm, large enough for two steaks without crowding. The same pan shallow-fries, roasts and bakes, and it earns its place many times over. Heavy stainless steel with a bonded core sears nearly as well and is better for the pan sauce that follows. Non-stick pans are not meant to be heated empty to searing temperatures.

Long tongs turn a steak without piercing it. An instant-read probe thermometer is the one tool that makes steaks reliable, and it costs less than a good steak. A wire rack on a tray, for drying the surface in the refrigerator and for resting the meat, completes the set. A ridged grill pan gives marks but browns only the ridges, so less of the surface is seared than in a flat pan; a grill press or steak weight is unnecessary for a steak of even thickness; and a mallet sold for tenderising steaks only flattens them, which suits a schnitzel but not a steak meant to be pink.

## Method in a pan

1. Heat a heavy pan of cast iron or carbon steel over high heat until it is very hot, a few minutes for a thick pan. Add a thin film of oil with a high smoke point.
2. Lay the steak in the pan away from you. If it has a fat edge, as porterhouse does, stand it on that edge first for a minute or two to render and brown the fat.
3. Cook the steak, turning it as often as every thirty seconds to a minute, until it is deeply browned on both faces and its centre is a few degrees below the target temperature. Turn it with tongs, not a fork.
4. For the last minute or two, if desired, lower the heat a little, add a knob of butter, a crushed clove of garlic and a sprig of thyme or rosemary, and spoon the foaming butter over the steak repeatedly. This basting browns it further and flavours it.
5. Lift the steak onto a warm plate or a rack and rest it for about five minutes before slicing or serving.

## Flipping once or often

The conventional rule is to turn a steak once, so that each face sears undisturbed. McGee pointed out, and López-Alt has since demonstrated, that frequent turning, every thirty seconds or so, cooks a steak faster and more evenly: each face is alternately heated and allowed to shed heat to the air, so that the heat enters more gradually from both sides, the interior cooks more evenly and the grey band beneath the crust is narrower. The crust still forms, since the surface remains well above the temperature at which browning proceeds. Both methods give a good steak, but frequent turning is more forgiving of a thick steak and an uneven heat.

## On the barbecue

A barbecue cooks a steak by radiant heat from coals or burners below and works best set up with two zones, one very hot and one cooler. The steak is seared over the hot zone, turned as it browns, and moved to the cooler side if the surface is ready before the centre. The plate of a gas barbecue sears much as a pan does; the grill bars give the familiar marks but brown less of the surface. Marbled steaks drip fat that may flare up; the steak is moved away from a flare rather than the flame being doused with water. Charcoal and wood add a smoky flavour that gas does not.

## Judging doneness

The reliable measure is the temperature at the centre of the thickest part, read with an instant-read probe thermometer inserted from the side. Because a steak goes on rising for a few minutes after it comes off the heat, the doneness table gives two figures for each stage, the temperature at which to take it off and the temperature it reaches after resting: about 48 °C rising to 52 °C for rare, 52 °C rising to 57 °C for medium-rare, and 57 °C rising to 63 °C for medium. A thin steak cooked gently rises less, and may be taken off a degree or two later.

Cooks also judge by touch, comparing the springiness of the steak with the flesh at the base of the thumb as the thumb touches each finger in turn. The test works for a practised hand on familiar cuts but is unreliable otherwise, since steaks of different cuts and grades feel different at the same doneness. Cutting into a steak to look loses some juice but is a fair check for an occasional cook without a thermometer.

## Resting and serving

A steak is rested for about five minutes, for the reasons set out under resting meat. It may be served whole or sliced; a rump, flank or skirt is always sliced thinly across the grain, which makes a firm-textured cut much easier to chew. A pan sauce, or simply the juices from the plate with a knob of butter, may be poured over.

## Faults and their causes

A steak that is grey rather than brown was wet, or went into a pan that was not hot enough or was crowded with others. A thick band of grey, dry meat under the crust means the heat was too high for too long relative to the steak's thickness; frequent turning, a slightly lower heat or a reverse sear corrects it. A steak that is well browned but raw at the centre was too thick for the method; it is finished in a moderate oven at about 180 °C. A steak that curls has a band of connective tissue or fat along its edge that has shrunk; scoring through the edge at intervals before cooking prevents it. A bitter, acrid crust and a smoking kitchen indicate fat or oil heated well past its smoke point, or butter added too early.

## Variations

The **reverse sear**, cooking a thick steak in a low oven of about 110 to 120 °C until its centre is some 8 to 10 °C below the target and then searing it hard, gives the most even interior and is well suited to steaks thicker than 4 cm. A steak may also be cooked to temperature in a water bath and seared at the end, which gives the same evenness. Very thin steaks, such as minute steaks of topside, are cooked in seconds in a smoking-hot pan.`,
    sources: [MCGEE, { work: "food-lab" }, { work: "mla" }, { work: "modernist" }, { work: "larousse", where: "Bifteck" }],
    suits: ["beef-rib", "beef-striploin", "beef-tenderloin", "beef-rump", "beef-flank"],
    related: ["searing", "resting-meat", "doneness-temperatures", "reverse-searing", "grilling-and-barbecuing", "cast-iron-pan", "thermometers"],
    practice: [
      {
        name: "Pan-seared scotch fillet with thyme butter",
        serves: 2,
        shows:
          "The pan method on the most forgiving steak: a dry surface, a very hot heavy pan, frequent turning for an even interior, and a butter baste in the last minute. The thermometer, not the clock, decides when it comes off.",
        ingredients: [
          "2 scotch fillet steaks, about 3 cm thick and 300 g each",
          "1½ tsp salt",
          "1 tbsp vegetable oil",
          "30 g butter",
          "2 cloves garlic, lightly crushed",
          "3 sprigs thyme",
          "black pepper, to taste",
        ],
        steps: [
          "Salt the steaks at least 40 minutes ahead, or the day before, and leave them uncovered on a rack in the refrigerator. Dry them with paper towel just before cooking.",
          "Heat a heavy cast-iron or carbon-steel pan over a high heat for about 4 minutes, until a drop of water skitters and vanishes. Add the oil and lay in the steaks, away from you.",
          "Cook, turning the steaks every 30 seconds to a minute, for 5 to 7 minutes, until both faces are deep brown and the centre reads 48 °C.",
          "Lower the heat to medium, add the butter, garlic and thyme, and when the butter foams, tilt the pan and spoon the butter over the steaks continuously for about a minute, until the centre reads 52 °C.",
          "Rest the steaks on a rack for 5 minutes; they will reach about 57 °C, medium-rare. Season with pepper and serve with the butter from the pan spooned over.",
        ],
      },
      {
        name: "Barbecued rump with chimichurri",
        serves: 4,
        shows:
          "A firmer cut cooked over a two-zone fire, then sliced across the grain, which is what makes rump tender to eat. The sharp herb sauce suits a lean, beefy steak.",
        ingredients: [
          "800 g rump steak, cut 3 cm thick",
          "2 tsp salt",
          "1 tbsp vegetable oil",
          "1 cup flat-leaf parsley, finely chopped",
          "1 tbsp oregano leaves, finely chopped",
          "2 cloves garlic, finely chopped",
          "½ tsp chilli flakes",
          "2 tbsp red wine vinegar",
          "125 ml extra virgin olive oil",
          "salt, to taste",
        ],
        steps: [
          "Salt the steak at least 40 minutes ahead and leave it uncovered in the refrigerator.",
          "Make the chimichurri: stir the parsley, oregano, garlic, chilli flakes and vinegar together with a pinch of salt, then stir in the olive oil. Leave it to stand while the steak cooks.",
          "Set the barbecue up with a very hot zone and a cooler one: on a gas barbecue, burners on high on one side and low on the other; on charcoal, the coals banked to one side. Heat it with the lid down for 10 minutes and brush the grill clean.",
          "Dry the steak and rub it with the vegetable oil. Sear it over the hot zone, turning it every minute, for 6 to 8 minutes, until well browned. If the surface is done before the centre, move it to the cooler zone and close the lid. Take it off when the centre reads 52 °C.",
          "Rest the steak for 5 minutes, then slice it thinly across the grain and spoon over the chimichurri.",
        ],
      },
    ],
  },
  {
    slug: "slow-cooking-tough-cuts",
    kind: "technique",
    name: "Slow-cooking tough cuts",
    summary:
      "Cooking cuts rich in connective tissue gently and for a long time, usually in liquid, until their collagen has turned to gelatine and the meat is tender.",
    body: `The shoulder, shin, neck, cheek, tail, brisket and ribs of an animal are tough because they did the most work and are full of connective tissue. They are also among the most flavourful and cheapest cuts. Cooked quickly they remain tough; cooked slowly and for long enough, their collagen dissolves into gelatine and they become soft enough to break with a spoon, rich and moist, in a sauce given body by the gelatine they release. Braising, stewing, pot-roasting and the low, slow cooking of a barbecue pit all rely on this change.

## Why it works

Collagen, the protein of connective tissue, is made of three long chains wound into a stiff, rope-like strand. When it is heated in the presence of water above about 60 °C it shrinks, and with continued heating, more rapidly above about 70 °C, the strands unravel and the chains separate into **gelatine**, which is soft and dissolves in the surrounding liquid. The conversion depends on both time and temperature. At the simmer it may take two to four hours for a typical braising cut; at lower temperatures it takes much longer, and at 60 °C it may take a day or two.

The difficulty is that the muscle fibres, by the time the collagen is dissolving, are well past the temperature at which they have lost most of their juice. Long-cooked meat is therefore, in the strict sense, overcooked; it is made pleasant by the gelatine, which coats the fibres and holds water, and by the fat that tough cuts usually carry. The higher the cooking temperature, the faster the collagen breaks down, but the harder the fibres contract and the drier and more stringy they become. Meat that is boiled hard becomes tender in less time but is dry and fibrous; meat kept below the boil, with the liquid barely trembling, is moister. McGee recommends keeping the meat itself well below 100 °C, and both he and *Modernist Cuisine* note that a gentle oven is easier to hold at a steady temperature than a burner.

## A short history

Slow cooking is the natural use of a fire that is kept in all day. Before the gas stove, the pot hung over the hearth or stood in the embers from morning to evening, and the cheap cuts of the working household went into it with whatever vegetables and grain there were. In English towns, households without an oven of their own took the Sunday joint to the baker's oven, which cooled slowly after the morning's bread. Each cuisine built its dishes on the method: the pot-au-feu of France, the bollito misto of northern Italy, the cholent of Jewish households, set on a low fire before the Sabbath and left until the next day, and the curries and stews of mutton that were the everyday food of colonial Australia.

Two machines changed the method in the household. Denis Papin demonstrated his *digester*, a sealed iron pot that softened bones under pressure, to the Royal Society in London in 1679, and the pressure cooker that descends from it became a household appliance in the twentieth century. The electric slow cooker, sold in the United States from 1971 as the Crock-Pot, did the opposite, holding a pot below the simmer all day so that a stew could be left while the household was out.

## Choosing the cut

Cuts with plenty of collagen and some marbling suit slow cooking best: beef chuck, blade, shin, brisket, short rib and cheek; oxtail; lamb shoulder, neck and shank; pork shoulder, belly and hock; veal shank, as osso buco. Lean cuts of the hind leg, such as silverside and topside, have relatively little collagen and little fat, and although they can be slow-cooked, they tend to become dry and stringy; silverside is better simmered whole as corned beef. Meat on the bone gives more gelatine and flavour to the liquid. Pieces should be large rather than small, since large pieces lose less moisture; diced meat for a stew is cut in pieces of about 4 cm. Tough cuts shrink by a third or more in long cooking, and about 250 g of boneless meat, or 350 to 500 g on the bone, is allowed for each person.

## The gear

Three vessels do this work, and a cook who owns one heavy lidded pot that goes from the stove into the oven can do all of it. A cast-iron or enamelled cast-iron pot of about 5 to 6 litres browns the meat, holds a steady low heat in the oven and goes to the table; it is the vessel the rest are measured against. A slow cooker holds a steady temperature without supervision, but most models cannot brown, and the sealed pot barely reduces, so the browning and the reduction are done in a pan. It earns its place for a household that wants a braise ready when it comes home. A pressure cooker does the same conversion in about a third of the time and is the useful machine for a cook who wants shin or cheek on a weeknight; electric multi-cookers combine it with a slow cooker and a browning setting. Whatever the pot, it should be just large enough for the meat.

## Method

1. Trim off any hard external fat and silverskin, but leave the seams of connective tissue, which will dissolve. Season the meat with salt, ideally some hours ahead.
2. Dry the meat and brown it well in a little fat in a heavy pan or casserole, in batches so that the pan is never crowded. Set it aside.
3. Soften aromatic vegetables in the fat left in the pan, then deglaze it with wine, stock or water, scraping up the browned residue.
4. Return the meat with any juices, and add liquid to come about half to two-thirds of the way up the meat for a braise, or to cover it for a stew. Stock gives a richer sauce than water.
5. Bring the liquid to a simmer, cover the pot, and transfer it to an oven at 140 to 160 °C, or keep it on the lowest heat on the stove so that the surface barely moves. Do not let it boil.
6. Cook until the meat is tender, checking from time to time that the liquid has not reduced too far. Most braising cuts need two to four hours, cheeks and oxtail sometimes longer.
7. Lift out the meat, skim the fat from the liquid, and reduce the liquid to the consistency of a sauce if necessary before returning the meat to it.

## Judging doneness

Temperature is no guide to whether a tough cut is ready, since it will have reached its final internal temperature long before it is tender. The test is texture. A skewer or the tip of a small knife should slide into the thickest part with little resistance, and the meat should come apart with gentle pressure from a fork. Meat that resists is cooked longer; it cannot be undercooked in safety terms, only in texture. Meat that falls into dry shreds has gone further than needed, or was cooked too hot.

## Cooking ahead

Most braises and stews improve when made a day ahead. Cooled in their liquid and refrigerated, the meat reabsorbs some of the liquid, the flavours mellow, and the fat sets on top, where it can be lifted off in a single layer. The braise is cooled promptly, as described under cooling and storing leftovers, and reheated gently until it is hot through.

## Faults and their causes

Meat that is tough after the expected time needs longer; cooking times vary with the age of the animal and the size of the pieces. Meat that is tender but dry and stringy was cooked at too high a temperature, usually at a boil, or is a cut with too little fat and collagen. A sauce that is thin and watery had too much liquid or was not reduced; a sauce that is greasy was not skimmed. A flat, dull flavour usually means the meat was not well browned, the liquid was water alone, or the dish needs salt or acid at the end.

## Variations

A pressure cooker raises the boiling point of water to about 120 °C and does the work in roughly a third of the time, at some cost in moistness. A slow cooker holds the contents just below the boil for many hours and gives a result much like an oven braise, though it reduces liquids little, so less liquid is used. Cooking in a water bath at 60 to 70 °C for one to three days, a method described in *Modernist Cuisine*, converts the collagen while keeping the fibres far below the temperature at which they dry out, so that a short rib or a cheek can be tender yet pink. The low, dry heat of a smoker or a covered barbecue at about 110 to 130 °C, applied to brisket, pork shoulder and ribs, relies on the same conversion without liquid, and the meat is often wrapped partway through to keep it moist.`,
    sources: [MCGEE, { work: "modernist" }, { work: "river-cottage" }, { work: "food-lab" }, { work: "larousse" }],
    suits: ["beef-chuck", "beef-shin", "beef-brisket", "beef-short-rib", "beef-cheek", "oxtail"],
    related: ["braising", "stewing", "low-and-slow-and-sous-vide", "pressure-cooker", "slow-cooker", "gels-and-thickening", "dutch-oven"],
    practice: [
      {
        name: "Oxtail braised with tomato and celery",
        serves: 4,
        shows:
          "The most gelatinous of the cuts, cooked a day ahead in a low oven. The oxtail gives its liquid so much gelatine that it sets firm when cold, and the fat, lifted from the chilled pot, comes away in one piece.",
        ingredients: [
          "2 kg oxtail, cut through the joints",
          "2 tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "1 carrot, diced",
          "6 sticks celery",
          "3 cloves garlic, sliced",
          "250 ml dry white wine",
          "800 g tinned crushed tomatoes",
          "2 whole cloves",
          "1 bay leaf",
          "250 ml water",
        ],
        steps: [
          "Salt the oxtail an hour ahead, or the day before. Heat the oven to 150 °C (130 °C fan). Dice two sticks of the celery and cut the rest into 5 cm lengths.",
          "Dry the oxtail and brown it well in the oil in a heavy ovenproof pot over a medium-high heat, in batches, about 8 minutes a batch. Lift it out and pour off all but 2 tablespoons of the fat.",
          "Cook the onion, carrot and diced celery over a medium heat for 8 minutes, until soft. Add the garlic for a minute, then the wine, scraping up the residue, and boil for 2 minutes.",
          "Add the tomatoes, cloves, bay and water and return the oxtail. Bring to a bare simmer, cover and cook in the oven for 3½ to 4 hours, until the meat comes away from the bone easily.",
          "Cool the pot, then refrigerate it overnight. The next day lift off the set fat.",
          "Reheat the oxtail gently on the stove. Add the celery lengths and simmer uncovered for 20 to 30 minutes, until the celery is tender and the sauce has thickened. Taste for salt.",
        ],
      },
      {
        name: "Beef cheeks in the pressure cooker",
        serves: 4,
        shows:
          "The same conversion of collagen done at about 120 °C instead of below the simmer. It takes an hour rather than three or four, and because nothing evaporates in the sealed pot, the sauce is reduced afterwards.",
        ingredients: [
          "1.2 kg beef cheeks, trimmed of membrane",
          "2 tsp salt",
          "2 tbsp olive oil",
          "1 brown onion, diced",
          "2 cloves garlic, crushed",
          "1 tbsp tomato paste",
          "250 ml dry red wine",
          "250 ml beef stock",
          "3 sprigs thyme",
        ],
        steps: [
          "Salt the cheeks an hour ahead. Dry them and brown them well in the oil in the pressure cooker, using its browning setting or over a medium-high heat, about 5 minutes a side, in two batches. Lift them out.",
          "Cook the onion in the fat for 5 minutes, add the garlic and tomato paste and stir for a minute, then pour in the wine and scrape the base clean, since browned residue left on the base can scorch under pressure.",
          "Add the stock and thyme, return the cheeks, lock the lid and cook at high pressure for 55 minutes. Let the pressure fall naturally for 15 minutes before releasing the rest.",
          "Check that a skewer slides into the thickest cheek with no resistance; if not, cook them under pressure for 10 minutes more.",
          "Lift out the cheeks. Skim the fat from the liquid and boil it uncovered for 10 to 15 minutes, until it coats a spoon. Return the cheeks to the sauce to heat through.",
        ],
      },
    ],
  },
  {
    slug: "carving",
    kind: "technique",
    name: "Carving",
    summary: "Slicing a cooked joint or bird into portions across the grain of its muscles, with a long, sharp knife and a steady fork.",
    body: `Carving divides a roasted or braised joint into portions, and it affects how the meat eats as much as how it looks. The same piece of meat can be tender or chewy depending on the direction in which it is sliced, and a careless carver can lose much of a roast's juice to the board.

## Across the grain

The fibres of a muscle run in bundles in one direction, visible on the surface of cooked meat as the **grain**. Cut along the grain, a slice consists of long, intact fibres that the teeth must sever one by one; cut across it, each slice contains short lengths of fibre that separate easily. For tender cuts the difference is modest, but firmer ones, such as rump, brisket, flank, skirt and leg of lamb, are tender to eat only when carved across it. Slicing at an angle to the board, on the bias, makes the fibres shorter still and gives broader slices.

A large joint often contains several muscles with their grains running in different directions. A brisket has two, the flat and the point, lying at an angle to each other; a leg of lamb has several. The carver looks at each muscle as it is exposed, and if necessary separates the muscles along their natural seams and carves each one across its own grain.

## A short history

In the great households of medieval and Renaissance Europe carving was an office of rank. The carver, a gentleman of the household, cut the meat before the lord at table, and the manuals of the period gave a separate verb for the carving of each bird and beast. The skill passed to the head of the middle-class household in the eighteenth and nineteenth centuries, and the household books of the period, Mrs Beeton's among them, devoted a chapter to it, with an engraving of each joint and the lines along which it was to be cut. In Australian homes the carving of the Sunday roast at the table remained a recognised duty well into the twentieth century. In restaurants the joint is now mostly carved in the kitchen, though the carvery and the trolley of roast beef carved at the table survive.

## The gear

Carving calls for a long, thin, sharp knife, a carving knife or a slicing knife of 20 to 30 cm, so that each slice can be cut in a few long, smooth strokes rather than sawn; a short or blunt knife tears the meat and presses out its juices. A carving fork, with two long tines, holds the joint steady without piercing it more than necessary. The board should be large and have a groove around its edge to collect juice, which is added to the gravy. A damp cloth beneath the board stops it sliding.

A slicing knife with a row of shallow hollows ground along its blade, a *granton* edge, releases thin slices a little more readily, but a plain blade kept sharp does the same work. The knife matters less than its edge, and a honing steel used before each roast keeps it. A chef's knife of 20 cm or more carves a chicken or a small joint well enough, so a carving knife is worth buying only for a household that roasts large joints often. An electric carving knife cuts evenly but tears the surface of a crusted roast and is not needed by a cook with a sharp blade.

## Resting first

A roast is rested before carving: fifteen to thirty minutes for a large joint, ten to fifteen for a chicken. This completes carryover cooking, allows the meat to firm slightly so that it slices more cleanly, and reduces the juice lost on the board. A large roast loosely covered stays hot for longer than most cooks expect.

## Method for a joint

1. Rest the joint and transfer it to the carving board. Remove any string or skewers.
2. Find the direction of the grain on the surface of the meat, and position the joint so the knife will cut across it.
3. If the joint has a bone that is easily removed, as a standing rib roast does, cut it away first by running the knife close along the bone, then lay the boneless meat flat to slice.
4. Hold the joint steady with the fork placed away from the line of cutting, and cut slices of even thickness with long strokes of the knife, drawing it back and forth without pressing down hard.
5. Arrange the slices on a warm platter, overlapping, and pour over any juices from the board.

## Particular joints

A **rib roast** is easiest carved off the bone, as above, into slices about 1 to 2 cm thick; alternatively the roast is stood on its bones and cut downward between them into thick chops. **Rolled and boneless joints**, such as a rolled loin of pork, are simply sliced across. Pork crackling is lifted off in one piece before carving and broken separately, since it is too hard to slice cleanly through.

A **leg of lamb** is carved around its bone. With the meatier, rounded side up, the carver cuts a wedge out of the thick part near the shank end and then slices toward the bone along the length of the leg, releasing the slices by running the knife along the bone beneath them. The leg is turned over and the other side carved the same way. A simpler approach, favoured by many cooks, is to cut the large muscles away from the bone whole and slice each one across its grain on the board. A **shoulder**, with its awkward blade bone and many muscles, is carved in the same piecemeal way, or, if slow-cooked, simply pulled apart.

A **brisket** or **corned beef** is sliced across the grain of the flat, thinly, and the point, if present, separated and sliced across its own grain. **Flank and skirt** are cut thinly across the grain on a sharp bias.

## Birds

A roast chicken or turkey is carved by taking it apart at the joints before slicing. The leg is pulled away from the body and the skin between cut through, and the leg is pressed outward until the hip joint shows; the knife is then passed through the joint. The leg is divided at the knee into drumstick and thigh. The wing is removed at the shoulder joint in the same way. Each breast may then be sliced on the carcase, in thin slices parallel to the breastbone, or, more neatly, removed whole by cutting down along the breastbone and following the ribcage, and sliced across on the board, so that each slice keeps a strip of skin. A large turkey thigh may be boned and sliced. The fuller treatment of birds is in the entry on roasting a whole bird.

## Faults

Stringy, chewy slices were cut along the grain rather than across it. Ragged slices and a board flooded with juice come from a blunt knife, from sawing, or from carving the meat straight from the oven without a rest. Slices that are cold by the time they are served were carved too early or onto a cold platter; carving at the table, or in batches as needed, keeps the meat hot.`,
    sources: [{ work: "pro-chef" }, { work: "pepin" }, MCGEE, { work: "river-cottage" }, { work: "larousse", where: "Carving" }],
    suits: ["beef-rib", "beef-brisket", "beef-topside", "beef-silverside", "beef-flank", "chicken"],
    related: ["resting-meat", "carryover-cooking", "knives", "roasting", "roasting-a-whole-bird", "gravy"],
    practice: [
      {
        name: "Roast topside, carved thin",
        serves: 6,
        shows:
          "A lean, close-grained joint that is pleasant to eat only when it is pink and sliced thin across the grain. The rest before carving firms the meat so that it slices cleanly and keeps its juice on the plate rather than the board.",
        ingredients: [
          "1.5 kg beef topside roast, tied",
          "2 tsp salt",
          "1 tbsp vegetable oil",
          "black pepper, to taste",
          "1 brown onion, thickly sliced",
          "1 tbsp plain flour",
          "375 ml beef stock",
        ],
        steps: [
          "Salt the topside the day before and leave it uncovered in the refrigerator.",
          "Heat the oven to 160 °C (140 °C fan). Dry the beef, rub it with the oil and pepper, and brown it on all sides in a heavy pan over a medium-high heat, about 8 minutes.",
          "Lay the onion in a roasting tin, set the beef on it and roast for 50 to 70 minutes, until the centre reads 50 °C.",
          "Lift the beef onto a carving board and cover it loosely with foil. Rest it for 20 minutes, during which it rises to about 55 °C.",
          "Meanwhile make the gravy: set the tin over a medium heat, stir the flour into the fat and onion and cook for 2 minutes, then whisk in the stock and simmer for 5 minutes. Strain it, and add the juices from the board just before serving.",
          "Find the grain on the surface of the beef, remove the string, and turn the joint so the knife will cut across it. Holding it steady with the fork away from the line of the cut, carve slices about 3 to 5 mm thick with long, even strokes.",
        ],
      },
    ],
  },
  {
    slug: "offal",
    kind: "family",
    parent: "meat",
    name: "Offal",
    summary: "The organs and extremities of an animal, from liver and kidneys to tongue, cheek, tail and marrow, sold apart from the carcase cuts.",
    aka: ["offal", "organ meat", "organ meats", "variety meats"],
    body: `Offal is everything edible that is taken from an animal apart from the main cuts of the carcase: the internal organs, and the head, tongue, tail and feet. The word comes from *off-fall*, the parts that fall away when the carcase is dressed. In much of Europe and Asia these parts are ordinary food and some are delicacies; in Australia they were once everyday fare, as lamb's fry and bacon and steak and kidney pie recall, then fell out of favour, and have lately returned to restaurant menus and the counters of better butchers. Americans call them *variety meats*.

## Two kinds of offal

The members of the family fall into two groups that cook quite differently. The first is the true organs, the liver, kidneys and sweetbreads. These are soft, fine-textured tissues with little connective tissue between their cells; they cook quickly, are best cooked either briefly to pink or gently, and become hard, grainy and strongly flavoured if overcooked. Their flavours are distinctive, often mineral or iron-like, and they are more perishable than muscle meat.

The second group is muscle and bone from the extremities: the cheek, the tongue and the tail, and the marrow within the leg bones. The cheek, tongue and tail are muscles that work almost constantly, in chewing, in swallowing and in swishing at flies, so they are rich in collagen. They behave like the toughest cuts of the carcase and are cooked slowly until their connective tissue becomes gelatine, when they are among the richest and most succulent meats an animal provides. They are counted as offal by the trade because they are removed with the head and tail rather than cut from the carcase.

## Species and flavour

The flavour of an organ intensifies with the age of the animal, much as the flavour of muscle does, and differs between species. Calf's liver and lamb's liver are mild and delicate; ox liver, from mature cattle, is darker, coarser and much stronger, and pig's liver stronger again. The same holds for kidneys. Where a recipe allows a choice, the youngest animal gives the mildest result. Beef provides the cheeks, tongue, tail and marrow bones most commonly sold in Australia, though lamb's tongues and pork cheeks are also available.

## A short history

Before refrigeration the organs had to be eaten within a day or two of slaughter, and they were the first meat of a killing, cooked while the rest of the carcase hung. They were at once the food of the poor and a delicacy of the rich. In Rome the *quinto quarto*, the fifth quarter, was the offal left to the workers of the slaughterhouse at Testaccio, and from it came the oxtail, tripe and sweetbread dishes of Roman cooking; in France sweetbreads, kidneys and calf's liver were the luxuries of the classical repertoire. The English breakfast of kidneys and bacon, the steak and kidney pudding and the Scottish haggis belong to the same economy.

In Australia lamb's fry, brains, tripe and kidneys were ordinary family food until the 1970s, when rising incomes, cheaper muscle meat and the export of most offal to Asian markets took them off the household table. Their return began in restaurants. Fergus Henderson's *Nose to Tail Eating*, published in London in 1999, gave the movement its name, and cheeks, tongue and marrow bones are now as likely to be found on a menu as on a butcher's tray.

## Buying and storing

Offal is more perishable than muscle meat. The organs in particular carry more enzymes and, being softer, deteriorate faster, so they should be bought fresh and cooked within a day or two, or frozen at once. Fresh liver and kidney are glossy, firm and moist rather than slimy or dry, and smell clean and faintly sweet rather than sour or of ammonia. Much of the offal sold in Australia is frozen at the processing plant, and good butchers will order fresh offal on request. Cheeks, tongue and tail keep as well as other cuts of meat.

## Food safety

FSANZ advises that liver and other offal be cooked to at least 75 °C at the centre. Its guidance on poultry livers is more specific, since they can carry *Campylobacter* inside rather than only on the surface: a light sear is not enough, and whole livers should reach 70 °C at the centre and be held there for at least two minutes. This matters most for chicken liver pâté, for which the livers are often deliberately left pink; FSANZ suggests instead a method that brings the whole mixture to temperature, such as baking it in a water bath. Liver from cattle and lamb is traditionally served pink in many cuisines; doing so departs from this guidance.

Liver is very rich in vitamin A, and pregnant women are advised to limit how much of it they eat and to avoid refrigerated pâté, which can carry *Listeria*.

## Choosing among them

For a quick meal the choice is liver or kidney, sliced and seared. For a braise that will reward a long afternoon, the cheek and the tail give the most gelatinous, deeply flavoured results; the tongue is simmered whole and served sliced, warm or cold. Sweetbreads, the most delicate and expensive, are prepared in stages and finished in a pan. Bone marrow is roasted and spread on toast, or added to a sauce or risotto for richness.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "fsanz" }, { work: "larousse" }, { work: "alexander" }],
    groups: [
      { title: "Organs, cooked quickly", members: ["liver", "kidney", "sweetbreads"] },
      { title: "From the head and tail, cooked slowly", members: ["beef-cheek", "ox-tongue", "oxtail"] },
      { title: "From the bone", members: ["bone-marrow"] },
    ],
    related: ["meat", "slow-cooking-tough-cuts", "braising", "safe-internal-temperatures", "what-meat-is"],
    practice: [
      {
        name: "Lamb's fry and bacon with onion gravy",
        serves: 4,
        shows:
          "An organ cooked quickly: the liver is sliced thin, browned in moments and finished in the gravy only until it is cooked through. A minute or two longer and it turns grainy and bitter.",
        ingredients: [
          "500 g lamb's fry, membrane removed",
          "4 rashers middle bacon, cut into strips",
          "1 tbsp vegetable oil",
          "2 brown onions, thinly sliced",
          "2 tbsp plain flour",
          "375 ml beef stock",
          "1 tsp Worcestershire sauce",
          "salt, to taste",
          "black pepper, to taste",
        ],
        steps: [
          "Cut away any tubes from the liver and slice it 1 cm thick.",
          "Cook the bacon in the oil in a large frying pan over a medium heat until crisp, then lift it out. Cook the onions in the fat for 15 minutes, stirring often, until soft and golden. Lift them out too.",
          "Season the flour with salt and pepper and dust the liver slices with it, shaking off the excess; keep the leftover flour. Raise the heat to high and sear the liver for about a minute a side, until browned but still soft. Lift it out.",
          "Lower the heat, stir the leftover flour into the pan for a minute, then whisk in the stock and Worcestershire sauce and simmer for 3 minutes, until thickened.",
          "Return the onions, bacon and liver to the gravy and simmer gently for 2 to 3 minutes, until the liver is no longer pink in the middle, which FSANZ advises for offal. Serve at once, on toast or with mashed potato.",
        ],
      },
      {
        name: "Chicken liver parfait",
        serves: 8,
        shows:
          "A smooth pâté made the way FSANZ suggests for poultry livers: the raw livers are blended with butter and eggs and baked gently in a water bath until the whole mixture has reached temperature, rather than seared pink and then blended.",
        ingredients: [
          "400 g chicken livers, trimmed",
          "2 eschalots, finely chopped",
          "1 clove garlic, crushed",
          "2 sprigs thyme",
          "80 ml port",
          "2 tbsp brandy",
          "2 eggs",
          "200 g butter, melted and cooled to warm",
          "1¼ tsp salt",
          "¼ tsp ground allspice",
          "50 g butter, for sealing",
        ],
        steps: [
          "Heat the oven to 150 °C (130 °C fan). Simmer the eschalots, garlic, thyme, port and brandy in a small pan until only about 2 tablespoons of syrupy liquid remain. Discard the thyme and let it cool.",
          "Blend the livers, the reduction, the eggs, salt and allspice in a blender until smooth. With the motor running, pour in the warm melted butter. Push the mixture through a fine sieve into a jug.",
          "Pour it into a 750 ml terrine or ovenproof dish, cover with foil and set it in a deep roasting tin. Pour in hot water to come halfway up the dish.",
          "Bake for 40 to 60 minutes, until the edges are set and the centre has a slight wobble and reads 70 °C. Leave it in the oven for a further 2 minutes at that temperature.",
          "Lift it out of the water, cool it, then melt the remaining butter and pour it over the surface to seal. Refrigerate it overnight before serving, and eat it within three days.",
        ],
      },
    ],
  },
  {
    slug: "liver",
    kind: "ingredient",
    parent: "offal",
    name: "Liver",
    summary: "The liver of calf, lamb, ox, pig or chicken, a dense, iron-rich organ that is seared quickly or made into pâté.",
    aka: [
      "calf's liver",
      "calves liver",
      "lamb's liver",
      "lambs liver",
      "lamb's fry",
      "lambs fry",
      "ox liver",
      "beef liver",
      "chicken liver",
      "chicken livers",
      "pork liver",
      "livers",
    ],
    body: `Liver is the most commonly eaten of the organs and the most variable, ranging from the pale, mild liver of a calf to the dark, strongly flavoured liver of a mature ox. In Australia lamb's liver is traditionally sold as *lamb's fry*, and lamb's fry and bacon, with onions and gravy, was long a breakfast and family dish.

## Character

The liver is a large, smooth organ with a fine, close texture, made up of densely packed cells with little connective tissue between them, crossed by blood vessels and ducts and covered by a thin membrane. It is rich in iron and vitamin A, and its flavour is mineral and slightly bitter, mild in young animals and strong in old ones. Calf's liver is the finest and most expensive; lamb's fry is mild and tender; ox liver and pig's liver are coarser and stronger, and are mostly used in terrines, pâtés and braises. Chicken livers are small, soft and rich, the usual liver for pâté.

## Preparation and cooking

Before cooking, the outer membrane is peeled off where it can be lifted with a fingertip, and any large tubes and sinews are cut away. Chicken livers are trimmed of their connecting threads and any green-stained patches, which are bitter bile.

Sliced liver is cooked fast. Slices about 1 cm thick are dusted with seasoned flour if wished and seared in a hot pan with butter or oil for a minute or two on each side, until browned outside and set but still moist within. Overcooked liver becomes dry, grainy and bitter. The Venetian *fegato alla veneziana*, as Hazan gives it, cuts calf's liver into very thin strips and cooks them in moments with a quantity of slowly softened onions. Chicken livers are sautéed or simmered gently for pâté, then blended with butter. Acid, such as a splash of vinegar, wine or lemon, balances liver's richness.

FSANZ advises that liver be cooked to 75 °C at the centre, with a separate rule for whole poultry livers, 70 °C held for two minutes, at which they may still be slightly pink but never bloody or raw, as set out under offal. A pâté is best made by a method that brings the whole mixture to temperature.

## Buying and storing

Liver should be glossy, moist and evenly coloured, with a clean smell. It is very perishable and is cooked within a day of purchase, or frozen. Soaking liver in milk for an hour or so before cooking is a traditional way of softening the flavour of ox or pig's liver.`,
    sources: [MCGEE, { work: "hazan" }, { work: "fsanz" }, { work: "alexander" }],
    substitutes: [{ slug: "kidney", name: "Kidney", note: "Firmer, with a more pronounced flavour" }],
    related: ["offal", "searing", "safe-internal-temperatures"],
  },
  {
    slug: "kidney",
    kind: "ingredient",
    parent: "offal",
    name: "Kidney",
    summary: "The kidneys of lamb, veal or ox, firm and strongly flavoured, cooked either very briefly or for a long time.",
    aka: ["kidneys", "lamb kidney", "lamb kidneys", "lamb's kidneys", "ox kidney", "beef kidney", "veal kidney"],
    body: `Kidneys are one of the strongest-flavoured of the organ meats and among the most traditional in English and French cooking, where steak and kidney pie and kidneys in mustard sauce are classics.

## Character

The kidneys of a lamb are small, bean-shaped and smooth, two to three per serving, and they are the mildest. Veal kidneys and ox kidneys are made up of many small lobes clustered together; ox kidney is large, dark and strongly flavoured, and is generally used in pies and puddings with beef. Kidneys are naturally encased in a thick layer of hard fat, the **suet**, which is often removed before sale but may be left on lamb's kidneys. Within each kidney is a core of white, fatty tubes that is tough and is cut out.

## Preparation and cooking

The thin membrane around the kidney is peeled off, the kidney is halved lengthwise, and the white core is snipped away with scissors or a small knife. Many cooks soak kidneys in cold salted water or milk for an hour to soften their flavour, though opinion varies on how much it achieves.

Kidneys share with other organs a narrow window of good texture. Cooked briefly, halved lamb kidneys seared in butter for two or three minutes until browned outside and pink within, they are tender. Cooked for a little longer they become rubbery and tough. Only very long cooking, as in a slow-cooked steak and kidney filling, tenderises them again. Kidneys are commonly served with a sauce of mustard, cream, sherry or Madeira made in the same pan, and grilled lamb's kidneys appear in a traditional mixed grill.

Kidneys served pink are cooked short of the 75 °C FSANZ advises for offal, as explained under offal.

## Buying and storing

Fresh kidneys are firm, glossy and plump, with a clean smell; any smell of ammonia means they are past their best. They are cooked within a day of purchase. Lamb's kidneys are the most widely available in Australia; ox kidney is usually sold by butchers who make their own pies.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "larousse" }],
    substitutes: [{ slug: "liver", name: "Liver", note: "Softer and milder" }],
    related: ["offal", "beef-chuck", "slow-cooking-tough-cuts"],
  },
  {
    slug: "beef-cheek",
    kind: "ingredient",
    parent: "offal",
    name: "Cheek",
    summary: "The chewing muscle of the cheek of cattle or pigs, dense with collagen, which braises to a soft, rich and gelatinous texture.",
    aka: ["beef cheek", "beef cheeks", "ox cheek", "ox cheeks", "pork cheek", "pork cheeks", "cheeks"],
    body: `The cheek is the masseter, the muscle that works the jaw. Since cattle chew almost continuously, grazing and then chewing their cud, it is one of the hardest-working muscles in the animal, and it is correspondingly full of connective tissue and flavour. Long thought fit only for mince, beef cheek is now one of the most admired braising cuts.

## Character

A trimmed beef cheek is a dense, rounded piece of dark red meat of about 300 to 500 g, laced through with seams of collagen and covered on one side with a layer of membrane and fat. Raw, it is extremely tough. Braised for long enough it becomes soft enough to cut with a spoon, and the collagen within it turns to gelatine that makes the meat glossy and the sauce rich and sticky. Pork cheeks are much smaller, about 60 to 100 g each, milder and quicker to cook; cured, the pig's cheek and jowl become guanciale.

## Cooking

Beef cheeks are trimmed of the outer membrane and excess fat, seasoned, browned and braised in red wine or stock, in a low oven of about 150 °C for three to four hours, until they yield completely to a skewer. They hold their shape well and are served whole or halved, with a reduced sauce and something soft, such as mashed potato or polenta, to take it up. They suit Spanish and Italian braises, curries and Mexican barbacoa. In a pressure cooker they take about an hour. Pork cheeks need about two hours of gentle braising.

## Buying

Beef cheeks are sold by most butchers and some supermarkets, usually already trimmed, and are often frozen. Because they shrink considerably in cooking, about 250 to 300 g of raw cheek is allowed per person. Pork cheeks may need to be ordered.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "mla" }],
    substitutes: [
      { slug: "oxtail", name: "Oxtail", note: "As gelatinous, on the bone" },
      { slug: "beef-shin", name: "Shin", note: "Similar texture, easier to find" },
      { slug: "beef-chuck", name: "Chuck", note: "Less gelatinous, quicker" },
    ],
    related: ["slow-cooking-tough-cuts", "braising", "guanciale", "offal"],
  },
  {
    slug: "ox-tongue",
    kind: "ingredient",
    parent: "offal",
    name: "Tongue",
    summary: "The tongue of cattle or sheep, a dense muscle that is simmered for hours, peeled, and served sliced, often after being corned.",
    aka: ["ox tongue", "beef tongue", "tongue", "corned tongue", "pickled tongue", "lamb tongue", "lamb's tongues", "lambs tongues"],
    body: `Ox tongue is a large, dense muscle with a fine grain and a mild, beefy flavour, served sliced either hot with a sharp sauce or cold in sandwiches and salads. In Australia it is most often sold already *corned*, that is, cured in brine, as silverside is.

## Character

A whole ox tongue weighs about 1 to 1.5 kg. It is covered in a thick, rough skin that is inedible and is peeled off after cooking, and its root, at the back, carries fat, small bones and gristle that are trimmed away. The meat beneath the skin is fine-grained and uniformly tender once cooked, with a texture that slices cleanly. Lamb's tongues are small, about 100 g each, and are cooked in the same way in less time.

## Cooking

A tongue is first soaked for some hours in cold water if it has been corned, to remove excess salt. It is then put in a pot of cold water with aromatic vegetables, bay and peppercorns, brought to a simmer, and cooked gently until it is tender all the way through when pierced with a skewer at the thickest part, usually three to four hours for an ox tongue and about an hour and a half for lamb's tongues. The skin is peeled off while the tongue is still warm, since it sticks fast once cold; a slit along the underside helps it come away. The root end is trimmed.

The tongue is sliced thinly across the grain. Served hot, it suits a sauce with acidity and sharpness, such as salsa verde, a mustard sauce or a sweet-sour sauce with raisins in the Italian manner. Served cold, it is pressed and sliced like ham. Tongue may be cooled in its cooking liquid and kept refrigerated in it for several days.

## Buying

Ox tongue is sold by butchers, fresh or corned, and lamb's tongues are sometimes found in packs. A corned tongue is pink when cooked, like corned beef; a fresh one turns grey-brown.`,
    sources: [{ work: "river-cottage" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "beef-silverside", name: "Silverside", note: "Corned and simmered the same way, coarser" }],
    related: ["offal", "boiling-and-simmering", "beef-silverside"],
  },
  {
    slug: "bone-marrow",
    kind: "ingredient",
    parent: "offal",
    name: "Bone marrow",
    summary: "The soft, fatty tissue in the hollow of the leg bones of cattle, roasted in the bone and spread on toast, or added to sauces and risotto.",
    aka: ["marrow bones", "marrow bone", "beef marrow bones", "beef marrow"],
    body: `Bone marrow is the soft tissue filling the hollow of the long bones. The marrow used in cooking is the yellow, fatty marrow of the thigh and shin bones of cattle, which when heated turns soft, translucent and rich, with a mild, sweet, beefy flavour.

## Character

Marrow is mostly fat, held in a fine network of connective tissue and blood vessels. Cooked, it softens to something like a savoury butter. A beef shin or thigh bone is cut by the butcher either across into lengths of about 5 to 8 cm or lengthwise into halves, sometimes called *canoe-cut*, which expose the marrow and make it easy to scoop out. The marrow in a slice of osso buco is the same tissue, and is traditionally eaten with a small spoon.

## Cooking

Roasted marrow bones are the best-known preparation, associated in particular with Fergus Henderson's St John restaurant in London, where they are served with a salad of parsley, shallot and capers and with toast. The bones are seasoned and roasted cut side up at about 220 °C for fifteen to twenty minutes, until the marrow is soft and bubbling and beginning to come away from the bone but has not melted out entirely, which happens quickly if they are left too long. The marrow is scooped out and spread on toast with salt.

Raw marrow, pushed out of the bone and diced, can be poached briefly and added to a sauce, such as the bordelaise of red wine and shallots, or stirred into a risotto, as in the classic risotto alla milanese. Marrow bones also give richness to stock, and are part of many soups, among them Vietnamese phở.

## Buying

Marrow bones are sold by butchers, often frozen, and should be asked for cut to the required shape. Bones from the middle of the shin and thigh have the most marrow; knuckle ends have little. Before roasting, some cooks soak the bones in salted water overnight to draw out blood.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "larousse" }],
    related: ["offal", "beef-shin", "stock", "risotto"],
  },
  {
    slug: "oxtail",
    kind: "ingredient",
    parent: "offal",
    name: "Oxtail",
    summary: "The tail of cattle, cut into sections through the joints, rich in collagen and fat, and braised or made into soup.",
    aka: ["oxtails", "ox tail", "beef tail", "beef oxtail"],
    body: `Oxtail is the tail of cattle, of either sex despite the name, sold cut through its joints into sections that range from large, meaty pieces near the base to small knobs of bone at the tip. It gives one of the most gelatinous and deeply flavoured of all braises.

## Character

Each section is a round of bone surrounded by meat, fat and a great deal of connective tissue. The tail is in constant motion, and its muscles are well developed and rich in collagen, which, slowly cooked, turns to gelatine and makes the surrounding liquid set firm when it cools. A whole tail weighs about 1 to 1.5 kg, of which much is bone, so about 400 to 500 g of oxtail is allowed per person.

## Cooking

Oxtail is browned and then braised in wine or stock with aromatic vegetables, in a low oven at about 150 °C, for three to four hours, until the meat comes away from the bone easily. It is fatty, and is best cooked a day ahead and chilled, so that the fat sets on top and can be lifted off. The classic dishes include the Roman *coda alla vaccinara*, braised with tomato and celery; oxtail soup, the thick brown soup of English tradition; the Korean clear oxtail soup; and the stewed oxtail of Caribbean cooking. In a pressure cooker it takes about an hour.

## Buying

Oxtail is sold by butchers and many supermarkets, fresh or frozen. Pieces of similar size cook evenly; the small pieces at the tip are better used for stock. The meat should be dark red and the fat white to cream.`,
    sources: [{ work: "river-cottage" }, { work: "larousse" }, MCGEE],
    substitutes: [
      { slug: "beef-cheek", name: "Cheek", note: "Boneless, as gelatinous" },
      { slug: "beef-short-rib", name: "Short rib", note: "Meatier, less gelatinous" },
      { slug: "beef-shin", name: "Shin", note: "With its bone and marrow" },
    ],
    related: ["slow-cooking-tough-cuts", "braising", "pressure-cooker", "offal"],
  },
  {
    slug: "sweetbreads",
    kind: "ingredient",
    parent: "offal",
    name: "Sweetbreads",
    summary: "The thymus and pancreas glands of calves and lambs, soft, creamy and mild, prepared in stages and finished crisp in a pan.",
    aka: ["sweetbread", "lamb sweetbreads", "veal sweetbreads", "calf sweetbreads"],
    body: `Sweetbreads are two different glands of young animals, sold under one name. The **thymus**, in the throat and the upper chest, is elongated and irregular, and is sometimes called the throat or neck sweetbread. The **pancreas**, near the stomach, is rounder and more compact, and is called the heart or stomach sweetbread; it is generally thought the finer. The thymus shrinks as an animal matures, so sweetbreads come only from young animals, chiefly calves and lambs. They have a mild, delicate flavour and a soft, creamy texture unlike any other meat, and they have long been one of the luxuries of French cooking.

## Preparation

Sweetbreads are prepared in stages, which gives them a firm shape and a clean flavour.

1. Soak them in several changes of cold water in the refrigerator for a few hours, or overnight, to draw out blood.
2. Blanch them in simmering salted water, with a little lemon juice or vinegar if wished, for two to four minutes depending on size, until they have just firmed, then plunge them into iced water.
3. Peel away the outer membrane, fat and any connective tissue, taking care to keep the lobes together.
4. Press them between two trays under a light weight in the refrigerator for a few hours, which gives them an even thickness for cooking.

They are then sliced or broken into pieces, dusted with flour, and fried in butter until golden and crisp outside and creamy within, or braised gently. Sweetbreads suit sauces of cream, mushrooms, Madeira or capers, and the sharpness of a little lemon.

## Buying

Lamb sweetbreads are the kind most often found in Australia, usually frozen and ordered through a butcher; veal sweetbreads are rarer and dearer. Fresh sweetbreads should be pale, plump and firm, and are prepared on the day they are bought.`,
    sources: [{ work: "larousse" }, { work: "river-cottage" }, MCGEE],
    substitutes: [{ slug: "liver", name: "Liver", note: "Different in flavour, cooked as quickly" }],
    related: ["offal", "blanch", "refresh"],
  },
  {
    slug: "cured-meats",
    kind: "family",
    parent: "meat",
    name: "Cured meats",
    summary:
      "Meats preserved with salt, and usually nitrite, from bacon and ham to prosciutto and salami, some cooked before eating and some eaten as they are.",
    aka: ["cured meat", "cured meats", "smallgoods", "charcuterie", "salumi"],
    body: `Curing is the preservation of meat with salt. Salt draws water out of the meat and makes what remains too salty for most spoilage bacteria to grow, and before refrigeration it was the principal means of keeping meat through the year. The salt-cured meats that survive today, the bacon, hams and sausages of every pork-eating country, are kept for their flavour and texture as much as for their keeping. In Australia they are sold as *smallgoods*, the trade name for processed and cured meats, and the Italian collective name *salumi* and the French *charcuterie* are also used.

## What curing does

Salt alone dries and preserves meat, but almost all cured meats are also treated with **nitrite**, or with nitrate, which bacteria in the meat slowly convert to nitrite. Nitrite has three effects. It prevents the growth of *Clostridium botulinum*, the bacterium responsible for botulism, which is the particular danger in sausages and hams cured without air. It reacts with the pigment myoglobin to give cured meat its stable pink-red colour, which survives cooking, as the pink of ham shows. And it produces the characteristic cured flavour and slows the oxidation of fat that would otherwise turn it rancid. In Australia these salts appear on labels as additives 249 to 252. Their use is limited by the Food Standards Code, and their safety, in particular the formation of nitrosamines when nitrite-cured meat is cooked at high heat, remains a subject of research and debate. So-called nitrite-free products are usually cured with celery powder or similar, a natural source of the same compounds.

Beyond salting, cured meats differ in how they are finished. Some are **smoked**, which adds flavour and further protection; some are **cooked**, as most ham is; some are **air-dried** for months, losing water and concentrating in flavour, as prosciutto is; and sausages such as salami are also **fermented**, lactic acid bacteria souring the meat before it dries.

## Two kinds

The members fall into whole-muscle cures and sausages. Whole-muscle cures are pieces of meat salted intact: the leg for ham and prosciutto, the belly for bacon and pancetta, the jowl for guanciale. Since an intact muscle is clean inside, the salt need only penetrate from the surface. Sausages such as salami and chorizo are made from meat minced with fat, salt and spices and packed into casings, which distributes the cure through the mixture but also distributes any bacteria, so they depend on careful fermentation and drying for their safety.

A distinction of more practical importance is whether a cured meat is ready to eat. Prosciutto, ham, salami and cured chorizo are eaten as they are. Bacon, pancetta and guanciale are cured but raw, and are cooked before eating, as is fresh cooking chorizo. Packaging should say which.

## A short history

Salted pork is among the oldest preserved foods. The Romans salted hams and bought them from Gaul, and the hams of Parma and the salami of the Italian regions descend from a long local practice in which the pig was killed in the cold months and its meat salted, dried and hung for the year. Across northern Europe the cottager's pig, fattened through the summer and killed in late autumn, became bacon, ham and sausage to see the household through winter. The pink of cured meat was known long before its cause; saltpetre was added to curing salt for its colour for centuries, and only around 1900 did chemists show that the active agent is the nitrite that bacteria make from it.

In Australia the smallgoods trade was carried by migrants. The German Lutherans who settled the Barossa Valley from the 1840s brought their smoked hams, bacon and mettwurst, and the Italian, Greek, Hungarian, Polish and other European migrants after the Second World War brought salami, prosciutto, pancetta and the delicatessen that sells them. Bacon and ham, by then, had long been part of the British-Australian table.

## Using them in cooking

Many of these meats are used in small quantities as seasoning as much as for themselves. Rendered slowly, the fat of pancetta, guanciale or bacon becomes the cooking fat for a sauce or soup, and the browned meat adds salt and savoury depth; this is how they begin a ragù, a carbonara or a pot of beans. Their saltiness must be allowed for when seasoning the rest of the dish. Thin-sliced cured hams and salami are served raw on a board, and they are cut as close to serving as possible, since they dry and lose aroma quickly once sliced.

## Buying and storing in Australia

Cured meats are sold sliced in packs, sliced to order at a delicatessen, or whole. Much of the ham and bacon made in Australia uses imported pork, which the country-of-origin label shows. Packaged products carry a use-by or best-before date; once opened, sliced cured meats keep for a few days wrapped in the refrigerator, while whole dry-cured pieces such as a salami or a piece of pancetta keep for weeks. Refrigerated ready-to-eat sliced meats are among the foods FSANZ advises pregnant women to avoid because of the risk of *Listeria*, unless they have been heated until steaming.`,
    sources: [MCGEE, { work: "river-cottage" }, { work: "fsanz" }, { work: "katz" }, { work: "modernist" }],
    groups: [
      { title: "Cured, to be cooked", members: ["bacon", "pancetta", "guanciale"] },
      { title: "Cured, ready to eat", members: ["ham", "prosciutto"] },
      { title: "Sausages", members: ["salami", "chorizo"] },
    ],
    related: ["curing", "pork", "smoking", "salt", "render"],
    practice: [
      {
        name: "Spaghetti carbonara",
        serves: 4,
        shows:
          "A cured meat used as seasoning and as the cooking fat. The guanciale is rendered gently, and its fat, with egg, cheese and starchy pasta water, becomes the sauce; the dish needs no salt beyond what the meat and the cheese bring.",
        ingredients: [
          "150 g guanciale, rind removed, cut into 1 cm batons",
          "400 g spaghetti",
          "4 egg yolks",
          "1 egg",
          "60 g pecorino, finely grated",
          "1 tsp black pepper, coarsely ground",
        ],
        steps: [
          "Bring a large pot of water to the boil and salt it lightly, since the guanciale and pecorino are salty.",
          "Put the guanciale in a cold, wide frying pan and cook it over a medium-low heat for 8 to 10 minutes, until much of its fat has rendered and the pieces are golden at the edges but still tender. Take the pan off the heat.",
          "Whisk the yolks, the egg, most of the pecorino and the pepper together in a bowl.",
          "Cook the spaghetti until just al dente. Keep a cup of the cooking water, then drain the pasta and toss it in the pan with the guanciale and its fat, off the heat.",
          "Let the pan cool for a minute, then add the egg mixture and 60 ml of the pasta water and toss constantly until the sauce is creamy and coats the pasta, adding more water a spoonful at a time if it is thick. If it is too thin, set the pan over a very low heat for a few seconds while tossing, without letting the egg scramble. Serve with the remaining pecorino.",
        ],
      },
      {
        name: "Chorizo with chickpeas and spinach",
        serves: 4,
        shows:
          "A cooking chorizo browned until its paprika-coloured fat runs, then used as the base of a quick stew, so that the flavour of the sausage carries through the whole pot.",
        ingredients: [
          "250 g cooking chorizo, sliced 1 cm thick",
          "1 tbsp olive oil",
          "1 brown onion, thinly sliced",
          "2 cloves garlic, sliced",
          "1 tsp sweet smoked paprika",
          "400 g tinned diced tomatoes",
          "800 g tinned chickpeas, drained and rinsed",
          "125 ml chicken stock",
          "100 g baby spinach",
          "1 tbsp sherry vinegar",
          "salt, to taste",
        ],
        steps: [
          "Fry the chorizo in the oil in a wide pan over a medium heat for 5 minutes, until browned and its red fat has run. Lift it out.",
          "Cook the onion in the fat for 8 minutes, until soft. Add the garlic and paprika and stir for 30 seconds.",
          "Add the tomatoes, chickpeas and stock, return the chorizo and simmer for 15 minutes, until thickened.",
          "Stir in the spinach until it wilts, then the vinegar. Taste before adding any salt, and serve with bread.",
        ],
      },
    ],
  },
  {
    slug: "bacon",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Bacon",
    summary: "Cured and usually smoked pork from the loin and belly, sold in rashers and cooked before eating.",
    aka: ["bacon rashers", "bacon rasher", "rashers", "middle bacon", "short cut bacon", "shortcut bacon", "streaky bacon", "diced bacon"],
    body: `Bacon is pork cured with salt and nitrite, usually smoked, and sold raw in thin slices called rashers. It is the most widely used cured meat in Australian cooking, eaten for breakfast and used throughout savoury cooking for its salt, fat and smoke.

## Cuts

The cuts of bacon sold in Australia come from the side of the pig. **Middle bacon**, the usual rasher, takes in both the eye of the loin and the streaky tail of the belly attached to it. **Short cut bacon** is the eye alone, lean and round, with the tail trimmed off. **Streaky bacon** is the belly alone, in narrow rashers of alternating fat and lean, which crisp well and render the most fat. Bacon is also sold diced, in pieces (*bacon bits* or *lardons*), and as whole slabs, which can be cut into thick batons for braises.

## How it is made

Most Australian bacon is wet-cured, the brine injected into the meat by needles, and then smoked, a process taking days. Dry-cured bacon is rubbed with salt and left to cure for a week or more; it is firmer, loses less water in the pan and has a more concentrated flavour, and is sold by specialist butchers and smallgoods makers. Wet-cured bacon releases liquid as it cooks, which is the white scum and spitting familiar from supermarket rashers.

## Cooking

Rashers are fried, grilled or baked. Streaky bacon crisps best when started in a cold pan and cooked over a moderate heat, so that the fat renders out before the lean burns; laid on a rack in an oven at about 200 °C, a trayful cooks evenly in fifteen to twenty minutes. Diced bacon is rendered slowly at the start of a dish and its fat used to cook the aromatics. Bacon is salty, and the seasoning of anything it goes into is adjusted accordingly.

## Buying and storing

Bacon is labelled with its country of origin, and much of it is made from imported pork. Kept sealed in the refrigerator, it lasts until its use-by date; once opened, about a week, well wrapped. It freezes well, in portions.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "alexander" }],
    substitutes: [
      { slug: "pancetta", name: "Pancetta", note: "Unsmoked, more aromatic" },
      { slug: "guanciale", name: "Guanciale", note: "Fattier, for Roman pasta" },
    ],
    related: ["cured-meats", "render", "pork"],
  },
  {
    slug: "pancetta",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Pancetta",
    summary: "Italian cured pork belly, seasoned with pepper and spices and usually unsmoked, rolled or flat, used diced or sliced in cooking.",
    aka: ["pancetta arrotolata", "flat pancetta", "rolled pancetta", "pancetta tesa", "diced pancetta"],
    body: `Pancetta is the cured belly of the pig in the Italian manner, the equivalent of streaky bacon but with a different character, since it is not usually smoked and is seasoned with pepper and often with spices such as clove, juniper or nutmeg. Its name comes from *pancia*, belly.

## Kinds

Pancetta is made in two shapes. **Rolled pancetta**, *arrotolata*, is the belly rolled tightly into a cylinder, with the skin removed, tied and hung to dry, and is sliced thinly into spirals; it may be eaten raw in very thin slices, though in Australia it is more often cooked. **Flat pancetta**, *tesa* or *stesa*, is cured and dried as a flat slab, and is cut into dice or thick strips for cooking. Smoked pancetta is made in the north of Italy and elsewhere.

## Cooking

Pancetta's main role is as the foundation of a dish. Cut into small dice and rendered slowly in olive oil or butter, it releases its fat and seasons the soffritto of onion, carrot and celery on which many Italian sauces, soups and braises are built. Hazan uses it this way throughout her Italian cooking. Thin slices are wrapped around lean meats, such as chicken breast or pork fillet, to baste them as they roast. Since pancetta is not smoked, it gives a cleaner, more porky flavour than bacon, and where a recipe calls for it bacon is a reasonable substitute only when its smokiness will not intrude.

## Buying and storing

Pancetta is sold sliced and diced in packs, and sliced to order by delicatessens, where it is cut more thinly. Made in Australia as well as imported, it keeps for several weeks unopened in the refrigerator, and a piece, well wrapped, for a few weeks after opening.`,
    sources: [{ work: "hazan" }, { work: "river-cottage" }, { work: "larousse" }],
    substitutes: [
      { slug: "guanciale", name: "Guanciale", note: "Fattier and more pungent" },
      { slug: "bacon", name: "Bacon", note: "Smoked, so the flavour changes" },
    ],
    related: ["cured-meats", "render", "mirepoix"],
  },
  {
    slug: "prosciutto",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Prosciutto",
    summary: "Italian air-dried ham, the hind leg salted and aged for a year or more, eaten raw in paper-thin slices.",
    aka: ["prosciutto crudo", "parma ham", "prosciutto di parma", "prosciutto di san daniele", "san daniele"],
    body: `Prosciutto is the Italian word for ham, and *prosciutto crudo*, raw ham, is what the word means in English: a hind leg of pork salted and air-dried for many months, and eaten without cooking. The best-known kinds are the protected hams of Parma and San Daniele; Spain's jamón serrano and jamón ibérico are made in a similar way.

## How it is made

The leg is salted, rested under refrigeration while the salt penetrates and the meat dries, then washed and hung in cool, airy rooms to age. The exposed face of the meat is covered with a paste of lard and flour to keep it from drying too fast. Over the months of ageing the meat loses a large part of its water, its proteins are broken down by enzymes into savoury amino acids, and its fat develops a sweet, nutty aroma. Prosciutto di Parma is made with sea salt alone, without nitrite or nitrate, and its deep rose colour comes from the long ageing rather than from curing salts. The consortium's rules required at least twelve months' ageing until 2023, when the minimum was raised to fourteen. Prosciutto is also made in Australia, some of it to the same methods.

## Using it

Prosciutto is sliced so thinly that it is almost transparent, ideally just before serving, and served at room temperature, when its fat is soft and aromatic. It is classically paired with sweet fruit, melon or figs, and served with bread and other salumi. In cooking, it is wrapped around asparagus, chicken or fish, laid over a pizza after baking, or crisped in a hot oven or pan into thin brittle sheets. Lengthy cooking spoils its texture and makes it salty and tough, so it is generally added at the end of a dish. The heel and trimmings of a whole leg are diced and used like pancetta.

## Buying and storing

Prosciutto sliced to order at a delicatessen is far better than pre-sliced packs, since the slices dry and lose aroma once cut; slices should be laid out on paper rather than stacked. Imported Parma ham carries the ducal crown brand of its consortium. Sliced prosciutto is eaten within a day or two.`,
    sources: [{ work: "larousse" }, MCGEE, { work: "hazan" }],
    substitutes: [{ slug: "ham", name: "Ham", note: "Cooked, moist and mild" }],
    related: ["cured-meats", "ham", "curing"],
  },
  {
    slug: "ham",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Ham",
    summary: "The cured hind leg of a pig, in Australia most often wet-cured, smoked and cooked, and sold ready to eat on the bone or sliced.",
    aka: ["leg ham", "smoked ham", "christmas ham", "ham on the bone", "shaved ham", "sliced ham", "leg of ham", "champagne ham"],
    body: `Ham is the hind leg of the pig, cured. The word covers products as different as the cooked ham sliced for sandwiches and the air-dried hams of Italy and Spain, which have their own entry under prosciutto. In Australia ham means the cooked kind, and a whole leg on the bone, glazed and baked, is the centrepiece of the Christmas table.

## How it is made

Australian ham is usually **wet-cured**: brine containing salt, sugar and nitrite is injected into the leg, which is then tumbled or rested until the cure is distributed, smoked, and cooked through. It is therefore sold ready to eat. **Leg ham** is made from the whole leg muscles; cheaper hams are formed from pieces of meat pressed together, and the label distinguishes them. Shoulder hams, sometimes called *picnic hams*, are made from the foreleg. A traditional dry-cured ham, rubbed with salt and hung for weeks, is drier and firmer, with a more concentrated flavour.

## A short history

Hams have been made wherever pigs are kept, since the hind leg is the largest and most even piece of the animal and keeps well in salt. In Britain the regional hams, York, Bradenham, Suffolk, each with its own cure, were boiled and baked for feasts, and a whole ham, glazed and studded with cloves, took its place at Christmas beside the goose or the turkey. The custom came to Australia with the colonists, where it suited the climate better than the hot roast did. A ham is cooked before it is bought and glazed in an hour, it is served warm or cold, and on the bone it feeds a household through the hot days between Christmas and the new year. Leg ham, glazed at home or bought glazed, is now the centrepiece of most Australian Christmas tables, and the ham bag in the refrigerator and the pea and ham soup made from the bone are as much a part of the season as the ham itself.

## Choosing a ham

A whole leg ham on the bone weighs about 7 to 10 kg and a half leg about 4 to 5 kg. The *shank end* half is easier to carve and has the familiar shape; the *butt* or *rump end* has more meat in proportion to bone but is more awkward to slice. Allow about 250 g of bone-in ham a person for a meal, more if leftovers are wanted: a half leg of 4.5 kg feeds about fifteen at one sitting, a whole leg twenty-five or more.

The label says what the ham is. *Leg ham* is made from whole leg muscles, the only kind worth glazing; hams formed from pieces are cheaper and suit sandwiches. A ham from Australian pork says so, and those from free-range or certified farms name the scheme. Hams made by butchers and smallgoods makers who smoke over wood and cure more slowly are firmer, less wet and better flavoured than the cheapest supermarket hams, and should be ordered some weeks before Christmas. A good ham has its rind intact, an even layer of fat beneath it, and a smell of smoke rather than of brine.

## The gear

A ham needs a roasting tin large enough to hold it with a rack or a bed of foil beneath, since the glaze burns where it pools on the bare tin; lining the tin with baking paper or foil saves much scrubbing. A small sharp knife scores the fat, a pastry brush applies the glaze, and a long, thin carving knife slices it. A cotton ham bag, or a clean pillowcase, keeps the cooked ham afterwards, as described below. The stands sold for clamping a whole leg upright are made for the dry-cured hams of Spain and Italy, sliced over weeks, and are not needed for a cooked ham.

## Glazing a whole ham

A whole cooked leg is reheated and glazed rather than cooked. The thick rind is loosened at the shank end and peeled off in one piece, leaving the fat beneath intact; the fat is scored in a diamond pattern, studded with cloves if wished, and brushed with a glaze of sugar or honey with mustard, marmalade or fruit juice. The ham is baked at about 180 °C, basted with the glaze several times, until the surface is glossy and caramelised and the ham is hot through, usually an hour or more for a whole leg. Since the ham is already cooked, the aim is only to heat it and colour the glaze.

The glaze browns by caramelisation and the Maillard reaction, which proceed only where the surface is hot and dry. It is brushed on in several thin layers rather than one thick one, so that each layer sets before the next, and the ham is watched in the last half hour, since sugar passes from amber to burnt in a few minutes. Scoring the fat opens more surface to the heat and lets the glaze run into the cuts.

## Carving a ham

A leg ham is carved from the shank end. With the ham on its side, meatier face up, the carver cuts a small wedge out near the shank to open a face, then cuts thin slices down to the bone, working back along the leg, and frees them by running the knife along the bone beneath. When the top is carved down to the bone, the ham is turned and the other side carved in the same way. Only as much as will be eaten is carved, since slices dry quickly and the uncut ham keeps far better.

## Using and storing

Leftover ham is used in sandwiches, salads, pasta, quiches and fried rice, and the bone and trimmings make a rich stock for pea and ham soup. A cooked ham on the bone keeps best wrapped in a clean cotton ham bag, or a pillowcase, rinsed in water with a little vinegar and wrung out, and refrigerated; the bag is rinsed again every few days, and the ham keeps for up to about two weeks. Sliced ham from a pack or a deli keeps only a few days after opening.

Much of the ham sold in Australia is made from imported pork, as its country-of-origin label shows; ham made from Australian pork says so.`,
    sources: [{ work: "river-cottage" }, MCGEE, { work: "alexander" }, { work: "fsanz" }],
    substitutes: [
      { slug: "prosciutto", name: "Prosciutto", note: "Drier and saltier, for thin slicing" },
      { slug: "bacon", name: "Bacon", note: "Raw, for cooking into a dish" },
    ],
    related: ["cured-meats", "pork", "carving", "stock", "pork-hock", "split-peas"],
    practice: [
      {
        name: "Glazed Christmas ham",
        serves: 16,
        shows:
          "A cooked ham is heated and glazed, not cooked. The rind is lifted, the fat scored, and the glaze built up in thin layers so that it caramelises without burning while the ham warms through.",
        ingredients: [
          "1 half leg ham on the bone, shank end, about 4.5 kg",
          "40 whole cloves",
          "125 ml orange juice",
          "150 g brown sugar",
          "2 tbsp honey",
          "2 tbsp Dijon mustard",
          "¼ tsp ground cinnamon",
        ],
        steps: [
          "Take the ham out of the refrigerator an hour before glazing. Heat the oven to 180 °C (160 °C fan) and line a large roasting tin with foil and a rack.",
          "Run a small knife around the rind about 10 cm from the shank end. Slide your fingers between the rind and the fat and ease the rind away in one piece, leaving the shank end covered. Keep the rind.",
          "Score the fat in a diamond pattern, cutting about 5 mm deep and 3 cm apart, without cutting into the meat. Press a clove into the centre of each diamond.",
          "Simmer the orange juice, sugar, honey, mustard and cinnamon in a small pan for 5 minutes, until syrupy.",
          "Set the ham on the rack, brush it with a third of the glaze and bake it for 20 minutes. Brush again and bake for 20 minutes more, then brush with the rest and bake for a final 20 to 30 minutes, until the surface is deep amber and glossy. Cover the shank with foil if it darkens too fast, and add a little water to the tin if the drippings begin to burn.",
          "Rest the ham for 20 minutes before carving it warm, or let it cool and serve it cold. Lay the rind back over the cut face before storing it in a ham bag in the refrigerator.",
        ],
      },
      {
        name: "Pea and ham soup",
        serves: 6,
        shows:
          "What the ham bone, or a smoked hock, gives to a pot: smoke, salt and the gelatine of its skin and sinew, which with the split peas makes a thick soup without cream or flour.",
        ingredients: [
          "1 ham bone with some meat on it, or 1 smoked ham hock, about 800 g",
          "500 g green split peas, rinsed",
          "1 tbsp olive oil",
          "1 brown onion, diced",
          "2 carrots, diced",
          "2 sticks celery, diced",
          "2 bay leaves",
          "2.5 l water",
          "black pepper, to taste",
          "salt, to taste",
        ],
        steps: [
          "Cook the onion, carrot and celery in the oil in a large pot over a medium heat for 10 minutes, until soft.",
          "Add the ham bone or hock, the split peas, bay and water. Bring to the boil, skim off any foam, then lower the heat and simmer, partly covered, for 2 to 2½ hours, stirring now and then so the peas do not catch, until the peas have collapsed and the meat comes away from the bone.",
          "Lift out the bone. When it is cool enough to handle, pull the meat from it, discarding the skin, fat and gristle, and shred the meat.",
          "Remove the bay leaves. Mash or blend part of the soup if a smoother texture is wanted, return the meat, and thin it with a little water if it is very thick. Season with pepper and taste before adding any salt.",
        ],
      },
    ],
  },
  {
    slug: "guanciale",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Guanciale",
    summary: "Cured pork jowl from central Italy, fattier and more pungent than pancetta, the traditional meat of carbonara and amatriciana.",
    aka: ["pork jowl", "cured pork jowl", "cured pork cheek"],
    body: `Guanciale is the cured jowl and cheek of the pig, from *guancia*, cheek. It is a speciality of Lazio and the surrounding regions of central Italy, and it is the meat used in the classic Roman pasta dishes: carbonara, amatriciana and gricia.

## Character

The jowl is mostly fat, with thin seams of lean meat running through it. It is rubbed with salt, black pepper and sometimes garlic and herbs, and hung to cure and dry for several weeks to a few months. The result is firmer and fattier than pancetta, with a more pronounced, slightly funky flavour, and its fat renders into a clear, sweet, intensely porky fat when cooked.

## Cooking

Guanciale is cut into thick strips or small batons, the hard rind and the heavily peppered surface trimmed off if wished, and cooked gently in a dry pan until much of the fat has rendered and the pieces are golden and crisp at the edges but still tender in the middle. In a carbonara, the rendered fat is combined with egg and pecorino to make the sauce; in amatriciana, it is the base of a tomato sauce. It is used in modest quantities, and the dish is seasoned with salt only after the guanciale is in.

## Buying and storing

Guanciale is sold by Italian delicatessens and some butchers, imported or made in Australia, as a whole piece or sliced. A piece keeps for several weeks wrapped in paper in the refrigerator. Where it cannot be found, pancetta is the usual substitute, with a little extra fat; bacon brings a smokiness the Roman dishes do not have.`,
    sources: [MCGEE, { work: "hazan" }],
    substitutes: [
      { slug: "pancetta", name: "Pancetta", note: "Leaner, milder" },
      { slug: "bacon", name: "Bacon", note: "Smoked, which changes the dish" },
    ],
    related: ["cured-meats", "beef-cheek", "render", "pasta"],
  },
  {
    slug: "chorizo",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Chorizo",
    summary: "A Spanish pork sausage seasoned with garlic and paprika, sold cured to slice and eat or semi-cured and fresh for cooking.",
    aka: ["chorizo sausage", "chorizo sausages", "chorizos", "spanish chorizo", "cured chorizo", "cooking chorizo"],
    body: `Chorizo is the red sausage of Spain and Portugal, made from coarsely chopped pork and pork fat seasoned with garlic, salt and a generous amount of *pimentón*, Spanish paprika, which gives it its colour and much of its flavour. It may be sweet or hot, according to the paprika used, and smoked or not.

## Kinds

Chorizo is made in two broad forms, and the difference matters to the cook. **Cured chorizo**, *chorizo curado*, is fermented and air-dried until firm, like a salami, and is eaten sliced as it is or cooked briefly. **Cooking chorizo**, fresh or only partly dried, is soft and must be cooked. In Australia much of the chorizo sold in supermarkets is a smoked, cooked sausage made for frying and barbecuing, somewhere between the two, and the pack says whether it is ready to eat. Mexican chorizo is a different sausage, fresh and loose-textured, seasoned with chilli and vinegar, and is crumbled out of its casing and fried.

## Cooking

When chorizo is heated, its fat renders and takes on the colour and flavour of the paprika, flavouring everything cooked in it. It is sliced and fried until crisp at the edges, as a tapa or for adding to salads; diced and added to stews of beans and chickpeas, to paella and to braises of chicken or squid; or cooked in cider or red wine. A cured chorizo needs only enough heat to warm it and render some fat; a cooking chorizo is cooked through, until firm.

## Buying and storing

Cured chorizo keeps for weeks in the refrigerator, and once cut it is wrapped and used within a week or two. Fresh and semi-cured chorizo keep like other sausages, to their use-by date.`,
    sources: [{ work: "larousse" }, { work: "river-cottage" }],
    substitutes: [{ slug: "salami", name: "Salami", note: "Spicy salami, without the paprika's smoke" }],
    related: ["cured-meats", "render", "legumes"],
  },
  {
    slug: "salami",
    kind: "ingredient",
    parent: "cured-meats",
    name: "Salami",
    summary: "A fermented, air-dried sausage of minced pork, or pork and beef, with fat and spices, sliced and eaten as it is.",
    aka: ["salame", "hungarian salami", "hot salami", "mild salami", "cacciatore", "sopressa", "soppressata", "mettwurst", "pepperoni", "salamis"],
    body: `Salami is the family of fermented dry sausages, eaten raw, that originated in Italy and has counterparts across Europe. Italian *salame* takes its name from *sale*, salt. In Australia the makers of the Italian, Hungarian, German and other European communities have given the country a long tradition of salami, and the mettwurst of South Australia's Barossa Valley is a well-known local relative.

## How it is made

Salami is made from minced lean meat, usually pork or pork with beef, and diced hard fat, mixed with salt, nitrite or nitrate, spices and sometimes wine or garlic, and packed into casings. The sausages are then **fermented**, held warm and humid for a day or more while lactic acid bacteria, either naturally present or added as a starter culture, consume sugars in the mixture and produce lactic acid. The acid sharpens the flavour, firms the meat as it lowers its pH, and with the salt inhibits harmful bacteria. The sausages are then hung to dry in cool, humid rooms for weeks or months, losing a third or more of their weight, during which a white bloom of mould may grow on the casing. Some, like Hungarian salami, are smoked.

Because salami is made from minced raw meat and never cooked, its safety depends entirely on the fermentation and drying. After the 1995 outbreak of a severe *E. coli* illness in South Australia, traced to contaminated mettwurst, in which a child died, the making of uncooked fermented sausage was brought under specific requirements of the Food Standards Code, now in Standard 4.2.3, which requires a controlled fermentation and production under a food safety management system.

## Kinds

Salami vary in the coarseness of the mince, the meats, the spices and the size. Common in Australia are mild and hot (with chilli) Italian salami; *cacciatore*, small salamis originally made to be carried by hunters; *sopressa* and *soppressata*, broad and coarse; Hungarian salami, finely ground and smoked; and pepperoni, the American spicy salami used on pizza.

## Using and storing

Salami is sliced thinly and served at room temperature, on a board, in sandwiches, or on pizza, where its fat renders and the edges curl and crisp. The casing is usually removed from larger salamis before slicing. A whole salami keeps for weeks in a cool place or the refrigerator, wrapped in paper; once cut, its cut face is covered and it is used within a few weeks. Sliced salami is eaten within a few days.`,
    sources: [MCGEE, { work: "katz" }, { work: "fsanz" }, { work: "larousse" }],
    substitutes: [{ slug: "chorizo", name: "Chorizo", note: "Spicier, with paprika" }],
    related: ["cured-meats", "lacto-fermentation", "curing", "why-food-spoils"],
  },
];
