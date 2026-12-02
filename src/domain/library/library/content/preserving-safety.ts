import type { Entry } from "../entry";

export const preservingSafety: readonly Entry[] = [
  {
    slug: "why-food-spoils",
    kind: "essay",
    name: "Why food spoils",
    summary: "The causes of spoilage in food, and how salt, sugar, acid, drying, cold and heat each slow or stop them.",
    body: `Fresh food begins to deteriorate from the moment it is harvested or slaughtered. Some of the change is the work of living things, the bacteria, yeasts and moulds that feed on food as readily as people do. Some is the work of the food's own enzymes, which continue to act after the plant or animal has died. And some is plain chemistry, chiefly the reaction of fats and pigments with the oxygen in the air. Every method of preserving food, from the oldest to the most recent, works by slowing one or more of these processes, and the methods can be understood by asking which they act on.

## Microbes

Bacteria, yeasts and moulds are present on almost all raw food, on the hands and surfaces that touch it, and in the air. Most are harmless and some are useful, but a few cause illness, and many more cause spoilage: the slime on old meat, the sour smell of milk past its date, the soft rot of a stored apple. A spoiled food and a dangerous one are not the same thing. Several of the bacteria that cause food poisoning, *Salmonella* and *Listeria* among them, multiply without any change in the smell, taste or appearance of the food, while a food that smells unpleasant may cause no illness at all.

Microbes need water, nutrients, a suitable temperature and, for most of them, a pH that is not too acidic. Most of the bacteria of concern in food grow best at around body temperature and multiply quickly between about 5 and 60 °C, the range Australian guidance calls the temperature danger zone. In those conditions a population of bacteria can double in twenty to thirty minutes, and a few hundred cells can become millions within hours.

Some bacteria form *spores*, dormant cells with tough coats that survive boiling and drying and germinate when conditions become favourable again. *Clostridium botulinum*, the cause of botulism, and *Bacillus cereus*, the bacterium associated with cooked rice, are spore-formers. Some bacteria also produce *toxins* in the food, and certain of these toxins are not destroyed by later cooking. Both facts limit what cooking alone can achieve: heat kills most growing bacteria, but it may leave spores alive and toxins intact.

## Enzymes

Enzymes are proteins that speed particular chemical reactions, and every living tissue is full of them. After harvest or slaughter they continue to work, with nothing now to regulate them. In fruit and vegetables they break down cell walls, so that produce softens; they convert sugar to starch in sweet corn and peas, so that these lose their sweetness within a day or two of picking; and they cause the browning of a cut apple or avocado, where the enzyme polyphenol oxidase acts on compounds in the flesh once air reaches them. In meat, the muscle's own enzymes break down its proteins during ageing, which tenderises it, and given long enough they contribute to its decay.

Enzymes are slowed by cold and destroyed by heat. Blanching vegetables before freezing them is done for this reason, since cold alone slows the enzymes but does not stop them, and frozen vegetables that have not been blanched lose colour, flavour and texture over a few months.

## Oxidation

The third cause of deterioration needs no living agent. Unsaturated fats react slowly with oxygen to form compounds with stale, cardboard-like or painty flavours, the condition called *rancidity*. Light, heat and traces of metals such as iron and copper speed the reaction. Fatty fish, nuts, wholemeal flour and the fat of frozen meat become rancid most readily. Oxygen also changes pigments: the red of fresh meat turns brown, and the bright colours of dried herbs and spices fade. Oxidation is slowed by cold, by darkness, and above all by keeping air away from the food, whether by wrapping it closely, sealing it under vacuum or covering it with oil or fat.

## How the methods of preserving work

Most methods of preserving act on microbes first, since they spoil food fastest and are the cause of illness, and the methods can be grouped by the condition of growth they take away. The sections that follow take them in turn.

## Drying, salt and sugar

Microbes cannot grow without water in a form they can use. The measure of this is *water activity*: the proportion of a food's water that is free to take part in chemical reactions and to support growth, on a scale from 0 for completely dry to 1 for pure water. Most bacteria need a water activity above about 0.91, most yeasts above about 0.87 and most moulds above about 0.80. Drying lowers water activity directly; dried fruit, jerky, pasta, rice and dried legumes keep for months on the strength of it. Salt and sugar lower it by another route: dissolved in the food's water, they bind it so that it is no longer available, and by osmosis they draw water out of microbial cells. Salt cod, prosciutto and preserved lemons rely on salt; jam, candied peel and sweetened condensed milk rely on sugar. Salt is effective at lower concentrations than sugar, and moulds and some yeasts tolerate both better than bacteria do, so the surface of a jam or a hard cheese may grow mould when nothing else will grow on it.

## Acid

Most bacteria that cause food poisoning cannot grow in strongly acidic conditions. The figure used throughout food safety is pH 4.6: at or below it, *Clostridium botulinum* cannot grow or produce its toxin, and food regulators class such foods as acid or acidified. Pickles made with vinegar are acidified directly, while fermented vegetables, yoghurt and salami are acidified by lactic acid bacteria that convert the food's sugars as they grow. Acid is usually combined with another barrier, such as refrigeration, salt or heat, since moulds and yeasts tolerate acid well.

## Cold

Refrigeration at 5 °C or below slows the growth of most bacteria greatly, and slows enzymes and oxidation too. It does not stop them. *Listeria monocytogenes* in particular can multiply slowly at refrigerator temperatures, and chilled ready-to-eat foods are given short lives for that reason. Freezing stops microbial growth altogether, since at −18 °C the water in the food is almost all ice, but it kills few microbes, and those that survive resume growing once the food thaws.

## Heat and sealing

Cooking kills most bacteria, yeasts and moulds, and destroys enzymes. Heat on its own preserves nothing, since a cooked food is soon recontaminated, but heat combined with a seal does. In canning and bottling the food is heated in its container, which is then sealed against new microbes. For acidic foods, such as fruit, jam and pickles, the temperature of boiling water suffices, since spores that survive cannot grow at their low pH. Low-acid foods, such as vegetables, meat and fish, must be processed under pressure, at around 116 to 121 °C, to destroy the spores of *C. botulinum*. Vegetables, stock and meat should therefore never be bottled at home in a boiling-water bath.

## Excluding air, and smoke

Excluding oxygen stops moulds and slows oxidation, as in vacuum packing and in confit, where meat is stored under its own fat. It does not stop all bacteria, and it favours those that grow without oxygen, *C. botulinum* among them; garlic or herbs kept in oil at room temperature are a known cause of botulism, and such mixtures belong in the refrigerator and are used within a few days. Smoke deposits compounds on the surface of food that slow microbial growth and oxidation, though in modern practice smoking is used chiefly for flavour and is combined with salting or cooking.

## Fermentation

Fermentation preserves food by encouraging harmless microbes to take it over. Lactic acid bacteria in sauerkraut or kimchi grow faster than spoilage organisms in salted vegetables, and as they grow they consume the available sugar and produce acid. By the time the fermentation slows, the sugar that other microbes would feed on is gone and the food is too acidic for most of them.

## Combining barriers

Few preserved foods rely on a single method. A sauerkraut is salted, acidified by fermentation and kept cool; a ham is salted, cured with nitrite, sometimes smoked and partly dried; a jam is high in sugar, acidic, heated and sealed. Food scientists call this the *hurdle* approach: several moderate barriers together stop microbes that any one of them alone would let through, and they allow each barrier to be gentler than it would otherwise need to be, so that the food is less salty, sweet or sour.

The corollary is that changing one element of a traditional recipe can remove a barrier on which the others depend. Reducing the sugar in a jam, the salt in a cure or the vinegar in a pickle, or storing at room temperature a preserve meant for the refrigerator, may make a recipe that was safe unsafe. Tested recipes are written with the balance of barriers in mind, and their quantities and methods should be followed as given.

## A short history

Salting, drying, smoking and fermenting were practised for thousands of years before anyone knew why they worked. The cause of spoilage was understood only in the nineteenth century. In 1810 Nicolas Appert, a Paris confectioner, published his method of preserving food by heating it in sealed bottles, without being able to say why the method succeeded. In the 1860s Louis Pasteur showed that fermentation and putrefaction are the work of living microbes, and that heat kills them, which explained Appert's bottles and gave its name to pasteurisation.

Botulism was traced in the same century. In the 1820s the German physician Justinus Kerner described a fatal illness that followed the eating of badly prepared sausages, and the disease was named from the Latin *botulus*, sausage. In 1895, after an outbreak caused by a home-cured ham in Belgium, Émile van Ermengem isolated the bacterium responsible. The twentieth century added mechanical refrigeration and freezing to the household's methods, described in the entry on freezing, and the measurement of water activity and pH that lets the old methods be explained in the terms used above.`,
    sources: [{ work: "mcgee" }, { work: "modernist", where: "Volume 1, Microbiology for Cooks" }, { work: "katz" }, { work: "fsanz" }],
    related: ["quick-pickles", "lacto-fermentation", "curing", "freezing", "the-temperature-danger-zone", "osmosis"],
  },
  {
    slug: "quick-pickles",
    kind: "technique",
    name: "Quick pickles",
    summary:
      "Vegetables and fruit preserved in a hot or cold vinegar brine, either kept in the refrigerator or sealed and heat-processed to keep in the pantry.",
    body: `A quick pickle is made by covering vegetables or fruit with a brine of vinegar, water, salt and usually sugar, rather than by fermenting them. The acid comes ready-made from the vinegar, so the pickle is ready in hours or days rather than weeks, and its flavour is the clean, sharp sourness of acetic acid rather than the rounder, more complex sourness of lactic fermentation. Cucumbers, onions, carrots, beetroot, cauliflower, chillies, radishes and green beans are all pickled this way, as are firm fruit such as pears and plums.

## How it works

Vinegar is a solution of acetic acid in water. Under the Australia New Zealand Food Standards Code, a product sold as vinegar must contain at least 40 grams of acetic acid per kilogram, about 4 per cent. Many Australian white and cider vinegars are sold at about that strength, while wine and malt vinegars and some imported vinegars are 5 to 6 per cent or more; the acidity is usually stated on the label. American pickling recipes generally assume vinegar of 5 per cent, so the vinegar in a recipe from the United States may be stronger than the one on an Australian shelf.

The acid of the brine penetrates the vegetables over hours and days and lowers their pH. At or below pH 4.6, *Clostridium botulinum* cannot grow; a few other pathogens, *Salmonella* and *Listeria* among them, tolerate somewhat more acid, and a finished pickle is usually well below that line, at around pH 3.5 to 4. Salt seasons the pickle and draws some water from the vegetables, firming them; sugar balances the sourness. A hot brine penetrates faster and softens the vegetables somewhat, while a cold brine keeps them crisper but takes longer to flavour them.

## A short history

Preserving vegetables in vinegar and brine is described by the Roman agricultural writer Columella, whose twelfth book gives directions for keeping vegetables and fruit in both. The vinegar pickle was a staple of the British kitchen from the sixteenth century, when pickled onions, walnuts, cucumbers and red cabbage were made in every household that could afford the vinegar, and the habit travelled with British settlers to Australia, where pickled onions and pickled beetroot became fixtures of the table. Sliced beetroot in sweetened vinegar remains part of an Australian hamburger. Other cuisines have their own quick pickles: the Vietnamese pickled carrot and daikon served with *bánh mì*, the Lebanese turnips coloured pink by a piece of beetroot in the jar, and the Japanese vinegar pickles among the *tsukemono*.

## Choosing vegetables

Vegetables for pickling should be as fresh and firm as possible, since pickling preserves their texture but cannot restore it, and a vegetable that has begun to soften goes on softening in the brine. Cucumbers are best pickled within a day of picking. Lebanese cucumbers, the common small thin-skinned cucumber in Australian shops, pickle well; the short, warty pickling cucumbers sold at some markets and greengrocers in summer are better still, and the long telegraph cucumber is too watery for anything but a quick salad pickle. Waxed cucumbers do not take the brine well. Vegetables of a similar size are chosen, or cut to one, so that they pickle evenly. Cooking salt or pickling salt, without iodine or anti-caking agents, keeps the brine clear.

## The gear

Pickling needs little equipment. Glass jars are the vessel, with lids lined with plastic or lacquer, since vinegar corrodes bare metal and the rust discolours the pickle. The brine is heated in a stainless steel or enamelled saucepan; aluminium and copper react with the acid, giving off a metallic taste and discolouring the vegetables. A set of scales measures the salt accurately. A mandoline slices onions, cucumbers and radishes thinly and evenly, so that they pickle in an hour, and is worth owning if it is used also for gratins, slaws and fried potatoes, though a sharp knife and some patience do the same work.

## Refrigerator pickles and shelf-stable pickles

*Refrigerator pickles* are packed into a clean jar, covered with brine and kept in the refrigerator. Cold is their main protection, so they need no particular acid strength, and a brine of equal parts vinegar and water is common. They are usually eaten within a few weeks, losing crispness steadily. Because the brine may be weak and the vegetables are not heated through, they should not be kept at room temperature.

*Shelf-stable pickles* are sealed and heat-processed so that they keep in the pantry. They depend entirely on the acidity of the finished pickle, and must be made from a tested recipe whose proportion of vinegar to vegetables and water is designed to bring the whole contents of the jar below pH 4.6. The filled jars are processed in a boiling-water bath for the time the recipe gives, which kills yeasts and moulds and drives air out so that the lids seal. The proportions of a tested recipe should not be altered: the vinegar should not be diluted further, low-acid vegetables should not be added in greater quantity, and a vinegar weaker than the one specified should not be used. Home cooks without a means of measuring pH are advised to keep any pickle whose recipe has not been tested in the refrigerator.

## Method for a refrigerator pickle

1. Wash and trim the vegetables, and cut them into even pieces so that the brine penetrates them at the same rate. Small cucumbers may be left whole or halved; onions are sliced; carrots and beans cut into batons.
2. Wash a jar and its lid in hot soapy water and rinse them well.
3. Pack the vegetables firmly into the jar with any aromatics, such as garlic, dill, mustard seed, peppercorns, bay or chilli.
4. Heat the vinegar, water, salt and sugar together until the salt and sugar dissolve. A common proportion is one part vinegar to one part water, with about 2 per cent of the liquid's weight in salt and sugar to taste.
5. Pour the brine over the vegetables, hot for firm vegetables such as carrots and beetroot, cooled for delicate ones such as cucumbers and radishes, so that they are completely covered.
6. Seal, cool, and refrigerate. Thinly sliced vegetables are ready within an hour or two; larger pieces after a day or two.

## Judging the pickle

A good quick pickle is evenly sour through to the centre of each piece, still crisp or at least firm, and seasoned so that the vinegar is bright rather than harsh. Pieces that taste raw in the middle need more time or should be cut smaller.

## Faults and their causes

Soft or mushy pickles result from over-ripe vegetables, from cucumbers whose blossom end was left on (it contains enzymes that soften the flesh), or from processing too long. Cloudy brine in a refrigerator pickle may be harmless starch or the effect of table salt's anti-caking agents, but cloudiness that develops with fizzing, a bulging lid, slime or an off smell indicates fermentation or spoilage, and the jar should be thrown away. Garlic sometimes turns blue or green in acid; the change is a harmless reaction of its sulphur compounds with traces of copper or other metals.

## Variations

Japanese *tsukemono* include quick pickles in rice vinegar, which is milder, at about 4 per cent. Red onions sliced thin and covered with hot seasoned vinegar are ready within half an hour and keep for a couple of weeks in the refrigerator. Sweet spiced pickles of fruit, such as pickled pears or cherries, use a higher proportion of sugar and are served with cold meats and cheese.`,
    sources: [{ work: "mcgee" }, { work: "katz" }, { work: "fsanz" }],
    related: ["why-food-spoils", "lacto-fermentation", "vinegars", "acid", "preserved-lemons", "chutneys-and-relishes", "bottling-and-canning"],
    practice: [
      {
        name: "Bread-and-butter cucumber pickles",
        serves: 12,
        shows: "A sweet refrigerator pickle in which salting first draws water from the cucumbers, so that they stay crisp in the brine and do not dilute it.",
        ingredients: [
          "750 g Lebanese cucumbers, sliced 5 mm thick",
          "1 brown onion, thinly sliced",
          "1 tbsp cooking salt",
          "300 ml apple cider vinegar",
          "165 g caster sugar",
          "1 tsp yellow mustard seeds",
          "½ tsp celery seeds",
          "½ tsp ground turmeric",
        ],
        steps: [
          "Toss the cucumber and onion with the salt in a bowl, cover them with a handful of ice cubes, and leave them for 2 hours. Drain them, rinse them well under cold water and drain again.",
          "Heat the vinegar, sugar, mustard seeds, celery seeds and turmeric in a stainless steel saucepan until the sugar dissolves and the liquid comes to the boil.",
          "Add the cucumber and onion and stir for about 1 minute, just until they are heated through and the cucumber turns olive green. Do not let them boil.",
          "Ladle the vegetables and brine into clean jars, cool them, cover and refrigerate. They are ready the next day and keep for a month in the refrigerator.",
        ],
      },
      {
        name: "Pickled carrot and daikon",
        serves: 8,
        shows:
          "A cold, sweet brine on vegetables cut into fine batons: the pickle stays crunchy, and its range shows how much of a pickle's character comes from the sugar as well as the acid.",
        ingredients: [
          "300 g carrots, cut into thin batons",
          "300 g daikon, cut into thin batons",
          "1 tsp salt",
          "2 tsp caster sugar",
          "250 ml white vinegar",
          "250 ml warm water",
          "100 g caster sugar, extra",
        ],
        steps: [
          "Toss the carrot and daikon with the salt and the 2 tsp sugar and knead them gently for 3 to 5 minutes, until they bend without snapping. Rinse them and squeeze them dry.",
          "Stir the vinegar, warm water and extra sugar together until the sugar dissolves, and leave the brine to cool.",
          "Pack the vegetables into a clean 1 l jar and pour over the brine to cover them.",
          "Refrigerate for at least an hour before eating. They keep for 3 weeks in the refrigerator, growing more sour; daikon gives off a strong smell in the jar, which is normal.",
        ],
      },
    ],
  },
  {
    slug: "lacto-fermentation",
    kind: "technique",
    name: "Lacto-fermentation",
    summary: "Preserving vegetables in salt, so that lactic acid bacteria sour them, as in sauerkraut, kimchi and fermented pickles.",
    body: `Lacto-fermentation is the souring of vegetables by lactic acid bacteria, which are naturally present on them, in a salted environment that favours those bacteria over others. The bacteria convert the vegetables' sugars into lactic acid, which preserves them and gives them a complex sourness quite unlike that of vinegar. Sauerkraut, kimchi, fermented dill cucumbers and many of the pickles of Eastern Europe, Korea, China and India are made this way. Sandor Katz's *The Art of Fermentation* is the most thorough modern account of the practice.

## How it works

The surface of cabbage and most other vegetables carries a mixed population of microbes, including small numbers of lactic acid bacteria. Salt, applied at the right concentration, does two things. It draws water from the vegetables by osmosis, forming a brine in which they can be submerged and kept from the air. And it inhibits many spoilage organisms more than it inhibits the salt-tolerant lactic acid bacteria, giving the latter an advantage.

Fermentation then proceeds in a succession. In sauerkraut, McGee describes *Leuconostoc mesenteroides* starting the process, producing lactic acid together with carbon dioxide and aromatic compounds, until the acidity rises enough to slow it; more acid-tolerant species of *Lactobacillus* then continue the souring. As the acid accumulates the pH falls, typically to around 3.5 to 4 in a finished sauerkraut, and the vegetables become inhospitable to the bacteria that cause spoilage and illness. The absence of air under the brine also excludes moulds, which need oxygen.

## Salt

Salt is measured as a percentage of the weight of the vegetables, or for vegetables fermented in a brine, of the weight of the water. Most published recipes for sauerkraut use between 2 and 2.5 per cent of the cabbage's weight in salt, or 20 to 25 grams per kilogram; fermented cucumbers are usually covered with a brine of 3 to 5 per cent. Less salt allows a faster, softer and more variable fermentation; more salt slows it and keeps the vegetables crisp, but beyond about 3 per cent for sauerkraut it suppresses the bacteria noticeably. Katz encourages fermenting to taste and describes ferments made with much less salt and with none, but notes that lower salt brings softer vegetables and a greater risk of spoilage. Weighing salt is more reliable than measuring by volume, since salts of different crystal size weigh differently for the same spoonful. Salt without iodine or anti-caking agents is generally preferred, though Katz regards their effect as minor.

## Temperature

Fermentation is slower in the cold and faster in the warmth. Between about 18 and 22 °C sauerkraut develops good flavour and is sour in two to four weeks. Above about 24 °C fermentation is rapid, and the vegetables are more likely to soften and the flavour to be coarse; below about 15 °C it is very slow but often fine-flavoured. In an Australian summer a cool cupboard, cellar or laundry is a better place than the kitchen bench.

## A short history

Fermenting vegetables in salt is practised across Europe and Asia and is far older than any record of it. Sauerkraut, from the German for sour cabbage, became the characteristic preserve of central and eastern Europe, where cabbage grew well and the winters were long. Its value against scurvy was known to eighteenth-century navigators: James Cook carried barrels of it on the *Endeavour* and made his crew eat it. Korean kimchi began as vegetables salted and fermented for the winter; chillies, brought to East Asia from the Americas in the late sixteenth century, were adopted into it later, and the red, chilli-seasoned kimchi familiar today is the newer form. The communal making of kimchi for the winter, *kimjang*, was recognised by UNESCO in 2013. The fermented cucumbers of Poland and Russia, the *suan cai* of northern China and the fermented mustard greens of the Sichuan kitchen are close relatives.

## Choosing vegetables

Cabbage for sauerkraut should be firm and heavy for its size, with tightly packed leaves; a cabbage that has been cut and wrapped in film has lost moisture and freshness and may not release enough brine. Cabbages are at their best in the cooler months, from late autumn to early spring in most of Australia, which is also when a ferment is easiest to keep cool. Wombok for kimchi should have crisp, pale leaves without brown spots. Cucumbers for fermenting must be very fresh and firm, small and unwaxed, and are fermented within a day of picking; the blossom end is trimmed. Root vegetables, cauliflower and beans should be crisp. Weighing the vegetables after trimming lets the salt be measured as a percentage of their weight.

## The gear

The vessel can be a wide glass jar, a food-grade plastic bucket, a stainless steel container or a stoneware crock. The traditional German-style crock has a water-filled channel around its rim into which the lid sits, letting gas escape while keeping air out; it is a good vessel for large batches but unnecessary for a jar or two. Glazed pottery of unknown origin is avoided, since some glazes contain lead, which acid leaches out. Aluminium and other reactive metals are avoided for the same reason.

The vegetables must be held below the brine, by a glass fermenting weight, a smaller jar filled with water, a clean plate weighted with a stone, or a zip-lock bag filled with brine of the same strength, which shapes itself to the vessel and does no harm if it leaks. Airlock lids, which screw onto ordinary jars, let gas out without letting air in and reduce surface yeasts, but a loosely fitted lid serves. A digital scale reading to the gram is the one essential, since the salt is measured by weight.

## Method for sauerkraut

1. Remove the outer leaves of a firm cabbage, quarter and core it, and slice it finely. Weigh it.
2. Weigh out salt at 2 per cent of the cabbage's weight, 20 grams per kilogram.
3. In a large bowl, toss the cabbage with the salt and massage it firmly with the hands for several minutes, until it softens and releases liquid. Leave it for half an hour if the liquid is slow to appear.
4. Pack the cabbage tightly into a clean crock or wide jar, a handful at a time, pressing each layer down hard so that liquid rises over it.
5. Weigh the cabbage down so that it stays below the brine: a smaller jar filled with water, a clean stone, a plate, or a zip-lock bag of brine all serve. If there is not enough liquid to cover it after a day, add brine made at 2 per cent.
6. Cover the vessel loosely, or fit an airlock, to keep out dust and insects while letting gas escape.
7. Leave it at a cool room temperature, checking every few days that the cabbage remains submerged and tasting it from the end of the first week.
8. When it is as sour as wanted, usually after two to four weeks, transfer it to jars and refrigerate it, where it keeps for months.

## Kimchi

Korean kimchi differs from sauerkraut in method. Wombok (napa cabbage) is cut into pieces or halved and soaked or salted heavily for some hours, then rinsed and drained, so that the salt it retains is set by the soaking rather than weighed. It is then mixed with a paste of chilli powder (*gochugaru*), garlic, ginger, spring onion, often fish sauce or salted shrimp, and sometimes a little rice flour porridge to feed the bacteria. Kimchi is commonly fermented for a day or two at room temperature and then moved to the refrigerator, where it continues to sour slowly. It is eaten at every stage, fresh and mildly tangy or old and very sour, the latter favoured for stews and fried rice.

## Signs of trouble

A healthy ferment smells sour and clean, sometimes strongly of cabbage or garlic, and the brine may become cloudy and fizz when disturbed; both are normal. A white, flat film on the surface of the brine is usually *kahm yeast*, a harmless yeast that grows where brine meets air; it is skimmed off. Fuzzy mould, which may be white, blue, green, black or pink, grows where vegetables have been exposed to air.

Authorities differ on mould. Katz, writing from long practice, removes surface mould and the discoloured vegetable beneath it and judges the rest by its smell and texture. Food safety agencies take the cautious view that a ferment with mould should be thrown away, since moulds may produce toxins and their threads can extend below what is visible. Vegetables that are slimy, soft to the point of mush, or that smell putrid rather than sour should be discarded in any case. Keeping the vegetables fully submerged prevents most of these problems.

## Variations

Almost any firm vegetable can be fermented: carrots, cauliflower, beans, beetroot, radishes, turnips and chillies. Whole cucumbers are fermented in brine with dill, garlic and a tannin-rich leaf, such as grape or oak, which is traditionally held to keep them crisp. Hot sauces are made by fermenting chillies in brine and then blending them with some of the liquid.`,
    sources: [{ work: "katz" }, { work: "mcgee" }],
    suits: ["brassicas", "leaves", "roots-and-tubers", "chillies-and-their-heat"],
    related: ["why-food-spoils", "quick-pickles", "osmosis", "salt", "brassicas"],
    practice: [
      {
        name: "Sauerkraut with caraway",
        serves: 16,
        shows:
          "The dry-salted ferment in its plainest form: cabbage and 2 per cent salt, its own brine drawn out by osmosis, and a few weeks at a cool room temperature.",
        ingredients: ["1.5 kg green cabbage", "30 g cooking salt", "1 tsp caraway seeds"],
        steps: [
          "Remove the outer leaves of the cabbage and keep one clean leaf aside. Quarter and core the cabbage and slice it finely. Weigh it, and weigh out salt at 2 per cent of its weight, about 30 g for 1.5 kg.",
          "Toss the cabbage with the salt in a large bowl and massage it firmly with your hands for 5 to 10 minutes, until it has softened and a pool of liquid has formed. Mix in the caraway.",
          "Pack the cabbage into a clean 2 l jar a handful at a time, pressing each layer down hard with your fist until liquid rises over it. Pour in the liquid left in the bowl.",
          "Lay the reserved leaf over the surface and weigh it down with a zip-lock bag filled with brine made at 20 g salt to 1 l water, so that the cabbage stays below the liquid. If the cabbage is not covered after a day, add more of the brine.",
          "Cover the jar loosely and leave it in a cool place, ideally 18 to 22 °C, on a plate to catch any overflow. Check it every few days that the cabbage is submerged, skimming off any white film.",
          "Taste it from the end of the first week. When it is as sour as you like, usually after 2 to 4 weeks, remove the weight, seal the jar and refrigerate it. It keeps for several months.",
        ],
      },
      {
        name: "Fermented carrot sticks",
        serves: 8,
        shows:
          "The brine ferment, used for vegetables in pieces that give up too little liquid of their own: the salt is measured against the water instead of the vegetables.",
        ingredients: ["500 g carrots, cut into 1 cm batons", "3 cloves garlic, sliced", "1 tsp dill seeds", "1 l water", "30 g cooking salt"],
        steps: [
          "Dissolve the salt in the water to make a 3 per cent brine.",
          "Pack the carrot batons upright and tightly into a clean 1 l jar, tucking the garlic and dill seeds among them. Leave 3 cm of space at the top.",
          "Pour in brine to cover the carrots by at least 1 cm, and hold them down with a fermenting weight or a small zip-lock bag of the leftover brine.",
          "Cover the jar loosely and leave it in a cool place for 5 to 10 days. The brine will cloud and bubbles will rise when the jar is tapped, both signs that the fermentation is under way.",
          "Taste a baton from day 5. When it is pleasantly sour but still crunchy, seal the jar and refrigerate it. It keeps for 2 to 3 months.",
        ],
      },
      {
        name: "Cut cabbage kimchi",
        serves: 12,
        shows:
          "The Korean method, in which the cabbage is salted heavily and rinsed rather than salted by weight, then fermented briefly with a seasoning paste and finished in the refrigerator.",
        ingredients: [
          "1 wombok, about 1.5 kg, cut into 5 cm pieces",
          "75 g cooking salt",
          "1 tbsp glutinous rice flour",
          "125 ml water",
          "30 g gochugaru",
          "4 cloves garlic, crushed",
          "20 g ginger, finely grated",
          "2 tbsp fish sauce",
          "1 tbsp caster sugar",
          "4 spring onions, cut into 3 cm lengths",
          "1 carrot, cut into thin matchsticks",
        ],
        steps: [
          "Toss the wombok with the salt in a large bowl and leave it for 2 hours, turning it every 30 minutes, until the thick white stems bend without snapping.",
          "Rinse the wombok three times in cold water to remove the surface salt, then drain it in a colander for 20 minutes. Taste a piece: it should be pleasantly salty, like a well-seasoned salad.",
          "While it drains, whisk the rice flour and water in a small saucepan over a medium heat for 2 to 3 minutes, until it thickens to a paste. Let it cool.",
          "Mix the cooled paste with the gochugaru, garlic, ginger, fish sauce and sugar. Wearing gloves, toss the wombok, spring onions and carrot thoroughly in the paste.",
          "Pack the kimchi tightly into a clean 2 l jar, pressing it down to remove air pockets and leaving 3 cm of space at the top. Cover it loosely.",
          "Leave it at room temperature for 1 to 2 days, pressing it down once a day, until it tastes tangy and bubbles appear. Then seal it and refrigerate it, where it goes on souring slowly for weeks.",
        ],
      },
    ],
  },
  {
    slug: "curing",
    kind: "technique",
    name: "Curing",
    summary: "Preserving and flavouring meat and fish with salt, usually with sugar and often with nitrite, as for gravlax and bacon.",
    body: `Curing is the treatment of meat or fish with salt, so that it is preserved, seasoned and firmed. The cure usually includes sugar and, for most meats, a small quantity of sodium nitrite. Hams, bacon, corned beef, salt cod, prosciutto, salami and gravlax are all cured foods. Some are cooked afterwards, some smoked, and some dried for months; the curing itself is the common first step.

## How it works

Salt draws water from the surface of the meat by osmosis and then diffuses into it, lowering its water activity so that bacteria cannot readily grow. Within the meat it dissolves part of the muscle protein, and the cured meat becomes firm, dense and translucent rather than soft. Sugar softens the harshness of the salt, adds flavour and feeds the bacteria that develop flavour in long-cured products. Spices and herbs are added for flavour alone.

*Nitrite*, added as sodium nitrite in a curing salt, does several things salt cannot. It strongly inhibits *Clostridium botulinum*, which matters in sausages and in hams, where the interior of the meat is without oxygen. It reacts with the meat's myoglobin to form the stable pink of ham and bacon, which survives cooking. And it gives cured meat its characteristic flavour and slows the oxidation of its fat. Nitrate, an older curing agent, works only after bacteria in the meat convert it to nitrite, and is used now mainly in long dry cures.

Nitrite is toxic in more than small amounts, and it is always used as a prepared curing salt, never as the pure chemical. In Australia it is sold under names such as curing salt, Prague powder and pink salt, the last from the pink dye added so that it cannot be mistaken for table salt. The common form, often labelled No. 1, is ordinary salt containing 6.25 per cent sodium nitrite; a form labelled No. 2 also contains nitrate and is meant for long-cured products such as salami and prosciutto. A typical dose of No. 1 is about 2.5 grams per kilogram of meat, but the manufacturer's directions should be followed exactly.

## Dry cures, brine cures and equilibrium cures

In a *dry cure* the salt mixture is rubbed onto the meat, which then sits in the refrigerator while the salt penetrates; bacon and prosciutto are made this way. In a *brine cure* or *wet cure*, the meat is submerged in a salt solution, as for corned beef and most hams. Traditional dry cures use more salt than the meat finally absorbs, and the meat is rinsed when it is judged ready. A modern home practice, the *equilibrium cure*, weighs out exactly the salt the finished meat should contain, commonly 2.5 to 3 per cent of its weight for bacon, so that the meat can be left in its cure for longer without becoming too salty.

## A short history

Salting meat is older than writing, and the Roman statesman Cato the Elder, in his treatise on farming in the second century BC, gave directions for salting hams that would serve today. Saltpetre, potassium nitrate, was being added to cures by the late Middle Ages for the red colour it gave, though no one knew how it worked until German chemists showed, around 1900, that bacteria in the meat convert the nitrate to nitrite and that nitrite does the work. Cures based on nitrite directly followed. Gravlax takes its name from the Swedish *grav*, grave, and *lax*, salmon: medieval Scandinavian fishermen salted their catch and buried it in the sand to ferment lightly. The modern gravlax, cured with salt, sugar and dill in a cool place for a few days, keeps the name and not the burial.

In Australia, the baked Christmas ham is the cured meat of the year, and the usual bacon is the *middle rasher*, cut from the loin and the belly in one piece, so that each rasher has a round of lean eye and a tail of streaky. Short-cut bacon is the eye alone.

## Buying

Pork belly for bacon is bought from a butcher as a single piece of even thickness, 3 to 4 cm, without the ribs. A piece with the skin on gives a rind that crisps when the bacon is fried; with the skin off, the belly takes the cure faster and slices more easily. A thick, square piece from the centre of the belly cures more evenly than a tapering end.

Salmon for gravlax in Australia is usually farmed Atlantic salmon from Tasmania; ocean trout serves equally well. A thick piece from the middle of the side, skin on and pin-boned, cures evenly. Because gravlax is eaten raw, the fish should be bought from a fishmonger who sells it for raw eating, and should have been frozen as described below. Curing salt is sold by butchers' suppliers and specialist food shops, labelled with its nitrite content.

## The gear

The one essential is accurate weighing. A kitchen scale reading in whole grams is adequate for salt and sugar, but curing salt is used in quantities of a few grams, where a gram either way is a large error; a small digital scale reading to 0.1 g, of the kind sold for jewellery or coffee, weighs it properly and is useful for spices, yeast and gelatine as well. Zip-lock bags or a close-fitting glass or plastic container hold the meat in its cure, since the cure is corrosive to aluminium and bare iron. A wire rack over a tray lets the cured meat dry in the refrigerator. A long, thin, flexible slicing knife cuts gravlax into thin slices. A smoker is optional, since bacon can be finished in a low oven.

## Method for bacon

1. Trim a piece of pork belly, skin on or off, and weigh it.
2. For each kilogram of pork, mix about 25 grams of salt, 2.5 grams of curing salt No. 1 (or as its maker directs) and 10 to 20 grams of brown sugar, with pepper or other aromatics as wanted.
3. Rub the mixture evenly over every surface of the belly, and seal it in a zip-lock bag or a close-fitting container.
4. Refrigerate it for seven to ten days, turning it every day or two and redistributing the liquid that forms. A thicker piece needs the longer time.
5. When the meat is firm throughout, rinse it, pat it dry and leave it uncovered on a rack in the refrigerator overnight to dry the surface.
6. Smoke it or roast it at a low temperature, around 90 to 100 °C, until the centre reaches about 65 °C, then chill it. It is then sliced and cooked as bacon.

## Gravlax

Gravlax is Scandinavian cured salmon. A side of very fresh salmon is covered with a mixture of salt and sugar, in roughly equal weights or with rather more sugar than salt, and a generous layer of chopped dill, then wrapped, weighted and refrigerated for two to three days, turned daily. The cure firms and seasons the fish and draws out liquid; it is then scraped clean and sliced thinly. Gravlax is not cooked, and salt and sugar at this strength do not reliably kill parasites. Freezing does: the United States Food and Drug Administration specifies at least seven days at −20 °C or below for fish to be eaten raw, and European rules at least 24 hours at −20 °C. A domestic freezer at −18 °C is a little warmer than either, so salmon for gravlax is best bought already frozen by a supplier who sells it for raw eating, or frozen at home for at least a week before curing. Freezing does not kill bacteria. FSANZ's advice on *Listeria* lists raw and cold-smoked seafood among the foods that pregnant women, older people and people with weakened immune systems should avoid, and gravlax belongs with them.

## Judging the cure

Cured meat is ready when it is firm throughout, with no soft, raw-feeling patch at the centre of the thickest part. A small piece cut from the middle and fried shows whether the seasoning is right; if it is too salty, the whole piece may be soaked in cold water for an hour or two.

## Faults and safety

Meat that turns slimy or smells sour or putrid during curing has spoiled, usually because the cure was uneven or the refrigerator too warm, and should be thrown away. Curing at home should always be done in the refrigerator, at 5 °C or below, until the salt has penetrated the meat. Long dry-cured products such as prosciutto and salami, which are eaten raw after months of drying at controlled temperature and humidity, carry real risks when made without experience and proper equipment, and lie beyond the scope of this entry.`,
    sources: [{ work: "river-cottage" }, { work: "mcgee", where: "Chapter 3, Meat" }, { work: "modernist" }, { work: "fsanz" }],
    suits: ["pork", "fish"],
    related: ["cured-meats", "brining-and-dry-brining", "smoking", "why-food-spoils", "salt", "osmosis", "drying"],
    practice: [
      {
        name: "Gravlax with mustard and dill sauce",
        serves: 8,
        shows:
          "A short cure with salt and sugar in roughly equal weights, which firms and seasons raw fish in two days without cooking it, and the freezing that makes it safe to eat raw.",
        ingredients: [
          "600 g salmon fillet, skin on and pin-boned",
          "40 g cooking salt",
          "40 g caster sugar",
          "1 tsp white peppercorns, crushed",
          "1 bunch dill, chopped",
          "2 tbsp Dijon mustard",
          "1 tbsp caster sugar, extra",
          "1 tbsp white wine vinegar",
          "80 ml vegetable oil",
          "2 tbsp chopped dill, extra",
        ],
        steps: [
          "Use salmon bought for eating raw that has been frozen, or freeze it yourself at −18 °C or colder for at least a week, then thaw it overnight in the refrigerator.",
          "Mix the salt, sugar and peppercorns. Lay the salmon skin side down in a glass or ceramic dish just large enough to hold it, rub the cure evenly over the flesh, and cover it with the dill.",
          "Cover the dish closely with plastic wrap, set a plate on top and weigh it down with a few tins. Refrigerate for 48 hours, turning the fillet and basting it with the liquid that forms every 12 hours.",
          "When the flesh is firm and darker throughout, scrape off the cure and dill and pat the fillet dry.",
          "For the sauce, whisk the mustard, extra sugar and vinegar, then whisk in the oil in a thin stream until it thickens. Stir in the extra dill.",
          "Slice the gravlax thinly on the diagonal, leaving the skin behind, and serve it with the sauce. Keep it wrapped in the refrigerator and eat it within 4 days. It is not suitable for pregnant women, older people or anyone with a weakened immune system.",
        ],
      },
      {
        name: "Home-cured bacon",
        serves: 16,
        shows:
          "An equilibrium dry cure with nitrite, weighed against the meat so that it can stay in the cure a week without growing too salty, then dried and cooked gently to set it.",
        ingredients: [
          "2 kg pork belly, skin off",
          "50 g cooking salt",
          "5 g curing salt No. 1",
          "30 g brown sugar",
          "1 tbsp black pepper, coarsely ground",
          "2 bay leaves, crumbled",
        ],
        steps: [
          "Weigh the belly and adjust the cure to it: 25 g cooking salt, 2.5 g curing salt No. 1 and 15 g brown sugar for each kilogram. Weigh the curing salt on a scale that reads to 0.1 g.",
          "Mix the salts, sugar, pepper and bay thoroughly, so that the curing salt is evenly distributed. Rub the mixture over every surface of the belly.",
          "Seal the belly in a large zip-lock bag with as much air pressed out as possible and lay it flat in the refrigerator at 5 °C or below.",
          "Cure it for 7 to 10 days, turning the bag and rubbing the liquid back over the meat every day or two, until the belly is firm throughout, including the thickest part.",
          "Rinse the belly under cold water, pat it dry and leave it uncovered on a rack over a tray in the refrigerator overnight, until the surface feels tacky.",
          "Heat the oven to 100 °C (80 °C fan). Roast the belly on the rack for 2 to 3 hours, until a thermometer in the thickest part reads 65 °C.",
          "Cool it, wrap it and chill it overnight, which makes it easier to slice. Slice it thinly and fry it as bacon. It keeps for 2 weeks in the refrigerator, or 3 months frozen.",
        ],
      },
    ],
  },
  {
    slug: "jam-and-pectin",
    kind: "technique",
    name: "Jam and pectin",
    summary: "Preserving fruit by boiling it with sugar until its pectin sets into a gel, and how to judge the set and store the jam.",
    body: `Jam is fruit cooked with sugar until enough water has evaporated for the mixture to set into a soft gel when it cools. The gel is formed by *pectin*, a carbohydrate found in the cell walls of fruit, with sugar and acid both necessary to its forming. Marmalade is a jam of citrus fruit with its peel; jelly is made from strained fruit juice alone; conserves contain larger pieces of fruit in a looser set.

## How pectin sets

Pectin molecules are long chains that, in fruit, help bind the cell walls together. Cooking frees them into the juice. In water the chains carry negative charges and are surrounded by water molecules, which keep them apart. A set requires them to come together into a network, and two conditions bring this about. Acid, at a pH of about 2.8 to 3.4, neutralises the charges on the chains. Sugar, at a high concentration, takes up the water that would otherwise surround them. With both present, and with enough pectin, the chains bond to each other at many points as the jam cools, trapping the syrup in a gel.

The classical proportions follow from this chemistry. A jam set with natural pectin needs about 60 to 65 per cent sugar in the finished product, which in practice means roughly equal weights of fruit and sugar for most fruit, and it needs acidity, supplied by lemon juice when the fruit is low in acid. The sugar also preserves the jam, by lowering its water activity below what most microbes need.

## Fruit and its pectin

Fruit differs widely in both pectin and acid, and under-ripe fruit has more pectin than ripe fruit. Quinces, cooking apples, crabapples, citrus peel, redcurrants, blackcurrants, gooseberries and sour plums such as damsons are high in pectin and set readily. Apricots, raspberries, blackberries and sweeter plums are moderate. Strawberries, cherries, pears, peaches, figs and rhubarb are low, and need added pectin, a high-pectin fruit cooked with them, or a long boil and a soft set. Commercial pectin, made from apple or citrus, is sold as a powder; *jam setting sugar* is sugar with pectin and citric acid already added. Following the directions on either product is necessary, since they are formulated for particular boiling times.

## A short history

Fruit was preserved in honey in the ancient world, and boiled with sugar wherever sugar could be had, but sugar was a luxury in Europe until the plantations of the Caribbean made it cheap, and jam as an everyday food belongs largely to the nineteenth century. The word marmalade comes from the Portuguese *marmelada*, a stiff paste of quinces, *marmelos*, which was imported into England in the fifteenth and sixteenth centuries; the name passed later to the bitter orange preserve that now has it in English. The French *confiture* and the Italian *marmellata* name the same family.

Jam became an Australian industry in Tasmania, where cool-climate berries, apricots and other fruit grew well. Henry Jones built the IXL jam company in Hobart in the late nineteenth century, and Tasmanian jam was sold across the country and abroad. At home, jam-making was kept up through the twentieth century by the Country Women's Association, whose branches still make jam for sale and whose members judge it at agricultural shows, where a jar is marked for its set, its clarity, its colour and its flavour.

## Buying fruit

Fruit for jam is bought or picked in season, when it is plentiful and cheapest: apricots from December to January, berries through summer, plums from January to March, figs from late summer, and quinces from March to May. Seville oranges, the bitter oranges for marmalade, have a short season in winter and are sold by a few growers and greengrocers. The best jam fruit is just ripe, with flavour fully developed; a quarter or so of slightly under-ripe fruit adds pectin and acid. Over-ripe fruit has lost pectin and sets poorly, and bruised or mouldy fruit carries spoilage organisms into the jar and is discarded. A kilogram of fruit with its weight of sugar makes about four 300 ml jars of jam.

## The pan and the jars

A preserving pan, also called a maslin pan, is wide, heavy and flared, wider at the top than the base, so that the jam has a large surface from which to evaporate and room to rise as it boils. A wide pan shortens the boil, which keeps the jam's flavour and colour fresh. Stainless steel with a thick base is the usual material; aluminium reacts with acid fruit. A preserving pan is also a good pan for chutney and for stock, which is the case for buying one; without one, the widest heavy-based saucepan or stockpot in the kitchen serves, filled no more than a third full, since jam rises sharply when it boils.

A probe thermometer shows when the jam approaches setting point, and is used as well for oil, sugar work and meat. A jam funnel, which sits in the mouth of a jar, keeps the rims clean, and a heatproof jug or ladle fills the jars. Jars of any size can be used if they are sound and their lids seal; lids with a plastic or lacquered lining resist corrosion from the fruit acid.

## Method

1. Put two or three saucers in the freezer for the wrinkle test.
2. Wash jars and lids in hot soapy water and rinse them. Sterilise them by heating them in an oven at about 120 °C for 15 to 20 minutes, or by boiling them for 10 minutes, and keep them hot until filled.
3. Prepare the fruit, removing stones and stems and cutting large fruit into pieces. Simmer firm fruit with a little water until it is soft, which releases its pectin; soft berries need no water.
4. Add the sugar, and lemon juice for low-acid fruit, and stir over low heat until the sugar has completely dissolved. Undissolved crystals can later cause the jam to crystallise.
5. Raise the heat and boil the jam hard, stirring often enough to prevent sticking, until it reaches setting point. A wide pan evaporates water quickly and shortens the boil, which keeps the flavour and colour fresher.
6. Take the pan off the heat while testing. When the set is right, skim off any scum.
7. For jam with whole fruit or peel, leave it to stand for about ten minutes so that it thickens slightly and the fruit does not float.
8. Ladle the hot jam into the hot jars, leaving a gap of about 1 cm at the top, and seal them immediately.

## Judging the set

Setting point is the concentration of sugar at which a jam with sufficient pectin and acid will gel, and it corresponds to a boiling temperature. At sea level a jam reaches it at about 104 to 105 °C, roughly 4 to 5 °C above the boiling point of water, as the evaporation of water raises the concentration of sugar. A thermometer gives a useful guide, but because the set depends on pectin and acid as well, cooks confirm it by a physical test.

In the *wrinkle test*, a teaspoon of jam is put on a chilled saucer and left for a minute, then pushed with a finger. If its surface wrinkles and it does not run back together, the jam has set. In the *flake test*, a wooden spoon is dipped in the jam and held up; jam at setting point no longer runs off in drops but gathers at the edge and falls in a sheet or flake. If the jam is not ready, it is boiled for another two or three minutes and tested again.

## Faults and their causes

Jam that will not set has too little pectin or acid, or was not boiled long enough; it can be reboiled, with lemon juice or pectin added. Jam that is stiff, dark and tastes of caramel has been boiled too long. Crystallised jam has too much sugar relative to its acid, or contained undissolved sugar. Fruit that floats was not left to stand before potting. Mould on the surface of stored jam is a sign that the jar was not sterile, the seal failed, or the jam contained too little sugar; mouldy jam should be thrown away rather than scraped.

## Storage

Jam made with the full proportion of sugar and sealed hot in sterilised jars keeps for a year or more in a cool, dark cupboard. Once opened it is kept in the refrigerator. Reduced-sugar jams and those set with special low-sugar pectins rely less on sugar to preserve them and should be refrigerated, or processed in a boiling-water bath according to a tested recipe.`,
    sources: [{ work: "mcgee" }, { work: "alexander" }],
    suits: ["stone-fruit", "berries", "citrus", "apples-and-pears"],
    related: ["gels-and-thickening", "sugar", "fruit", "why-food-spoils", "thermometers", "bottling-and-canning", "chutneys-and-relishes"],
    practice: [
      {
        name: "Apricot jam",
        serves: 40,
        shows:
          "A jam of moderate pectin set by the classical proportions: equal weights of fruit and sugar, lemon juice for acid, and a hard boil to setting point judged by the wrinkle test.",
        ingredients: ["1 kg apricots, halved and stoned", "125 ml water", "1 kg white sugar", "60 ml lemon juice"],
        steps: [
          "Put three saucers in the freezer. Wash four 300 ml jars and their lids, and sterilise them in a 120 °C (100 °C fan) oven for 15 to 20 minutes. Keep them hot.",
          "Cut the apricot halves in two. Simmer them with the water in a wide, heavy pan for 10 to 15 minutes, stirring now and then, until they are soft.",
          "Add the sugar and lemon juice and stir over a low heat until every crystal of sugar has dissolved.",
          "Raise the heat and boil the jam hard, stirring often, for 15 to 20 minutes. Start testing when it reaches about 104 °C or when the bubbles become slower and glossier: take the pan off the heat, put a teaspoon of jam on a cold saucer, wait a minute and push it with a finger. It is set when the surface wrinkles.",
          "Skim off any scum and let the jam stand for 5 minutes, so that the fruit is held evenly through it.",
          "Ladle the jam into the hot jars, leaving 1 cm of headspace, and seal them at once. It makes about 1.6 kg and keeps for a year in a cool, dark cupboard; refrigerate a jar once it is open.",
        ],
      },
      {
        name: "Quince jelly",
        serves: 30,
        shows:
          "The other end of the range: a fruit so high in pectin that its strained juice alone sets firm and clear, and the slow, undisturbed straining that keeps a jelly bright.",
        ingredients: ["1.5 kg quinces, washed", "2 l water", "1 kg white sugar", "60 ml lemon juice"],
        steps: [
          "Rub the down off the quinces and chop them into small pieces, skin, core and seeds included, since these hold much of the pectin.",
          "Simmer them with the water in a covered pan for 1 to 1½ hours, until they are soft and pink.",
          "Tip them into a jelly bag or a colander lined with a double layer of damp muslin, set over a bowl, and leave them to drip overnight. Do not squeeze the bag, which clouds the jelly.",
          "Put three saucers in the freezer, and sterilise five 200 ml jars and their lids in a 120 °C (100 °C fan) oven for 15 to 20 minutes.",
          "Measure the juice. Weigh out 800 g sugar for each litre; keep any left over for another use. Heat the juice, sugar and lemon juice in a wide pan, stirring until the sugar has dissolved.",
          "Boil hard without stirring for 10 to 20 minutes, until the jelly reaches setting point by the wrinkle test, skimming as it boils. It deepens from pink to a clear amber-red.",
          "Pour it at once into the hot jars and seal them. It keeps for a year in a cool, dark cupboard, and is eaten with cheese and roast meats.",
        ],
      },
    ],
  },
  {
    slug: "preserved-lemons",
    kind: "technique",
    name: "Preserved lemons",
    summary: "Lemons packed in salt and their own juice for several weeks, until the peel is soft, mellow and used as a seasoning.",
    body: `Preserved lemons are lemons cured in salt and lemon juice until their peel becomes soft, translucent and mellow. They are a staple of Moroccan cooking, where they season tagines of chicken and olives, salads and grain dishes, and they are made in much of North Africa and the Middle East. The salt and acid preserve the fruit, while a slow change in the peel over several weeks removes its bitterness and sharpness and brings out a perfumed, rounded flavour unlike that of fresh lemon.

## How it works

The lemons are cut open and packed with a large quantity of salt, which draws out their juice by osmosis. With added lemon juice, this forms a brine that is both very salty and very acidic, and few microbes can grow in it. Over the following weeks the salt penetrates the peel and the pith, and the peel softens as its pectin is broken down and its cells collapse. Some fermentation by salt-tolerant bacteria and yeasts usually occurs as well, contributing to the change in flavour, and the brine often becomes cloudy and slightly thick.

## A short history

Salting citrus is practised around the Mediterranean and across South Asia, but the preserved lemon is above all a Moroccan food, where it is made in every household and sold loose from barrels in the markets, and where its flavour defines dishes such as chicken with preserved lemon and olives. Tunisian and Algerian cooks use it in the same way. The Indian lime pickle is a relative made by a different route, the salted fruit later dressed with oil, chilli and spices. Preserved lemons came into English-language cookery in the second half of the twentieth century through writers on the food of North Africa and the Middle East, and by the 1990s they were made widely in Australia, where a backyard lemon tree gives more fruit in winter than a household can use fresh.

## Choosing lemons

Thin-skinned lemons with plenty of juice make the best preserved lemons. Meyer lemons, a cross between a lemon and a mandarin or orange, give a softer, more fragrant result; Eureka and Lisbon lemons, the common Australian varieties, give a sharper one. Since the peel is the part eaten, unwaxed and preferably organically grown or home-grown fruit is chosen, and it is scrubbed well. Lemons are plentiful and cheapest in Australia through winter and early spring.

## The jar

Nothing is needed beyond a wide-mouthed glass jar of about 1 litre, which holds six to eight lemons, with a lid that will not corrode, and a wooden spoon or the end of a rolling pin to press the lemons down. A jar with a mouth wide enough to take a whole lemon makes packing easier and lets the lemons be lifted out without breaking them. Clip-top jars with a rubber seal suit them well.

## Method

1. Wash a wide-mouthed jar and its lid in hot soapy water, rinse them, and sterilise them by heating in an oven at about 120 °C for 15 to 20 minutes or boiling for 10 minutes. A non-metal lid, or one lined with plastic, resists corrosion from the salt and acid.
2. Scrub the lemons and dry them. Trim the stem end.
3. Cut each lemon lengthwise into quarters, leaving the quarters joined at the base, so that the lemon opens like a flower.
4. Pack about a tablespoon of salt into the centre of each lemon, then close it. Cooking salt or another coarse salt without additives is usual; in total, the salt is commonly about a quarter of the weight of the lemons, though recipes vary.
5. Put a layer of salt in the base of the jar and pack the lemons in tightly, pressing them down so that they release their juice. Bay leaves, cinnamon, coriander seed or peppercorns may be added between them.
6. Pour in freshly squeezed lemon juice to cover the lemons completely, and weigh them down if they float.
7. Seal the jar and leave it at cool room temperature for three to four weeks, turning or shaking it every day or two to redistribute the salt, and adding more juice if the lemons are exposed.
8. When the peel is soft throughout and has lost its raw bitterness, move the jar to the refrigerator.

## Using them

Before use, a lemon is rinsed to remove surface salt. The pulp is usually scraped out and discarded, or used sparingly, as it is very salty; the peel is sliced or chopped finely. It is stirred into braises and tagines towards the end of cooking, added to dressings, couscous, roast vegetables and salsas, or chopped through butter for fish. Because it carries a great deal of salt, the seasoning of a dish to which it is added should be adjusted accordingly.

## Judging and storing

Preserved lemons are ready when the peel can be cut easily and its pith is translucent rather than white. Kept in the refrigerator in their brine, they last for a year or more and continue slowly to soften. A white film on the surface of the brine is usually a harmless yeast and can be wiped away. Fuzzy mould, a soft or slimy texture or a putrid smell means the jar has spoiled, usually because lemons were left above the brine, and it should be thrown away.

## Variations

A quick version, made in a few days, uses lemons sliced thinly and layered with salt, or cut lemons simmered in salted water until soft; neither has quite the depth of the slow method. Limes can be preserved in the same way, and in South Asian cooking lemons and limes are also preserved with chilli, oil and spices in pickles of quite different character.`,
    sources: [{ work: "alexander" }],
    suits: ["citrus"],
    related: ["citrus", "lemon", "lacto-fermentation", "salt", "why-food-spoils", "zest"],
    practice: [
      {
        name: "Preserved lemons",
        serves: 16,
        shows:
          "The slow method as the entry describes it: salt and juice drawing the lemons into their own brine, and a month in which the peel softens and loses its bitterness.",
        ingredients: ["8 lemons, scrubbed", "250 g cooking salt", "250 ml lemon juice", "2 bay leaves", "1 tsp coriander seeds", "1 cinnamon stick"],
        steps: [
          "Sterilise a 1 l wide-mouthed jar and its lid in a 120 °C (100 °C fan) oven for 15 to 20 minutes, and let it cool.",
          "Trim the stem end of each lemon. Cut each lemon lengthwise into quarters, stopping 1 cm from the base so that the quarters stay joined.",
          "Sprinkle 2 tbsp salt into the base of the jar. Open each lemon, pack about 1 tbsp salt into it, close it and press it into the jar, squashing it so that it releases its juice. Tuck the bay, coriander and cinnamon between the lemons and scatter the remaining salt over them.",
          "Pour in lemon juice to cover the lemons completely. If they float, weigh them down with a small zip-lock bag of water.",
          "Seal the jar and leave it at a cool room temperature for 3 to 4 weeks, turning it upside down every day or two. Top up with juice if any lemon is exposed.",
          "When the peel is soft and its pith translucent, move the jar to the refrigerator, where it keeps for a year.",
        ],
      },
      {
        name: "Chicken with preserved lemon and green olives",
        serves: 4,
        shows:
          "Preserved lemon at work in the dish that made it known, stirred in late so that its perfume survives, and the seasoning held back to allow for its salt.",
        ingredients: [
          "8 chicken thigh cutlets, bone in and skin on",
          "1 brown onion, grated",
          "3 cloves garlic, crushed",
          "1 tsp ground ginger",
          "1 tsp ground cumin",
          "½ tsp ground turmeric",
          "1 pinch saffron threads",
          "2 tbsp olive oil",
          "250 ml chicken stock",
          "1 preserved lemon",
          "100 g green olives",
          "2 tbsp chopped coriander",
          "2 tbsp chopped flat-leaf parsley",
        ],
        steps: [
          "Mix the onion, garlic, ginger, cumin, turmeric and saffron with half the oil, and rub it over the chicken. Leave it for 1 hour in the refrigerator, or overnight.",
          "Heat the remaining oil in a wide, heavy pan with a lid over a medium heat. Brown the chicken skin side down for 5 minutes, then turn it and add the onion mixture left in the bowl and the stock.",
          "Cover the pan and simmer gently for 35 to 40 minutes, turning the chicken once, until a thermometer at the bone reads 75 °C and the meat is tender.",
          "Meanwhile rinse the preserved lemon, scrape out and discard the pulp, and cut the peel into thin strips.",
          "Add the lemon peel and the olives and simmer, uncovered, for 10 minutes, until the sauce has reduced and thickened slightly.",
          "Taste the sauce before adding any salt, since the lemon and olives bring plenty. Scatter the coriander and parsley over it and serve it with couscous or bread.",
        ],
      },
    ],
  },
  {
    slug: "freezing",
    kind: "essay",
    name: "Freezing",
    summary: "What freezing does to food, which foods freeze well, how to pack them, and how long they keep at their best.",
    body: `Freezing is the most convenient way of keeping food for months with little change in its flavour or nutritional value. It works by turning the water in the food to ice, which halts the growth of microbes and slows chemical reactions almost to nothing. It is not without its effects, however, and the cook who understands what happens as food freezes, sits in the freezer and thaws can freeze with much better results.

## What freezing does

Most food is largely water, held within and between its cells together with dissolved salts, sugars and proteins. As food is cooled below 0 °C, the water begins to crystallise. Because of the dissolved substances, it does not all freeze at once: as some of the water becomes ice, the remaining liquid becomes more concentrated and its freezing point falls further. At −18 °C, the standard temperature of a domestic freezer, almost all the water in most foods is frozen.

Microbes cannot grow without liquid water, so at −18 °C none multiply. Few are killed, however, and those that survive resume growth when the food thaws; freezing preserves food in whatever state of contamination it was in when it went into the freezer. Parasites in fish are killed by sufficiently long, cold freezing, as described in the entry on curing under gravlax. Enzymes and the oxidation of fats are greatly slowed at −18 °C, but not stopped, and it is these slow processes, rather than microbes, that limit how long food keeps its quality in the freezer.

## Ice crystals and texture

The principal damage that freezing does to food is mechanical. Ice crystals grow as the food freezes, and as they grow they pierce and tear the cell walls of plants and the membranes of animal cells. When the food thaws, the water released from the crystals cannot be reabsorbed by the damaged cells and runs out as *drip*, taking flavour and soluble nutrients with it, and the food is softer than it was.

The size of the crystals depends on the rate of freezing. When food freezes slowly, relatively few crystals form, and they grow large, drawing water out of the cells and causing much damage. When it freezes fast, many small crystals form throughout the tissue, and the damage is less. Commercial blast freezers freeze food in minutes for this reason. At home, freezing is faster when food is in thin, flat packages rather than deep blocks, when it is laid out in a single layer on a tray before being packed, when it goes into the freezer already chilled, and when the freezer is not crowded with other warm food.

The size of crystals can also increase in storage. Each time a freezer's temperature rises and falls, as it does when the door is opened or during an automatic defrost cycle, small crystals melt a little and larger ones grow at their expense. Food stored for a long time, or in a freezer whose temperature fluctuates, therefore deteriorates in texture even if it was frozen fast.

## A short history

For most of history, cold could be had only where nature supplied it. Ice and snow were cut in winter and stored in insulated ice houses, and in the nineteenth century natural ice from New England was shipped across the world, as far as India. Mechanical refrigeration followed. In the 1850s James Harrison, a newspaper proprietor in Geelong, built one of the first practical ice-making machines, using the evaporation of ether under compression, and Australia's distance from its markets made it a leader in the use of cold for food: in 1879 and 1880 the *Strathleven* carried a cargo of frozen beef and mutton from Sydney and Melbourne to London, the first successful shipment of its kind from Australia.

Frozen food for the household came from the work of Clarence Birdseye, an American who had seen in Labrador that fish frozen almost instantly in the bitter wind tasted fresh months later, while fish frozen slowly did not. In the 1920s he developed machines that froze packaged food quickly between refrigerated plates, and quick-frozen vegetables, fish and fruit followed, sold to households as home freezers became common after the Second World War.

## What freezes well

Foods whose texture depends on intact, crisp cells freeze poorly, since freezing destroys exactly what gives them their character. Lettuce and other salad leaves, cucumbers, celery, radishes and raw tomatoes become limp and watery, although tomatoes and celery frozen for later cooking are perfectly usable. Raw potatoes darken and become mealy. Hard-boiled egg whites turn rubbery. Emulsions such as mayonnaise, and sauces thickened with egg yolk, separate. Custards, yoghurt and soft cheeses become grainy. Cream with a high fat content freezes reasonably well, but single cream and milk may separate slightly on thawing. Sauces thickened with flour freeze adequately but may weep; those thickened with cornflour often turn spongy.

Foods that freeze well include raw and cooked meat and poultry, fish, bread and other baked goods, most cooked stews, braises, soups and stocks, cooked grains and legumes, butter, hard cheese for cooking, pastry and doughs, and blanched vegetables. Fruit that is to be cooked, or eaten half-frozen, freezes well; berries frozen in a single layer on a tray stay separate. Herbs lose their texture but keep much of their flavour, and are conveniently frozen chopped in oil or water in ice-cube trays.

Most vegetables are blanched before freezing: dropped into boiling water for one to a few minutes according to size, then cooled quickly in iced water and drained. Blanching inactivates the enzymes that would otherwise slowly destroy their colour, flavour and vitamins in the freezer. Commercial frozen peas, beans and corn are blanched in the same way.

## Packing and freezer burn

*Freezer burn* is the dry, discoloured, leathery patches that develop on food exposed to air in the freezer. It is caused by *sublimation*, the direct passage of water from ice to vapour without melting, which goes on slowly even at −18 °C wherever the surface of the food is in contact with air. The surface dries out, its proteins become tough, and its fats, now exposed, oxidise and become rancid. Freezer-burnt food is safe to eat, but the affected parts are dry and stale-tasting and are best cut away.

The remedy is packing that excludes air and does not let moisture pass. Heavy freezer bags with the air pressed out, vacuum-sealed bags and rigid containers filled close to the top all work well. Water expands by about a tenth as it freezes, so containers of soup or stock need a little headspace or they may crack. Food wrapped only in the butcher's paper or the supermarket's tray and film suffers freezer burn quickly. Each package should be labelled with its contents and the date, since frozen food is hard to identify and easy to forget.

## The freezer and its gear

A freezer should hold −18 °C or below, and a cheap freezer thermometer, left on a shelf, shows whether it does; the freezer's control dial is a setting, not a measurement. A chest freezer holds its cold better than an upright one when opened, since cold air sinks and stays in the chest, and its temperature fluctuates less, which keeps ice crystals small. A freezer that is reasonably full holds its temperature better than an empty one, but one crammed with warm food freezes it slowly, so large batches are frozen a few packages at a time.

Heavy freezer bags, which can be frozen flat and stacked like files, and rigid containers in a few sizes are all most kitchens need, with a marker for labelling. A metal oven tray freezes food spread on it quickly, since metal conducts heat away far faster than air. A vacuum sealer excludes air better than any bag pressed by hand and prevents freezer burn for longest; it earns its place in a household that freezes a great deal or cooks sous vide, where the same bags serve, but not otherwise.

## Storage times

Food held continuously at −18 °C or below stays safe indefinitely, since no microbes can grow in it. The times usually given for frozen storage therefore concern quality, not safety. They are approximate, and they depend on how well the food was packed and how steady the freezer is. As a general guide, fatty fish such as salmon and mackerel, and cured or smoked meats such as bacon and ham, are at their best for one to three months, since their fats oxidise readily; minced meat, sausages, cooked dishes, soups and stocks for two to four months; lean fish and chops and steaks for three to six months; whole poultry and large joints of beef and lamb for six to twelve months; and blanched vegetables and fruit for eight to twelve months. Pork, which has more unsaturated fat than beef or lamb, keeps its quality for rather less time than they do.

## Refreezing

Food that has thawed in the refrigerator, and has stayed at 5 °C or below, has not been in conditions that allow significant microbial growth, and the United States Department of Agriculture regards it as safe to refreeze, though each freezing and thawing further damages its texture. Food that has thawed at room temperature, or has been above 5 °C for some time, should be cooked promptly and not refrozen raw. Raw food that has been thawed and then cooked can be frozen again as a cooked dish. FSANZ's consumer guidance takes the stricter line: its advice for power failures is that frozen food which has thawed should not be refrozen, and a household that wants a single rule can follow it. Thawing itself is described in the entry on thawing.`,
    sources: [{ work: "mcgee" }, { work: "modernist" }, { work: "fsanz" }],
    related: ["thawing", "why-food-spoils", "blanch", "cooling-and-storing-leftovers", "water-in-cooking"],
    practice: [
      {
        name: "Blanched and frozen green beans",
        serves: 8,
        shows:
          "Blanching to stop the enzymes that would spoil a vegetable in the freezer, then freezing fast in a single layer so that the crystals stay small and the beans stay separate.",
        ingredients: ["1 kg green beans, trimmed", "4 l water", "1 tbsp salt", "ice, for the cold bath"],
        steps: [
          "Bring the water and salt to a rolling boil in a large pot. Fill a large bowl with cold water and plenty of ice, and line two oven trays with baking paper.",
          "Blanch the beans in two batches of 500 g, so that the water returns to the boil within a minute. Boil each batch for 2 to 3 minutes from the time the water returns to the boil, until the beans are bright green and only slightly tender.",
          "Lift the beans straight into the iced water and leave them for as long as they were boiled, until cold through. Drain them and dry them well on clean tea towels.",
          "Spread the beans in a single layer on the trays, not touching, and freeze them for about 2 hours, until hard.",
          "Pack them into freezer bags, press out the air, label and date them, and return them to the freezer. They keep their quality for 8 to 12 months, and are cooked from frozen.",
        ],
      },
      {
        name: "Beef ragù for the freezer",
        serves: 8,
        shows:
          "A cooked dish made to be frozen: cooled quickly through the danger zone, packed flat and airtight, and labelled, so that it keeps its quality for months and thaws evenly.",
        ingredients: [
          "2 tbsp olive oil",
          "1 brown onion, finely diced",
          "1 carrot, finely diced",
          "1 stick celery, finely diced",
          "3 cloves garlic, crushed",
          "1 kg beef mince",
          "2 tbsp tomato paste",
          "250 ml red wine",
          "800 g tinned crushed tomatoes",
          "250 ml beef stock",
          "2 bay leaves",
          "salt, to taste",
        ],
        steps: [
          "Heat the oil in a large heavy pot over a medium heat and cook the onion, carrot and celery for 10 minutes, until soft. Add the garlic for a minute.",
          "Raise the heat, add the mince and cook it, breaking it up, for 10 minutes, until it has lost its pink colour and begun to brown. Stir in the tomato paste for a minute, then add the wine and boil until it has nearly gone.",
          "Add the tomatoes, stock and bay leaves, bring to a simmer and cook gently, partly covered, for 1½ to 2 hours, until thick. Season it with salt and remove the bay.",
          "To cool it quickly, divide the ragù among four freezer bags or shallow containers of about 600 g each. Lay the bags flat on a tray, or leave the containers uncovered, and refrigerate them as soon as the steam has stopped rising, so that the ragù cools below 21 °C within 2 hours and below 5 °C within a further 4.",
          "When cold, press the air out of the bags, seal and label them with the date, and freeze them flat on the tray. Once frozen they can be stood upright. They keep their quality for 3 months.",
          "Thaw a bag overnight in the refrigerator and reheat the ragù until it is boiling throughout.",
        ],
      },
    ],
  },
  {
    slug: "the-temperature-danger-zone",
    kind: "essay",
    name: "The temperature danger zone",
    summary: "The range from 5 °C to 60 °C in which food poisoning bacteria multiply, and the rules for how long food may safely spend in it.",
    body: `Food Standards Australia New Zealand, the body that sets Australia's food standards, describes the range of temperatures between 5 °C and 60 °C as the *temperature danger zone*: the range in which the bacteria that cause food poisoning can multiply quickly. Keeping cold food at 5 °C or colder, and hot food at more than 60 °C, is the foundation of FSANZ's guidance for households and the legal requirement for food businesses in Australia. 

## Why these temperatures

Bacteria multiply by dividing, and under favourable conditions some species double in number every twenty minutes or so. Their rate of growth depends strongly on temperature. Most food poisoning bacteria grow fastest at temperatures near that of the human body, around 35 to 40 °C, and progressively more slowly above and below it. At 5 °C and below, the growth of most of them slows to very little; *Listeria monocytogenes* is an important exception, since it can multiply slowly even in a refrigerator. Above 60 °C, most food poisoning bacteria cannot grow, and as the temperature rises further they are killed, faster the higher it goes.

The boundaries of the zone are therefore not points at which bacteria suddenly begin or cease to grow, but practical limits chosen with a margin of safety. Different countries draw them slightly differently: the United States uses 40 °F and 140 °F, about 4 and 60 °C, and the United Kingdom requires food businesses to keep chilled food at 8 °C or below while advising households to run their refrigerators at 5 °C or below. FSANZ's figures are 5 °C and 60 °C.

Bacteria multiplying in food is only part of the danger. Some, such as *Staphylococcus aureus* and *Bacillus cereus*, produce toxins in the food as they grow, and some of these toxins are not destroyed by cooking or reheating. Food left in the danger zone for too long may therefore remain unsafe even after it has been heated thoroughly.

## The 2-hour/4-hour rule

Food spends some time in the danger zone whenever it is prepared, served or carried to a picnic. FSANZ's guidance on how long is acceptable is the *2-hour/4-hour rule*. It applies to cooked food and other perishable food, the kind of food that needs refrigeration to keep it safe, such as cooked meat, dairy products, cooked rice and pasta, prepared salads and foods containing egg. The time is counted from when the food was taken out of the refrigerator, or from when it was cooked and stopped being hot, and it is cumulative, so that every period the food spends between 5 and 60 °C counts towards it.

Food that has been in the danger zone for less than 2 hours can be put back in the refrigerator and used later. Food that has been there for between 2 and 4 hours should be eaten straight away and not refrigerated again. Food that has been there for 4 hours or more should be thrown away.

The rule is a practical summary of what is known about how fast bacteria grow at ordinary room temperatures, and it allows a household to keep a buffet, a picnic or a platter of food on the table for a reasonable time. On a hot Australian day, when food left outdoors may be well above room temperature, the cautious course is to keep the times shorter, keep cold food in an esky or on ice, and bring food out only as it is needed.

## Keeping cold food cold

A refrigerator should keep its contents at 5 °C or colder. Many domestic refrigerators run warmer than their owners believe, particularly in summer, when the door is opened often, or when they are overfilled, and a refrigerator thermometer is the only way to know. The door shelves are the warmest part and suit condiments and drinks rather than milk or meat. Shopping that includes chilled and frozen food should go home and into the refrigerator promptly, and an insulated bag helps on a hot day. A freezer should keep food frozen hard; the Food Safety Information Council, the Australian consumer food safety body, advises a temperature of −18 °C or below.

## Keeping hot food hot

Food that is to be kept hot before it is served should be kept above 60 °C, which FSANZ describes as piping hot. A warming drawer, a low oven, a slow cooker on its warm setting or a pot over a very low flame can do this, but the food should be heated thoroughly first and then held, since a slow cooker or warmer does not bring cold food up through the danger zone quickly enough. A thermometer confirms the temperature. Keeping rice warm for hours is a known cause of illness, and is discussed in the entry on rice and *Bacillus cereus*.

## Cooling

Cooked food that is to be kept for later must pass through the danger zone on its way down, and FSANZ advises cooling it quickly: dividing it into shallow containers and putting it in the refrigerator, rather than leaving a large pot to cool on the bench. For food businesses, the Food Standards Code sets the limit precisely: cooked food must cool from 60 °C to 21 °C within 2 hours, and from 21 °C to 5 °C within a further 4 hours. These figures are a useful guide for a household too. Cooling is a separate stage from the 2-hour/4-hour rule, which applies to food once it has been cooled or refrigerated. The practice is described in the entry on cooling and storing leftovers.

## Cooking and reheating

Cooking kills most bacteria if food is heated thoroughly. FSANZ advises that, in general, cooking food to 70 °C at its centre will help ensure it is safe, and it recommends at least 75 °C at the centre for poultry, for meat that has been minced or rolled, and for liver and other offal. Leftovers should be reheated quickly until piping hot throughout. The figures are set out in the table of safe internal temperatures.

## People at greater risk

The same food can be harmless to a healthy adult and dangerous to someone more vulnerable. FSANZ identifies pregnant women, young children, older people and people with weakened immune systems as at greater risk of serious illness from food poisoning, and advises greater care in preparing their food, including shorter storage times for leftovers. For these groups the margins built into the rules matter more, and the cautious end of each guideline is the one to follow.`,
    sources: [{ work: "fsanz" }, { work: "modernist", where: "Volume 1, Food Safety" }],
    related: ["cooling-and-storing-leftovers", "safe-internal-temperatures", "rice-and-bacillus-cereus", "thawing", "why-food-spoils", "thermometers"],
  },
  {
    slug: "cooling-and-storing-leftovers",
    kind: "technique",
    name: "Cooling and storing leftovers",
    summary: "How to cool cooked food quickly and keep it safely in the refrigerator or freezer, and how long it lasts.",
    body: `Cooked food that is to be eaten later must be cooled quickly, kept cold, and used within a few days. Much food poisoning in homes arises not from undercooking but from what happens afterwards: a pot of stew left on the stove overnight, a tray of rice cooling slowly on the bench, leftovers kept too long. The guidance below follows that of Food Standards Australia New Zealand.

## Why cooling speed matters

Cooking kills most bacteria in food but not all of them. Some survive as heat-resistant spores, which germinate as the food cools, and others arrive afterwards from hands, utensils and the air. As the food passes down through the temperature danger zone, from 60 °C to 5 °C, these bacteria can multiply, and the time it spends in the range between about 50 and 20 °C, where many of them grow fastest, matters most. The Food Standards Code requires food businesses to cool cooked food from 60 °C to 21 °C within 2 hours, and from 21 °C to 5 °C within a further 4 hours. A large, deep pot of stock or stew left to cool at room temperature can take many hours to pass through the range, since the centre loses heat only slowly through the mass of liquid around it.

## Method

1. Decide promptly what is to be kept, rather than leaving food out until the end of the meal and the washing up.
2. Let the food stand only until it stops steaming. FSANZ advises putting it in the refrigerator, or the freezer, once it has stopped steaming; there is no need to wait until it is cold.
3. Divide large quantities into smaller, shallow containers, so that the food is no more than a few centimetres deep and cools quickly through. A large roast or a whole bird is cut into pieces.
4. To cool a large pot of soup or stock faster, stand the pot in a sink of cold water and ice, and stir it often, before dividing it into containers.
5. Cover the containers and put them in the refrigerator, leaving space around them so that cold air can circulate. Avoid stacking hot containers closely together or packing them into an already full refrigerator.
6. Label food for the freezer with its contents and the date.

## Storing

Leftovers keep in the refrigerator at 5 °C or colder. FSANZ's general guidance is to use perishable leftovers within a few days. Its guidance on *Bacillus cereus* is more specific: refrigerated leftovers not eaten within 3 to 4 days are thrown away, or within 1 day for vulnerable people, a group that includes pregnant women, young children, older people and people with weakened immune systems. The Food Safety Information Council advises using leftovers within two to three days, and the shorter figure is the safer one to keep to. Food that is not going to be eaten within that time is better frozen from the start, while it is fresh, than frozen at the end of its refrigerator life.

Raw meat should be stored below cooked food and other ready-to-eat food in the refrigerator, in sealed containers, so that its juices cannot drip onto them. Tinned food that has been opened and is not used at once should be moved from the tin to a covered container, since the tin's metal may pass into the food once the tin is open.

## Reheating

Leftovers are reheated quickly until they are piping hot throughout, steaming and too hot to hold a finger in. FSANZ's guidance on *Listeria* puts a figure on steaming hot, 75 °C, and the Food Safety Information Council advises at least 75 °C at the centre. Food heated in a microwave oven heats unevenly, and should be stirred partway through and left to stand briefly so that the heat evens out. Reheating does not make up for poor storage: some bacteria, *Bacillus cereus* and *Staphylococcus aureus* among them, produce toxins that reheating will not destroy. Agencies differ on reheating more than once: New Zealand's advises against it, while the Food Safety Information Council holds that food may be reheated again provided it reaches 75 °C each time. Reheating only the portion to be eaten avoids the question.

## Faults and their causes

Food left to cool overnight on the bench or the stove has spent many hours in the danger zone and should be thrown away, however thoroughly it is reheated. Food that smells or looks wrong should be discarded, but food that seems normal is not necessarily safe, since the bacteria that cause illness rarely change the taste or appearance of food. A refrigerator running above 5 °C shortens the safe life of everything in it, and only a refrigerator thermometer will show it.`,
    sources: [{ work: "fsanz" }],
    related: ["the-temperature-danger-zone", "freezing", "rice-and-bacillus-cereus", "safe-internal-temperatures", "thawing"],
  },
  {
    slug: "thawing",
    kind: "technique",
    name: "Thawing",
    summary: "How to thaw frozen food safely, in the refrigerator or the microwave, and what to do with it afterwards.",
    body: `Thawing returns frozen food to a state in which it can be cooked evenly. It is a stage at which bacteria can multiply, since the outer layers of a frozen piece of food thaw and warm long before its centre, and the method used decides how warm those layers become. Food Standards Australia New Zealand advises that frozen food should not be thawed at room temperature, but in the refrigerator or in a microwave oven.

## Why not on the bench

A piece of meat or a whole chicken left on the kitchen bench to thaw may take many hours to soften at the centre. Its surface, meanwhile, has thawed early and spent most of that time at room temperature, in the temperature danger zone between 5 °C and 60 °C, where bacteria on it multiply. The larger the piece, the greater the difference between surface and centre and the longer the surface spends in the zone. 

## Method in the refrigerator

1. Leave the food in its wrapping, or put it in a container or on a deep plate to catch the liquid that drips from it as it thaws.
2. Place it on the bottom shelf of the refrigerator, below cooked and ready-to-eat foods, so that drips cannot fall on them.
3. Allow enough time. Small items such as chops, steaks and fish fillets thaw overnight. Larger joints and whole birds take much longer, about a day for every 2 kilograms in a refrigerator at 4 to 5 °C, and a large turkey may need three or four days.
4. Check that the food has thawed right through before cooking it, by pressing at the thickest part or, for a bird, inside the cavity, where ice crystals linger longest.
5. Cook it promptly. FSANZ's guide for food businesses advises using fresh or thawed fish within two days, and thawed meat and poultry are best cooked within a day or two as well.

## Method in the microwave

The defrost setting of a microwave oven thaws food quickly by heating it in short bursts. It works well for small pieces but unevenly for large ones, and the thin edges and ends may begin to cook while the centre is still frozen. Food thawed in a microwave should be cooked immediately, since parts of it will have been warmed into the danger zone.

## Cooking from frozen

Many foods can be cooked without thawing: vegetables, fish fillets, prawns, sausages, burgers and thin steaks among them, though they take longer to cook and need care that the centre is properly done. Some cooks, López-Alt among them, find that steaks cooked from frozen brown well and overcook less at the centre than thawed ones. Poultry is the exception. The Food Safety Information Council advises that poultry, and stuffed or boned and rolled joints, be thawed completely before they are cooked, since a frozen centre may not reach a safe temperature by the time the outside is done.

## Thawing in cold water

Food sealed in a leak-proof bag and submerged in cold water thaws much faster than in a refrigerator, since water conducts heat far better than air. The United States Department of Agriculture advises this method, with the water changed every thirty minutes so that it stays cold, and FSANZ's guide for food businesses allows it for fish on the same terms. FSANZ's consumer guidance names only the refrigerator and the microwave; a household that uses cold water should keep it cold, with ice if necessary, and cook the food as soon as it has thawed.

## Fish

Some fish, particularly tuna, mackerel and other oily fish, can form histamine if they are allowed to warm, and histamine causes an allergy-like illness, scombroid poisoning. Cooking does not destroy it. Such fish should be kept cold from purchase to cooking and thawed in the refrigerator, never on the bench, and fish to be eaten raw is thawed in a sealed container on the bottom shelf of the refrigerator.

## Refreezing

Food thawed in the microwave or in water is cooked before it goes back into the freezer, and raw food that has been thawed and then cooked can be frozen again as a cooked dish. Whether raw food thawed in the refrigerator may be refrozen is a point on which agencies differ, as the entry on freezing explains.`,
    sources: [{ work: "fsanz" }, { work: "food-lab" }],
    suits: ["meat", "chicken", "fish"],
    related: ["freezing", "the-temperature-danger-zone", "cross-contamination", "cooling-and-storing-leftovers"],
  },
  {
    slug: "cross-contamination",
    kind: "essay",
    name: "Cross-contamination",
    summary:
      "How bacteria pass from raw food to food that will not be cooked, by hands, boards, knives, cloths and drips, and how a kitchen is arranged to prevent it.",
    body: `Cross-contamination is the transfer of harmful microorganisms from one food, or one surface, to another. In the home kitchen it most often means bacteria from raw meat, poultry, seafood or eggs reaching food that is eaten without further cooking: salad, bread, cooked meat, fruit, a sauce. Cooking will kill the bacteria on a raw chicken, but it does nothing for the lettuce cut on the same board a few minutes earlier. Food Standards Australia New Zealand advises that microorganisms from raw meat, poultry, seafood and eggs can spread to fruit, vegetables and cooked foods unless the two are kept apart.

## Where the bacteria come from

Raw poultry is the most important single source in Australian kitchens. *Campylobacter* and *Salmonella* live in the intestines of chickens and are spread onto the carcasses during processing; FSANZ's baseline survey of Australian chicken meat processing found *Campylobacter* on 84 per cent of carcasses at the end of slaughter, and retail surveys find it on a similar or greater share of raw chicken. *Campylobacter* is the commonest cause of bacterial gastroenteritis in Australia, and only a small number of the bacteria are needed to cause illness. Raw meat of all kinds, raw seafood and eggshells also carry bacteria, as do the soil on unwashed vegetables, pets, and the hands of the cook.

Bacteria move by contact. They are carried on hands, on chopping boards, knives and other utensils, on dish cloths and tea towels, in drips of liquid from raw meat, and in splashes of water. A cloth used to wipe up juices from a chicken and then to dry a plate carries the bacteria with it; so does a tea towel used to wipe the hands after handling raw meat. Damp cloths and sponges also allow bacteria to multiply in them between uses.

## Boards and knives

FSANZ advises using one chopping board and knife for raw meat and another set for food that will not be cooked before it is eaten. Many cooks keep boards of different colours for the purpose. Where only one board is available, raw meat is cut after the vegetables and salad, not before, and the board is then washed thoroughly in hot soapy water. Plastic boards can go through a dishwasher, which cleans them very effectively. Wooden boards are washed with hot soapy water and dried well; research on whether wood or plastic is more hygienic has given mixed results, and a deeply scored board of either material is harder to clean and is best replaced.

## Hands

Hands are washed with soap and running water, and dried thoroughly, before preparing food, after handling raw meat, poultry, seafood or eggs, and after using the toilet, touching pets or handling rubbish. Drying matters as much as washing, since wet hands transfer bacteria more readily than dry ones. A separate towel or paper towel for the hands, rather than the tea towel used for dishes, keeps the two apart.

## Washing chicken

Many cooks were taught to rinse a raw chicken before cooking it. FSANZ advises against it: washing a raw chicken does not remove the bacteria from it, and the splashes spread them around the sink, the bench and anything nearby. Cooking the bird thoroughly kills the bacteria on it. If the bird needs drying, as for a crisp skin, it is patted dry with paper towel, which is then thrown away. Fruit and vegetables, by contrast, should be washed, particularly those eaten raw.

## Plates and storage

Cooked meat should not go back onto the plate or tray that held it raw. FSANZ makes this point in particular for barbecues, where it is common to carry raw meat out on a plate and bring the cooked meat back on the same one. A marinade that has held raw meat should be boiled before it is used as a sauce, or a portion set aside before the meat goes in.

In the refrigerator, raw meat, poultry and seafood are kept in sealed containers on the bottom shelf, below cooked and ready-to-eat food, so that nothing can drip onto it. FSANZ advises storing food in containers to avoid contact between raw and ready-to-eat foods. Raw meat thawing in the refrigerator should sit in a container or on a plate for the same reason.

## Surfaces and cloths

Benches are cleaned with hot soapy water after raw food has been prepared on them, and dried. Cleaning removes dirt and most bacteria; a sanitiser, or very hot water, kills those that remain, which matters where raw chicken has been. Dish cloths and sponges should be washed often in hot water, or put through the washing machine, and allowed to dry between uses, and they are replaced regularly. Paper towel, used once and thrown away, is the safest choice for wiping up the juices of raw meat.

## Allergens

The same principles apply to allergens, with one difference: an allergen is not killed by cooking. A knife used to spread peanut butter, a board used for prawns, or oil in which battered fish has been fried can carry enough of the allergen to cause a reaction in someone who is highly sensitive. Cooking for a person with a food allergy calls for clean utensils, boards and oil, and for preparing their food first.`,
    sources: [{ work: "fsanz" }],
    related: ["the-temperature-danger-zone", "thawing", "safe-internal-temperatures", "chicken", "raw-and-lightly-cooked-eggs"],
  },
  {
    slug: "raw-and-lightly-cooked-eggs",
    kind: "essay",
    name: "Raw and lightly cooked eggs",
    summary:
      "Why raw and lightly cooked egg dishes such as mayonnaise, aïoli, mousse and tiramisu are a common cause of Salmonella poisoning in Australia, and how they are made more safely.",
    body: `Many dishes in the classical repertoire depend on eggs that are raw or only lightly cooked: mayonnaise and aïoli, hollandaise and béarnaise, chocolate mousse, tiramisu, eggnog, Caesar dressing, steak tartare, ice cream made from an uncooked custard, and soft-boiled, poached and fried eggs with runny yolks. In Australia these foods are a leading cause of outbreaks of *Salmonella* poisoning, and the guidance on making them comes from Food Standards Australia New Zealand, the state food authorities and the Food Safety Information Council.

## Salmonella and the egg

*Salmonella* bacteria cause salmonellosis, usually a gastroenteritis with diarrhoea, abdominal cramps, fever and vomiting that lasts several days, and occasionally a more serious illness requiring hospital treatment, particularly in the very young, the elderly and those with weakened immune systems. Eggs can carry the bacteria in two ways.

The commoner way in Australia is on the outside of the shell. The bacteria live in the intestines of hens, and eggs can be contaminated by droppings in the nest and during handling. Strains of *Salmonella* Typhimurium have been the main cause of egg-associated outbreaks in Australia. The shell is a barrier, but it is porous, and bacteria on it can pass inside through a crack, or through the pores if the shell is wet, and can be transferred to the egg's contents when it is broken.

The second way is from inside the hen, where *Salmonella* Enteritidis can infect the ovaries and enter the egg before the shell forms. This strain has been the main concern with eggs in Europe and North America, and Australia's laying flocks were long regarded as free of it. In 2018 and 2019, however, an outbreak of *S.* Enteritidis linked to eggs caused more than two hundred cases of illness, mostly in New South Wales, and the strain was found on layer farms in New South Wales and later in Victoria, leading to recalls of eggs. The internal contamination of eggs therefore cannot be ruled out in Australia either.

## Choosing and storing eggs

Eggs sold in Australia must, under the Food Standards Code, not be sold cracked or dirty, since both increase the chance that bacteria have entered. A household should likewise not use a cracked or dirty egg in any dish where the egg will be eaten raw or lightly cooked; such an egg is thrown away, or used only where it will be thoroughly cooked, as in a cake.

Eggs should not be washed. Water on the shell helps bacteria on the surface pass through the pores; commercial graders wash eggs only under controlled conditions of temperature and sanitiser that prevent this. Backyard eggs that are dirty are cleaned with a dry paper towel or brush, the hands are washed afterwards, and such eggs are best used only in thoroughly cooked dishes. Eggs keep best in the refrigerator, at 5 °C or below, in their carton; at that temperature *Salmonella* that may be present cannot multiply. The hands should be washed after handling eggshells.

## Making raw egg dishes more safely

FSANZ's national guidelines for raw and lightly cooked egg foods, revised in 2025, are written for food businesses, but their principles serve a household equally well.

Raw egg dishes are best made with *pasteurised* egg, which has been heated enough to kill *Salmonella* without cooking it. In Australia pasteurised whole egg, yolk and white are sold chilled in cartons, and commercial mayonnaise and aïoli are made from pasteurised egg. Where fresh eggs are used, they should be clean, uncracked, and within their best-before date.

Acid slows the growth of *Salmonella*, and the guidelines advise acidifying raw egg sauces such as mayonnaise and aïoli to a pH of 4.2 or below, with vinegar or lemon juice. Acidification at that level slows the bacteria but does not reliably kill them, and it is not a substitute for refrigeration. In practice the pH of a homemade mayonnaise cannot be measured without a meter, which is a further reason for caution.

A raw egg dish should be made shortly before it is to be eaten, kept in the refrigerator at 5 °C or below until then, and not kept for long. The guidance applied by the state food authorities is that raw egg products be stored at 5 °C or below and used within 24 hours of making. Warm, lightly cooked egg sauces such as hollandaise and béarnaise are held at a temperature at which bacteria grow well; they are made as close as possible to serving, never kept over, and count against the 2-hour/4-hour rule like any other perishable food.

## Lightly cooked eggs

Cooking kills *Salmonella* when the egg is heated sufficiently, and an egg whose white and yolk are both firm has been heated enough. A soft-boiled, poached or fried egg with a runny yolk, a soft scramble or a custard that has not been brought to thickening has not necessarily been. For most healthy adults the risk from an occasional runny yolk from a clean, uncracked, refrigerated egg is small. For those at greater risk the advice is firmer.

## People at greater risk

The Food Safety Information Council and FSANZ advise that raw or lightly cooked egg dishes not be served to young children, pregnant women, older people, or people with weakened immune systems, and that their eggs be cooked until the white and yolk are firm. For these people, dishes such as mayonnaise, mousse and tiramisu are made with pasteurised egg or bought commercially made.`,
    sources: [{ work: "fsanz" }, { work: "mcgee", where: "Chapter 2, Eggs" }],
    related: ["the-egg", "mayonnaise-and-aioli", "hollandaise-and-bearnaise", "custards", "cross-contamination", "free-range-barn-and-caged-in-australia"],
  },
  {
    slug: "rice-and-bacillus-cereus",
    kind: "essay",
    name: "Rice and Bacillus cereus",
    summary: "Why cooked rice left at room temperature can cause food poisoning that reheating will not prevent, and how to cool, keep and reheat it.",
    body: `Cooked rice has a reputation, deserved, for causing food poisoning when it is left out. The cause is *Bacillus cereus*, a bacterium common in soil and dust and present in small numbers on raw rice and many other grains, vegetables and spices. In most foods it is a minor concern. In cooked rice, and in other cooked starchy foods kept warm or cooled slowly, it can multiply to large numbers and produce toxins, some of which survive any amount of later reheating. The condition is often called *fried rice syndrome*, after the restaurant practice with which it was first widely associated, in which rice was cooked in bulk, left to cool at room temperature and fried to order the next day.

## How it happens

*B. cereus* forms *spores*, dormant cells protected by tough coats that survive drying and boiling. Raw rice almost always carries a few. When the rice is cooked, most growing bacteria are killed, but the spores survive, and the heat of cooking may even prompt them to germinate. As the rice cools, the germinated cells find warm, moist, starchy food with little competition from other bacteria, the competitors having been killed by the cooking, and they multiply quickly through the temperature danger zone.

As they grow, *B. cereus* produce two kinds of toxin, which cause two different illnesses. One, called *cereulide*, is formed in the food itself, and causes nausea and vomiting, usually within a few hours of eating. Cereulide is extremely stable: it survives temperatures well above those of boiling, frying or microwaving, so reheating the rice, however thoroughly, does not destroy it. This is the illness most associated with rice. The other kind of toxin is formed in the intestine by bacteria eaten with the food, and causes diarrhoea and abdominal cramps, typically after a longer interval. FSANZ notes that symptoms usually begin 1 to 16 hours after eating contaminated food, and that most people have mild symptoms and recover within a day, though young children, pregnant women and the elderly can become seriously ill.

Large numbers of the bacteria are needed before enough toxin forms to cause illness, and they are reached only when cooked rice is held for some hours at a temperature that favours growth. Rice that is eaten hot, or cooled quickly and refrigerated, is not a concern.

## Other foods

The same applies to other cooked starchy foods. FSANZ names pasta, cereals and pre-cooked mixed dishes, especially those with spices, among the higher-risk foods. Cooked noodles, couscous, potatoes and polenta, and dishes such as paella, biryani, risotto and fried rice made in advance, are handled the same way as plain rice.

## Cooling and storing

FSANZ advises cooling cooked food quickly if it is to be used later, putting it in the refrigerator or freezer as soon as it stops steaming, and dividing large quantities into smaller containers so that it cools faster. For rice this means spreading it in a shallow layer, in a wide container or on a tray, rather than leaving it in the deep pot or the rice cooker in which it was made. It goes into the refrigerator as soon as it stops steaming, usually within an hour of cooking; it does not need to be cold first.

Cooked rice kept in a refrigerator at 5 °C or below can be kept for the times FSANZ gives for leftovers generally: 3 to 4 days, or 1 day for vulnerable people. Cooked rice freezes well. Rice that has been left at room temperature for more than a few hours, and especially rice left out overnight, should be thrown away rather than reheated. The practice is common: in a 2014 national survey for the Food Safety Information Council, 22 per cent of Australians thought it acceptable to leave cooked rice out of the refrigerator for up to six hours or overnight.

## Keeping rice warm

Rice cookers commonly have a keep-warm setting, and rice held on it for an hour or two to serve a meal is not a concern provided it stays hot. Held for many hours, rice can fall into a range at which *B. cereus* grows, particularly in older or cheaper cookers, or where the lid is opened often. FSANZ's advice is to serve cooked rice at once or keep it at 60 °C or hotter, and a thermometer pushed into the middle of the rice in the cooker shows whether a particular cooker manages it.

## Reheating

Rice that has been cooled quickly and kept cold is reheated until it is steaming hot throughout, and only once. Day-old rice is preferred for fried rice because its grains have firmed and dried in the refrigerator and fry without clumping, a change described in the entry on starch; the practice is safe when the rice has been cooled and stored correctly. Fried rice made from rice that was left out overnight is the classic cause of the illness.`,
    sources: [{ work: "fsanz" }, { work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" }],
    related: ["rice", "cooking-rice", "cooling-and-storing-leftovers", "the-temperature-danger-zone", "starch"],
  },
  {
    slug: "safe-internal-temperatures",
    kind: "table",
    name: "Safe internal temperatures",
    summary: "The temperatures at the centre of cooked food that Australian food safety guidance recommends, by kind of food.",
    body: `The table gives the temperatures that Food Standards Australia New Zealand recommends food reach at its centre to be safe to eat, with related figures from the Food Safety Information Council where FSANZ gives none. They concern safety rather than eating quality; for the degrees of doneness of a steak or roast the table of doneness temperatures should be read alongside it.

## How the figures are set

Heat kills bacteria at a rate that depends on both temperature and time: a lower temperature held for longer can achieve the same reduction as a higher one held briefly. Consumer guidance simplifies this into a single temperature, reached at the centre of the food, high enough to make bacteria safe almost instantly. FSANZ's general figure is 70 °C at the centre. For foods in which bacteria are likely to be found throughout rather than only on the surface, it recommends 75 °C.

The distinction between surface and interior explains why a steak can be eaten rare and a sausage cannot. In a whole, intact muscle, bacteria are on the outside, and searing or roasting kills them there. When meat is minced, rolled, stuffed or tenderised with blades, the surface, with its bacteria, is carried into the interior, so the centre must be cooked as thoroughly as the outside. Poultry is treated as contaminated throughout, partly because of the frequency of *Campylobacter* and *Salmonella* on it and partly because its cavities and loosely structured flesh allow them to reach the interior.

## Measuring

A temperature is taken with a clean probe thermometer, inserted into the thickest part of the food and away from bone, which conducts heat differently from the flesh around it. In a whole bird the reading is taken in the thickest part of the thigh, close to but not touching the bone, and in the breast. Stuffing in a bird must reach the same temperature as the flesh. For food reheated in a microwave, several places are checked, since the heating is uneven.`,
    columns: ["Food", "Temperature at the centre", "Guidance"],
    rows: [
      ["All poultry, whole, in pieces or minced", "75 °C", "FSANZ. Measured in the thickest part, and in any stuffing."],
      ["Minced meat: sausages, hamburgers, meatballs, mince", "75 °C", "FSANZ. The Food Safety Information Council names beef, lamb, pork and kangaroo."],
      ["Rolled and stuffed roasts, and their stuffing", "75 °C", "FSANZ."],
      ["Liver and other offal", "75 °C", "FSANZ's general advice for offal, and the Food Safety Information Council's for all livers."],
      ["Whole poultry livers, cooked through as for pâté", "70 °C, held for 2 minutes", "FSANZ. May be slightly pink at the centre, never bloody or raw."],
      [
        "Whole cuts of beef and lamb: steaks, chops, roasts",
        "To preference; 63 °C for medium-rare",
        "Bacteria are on the surface, which cooking kills. The Food Safety Information Council gives 63 °C medium-rare, 71 °C medium and 77 °C well done, rested 3 to 5 minutes.",
      ],
      [
        "Whole cuts of pork: steaks, chops, roasts",
        "70 °C; roasts 70 to 75 °C",
        "The Food Safety Information Council's figures, given for quality as well as safety.",
      ],
      ["Fish fillets", "About 63 °C, or until the flesh flakes", "The Food Safety Information Council."],
      ["Egg dishes such as quiche", "75 °C", "The Food Safety Information Council."],
      ["Other cooked food in general", "70 °C", "FSANZ's general figure."],
      ["Leftovers and other reheated food", "75 °C, steaming hot", "FSANZ, in its guidance on Listeria, and the Food Safety Information Council."],
      ["Hot food held for serving", "Above 60 °C", "FSANZ."],
      ["Eggs for people at greater risk", "White and yolk firm, about 72 °C", "FSANZ."],
    ],
    notes: `Whole cuts of pork, and fish, are not named separately in FSANZ's consumer guidance and fall under its general figure of 70 °C; the Food Safety Information Council's more specific figures are given for them. Minced and rolled pork, and pork sausages, belong with minced meat at 75 °C.

The figures are the Australian consumer guidance. Other countries' agencies give slightly different ones; the United States Department of Agriculture, for example, gives 74 °C (165 °F) for poultry and 71 °C (160 °F) for minced meat. Food businesses in Australia work to the same principles under the Food Standards Code and may use validated time and temperature combinations, such as those of sous vide cooking, that differ from these single figures.

FSANZ advises that pregnant women, young children, older people and people with weakened immune systems should not eat raw or lightly cooked meat, poultry, fish or eggs, and for them meat that is pink at the centre is best avoided.`,
    sources: [{ work: "fsanz" }, { work: "modernist", where: "Volume 1, Food Safety" }],
    related: ["doneness-temperatures", "thermometers", "the-temperature-danger-zone", "cross-contamination", "offal"],
  },
  {
    slug: "oven-temperatures",
    kind: "table",
    name: "Oven temperatures",
    summary:
      "The descriptive names for oven heats used in older Australian and British recipes, with their temperatures in Celsius for conventional and fan-forced ovens, Fahrenheit and gas mark.",
    body: `Older recipes, and many still printed, describe the heat of an oven in words rather than degrees: a slow oven, a moderate oven, a hot oven. The words date from the wood and coal ranges of the nineteenth century, whose heat a cook judged by hand or by how quickly a sheet of paper or a spoonful of flour browned. They became attached to approximate temperatures as gas and electric ovens with thermostats replaced the ranges. This table gives those temperatures, with the gas marks of British recipes and the Fahrenheit figures of American ones.

## Reading the table

Australian recipes give temperatures for a conventional oven, one heated by elements at the top and bottom without a fan, unless they say otherwise. A *fan-forced* oven, in which a fan circulates the hot air, transfers heat to food faster at the same temperature, since moving air carries heat away from the oven walls and to the food more efficiently than still air. The usual adjustment, given in most Australian recipes and by oven makers, is to set a fan-forced oven 20 °C lower than a conventional one; some manufacturers recommend 10 to 20 °C. Alternatively the temperature can be left as given and the cooking time shortened, with the food checked early.

The descriptive names did not correspond to exact figures, and sources vary by 10 °C or so for each, particularly for the moderately slow and moderately hot ranges. The table gives the figures most commonly used in Australian cookbooks. The Fahrenheit and gas mark figures are the conventional equivalents rather than exact conversions; 180 °C is 356 °F, but recipes treat it as 350 °F.

## Ovens are not exact

The temperature set on a dial is not necessarily the temperature inside. Domestic ovens often run 10 to 20 °C hotter or cooler than their setting, they vary from front to back and top to bottom, and their temperature cycles above and below the set point as the element switches on and off. An oven thermometer placed on the middle shelf shows how a particular oven behaves. A recipe's time and temperature are also only part of its instructions, and the signs it gives for doneness, a colour, a firmness, a temperature at the centre, are better guides than the clock.`,
    columns: ["Description", "Conventional", "Fan-forced", "Fahrenheit", "Gas mark"],
    rows: [
      ["Very slow", "120 °C", "100 °C", "250 °F", "½"],
      ["Slow", "150 °C", "130 °C", "300 °F", "2"],
      ["Moderately slow", "160 °C", "140 °C", "325 °F", "3"],
      ["Moderate", "180 °C", "160 °C", "350 °F", "4"],
      ["Moderately hot", "200 °C", "180 °C", "400 °F", "6"],
      ["Hot", "220 °C", "200 °C", "425 °F", "7"],
      ["Very hot", "240 °C", "220 °C", "475 °F", "9"],
    ],
    notes: `Gas marks run from ¼ to 9, and the intermediate marks fall between the rows: gas mark 1 is about 140 °C (275 °F), 5 about 190 °C (375 °F) and 8 about 230 °C (450 °F).

Many American recipes are written for conventional ovens; when one specifies a convection oven, it means a fan-forced oven. Large roasts, slow braises and delicate custards and cheesecakes are often better in conventional mode, where the oven allows it, since the fan can dry and brown the surface before the inside is done.`,
    sources: [{ work: "alexander" }, { work: "food-lab" }],
    related: ["ovens", "thermometers", "conversions", "roasting"],
  },
  {
    slug: "rice-ratios",
    kind: "table",
    name: "Rice ratios",
    summary: "The proportion of water to rice, the cooking time and the method for the common kinds of rice.",
    body: `Rice cooked by the *absorption method*, in a measured quantity of water that the grains take up completely, needs the right ratio of water to rice to be tender without being wet. The ratio depends on the kind of rice: its grain, its starch and whether it has kept its bran. The table gives typical figures, by volume, as most recipes and rice cookers measure, and by weight, which is more reliable.

## Reading the table

The ratio is of water to raw rice. By volume, it assumes the same cup is used for both. By weight, it is the weight of water for each gram of rice; since an Australian cup of raw white rice weighs about 200 grams and a cup of water 250 grams, the weight ratio is about one and a quarter times the volume ratio. The times are for simmering, covered, over low heat, and exclude the resting time after cooking, during which the rice is left covered and off the heat for about ten minutes so that the moisture evens out through the grains.

The figures are starting points. Older rice, which is drier, takes a little more water; new-crop rice a little less. A small quantity of rice in a wide pan loses proportionally more water to evaporation than a large quantity in a narrow one, and needs slightly more. Rinsing rice removes surface starch and leaves a little water clinging to the grains. A rice cooker, whose lid seals more closely than a saucepan's, often needs slightly less water than the stove, and its own markings are designed for its own cup, which is usually 180 ml rather than 250 ml.

## Methods

In the *absorption method* the rice, usually rinsed, is brought to the boil in the measured water, covered, and simmered over the lowest heat until the water is absorbed. In the *boiling method* it is cooked like pasta, in plenty of salted water, and drained when tender; this suits brown, red and wild rice and some long-grain rice, and avoids any need for a ratio. Risotto is cooked by adding hot stock gradually while stirring, and paella by simmering uncovered without stirring. Glutinous rice is not boiled at all, but soaked and then steamed.`,
    columns: ["Rice", "Water by volume", "Water by weight", "Time", "Method"],
    rows: [
      ["Long-grain white", "1½ : 1", "1.9 : 1", "15 minutes", "Absorption"],
      ["Jasmine", "1¼ : 1", "1.6 : 1", "12 to 15 minutes", "Absorption, rinsed"],
      ["Basmati", "1½ : 1", "1.9 : 1", "12 to 15 minutes", "Absorption, rinsed and often soaked; or boiled and drained"],
      ["Medium-grain white", "1¼ : 1", "1.6 : 1", "15 minutes", "Absorption"],
      ["Short-grain (sushi)", "1.1 to 1.2 : 1", "1.4 to 1.5 : 1", "15 minutes, then 10 to 15 resting", "Absorption, rinsed and drained"],
      ["Arborio, carnaroli (risotto)", "3 to 4 : 1, as stock", "4 to 5 : 1", "18 to 20 minutes", "Hot stock added gradually, stirred"],
      ["Calasparra, bomba (paella)", "2½ to 3 : 1, as stock", "3 to 4 : 1", "18 to 20 minutes", "Simmered uncovered, not stirred"],
      ["Brown", "2 : 1", "2.5 : 1", "35 to 45 minutes", "Absorption; or boiled and drained"],
      ["Red and black", "2 to 2½ : 1", "2.5 to 3 : 1", "30 to 40 minutes", "Absorption; or boiled and drained"],
      ["Wild rice", "Plenty", "Plenty", "40 to 50 minutes", "Boiled and drained"],
      ["Glutinous (sticky)", "None", "None", "20 to 25 minutes after soaking 4 hours or overnight", "Steamed"],
    ],
    notes: `Wild rice is the seed of a North American water grass, not a true rice, and is cooked until some of its grains split.

Cooked rice is a food on which *Bacillus cereus* can grow, and leftover rice should be cooled quickly and refrigerated, as described in the entry on rice and *Bacillus cereus*.`,
    sources: [{ work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" }, { work: "tsuji" }, { work: "alexander" }, { work: "hazan" }],
    related: ["rice", "cooking-rice", "risotto", "pilaf", "rice-and-bacillus-cereus"],
  },
  {
    slug: "conversions",
    kind: "table",
    name: "Conversions",
    summary: "Australian cup and spoon measures, how they differ from American and British ones, and the weight of a cup of common ingredients.",
    body: `Australian recipes measure by weight and by metric volume, using cups and spoons of standard sizes. Those sizes differ, in small but sometimes important ways, from the cups and spoons of the United States and the United Kingdom, whose recipes are common in Australian kitchens. This table gives the Australian measures, their American and British counterparts, and the weight of a cup of the ingredients most often measured by volume.

## Australian measures

The Australian standard metric cup holds 250 ml, the tablespoon 20 ml and the teaspoon 5 ml. The 20 ml tablespoon is peculiar to Australia; the tablespoon of the United States, the United Kingdom, New Zealand and most of the world holds 15 ml. A recipe from elsewhere that calls for a tablespoon therefore means three Australian teaspoons, not four, and when the ingredient is salt, baking powder, bicarbonate of soda or gelatine, the difference can be noticeable. The difference in cups is smaller: an American cup holds about 237 ml, so a cup of liquid differs by about 5 per cent, which rarely matters.

British recipes now mostly give weights and millilitres. Older ones use imperial measures, in which a pint holds 20 fluid ounces, about 568 ml, against the American pint of 16 fluid ounces, about 473 ml.

## Weighing and measuring

Liquids measure reliably by volume. Dry ingredients do not, since the weight of a cup of flour depends on whether it is spooned in lightly, scooped from the bag or packed down, and can vary by 20 per cent or more. For baking especially, weighing is more accurate, and the figures in the table are for converting a recipe given in cups to grams, not a recommendation to measure by cup. The weights are those commonly used in Australian recipes, for ingredients spooned into the cup and levelled, except where the table says packed; American references give somewhat lower figures for flour, partly because the American cup is smaller and partly because their convention for filling it differs.

1 ml of water weighs 1 g, and a 250 ml cup of water or milk 250 g. Oils weigh slightly less, about 230 g a cup, and honey and syrups considerably more.`,
    columns: ["Measure or ingredient", "Australian", "Other"],
    rows: [
      ["Cup", "250 ml", "United States, about 237 ml (240 ml on nutrition labels)"],
      ["Tablespoon", "20 ml (4 teaspoons)", "United States, United Kingdom and New Zealand, 15 ml (3 teaspoons)"],
      ["Teaspoon", "5 ml", "5 ml"],
      ["Pint", "Not used", "Imperial, 568 ml; United States, 473 ml"],
      ["Fluid ounce", "Not used", "Imperial, 28.4 ml; United States, 29.6 ml"],
      ["Ounce (weight)", "28 g (30 g in many recipes)", "28.35 g"],
      ["Pound", "450 g (500 g in many recipes)", "454 g"],
      ["Plain or self-raising flour, 1 cup", "150 g", ""],
      ["Bread flour, 1 cup", "160 g", ""],
      ["Cornflour, 1 cup", "150 g", ""],
      ["White, caster or raw sugar, 1 cup", "220 g", ""],
      ["Brown sugar, firmly packed, 1 cup", "220 g", ""],
      ["Icing sugar, 1 cup", "160 g", ""],
      ["Butter, 1 cup", "250 g", "United States, 1 stick is 113 g (½ cup)"],
      ["Honey or golden syrup, 1 cup", "350 to 360 g", ""],
      ["White rice, raw, 1 cup", "200 g", ""],
      ["Rolled oats, 1 cup", "90 g", ""],
      ["Cocoa powder, 1 cup", "100 g", ""],
      ["Desiccated coconut, 1 cup", "80 g", ""],
      ["Almond meal, 1 cup", "120 g", ""],
      ["Cheddar, coarsely grated, 1 cup", "120 g", ""],
      ["Parmesan, finely grated, 1 cup", "80 g", ""],
    ],
    notes: `The weight of a cup of flour in American recipes is commonly given as about 120 to 130 g, against 150 g in Australian ones; a cake recipe converted from American cups at the Australian figure will be heavier in flour than its author intended.

Butter is sold in Australia in 250 g blocks, which are conveniently a cup. Most Australian recipes assume eggs of about 60 g in the shell.

Temperatures for ovens are converted in the table of oven temperatures.`,
    sources: [{ work: "alexander" }, { work: "ratio" }],
    related: ["scales-and-measuring", "oven-temperatures", "substitutions", "ratios"],
  },
  {
    slug: "substitutions",
    kind: "table",
    name: "Substitutions",
    summary: "What can stand in for an ingredient a recipe calls for, in what quantity, and what changes as a result.",
    body: `A recipe sometimes calls for an ingredient that is not in the pantry, or not sold in Australia, or not suited to a particular household. Many such ingredients have a substitute that will do the same work, if not always exactly as well. This table gives the common substitutions, the quantities in which they are used, and what difference they make.

## Using a substitute

A substitute works when it does the same job in the recipe, and the job is not always the obvious one. Buttermilk in a scone or a pancake is there partly for its flavour and partly for its acid, which reacts with bicarbonate of soda to raise the mixture; a substitute must supply the acid. Cream of tartar in a meringue is an acid that steadies the egg white foam; another acid will serve. Caster sugar in a cake dissolves quickly and creams well with butter, which is a matter of crystal size, and granulated sugar ground finer does the same.

Baking is less forgiving of substitution than cooking on the stove, since the proportions of flour, fat, sugar, liquid, egg and leavening are interdependent, and changing one ingredient may unbalance the others. Savoury cooking can usually absorb a substitute with tasting and adjustment. The quantities given are for Australian measures, with the 20 ml tablespoon.`,
    columns: ["Ingredient", "Substitute", "Notes"],
    rows: [
      [
        "Buttermilk, 1 cup",
        "1 cup milk with 1 tablespoon lemon juice or white vinegar, stood 5 to 10 minutes",
        "Thinner than buttermilk; plain yoghurt thinned with milk is closer in body.",
      ],
      [
        "Self-raising flour, 1 cup",
        "1 cup plain flour with 2 teaspoons baking powder, sifted together",
        "The proportion used in Australian kitchens and by most flour millers' guides.",
      ],
      [
        "Cake flour (American)",
        "Plain flour with about an eighth of its weight replaced by cornflour",
        "Lowers the protein for a finer, more tender crumb. Use maize cornflour, not wheaten.",
      ],
      ["Bread flour", "Plain flour", "Lower in protein; the dough is softer and the loaf less open and chewy."],
      ["Caster sugar", "White sugar, processed in a blender for a minute", "Do not process so long that it turns to icing sugar."],
      ["Brown sugar, 1 cup", "1 cup white sugar with 1 to 2 tablespoons molasses or treacle", "Mix thoroughly; dark brown takes the larger amount."],
      ["Icing sugar", "White sugar, ground very fine in a spice grinder", "Commercial icing sugar mixture contains some starch; pure icing sugar does not."],
      ["Cream of tartar, ½ teaspoon (in meringue)", "1 teaspoon lemon juice or white vinegar", "For stabilising egg whites only."],
      ["Baking powder, 1 teaspoon", "¼ teaspoon bicarbonate of soda with ½ teaspoon cream of tartar", "Use at once; it has no slow-acting component."],
      [
        "Egg, 1, in baking",
        "1 tablespoon ground linseed (flaxseed) with 3 tablespoons water, stood until thick; or 3 tablespoons aquafaba",
        "Binds but does not raise or set as egg does; suits muffins, biscuits and pancakes better than sponges.",
      ],
      [
        "Fresh herbs, 1 tablespoon",
        "1 teaspoon dried herbs",
        "Dried herbs are added early in cooking, fresh ones mostly at the end. Basil, parsley and coriander dry poorly.",
      ],
      [
        "Fresh yeast, 25 g",
        "About 8 to 10 g instant dried yeast, or 12 g active dried yeast",
        "Instant dried is mixed into the flour; active dried is first dissolved in warm water.",
      ],
      ["Dried yeast, 1 sachet", "7 g, about 2¼ teaspoons", "For recipes that give yeast by the spoon or the packet."],
      ["Sour cream", "Plain Greek-style yoghurt", "Sharper and lower in fat; more likely to split if boiled."],
      ["Crème fraîche", "Sour cream, or cream soured with a little buttermilk", "Sour cream curdles more readily when boiled."],
      ["Wine in a braise or sauce", "Stock with a little wine vinegar or lemon juice", "Supplies liquid and acid, without the wine's flavour."],
      ["Cornflour for thickening, 1 tablespoon", "2 tablespoons plain flour", "Flour must be cooked for some minutes and gives a more opaque sauce."],
    ],
    notes: `Australian cornflour may be made from maize or from wheat, and wheaten cornflour contains gluten; the packet says which.

Converting yeast is approximate. Bakers commonly take instant dried yeast as about a third to two-fifths of the weight of fresh yeast, and active dried yeast as about half, and sources differ within that range. Rising times should be judged by the dough rather than the clock after any change of yeast.`,
    sources: [{ work: "alexander" }, { work: "bakewise" }, { work: "pro-chef" }],
    related: ["conversions", "leaveners", "flour", "sugars-and-sweeteners", "yeast-and-fermentation"],
  },
];
