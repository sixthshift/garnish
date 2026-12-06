# The library as lessons

The library's articles are reshaped on the model of *Good Eats*, Alton Brown's television series (1999–2012; *Reloaded* 2018, *Return* 2019) and its three volumes of episode write-ups. Each episode took one subject (an ingredient, a dish or a method) and saw it whole: why it behaves as it does, where it comes from, how to buy it, what to cook it in, and then two or three recipes that put the principle to work. The recipes illustrated the lesson rather than standing in for it. The library keeps its own voice, the textbook's (`library-contents.md`, How an article is written); what it takes from the show is the shape and the completeness. Started 2026-12-02 (decisions.md row 236).

## The shape of a lesson

A lesson is an entry with the sections below, in this order, each where the subject has something to say. A heading with nothing behind it is left out, never padded.

1. **The opening.** What it is, in a paragraph.
2. **Why it works.** The science, in the terms chapter 1 sets, with figures and their conditions.
3. **A short history.** Where the dish, food or method comes from, and its relatives in other cuisines. A paragraph or two, not a chronicle.
4. **Choosing** (or *Buying*, *Cuts for…*, *Varieties*). What to look for, in Australian terms, and how much to buy.
5. **The gear.** What to cook it in and why, and what is not worth buying. *Good Eats* held that a tool earns its drawer by doing several jobs; the library says so where it applies.
6. **Method.** The general method, as numbered steps.
7. **Judging when it is done**, **Common faults**, **Variations**, where they apply.
8. **At a glance** (`glance` on the entry, decisions.md row 237): the figures a reader comes back for, a label and a value each, taken only from the article's own text. Braising has them; the other lessons are to follow.
9. **Practice.** One to three recipes, as data beside the prose (`Practice` in `library/entry.ts`): a name, what it serves, a sentence on what it shows of the lesson, ingredient lines as garnish parses them, and the steps. Usually one that shows the method plainly and one that shows its range (braising: beef shin in red wine, then fennel, where there is no collagen to convert). The lines are written in the form garnish imports ("1.5 kg beef shin, cut into 5 cm pieces"), since **Save to my recipes** on each one stores it as the household's own, read against its foods and units (decisions.md row 236; [features/library.md](features/library.md#36-its-practice-recipes-and-the-households-recipes)), and the page splits each line into its amount and food with the same parser.
10. **Sources.**

The first lesson in this shape was **Braising** (`content/techniques.ts`): history, buying and the pot added; the practice recipes beef shin in red wine and braised fennel.

## What the books will settle

Nothing in the library cites *Good Eats* yet. What I know of the show comes from memory: its subjects, the substance of its explanations and many of its recipes in outline. Under the library's rule that facts are checked against the authority, nothing from the show goes in on memory alone. When the books are in hand:

- **The works.** *Good Eats: The Early Years* (2009), *Good Eats 2: The Middle Years* (2010) and *Good Eats 3: The Later Years* (2011) are added to `works.ts`, with *I'm Just Here for the Food* (2002) and *I'm Just Here for More Food* (2004) for the methods and baking. A lesson cites the volume and the episode, as McGee is cited by chapter.
- **Per lesson,** the episodes on its subject are read for three things: an explanation or a fact the article lacks, a figure that disagrees with the article (the disagreement is then said, with who holds what), and a recipe worth adapting into Practice.
- **The recipes** are adapted, not copied: metric, Australian names, garnish's wording, and credited in the Practice's line ("after Alton Brown"). The method of a recipe is free to use; the writing of it is not.
- **The episode titles** below are deliberately absent. The subjects are listed from memory and are to be checked against the volumes' contents, and any subject the books show the show covered that the map misses is added to it.

## The map

Each chapter's entries that become lessons, then the subjects the show covered that the library lacks (✚, a new entry). An entry not named stays a reference entry as it is: the cut, the variety, the term and the table are looked up rather than studied, and food safety and reference stay as they are, written against FSANZ and the tables.

### 1. How cooking works

The essays gain history and practice, not gear: **Salt** (dry-brined roast chicken), **Fat**, **Acid**, **Browning**, **Proteins and heat**, **Starch**, **Emulsions** (mayonnaise by hand), **Gels and thickening** (a set panna cotta). The show's episodes on salt, sugar, oils, vinegar and gelatine feed these.

### 2. The kitchen

The equipment entries gain *Choosing* and the multitasker test, and practice where a tool has a dish of its own: **Knives**, **Cast-iron pan** (cornbread), **Dutch oven**, **Pressure cooker**, **Thermometers**, **Scales and measuring**, **Wok**, **Slow cooker**. **Holding and using a knife** and **Dicing an onion** stay techniques, with practice.

### 3. Heat and its methods

The chapter the show did most of. Lessons: **Searing**, **Sautéing**, **Stir-frying**, **Shallow frying**, **Deep frying** (battered fish), **Roasting**, **Grilling and barbecuing**, **Boiling and simmering**, **Poaching**, **Steaming**, **Braising** (done), **Stewing**, **Low and slow, and sous vide**, **Smoking**, **Reverse searing**.

### 4. Stocks, sauces and soups

**Stock**, **Brown stock**, **White chicken stock**, **Roux**, **Pan sauces**, **Gravy**, **Mayonnaise and aïoli**, **Hollandaise and béarnaise**, **Vinaigrette**, **Tomato sauce**, **Soups**.

### 5. Meat

**What meat is**, **Brining and dry-brining**, **Cooking a steak**, **Slow-cooking tough cuts**, **Carving**. ✚ **Mince** (burgers, meatballs, meatloaf: fat, salt and binding), ✚ **Sausages** (making them, and why they burst), ✚ **Ribs** (pork and beef, the barbecue and the oven), ✚ **Ham** (glazing a cooked ham, an Australian Christmas).

### 6. Poultry

**Roasting a whole bird**, **Spatchcocking**, **Breaking down a chicken**, **Duck**. ✚ **Turkey** (brining and roasting it; the library has no turkey), ✚ **Fried chicken**, ✚ **Chicken wings**.

### 7. Fish and shellfish

**What makes fish different**, **Buying fresh fish**, **Cooking fish through**, **Filleting a round fish**, **Cleaning squid**, **Cleaning mussels**, and lessons for the members the show gave episodes to: salmon, tuna, sardines, oysters, prawns, scallops, crab, rock lobster.

### 8. Eggs and dairy

**The egg**, **Boiled eggs**, **Poached**, **Scrambled**, **Fried**, **The French omelette**, **Custards**, **Meringue**, **Butter**, **Cheese**, **Yoghurt and cultured cream**, **Ice cream and frozen desserts**. ✚ **Soufflés**, ✚ **Cheesecake**, ✚ **Melting cheese** (cheese sauce, fondue, why it goes stringy or splits).

### 9. Vegetables, fruit and herbs

**Plants in the kitchen**, **Potatoes: waxy and floury** (chips, mash, roast potatoes), **Roasting vegetables**, **Ripening**, and lessons for the foods the show gave episodes to: onions, garlic, the brassicas (Brussels sprouts, cabbage), mushrooms, carrots, pumpkin, sweet potato, corn, spinach, citrus, apples, bananas, berries, avocado, the herbs.

### 10. Grains, pasta and legumes

**Cooking rice**, **Risotto**, **Cooking pasta**, **Fresh egg pasta**, **Legumes** (dried beans, lentils), **Other grains** (polenta), **Tofu and soy**. ✚ **Porridge and oats**, ✚ **Popcorn** (why it pops).

### 11. Bread, pastry and baking

**Baking is chemistry**, **Flour**, **Gluten**, **Yeast and fermentation**, **Making bread**, **Sourdough starter**, **Pizza dough**, **Leaveners**, **Cake methods** (creaming, the muffin method, whisking), **Pastry** (shortcrust and the pie), **Scones**, **Biscuits** (the chewy, the crisp, the cakey: one dough changed three ways), **Batters** (pancakes, waffles), **Sugar** (caramel and the stages), **Chocolate**. ✚ **Pound cake and butter cakes**, ✚ **Doughnuts**, ✚ **Cornbread and quick breads**.

### 12. Flavour and the pantry

**Salts**, **Oils and fats**, **Vinegars**, **Spices**, **Toasting and blooming spices**, **Sugars and sweeteners** (honey), **Condiments** (mustard), **Nuts and seeds** (nut butters).

### 13. Preserving

**Quick pickles**, **Lacto-fermentation**, **Curing** (gravlax, bacon), **Jam and pectin**, **Preserved lemons**, **Freezing**. ✚ **Drying** (jerky, dried fruit).

### 14 and 15. Food safety and reference

Stay as they are.

### 16. Drinks

Added at the owner's word, since the show did coffee, tea, cocoa, lemonade and eggnog: ✚ **Coffee** (beans, instant), **Brewing coffee**, **Steaming milk**, **Tea** (black, green, oolong, white, herbal infusions), **Brewing tea**, **Cocoa and hot chocolate**, **Lemonade, cordials and syrups**, **Ginger beer and fermented soft drinks**, **Milkshakes and smoothies**, **Eggnog and custard drinks**, **Mulled wine and punch**.

## Open questions

- **Pictures.** The show taught with cutaways and models. The library's pictures are traced from public-domain plates (row 234); where a lesson wants a cutaway, a plate has to be found for it.

## The order of writing

1. Braising, as the sample (done, 2026-12-02), for the owner to judge.
2. Chapter 3, the methods, before the books arrive: the shape needs only the existing sources, and Good Eats is checked in afterwards (done, 2026-12-02; its unchecked figures in `library-unverified.md`).
3. The ✚ entries and the other chapters (done, 2026-12-02: 236 lessons with 422 practice recipes across 690 entries, 52 of the entries new, among them a sixteenth chapter, Drinks; each dish is practised in one lesson only, which `libraryProblems` holds).
4. As each volume is read, its episodes are checked into the lessons they map to.
