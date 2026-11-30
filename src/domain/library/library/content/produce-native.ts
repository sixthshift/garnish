import type { Entry } from "../entry";

const MCGEE6 = { work: "mcgee", where: "Chapter 6, A Survey of Common Vegetables" } as const;
const MCGEE7 = { work: "mcgee", where: "Chapter 7, A Survey of Common Fruits" } as const;

export const produceNative: readonly Entry[] = [
  {
    slug: "stalks-and-bulbs",
    kind: "family",
    parent: "produce",
    name: "Stalks and bulbs",
    summary: "Celery, fennel, the globe artichoke, radishes and bean sprouts, vegetables of unrelated families grouped by how the cook uses them.",
    body: `The vegetables gathered here do not form a botanical family. Celery and fennel are umbellifers, members of the *Apiaceae* with the carrot, parsnip, parsley and coriander. The globe artichoke is a thistle of the daisy family, *Asteraceae*. The radish is a brassica, a relative of the cabbage and the turnip, and the bean sprout is the germinated seed of a legume. What they share is a place in the kitchen: each is eaten for a stem, a bud, a swollen leaf base, a root or a shoot rather than for a leaf or a fruit, and each is as useful raw as cooked.

## Structure and texture

Celery and fennel are built from leaf stalks. In celery the stalks, botanically *petioles*, grow long and separate; in Florence fennel their bases swell and overlap into a bulb. Both are crisp because their cells are full of water under pressure, and both carry tough strands of supporting tissue that run their length, the "strings" of celery. Cutting across these strands, thinly, gives the most tender result raw. The artichoke is an immature flower head, and only a small part of it is eaten: the fleshy base of each bract and the *heart*, the receptacle on which the flower would have formed. The radish is a swollen root, crisp and watery, and the bean sprout is mostly water held in the elongated cells of a young shoot.

## Flavour

Each has a distinct chemistry. Celery owes its aroma chiefly to compounds called *phthalides*, which McGee notes also enhance the perception of other flavours, one reason celery is a foundation of stocks and the French mirepoix. Fennel's sweet anise scent comes from *anethole*, the compound that flavours anise and star anise. The artichoke contains *cynarin* and related compounds that make water or wine tasted after it seem sweet. The radish has the mustard oils of the brassicas, formed when its tissue is cut, which give it its bite. Bean sprouts are mild and grassy, valued for texture more than flavour.

## Choosing among them

Celery is the most constant of the group, available all year and used as an aromatic base as often as a vegetable in its own right. Fennel serves both ways too, shaved raw into salads or braised until soft and sweet, and is best through the cooler months. The artichoke is a seasonal vegetable of spring and the most work to prepare. Radishes are among the quickest of vegetables to grow and are eaten mostly raw, though the large daikon of East Asian cooking is simmered, pickled and grated. Bean sprouts belong to the cooking of East and South-East Asia, added to soups, noodles and stir-fries in the last moments so that they stay crisp.`,
    groups: [
      { title: "Stalks and bulbs", members: ["celery", "fennel"] },
      { title: "A flower bud", members: ["globe-artichoke"] },
      { title: "A root", members: ["radish"] },
      { title: "A shoot", members: ["bean-sprouts"] },
    ],
    sources: [MCGEE6, { work: "alexander" }, { work: "larousse" }],
    related: ["plants-in-the-kitchen", "mirepoix", "brassicas", "roots-and-tubers"],
  },
  {
    slug: "celery",
    kind: "ingredient",
    parent: "stalks-and-bulbs",
    name: "Celery",
    summary: "The long, ribbed leaf stalks of a Mediterranean umbellifer, eaten raw for their crunch and cooked as an aromatic base.",
    aka: [
      "celery stalks",
      "celery stalk",
      "celery sticks",
      "celery stick",
      "celery heart",
      "celery hearts",
      "celery leaves",
      "stick of celery",
      "sticks of celery",
    ],
    body: `The celery of the greengrocer, *Apium graveolens* var. *dulce*, descends from a wild marsh plant of the Mediterranean and western Asia, long used as a medicinal and flavouring herb before Italian and French gardeners of the sixteenth and seventeenth centuries bred it for large, mild, tender stalks. The same species has given celeriac, grown for its swollen base, and a leaf celery grown for its foliage. Celery seed, sold as a spice, comes from the plant as well.

## Structure

What is sold as a head of celery is a cluster of leaf stalks, or *petioles*, joined at the base. The outer stalks are greener, more fibrous and more strongly flavoured; the inner ones, the *heart*, are pale, tender and sweet. Along the outer face of each stalk run the strings, bundles of thick-walled supporting cells that do not soften in cooking. They can be pulled away with a peeler or the tip of a knife, or made unobtrusive by slicing the stalk thinly across them. The leaves are as aromatic as the stalks and are used as a herb.

## In the kitchen

Celery's flavour comes largely from phthalides, which give it its characteristic smell and, as McGee observes, deepen the savouriness of other ingredients cooked with it. It is accordingly one of the aromatic vegetables that begin a great many dishes: with onion and carrot in the French mirepoix and the Italian *soffritto*, and with onion and green capsicum in the "holy trinity" of Louisiana cooking. It goes into stocks, soups, braises and stuffings. As a vegetable it is braised in stock until tender, served in a gratin, or eaten raw in salads such as the Waldorf, where its crunch and slight bitterness balance apple and walnuts.

## Buying and storing

Stalks should be firm and glossy, snapping cleanly when bent, with fresh leaves. Limp celery has lost water rather than gone off, and it can be partly revived in iced water. Wrapped and refrigerated, a head keeps for two weeks or more. Celery is grown in Australia throughout the year, with Victoria the largest producer and Queensland, Western Australia and South Australia supplying much of the rest, and it has no marked season.`,
    substitutes: [
      { slug: "fennel", name: "Fennel", note: "Sweeter, with anise; for braises and salads" },
      { slug: "celeriac", name: "Celeriac", note: "The same flavour, in a soup or stock" },
    ],
    sources: [MCGEE6, { work: "alexander" }],
    related: ["mirepoix", "stock", "celeriac", "stalks-and-bulbs"],
  },
  {
    slug: "fennel",
    kind: "ingredient",
    parent: "stalks-and-bulbs",
    name: "Fennel",
    summary: "The white, overlapping bulb of Florence fennel, crisp and anise-scented raw and mild and sweet when cooked.",
    aka: ["fennel bulb", "fennel bulbs", "baby fennel", "florence fennel", "finocchio", "fennel fronds"],
    body: `The bulb sold as fennel is Florence fennel, *Foeniculum vulgare* var. *azoricum*, a form of the fennel plant bred in Italy for the thick leaf bases that overlap to form a bulb at the foot of the stems. The Italian name, *finocchio*, is used in Australian markets as well. The common fennel from which it descends is grown for its seed and its fronds, and has naturalised as a roadside weed across much of southern Australia; the seed is described with the spices.

## Character

The bulb is crisp, juicy and pale, with a fresh, sweet, anise flavour from *anethole*, the same aromatic compound that flavours anise and star anise. The scent is strongest raw and softens greatly with cooking, as the anethole is driven off and the bulb's sugars come forward. The feathery fronds have the same flavour in a lighter form, and the hollow stalks, which are tough, are best used in stocks.

## In the kitchen

Raw fennel is sliced very thinly, ideally on a mandoline, and dressed with lemon and olive oil, often with orange, parmesan or rocket. It is braised in stock or with tomato until soft, roasted in wedges until browned at the edges, grilled, or baked in a gratin. Its affinity with fish is old and strong, in Provençal fish stews and in whole fish baked on a bed of fennel stalks, and it pairs with pork, citrus, olives and anise spirits.

## Buying and storing

Choose firm, heavy, white bulbs without brown patches or splits, with bright green fronds if they are still attached. Rounder bulbs are generally more tender than long, flat ones. Fennel keeps for about a week in the refrigerator, though its aroma fades with time. It is grown in Australia for most of the year and is at its best in the cooler months, from late autumn into spring.`,
    substitutes: [{ slug: "celery", name: "Celery", note: "Without the anise; for braising or salads" }],
    months: [5, 6, 7, 8, 9],
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["fennel-seed", "braising", "roasting-vegetables", "fish"],
  },
  {
    slug: "globe-artichoke",
    kind: "ingredient",
    parent: "stalks-and-bulbs",
    name: "Globe artichoke",
    summary: "The unopened flower head of a large thistle, eaten for the fleshy bases of its bracts and its tender heart.",
    aka: ["globe artichokes", "artichoke", "artichokes", "artichoke heart", "artichoke hearts", "baby artichokes"],
    body: `A Mediterranean thistle bred from the wild cardoon, the globe artichoke (*Cynara cardunculus* var. *scolymus*) is grown for its flower head. The head is cut while still immature, before it opens. It is unrelated to the Jerusalem artichoke, which is the tuber of a sunflower. Victoria grows most of the Australian crop, much of it in the market gardens of Werribee South, west of Melbourne, with smaller plantings in Western Australia, New South Wales and South Australia.

## Structure

The head is made of overlapping *bracts*, the tough, scale-like leaves, each with a small fleshy pad at its base. They are set on a broad, fleshy base, the *heart*, which is the best part of the vegetable. Between the bracts and the heart, in a mature artichoke, lies the *choke*, a mass of fine hairs that would have become the flowers, which is inedible and is scraped away. Small or young artichokes have little or no choke and can be eaten almost whole once their outer bracts are removed.

## Preparation

Cut artichoke tissue browns quickly in air, because enzymes act on its phenolic compounds, and the cut surfaces are rubbed with lemon and the prepared pieces held in water acidulated with lemon juice. To serve whole, the stem is cut flush, the top third sliced off and the sharp tips of the remaining bracts trimmed with scissors. To prepare hearts, the outer bracts are snapped back until the pale inner ones are reached, the top is cut away, the base pared, and the choke removed with a spoon.

## Cooking

Whole artichokes are boiled or steamed until a bract pulls away easily and the base is tender when pierced, usually between twenty and forty minutes depending on size, and are eaten bract by bract, dipped in melted butter, vinaigrette or hollandaise. Hearts are braised with olive oil, garlic and herbs, as in the Roman *carciofi alla romana*, fried, as in *carciofi alla giudia*, or added to risottos, pasta and pies. Artichokes contain *cynarin* and chlorogenic acid, which make what is tasted afterwards seem sweet, and they are notoriously difficult to match with wine.

## Buying and season

Good artichokes are heavy, with tightly closed, squeaky bracts. Spreading or dry bracts indicate age. They keep for several days refrigerated in a bag. Australian artichokes are sold from late autumn to late spring, with the heaviest supply from late winter to mid spring, August to October.`,
    months: [8, 9, 10],
    sources: [MCGEE6, { work: "alexander" }, { work: "hazan" }],
    related: ["acid", "boiling-and-simmering", "hollandaise-and-bearnaise", "stalks-and-bulbs"],
  },
  {
    slug: "radish",
    kind: "ingredient",
    parent: "stalks-and-bulbs",
    name: "Radish",
    summary: "The crisp, peppery root of a brassica, eaten raw as small red radishes and cooked, grated and pickled as the large white daikon.",
    aka: [
      "radishes",
      "red radish",
      "red radishes",
      "french breakfast radish",
      "french breakfast radishes",
      "daikon",
      "daikon radish",
      "white radish",
      "mooli",
      "korean radish",
    ],
    body: `*Raphanus sativus*, the radish, is a member of the mustard family, *Brassicaceae*, and probably originated in the region from the eastern Mediterranean to China. It is grown for its swollen root, which takes very different forms. The small, round, red radish of Western cooking, and the elongated red-and-white French breakfast radish, are ready to pull within about four weeks of sowing. The **daikon**, Japanese for "great root", is a long white radish that may weigh a kilogram or more; similar radishes are the Indian *mooli* and the stouter Korean *mu*.

## Flavour

Radishes contain glucosinolates, the sulfur compounds of the brassica family, which an enzyme converts into pungent mustard oils when the tissue is cut or chewed. The heat is concentrated in the skin, and it varies with the variety and with the growing conditions: radishes grown quickly in cool weather with plenty of water are mild and crisp, and those grown slowly in heat are hot and woody. Cooking destroys the enzyme and leaves a mild, sweet, slightly turnip-like vegetable.

## In the kitchen

Small radishes are eaten raw, sliced into salads, served whole with butter and salt in the French manner, or quick-pickled. They may also be roasted or braised briefly in butter, and their leaves cooked like any green. Daikon is grated raw as *daikon oroshi* to accompany tempura, grilled fish and soba, simmered until translucent in Japanese *oden* and other braises, which it absorbs into without falling apart, cut into cubes for the Korean kimchi *kkakdugi*, and pickled. Its flavour is milder than a red radish's, and its texture crisp and juicy.

## Buying and storing

Radishes should be firm and smooth, without cracks or sponginess; a radish that gives when squeezed is pithy inside. The leaves draw moisture from the root and are removed before storage, after which radishes keep a week or more in the refrigerator. A daikon should be heavy and taut-skinned. Both are grown in Australia year round and are best in the cooler months.`,
    substitutes: [{ slug: "turnip", name: "Turnip", note: "For cooking, in place of daikon" }],
    sources: [MCGEE6, { work: "tsuji" }, { work: "alexander" }],
    related: ["brassicas", "quick-pickles", "lacto-fermentation", "dashi"],
  },
  {
    slug: "bean-sprouts",
    kind: "ingredient",
    parent: "stalks-and-bulbs",
    name: "Bean sprouts",
    summary: "The crisp, pale shoots of germinated mung beans, added at the last moment to soups, noodles and stir-fries.",
    aka: ["bean sprout", "beansprouts", "mung bean sprouts", "mung bean sprout", "soybean sprouts", "soy bean sprouts", "silver sprouts"],
    body: `Bean sprouts are the young shoots of beans germinated in water, in the dark, over a few days. Those sold in Australia are almost always sprouts of the mung bean, *Vigna radiata*, with a fat white stem, a small yellow-green head and a thread-like root. Soybean sprouts, larger and with a bigger yellow head and a nuttier taste, are the sprout of Korean cooking, where they are blanched and seasoned as *kongnamul*.

## Character

During germination the bean draws on its stored starch and protein to build a shoot, and the result is mostly water: crisp, juicy, faintly sweet and grassy. They are used for that crispness, which does not last: bean sprouts wilt within a minute of high heat and become limp and watery if cooked longer.

## In the kitchen

They are added at the end of cooking or raw: tossed through a stir-fry or pad thai in its final moments, piled on a bowl of pho or laksa so that the hot broth barely cooks them, rolled into fresh spring rolls, or blanched for a few seconds and dressed with sesame oil and salt. In refined Cantonese cooking the heads and roots are pinched off to leave only the white stems, called silver sprouts.

## Safety

Sprouts carry a particular food-safety risk. The warm, moist conditions in which seeds are germinated also favour bacteria, including *Salmonella* and pathogenic *E. coli*, that may be present on the seed, and sprouts have been the source of many outbreaks of food poisoning around the world. In Australia their commercial production is governed by a standard of its own in the Food Standards Code, the primary production and processing standard for seed sprouts (Standard 4.2.6). Australian health authorities advise people at higher risk, among them pregnant women, older people and those with weakened immunity, to eat sprouts only when they have been cooked until steaming hot.

## Buying and storing

Choose sprouts that are white, firm and dry, without browning, sliminess or a sour smell. They are very perishable and should be refrigerated and used within two days. They are available all year.`,
    sources: [{ work: "fsanz" }, MCGEE6, { work: "young" }],
    related: ["stir-frying", "legumes", "cross-contamination", "noodles"],
  },
  {
    slug: "more-fruit",
    kind: "family",
    parent: "fruit",
    name: "More fruit",
    summary: "Grapes, melons, figs, kiwifruit, pomegranates, rhubarb, lychees, persimmons and feijoas, the fruit that sit outside the main groups.",
    body: `The fruits in this family do not share a botanical lineage. They are the fruit grown and sold in Australia that do not belong with citrus, stone fruit, apples and pears, berries or the tropical fruits, and they come from a wide spread of plant families and climates: the grapevine of the Mediterranean and western Asia, the melons of Africa and Asia, the fig and pomegranate of the ancient Near East, the kiwifruit, lychee and persimmon of China, and the feijoa of South America. Rhubarb, which is a leaf stalk, is included because it is cooked and eaten as a fruit.

## How they differ

Their botany shapes how they are bought and handled. Some are *non-climacteric*, gaining no sugar after harvest, and must be picked ripe and bought ripe: grapes, lychees, pomegranates and watermelons among them. Others are *climacteric* and continue to ripen off the plant: kiwifruit, persimmons and feijoas soften and sweeten on the bench, and the kiwifruit is routinely harvested firm and ripened later. Some have characteristic constituents with consequences in the kitchen. The kiwifruit contains a protein-digesting enzyme that prevents gelatine from setting; the astringent persimmon is inedible until its tannins have been rendered insoluble by full ripening; rhubarb leaves contain enough oxalic acid that they must never be eaten.

## Season

Between them they cover much of the year. Lychees, melons and grapes are fruits of summer; figs come at the end of summer and into autumn; feijoas, persimmons, pomegranates and Australian kiwifruit are fruits of autumn; rhubarb is grown and sold for most of the year.

## Storage

Figs, lychees and ripe feijoas are among the most perishable of all fruit and last only a few days; grapes keep a week or so refrigerated; whole melons and pomegranates keep for weeks, the pomegranate for months in the refrigerator, its rind drying while the seeds inside stay sound. Firm kiwifruit and astringent persimmons are bought to be ripened at home, at room temperature and away from the refrigerator until they soften. Fruit from warm climates, melons and lychees among them, keeps its flavour best when it is chilled only briefly before serving rather than stored long in the cold.

## Choosing among them

Most are eaten raw and need little more than choosing well. Grapes, melons, lychees and figs are at their best fresh and chilled only lightly. Pomegranate seeds, figs and kiwifruit cross readily into savoury dishes and salads. Rhubarb, sour and stringy raw, is always cooked with sugar. Quinces are described with the apples and pears.`,
    groups: [
      { title: "Vines", members: ["grapes", "kiwifruit"] },
      { title: "Melons", members: ["watermelon", "rockmelon", "honeydew"] },
      { title: "Trees and shrubs", members: ["figs", "pomegranate", "lychee", "persimmon", "feijoa"] },
      { title: "Cooked as fruit", members: ["rhubarb"] },
    ],
    sources: [MCGEE7, { work: "alexander" }, { work: "larousse" }],
    related: ["fruit", "ripening", "tropical-fruit", "berries"],
  },
  {
    slug: "grapes",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Grapes",
    summary: "The table grapes of the grapevine, sweet, thin-skinned berries grown in Australia chiefly along the Murray and in the warm north.",
    aka: ["grape", "table grapes", "red grapes", "green grapes", "black grapes", "white grapes", "seedless grapes"],
    body: `The grapevine, *Vitis vinifera*, is native to the region between the Mediterranean and the Caspian Sea and is among the oldest of cultivated fruits. Most of the world's crop is grown for wine. *Table grapes* are varieties bred for eating: larger, with thinner skins, firmer flesh and, in most modern varieties, no seeds.

## Kinds

Australian table grapes are sold by colour more often than by name. Among the established varieties are the green Thompson Seedless, also called sultana, which is dried for sultanas; the Menindee Seedless, an early green grape; the red Crimson Seedless; the large, seeded Red Globe; and the black Autumn Royal. Newer varieties are introduced continually. The Sunraysia district around Mildura and Robinvale in north-western Victoria and the nearby Murray regions produce most of the crop, with earlier fruit from the Northern Territory, Queensland and Western Australia.

## Character

Grapes are non-climacteric. They gain no sugar after picking and are harvested ripe, so a sour grape in the shop will not improve. The pale, waxy *bloom* on the skin is a natural coating that reduces moisture loss, and its presence is a sign of careful handling. A fresh bunch has green, flexible stems and plump berries firmly attached; brown, brittle stems and loose fruit indicate age.

## In the kitchen

Grapes are eaten fresh, with cheese, and in fruit salads. They roast well, with sausages, quail or chicken, where they burst and their juice mixes with the pan juices, and they are baked into Italian *schiacciata con l'uva*. The tart juice of unripe wine grapes, *verjuice*, is an old seasoning revived in Australia from the 1980s. Vine leaves, blanched or brined, wrap Greek and Turkish dolmades.

## Storing and season

Grapes are refrigerated unwashed in a bag and keep for a week or so; they are washed just before serving. The Australian season begins in the north in late spring and runs in the south from late December into May, with most fruit sold from January to April.`,
    months: [1, 2, 3, 4],
    sources: [MCGEE7, { work: "alexander" }],
    related: ["more-fruit", "ripening", "cheese", "roasting"],
  },
  {
    slug: "watermelon",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Watermelon",
    summary: "A large, red-fleshed melon of African origin, crisp and very juicy, eaten chilled through the Australian summer.",
    aka: ["watermelons", "seedless watermelon", "seedless watermelons"],
    body: `A vine of the gourd family, *Cucurbitaceae*, the watermelon (*Citrullus lanatus*) was domesticated in Africa and grown in the Nile valley in antiquity. It belongs to a different genus from the rockmelon and honeydew. The flesh is usually red, from the pigment lycopene, which also colours tomatoes, though yellow-fleshed varieties are grown, and it is around 90 per cent water.

## Kinds

Most watermelons sold in Australia are seedless. They are *triploid* hybrids, with three sets of chromosomes, which cannot form mature seeds, and they carry only small, soft, white seed coats. The older seeded varieties remain in some markets. Watermelons are sold whole, as large oblongs of several kilograms or as smaller round "personal" melons, and in halves and quarters.

## Ripeness

The watermelon is non-climacteric and does not sweeten after picking, so ripeness must be judged at purchase. A ripe melon is heavy for its size, with a dull rather than glossy rind and a creamy-yellow patch, the *field spot*, where it lay on the ground; a white or greenish field spot suggests it was picked early. A cut melon should have firm, deeply coloured flesh without white streaks or a mealy, separating texture.

## In the kitchen

Watermelon is eaten chilled, on its own or in fruit salads, and pairs with feta, mint, lime and chilli in salads. It is juiced, made into granitas and sorbets, and in parts of the world the rind is pickled. It can be grilled briefly, which concentrates its flavour on the surface.

## Storing and season

A whole watermelon keeps for a week or more at cool room temperature. Once cut, it is wrapped and refrigerated and eaten within a few days. Watermelons are grown in Australia all year, in Queensland, the Northern Territory and Western Australia through the cooler months, and are at their best and cheapest in summer.`,
    months: [12, 1, 2],
    sources: [MCGEE7, { work: "alexander" }],
    related: ["rockmelon", "honeydew", "more-fruit", "ripening"],
  },
  {
    slug: "rockmelon",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Rockmelon",
    summary: "The netted, orange-fleshed muskmelon called cantaloupe in North America, sweet and strongly perfumed when ripe.",
    aka: ["rockmelons", "cantaloupe", "cantaloupes", "cantaloup", "rock melon"],
    body: `The rockmelon is a variety of *Cucumis melo*, the melon species that also includes the honeydew, and a member of the gourd family. It is the netted, orange-fleshed muskmelon known in North America as the cantaloupe. In Europe that name belongs to a different, smooth-ribbed melon, the true cantaloupe of France and Italy. The orange colour of the flesh comes from beta-carotene.

## Ripeness

Unlike the watermelon, the rockmelon is climacteric. Its aroma and softness develop after picking, but its sweetness does not, because the melon stores no starch from which to make more sugar; all its sugar comes from the vine. A melon picked early stays bland however long it is kept. At full ripeness the stem separates cleanly from the fruit, leaving a smooth, slightly sunken scar, a stage growers call *full slip*. A ripe rockmelon has a strong, sweet smell at the stem end, a creamy rather than green background colour beneath the netting, and gives slightly at the blossom end.

## Safety

The raised netting of the rind can hold soil and bacteria, which a knife may carry into the flesh. In 2018 an outbreak of listeriosis in Australia, traced to rockmelons from a single farm in the New South Wales Riverina, caused seven deaths and a miscarriage. A rockmelon should be scrubbed under running water and dried before it is cut, cut melon refrigerated, and pre-cut melon avoided by pregnant women, older people and those with weakened immunity, as Australian food-safety authorities advise.

## In the kitchen

It is eaten chilled, on its own, in fruit salads and with prosciutto, and blended into drinks, sorbets and chilled soups. It pairs with mint, ginger, lime and port.

## Storing and season

An underripe rockmelon softens and grows more fragrant over a day or two at room temperature. Once ripe or cut it is refrigerated and used within a few days. Rockmelons are grown somewhere in Australia all year and are at their best in summer.`,
    substitutes: [{ slug: "honeydew", name: "Honeydew", note: "Milder and less fragrant" }],
    months: [12, 1, 2],
    sources: [MCGEE7, { work: "fsanz" }, { work: "alexander" }],
    related: ["honeydew", "watermelon", "cured-meats", "cross-contamination"],
  },
  {
    slug: "honeydew",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Honeydew",
    summary: "A smooth-skinned muskmelon with pale green, very sweet and juicy flesh and a mild scent.",
    aka: ["honeydew melon", "honeydew melons", "honeydews", "honey dew"],
    body: `Like the rockmelon, the honeydew is a variety of *Cucumis melo*. It belongs to the smooth-skinned group sometimes called winter melons for their good keeping. Its rind is smooth and pale, cream to yellowish when ripe, and its flesh pale green, dense, very sweet and juicy, with a milder perfume than the rockmelon's. Orange-fleshed honeydews are grown as well.

## Ripeness

The honeydew does not separate from its stem when ripe, as the rockmelon does, and it is cut from the vine. Because it is often harvested before full maturity, choosing a good one takes some care. A ripe honeydew is heavy, with a creamy or faintly golden rather than greenish-white skin that feels slightly waxy or tacky, gives a little at the blossom end, and has a faint sweet smell. A hard, green-white melon with no scent will soften somewhat at room temperature but will not become much sweeter.

## In the kitchen

Honeydew is eaten as rockmelon is: chilled, in fruit salads, with cured ham, blended into drinks and sorbets, or paired with mint, lime and ginger. Its colour makes it a contrast to orange and red fruit, and its sweetness makes it the melon most often cut into balls for fruit platters.

## Storing and season

Whole honeydews keep longer than other melons, for a week or two in a cool place. The rind should be washed before cutting, as with any melon, and cut fruit wrapped, refrigerated and used within a few days. Honeydews are produced in Australia in smaller numbers than rockmelons, through the year, and are best in summer.`,
    substitutes: [{ slug: "rockmelon", name: "Rockmelon", note: "More perfumed, orange flesh" }],
    months: [12, 1, 2],
    sources: [MCGEE7, { work: "alexander" }],
    related: ["rockmelon", "watermelon", "more-fruit"],
  },
  {
    slug: "figs",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Figs",
    summary: "The soft, honey-sweet fruit of the fig tree, an inside-out flower full of tiny seeds, at its best for a few weeks in late summer.",
    aka: ["fig", "fresh figs", "fresh fig", "black figs", "green figs", "brown figs"],
    body: `*Ficus carica*, the fig, is a tree of western Asia and the eastern Mediterranean and one of the first plants to have been cultivated. What is eaten as its fruit is a *syconium*, a hollow, fleshy receptacle lined on its inner surface with hundreds of tiny flowers, each of which becomes one of the small, crunchy "seeds". A small opening at the base, the *eye*, connects the inside with the air. In the wild, figs are pollinated by a specialised wasp that enters through the eye, but the common fig grown in Australia sets fruit without pollination.

## Kinds

Figs are sold by skin colour: black or purple, such as Black Genoa; brown, such as Brown Turkey; and green or white, such as White Adriatic, whose flesh is a vivid red. Many trees bear two crops: a small early crop, the *breba*, on the previous year's wood in late spring or early summer, and the main crop on new growth at the end of summer.

## Ripeness and handling

Figs ripen fully only on the tree and must be picked ripe, so they are among the most perishable of fruits. A ripe fig is soft, slightly drooping on its stem, often with a split skin or a drop of syrup at the eye, and smells sweet. Underripe figs exude a white, milky latex from the stem, which can irritate the skin. Ripe figs bruise easily, keep only two or three days, and are best refrigerated only if they cannot be eaten that day, then returned to room temperature.

## In the kitchen

Figs are eaten raw, skin and all, and are classically paired with prosciutto, goat's cheese, blue cheese, honey, walnuts and almonds. They are roasted or grilled with honey or wine, baked into tarts, poached, and made into jam. Dried figs are a separate product with a concentrated, chewy sweetness.

## Season

Australian figs are at their best from February to April, with earlier fruit from warmer districts.`,
    months: [2, 3, 4],
    sources: [MCGEE7, { work: "alexander" }, { work: "thesaurus" }],
    related: ["more-fruit", "cheese", "cured-meats", "jam-and-pectin"],
  },
  {
    slug: "kiwifruit",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Kiwifruit",
    summary: "The fuzzy-skinned berry of a Chinese vine, with bright green or gold flesh, sharp and sweet, and an enzyme that digests protein.",
    aka: ["kiwi fruit", "kiwi", "kiwis", "kiwifruits", "gold kiwifruit", "green kiwifruit", "chinese gooseberry"],
    body: `Kiwifruit come from a woody vine, *Actinidia deliciosa*, native to the Yangtze valley of China, where the fruit was gathered wild. Seeds taken to New Zealand early in the twentieth century gave rise to the modern crop, and New Zealand growers, who had sold it as the Chinese gooseberry, renamed it *kiwifruit* for export in 1959. The green-fleshed Hayward is the standard variety. Gold kiwifruit, with smooth, almost hairless skin and sweeter, less acid yellow flesh, are varieties of the related *A. chinensis*.

## Character

The flesh is bright green from chlorophyll, which the fruit retains when ripe, set around a pale core with a ring of tiny black seeds. It is sweet and sharp, and its vitamin C content is high. Kiwifruit contains *actinidin*, an enzyme that breaks down protein. Raw kiwifruit will prevent gelatine from setting, will curdle and turn bitter milk-based desserts if left in contact with them, and can be used to tenderise meat. Cooking destroys the enzyme.

## Ripening

Kiwifruit is harvested mature but hard, stored, and ripened afterwards. It is climacteric and softens and sweetens at room temperature over several days, faster in a bag with an apple or banana, whose ethylene hastens the process. It is ripe when it yields to gentle pressure. Hard fruit keeps for weeks in the refrigerator; ripe fruit for about a week.

## In the kitchen

It is halved and eaten with a spoon, or peeled and sliced onto pavlova, a common Australian pairing, and into fruit salads, salsas and smoothies. In a jelly, cheesecake or cream dessert it is added at the last moment or briefly cooked first.

## Season

Most kiwifruit sold in Australia is imported from New Zealand. The smaller Australian crop, grown mainly in Victoria, is harvested from March and is at its best from April to June.`,
    months: [4, 5, 6],
    sources: [MCGEE7, { work: "alexander" }],
    related: ["more-fruit", "ripening", "gels-and-thickening", "meringue"],
  },
  {
    slug: "pomegranate",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Pomegranate",
    summary: "A leathery-skinned fruit packed with hundreds of jewel-red seeds, each in a sac of sweet-sharp, slightly astringent juice.",
    aka: ["pomegranates", "pomegranate seeds", "pomegranate arils", "pomegranate juice"],
    body: `*Punica granatum*, the pomegranate, is a small tree native to the region from Iran to northern India and grown throughout the Mediterranean, the Middle East and Central Asia since antiquity. Its fruit has a hard, leathery rind enclosing chambers separated by bitter, pale membranes, packed with seeds. Each seed is enclosed in a translucent sac of juice, the *aril*, which is the part eaten.

## Character

The juice is sweet and sharp, with an astringency from tannins that is stronger in some varieties and in juice pressed with the membranes. The pomegranate is non-climacteric, does not ripen after picking, and is harvested ripe; it keeps for weeks, even months, in the refrigerator, and the rind hardens and dries without spoiling the arils within. A good pomegranate is heavy for its size, with a firm, unblemished rind of good colour.

## Taking out the seeds

The fruit is scored around its equator, twisted into halves, and each half held cut side down over a bowl and tapped firmly on its back with a wooden spoon, so that the arils fall out; any white membrane is picked away. Alternatively, the fruit is broken into pieces in a bowl of water, where the arils sink and the membranes float. The juice stains.

## In the kitchen

The arils are scattered over salads, rice dishes, dips, roast meats and desserts, where they give colour, crunch and acidity. In Persian cooking pomegranate juice is cooked with ground walnuts in *fesenjan*, and in Middle Eastern cooking it is boiled down to *pomegranate molasses*, a thick, sour syrup used in dressings, marinades and the Syrian pepper dip *muhammara*. Grenadine was originally a pomegranate syrup.

## Season

Australian pomegranates are an autumn fruit, harvested from March to May, and imported fruit fills much of the rest of the year.`,
    months: [3, 4, 5],
    sources: [MCGEE7, { work: "larousse" }, { work: "thesaurus" }],
    related: ["more-fruit", "acid", "sauces-of-the-pantry", "vinaigrette"],
  },
  {
    slug: "rhubarb",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Rhubarb",
    summary: "The sour leaf stalks of a large perennial plant, a vegetable cooked with sugar and eaten as fruit; its leaves are poisonous.",
    aka: ["rhubarb stalks", "rhubarb stalk", "rhubarb stems", "forced rhubarb"],
    body: `Garden rhubarb, *Rheum* × *hybridum*, is a hardy perennial of the buckwheat family, descended from species of China, Siberia and Central Asia. For centuries rhubarb was valued for the medicinal root of other species, and the stalks became popular as food in England only in the nineteenth century, as cheap sugar made them palatable. It is a vegetable by botany and a fruit in the kitchen.

## The leaves

Only the stalks are eaten. **Rhubarb leaves are poisonous** and must be cut off and discarded. They contain oxalic acid in far higher concentration than the stalks, together with other irritant compounds, and eating them can cause serious illness. The stalks contain oxalic acid as well, in amounts that are safe to eat.

## Character

The stalks are very sour, from malic and oxalic acids, and fibrous. Colour runs from green to deep red depending on variety and growing conditions, and it is not a guide to ripeness; red stalks are prized for the colour they give a dish, and green ones can taste as good. *Forced* rhubarb, grown in the dark in winter, as in the English tradition centred on Yorkshire, is pale pink, tender and less sour.

## In the kitchen

Rhubarb is always cooked, almost always with sugar. Cut into lengths, it collapses into a purée within minutes of simmering, so for pieces that hold their shape it is baked or roasted gently in a single layer with sugar and a little orange juice, or poached barely below a simmer. It goes into crumbles, pies, fools, compotes and jams, often with strawberries or apple to soften its acidity, and pairs well with ginger, orange, vanilla and cream. Its sharpness also suits rich meats such as pork, duck and oily fish. Because its acids react with aluminium and unlined copper, it is cooked in stainless steel or enamelled pans.

## Buying and storing

Stalks should be firm, glossy and crisp. With their leaves removed, they keep for a week or more wrapped in the refrigerator, and cooked rhubarb freezes well. Rhubarb is grown and sold in Australia for most of the year.`,
    sources: [MCGEE6, { work: "alexander" }, { work: "thesaurus" }],
    related: ["more-fruit", "acid", "jam-and-pectin", "pans-and-what-they-are-made-of"],
  },
  {
    slug: "lychee",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Lychee",
    summary: "A small, round fruit of southern China with a brittle red shell and translucent, perfumed, very sweet white flesh.",
    aka: ["lychees", "litchi", "litchis", "lichee", "lichees"],
    body: `A subtropical evergreen of southern China, the lychee tree (*Litchi chinensis*) has been cultivated there for more than two thousand years. It belongs to the soapberry family, *Sapindaceae*, with the rambutan and the longan. The fruit is about the size of a walnut, with a thin, brittle, bumpy shell that is red when ripe. Inside is a single glossy brown seed surrounded by the *aril*, a layer of translucent white flesh, juicy and very sweet, with a floral perfume often likened to rose.

## Handling

The lychee is non-climacteric and does not improve after picking, so it is harvested ripe. Once picked, its shell begins to lose water and turn brown within days at room temperature, though the flesh inside may still be good; browning is chiefly a sign of drying. Lychees keep best in a sealed bag or container in the refrigerator, where they last a week or more. Choose fruit with bright, unblemished shells that are heavy for their size, with no leaking juice or fermented smell.

## In the kitchen

Lychees are peeled by pinching the shell near the stem, which splits it, and are eaten fresh and chilled. The seed is not eaten. They go into fruit salads and are paired with rose, raspberry, ginger and coconut in desserts, sorbets and jellies, and their perfume suits cocktails. In Chinese and South-East Asian cooking they are added to sweet-and-sour dishes and salads, and in Australia to salads of prawns or chicken. Canned lychees in syrup are softer and less fragrant but useful out of season.

## Season

Australian lychees are grown in Queensland and northern New South Wales. The harvest begins in late October or November in far north Queensland and moves south, finishing in northern New South Wales by about March, with most fruit around Christmas and January.`,
    months: [11, 12, 1, 2],
    sources: [MCGEE7, { work: "alexander" }],
    related: ["tropical-fruit", "more-fruit", "ripening"],
  },
  {
    slug: "persimmon",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Persimmon",
    summary: "An orange autumn fruit of China and Japan, eaten crisp like an apple in the non-astringent kinds and jelly-soft in the astringent.",
    aka: ["persimmons", "fuyu persimmon", "fuyu", "hachiya persimmon", "sharon fruit", "kaki"],
    body: `*Diospyros kaki*, the persimmon, is a tree of the ebony family native to China and long cultivated in Japan and Korea, where it is one of the most important fruits. The fruit is round to slightly flattened or pointed, with a glossy orange skin and a large green calyx, and it ripens in autumn as the tree drops its leaves.

## Astringent and non-astringent

Persimmons fall into two groups, and the difference governs how they are eaten. **Astringent** varieties, such as Hachiya, are full of soluble tannins while firm, and are inedibly mouth-puckering until they are fully, softly ripe. As they ripen the tannins bind together into insoluble forms that can no longer be tasted, and the flesh becomes a sweet, rich, translucent jelly. **Non-astringent** varieties, such as Fuyu and Jiro, lose their soluble tannins while still on the tree and can be eaten crisp, like an apple, though they soften and sweeten further if kept. Most persimmons sold in Australia are of the non-astringent kind, sometimes sold as sweet persimmons.

## In the kitchen

Non-astringent persimmons are peeled or not, sliced and eaten raw, in salads with bitter leaves, nuts and cheese, or with cured meats. Astringent persimmons are eaten soft, scooped from the skin, or their pulp is used in puddings, breads and ice creams. In Japan and Korea astringent persimmons are peeled and hung to dry slowly, becoming *hoshigaki*, during which their tannins are rendered harmless and their sugars rise to the surface as a white bloom.

## Buying and storing

Non-astringent persimmons should be firm, deeply coloured and unblemished. Astringent ones may be bought firm and ripened at room temperature, faster in a bag with an apple or banana, until very soft. Ripe persimmons are refrigerated and used within a few days.

## Season

Persimmons are grown in Queensland, New South Wales, Victoria, South Australia and Western Australia, and are harvested from March to June.`,
    months: [3, 4, 5, 6],
    sources: [MCGEE7, { work: "alexander" }, { work: "tsuji" }],
    related: ["more-fruit", "ripening", "taste-and-flavour"],
  },
  {
    slug: "feijoa",
    kind: "ingredient",
    parent: "more-fruit",
    name: "Feijoa",
    summary: "An egg-shaped green fruit of South America with a strongly aromatic, sweet-sharp, slightly gritty flesh, eaten in autumn.",
    aka: ["feijoas", "pineapple guava", "pineapple guavas", "guavasteen"],
    body: `Feijoas grow on *Acca sellowiana*, formerly *Feijoa sellowiana*, an evergreen shrub of the myrtle family, *Myrtaceae*, native to southern Brazil, Uruguay and northern Argentina. It is grown as an ornamental hedge in temperate Australia as well as for its fruit, and its fruit is much more widely eaten in New Zealand, where it is a fixture of autumn, than in Australia.

## Character

The fruit is oval, about the size of an egg, with a thin, matt green skin that stays green when ripe. The flesh is cream-coloured with a soft, jelly-like centre holding small seeds, and its outer layer is finely granular, with a slight grittiness like that of a pear. The aroma is intense and distinctive, likened to pineapple, guava and mint, with a sweet-sharp taste. Its fleshy flower petals are sweet and edible as well.

## Ripeness

Ripe feijoas drop from the tree, and on a small scale they are gathered from the ground rather than picked. A ripe fruit gives slightly to gentle pressure, like a ripe avocado, and has a strong scent; the flesh should be clear and pale. Brown flesh indicates an overripe or bruised fruit, which tastes fermented. Feijoas are climacteric and firm ones soften in a day or two at room temperature, but they keep only a few days once ripe, even refrigerated.

## In the kitchen

The usual way to eat one is to halve it and scoop out the flesh with a spoon. The flesh browns quickly once cut, and a squeeze of lemon or lime delays it. Feijoas are stewed, baked into crumbles, cakes and muffins, made into chutney, jam and jelly, and blended into smoothies and cocktails.

## Season

Feijoas are grown in Victoria, Tasmania, New South Wales, South Australia and Western Australia, and their short season runs through autumn, from about March to May.`,
    months: [3, 4, 5],
    sources: [{ work: "alexander" }, { work: "larousse" }],
    related: ["more-fruit", "ripening", "jam-and-pectin"],
  },
  {
    slug: "australian-native-foods",
    kind: "essay",
    name: "Australian native foods",
    summary:
      "The plants Aboriginal and Torres Strait Islander peoples have long gathered and managed for food, and the modern industry built on a small number of them.",
    body: `The plants of the Australian continent fed its peoples for tens of thousands of years before 1788. Aboriginal and Torres Strait Islander peoples have lived here for more than fifty thousand years, in environments ranging from tropical rainforest and monsoonal savanna to temperate forest, alpine country and desert, and over that time they came to know and use a very large number of plants for food. The foods now sold commercially as Australian native foods, or bushfoods, are a small selection from that knowledge, and the history behind them, much of it still held by communities rather than in print, is not fully recorded.

## A long history

There was no single Aboriginal diet. Australia was, and is, home to hundreds of distinct peoples and language groups, each with responsibilities for particular country, and what was eaten depended on place and season. In the arid interior, seeds were a staple: the seeds of grasses, of saltbush and of dozens of species of wattle were gathered, winnowed, parched, ground on stones into flour, and cooked as damper or cakes. In the tropical north and on the east coast, yams and other roots, fruits, nuts and greens were important, along with fish, shellfish and game. In the Torres Strait, Islanders, particularly of the eastern islands, cultivated gardens of yams, taro and bananas alongside a diet drawn largely from the sea.

The knowledge involved was detailed and specific. It covered which plants were safe, which needed processing to remove toxins, when each was ready, and how to manage country so that it went on producing. Some widely eaten plant foods, among them the seeds of the cycad *Macrozamia*, are poisonous until treated by leaching, ageing or roasting, and those methods were learned and handed down. Fire was used deliberately and repeatedly to manage vegetation, and early colonial accounts describe Aboriginal people harvesting grain and tending yam grounds.

How such practices should be characterised is a matter of public debate. Bruce Pascoe's *Dark Emu* (2014) argued that many Aboriginal societies practised forms of agriculture and settled living that colonists failed to recognise. Peter Sutton and Keryn Walshe's *Farmers or Hunter-gatherers?* (2021) disputed that reading, arguing that Aboriginal economies were sophisticated systems of a different kind, in which spiritual life and the care of country were bound up with gathering and hunting. The two books agree that the colonial picture of an unmanaged land was wrong; they differ over whether the word *agriculture* fits what was done.

## After 1788

Colonists made little use of native plants. A few were taken up. Warrigal greens were collected on Cook's *Endeavour* voyage of 1770, and Joseph Banks introduced the plant to England, where it was grown as New Zealand spinach. The macadamia, native to the rainforests of south-east Queensland and northern New South Wales, became the one native food crop grown on a large scale, though it was developed commercially in Hawaii before an Australian industry took hold. For most of the following two centuries native plant foods were dismissed as survival food. The displacement of Aboriginal people from their country, and the suppression of their languages and cultures, broke the handing down of a great deal of knowledge about plants.

## The modern industry

A commercial native food industry began in the 1980s, when restaurateurs, chefs and suppliers, first in a few capital cities and in northern New South Wales, began buying and selling a small number of species. Industry research funded by the Rural Industries Research and Development Corporation, now AgriFutures, named thirteen priority species, and the industry body ANFAB keeps a similar list. The species most traded include lemon myrtle, anise myrtle, Tasmanian pepper (berry and leaf), wattleseed, bush tomato, Davidson plum, quandong, riberry, muntries, Kakadu plum, lemon aspen, desert lime and finger lime, with leaves such as saltbush and warrigal greens sold as well. Most are sold dried, ground, frozen or as ingredients in manufactured products rather than fresh. Some are grown in orchards and plantations, lemon myrtle and Davidson plum in northern New South Wales and Queensland, for instance; others, such as bush tomato and much of the wattleseed and pepperberry, still come largely from wild harvest. Estimates of the industry's value vary widely and depend on what is counted.

Aboriginal and Torres Strait Islander people have had only a small share in it. A survey in 2018 found that about one per cent of those working in the industry were Indigenous, and the Indigenous Land and Sea Corporation has described First Nations businesses as less than one per cent of its growers, managers and exporters, producing about one per cent of its produce and value. The industry's national body, Australian Native Food and Botanicals (ANFAB), was incorporated in 2006 as Australian Native Food Industries Limited and represents growers, processors and businesses generally. After the first national Indigenous bush food symposium, held in Sydney in November 2019, Indigenous people in the industry set up the First Nations Bushfood and Botanical Alliance Australia, an Indigenous-led body working for greater ownership, benefit and control by Aboriginal and Torres Strait Islander people and for the protection of their knowledge. A growing number of Indigenous-owned enterprises grow, harvest, process and sell native foods under their own names.

The protection of traditional knowledge remains unresolved in law. When a plant's uses are learned from its traditional custodians and then commercialised, there is no general Australian legal requirement that the custodians consent or share in the benefit. Australia signed the Nagoya Protocol on access and benefit-sharing in 2012 but has not ratified it, and the protections that exist are scattered across Commonwealth, state and territory law.

## Sourcing

For the cook, the practical questions are where a product comes from and who has benefited from it. Suppliers that are Indigenous-owned, or that state where and from whom they source and how benefit is shared, can be preferred to those that do not. Wild harvest of some species is restricted: the two New South Wales species of Davidson plum, for example, are listed as endangered. Native foods are best bought as food from reputable suppliers rather than foraged, for the reasons of identification and preparation set out under native ingredients.

## In the kitchen

Most commercial native foods are used as seasonings, and their flavours are concentrated. Lemon myrtle has a stronger citrus aroma than lemongrass, pepperberry a slow, numbing heat fiercer than black pepper's, and dried bush tomato an intense, caramel-like savouriness. They are best learned in small quantities and in dishes the cook already knows well, where their effect can be judged: lemon myrtle in shortbread, custard or a marinade for fish, wattleseed in ice cream, bread or a crust for meat, pepperberry ground over beef or kangaroo, saltbush in place of some of the salt and herbs on lamb. The native fruits are mostly very sour and are used much as cranberries or quinces are, cooked with sugar into jams, sauces and syrups, or used sparingly to sharpen a dish. The individual ingredients, the forms they are sold in and how to keep them are described under native ingredients.`,
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "finger-lime", "seasons", "pairing-flavours", "spices"],
  },
  {
    slug: "native-ingredients",
    kind: "family",
    parent: "produce",
    name: "Native ingredients",
    summary:
      "The Australian native leaves, seeds, spices and fruits most often sold for cooking, from lemon myrtle and wattleseed to Davidson plum and desert lime.",
    aka: ["native foods", "bushfoods", "bush foods", "bush food", "bush tucker", "native australian ingredients"],
    body: `This family gathers the Australian native food plants most readily bought for cooking. They come from many plant families and from every climate on the continent; what unites them is their origin and their use in the kitchen, whose history is set out in the essay on Australian native foods. The finger lime, the most widely sold native fruit, is described with the other citrus.

## Where they come from

The members come from three broad environments. The subtropical rainforests of south-east Queensland and northern New South Wales give lemon myrtle, the Davidson plum and the riberry, a lilly pilly. Cool temperate and mountain forests give the Tasmanian pepperberry. The arid and semi-arid inland gives wattleseed, the quandong, the bush tomato, the desert lime and old man saltbush. Warrigal greens grow along the coasts of eastern and southern Australia. The rainforest fruits and lemon myrtle are now mostly grown in orchards and plantations; the desert species and pepperberry still come in good part from wild harvest, some of it by Aboriginal people on their own country.

## How they differ in use

Lemon myrtle, pepperberry, wattleseed and bush tomato are seasonings, mostly dried and ground, and are measured in pinches and teaspoons. Their flavours are strong, and recipes developed for them are more reliable than free substitution for the familiar spice each recalls. The fruits, the Davidson plum, quandong, riberry and desert lime, are mostly sharply acid and are cooked with sugar or used to sharpen a sauce; they are sold frozen, dried or as powders as well as fresh in season. Saltbush and warrigal greens are leaves, the first used as a herb and seasoning and the second cooked as a vegetable, as spinach is.

## The forms they are sold in

Few native ingredients reach the shops fresh, and the cook meets most of them as a dried leaf or seed, a ground spice, frozen whole fruit, a purée or a freeze-dried powder. Ground leaves and spices lose their aroma within months of opening, faster in light and warmth, while whole dried berries and leaves keep longer and can be ground as needed. Frozen fruit is the closest thing to fresh and is usually cooked straight from the freezer. Freeze-dried powders are concentrated, a teaspoon standing for a handful of fruit, so the amount a recipe gives should be followed rather than guessed.

## Buying and safety

Native ingredients are best bought from suppliers who sell them as food and state their origin, and some of those suppliers are Indigenous-owned. Several have toxic relatives or need care. Only certain species of wattle have edible seed. The bush tomato is eaten only when fully ripe and dried, and other wild *Solanum* fruits of the inland are poisonous. Warrigal greens contain oxalates and are blanched before eating. None of these should be gathered from the wild by anyone who cannot identify the plant with certainty.`,
    groups: [
      { title: "Leaves", members: ["lemon-myrtle", "saltbush", "warrigal-greens"] },
      { title: "Seeds and spices", members: ["wattleseed", "pepperberry", "bush-tomato"] },
      { title: "Fruit", members: ["davidson-plum", "quandong", "riberry", "desert-lime"] },
    ],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["australian-native-foods", "finger-lime", "spices", "pairing-flavours"],
  },
  {
    slug: "lemon-myrtle",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Lemon myrtle",
    summary: "The leaf of a subtropical rainforest tree, used fresh or dried for an intense lemon aroma without acidity.",
    aka: ["lemon myrtle leaf", "lemon myrtle leaves", "ground lemon myrtle", "dried lemon myrtle", "lemon ironwood"],
    body: `A tree of the myrtle family from the subtropical rainforests of Queensland, lemon myrtle (*Backhousia citriodora*) gives the most widely used of the Australian native seasonings, its leaf. It is now grown in plantations in Queensland and northern New South Wales, where the leaves are harvested, dried and milled, or distilled for their oil.

## Flavour

The leaf's essential oil is typically 90 per cent or more *citral*, the compound responsible for the scent of lemon peel, lemongrass and lemon verbena. Lemon myrtle therefore tastes of lemon without any sourness, more strongly than any of those plants. In excess it turns bitter and medicinal, and a little goes a long way: a quarter to half a teaspoon of the ground dried leaf flavours a dish for four, and a single fresh leaf scents a pot of rice or a litre of custard.

## In the kitchen

Citral is volatile, and long or fierce cooking drives it off, so ground lemon myrtle is added towards the end of cooking or used in dishes cooked gently. Whole leaves are infused in milk, cream, syrup or stock and removed, as bay leaves are. It suits fish and chicken, in marinades, crusts and butters; shortbread, cheesecake, ice cream and custards; and tea, alone or blended with black or green tea. It can stand in for lemongrass in South-East Asian dishes, used more sparingly, and pairs with ginger, coconut, macadamia and other native seasonings such as pepperberry.

## Buying and storing

Ground lemon myrtle loses its aroma quickly once the container is opened, and is bought in small amounts and kept airtight, cool and dark. Whole dried leaves keep better and can be ground as needed. Fresh leaves are sold by some growers and keep for a week or two refrigerated, or can be frozen. Being a leaf of an evergreen tree, it has no season.`,
    substitutes: [
      { name: "Lemongrass", note: "Milder; use more" },
      { slug: "zest", name: "Lemon zest", note: "With some acidity of its own" },
    ],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "australian-native-foods", "herbs", "custards"],
  },
  {
    slug: "wattleseed",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Wattleseed",
    summary: "The roasted, ground seed of certain edible Acacia species, with a flavour of coffee, chocolate and hazelnut.",
    aka: ["wattle seed", "wattle seeds", "wattleseeds", "ground wattleseed", "roasted wattleseed"],
    body: `Australia has around a thousand species of *Acacia*, the wattles, and **only certain of them have edible seed.** Aboriginal peoples of the inland ate the seed of many species, dozens by most counts, winnowing and parching it and grinding it into flour, but the seed of some wattles is toxic and that of others is palatable only after special preparation. The wattleseed sold for cooking comes mostly from *Acacia victoriae*, the elegant wattle or gundabluey, a shrub of the arid inland, with smaller amounts from a few other species, among them *A. murrayana*. CSIRO's research on edible wattles of southern Australia picked out *A. victoriae* and *A. murrayana* as among the most promising for cultivation, for their nutritional quality and their long use as food. Seed should never be collected from an unidentified wattle.

## Character

Raw wattleseed is hard and has little appeal. As sold for cooking it has been roasted, which develops its flavour by browning, and ground, giving a dark brown, gritty powder that tastes of coffee, chocolate and roasted hazelnut, with a slight bitterness. It is high in protein and fibre. Much of the supply is still wild-harvested from the arid zone, though plantings are increasing.

## In the kitchen

Ground wattleseed is used in small amounts, usually a teaspoon or two. Its flavour is extracted best by heat and liquid, and many recipes first simmer it briefly in a little water, milk or cream, which softens the grit, then use the liquid with or without the grounds. It is used in ice cream, custards, pavlova and other desserts, in bread, damper and biscuits, and in crusts and rubs for lamb and kangaroo, where it plays the part of a little ground coffee. It pairs with chocolate, cream, caramel, banana and macadamia.

## Buying and storing

Roasted ground wattleseed keeps well, for a year or more, in an airtight container in a cool, dark place, though its aroma fades gradually. It is also sold as an extract and in manufactured products.`,
    substitutes: [{ name: "Ground coffee and hazelnut", note: "Roughly, in a dessert" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "australian-native-foods", "maillard-reaction", "toasting-and-blooming-spices"],
  },
  {
    slug: "pepperberry",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Pepperberry",
    summary: "The dried berry of the Tasmanian mountain pepper, fruity and resinous at first and then fiercely hot, with a numbing edge.",
    aka: [
      "pepperberries",
      "tasmanian pepper",
      "tasmanian pepperberry",
      "tasmanian pepperberries",
      "mountain pepper",
      "native pepper",
      "pepper leaf",
      "mountain pepper leaf",
    ],
    body: `*Tasmannia lanceolata*, the mountain pepper, is a shrub or small tree of the cool, wet forests of Tasmania and the mountains of Victoria and New South Wales, and pepperberry is its fruit. It is unrelated to black pepper, belonging to the ancient family *Winteraceae*. The plants are male or female, and only female plants bear the berries, which ripen glossy purple-black in autumn and are dried. The leaf is used as a seasoning too.

## Flavour

The heat of pepperberry comes largely from *polygodial*, a compound different from the piperine of black pepper, and it behaves differently. The first impression of a crushed berry is fruity, sweet and resinous; the heat follows a few seconds later, builds strongly, and leaves a tingling numbness on the tongue. It is considerably hotter than black pepper, and a small amount is enough. The berries stain food a deep purple-pink. The dried leaf is milder, more herbal and peppery, without the berry's fruitiness.

## In the kitchen

Whole dried berries are ground in a pepper mill or mortar and used where pepper would be, starting with less: over beef, lamb, venison and kangaroo, in rubs and marinades, in cheese and charcuterie, and in sauces and dressings. Ground pepperberry is also used in chocolate desserts and with strawberries, and its colour can be used deliberately, in a pink-tinted sauce or cure. The ground leaf is used in breads, butters and seasoning blends. Pepperberry pairs with lemon myrtle, juniper, red wine and game.

## Buying and season

Much of the crop is still harvested from wild trees in Tasmania, and the yield varies greatly with the weather. The berries are picked from about March to May and sold dried, whole or ground, and occasionally fresh or brined. Whole dried berries keep their pungency for a long time in an airtight container.`,
    substitutes: [{ slug: "black-pepper", name: "Black pepper", note: "Milder, without the fruit or the numbing" }],
    months: [3, 4, 5],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "black-pepper", "spices", "chillies-and-their-heat"],
  },
  {
    slug: "davidson-plum",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Davidson plum",
    summary: "The very sour, deep burgundy fruit of a small rainforest tree, cooked with sugar into jams, sauces and syrups.",
    aka: ["davidson plums", "davidson's plum", "davidsons plum", "ooray"],
    body: `Three species of *Davidsonia*, small trees of the rainforests of eastern Australia: *D. pruriens* of north-east Queensland, and *D. jerseyana* and *D. johnsonii* of north-eastern New South Wales and the adjoining border country, bear the fruit sold as Davidson plum. It is not a true plum. The fruit is plum-sized, with a dark blue-black skin, a soft, juicy, deep burgundy flesh, and a pair of flat seeds.

## Character

The flesh is intensely sour, with little sugar and high acidity, and raw fruit is generally considered unpalatable without sweetening. Its flavour, once tempered, is fruity and plum-like with an earthy edge, and its colour is very strong: a small amount turns a sauce, syrup or dessert a vivid magenta.

## In the kitchen

Davidson plums are used as a cook uses cranberries or rhubarb. They are stewed with sugar into jam, a compote, a coulis or a syrup; cooked into sauces and chutneys for duck, pork, kangaroo and game; and used in sorbets, ice creams, cheesecakes and cocktails, for their acidity and colour. A spoonful of purée can sharpen a gravy or a dressing in the way a squeeze of lemon would. The seeds are removed before or after cooking.

## Buying and sourcing

The fruit is grown in orchards in northern New South Wales and Queensland and is sold fresh in its season, and frozen, as purée or as a freeze-dried powder year round. The two southern species, *D. jerseyana* and *D. johnsonii*, are rare in the wild and listed as endangered under New South Wales and Commonwealth law, and the commercial supply comes from cultivated trees. Fresh fruit is very perishable and is frozen if not used within a few days; it freezes well, and frozen fruit is the most practical form for most cooks.`,
    substitutes: [{ name: "Cranberries or sour plums", note: "Sweeter, with less colour" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "jam-and-pectin", "coulis", "acid"],
  },
  {
    slug: "quandong",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Quandong",
    summary: "The tart red fruit of a small desert tree of the sandalwood family, sold mostly dried and cooked into pies, jams and sauces.",
    aka: ["quandongs", "desert quandong", "desert quandongs", "native peach", "wild peach"],
    body: `*Santalum acuminatum*, the quandong, is a small tree of the sandalwood family that grows across the arid and semi-arid south of the continent, from Western Australia through South Australia and the Northern Territory to western New South Wales and Victoria. It is a *hemiparasite*: it makes its own sugars through its leaves but attaches to the roots of neighbouring plants for water and nutrients, which has made it difficult to cultivate. The name is adapted from the Wiradjuri *guwandhang*; Wiradjuri is a language of central New South Wales.

## Character

The fruit is round, about 2 to 2.5 centimetres across, ripening from green to a glossy red in late spring and summer. A thin layer of firm flesh surrounds a large, deeply pitted stone. The flavour is tart and fruity, often compared with peach, apricot and rhubarb, with an earthy, slightly salty quality. Inside the stone is a kernel, which was eaten and used for its oil and is sometimes roasted.

## In the kitchen

Quandongs are cooked, usually with sugar. They are made into jam, chutney and sauces, which suit game, kangaroo, lamb and pork, and stewed for desserts. The quandong pie is a long-standing country dish of South Australia. Dried quandong halves, the commonest form, are soaked or simmered in water or syrup until plump before use; the soaking liquid carries flavour and is used as well. Frozen fruit is also sold.

## Buying and sourcing

The supply comes partly from wild trees and increasingly from orchards, chiefly in South Australia, planted with selected varieties, the result of domestication work begun by Brian Powell at Quorn in South Australia and supported by CSIRO from the 1970s. Dried quandongs keep for many months in an airtight container in a cool, dark place.`,
    substitutes: [{ slug: "apricot", name: "Dried apricots", note: "Sweeter, without the earthiness" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "australian-native-foods", "pastry", "jam-and-pectin"],
  },
  {
    slug: "saltbush",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Saltbush",
    summary: "The grey-green, naturally salty leaves of old man saltbush, a shrub of the dry inland, used fresh as a green and dried as a seasoning.",
    aka: ["old man saltbush", "saltbush leaves", "saltbush leaf", "dried saltbush", "ground saltbush"],
    body: `The saltbush most used in cooking is old man saltbush, *Atriplex nummularia*, a large, silver-grey shrub of the arid and semi-arid inland. It is very tolerant of drought and of salty soils, and is planted widely as fodder for sheep and cattle and to rehabilitate saline land; lamb raised on it is sold as saltbush lamb. Aboriginal people of the inland gathered its seeds and leaves for food.

## Character

The plant takes up salt from the soil and stores it in its leaves, which gives them a mildly salty, savoury taste, with an earthy, herbal flavour likened to sage, samphire or seaweed. The fresh leaves are thick, soft and slightly fleshy.

## In the kitchen

Fresh leaves are used as a green or a herb. They are blanched or sautéed briefly, added to salads, or fried whole in oil or a light batter until crisp, a use popularised by Australian restaurants. Dried and ground, saltbush is used as a seasoning and partial replacement for salt, on lamb, in breads and damper, in rubs, and sprinkled over vegetables, eggs and chips. Because its saltiness is variable, a dish seasoned with it is tasted before any further salt is added. It pairs with lamb above all, and with rosemary, lemon myrtle and pepperberry.

## Buying and storing

Fresh saltbush is sold by some growers and native food suppliers and keeps for several days refrigerated in a bag. Dried leaf keeps for months in an airtight container. Being an evergreen shrub, it has no marked season.`,
    substitutes: [{ name: "Sage with a pinch of salt", note: "For seasoning lamb" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "salt", "lamb", "seasoning-a-dish"],
  },
  {
    slug: "warrigal-greens",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Warrigal greens",
    summary: "A sprawling coastal plant whose thick, spinach-like leaves are blanched before eating to remove their oxalates.",
    aka: ["warrigal green", "warrigal spinach", "new zealand spinach", "native spinach", "botany bay greens"],
    body: `*Tetragonia tetragonioides*, the plant sold as warrigal greens, is a sprawling, succulent ground cover of the coasts of eastern and southern Australia, also native to New Zealand and parts of East Asia and South America. It is not related to spinach, though it is cooked like it. It was among the first Australian plants eaten by Europeans. It was collected on Cook's *Endeavour* voyage of 1770, and Joseph Banks introduced it to England, where it was grown as a summer vegetable under the name New Zealand spinach. Unlike true spinach it does not run to seed in hot weather, and it grows readily in Australian gardens.

## Oxalates and preparation

The leaves contain oxalates, compounds also present in spinach, silverbeet and sorrel, in amounts high enough that the usual advice is to cook warrigal greens rather than eat them raw. They are blanched in boiling water and drained, the water discarded, and refreshed in cold water before further cooking or serving; blanching draws out much of the soluble oxalate and also removes some bitterness. Older, larger leaves are higher in oxalate than the young tips. Some cooks eat very young leaves raw in small amounts, but the cautious practice is to blanch them all.

## In the kitchen

The leaves are thick, triangular and slightly furry, covered in tiny bladder-like cells that glisten, with a mild, salty, spinach-like flavour, and they hold their texture better than spinach in cooking. Once blanched they are used wherever cooked spinach would be: sautéed with garlic and oil, in pies, frittatas and gratins, in soups, stuffings and pesto, and as a side dish. They pair with lemon, butter, nutmeg, feta and fish.

## Buying and storing

Warrigal greens are sold by native food suppliers and growers and are often grown at home. The tips and young leaves are picked; they are refrigerated in a bag and used within a few days. The plant grows through the warmer months and dies back in cold winters.`,
    substitutes: [
      { slug: "spinach", name: "Spinach", note: "More tender; collapses further" },
      { slug: "silverbeet", name: "Silverbeet leaves", note: "Coarser" },
    ],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "blanch", "refresh", "spinach"],
  },
  {
    slug: "bush-tomato",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Bush tomato",
    summary: "The small fruit of a central Australian desert Solanum, dried on the bush into a raisin-like spice with an intense, savoury, caramel flavour.",
    aka: ["bush tomatoes", "kutjera", "akudjura", "desert raisin", "desert raisins", "ground bush tomato"],
    body: `The bush tomato of commerce is *Solanum centrale*, a small shrub of the deserts of central Australia, known in Aboriginal languages of the region by names including *kutjera* (Western Desert) and *akatjurra* (Arrernte), the second also written *akudjura* in trade. It is a relative of the tomato and the eggplant. Its fruit is one of the staple plant foods of the central desert, traditionally gathered once it has dried on the bush, and it was formed into large balls or threaded on skewers for keeping and carrying.

## Safety

**Only the fully ripe fruit is eaten.** Unripe, green fruit contains toxic glycoalkaloids of the kind found in green potatoes, and many other wild *Solanum* species of the region, some similar in appearance, are poisonous. The fruit ripens to yellow and dries on the plant to a brown, raisin-like form, and it is in this state that it is harvested and sold. It should be bought from a food supplier and not gathered by anyone who cannot identify the plant.

## Flavour

Dried bush tomato is intensely flavoured: savoury, sweet and slightly bitter, with notes compared with sun-dried tomato, tamarillo, caramel and dried fruit. It is strong enough that it is used as a spice, a teaspoon or so of the ground fruit flavouring a dish.

## In the kitchen

Ground bush tomato is used in rubs and crusts for meat, in chutneys, relishes and tomato sauces, in breads and damper, in butters and dressings, and in slow-cooked dishes of beans, lamb or beef, where it adds depth in the way that tomato paste does. Whole dried fruit can be soaked and chopped. It pairs with tomato, chilli, cumin, pepperberry and lamb.

## Sourcing

Much of the supply has come from wild harvest by Aboriginal people of central Australian communities, and attempts at cultivation continue. Dried and ground bush tomato keeps for many months in an airtight container in a cool, dark place.`,
    substitutes: [{ name: "Sun-dried tomato with a little brown sugar", note: "Roughly, in a rub or sauce" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "nightshades", "australian-native-foods", "savoury-depth"],
  },
  {
    slug: "riberry",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Riberry",
    summary: "The small red fruit of a rainforest lilly pilly, tart and astringent with a distinctive clove-like spice.",
    aka: ["riberries", "small-leaved lilly pilly", "small leaved lilly pilly", "cherry alder", "clove lilly pilly"],
    body: `Riberries grow on *Syzygium luehmannii*, the small-leaved lilly pilly, a tree of the rainforests of coastal New South Wales and Queensland, often planted as a street tree and in gardens for its glossy foliage and pink new growth. Many native lilly pillies have edible fruit, and this is the one most often sold for cooking.

## Character

The fruit is small and pear-shaped, about a centimetre long, bright pink to red, with a single seed. It is tart and somewhat astringent raw, with a flavour often compared with cranberry and an aroma of cloves, together with sweeter, spiced notes. Sugar and cooking soften its astringency and bring out the spice.

## In the kitchen

Riberries are cooked whole into jams, jellies, syrups and sauces, the best-known use, and their spiced flavour makes them a native counterpart to cranberry sauce with roast poultry and game. They are poached in syrup for desserts, folded into muffins and cakes, blended into ice creams and sorbets, and used in cocktails and cordials. Their red colour fades to pink on cooking.

## Buying and season

The fruit ripens in summer, from about December to February. It is sold fresh in season by native food growers, and frozen or dried through the year; frozen whole fruit is the most practical form. Riberries are cooked from frozen without thawing.`,
    substitutes: [{ name: "Cranberries with a pinch of ground clove", note: "Roughly" }],
    months: [12, 1, 2],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "jam-and-pectin", "berries", "spices"],
  },
  {
    slug: "desert-lime",
    kind: "ingredient",
    parent: "native-ingredients",
    name: "Desert lime",
    summary: "A tiny, thin-skinned native citrus of the semi-arid inland, intensely sour and used whole, skin and all.",
    aka: ["desert limes", "citrus glauca", "native lime", "native limes", "wild lime"],
    body: `*Citrus glauca*, the desert lime, is a thorny, drought-hardy native citrus of the semi-arid inland of Queensland, New South Wales and South Australia. It is one of Australia's six native citrus species, with the finger lime, and among the most resilient of all citrus: in drought it sheds its leaves and survives on its green bark, and it flowers and sets fruit quickly after rain. Much of the commercial supply has come from wild trees, with orchards established more recently.

## Character

The fruit is small, round and green to yellow-green, only one to two centimetres across. Its skin is very thin and is not peeled. The flavour is intensely sour and aromatic, a concentrated lime with a slight bitterness from the rind.

## In the kitchen

Desert limes are used whole, which suits their size. They are made into marmalade, cordials and syrups, cooked into sauces and chutneys, preserved in salt in the manner of preserved lemons, candied, and dropped into drinks. Whole or halved fruit can be added to a braise or a fish dish for sharpness, and the cooked fruit in a sauce for seafood, chicken or pork. Because they are so sour, recipes written for ordinary lime juice need adjustment.

## Buying and storing

Fresh desert limes are sold by native food growers in their short season, and frozen fruit through the year. Fresh fruit keeps for a week or two refrigerated; frozen fruit keeps for months and is used without thawing.`,
    substitutes: [{ slug: "lime", name: "Lime", note: "Less intense; use the zest and juice" }],
    sources: [{ work: "anfab" }, { work: "csiro" }],
    related: ["native-ingredients", "citrus", "finger-lime", "preserved-lemons"],
  },
];
