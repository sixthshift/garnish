# The library's contents

The library read as a cookery textbook: its chapters, the articles each will hold, and the books each draws on. Every article listed here is written, with the additions of the second round and of the lessons below (690 entries with the members of each family, about 435,000 words of articles and 95,000 of practice recipes, as of 2026-12-05), and every chapter has been edited and its figures checked against the authorities; `library/contents.ts` holds the contents the app shows, and a test fails while any article in them is unwritten. The **(in)** marks are the first 33, since rewritten to this bar.

## How an article is written

- **Original prose, sourced.** Each article is written fresh, in garnish's words, from what the reputable books teach, and ends with its **Sources**: the book and the chapter, never a page number (one that cannot be checked is worse than none). Short quotations only where the wording itself matters. Where books disagree, the article says so and says who holds what.
- **Facts that hurt when wrong are checked against the authority**, not memory: food safety against FSANZ, cut names against AUS-MEAT and MLA, fish names against the Australian Fish Names Standard, seasons against Australian growers.
- **An article, not a form.** Each entry is a lead and then prose under headings chosen for its subject; only what the app uses (other names, family, months, substitutes, what a technique suits, a drawing, a table's rows) is fixed data beside it.
- **The voice of a professional text.** Measured, precise and declarative, as McGee or *The Professional Chef* read. Plain descriptive headings ("How it works", "Care and safety"), continuous prose, lists only for a true sequence of steps, figures given with their conditions, a term defined where it first appears. None of the tics of machine writing: no punchy fragments or set-ups ("It sounds small. But…"), no aphorisms to close a paragraph, no clever headings, no bold lead-ins on list items, no colon reveals, no reflexive groups of three, no drama aimed at the reader.
- **As long as it needs to be.** A term is a paragraph; an essay on heat may run to a few thousand words with its own headings. No length is set for its own sake.
- **Australian.** Metric, en-AU names first (capsicum, coriander, eggplant, rump), the other names under "also called"; southern-hemisphere seasons.
- **A lesson where the subject is studied.** A method, a food worth an episode or an essay is reshaped as a lesson ending in its practice recipes, as `library-lessons.md` sets out (decisions.md row 236).
- **Drawings where a picture teaches** (✎). A picture is traced from a public-domain engraving, the cut maps from Mrs Beeton (decisions.md row 234); a chart that should look exact may be drawn in code; both take one set of tones. A few move (▶), where the change is the point. Most articles have neither.

## The model

- **Every entry is an article** (`library/entry.ts`): a name, a one-line summary, a body of Markdown whose sections begin `## Heading`, and its sources. What the app uses is fixed data beside the prose, by kind: a food's other names and family, an ingredient's months and substitutes, what a technique suits, a family's drawing and groups, a table's rows.
- **Essay** is the kind for the theory. It sits on the Theory shelf.
- **Sources** on every entry, each a work from the bibliography (`library/works.ts`) and, where certain, the chapter; `libraryProblems` fails an entry without one, citing a work not listed, or citing one twice.
- **Each work is a page** (`/library/sources/$work`): who wrote it, the edition, why the library leans on it, and every entry that cites it.
- **Chapters** are held by the contents (`library/contents.ts`), which name each written entry; `contentsProblems` holds them to reaching every entry once.

## The bibliography

| Key | Book |
| --- | --- |
| McGee | Harold McGee, *On Food and Cooking: The Science and Lore of the Kitchen* (2nd ed., 2004) |
| Food Lab | J. Kenji López-Alt, *The Food Lab: Better Home Cooking Through Science* (2015) |
| SFAH | Samin Nosrat, *Salt, Fat, Acid, Heat* (2017) |
| Pro Chef | The Culinary Institute of America, *The Professional Chef* (9th ed., 2011) |
| Escoffier | Auguste Escoffier, *Le Guide Culinaire* (1903; Cracknell and Kaufmann's English translation) |
| Pépin | Jacques Pépin, *Complete Techniques* (2001; *La Technique* and *La Méthode*) |
| Ratio | Michael Ruhlman, *Ratio: The Simple Codes Behind the Craft of Everyday Cooking* (2009) |
| Thesaurus | Niki Segnit, *The Flavour Thesaurus* (2010) |
| Larousse | *Larousse Gastronomique* (English ed., 2009) |
| Alexander | Stephanie Alexander, *The Cook's Companion* (2nd ed., 2004) |
| Modernist | Nathan Myhrvold et al., *Modernist Cuisine* (2011) |
| Peterson | James Peterson, *Sauces: Classical and Contemporary Sauce Making* (4th ed., 2017) |
| Corriher | Shirley O. Corriher, *CookWise* (1997) and *BakeWise* (2008) |
| Hamelman | Jeffrey Hamelman, *Bread: A Baker's Book of Techniques and Recipes* (2nd ed., 2012) |
| Hazan | Marcella Hazan, *Essentials of Classic Italian Cooking* (1992) |
| Tsuji | Shizuo Tsuji, *Japanese Cooking: A Simple Art* (1980) |
| Young | Grace Young, *The Breath of a Wok* (2004) |
| Katz | Sandor Ellix Katz, *The Art of Fermentation* (2012) |
| River Cottage | Hugh Fearnley-Whittingstall, *The River Cottage Meat Book* (2004) |
| FSANZ | Food Standards Australia New Zealand, the Food Standards Code and its consumer guidance |
| MLA | Meat & Livestock Australia and AUS-MEAT, *Handbook of Australian Meat* and the MSA guides |
| AFNS | Australian Fish Names Standard (AS SSA 5300) |
| ACMF | Australian Chicken Meat Federation, its guides to the industry and the cuts |
| ACCC | Australian Competition and Consumer Commission, the free-range egg information standard |
| ANFAB | Australian Native Food and Botanicals, its guidance and species information |
| CSIRO | CSIRO's research on Australian native foods |
| Goldwyn | Meathead Goldwyn, *Meathead: The Science of Great Barbecue and Grilling* (2016) |
| UNL | Curry and Yates, *The Big Fat Comparison* (University of Nebraska–Lincoln Extension, NebGuide G2369, 2026) |

## The chapters

Each line: the article, its kind, the books it draws on most. ✎ a drawing, ▶ one that moves.

### 1. How cooking works

The theory the rest of the book leans on: why food changes when it is heated, salted, soured or stirred.

- **What heat does** · essay · McGee, Food Lab, Modernist · ▶ conduction, convection, radiation
- **Water in cooking** · essay (why a wet surface will not brown, why the boil is a ceiling) · McGee, Food Lab
- **Salt** · essay (taste, diffusion, brining, when to salt) · SFAH, Food Lab, McGee
- **Fat** · essay (as medium, as flavour, as texture) · SFAH, McGee
- **Acid** · essay (brightness, balance, what it does to protein and pectin) · SFAH, McGee
- **Browning: the Maillard reaction and caramelisation** · essay · McGee, Modernist, Food Lab · ✎ the temperature ladder
- **Proteins and heat** · essay (denaturing, coagulating, why overcooked is dry) · McGee, Modernist · ✎ what sets at which temperature
- **Starch** · essay (gelatinising, retrogradation, why rice goes hard in the fridge) · McGee, Corriher
- **Emulsions** · essay · McGee, Peterson · ▶ oil broken into droplets, held
- **Gels and thickening** · essay (gelatine, pectin, starch, egg) · McGee, Modernist
- **Taste and flavour** · essay (the five tastes, aroma, why seasoning is a balance) · McGee, SFAH, Thesaurus
- **Seasoning a dish** · technique (tasting and adjusting: salt, acid, sweet, heat, fat) · SFAH
- Terms: Maillard reaction **(in)**, caramelisation, denature, emulsion, gelatinise, umami, osmosis

### 2. The kitchen

What the cook works with, and how to set up to cook.

- **Mise en place** · technique **(in, as a term)** · Pro Chef, Pépin
- **Knives** · equipment (chef's, paring, serrated; Western and Japanese edges) · Pro Chef, Food Lab
- **Holding and using a knife** · technique · Pépin, Pro Chef · ✎ the pinch grip and the claw
- **The classic cuts** · table (julienne, brunoise, batonnet, dice, chiffonade, paysanne, with sizes) · Pro Chef, Escoffier · ✎ the cuts to scale
- **Dicing an onion** · technique · Pépin, Food Lab · ✎
- **Sharpening and honing** · technique · Pro Chef, Food Lab
- **Pans and what they are made of** · essay (conductivity, heat capacity, reactivity) · McGee, Food Lab
- Cast-iron pan **(in)** · carbon-steel pan **(in)** · stainless-steel pan · non-stick pan · Dutch oven · wok (Young) · pressure cooker **(in)** · roasting tin · saucepan · equipment
- **Thermometers** · equipment (probe, instant-read, oven) · Food Lab, Modernist
- **Scales and measuring** · equipment (why bakers weigh) · Ratio, Hamelman
- **Ovens** · equipment (fan-forced and conventional, hot spots, the grill) · Food Lab, Alexander
- Terms: mise en place **(in)**, brigade, à la minute

### 3. Heat and its methods

The ways of applying heat, sorted as the textbooks sort them: dry, moist, combined.

- **Choosing a method** · essay (dry, moist and combined heat; matching method to cut) · Pro Chef, SFAH · ✎ the methods by temperature and medium
- Dry: **Searing (in)** · **Sautéing** · **Stir-frying** (Young) · **Shallow frying** · **Deep frying** · **Roasting** · **Grilling and barbecuing** · **Grilling under the oven grill** · technique · Pro Chef, Food Lab
- Moist: **Boiling and simmering** · **Poaching** · **Steaming** · technique · Pro Chef, McGee · ✎ the water's surface at each
- Combined: **Braising (in)** · **Stewing** · technique · Pro Chef, River Cottage
- **Low and slow, and sous vide** · technique · Modernist, Food Lab
- **Smoking** · technique · Modernist, Food Lab
- **Resting meat (in)** · **Carryover cooking (in, as a term)** · Food Lab, Modernist
- **Reverse searing** · technique · Food Lab
- **Oil and its smoke points** · table · McGee, Food Lab · ✎
- Terms: fond **(in)**, deglaze **(in)**, sweat, blanch, refresh, baste, render, reduce, nappe

### 4. Stocks, sauces and soups

Escoffier's foundations and what has grown from them.

- **Stock** · essay (bones, gelatine, why not to boil it) · Escoffier, Pro Chef, Peterson
- Brown stock · white chicken stock · fish stock (fumet) · vegetable stock · dashi (Tsuji) · technique
- **The mother sauces** · essay (béchamel, velouté, espagnole, tomato, hollandaise, and their children) · Escoffier, Peterson · ✎ the family tree
- **Roux** · technique (white, blond, brown) · Pro Chef, Peterson
- **Thickening a sauce** · table (roux, starch slurry, liaison, beurre manié, reduction, puree) · Peterson, McGee
- **Pan sauces** · technique · Food Lab, Peterson
- **Mayonnaise and aïoli** · technique · McGee, Food Lab
- **Hollandaise and béarnaise** · technique · Escoffier, Peterson
- **Beurre blanc** · technique · Peterson
- **Vinaigrette** · technique · Ratio, SFAH
- **Gravy** · technique · Alexander, Food Lab
- **Soups** · essay (clear, thick, puréed, cream; consommé's raft) · Pro Chef, Escoffier
- Terms: mirepoix, bouquet garni, sachet, monter au beurre, glace, demi-glace, jus, coulis

### 5. Meat

How muscle becomes meat, and the Australian animals cut by cut.

- **What meat is** · essay (muscle, connective tissue, fat; why some cuts are tender) · McGee, River Cottage · ✎ a muscle in cross-section
- **Buying meat in Australia** · essay (MSA grading, grass and grain finishing, marbling scores, ageing) · MLA, River Cottage
- **Dry and wet ageing** · essay · McGee, MLA
- **Brining and dry-brining** · technique · Food Lab, SFAH
- **Doneness temperatures (in)** · table · Food Lab, MLA, FSANZ
- **Meat (in)** · family
- **Beef (in)** · family with eleven cuts **(in)** and the cut map ✎ **(in)**; adds oyster blade, skirt, hanger, cheek, oxtail, mince · MLA, River Cottage
- **Lamb** · family: shoulder, rack, loin, backstrap, leg, rump, shank, neck, forequarter chops, mince · ✎ the map **(in)** · MLA, River Cottage
- **Pork** · family: shoulder (collar butt), belly, loin, cutlets, fillet, leg, hock, ribs, mince · ✎ the map **(in)** · MLA (Australian Pork), River Cottage
- **Offal** · family: liver, kidney, cheek, tongue, marrow · River Cottage, Larousse
- **Cured meats** · family: bacon, pancetta, prosciutto, ham, guanciale · River Cottage, Hazan
- **Slow-cooking tough cuts** and **cooking a steak** · technique · Food Lab, MLA
- **Carving** · technique · Pépin · ✎

### 6. Poultry

- **Chicken** · family: breast, thigh, drumstick, wing, whole, maryland, tenderloin · ✎ the map · ACMF, Food Lab
- **Breaking down a chicken** · technique · Pépin · ✎
- **Roasting a whole bird** · technique · Food Lab, Alexander
- **Spatchcocking** · technique · Food Lab · ✎
- **Duck** · ingredient (rendering the skin) · Larousse, Alexander
- **Free range, barn and caged in Australia** · essay (chicken and eggs, and what the labels promise) · ACMF, ACCC
- Terms: maryland, supreme, crown

### 7. Fish and shellfish

- **What makes fish different** · essay (why it cooks in minutes, why it smells) · McGee
- **Buying fresh fish** · essay (eyes, gills, smell; sustainable choices) · Alexander, AFNS
- **Fish** · family, by how it cooks: firm white (snapper, flathead, barramundi, ling, blue-eye trevalla), oily (salmon, ocean trout, mackerel, sardine, kingfish), flat (flounder, sole), tuna · AFNS, Alexander
- **Shellfish** · family: prawns, mussels, clams (vongole), oysters, scallops, squid and calamari, octopus, crab, Moreton Bay and Balmain bugs, rock lobster · Alexander, McGee
- **Filleting a round fish** · technique · Pépin · ✎ ▶
- **Cooking fish through: the opaque line** · technique · Food Lab, McGee
- **Cleaning squid** and **cleaning mussels** · technique · Alexander
- Terms: pin bones, en papillote, ceviche

### 8. Eggs and dairy

- **The egg** · essay (white and yolk, setting temperatures, freshness, Australian sizes) · McGee, Food Lab · ✎ yolk and white by temperature
- **Boiled eggs** · table (soft to hard, by minute) · Food Lab · ✎ the yolks in a row
- **Poached** · **scrambled** · **fried** · **the French omelette** · technique · Pépin, Food Lab
- **Custards** · essay (stirred and baked; crème anglaise, crème brûlée, quiche) · Ratio, McGee, Corriher
- **Meringue** · technique (French, Swiss, Italian) · McGee, Corriher
- **Milk and cream** · ingredient (fat content and what whips, what splits) · McGee, FSANZ labelling
- **Butter** · ingredient (salted, cultured, clarified, ghee, brown butter) · McGee, SFAH
- **Cheese** · family by type: fresh, soft-ripened, washed-rind, semi-hard, hard, blue · McGee, Larousse
- **Yoghurt and cultured cream** · ingredient · Katz, McGee
- Terms: tempering, ribbon stage, curdle, crème fraîche

### 9. Vegetables, fruit and herbs

- **Plants in the kitchen** · essay (cell walls, why green goes grey, why some soften and some never do) · McGee
- **Fruit and vegetables (in)** splits into **Vegetables** and **Fruit**, each a family with groups:
  - Tomatoes **(in, five)** · alliums (brown, red and white onion, shallot, spring onion, leek, garlic) · brassicas (broccoli, cauliflower, cabbage, Brussels sprouts, kale, bok choy) · roots and tubers (potatoes by waxy and floury, sweet potato, carrot, beetroot, parsnip) · nightshades (capsicum, eggplant, chillies) · squash (pumpkin, zucchini, cucumber) · leaves (lettuces, rocket, spinach, silverbeet) · legumes fresh (beans, peas) · corn · mushrooms · asparagus
- **Potatoes: waxy and floury** · essay · McGee, Food Lab, Alexander · ✎ which for what
- **Chillies and their heat** · essay with table (Scoville, from capsicum to bird's eye) · McGee, Thesaurus
- **Fruit** · family: citrus (lemon, lime, orange, finger lime), stone fruit, apples and pears, berries, tropical (mango, banana, pineapple, passionfruit) · Alexander, McGee
- **Ripening** · essay (climacteric and not; what to keep out of the fridge) · McGee
- **Herbs** · family: soft (parsley, coriander, basil, mint, dill, chives) and woody (rosemary, thyme, oregano, bay, sage) · Thesaurus, SFAH
- **The seasons (in)** · calendar · Alexander, Australian growers
- **Roasting vegetables** · technique · Food Lab, SFAH
- Terms: blanch, concasse, chiffonade, zest

### 10. Grains, pasta and legumes

- **Rice** · family: long grain (jasmine, basmati), medium and short (arborio, carnaroli, sushi rice), glutinous, brown · Tsuji, Hazan, McGee
- **Cooking rice** · technique (absorption, rinsing, ratios by kind) · Food Lab, Tsuji · table
- **Risotto** · technique · Hazan
- **Pasta** · family: dried and fresh; shapes and the sauces they suit · Hazan, Larousse · ✎ the shapes
- **Cooking pasta** · technique (salting the water, starchy water, finishing in the sauce) · Hazan, Food Lab
- **Fresh egg pasta** · technique · Hazan, Ratio
- **Noodles** · family: wheat (udon, ramen, egg), rice, buckwheat, glass · Tsuji, Young
- **Legumes** · family: lentils, chickpeas, beans; soaking, salting, cooking · McGee, Food Lab
- **Other grains** · family: couscous, polenta, quinoa, barley, freekeh, burghul · Larousse, Alexander
- Terms: al dente, mantecatura, pilaf

### 11. Bread, pastry and baking

- **Baking is chemistry** · essay (why it is weighed; the baker's percentage) · Ratio, Hamelman, Corriher
- **Flour** · ingredient family: plain, self-raising, bread (strong), cake, 00, wholemeal, rye; protein content · McGee, Hamelman
- **Gluten** · essay · McGee, Hamelman · ▶ the network forming
- **Yeast and fermentation** · essay (commercial yeast, sourdough starter, time and temperature) · Hamelman, Katz
- **Making bread** · technique (mix, bulk, shape, proof, bake) · Hamelman · ✎ the timeline
- **Leaveners** · essay (bicarb, baking powder, eggs, steam) · Corriher, McGee
- **Cake methods** · technique (creaming, whisking, all-in-one, rubbing-in) · Corriher, Ratio
- **Pastry** · family: shortcrust, sweet, rough puff, puff, choux, filo · Pro Chef, Ratio · ✎ the layers
- **Sugar** · essay with the stages from thread to caramel · McGee, Corriher · ✎ the thermometer
- **Chocolate** · essay (tempering, melting, seizing) · McGee, Corriher
- **Ratios** · table (bread, pasta, pie dough, biscuit, sponge, custard, vinaigrette, brine) · Ratio
- Terms: autolyse, proof, knock back, blind bake, crumb, oven spring

### 12. Flavour and the pantry

- **Salts** · family: cooking salt, sea salt flakes, kosher, curing salt; why a pinch of one is not a pinch of another · SFAH, Food Lab · table
- **Oils and fats** · family: olive (extra virgin and refined), vegetable, peanut, sesame, coconut, butter, ghee, lard, duck fat · McGee, SFAH
- **Vinegars** · family: wine, sherry, balsamic, rice, apple cider, malt, black · McGee, SFAH
- **Sauces of the pantry** · family: soy (light, dark, tamari), fish sauce, oyster sauce, Worcestershire, miso, gochujang · Tsuji, Young, McGee
- **Building savoury depth** · essay (glutamates and nucleotides in practice, why parmesan and anchovy work; the term Umami is chapter 1's) · McGee, Food Lab
- **Spices** · family by use, and **toasting and blooming spices** · technique · Thesaurus, McGee
- **Sugars and sweeteners** · family: caster, brown, palm, honey, golden syrup, maple · McGee, Alexander
- **Pairing flavours** · essay (what goes with what, and why some pairings are classic) · Thesaurus
- **Stocking a pantry** · essay · SFAH, Alexander

### 13. Preserving

- **Why food spoils** · essay (microbes, enzymes, oxygen) · McGee, Katz, FSANZ
- **Quick pickles** · technique · SFAH, Katz
- **Lacto-fermentation** · technique (sauerkraut, kimchi; salt by weight) · Katz
- **Curing** · technique (salt, sugar, nitrite; gravlax, bacon) · River Cottage, Modernist
- **Jam and pectin** · technique (the set, the wrinkle test) · McGee, Alexander
- **Preserved lemons** · technique · Katz, Alexander
- **Freezing** · essay (what freezes well, how to thaw) · McGee, FSANZ

### 14. Food safety

Written against FSANZ, not memory.

- **The temperature danger zone** · essay (5 °C to 60 °C, the two-hour and four-hour rule) · FSANZ · ✎ the thermometer
- **Cooling and storing leftovers** · technique · FSANZ
- **Thawing** · technique · FSANZ
- **Cross-contamination** · essay · FSANZ, Pro Chef
- **Raw and lightly cooked eggs** · essay · FSANZ
- **Rice and *Bacillus cereus*** · essay · FSANZ, McGee
- **Safe internal temperatures** · table (poultry, mince, pork, reheating) · FSANZ

### 15. Reference

The tables and lists a cook looks something up in.

- Doneness temperatures **(in)** · oven temperatures (fan and conventional, °C and gas marks) · smoke points · the classic cuts · boiled eggs · rice ratios · baking ratios · conversions (cups, spoons, Australian 20 ml tablespoon) · substitutions (buttermilk, self-raising, eggs) · table
- **The seasons (in)** · calendar

### 16. Drinks

Coffee and tea as families with their kinds, brewing each, steaming milk, cocoa, cordials, ginger beer, milkshakes, eggnog and mulled wine (2026-12-02; `library-lessons.md`).

## Added in the second round

- **The kitchen:** slow cooker, air fryer, microwave oven, food processor and blender, stand mixer, mortar and pestle, chopping boards, rice cooker.
- **Stocks, sauces and soups:** sauces beyond the classics, pesto, salsa verde and chimichurri, tomato sauce, curry pastes and spice pastes, marinades, dressings and dipping sauces.
- **Meat:** game and other meats (kangaroo, venison, rabbit, goat, veal, quail).
- **Eggs and dairy:** taleggio and the washed-rind cheeses, gouda, manchego, paneer, cream cheese, cottage cheese.
- **Vegetables, fruit and herbs:** stalks and bulbs (celery, fennel, globe artichoke, radish, bean sprouts), more fruit (grapes, melons, figs, kiwifruit, pomegranate, rhubarb, lychee, persimmon, feijoa), Australian native foods and the native ingredients (lemon myrtle, wattleseed, pepperberry, Davidson plum, quandong, saltbush, warrigal greens, bush tomato, riberry, desert lime), cited to ANFAB and CSIRO.
- **Grains, pasta and legumes:** nuts and seeds (fourteen), tofu and soy (five), toasting nuts and seeds.
- **Bread, pastry and baking:** sourdough starter, pizza dough, batters, scones, biscuits, ice cream and frozen desserts.
- **Flavour and the pantry:** tins and jars, condiments, the baking pantry, seaweed and dried mushrooms (34 entries); the planned Umami essay became Building savoury depth.
- **Food safety:** food allergens, food safety in pregnancy, kitchen hygiene.
- **Reference:** roasting times, vegetable cooking times, pasta shapes and their sauces.

## The order of writing

1. Model changes: chapter, essay, sources, the books as pages; the test for them.
2. Chapter 1, *How cooking works*: everything else cites it.
3. The 33 entries in now, rewritten to this bar with sources.
4. Then chapter by chapter, most used first: heat and its methods, meat, vegetables, stocks and sauces, eggs, grains, pantry, food safety, fish, poultry, baking, preserving, the kitchen, reference.

Written: 511 entries, about 250,000 words, across the fifteen chapters.

## Added with the lessons

The ✚ entries of `library-lessons.md` (2026-12-02): foams; equipping a small kitchen, graters and mandolines; chicken soup, French onion soup, chowder; mince, sausages, ribs, jerky, pot roasting; turkey, fried chicken, chicken wings; fish cakes, cooking a whole fish; soufflés, cheesecake, melting cheese; salads, cooking green vegetables, okra; porridge and oats, popcorn; pound cake and butter cakes, doughnuts, cornbread and quick breads, brownies, flatbreads, bagels and pretzels, fudge and toffee, crumbles and cobblers; drying, bottling and canning, chutneys and relishes, flavoured vinegars and oils; and chapter 16.
