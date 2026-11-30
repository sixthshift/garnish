import type { Entry } from "../entry";

const MCGEE_SEEDS = { work: "mcgee", where: "Chapter 9, Seeds: Grains, Legumes, and Nuts" } as const;
const MCGEE_DOUGHS = { work: "mcgee", where: "Chapter 10, Cereal Doughs and Batters: Bread, Cakes, Pastry, Pasta" } as const;

export const grains: readonly Entry[] = [
  {
    slug: "rice",
    kind: "family",
    name: "Rice",
    summary: "The grain of the grass Oryza sativa, whose kinds are told apart chiefly by the length of the grain and the type of starch it holds.",
    aka: ["rice", "white rice"],
    body: `Rice feeds more people than any other grain, and nearly all of it belongs to a single species, *Oryza sativa*, domesticated in Asia some thousands of years ago. A second species, *Oryza glaberrima*, is grown on a small scale in West Africa. Within *Oryza sativa* there are many thousands of varieties, but for the cook they sort themselves by a few visible and invisible qualities: the length and shape of the grain, the proportions of its two starches, whether the bran has been milled away, and whether the grain carries a distinctive aroma.

## The grain

A grain of rice as harvested is enclosed in an inedible husk, or hull. Removing the hull leaves *brown rice*: the seed with its bran layers and germ intact. Milling then polishes away the bran and germ to leave the white endosperm, which is almost entirely starch with a little protein. White rice cooks more quickly than brown because water no longer has to penetrate the bran, and it keeps far longer because the oils of the bran and germ, which turn rancid, have been removed.

## The two starches

Rice starch is made of two molecules. *Amylose* is a long, straight chain; *amylopectin* is a highly branched one. When rice is cooked, the starch granules absorb water and swell, a process called gelatinisation. As the rice cools, amylose molecules readily realign and bond to one another, which firms the grain; amylopectin does so much less readily and tends instead to make the surface of the grain soft and sticky. McGee sets out how the proportion of amylose governs texture: long-grain rices, with the most amylose (commonly a little over a fifth of their starch), cook to separate, firm grains; medium and short grains, with less, are softer and cling together; and glutinous rice, whose starch is almost entirely amylopectin, becomes a sticky, cohesive mass. The same proportions explain why long-grain rice hardens in the refrigerator and why cold short-grain rice stays tender enough for sushi.

## Long, medium and short grain

*Long-grain* rice has grains three to four times as long as they are wide. It includes the aromatic jasmine and basmati and plain long-grain rices, and it is the rice for pilafs, for fried rice and for any dish in which the grains should remain separate. *Medium-grain* rice is two to three times as long as it is wide; it is somewhat softer and stickier, and the Italian risotto rices arborio and carnaroli belong to it, as does the calrose type that makes up the bulk of the Australian crop. *Short-grain* rice is nearly round, soft and clinging; Japanese rice and the rices of Spanish and Portuguese cooking are short or medium-short. *Glutinous* rice, which may be long or short, is a class of its own.

Aroma is a separate quality. Jasmine and basmati owe their perfume largely to the compound 2-acetyl-1-pyrroline, which is also responsible for the smell of pandan leaves and freshly baked bread crust.

## Rice in Australia

Australian rice is grown chiefly in the Riverina, in the Murrumbidgee and Murray valleys of southern New South Wales, under irrigation. The industry concentrates on medium-grain varieties, sold widely as calrose, but it also grows long-grain, aromatic and short-grain Japanese varieties, including Koshihikari, introduced from Japan in the 1990s. Jasmine rice is imported mainly from Thailand and basmati from India and Pakistan. Most supermarkets also stock arborio, sushi rice, brown rice and glutinous rice, and Asian grocers carry a much wider range, including Thai and Japanese grades.

## Choosing a rice

A dish written for one kind of rice is usually best made with it, since the kinds are not interchangeable without a change in texture. Separate grains call for long grain; a creamy or clinging result calls for medium or short. Where a recipe says only "rice", it generally means long-grain white rice in Western and South-East Asian cooking and medium- or short-grain rice in Japanese and Korean cooking. Uncooked rice keeps for a year or more in an airtight container in a cool, dry place, brown rice for some months only. Cooked rice is a known food-safety risk if left warm, because the spores of *Bacillus cereus* survive cooking.`,
    sources: [MCGEE_SEEDS, { work: "tsuji" }, { work: "alexander" }, { work: "larousse" }],
    groups: [
      { title: "Long grain", members: ["jasmine-rice", "basmati-rice", "long-grain-rice"] },
      { title: "Medium and short grain", members: ["arborio-rice", "carnaroli-rice", "sushi-rice"] },
      { title: "Others", members: ["glutinous-rice", "brown-rice", "wild-rice"] },
    ],
    related: ["cooking-rice", "risotto", "pilaf", "rice-ratios", "rice-and-bacillus-cereus", "starch"],
  },
  {
    slug: "jasmine-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Jasmine rice",
    summary: "A fragrant long-grain rice from Thailand that cooks soft and slightly clinging.",
    aka: ["thai jasmine rice", "fragrant rice", "thai fragrant rice", "hom mali rice", "jasmine"],
    body: `Jasmine rice is the everyday rice of Thailand and the usual accompaniment to Thai, Vietnamese, Cambodian and Lao food. The name refers to its whiteness and its perfume rather than to any connection with the jasmine flower.

## Character

Jasmine is a long-grain rice, but it contains somewhat less amylose than most long-grain kinds, so that it cooks to grains that are tender, a little moist and lightly clinging, softer than basmati and less sticky than short-grain rice. Its scent, often likened to popcorn or pandan, comes chiefly from 2-acetyl-1-pyrroline, and it is strongest in rice from the most recent harvest. The best grade, Thai Hom Mali, is grown in the north-east of Thailand and is sold under a certification mark of the Thai government.

## Cooking

Jasmine rice is cooked by absorption, in a covered pan or a rice cooker, without salt in the Thai manner. Because it is soft, it needs less water than other long-grain rices, commonly about 1¼ to 1½ times its volume, and many Thai cooks use the finger method rather than measuring. A rinse in two or three changes of cold water removes loose surface starch and keeps the grains distinct; soaking is not usually necessary. Day-old jasmine rice, its surface dried in the refrigerator, is the standard base for fried rice.

## Buying and storing

Most jasmine rice sold in Australia is imported from Thailand, and some is grown in the Riverina. Packs labelled Hom Mali are generally of a higher grade. Because the aroma fades with age, rice from a busy shop that turns its stock is preferable, and an opened pack is best kept airtight in a cool cupboard and used within some months.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "basmati-rice", name: "Basmati rice", note: "Drier and more separate, with a different perfume" },
      { slug: "long-grain-rice", name: "Long-grain rice", note: "Firmer and without the aroma" },
    ],
    related: ["cooking-rice", "rice-ratios", "stir-frying"],
  },
  {
    slug: "basmati-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Basmati rice",
    summary: "An aromatic long-grain rice from the foothills of the Himalaya whose slender grains lengthen greatly as they cook and stay separate.",
    aka: ["basmati", "indian basmati rice", "pakistani basmati rice", "brown basmati rice"],
    body: `Basmati rice is grown in the north of the Indian subcontinent, in the Punjab of India and Pakistan and the foothills of the Himalaya. It is the rice of pulao, biryani and Persian polow, and the usual accompaniment to North Indian food.

## Character

The grains are long and very slender. Basmati is rich in amylose, so it cooks to dry, fluffy grains that remain separate, and it is distinctive in lengthening greatly as it cooks, to nearly twice its raw length, while growing little in width. Its aroma, nutty and floral, comes from the same compound as that of jasmine rice, in a different balance with other volatiles. Better basmati is aged for a year or more after harvest, which reduces its moisture, firms the grain and improves the elongation, and it is sold as aged at a premium.

## Cooking

Basmati is rinsed until the water runs nearly clear and is commonly soaked for twenty to thirty minutes, which lets the grains absorb water evenly and lengthen without breaking. It is then cooked by absorption, in about 1½ times its volume of water after soaking, or boiled in a large quantity of salted water and drained when just tender, in the manner used in India and Iran, before being steamed briefly to finish. In a pilaf it is first turned in fat. The grains are fragile once cooked and are fluffed with a fork rather than stirred.

## Buying and storing

Basmati sold in Australia comes from India and Pakistan. The word on the pack is no guarantee of quality, since cheaper rices are sometimes blended in; long, unbroken, uniform grains are the best guide. Brown basmati, with its bran intact, is also available and takes about twice as long to cook.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "jasmine-rice", name: "Jasmine rice", note: "Softer and stickier" },
      { slug: "long-grain-rice", name: "Long-grain rice", note: "Without the aroma or the length" },
    ],
    related: ["cooking-rice", "pilaf", "rice-ratios"],
  },
  {
    slug: "long-grain-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Long-grain rice",
    summary: "Plain long-grain white rice without a pronounced aroma, which cooks to firm, separate grains.",
    aka: ["long grain rice", "long grain white rice", "long-grain white rice"],
    body: `Long-grain rice, sold under that name, is the plain, unscented long-grain white rice of the supermarket shelf. It is the general-purpose rice of Western cooking and of much Chinese and South-East Asian cooking outside the aromatic kinds.

## Character

The grains are three to four times as long as they are wide and contain the most amylose of the common rices. They cook to firm, dry, separate grains with a neutral flavour, and they firm noticeably as they cool. This makes long-grain rice the natural choice for pilafs, rice salads, stuffings and fried rice, and a poor one for any dish meant to be creamy.

## Cooking

Long-grain rice is cooked by absorption in about 1½ to 1¾ times its volume of water, or by the pilaf method, in which the rice is first turned in hot fat. It may also be boiled in plenty of water and drained. Rinsing first removes loose starch and gives cleaner, more separate grains. After cooking it is rested, covered and off the heat, for about ten minutes before it is fluffed.

## Parboiled rice

Some long-grain rice is sold *parboiled*, or converted: the paddy is soaked, steamed and dried before milling. The process drives some of the nutrients of the bran into the grain, hardens the starch and gives grains that are yellowish when raw, very firm and almost impossible to make sticky. Parboiled rice takes somewhat longer to cook and more water than ordinary white rice.

## Buying in Australia

Long-grain rice is grown in the Riverina as well as imported. It keeps for a year or more in an airtight container.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "jasmine-rice", name: "Jasmine rice", note: "Softer and scented" },
      { slug: "basmati-rice", name: "Basmati rice", note: "Longer, drier grains with a perfume" },
    ],
    related: ["cooking-rice", "pilaf", "rice-ratios"],
  },
  {
    slug: "arborio-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Arborio rice",
    summary: "A plump medium-grain Italian rice, the most widely sold for risotto, whose soft starch makes the dish creamy.",
    aka: ["arborio"],
    body: `Arborio is the best known of the Italian risotto rices, named for the town of Arborio in Piedmont, in the rice-growing plain of the Po valley. It is classed in Italy as a *superfino*, the grade with the largest grains.

## Character

The grains are short, plump and pearly, with an opaque white centre, called the *perla*, surrounded by more translucent starch. The outer starch is soft and rich in amylopectin and dissolves readily into the cooking liquid when the rice is stirred, which gives risotto its creamy body; the firmer centre is what remains *al dente*. Arborio releases its starch more freely than carnaroli and is a little less forgiving: cooked a few minutes too long, its grains soften and the risotto turns pasty.

## Cooking

Arborio is cooked by the risotto method, with hot stock added gradually to rice that has first been toasted in fat, and it takes about eighteen to twenty minutes. It is also used for arancini, for supplì and for baked rice dishes and puddings. Hazan names it with carnaroli and vialone nano as the rices suited to risotto.

## Buying in Australia

Imported Italian arborio is sold in every supermarket, alongside risotto rice packed under Australian brands; the pack states where the rice was grown. Good arborio has whole, unbroken grains of even size, each with a visible chalky centre.`,
    sources: [{ work: "hazan" }, MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "carnaroli-rice", name: "Carnaroli rice", note: "Firmer and more forgiving" },
      { slug: "sushi-rice", name: "Short-grain rice", note: "Creamy but softer, lacking the firm centre" },
    ],
    related: ["risotto", "mantecatura", "al-dente"],
  },
  {
    slug: "carnaroli-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Carnaroli rice",
    summary: "A long-bodied Italian superfino rice that keeps its shape and firm centre through long stirring, much favoured for risotto.",
    aka: ["carnaroli"],
    body: `Carnaroli is an Italian risotto rice developed in the 1940s and grown chiefly around Pavia, Novara and Vercelli in the north. Many Italian cooks and restaurant kitchens regard it as the finest rice for risotto, and it is sometimes called the king of risotto rices.

## Character

Carnaroli grains are larger and somewhat longer than those of arborio. Its starch contains more amylose than arborio's, so the grains hold their shape and their firm centre longer while still releasing enough surface starch to make a creamy risotto. It is correspondingly more forgiving of a minute or two of extra cooking, and its grains stay distinct in the finished dish.

## Cooking

Carnaroli is cooked by the risotto method and takes a little longer than arborio, generally about eighteen to twenty-two minutes. It suits any risotto, and it is particularly good for those in which the grains should remain separate, such as a risotto with seafood. It also makes good arancini and rice salads.

## Buying in Australia

Carnaroli is imported from Italy and sold by delicatessens and larger supermarkets. *Acquerello*, a carnaroli aged for a year or more, is a premium brand. Because cheaper rices have at times been sold as carnaroli, a reputable producer is the best assurance. The Venetian variety *vialone nano*, a smaller, rounder semifino favoured for looser risottos, is sometimes found alongside it.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [{ slug: "arborio-rice", name: "Arborio rice", note: "Softer, and needs closer timing" }],
    related: ["risotto", "mantecatura", "al-dente"],
  },
  {
    slug: "sushi-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Japanese short-grain rice",
    summary: "The short, round, glossy rice of Japanese cooking, grown in Australia as Koshihikari and similar varieties and sold as sushi rice.",
    aka: ["sushi rice", "japanese rice", "short grain rice", "short-grain rice", "koshihikari", "koshihikari rice", "calrose rice"],
    body: `Japanese rice, or *japonica* rice, is a short to medium-short grain that cooks to tender, glossy, slightly sticky grains. It is the rice served plain at every Japanese meal and the rice from which sushi is made, and in Australia it is usually sold as sushi rice.

## Character

The grains are rounded and translucent. Their starch is lower in amylose than that of long-grain rice, so that cooked grains cling together and stay soft as they cool, which allows sushi and onigiri to be shaped and eaten at room temperature. Good Japanese rice has a mild sweetness and a fragrance of its own, and new-crop rice, *shinmai*, is especially prized for its moisture and aroma. Koshihikari is the most esteemed variety in Japan.

## Cooking

Tsuji describes the Japanese method, in which the care lies in the washing. The rice is washed in several changes of cold water, rubbed between the hands, until the water runs nearly clear, then drained and left for about thirty minutes so that it absorbs water through to the centre. It is cooked by absorption, in about 1.1 to 1.2 times its volume of water, brought to the boil, simmered gently covered, and rested off the heat for about ten minutes without lifting the lid. Rice cookers made for Japanese rice follow the same sequence. For sushi, the hot rice is dressed with seasoned rice vinegar and cooled quickly while being turned and fanned, so that it takes a sheen and does not turn mushy.

## Australian-grown rice

Koshihikari seed was brought from Japan in the 1990s and is grown in the Riverina, where the warm days and cool nights suit it; Australian Koshihikari is sold under local brands and much of the crop is exported to Japan. The Australian medium-grain rice sold as calrose is of the same broad japonica type and is softer and less refined, but it serves for everyday Japanese and Korean meals.`,
    sources: [{ work: "tsuji" }, MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "arborio-rice", name: "Arborio rice", note: "Similar stickiness, firmer centre" },
      { slug: "glutinous-rice", name: "Glutinous rice", note: "Not a substitute; much stickier" },
    ],
    related: ["cooking-rice", "rice-ratios", "dashi"],
  },
  {
    slug: "glutinous-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Glutinous rice",
    summary: "Rice whose starch is almost entirely amylopectin, so that it cooks to a chewy, sticky mass; it contains no gluten.",
    aka: ["sticky rice", "sweet rice", "waxy rice", "glutinous white rice", "black glutinous rice", "mochi rice", "mochigome"],
    body: `Glutinous rice is a group of rices, long and short grain, whose starch is almost entirely amylopectin, with little or none of the amylose that keeps other rices firm. The name describes its glue-like texture when cooked; it contains no gluten and is safe for people who must avoid it.

## Character

Raw glutinous rice is opaque and chalky white rather than translucent, which distinguishes it at a glance from ordinary white rice. Cooked, the grains become sticky, chewy and cohesive, and they hold together when pressed. Black glutinous rice, whose bran is dark purple, is used for South-East Asian puddings.

## Cooking

Glutinous rice is not cooked by absorption in the ordinary way, which tends to make it gluey at the bottom and hard at the top. It is soaked in cold water for at least four hours, and often overnight, then drained and steamed over boiling water in a basket or a cloth-lined steamer for about twenty to thirty minutes, until translucent and tender throughout. Steamed glutinous rice is the staple of northern and north-eastern Thailand and of Laos, eaten by hand, and the basis of mango sticky rice; in China it is wrapped in lotus or bamboo leaves for *lo mai gai* and *zongzi*; in Japan it is pounded to make *mochi*. Ground, it gives glutinous rice flour, used for dumplings and sweets.

## Buying and storing

Glutinous rice is sold by Asian grocers and many supermarkets in Australia, often labelled sticky or sweet rice, and Thai and Japanese kinds differ in grain. It keeps like other white rice.`,
    sources: [MCGEE_SEEDS, { work: "young" }, { work: "alexander" }],
    related: ["steaming", "cooking-rice", "starch"],
  },
  {
    slug: "brown-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Brown rice",
    summary: "Rice from which only the husk has been removed, keeping its bran and germ, with a chewy texture and nutty flavour.",
    aka: ["wholegrain rice", "brown long grain rice", "brown medium grain rice", "brown short grain rice", "red rice"],
    body: `Brown rice is rice that has been hulled but not milled: the inedible husk is removed and the bran layers and the germ are left on the grain. Any variety can be sold brown, and brown long-grain, medium-grain, basmati and jasmine rice are all available.

## Character

The bran gives brown rice a tan colour, a chewy outer layer and a nutty flavour, along with more fibre, oil, vitamins and minerals than white rice. Red and black rices are unmilled rices whose bran carries red or purple pigments. The bran is also a barrier to water, so brown rice takes about twice as long to cook as white, and the oils of bran and germ shorten its keeping time.

## Cooking

Brown rice is cooked by absorption in about twice its volume of water, simmered covered for about forty to forty-five minutes and rested for ten. It may also be boiled in a large quantity of water, like pasta, for about thirty minutes and drained, a method many cooks prefer because it gives more evenly cooked, less sticky grains. Soaking for some hours shortens the cooking time. It takes flavours well and suits salads, pilafs and grain bowls.

## Storing

The oils of the bran and germ oxidise and turn rancid at room temperature, so brown rice keeps for some months only in the pantry, longer in the refrigerator. Rice that smells stale or of paint should be discarded.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "long-grain-rice", name: "White rice", note: "Softer and quicker; less flavour" },
      { slug: "farro", name: "Farro", note: "Similar chew, a wheat flavour" },
    ],
    related: ["rice", "cooking-rice", "rice-ratios", "wild-rice"],
  },
  {
    slug: "wild-rice",
    kind: "ingredient",
    parent: "rice",
    name: "Wild rice",
    summary: "The long, dark grain of a North American aquatic grass, not a true rice, with a firm chew and a smoky, tea-like flavour.",
    aka: ["wild rice blend"],
    body: `Wild rice is the seed of *Zizania*, a genus of aquatic grasses native to the lakes and rivers of the Great Lakes region of North America. It is related to rice but is not a rice. It was a staple of the Ojibwe and other peoples of the region, who harvested it from canoes, and most now sold is cultivated in paddies in Minnesota and California.

## Character

The grains are long, slender and dark brown to nearly black. After harvest they are cured and parched, which darkens them and develops a nutty, smoky, tea-like flavour. Hand-harvested lake rice is lighter in colour and cooks more quickly than the darker paddy-grown kind. Cooked, the grains are firm and chewy, and many split open to show a pale interior.

## Cooking

Wild rice is simmered in about three to four times its volume of water for forty-five minutes to an hour, until most of the grains have split but still have bite, and any remaining liquid is drained. It is often combined with brown or white rice, cooked separately, in salads, stuffings for poultry, pilafs and soups. Its flavour is strong, and a small proportion goes a long way.

## Buying in Australia

Wild rice is imported and fairly expensive. It is sold alone and in blends with brown and red rice, which suit a single cooking time only if the blend was made with that in mind. It keeps well in an airtight container.`,
    sources: [MCGEE_SEEDS, { work: "larousse" }],
    substitutes: [{ slug: "brown-rice", name: "Brown or red rice", note: "Softer and milder" }],
    related: ["rice", "cooking-rice", "rice-ratios", "brown-rice", "roasting-a-whole-bird"],
  },
  {
    slug: "cooking-rice",
    kind: "technique",
    name: "Cooking rice",
    summary:
      "The methods of cooking plain rice, by absorption, by boiling and draining and by the pilaf method, and how water, time and resting govern the result.",
    body: `Plain rice is cooked in one of three ways. By *absorption*, a measured quantity of water is taken up entirely by the rice in a covered pan, so that nothing is poured away; this is the usual method in Asia and the one a rice cooker follows. By *boiling*, the rice is cooked in a large volume of water and drained when tender, like pasta. By the *pilaf* method, the dry rice is first turned in hot fat and then cooked by absorption in a hot liquid. Each suits particular rices and particular results, and each depends on the same underlying process.

## What happens as rice cooks

Raw rice is about 12 per cent water. As it is heated in water, the starch granules in the grain absorb water and swell, and between about 60 and 80 °C, depending on the variety, they gelatinise: their ordered structure breaks down, the grain softens and turns from opaque to translucent. Water enters from the outside, so the surface of the grain cooks first and the centre last. Cooked white rice contains roughly 60 to 70 per cent water and weighs between two and a half and three times as much as it did raw.

The surface of the grain also releases starch into the water. In the absorption method this starch stays in the pan and binds the grains lightly together; in the boiling method most of it is poured away with the water, and the grains are more separate.

## Rinsing and soaking

Milled rice carries loose starch on its surface, and in some rices a dusting of fine bran or broken grain. Rinsing it in several changes of cold water, swirling or rubbing it with the hand until the water runs nearly clear, removes this starch and gives cleaner, less sticky grains. Japanese practice, as Tsuji describes it, is to wash rice thoroughly in this way. Rice for risotto and paella is not rinsed, since the surface starch is wanted to thicken the dish. Rinsing also washes away vitamins added to enriched rice, though rice sold in Australia is not generally enriched.

Soaking, for twenty to thirty minutes, lets water reach the centre of the grain before heating, so that the grain cooks more evenly and needs less water in the pot. It is the rule for basmati, which lengthens better for it, and for Japanese rice; glutinous rice must be soaked for some hours. Jasmine and ordinary long-grain rice are not usually soaked.

## Water and rice

The quantity of water in the absorption method is the sum of what the rice will absorb and what will evaporate. Absorption is proportional to the quantity of rice and depends on its kind; evaporation depends mainly on the size of the pan, the tightness of the lid and the length of cooking, and hardly at all on the quantity of rice. A fixed ratio therefore works well for the quantity a recipe was written for but gives wetter rice when the batch is doubled in the same pan, and drier rice when a small quantity is cooked in a wide one.

Typical proportions by volume of water to rice, for rice that has been rinsed but not soaked, are about 1¼ to 1½ to 1 for jasmine, 1½ to 1¾ to 1 for plain long-grain, 1½ to 1 for basmati after soaking, about 1.1 to 1.2 to 1 for Japanese short-grain after soaking, and about 2 to 1 for brown rice. These are starting points, and the rice-ratios table sets them out with their times. New-crop rice holds more moisture and needs a little less water, and old rice a little more.

## The finger method

Many cooks in Asia measure no ratio at all. The rice is levelled in the pan and water is added until, with the fingertip resting on the surface of the rice, the water reaches the first joint of the finger, about 2.5 cm above the rice. The method works because the water between and beneath the grains rises in proportion to the quantity of rice, while the layer above it, which is the same whatever the quantity, approximates what is lost to evaporation and the extra the grains absorb. It is reliable for the quantities usually cooked in a household pan, and less so for very small or very large batches or for rices that need much more or less water than jasmine.

## Method by absorption

1. Rinse the rice in cold water until the water is nearly clear, and drain it well. Soak it first if its kind requires.
2. Put the rice in a heavy pan with a tight-fitting lid, and add the measured cold water and, if wanted, salt, about 1 teaspoon to 2 cups of rice.
3. Bring it to the boil uncovered over high heat, stir once to free any grains stuck to the base, and level the surface.
4. Cover, turn the heat to the lowest setting and cook without lifting the lid, about 12 to 15 minutes for white rice and 40 to 45 minutes for brown, until the water has been absorbed and small steam holes show on the surface.
5. Take the pan off the heat and leave it covered for 10 minutes.
6. Fluff the rice with a fork or a rice paddle, cutting and lifting rather than stirring, and serve.

## Resting

The resting period at the end of cooking is part of the method. When the water has just been absorbed, the grains at the bottom of the pan are wetter and softer than those at the top, and the outer layer of each grain is wetter than its centre. Covered and off the heat, the steam in the pan continues to cook the upper grains, moisture moves from the surface of each grain inward, and the starch at the surface firms a little. Rice that has rested is more evenly cooked and less likely to break when it is fluffed.

## Boiling and draining

Long-grain rice, basmati, brown rice and wild rice can be cooked in a large pan of salted water, at about six to eight times the volume of the rice, at a steady boil until the grains are just tender, and drained in a sieve. The method needs no measuring and gives separate, rather dry grains, since the surface starch goes with the water. Indian and Persian cooks often boil basmati in this way until nearly done, drain it and finish it by steaming in a covered pan, sometimes over a layer of fat that forms a crust, the *tahdig* of Persian cooking.

## The pilaf method

In a pilaf the rinsed and well-drained rice is stirred in hot butter or oil, often after aromatics have been softened in it, until the grains are coated and turn opaque at the edges. Hot stock or water, about 1½ to 1¾ times the volume of the rice for long-grain rice, is added, and the pan is covered and cooked gently, on the stove or in the oven, until the liquid is absorbed. The fat coats each grain and the brief frying firms its surface, so that the grains remain distinct.

## Rice cookers

An electric rice cooker heats a removable bowl from beneath and monitors its temperature. While free water remains in the bowl, its contents cannot rise above 100 °C. Once the water has been absorbed or evaporated, the temperature at the base rises quickly, and a thermostat responds by switching the cooker to a low warming setting. Simple models do no more than this; models with fuzzy logic or induction heating adjust the heat through soaking, cooking and resting stages, and have settings for different kinds of rice. The bowls of most cookers are marked for water according to the number of cups of rice, measured with the cup supplied, which holds about 180 ml, not the 250 ml Australian metric cup.

## Faults and their causes

Rice that is hard at the centre had too little water, or too little time, or lost steam through a loose lid. Rice that is mushy or split had too much water, or was stirred during cooking, which breaks the grains and releases starch. A scorched base comes from heat that was too high once the pan was covered, or from a thin pan. Gummy rice that was not meant to be sticky was usually not rinsed, or was a medium- or short-grain rice cooked in a long-grain ratio.

## Keeping cooked rice

Rice carries the spores of the bacterium *Bacillus cereus*, which survive cooking. If cooked rice is held warm or left at room temperature, the spores germinate and the bacteria multiply and may form a toxin that reheating does not destroy. Cooked rice should be cooled quickly, spread out in a shallow container, refrigerated as soon as it stops steaming, and eaten within three to four days, or within a day for anyone vulnerable, as FSANZ advises. Day-old refrigerated rice is preferred for fried rice because its grains have firmed and their surfaces dried.`,
    sources: [MCGEE_SEEDS, { work: "tsuji" }, { work: "food-lab" }, { work: "fsanz" }],
    suits: ["jasmine-rice", "basmati-rice", "long-grain-rice", "sushi-rice", "brown-rice", "wild-rice"],
    related: ["rice", "rice-ratios", "pilaf", "rice-and-bacillus-cereus", "gelatinise", "risotto"],
  },
  {
    slug: "risotto",
    kind: "technique",
    name: "Risotto",
    summary:
      "The Italian method of cooking medium-grain rice in fat and then in hot stock added a little at a time, stirred until the grains are tender and bound in a creamy sauce of their own starch.",
    body: `Risotto is the northern Italian way of cooking rice, native to Lombardy, Piedmont and the Veneto, where rice has been grown in the Po valley since the fifteenth century. It differs from all other ways of cooking rice in its aim. The rice is neither left to absorb its liquid undisturbed nor kept in separate grains; it is cooked in an open pan, with hot stock added gradually and the grains stirred, so that the starch from their surface thickens the liquid around them into a creamy sauce while each grain keeps a firm centre. Hazan describes it as a technique rather than a dish, one on which any number of risottos are built.

## The rice

Risotto requires an Italian medium-grain rice of the superfino or semifino grade: arborio, carnaroli or vialone nano. These rices have a plump grain with a soft outer layer that releases its starch readily and a firm, opaque centre that resists overcooking. Arborio is the most widely available, carnaroli is the most forgiving and keeps its shape best, and vialone nano, a Venetian variety, gives the looser risottos of the Veneto. Long-grain rice will not make risotto, since it releases too little starch; Japanese short-grain rice releases enough but lacks the firm centre. Rice for risotto is never rinsed.

## The stock

The liquid is a light, well-flavoured stock, most often chicken, meat, vegetable or fish according to the dish. Hazan prefers a mild homemade meat broth to a concentrated stock, which would dominate the rice, and allows a good bouillon cube, well diluted, in its place. The stock is kept at a bare simmer in a pan beside the risotto, since cold liquid would stop the cooking each time it was added. A risotto for four, made with 300 to 350 g of rice, generally takes 1.2 to 1.5 litres of stock, though the exact quantity depends on the rice and the heat, and some may be left over.

## How it works

The method has three stages. In the first, the *soffritto*, onion is softened in butter or oil. In the second, the *tostatura*, the dry rice is stirred in the hot fat for a minute or two until each grain is coated and translucent at the edges and the rice is too hot to touch; this heats the grains through and firms their outer layer, so that they absorb liquid evenly and do not turn to mush. Wine, if used, is added and allowed to evaporate. In the third stage, the hot stock is added a ladleful at a time, each addition stirred in and largely absorbed before the next is made, at a lively simmer. The stirring rubs starch from the surface of the grains into the liquid, where it thickens; the gradual addition keeps the liquid shallow enough for the rubbing to work and allows the cook to stop adding stock as soon as the rice is done.

Whether constant stirring is required is a point on which authorities differ. Hazan calls for steady stirring. López-Alt, in *The Food Lab*, argues that constant stirring is unnecessary and gives a method in which most of the stock goes in at once and the vigorous stirring is kept for the end, when the starch is beaten into the liquid. Many Italian cooks stir frequently rather than constantly.

## Method

1. Bring the stock to a simmer and keep it barely simmering.
2. In a wide, heavy pan, soften finely chopped onion in butter, or butter and oil, over moderate heat until translucent but not coloured.
3. Add the rice and stir it for one to two minutes, until the grains are hot and glossy with fat.
4. If using wine, add a glass of dry white wine and stir until it has evaporated.
5. Add a ladleful of hot stock and stir until it is nearly absorbed, then add another. Continue in the same way, keeping the risotto at a lively simmer and stirring often, for about 18 to 22 minutes. Ingredients that need cooking, such as mushrooms or pumpkin, are added at the start or part way through according to how long they take.
6. When the rice is tender but still firm at the centre, with a little more liquid in the pan than seems right, take it off the heat.
7. Beat in cold butter and freshly grated parmesan, cover and leave for one to two minutes, then stir, check the seasoning and serve at once on warm plates.

The final step is the *mantecatura*, which emulsifies the butter and cheese into the starchy liquid and gives the risotto its gloss.

## Judging when it is done

The rice is done when the grains are tender throughout but still offer a slight resistance at the centre, *al dente*, with no chalky core; a grain bitten in half should show at most a pinpoint of white. The consistency is judged in the pan. In Venice a finished risotto is *all'onda*, "on the wave": loose enough that, when the pan is shaken, the rice ripples and spreads across the plate. Milanese and Piedmontese risottos are generally a little firmer, but no risotto should stand in a mound or hold the shape of the spoon. Since risotto continues to absorb liquid and to thicken after it leaves the heat, it is taken off a little looser than it is wanted at the table.

## Faults and their causes

A gluey, pasty risotto was overcooked, or made with a soft rice cooked too long, or stirred so hard that the grains broke. A soupy risotto with hard grains had stock added too quickly at too low a heat. A risotto that has set into a stiff mass by the time it is eaten was taken from the heat too dry or left to stand. Rice that remains chalky after all the stock has been used needs more liquid, and hot water will do. An oversalted risotto usually comes from a stock that was seasoned for drinking and then reduced in the pan, and the stock for risotto is best left lightly salted.

## Variations

The basic risotto *in bianco*, with butter and parmesan alone, is the foundation of all others. *Risotto alla milanese*, with saffron and traditionally beef marrow, accompanies osso buco. Vegetables, seafood, mushrooms and meats are added according to season; seafood risottos are generally finished without cheese. Leftover risotto is shaped into balls around a piece of mozzarella, crumbed and fried as *arancini* or *supplì*, or pressed into a cake and fried as *risotto al salto*.`,
    sources: [{ work: "hazan" }, { work: "food-lab" }, MCGEE_SEEDS, { work: "larousse" }],
    suits: ["arborio-rice", "carnaroli-rice"],
    related: ["mantecatura", "al-dente", "stock", "white-chicken-stock", "rice"],
  },
  {
    slug: "pasta",
    kind: "family",
    name: "Pasta",
    summary: "Italian dough of wheat and water or wheat and egg, shaped and cooked in boiling water, made dried for keeping or fresh for tenderness.",
    aka: ["pasta", "dried pasta", "fresh pasta"],
    body: `Pasta is the Italian family of foods made from an unleavened dough of wheat flour and water or of wheat flour and egg, shaped into strands, ribbons, tubes, sheets or small forms, and cooked in boiling water. Italy recognises several hundred shapes, many of them local, and many shapes go by more than one name.

## Dried and fresh

The family divides into two traditions, which Hazan insists are not better and worse versions of one food but different foods with different uses.

*Dried pasta*, *pasta secca*, is made industrially from durum wheat semolina and water. Durum is a hard wheat whose proteins form a strong, firm gluten, and its pale-yellow colour comes from carotenoid pigments in the grain. The dough is extruded through dies to form the shape, and dried slowly to a moisture content of about 12 per cent, at which it keeps for a year or more. Pasta extruded through traditional bronze dies has a rough, matt surface that holds sauce; pasta pushed through smoother Teflon-coated dies is glossier and slicker. Slow drying at moderate temperatures, as practised by artisan producers, gives a firmer, more flavourful product than rapid drying at high heat. Dried pasta is the pasta of southern Italy, and it suits olive oil sauces, tomato sauces, seafood and vegetables.

*Fresh pasta*, *pasta fresca*, is in its northern form made from soft wheat flour and egg, rolled into thin sheets and cut, as in Emilia-Romagna. It is tender and porous, absorbs butter and cream readily, and is the pasta for ragù, butter sauces and filled shapes such as tortellini and ravioli. Fresh pasta of semolina and water without egg is made in the south, shaped by hand rather than rolled, of which orecchiette is the best-known example. Fresh egg pasta sold chilled in supermarkets is made by machine and is generally thicker than pasta rolled at home.

## Matching shapes to sauces

Italian cooks match shape to sauce, and the pairings follow reasons that a cook can apply to any new shape. Long, thin strands such as spaghetti and linguine suit sauces that coat them evenly: olive oil sauces, smooth tomato sauces and those of seafood, which cling along their length. Flat egg ribbons such as tagliatelle and pappardelle, with more surface and a porous texture, suit meat ragù and butter and cream sauces. Short tubes and ridged shapes such as penne and rigatoni trap chunky sauces and pieces of meat or vegetable in their hollows and ridges, and they stand up to baking. Spirals and twists such as fusilli hold thick sauces and pesto in their turns. Small shapes such as orzo belong in soups and salads. Hazan sets out these correspondences at length, sauce by sauce.

## Quantity and buying

A serving of dried pasta is usually reckoned at 80 to 100 g as a first course in the Italian manner, and 100 to 125 g as a main course; fresh pasta is heavier for its water and is reckoned at about 125 to 150 g. Dried pasta labelled as made from 100 per cent durum wheat semolina, extruded through bronze and slowly dried is generally of better quality, and Italian and Australian makers both produce it; much Australian durum is grown in northern New South Wales. Dried pasta keeps in a cool cupboard for a year or more, fresh pasta for a few days in the refrigerator or some months frozen.`,
    sources: [{ work: "hazan" }, MCGEE_DOUGHS, { work: "larousse" }, { work: "alexander" }],
    groups: [
      { title: "Long", members: ["spaghetti", "linguine", "bucatini", "pappardelle", "tagliatelle"] },
      { title: "Short", members: ["penne", "rigatoni", "fusilli", "orecchiette", "orzo"] },
      { title: "Sheets and filled", members: ["lasagne-sheets", "gnocchi"] },
    ],
    related: ["cooking-pasta", "fresh-egg-pasta", "al-dente", "gluten", "noodles"],
  },
  {
    slug: "spaghetti",
    kind: "ingredient",
    parent: "pasta",
    name: "Spaghetti",
    summary: "Long, solid, round strands of dried durum wheat pasta, the most widely eaten of all pasta shapes.",
    aka: ["spaghettini", "spaghettoni", "thin spaghetti"],
    body: `Spaghetti, from the Italian *spago*, "string", is a long, round, solid strand of dried pasta about 2 mm thick. It is the archetypal southern Italian pasta, associated above all with Naples and Campania, and it is made in thinner (*spaghettini*) and thicker (*spaghettoni*) gauges.

## Cooking

Dried spaghetti is cooked in plenty of boiling salted water for the time stated on the packet, usually nine to twelve minutes, and tested a minute or two before. It is never broken to fit the pot; the strands soften within a minute and can be pushed under the water. It is drained a little short of done and finished in its sauce with some of its cooking water.

## Sauces

Spaghetti suits sauces that coat a strand evenly without heavy pieces: olive oil and garlic (*aglio e olio*), simple tomato sauces, *alla puttanesca*, *carbonara*, *cacio e pepe* and sauces of clams, mussels or other seafood. In Bologna the meat ragù is served on flat egg pasta rather than on spaghetti, whose round strands hold its pieces poorly, though spaghetti with a meat sauce is long established in Australian homes. Thin spaghettini suits the lightest oil and seafood sauces, and thicker spaghettoni more robust ones.

## Buying

Spaghetti is sold everywhere in Australia, in Italian and Australian brands. The better brands, extruded through bronze dies, have a rough, floury surface that holds sauce.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "linguine", name: "Linguine", note: "Flatter, a little more surface" },
      { slug: "bucatini", name: "Bucatini", note: "Thicker and hollow" },
    ],
    related: ["pasta", "cooking-pasta", "al-dente", "pecorino", "tomato-sauce", "pasta-shapes-and-their-sauces"],
  },
  {
    slug: "linguine",
    kind: "ingredient",
    parent: "pasta",
    name: "Linguine",
    summary: "Long, narrow, flattened strands of dried pasta from Liguria, suited to pesto and seafood.",
    aka: ["linguini", "bavette", "trenette"],
    body: `Linguine, "little tongues", are long strands of dried pasta with a flattened, elliptical cross-section, about as wide as spaghetti but thinner from face to face. They come from Liguria, the coast around Genoa, and are equally at home on the coast of Campania. *Bavette* are an almost identical Ligurian shape, and *trenette*, a little narrower, are the traditional pasta for *pesto alla genovese* served with boiled potato and green beans cooked in the same pot as the pasta.

## Character

The flattened section gives linguine more surface for their weight than a round strand, and two broad faces that sauce can coat. They have a slightly springier, more substantial bite than spaghetti of the same cooking time, and they twirl on the fork in tidy, flat bundles.

## Cooking and sauces

Dried linguine cook in about nine to eleven minutes in plenty of salted water and are finished in the sauce for the last minute, with some of the cooking water. They are the classic pasta for pesto and for sauces of clams (*linguine alle vongole*), mussels, prawns, crab and other seafood, whose light, oily or brothy sauces coat the flat faces evenly. For clams and mussels the shellfish are opened in the pan in wine and oil, and the barely cooked linguine finish in their juices, absorbing the flavour. They suit the same olive oil and light tomato sauces as spaghetti, and a lemon, garlic and parsley sauce. Heavy, chunky meat sauces slide off them, and are better on ribbons or tubes.

## Buying

Dried linguine are sold in supermarkets and Italian delicatessens, in standard and thinner (*linguine fini*) gauges; bronze-die linguine have a rougher surface and hold a sauce better. Fresh linguine made with egg are sold chilled and cook in two or three minutes; they are softer and more absorbent, and suit butter and cream sauces better than seafood.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "spaghetti", name: "Spaghetti", note: "Round, carries a little less sauce" },
      { slug: "tagliatelle", name: "Tagliatelle", note: "Egg pasta, softer and wider" },
    ],
    related: ["pasta", "cooking-pasta", "al-dente", "pesto", "shellfish", "cleaning-mussels"],
  },
  {
    slug: "bucatini",
    kind: "ingredient",
    parent: "pasta",
    name: "Bucatini",
    summary: "Thick, long strands of dried pasta with a fine hole through the centre, the traditional pasta of Rome's amatriciana.",
    aka: ["perciatelli"],
    body: `Bucatini are long, thick strands of dried pasta, a little thicker than spaghetti, with a narrow hole, the *buco*, running through their whole length. They belong to Rome and Lazio, and in Naples and further south a similar shape is called *perciatelli*. The hole is formed as the dough is extruded around a fine pin in the die.

## Character

The hollow centre lets the boiling water reach the inside of the strand as well as the outside, so bucatini cook through evenly despite a thickness at which a solid strand would stay raw at the core while its surface turned soft. Cooked, they are firm, springy and noticeably chewier than spaghetti, and they hold their bite well in a sauce.

## Cooking and sauces

Bucatini cook in about ten to twelve minutes and, like all long pasta, are drained a little short of done and finished in their sauce. They suit robust sauces of tomato and cured pork. They are the classic pasta for *bucatini all'amatriciana*, with guanciale, tomato, chilli and pecorino, and are often served *alla gricia*, the same dish without tomato, and with *cacio e pepe*. A sauce for bucatini should be clinging and well emulsified, worked with some of the cooking water so that it coats the strands. Thin, brothy sauces run off them, and the stiff, slippery strands spring and splash when wound on the fork. A sauce with large pieces is better on rigatoni.

## Buying

Bucatini are sold by Italian delicatessens and many supermarkets. Bronze-die bucatini, with a dull, floury surface, hold their sauce noticeably better than smooth, shiny ones. Because they are long and thick, they snap if forced into a small pan; a wide pan, or pushing them under the water as they soften, avoids breaking them.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [{ slug: "spaghetti", name: "Spaghetti", note: "Thinner and solid; cooks a little faster" }],
    related: ["pasta", "cooking-pasta", "al-dente", "pecorino", "cured-meats"],
  },
  {
    slug: "pappardelle",
    kind: "ingredient",
    parent: "pasta",
    name: "Pappardelle",
    summary: "The widest of the flat egg ribbons, from Tuscany, served with rich ragù of game, duck and beef.",
    body: `Pappardelle are broad ribbons of egg pasta, about 2 to 3 cm wide, sometimes cut with a fluted pastry wheel to give a frilled edge. The name comes from the Tuscan *pappare*, to gobble. They are a pasta of Tuscany and central Italy, made traditionally at home from the same egg dough as tagliatelle and cut wider.

## Character

The width and the porous surface of egg pasta give pappardelle a great deal of surface to hold sauce, and a soft, silky texture that wraps around pieces of meat. They are rolled to about the same thickness as tagliatelle, around 1 mm; thicker, they become heavy and doughy.

## Cooking and sauces

Pappardelle are the pasta for the richest, most robust sauces: slow-cooked ragù of hare (*pappardelle alla lepre*), wild boar, duck or rabbit, braised beef or lamb shoulder shredded into its sauce, and mushroom sauces, porcini above all. A braise for pappardelle is cooked until the meat falls into shreds that cling to the ribbons. Fresh pappardelle cook in two to four minutes, and dried egg pappardelle, sold in nests, in about six to eight. The ribbons stick together easily, so they go into well-salted water at a full boil, are separated with tongs at once, and are tossed with the sauce as soon as they are drained, since cooked egg ribbons left to stand in a colander set into a mass.

## Making and buying

Pappardelle are cut from rolled sheets of fresh egg pasta, as described in the entry on fresh egg pasta; the sheet is left to dry for a few minutes, rolled loosely and cut across, or cut flat with a wheel. Fresh pappardelle are sold chilled by delicatessens and supermarkets, and dried nests in Italian grocers. Fresh lasagne sheets cut into wide strips make a serviceable substitute. Fresh pappardelle freeze well in loose nests and are cooked from frozen.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "tagliatelle", name: "Tagliatelle", note: "Narrower ribbons" },
      { slug: "rigatoni", name: "Rigatoni", note: "Dried, for a chunky ragù" },
    ],
    related: ["fresh-egg-pasta", "braising", "cooking-pasta"],
  },
  {
    slug: "tagliatelle",
    kind: "ingredient",
    parent: "pasta",
    name: "Tagliatelle",
    summary: "Long ribbons of egg pasta about 6 to 8 mm wide, the pasta of Bologna and its meat ragù.",
    aka: ["fettuccine", "fettucine", "fettuccini", "tagliolini", "taglierini"],
    body: `Tagliatelle are flat ribbons of egg pasta, cut from a thinly rolled sheet, from the verb *tagliare*, to cut. They are the classic pasta of Emilia-Romagna and of Bologna in particular. *Fettuccine* are the Roman equivalent, a little narrower and often a little thicker, and *tagliolini* or *taglierini* are very narrow ribbons, 2 to 3 mm wide.

## Cooking and sauces

Fresh tagliatelle cook in two to three minutes in boiling salted water, dried egg tagliatelle in nests in about five to seven. They are drained while still slightly firm and tossed with their sauce off the heat. Hazan holds tagliatelle to be the pasta for the meat ragù of Bologna, the *ragù alla bolognese*, whose sauce clings to the porous egg dough; they also suit butter and parmesan, cream sauces, mushrooms and prosciutto. Fettuccine are the pasta of *fettuccine Alfredo*, tossed with butter and parmesan. Tagliolini suit truffles, butter and light seafood sauces.

## Making and buying

Tagliatelle are made by rolling fresh egg pasta to about 1 mm, letting the sheet dry for a few minutes so that it does not stick, folding or rolling it loosely and cutting it across. Fresh and dried tagliatelle and fettuccine are sold in Australian supermarkets.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "pappardelle", name: "Pappardelle", note: "Wider; for heavier sauces" },
      { slug: "linguine", name: "Linguine", note: "Dried, without egg; firmer" },
    ],
    related: ["fresh-egg-pasta", "cooking-pasta", "al-dente"],
  },
  {
    slug: "penne",
    kind: "ingredient",
    parent: "pasta",
    name: "Penne",
    summary: "Short tubes of dried pasta cut on the diagonal, smooth or ridged, for tomato sauces and baked dishes.",
    aka: ["penne rigate", "penne lisce", "pennette", "mostaccioli"],
    body: `Penne, "quills" or "pens", are short tubes of dried pasta about 5 cm long, cut at a steep angle at each end like the nib of a quill pen. They are made smooth (*penne lisce*) or ridged (*penne rigate*); the ridged kind holds more sauce and is now by far the more common outside Italy, though smooth penne are still preferred for some dishes in the south. *Pennette* are a smaller version and *pennoni* a larger.

## Character

Penne have fairly thick walls and a narrow bore. The hollow centre and the ridges trap sauce, and the angled ends scoop it up. Because the walls are thick, the time from a chalky centre to soft is shorter than it looks, and penne are best tested by biting, a minute or two before the time on the packet, rather than by time alone.

## Cooking and sauces

Penne cook in ten to thirteen minutes. They suit tomato sauces with some body, such as the Roman *penne all'arrabbiata*, "angry" with chilli and garlic, and creamy sauces, of which *penne alla vodka*, tomato and cream sharpened with vodka, is the best known. They take vegetable sauces with pieces small enough to enter the tube, sausage and ricotta. The narrow bore holds smooth and finely chopped sauces better than large chunks, which suit the wider rigatoni.

## Baked and cold

Penne hold their shape well in a pasta bake. For baking they are boiled two or three minutes short of done, since they go on absorbing liquid in the oven, and the sauce is made a little looser than for serving at once. In a pasta salad they keep reasonably well, though they firm and lose some tenderness when chilled, and are best dressed while still warm.

## Buying

Penne are sold in every supermarket, in durum wheat, wholemeal and gluten-free versions. The gluten-free kinds, of corn, rice or legume flours, are softer, break more easily and turn mushy if overcooked; they are drained promptly and not held.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "rigatoni", name: "Rigatoni", note: "Wider and squarer-cut" },
      { slug: "fusilli", name: "Fusilli", note: "Holds sauce in its spirals" },
    ],
    related: ["pasta", "cooking-pasta", "al-dente", "tomato-sauce", "pasta-shapes-and-their-sauces"],
  },
  {
    slug: "rigatoni",
    kind: "ingredient",
    parent: "pasta",
    name: "Rigatoni",
    summary: "Large, ridged tubes of dried pasta, cut square, that hold heavy meat sauces inside and out.",
    aka: ["mezze maniche", "tortiglioni"],
    body: `Rigatoni are wide tubes of dried pasta, about 4 to 5 cm long, with deep ridges along their length and ends cut square. The name comes from *rigato*, ridged. They are associated with Rome and the south, and with the Roman trattoria above all. *Mezze maniche*, "half sleeves", are a shorter version, and *tortiglioni* are similar tubes with spiral ridges.

## Character

Rigatoni have a wider bore and thicker walls than penne, and a firm, substantial bite that survives a sauce and an oven. The wide bore takes in pieces of meat and vegetable, and the ridges hold sauce on the outside, so a forkful carries sauce inside and out.

## Cooking and sauces

Rigatoni take eleven to fourteen minutes and are drained a minute short of done, to finish in the sauce. They are suited to heavy, chunky sauces: meat ragù, sausage and fennel, braised meats shredded into their sauce, and eggplant with tomato and ricotta salata (*alla Norma*). In Rome they are as often used as spaghetti or bucatini for *carbonara*, *gricia* and *amatriciana*, and they are the traditional pasta for *rigatoni con la pajata*, with the intestines of milk-fed veal. Their ridges also hold a creamy sauce of cheese and pasta water.

## Baked

Rigatoni are the pasta of many baked dishes, the *pasta al forno* of southern Italy, since they keep their structure in the oven and fill with sauce. As with penne, they are undercooked by two or three minutes before baking.

## Buying

Rigatoni are widely sold by supermarkets and delicatessens. The ridges should be distinct and sharp-edged and the surface matt and slightly rough, the sign of a bronze die; shallow ridges and a glossy surface hold far less sauce.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "penne", name: "Penne", note: "Narrower; a lighter sauce" },
      { slug: "pappardelle", name: "Pappardelle", note: "Egg ribbons for the same ragù" },
    ],
    related: ["pasta", "cooking-pasta", "al-dente", "braising", "pasta-shapes-and-their-sauces"],
  },
  {
    slug: "fusilli",
    kind: "ingredient",
    parent: "pasta",
    name: "Fusilli",
    summary: "Short spirals of dried pasta that hold thick sauces and pesto in their turns.",
    aka: ["rotini", "spirals", "pasta spirals", "fusilli lunghi"],
    body: `Fusilli are short corkscrews of dried pasta, about 4 cm long. The name comes from *fuso*, a spindle, since the shape was first made by wrapping a thin rod of fresh dough around a spindle or a slender iron rod, a method still used in Campania, Calabria and Basilicata for handmade *fusilli al ferretto*, which are hollow and longer. Industrial fusilli are extruded as a strand with several interleaved blades that twists as it leaves the die. *Fusilli lunghi* are long spirals, and *rotini*, the North American name, is usually given to a tighter, shorter version.

## Character

Extruded fusilli have a large surface for their weight, with deep grooves between the turns of the spiral. They cook to a firm, springy texture and keep it better than most shapes when cold, or when they sit in a sauce for a few minutes.

## Cooking and sauces

Fusilli cook in ten to twelve minutes. The spiral grooves hold thick, clinging sauces and finely chopped ingredients: pesto, which collects in the grooves, tomato and vegetable sauces, sauces of ricotta, and crumbled sausage. They are less suited to brothy or very thin sauces, which run straight off the ridges, and to large chunks of meat, which the spirals cannot hold.

## Pasta salads

Fusilli are among the commonest shapes for pasta salad because the spirals hold dressing and small pieces and keep their texture when cold. For a salad they are cooked to al dente rather than short of it, since they will not cook further in a sauce, rinsed briefly or spread out to cool so that they do not stick, and dressed while still slightly warm, when they absorb the dressing. Pasta salad is refrigerated once it has cooled and eaten within a day or two.

## Buying

Fusilli are sold in every supermarket, often labelled spirals, in durum wheat, wholemeal, tricolour and gluten-free versions. Spirals that are tightly and evenly formed, with a matt surface, hold sauce best.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "penne", name: "Penne", note: "Hollow tubes instead of spirals" },
      { slug: "orecchiette", name: "Orecchiette", note: "For pesto and vegetable sauces" },
    ],
    related: ["pasta", "cooking-pasta", "al-dente", "pesto", "pasta-shapes-and-their-sauces"],
  },
  {
    slug: "orecchiette",
    kind: "ingredient",
    parent: "pasta",
    name: "Orecchiette",
    summary: "Small, ear-shaped discs of semolina pasta from Puglia, thick at the rim and thin at the centre.",
    aka: ["orecchietti"],
    body: `Orecchiette, "little ears", are the pasta of Puglia, in the heel of Italy, and of Bari above all, where they are still made by hand in the street outside houses in the old town. They are made from a dough of durum wheat semolina and water, without egg, rolled into a rope, cut into small pieces and dragged across a wooden board with the tip of a blunt knife, which curls each piece and roughens its surface; each is then turned inside out over the thumb, giving a small cupped disc, thicker at the rim, thin at the centre, rough on the outside and smooth within.

## Character

The uneven thickness is the point of the shape. The thick rim stays chewy while the thin centre softens, so each piece has two textures, and the cup collects sauce and small pieces of vegetable or meat. Semolina without egg gives a firm, slightly coarse bite.

## Cooking and sauces

Fresh orecchiette cook in about five to eight minutes and dried ones in twelve to fifteen. The classic dish is *orecchiette con le cime di rapa*: the bitter leafy tops of a turnip-like brassica are boiled in the same pot as the pasta, then tossed with garlic, chilli and anchovy softened in olive oil, and sometimes toasted breadcrumbs. Cime di rapa are sold as rapini by some Australian greengrocers in the cooler months; broccoli or broccolini are the usual substitute. Orecchiette also suit sausage and fennel, tomato sauces with ricotta, and other vegetable sauces with small pieces, and in Puglia they are served with a *ragù* of braised meat rolls.

## Making and buying

Making orecchiette by hand is slow at first but needs no equipment beyond a board and a knife, and the dough is the plain semolina and water described in the entry on pasta. Dried orecchiette are sold by Italian delicatessens and larger supermarkets, and fresh ones by some pasta makers. Because they are thick, dried orecchiette tolerate a few minutes in their sauce better than most dried shapes, and suit a dish that must wait.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [
      { slug: "fusilli", name: "Fusilli", note: "Holds sauce differently" },
      { slug: "penne", name: "Penne" },
    ],
    related: ["pasta", "cooking-pasta", "brassicas", "al-dente"],
  },
  {
    slug: "orzo",
    kind: "ingredient",
    parent: "pasta",
    name: "Risoni",
    summary: "Small, rice-shaped pieces of dried pasta, called risoni in Australia and orzo elsewhere, for soups, salads and bakes.",
    aka: ["orzo", "orzo pasta", "risoni pasta", "kritharaki"],
    body: `Risoni, "big rice", are small pieces of dried durum wheat pasta shaped like grains of rice, about 1 cm long. The shape is sold in Australia as risoni and in most other English-speaking countries as *orzo*, Italian for barley, which the grains also resemble. It is a *pastina*, one of the small pastas made in Italy for soups, and it is used widely in Greece, as *kritharaki*, where it is baked with lamb or beef and tomato in the dish called *giouvetsi*.

## Character

Risoni cook to small, smooth, slippery grains with a firm bite. Their small size means that they release starch freely and take up liquid quickly, and they bind a dish together in a way that larger pasta does not.

## Cooking

Risoni are boiled in plenty of salted water for eight to ten minutes and drained, or cooked directly in soups and stews, where they take up liquid and thicken the dish; a soup made with them is cooked shortly before serving, since the pasta keeps absorbing broth and turns soft if left. Risoni can also be cooked by a method resembling risotto, first toasted in a little oil or butter and then simmered in hot stock added a ladleful at a time, which gives a creamy dish in about fifteen minutes; toasting gives a nuttier flavour, as it does with a pilaf. Cooked in the oven in a covered dish with stock, tomato and meat or seafood, they absorb the liquid in about thirty minutes.

## Uses

Risoni are used in soups, especially the Italian *minestrone* and chicken soups, in salads with herbs, roasted vegetables, olives and feta, in baked dishes, and as a side dish in place of rice. Once cooked and drained, they stick together into a mass as they cool unless tossed at once with a little oil or dressing; for a salad they are rinsed briefly under cold water.

## Buying

Risoni are sold in every Australian supermarket, under the name risoni, and in Greek and Italian grocers as orzo or kritharaki. Like other dried pasta, they keep for a year or more in a cool cupboard.`,
    sources: [{ work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "arborio-rice", name: "Arborio rice", note: "For a risotto-style dish; takes longer" },
      { slug: "pearl-barley", name: "Pearl barley", note: "Chewier, for soups" },
    ],
    related: ["cooking-pasta", "risotto", "pilaf"],
  },
  {
    slug: "lasagne-sheets",
    kind: "ingredient",
    parent: "pasta",
    name: "Lasagne sheets",
    summary: "Wide, flat sheets of pasta, dried or fresh, layered with sauce and baked.",
    aka: ["lasagne", "lasagna", "lasagna sheets", "instant lasagne sheets", "fresh lasagne sheets"],
    body: `Lasagne are broad sheets of pasta, and by extension the baked dish in which they are layered with sauce. The sheets are made dried, of durum wheat semolina and sometimes egg, or fresh, of egg pasta. Green lasagne, coloured with spinach, are the pasta of the classic *lasagne alla bolognese* of Emilia-Romagna, layered with ragù, béchamel and parmesan.

## Kinds

*Dried lasagne sheets* of the traditional kind are boiled for a few minutes, refreshed in cold water and laid out on a cloth before being layered. *Instant* or *oven-ready* sheets are pre-cooked and dried, and are layered without boiling; they absorb liquid from the sauce in the oven, so the sauce for them must be wetter, and the finished dish is generally a little denser. *Fresh lasagne sheets*, from a supermarket's chilled cabinet or rolled at home, are thinner and more tender. Hazan makes hers with homemade spinach pasta rolled very thin and built up in many layers.

## Cooking

A lasagne is assembled in a buttered dish with a layer of sauce first, so that the bottom sheet does not stick, and is baked at about 180 to 200 °C for forty to fifty minutes, or until bubbling and browned. It is rested for fifteen minutes or so before it is cut, so that the layers set.

## Buying

Dried, instant and fresh sheets are all sold in Australian supermarkets, the fresh in the refrigerated section, where they keep for some days.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    substitutes: [{ name: "Fresh egg pasta sheets", note: "Rolled at home; thinner and more tender" }],
    related: ["pasta", "fresh-egg-pasta", "the-mother-sauces", "parmesan"],
  },
  {
    slug: "gnocchi",
    kind: "ingredient",
    parent: "pasta",
    name: "Gnocchi",
    summary: "Small Italian dumplings, most commonly of potato bound with flour, boiled until they float and served like pasta.",
    aka: ["potato gnocchi", "gnocchi di patate"],
    body: `Gnocchi are small dumplings, eaten in Italy as a first course in the place of pasta or risotto. The name covers many kinds: dumplings of semolina baked in the Roman manner (*gnocchi alla romana*), of ricotta and spinach, of bread, of pumpkin. In Australia and in most of northern Italy the word means potato gnocchi, *gnocchi di patate*, made from mashed potato bound with flour and sometimes egg.

## Making

The quality of potato gnocchi depends on the potato and on how little flour is used. Floury, dry potatoes, such as russet or King Edward, are baked or boiled in their skins so that they take up as little water as possible, then peeled and passed through a ricer while hot. Flour is worked in only until the dough just holds together; too much makes gnocchi heavy and rubbery, too little lets them dissolve in the water. Hazan makes them without egg, though many cooks include it for a dough that is easier to handle, at some cost to lightness. The dough is rolled into ropes, cut into pieces about 2 cm long, and often rolled across the tines of a fork or a ridged board to give a groove on one side and ridges on the other, which hold sauce.

## Cooking

Gnocchi are dropped into plenty of salted water at a gentle boil, and are done some ten to twenty seconds after they rise to the surface, usually two to three minutes in all. They are lifted out with a slotted spoon. They suit butter and sage, tomato sauce, pesto, gorgonzola cream and meat ragù, and they may be browned in butter after boiling.

## Buying

Shelf-stable potato gnocchi in vacuum packs are sold in every supermarket, and fresh gnocchi in the chilled section. Packaged gnocchi contain more flour and starch than homemade and are firmer and denser; pan-frying them suits them better than boiling alone.`,
    sources: [{ work: "hazan" }, { work: "larousse" }, { work: "alexander" }],
    substitutes: [{ slug: "orecchiette", name: "Orecchiette", note: "A pasta of similar size and bite" }],
    related: ["pasta", "potatoes-waxy-and-floury", "cooking-pasta", "butter"],
  },
  {
    slug: "cooking-pasta",
    kind: "technique",
    name: "Cooking pasta",
    summary: "Boiling pasta in salted water until it is just firm at the centre, and finishing it in its sauce with some of the starchy cooking water.",
    body: `Pasta is cooked by boiling. The method is simple, and its details determine whether the pasta is seasoned, whether it is cooked evenly to the right point, and whether the sauce coats it or slides off. The same principles apply to dried and fresh pasta, though fresh pasta cooks in a fraction of the time.

## What happens as pasta cooks

As dried pasta is heated in water, water penetrates from the surface inward, and the starch granules in the semolina absorb it, swell and gelatinise, while the gluten proteins around them set into a firm network. The outside of a piece cooks before the centre. At the stage called *al dente* the outer layers are fully softened while a thin core near the centre is still slightly firm. The swelling granules at the surface also shed starch into the water, turning it cloudy, and in the first minute or two, before the surface has set, the pieces stick readily to one another.

## Water and salt

The traditional instruction, which Hazan gives, is about 4 litres of water for 500 g of pasta, roughly a litre for each 100 g. Plenty of water returns to the boil quickly after the pasta goes in and dilutes the released starch, so that long strands do not stick. López-Alt, in *The Food Lab*, showed that dried pasta cooks perfectly well in much less water, enough just to cover it, provided it is stirred often in the first minutes. The smaller volume comes to the boil faster and gives starchier cooking water, which is more useful for finishing a sauce. Fresh egg pasta, which is delicate and sheds more starch, is better in a generous volume.

The water is salted when it boils, before the pasta goes in, at about 10 g of salt per litre, or 1 per cent; some cooks use up to 1.5 per cent. This is the only means of seasoning the pasta itself, since salt sprinkled on afterwards stays on the surface. Salt does not appreciably raise the boiling point. If the cooking water will be added to a salty sauce, such as one with pecorino, anchovies or capers, the water is salted more lightly. Oil in the water does nothing to prevent sticking once the pasta is submerged and leaves a film that keeps the sauce from adhering, and it is omitted.

## Method

1. Bring the water to a full, rolling boil in a large pan, and add the salt.
2. Add the pasta all at once, pushing long strands under the water as they soften, and stir at once and again two or three times during the first two minutes.
3. Keep the water at a steady boil, uncovered, stirring occasionally.
4. Begin tasting two or three minutes before the time on the packet, and continue every minute.
5. Before draining, scoop out a cup or so of the cooking water and set it aside.
6. Drain the pasta when it is just short of al dente, about a minute before it would be ready to eat, without shaking it dry and without rinsing it.
7. Turn the pasta into the pan of hot sauce and toss or stir it over moderate heat for a minute or two, adding cooking water a splash at a time until the sauce is creamy and coats every piece.
8. Off the heat, add any cheese, butter or herbs, toss again and serve at once.

## Judging doneness

The time on the packet is a guide, but brands, shapes and even batches differ, and the pasta is judged by biting it. Al dente pasta is tender at the surface and offers a slight, even resistance at the centre, with no hard or chalky core. A strand or a piece cut across shows a fine pale line or dot at the very centre. Because the pasta goes on cooking in the sauce, it is drained a minute or so before this point. Fresh egg pasta has no firm core and is ready within one to three minutes of the water returning to the boil, when it has lost its raw floury taste.

## Finishing in the sauce

In Italian practice the sauce is ready, or nearly so, before the pasta is drained, and the two are combined in the sauce pan, not served with the sauce spooned on top. During the minute or two of tossing, the pasta finishes cooking, absorbs some of the sauce and gives up some of its surface starch. The starchy cooking water, added gradually, binds fat and liquid together. Its starch acts as an emulsifier and a thickener, so that butter, oil and cheese form a glossy sauce that clings rather than pooling, which is the principle of *cacio e pepe*, *aglio e olio* and *carbonara*. A little more water loosens a sauce that has tightened; a sauce that is too thin is tossed over the heat a little longer.

## Faults and their causes

Pasta that sticks together was given too little water, not stirred in the first minutes, or left to stand after draining. Pasta that is bland at the centre was cooked in under-salted water. Mushy pasta was overcooked, or cooked to doneness in the water and then simmered in the sauce. A sauce that slides off the pasta and pools in the bowl was spooned over pasta that had been rinsed, oiled or drained too dry, or not tossed with cooking water. A sauce that turns stringy, with clumps of cheese, was too hot when the cheese went in.

## Rinsing

Pasta for hot dishes is never rinsed, since rinsing removes the surface starch that helps the sauce adhere and cools the pasta. Pasta for a cold salad may be rinsed under cold water to stop its cooking and keep it from sticking as it cools, and is then dressed while still slightly warm. Pasta for a baked dish is undercooked by two or three minutes, since it continues to cook in the oven.`,
    sources: [{ work: "hazan" }, { work: "food-lab" }, MCGEE_DOUGHS],
    suits: ["spaghetti", "linguine", "bucatini", "penne", "rigatoni", "fusilli"],
    related: ["al-dente", "pasta", "salt", "emulsions", "boiling-and-simmering", "fresh-egg-pasta"],
  },
  {
    slug: "fresh-egg-pasta",
    kind: "technique",
    name: "Fresh egg pasta",
    summary: "Making pasta from flour and eggs, kneaded to a smooth dough, rested, rolled thin by hand or machine and cut into ribbons or sheets.",
    body: `Fresh egg pasta, *pasta all'uovo*, is the pasta of Emilia-Romagna and of northern Italy generally: a dough of flour and whole egg, without water, rolled into thin sheets and cut into tagliatelle, pappardelle and tagliolini, or filled to make tortellini and ravioli, or layered as lasagne. It is tender, slightly porous and rich, and it absorbs butter and sauce in a way that dried pasta does not.

## Flour and egg

A common rule in Italy is one egg for each 100 g of flour. Hazan gives two large eggs to about a cup of flour, with the flour adjusted by feel, and Ruhlman, in *Ratio*, gives three parts flour to two parts egg by weight. Since a large egg out of its shell weighs about 50 g, these two make a softer dough than the Italian rule, with roughly 75 g of flour to each egg. The proportions are a starting point. Eggs differ in size and flours in how much liquid they absorb, and the dough is adjusted with a little more flour if it is sticky or a few drops of water if it is crumbly. Some cooks add extra yolks, which give a richer, yellower and more tender pasta, and others a little olive oil, which makes the dough easier to roll; Hazan's dough is flour and egg alone.

The usual flour in Italy is *tipo 00*, a very finely milled soft-wheat flour, and it is sold in Australia. Plain flour gives a perfectly good result, a little firmer. A proportion of fine semolina gives more bite and makes the dough easier to handle. The eggs supply the water that the flour needs to form gluten, and their proteins and fat make the dough supple and the cooked pasta tender and less slippery than pasta of flour and water.

## Kneading and resting

Kneading develops the gluten that lets the dough be rolled thin without tearing and gives the cooked pasta its spring. The dough begins rough and patchy and becomes, after eight to ten minutes of firm kneading, smooth, uniform in colour and elastic, springing back slowly when pressed. It is then wrapped and left to rest at room temperature for at least thirty minutes. Resting allows the flour to hydrate fully and the gluten to relax, so that the dough rolls out without shrinking back.

## Method

1. Heap the flour on a board, make a wide well in the centre and break the eggs into it. Alternatively, combine them in a bowl.
2. Beat the eggs lightly with a fork, then draw in the flour from the inner wall of the well a little at a time, keeping the outer wall intact, until the mixture is too thick to beat.
3. Bring the dough together with the hands and a scraper, working in as much of the remaining flour as it will take while remaining soft, and scrape the board clean.
4. Knead for eight to ten minutes, pushing the dough away with the heel of the hand, folding it back and turning it, until it is smooth and elastic.
5. Wrap the dough and rest it for thirty minutes to an hour at room temperature.
6. Divide the dough into pieces and roll each one, keeping the others covered.
7. Cut or fill the sheets.

## Rolling

Rolling by machine begins at the widest setting. The piece is flattened, passed through, folded in three and passed through again several times, which completes the kneading and gives a smooth, even sheet. It is then passed once through each successively thinner setting. For ribbons, the sheet is rolled to about 1 mm, the second-last or third-last setting on most domestic machines; for filled pasta, which is folded and doubled at the edges, it is rolled to the thinnest setting, thin enough to see the shadow of a hand through it.

Hazan teaches rolling by hand with a long, thin rolling pin, the Italian *mattarello*, and holds that hand-rolled pasta has a more porous surface that takes sauce better than the smoother surface pressed by the steel rollers of a machine; she gives a machine method as well, as most cooks now use one.

## Cutting

For ribbons, each sheet is laid on a cloth for ten to fifteen minutes, until the surface feels leathery but is still pliable; a sheet too moist sticks to itself when cut and one too dry cracks. It is then put through the cutting rollers of the machine, or rolled up loosely and sliced across with a knife to the width wanted: about 2 to 3 mm for tagliolini, 6 to 8 mm for tagliatelle and 2 to 3 cm for pappardelle. The cut ribbons are tossed with a little flour or semolina and laid in loose nests. For filled pasta, the sheet is used while still moist so that the edges seal, and a little water or beaten egg helps where it does not.

## Cooking and keeping

Fresh egg pasta cooks in one to three minutes in plenty of salted boiling water, according to its thickness, and is drained while still slightly firm. Cut pasta can be cooked at once, kept loosely covered in the refrigerator for a day, frozen in nests on a tray and then bagged for some months, or dried completely in nests for longer storage. Frozen pasta is cooked from frozen.

## Faults and their causes

A dough that tears in the machine was too dry, under-kneaded or not rested. A dough that sticks to the rollers was too wet or needed a dusting of flour. Pasta that is tough or rubbery when cooked was rolled too thick or had too much flour worked in. Ribbons that clump together were cut from sheets that were too moist, or were not floured after cutting.`,
    sources: [{ work: "hazan" }, { work: "ratio" }, MCGEE_DOUGHS],
    suits: ["tagliatelle", "pappardelle", "lasagne-sheets"],
    related: ["pasta", "gluten", "flour", "cooking-pasta", "ratios"],
  },
  {
    slug: "noodles",
    kind: "family",
    name: "Noodles",
    summary: "The long strands of East and South-East Asian cooking, made from wheat, rice, buckwheat or pure starch and cooked by boiling, soaking or frying.",
    aka: ["noodles", "asian noodles"],
    body: `Noodles are long, thin strands of dough or starch, and in China, Japan, Korea and South-East Asia they are as fundamental as pasta is in Italy. The Chinese tradition of noodle-making is the oldest recorded, and from China noodles spread through the rest of Asia, each country developing its own kinds. Unlike Italian pasta, which is defined by durum wheat, Asian noodles are made from several quite different materials, and these determine how each is cooked and what it suits.

## Wheat noodles

Wheat noodles are the noodles of northern China, Japan and Korea, and of much Chinese cooking in South-East Asia. They are made from wheat flour, which in Asia is usually a softer flour than durum, with water and salt. Some contain egg, which makes them yellow and gives them richness and firmness. Others contain *kansui*, an alkaline solution of sodium and potassium carbonates, which strengthens the gluten, makes the noodles springy and slippery, and turns the flour's natural pigments yellow even without egg. Ramen and hokkien noodles owe their colour and bite to alkali; Chinese egg noodles to egg, alkali or both; Japanese udon contain neither and are white and soft.

## Rice noodles

Rice noodles are the noodles of southern China and South-East Asia. Rice has no gluten, so the noodles are made from a batter of rice flour and water that is steamed into sheets and cut, or from a dough that is extruded and dried. Their texture is soft and slippery rather than springy. Fresh rice noodles are used in Cantonese and Malaysian cooking; dried rice noodles, from thin vermicelli to broad sticks, in Thai and Vietnamese dishes.

## Buckwheat and starch noodles

Buckwheat, a seed unrelated to wheat, is made into the soba of Japan and the *naengmyeon* of Korea, usually with some wheat flour to bind it. Glass noodles are made from purified starch, chiefly of mung beans or sweet potato, and become translucent and slippery when cooked.

## How they are cooked

The material governs the method. Fresh wheat noodles are boiled briefly; dried wheat noodles boiled for longer, as pasta is. Rice noodles and glass noodles are mostly soaked in hot water rather than boiled, since their starch would otherwise turn them to mush. Noodles destined for a stir-fry are usually cooked or soaked first, drained and sometimes rinsed and oiled so that they do not clump in the wok. Unlike Italian pasta, many Asian noodles are rinsed after boiling to remove surface starch, particularly when served cold or in a clear broth.

## Choosing among them

Recipes usually name a particular noodle, and substitutions within a group (one wheat noodle for another, one rice noodle for another) are more successful than substitutions across groups. Noodles for soup should keep their texture in hot broth; those for stir-frying need to be firm enough not to break when tossed. In Australia, Asian grocers carry the widest range, fresh and dried, and supermarkets stock the common kinds, including fresh hokkien and udon in vacuum packs.`,
    sources: [{ work: "young" }, { work: "tsuji" }, MCGEE_DOUGHS],
    groups: [
      { title: "Wheat", members: ["udon", "ramen-noodles", "egg-noodles", "hokkien-noodles"] },
      { title: "Rice", members: ["rice-noodles"] },
      { title: "Buckwheat and starch", members: ["soba", "glass-noodles"] },
    ],
    related: ["pasta", "stir-frying", "wok", "dashi", "gluten"],
  },
  {
    slug: "udon",
    kind: "ingredient",
    parent: "noodles",
    name: "Udon",
    summary: "Thick, white Japanese wheat noodles, soft and chewy, served in hot broth or cold with a dipping sauce.",
    aka: ["udon noodles", "fresh udon", "frozen udon"],
    body: `Udon are thick Japanese noodles of wheat flour, water and salt, without egg or alkali. They are white, round or square in section and some 3 to 4 mm thick, with a soft surface and a dense, elastic chew. Kagawa Prefecture on Shikoku is especially associated with them, and its *Sanuki udon* are renowned for their firmness.

## Character

The dough for udon is made with a relatively high proportion of salt, which tightens the gluten, and it is traditionally kneaded by treading it underfoot. It is rested, rolled and cut by hand. The salt is largely washed out in the cooking water. Good udon should be smooth and springy; poor ones are soft and doughy throughout.

## Cooking

Fresh udon are boiled for a few minutes, dried udon for ten to twelve, and the pre-cooked udon sold vacuum-packed need only be loosened in boiling water for a minute or two. They are drained and rinsed briefly. Tsuji gives the classic preparations: in hot dashi-based broth, as *kake udon*, with toppings such as tempura or fried tofu (*kitsune udon*); chilled with a dipping sauce in summer; or simmered in a pot with other ingredients. They are also stir-fried as *yaki udon*.

## Buying in Australia

Shelf-stable vacuum-packed udon are sold in supermarkets and are convenient but soft. Frozen udon, sold by Asian grocers, are generally considered closer to fresh, and dried udon keep longest.`,
    sources: [{ work: "tsuji" }],
    substitutes: [
      { slug: "hokkien-noodles", name: "Hokkien noodles", note: "Yellow, alkaline and firmer" },
      { slug: "egg-noodles", name: "Thick egg noodles" },
    ],
    related: ["noodles", "dashi", "soba", "deep-frying"],
  },
  {
    slug: "ramen-noodles",
    kind: "ingredient",
    parent: "noodles",
    name: "Ramen noodles",
    summary: "Springy, yellow Japanese wheat noodles made with alkaline water, served in broth as ramen.",
    aka: ["ramen", "fresh ramen", "instant noodles", "chuka soba"],
    body: `Ramen noodles are the wheat noodles of the Japanese noodle soup of the same name, which came to Japan from China in the late nineteenth and early twentieth centuries and was long called *shina soba* or *chuka soba*, Chinese noodles.

## Character

Their defining ingredient is *kansui*, an alkaline solution of sodium and potassium carbonates, added to the wheat flour and water. The alkali strengthens the gluten network, giving the noodles a firm, springy, slightly slippery bite that survives a few minutes in hot broth, and it reacts with flavonoid pigments in the flour to turn the noodles yellow. It also contributes a faint characteristic flavour. Ramen noodles range from thin and straight, as served with the pork-bone broth of Hakata, to thick and wavy, as in Sapporo's miso ramen; wavy noodles carry more broth.

## Cooking

Fresh ramen noodles are boiled in a large pot of unsalted water for one to three minutes, according to thickness, drained thoroughly and put into the hot broth at once, since they soften as they stand. Shops in Japan often ask how firm the customer wants them. Dried ramen take somewhat longer. Instant noodles are pre-cooked, usually by frying, and need only a few minutes.

## Buying in Australia

Fresh and frozen ramen noodles are sold by Japanese and Asian grocers, and dried ones more widely. Spaghetti boiled in water with bicarbonate of soda added takes on some of their alkaline character and is sometimes used in their place.`,
    sources: [{ work: "tsuji" }, MCGEE_DOUGHS],
    substitutes: [
      { slug: "egg-noodles", name: "Thin egg noodles", note: "Similar bite" },
      { slug: "hokkien-noodles", name: "Hokkien noodles", note: "Thicker" },
    ],
    related: ["noodles", "stock", "boiled-eggs", "egg-noodles"],
  },
  {
    slug: "egg-noodles",
    kind: "ingredient",
    parent: "noodles",
    name: "Egg noodles",
    summary: "Chinese wheat noodles enriched with egg, thin or wide, fresh or dried, for soups, stir-fries and crisp noodle cakes.",
    aka: ["chinese egg noodles", "wonton noodles", "thin egg noodles", "dried egg noodles", "egg noodle nests", "lo mein noodles", "chow mein noodles"],
    body: `Chinese egg noodles are made from wheat flour, egg and water, often with a little alkali as well. They are yellow and firm with a pleasant spring, and they range from the very thin noodles of Cantonese wonton soup to flat noodles a few millimetres wide.

## Character

The egg proteins strengthen the dough and make the noodles firmer and less starchy than plain wheat noodles, and they hold up in a stir-fry or a hot soup. The fine, wiry noodles of Hong Kong wonton noodle soup are made with a high proportion of egg and alkali and are cooked only briefly, so that they keep a distinct snap.

## Cooking

Fresh egg noodles are shaken loose and boiled for one to three minutes; dried nests for three to five. For soups they are drained and put straight into the broth. For stir-frying, as in *lo mein*, they are boiled, drained, rinsed and tossed with a little oil before being added to the wok. In Cantonese cooking, boiled thin egg noodles are also pan-fried in a single flat cake, crisp outside and soft within, and served under a sauced topping of meat or seafood and vegetables.

## Buying in Australia

Fresh egg noodles are sold refrigerated by Asian grocers and some supermarkets, and dried nests everywhere. Thin and wide kinds are labelled as such; the names on the packet vary considerably.`,
    sources: [{ work: "young" }, MCGEE_DOUGHS],
    substitutes: [
      { slug: "ramen-noodles", name: "Ramen noodles", note: "Similar texture" },
      { slug: "hokkien-noodles", name: "Hokkien noodles", note: "Thicker and softer" },
    ],
    related: ["stir-frying", "wok", "noodles"],
  },
  {
    slug: "rice-noodles",
    kind: "ingredient",
    parent: "noodles",
    name: "Rice noodles",
    summary:
      "Noodles of rice flour and water, from fine dried vermicelli to wide fresh sheets, soft and slippery, the noodles of southern China and South-East Asia.",
    aka: [
      "rice vermicelli",
      "rice stick noodles",
      "rice sticks",
      "fresh rice noodles",
      "flat rice noodles",
      "hor fun",
      "ho fun",
      "shahe fen",
      "pho noodles",
      "banh pho",
      "kway teow",
      "rice noodle",
    ],
    body: `Rice noodles are made from rice flour, or ground soaked rice, and water, sometimes with a little tapioca or other starch for elasticity. Because rice contains no gluten, they are made not by kneading a dough but by steaming a thin batter into sheets that are then cut, or by extruding a cooked dough into strands that are dried. They are the noodles of southern China, Vietnam, Thailand, Malaysia and Singapore.

## Kinds

*Rice vermicelli* are very fine, round, dried strands, used in Vietnamese salads and rolls, in Singapore noodles and in soups. *Rice sticks* are flat dried noodles in widths from 1 mm to about 1 cm; the medium width is used for pad thai and the narrower ones for the Vietnamese beef soup *pho*. *Fresh rice noodles*, called *hor fun* or *shahe fen* in Cantonese and *kway teow* in Malaysia and Singapore, are steamed sheets, sold whole or cut into wide ribbons, and used for *beef chow fun* and *char kway teow*.

## Cooking

Dried rice noodles are soaked rather than boiled. Vermicelli need only a few minutes in just-boiled water; rice sticks need some minutes in hot water, or longer in warm, until pliable but still firm at the centre if they will be stir-fried, since they finish softening in the wok. They are then drained and rinsed. Fresh rice noodles are separated gently, warmed briefly in hot water or the microwave if cold and stiff, and added at the end of cooking. Stir-fried fresh rice noodles, as in beef chow fun, are among the more demanding wok dishes: the noodles break and stick unless the wok is very hot and well seasoned, the noodles are separated before they go in, and they are lifted and tossed rather than stirred.

## Buying in Australia

Dried rice noodles are sold in every supermarket. Fresh rice noodles are sold at room temperature by Asian grocers and should be used the day they are bought; refrigeration hardens them.`,
    sources: [{ work: "young" }, MCGEE_SEEDS],
    substitutes: [
      { slug: "glass-noodles", name: "Glass noodles", note: "For vermicelli; more slippery" },
      { slug: "egg-noodles", name: "Egg noodles", note: "Different texture; contains gluten" },
    ],
    related: ["stir-frying", "wok", "noodles"],
  },
  {
    slug: "soba",
    kind: "ingredient",
    parent: "noodles",
    name: "Soba",
    summary: "Thin, grey-brown Japanese noodles of buckwheat flour, usually with some wheat, served cold with a dipping sauce or in hot broth.",
    aka: ["soba noodles", "buckwheat noodles", "cha soba", "green tea soba"],
    body: `Soba are thin Japanese noodles made from buckwheat flour. Buckwheat, *soba* in Japanese, is the seed of a plant related to rhubarb and sorrel, not a cereal, and it contains no gluten. Soba are a speciality of the mountainous regions of central and northern Japan, where buckwheat grows readily, and of Tokyo.

## Character

Because buckwheat has no gluten, a dough of buckwheat alone is fragile and difficult to roll and cut. Most soba therefore include wheat flour as a binder. The commonest proportion is *ni-hachi*, "two-eight", eight parts buckwheat to two of wheat; noodles of buckwheat alone, *juwari soba*, are made by skilled makers and are prized for their flavour. Commercial dried soba often contain more wheat than buckwheat. Soba have an earthy, nutty flavour and a fine, slightly coarse texture.

## Cooking

Soba are boiled in a generous quantity of unsalted water, dried soba for about four to six minutes and fresh for one or two, then drained and rinsed thoroughly in cold water, rubbing them lightly to remove the surface starch. Tsuji describes the classic cold preparation, *zaru soba*, served on a bamboo mat with a dipping sauce of dashi, soy and mirin, spring onion and wasabi; at the end of the meal the cooking water, *soba-yu*, is stirred into the remaining sauce and drunk. Hot soba are served in broth with toppings.

## Allergy and buying

Buckwheat is a significant allergen, and soba restaurants usually cook in shared water. In Australia dried soba are sold by supermarkets and Asian grocers; the proportion of buckwheat is given in the ingredients, and noodles for people avoiding gluten must be of buckwheat alone.`,
    sources: [{ work: "tsuji" }, MCGEE_SEEDS],
    substitutes: [{ slug: "udon", name: "Udon", note: "Wheat; thicker and milder" }],
    related: ["noodles", "dashi", "udon", "food-allergens"],
  },
  {
    slug: "glass-noodles",
    kind: "ingredient",
    parent: "noodles",
    name: "Glass noodles",
    summary: "Fine, translucent noodles of mung bean or sweet potato starch, slippery and springy, that take up the flavour of whatever they are cooked with.",
    aka: ["cellophane noodles", "bean thread noodles", "bean thread vermicelli", "mung bean noodles", "sweet potato noodles", "dangmyeon", "fensi", "harusame"],
    body: `Glass noodles are made not from a flour but from a purified starch, mixed with water, extruded into strands and dried. In China and South-East Asia the starch is chiefly that of mung beans; Korean *dangmyeon* are made from sweet potato starch and are thicker and greyer; Japanese *harusame* may be of potato or sweet potato starch. Dried, they are white and wiry; cooked, they become clear, hence the names glass and cellophane noodles.

## Character

Mung bean starch is very high in amylose, which gives the cooked strands their firmness, springiness and resistance to turning soft in liquid. The noodles have almost no flavour of their own and absorb the sauces and broths they are cooked in. They are also gluten-free.

## Cooking

Glass noodles are soaked in hot water for about ten to fifteen minutes, until soft and translucent, and drained. Dried mung bean noodles are long and tough, and are cut with scissors after soaking. They are used in soups, hotpots and braises, added near the end; in Thai salads (*yum woon sen*); in fillings for spring rolls and dumplings; and in the Korean stir-fried dish *japchae*. Dry glass noodles dropped into hot oil puff instantly into a white, crisp tangle used as a garnish.

## Buying in Australia

Glass noodles are sold in small bundles in supermarkets and Asian grocers, often labelled bean thread or vermicelli; the ingredients distinguish them from rice vermicelli. They keep indefinitely in a dry cupboard.`,
    sources: [{ work: "young" }, MCGEE_SEEDS],
    substitutes: [{ slug: "rice-noodles", name: "Rice vermicelli", note: "Softer and white, not clear" }],
    related: ["noodles", "starch", "rice-noodles", "deep-frying"],
  },
  {
    slug: "hokkien-noodles",
    kind: "ingredient",
    parent: "noodles",
    name: "Hokkien noodles",
    summary: "Thick, yellow, springy wheat noodles made with alkali, sold fresh and pre-cooked in Australia and used for stir-fries and soups.",
    aka: ["hokkien noodle", "hokkien mee", "fresh hokkien noodles", "yellow noodles"],
    body: `Hokkien noodles are thick, round wheat noodles, yellow and springy, associated with the Hokkien Chinese communities of Malaysia, Singapore and Indonesia, whose dishes *hokkien mee* gave them their name. They are among the most familiar noodles in Australia, sold in vacuum packs in every supermarket.

## Character

The noodles are made from wheat flour and water with an alkaline salt, sometimes with egg, which gives them their colour and their firm, bouncy texture. The packaged kind is cooked and lightly oiled before packing, so that it needs only to be loosened and heated. Good hokkien noodles stay springy; poor ones are soft and stodgy and break up in the wok.

## Cooking

The noodles are placed in a bowl, covered with boiling water for a minute or two and separated gently with tongs or chopsticks, then drained well. They are added towards the end of a stir-fry, so that they heat through and take up the sauce without breaking, or put into soups such as laksa or the prawn noodle soup of Penang. A wet surface steams rather than fries, and the noodles should be drained thoroughly before they go into the wok.

## Buying

Packaged hokkien noodles are sold by supermarkets at room temperature or refrigerated. Once opened they are used within a day or two.`,
    sources: [{ work: "young" }, { work: "alexander" }],
    substitutes: [
      { slug: "udon", name: "Udon", note: "White and softer, without alkali" },
      { slug: "egg-noodles", name: "Thick egg noodles" },
    ],
    related: ["stir-frying", "wok", "noodles"],
  },
  {
    slug: "legumes",
    kind: "family",
    name: "Legumes",
    summary: "The dried seeds of the pea family, lentils, chickpeas, beans and peas, rich in protein and starch and cooked by soaking and long simmering.",
    aka: ["legumes", "pulses", "dried beans", "dried legumes"],
    body: `Legumes are plants of the pea family, the Fabaceae, whose seeds grow in pods. In the kitchen the word usually means their dried seeds, also called *pulses*: lentils, chickpeas, the many beans of the genus *Phaseolus*, broad beans, and dried peas. Fresh green beans and peas belong to the same family but are eaten as vegetables. Soya beans and peanuts are legumes too, though they are generally treated separately because of their high oil content.

## What unites them

Legume seeds are among the most nutritious of plant foods. Their roots carry bacteria that fix nitrogen from the air, and the seeds are correspondingly rich in protein, commonly 20 to 25 per cent of their dry weight, roughly twice that of cereal grains. The rest is chiefly starch and fibre. Each seed is enclosed in a tough *seed coat*, and its interior consists of two *cotyledons*, the seed leaves, packed with starch granules within cell walls made firm by pectin and other carbohydrates. Cooking softens the walls, gelatinises the starch and lets the cells separate, giving the creamy texture of a well-cooked bean.

## Soaking

Whole dried beans and chickpeas are usually soaked before cooking. McGee explains that water enters a dry bean mainly through a small pore near the scar, the *hilum*, where it was attached to the pod, so that a bean absorbs water slowly at first and needs some hours to rehydrate fully. Soaking for eight to twelve hours in cold water, or for an hour in water that has been brought to the boil, shortens the cooking time considerably and gives more even cooking. Lentils and split peas, which are small or have no seed coat, need no soaking.

Whether to soak at all is disputed. Some cooks, among them many in Mexico and the American south-west, prefer unsoaked beans for their fuller flavour and darker cooking liquid, accepting a longer time on the stove. López-Alt and Corriher both recommend soaking in salted water, which gives creamier beans with more tender skins.

## Salt, acid and hard water

The old belief that salt toughens beans is mistaken. Salt in the soaking or cooking water, at about 1 per cent, softens the seed coat by replacing the calcium and magnesium in its pectin with sodium, and the beans cook to a creamier texture and are seasoned throughout. Acid has the opposite effect: tomatoes, wine, vinegar or molasses added at the start keep the pectin firm, and beans cooked with them may never soften. Acid ingredients are therefore added once the beans are tender, unless the intention is to keep them firm, as with some baked beans. Hard water, rich in calcium, also slows softening, and a pinch of bicarbonate of soda in the cooking water counteracts it, at the risk of a soapy taste and a mushy texture if overdone.

## Cooking

Soaked beans are drained and cooked in fresh water, enough to cover them by several centimetres, at a gentle simmer, partly covered. Rapid boiling breaks the skins and makes the beans burst before their interiors are soft. They are done when the centre is creamy with no chalkiness, which is judged by tasting several beans, since they cook unevenly. Times vary with the kind and above all with the age of the beans: older beans, which have lost moisture and whose cell walls have hardened in storage, can take twice as long or may never soften. Beans are best left to cool in their cooking liquid, which keeps their skins intact. A pressure cooker reduces the time to a third or less.

## Digestibility and safety

Legumes contain oligosaccharides, chiefly raffinose and stachyose, that the human gut cannot digest. They pass to the large intestine, where bacteria ferment them and produce gas. Soaking and discarding the water, and long cooking, reduce them somewhat.

Raw and undercooked legumes contain *lectins*, proteins that are destroyed by thorough cooking. The lectin of red kidney beans, phytohaemagglutinin, is present in quantities large enough to cause severe vomiting, and the entry on red kidney beans gives the precautions.

## In Australia

Australia is one of the world's largest exporters of chickpeas and lentils, grown chiefly in the cropping regions of Queensland, New South Wales, Victoria and South Australia, and Australian-grown chickpeas, lentils and split peas are sold widely. Most other dried beans are imported. Canned legumes are fully cooked and are a useful substitute for home-cooked ones, though their texture is softer and they are salted.`,
    sources: [MCGEE_SEEDS, { work: "food-lab" }, { work: "cookwise" }, { work: "alexander" }],
    groups: [
      { title: "Lentils and peas", members: ["lentils", "split-peas"] },
      { title: "Chickpeas", members: ["chickpeas"] },
      { title: "Beans", members: ["cannellini-beans", "borlotti-beans", "red-kidney-beans", "black-beans"] },
    ],
    related: ["salt", "pressure-cooker", "boiling-and-simmering", "peas", "green-beans"],
  },
  {
    slug: "lentils",
    kind: "ingredient",
    parent: "legumes",
    name: "Lentils",
    summary:
      "Small, lens-shaped legumes that cook without soaking, from red lentils that collapse to a purée to French-style green lentils that hold their shape.",
    aka: [
      "lentil",
      "red lentils",
      "red lentil",
      "brown lentils",
      "brown lentil",
      "green lentils",
      "green lentil",
      "french lentils",
      "french-style lentils",
      "puy lentils",
      "puy-style lentils",
      "masoor dal",
      "beluga lentils",
      "black lentils",
    ],
    body: `Lentils are the seeds of *Lens culinaris*, one of the oldest cultivated plants, domesticated in the Near East some nine thousand years ago. The seeds are small and flat, shaped like a double-convex lens, which takes its name from them. They are the quickest of the legumes to cook and need no soaking, and they are central to the cooking of India, the Middle East and the Mediterranean.

## Kinds

*Red lentils* are sold mostly split and hulled, as orange-pink halves. Without their seed coat they cook quickly, in ten to fifteen minutes, and collapse into a soft purée, turning yellow as they do. They are the lentils of many Indian dals (*masoor dal*), of Middle Eastern lentil soups and of thick purées.

*Brown lentils*, the commonest whole lentil in Australian shops, are greenish-brown and flat. They hold their shape reasonably if not overcooked and become soft after twenty to thirty minutes. They suit soups, salads, braises and vegetarian dishes in place of mince.

*French-style green lentils* are small, dark, slate-green and speckled. The original are the *lentilles vertes du Puy*, grown in volcanic soils around Le Puy-en-Velay in the Auvergne, whose name is a protected designation; similar lentils grown elsewhere, including in Australia, are sold as French-style or Puy-style. They keep their shape and a firm, slightly peppery bite after twenty to twenty-five minutes, which makes them the lentils for salads and for serving beside sausages, fish or duck. *Beluga* lentils are smaller and black, and hold their shape in the same way.

## Cooking

Lentils are rinsed and picked over for small stones, then simmered gently in water or stock. Whole lentils that should hold their shape are simmered rather than boiled, salted towards the end or lightly from the start, and taken off the heat when just tender; acidic dressings and ingredients are added after cooking. For a dal or a soup, red lentils are cooked until they break down completely and are then often finished with a *tadka*, spices fried in ghee or oil and poured over.

## Buying in Australia

Australia is one of the largest producers and exporters of lentils, chiefly red lentils grown in South Australia and Victoria. Lentils keep for a year or more in an airtight container, though old lentils take longer to cook. Canned brown lentils are widely sold.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "split-peas", name: "Yellow split peas", note: "For dal; take longer" },
      { slug: "borlotti-beans", name: "Small beans", note: "For a salad; need soaking" },
    ],
    related: ["legumes", "toasting-and-blooming-spices", "soups"],
  },
  {
    slug: "chickpeas",
    kind: "ingredient",
    parent: "legumes",
    name: "Chickpeas",
    summary: "Round, nutty legumes with a firm texture that survives long cooking, the base of hummus, falafel and many curries and stews.",
    aka: ["chickpea", "garbanzo beans", "garbanzo", "chana", "kabuli chana", "desi chickpeas", "chana dal"],
    body: `Chickpeas are the seeds of *Cicer arietinum*, a legume domesticated in the Near East and grown since antiquity around the Mediterranean and in India. The name in Spanish, *garbanzo*, is the usual one in American recipes, and in India they are *chana*.

## Kinds

Two main types are grown. *Kabuli* chickpeas are large, round and cream-coloured, with a thin skin; they are the chickpeas of the Mediterranean and Middle East and the usual ones in Australian shops. *Desi* chickpeas are smaller, darker and angular, with a thick seed coat; they are the main type grown in India and are often split and hulled to make *chana dal*, and ground to make *besan*, chickpea flour.

## Cooking

Dried chickpeas are soaked for eight to twelve hours, drained and simmered in fresh water for about one to two hours, until creamy throughout; older chickpeas take longer. In a pressure cooker, soaked chickpeas take about fifteen to twenty minutes and unsoaked about forty to fifty. Chickpeas hold their shape well even when very tender, which suits them to stews, curries such as *chana masala*, soups and salads. For hummus they are cooked until very soft; López-Alt and others add a little bicarbonate of soda to the cooking water, which loosens the skins and helps the chickpeas break down to a smoother purée. Soaked but uncooked chickpeas, ground with herbs and spices, are the basis of Levantine falafel.

The liquid from canned chickpeas, called *aquafaba*, contains dissolved proteins and starches and can be whipped like egg white for meringues and mousses.

## Buying in Australia

Australia is one of the world's largest exporters of chickpeas, most of them desi chickpeas grown in Queensland and northern New South Wales for the Indian subcontinent. Kabuli chickpeas are also grown. Dried and canned chickpeas are sold everywhere; the canned are fully cooked and need only rinsing and heating.`,
    sources: [MCGEE_SEEDS, { work: "food-lab" }, { work: "alexander" }],
    substitutes: [
      { slug: "cannellini-beans", name: "Cannellini beans", note: "Softer and creamier" },
      { slug: "lentils", name: "Brown lentils", note: "Quicker; for stews" },
    ],
    related: ["legumes", "pressure-cooker", "lentils", "toasting-and-blooming-spices"],
  },
  {
    slug: "cannellini-beans",
    kind: "ingredient",
    parent: "legumes",
    name: "Cannellini beans",
    summary: "Medium-sized white kidney beans from Italy, creamy and mild, the white beans of Tuscan cooking.",
    aka: ["cannellini", "cannellini bean", "white beans", "white kidney beans"],
    body: `Cannellini beans are white kidney beans, a variety of the common bean *Phaseolus vulgaris*, which was domesticated in the Americas and brought to Europe in the sixteenth century. They are the beans of Tuscany, where the people were once known as *mangiafagioli*, bean-eaters.

## Character

The beans are about 1.5 cm long and kidney-shaped, with a thin skin and a fine, creamy, floury interior. Their flavour is mild and slightly nutty. Smaller white beans include *navy* or *haricot* beans, the beans of commercial baked beans, and *great northern* beans, which are slightly larger; *butter beans*, or lima beans, are a different species, larger, flatter and more floury. All serve roughly the same purposes, though they differ in size and texture.

## Cooking

Dried cannellini are soaked overnight and simmered gently for one to one and a half hours, until creamy. Hazan cooks them very slowly with sage and olive oil for Tuscan dishes. They suit soups such as *ribollita* and *pasta e fagioli*, salads with tuna and red onion, purées and braises of lamb or sausages. Like other members of their species, cannellini contain the lectin phytohaemagglutinin, in smaller amounts than red kidney beans, and dried beans should be cooked thoroughly; the canned are already cooked.

## Buying in Australia

Dried and canned cannellini are sold in every supermarket, and in Australian recipes "white beans" usually means them. Canned beans are soft and suit purées and soups well.`,
    sources: [{ work: "hazan" }, MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "borlotti-beans", name: "Borlotti beans", note: "Richer, and turn brown" },
      { slug: "chickpeas", name: "Chickpeas", note: "Firmer and nuttier" },
    ],
    related: ["legumes", "soups", "borlotti-beans", "red-kidney-beans"],
  },
  {
    slug: "borlotti-beans",
    kind: "ingredient",
    parent: "legumes",
    name: "Borlotti beans",
    summary: "Plump, cream-and-crimson speckled beans from Italy, with a rich, chestnut-like flavour, sold dried and in late summer fresh in their pods.",
    aka: ["borlotti", "borlotti bean", "cranberry beans", "roman beans", "fresh borlotti beans"],
    body: `Borlotti beans are a variety of the common bean, *Phaseolus vulgaris*, much used in northern Italy. The pods and the beans within are cream streaked with crimson or magenta, though the colour turns a uniform pinkish-brown when they are cooked. In the United States they are called cranberry beans.

## Character

Borlotti are larger and plumper than cannellini, with a thicker skin and a dense, creamy interior. Their flavour is fuller and somewhat sweet, often compared with chestnuts. They are the beans of the Venetian *pasta e fasioi* and of many soups and stews, and Hazan uses them in her bean soups and in salads.

## Cooking

Dried borlotti are soaked overnight and simmered for about an hour to an hour and a half. Fresh borlotti, shelled from the pod, need no soaking and cook in twenty to thirty minutes, with a creamier texture and a more delicate flavour than the dried. Both suit slow cooking with olive oil, sage, garlic and tomato, added once the beans are nearly tender.

## Buying in Australia

Fresh borlotti appear in greengrocers from late summer into autumn, especially those with an Italian clientele; the pods should be firm and brightly marked, and one kilo of pods gives about 400 to 500 g of beans. Shelled beans freeze well. Dried and canned borlotti are available all year.`,
    sources: [{ work: "hazan" }, { work: "alexander" }],
    substitutes: [
      { slug: "cannellini-beans", name: "Cannellini beans", note: "Milder, paler and softer" },
      { slug: "red-kidney-beans", name: "Red kidney beans", note: "Firmer" },
    ],
    months: [2, 3, 4],
    related: ["legumes", "soups", "seasons"],
  },
  {
    slug: "red-kidney-beans",
    kind: "ingredient",
    parent: "legumes",
    name: "Red kidney beans",
    summary: "Large, dark-red, kidney-shaped beans that hold their shape in long cooking, and that must be boiled hard to destroy a natural toxin.",
    aka: ["kidney beans", "kidney bean", "red kidney bean", "rajma"],
    body: `Red kidney beans are a variety of the common bean, *Phaseolus vulgaris*, large, glossy and dark red, with a firm texture and a mild, full flavour. They are the beans of chilli con carne, of the red beans and rice of Louisiana and the Caribbean, and of the North Indian curry *rajma*.

## Cooking

Dried kidney beans are soaked for at least five hours, and usually overnight, drained, and cooked in fresh water. They are first boiled vigorously, then simmered until tender, about one to one and a half hours for soaked beans. Their thick skins keep their shape through long cooking, and they suit stews, soups and salads.

## The kidney bean toxin

Raw kidney beans contain a high concentration of the lectin *phytohaemagglutinin*, a protein that binds to the cells lining the gut. Eating a handful of raw or undercooked beans can cause severe nausea, vomiting and diarrhoea within a few hours; recovery is usually rapid. Other varieties of the same species contain the lectin in smaller amounts.

The toxin is destroyed by boiling, but not by gentle heat. The FDA warns that beans heated to around 80 °C, as in a slow cooker or a low oven, can be more toxic than raw beans, since the moderate heat does not inactivate the lectin and may release more of it. Australia's Food Safety Information Council and Health Canada advise soaking dried kidney beans for at least five hours, discarding the water, and boiling them vigorously in fresh water for at least ten minutes. The US Food and Drug Administration gives the same soak but advises boiling for at least thirty minutes, to be sure the whole of each bean reaches boiling temperature for long enough; the longer boil costs nothing, since the beans need far longer than that to become tender. Dried kidney beans should never be cooked from raw in a slow cooker; they are boiled first, and may then be added. Canned kidney beans have been fully cooked in the can and are safe to use as they are.

## Buying in Australia

Dried and canned red kidney beans are sold everywhere. Canned beans are the convenient and safe choice for most dishes.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "black-beans", name: "Black beans", note: "Smaller and softer, earthier" },
      { slug: "borlotti-beans", name: "Borlotti beans", note: "Creamier" },
    ],
    related: ["legumes", "the-temperature-danger-zone", "low-and-slow-and-sous-vide"],
  },
  {
    slug: "black-beans",
    kind: "ingredient",
    parent: "legumes",
    name: "Black beans",
    summary: "Small, glossy black beans of Latin American cooking, soft and earthy, that colour their cooking liquid a deep purple-black.",
    aka: ["black bean", "black turtle beans", "turtle beans", "frijoles negros"],
    body: `Black beans, also called black turtle beans, are a small variety of the common bean, *Phaseolus vulgaris*, with a shiny black skin and a cream-coloured interior. They are a staple of Mexico, Central America, Cuba, Venezuela and Brazil, where they are the bean of *feijoada*.

They are not the same as Chinese *fermented black beans*, which are soya beans salted and fermented and used as a seasoning.

## Character

Black beans are dense and soft when cooked, with an earthy, slightly sweet flavour. The dark pigments of the skin, anthocyanins, dissolve into the cooking liquid and colour it a deep inky purple, which is valued in soups and in the broth of Mexican *frijoles de olla*.

## Cooking

Black beans may be soaked overnight and simmered for about one to one and a half hours, or cooked unsoaked for two hours or more. Many Mexican cooks prefer not to soak them, holding that the beans keep more flavour and colour; the herb *epazote* is often added. They suit soups, stews, refried beans, rice dishes, salads and fillings for tacos and burritos. Their thinner skins make them soften more readily than kidney beans.

## Buying in Australia

Dried and canned black beans are sold in supermarkets and Latin American grocers.`,
    sources: [MCGEE_SEEDS, { work: "food-lab" }],
    substitutes: [
      { slug: "red-kidney-beans", name: "Red kidney beans", note: "Larger and firmer" },
      { slug: "borlotti-beans", name: "Borlotti beans" },
    ],
    related: ["legumes", "pressure-cooker", "red-kidney-beans", "rice"],
  },
  {
    slug: "split-peas",
    kind: "ingredient",
    parent: "legumes",
    name: "Split peas",
    summary: "Dried field peas, hulled and split into halves, which cook without soaking to a thick purée.",
    aka: ["split pea", "green split peas", "yellow split peas", "dried peas", "field peas"],
    body: `Split peas are dried field peas, *Pisum sativum*, the same species as the garden pea but grown to maturity and dried. After drying, the seed coat is removed and the pea splits naturally along its seam into two halves. Green and yellow varieties are grown; the yellow are slightly milder and earthier, the green a little sweeter.

## Cooking

Because they have no seed coat, split peas need no soaking and break down easily. Rinsed and simmered in water or stock, they soften in about forty-five minutes to an hour, and with longer cooking and stirring collapse into a thick, smooth purée. They thicken a liquid considerably as they cook, and soups made with them set firm when cold. They are the peas of pea and ham soup, made with a smoked ham hock; of English pease pudding; of the Swedish and Dutch pea soups; and of the yellow split-pea dals of India and the Caribbean. Split peas are salted lightly at the start and checked at the end, since a ham hock adds salt of its own.

## Buying in Australia

Australia grows field peas extensively, and green and yellow split peas are sold in every supermarket. They keep for a year or more, though old peas take longer to soften.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [{ slug: "lentils", name: "Red lentils", note: "Quicker; turn yellow" }],
    related: ["legumes", "soups", "peas"],
  },
  {
    slug: "other-grains",
    kind: "family",
    name: "Other grains",
    summary:
      "The cereals and grain-like seeds beyond rice and pasta, eaten whole, cracked or ground: couscous, polenta, quinoa, barley, freekeh, burghul, farro and oats.",
    aka: ["grains", "whole grains", "ancient grains"],
    body: `A cereal grain is the seed of a grass. Like a grain of rice, it consists of a starchy *endosperm*, which feeds the young plant, a small oily *germ*, the embryo, and protective layers of *bran*, all enclosed in some species in an inedible husk. The cereals that feed most of the world, wheat, rice and maize, are treated elsewhere chiefly as flour, pasta and rice; this family gathers the others, and the forms of wheat and maize that are cooked as grains rather than ground into flour. Quinoa, though not a grass, is cooked and eaten in the same way and belongs here for the cook's purposes.

## Whole, pearled, cracked and processed

The same grain can reach the kitchen in several forms, and the form governs the cooking time more than the species does. A *whole* grain, with its bran intact, absorbs water slowly through the bran and takes forty-five minutes or more to cook, often with soaking. A *pearled* grain has had some or all of its bran polished away and cooks in half the time, with a softer texture and less fibre. A *cracked* grain, broken into pieces, cooks more quickly still. Some grains are partly cooked before sale: burghul is parboiled and dried, couscous is steamed, and rolled oats are steamed and flattened, so that they need only to be rehydrated or briefly simmered. McGee describes how the bran and germ give whole grains their nutty flavour and their nutrients, and how the oils of the germ shorten their keeping time.

## How they differ

The grains differ in their starch and in their proteins. Wheat and its relatives, spelt, emmer and freekeh, and burghul and couscous, which are made from wheat, all contain gluten, as do barley and rye. Barley and oats are also rich in *beta-glucans*, soluble fibres that make their cooking liquids thick and slippery; barley thickens a soup and oats make a creamy porridge for this reason. Maize, quinoa and rice contain no gluten. Oats contain a related protein, avenin, which some people with coeliac disease tolerate and others do not, and under the Australia New Zealand Food Standards Code oats and oat products cannot be labelled gluten-free.

## Cooking

Most grains can be cooked by one of three methods. They can be boiled in plenty of salted water, like pasta, and drained when tender, which suits whole and pearled grains whose water needs are hard to predict. They can be cooked by absorption in a measured quantity of water or stock, like rice, or by the pilaf method, toasted first in fat. Or, in the case of the processed grains, they can simply be soaked in boiling or cold water until they have absorbed it. Toasting a grain in a dry pan or in a little oil before adding liquid deepens its flavour. Grains that will be served in a salad are dressed while warm, when they absorb the dressing best.

## Choosing among them

The choice is chiefly one of texture and of the cuisine. Couscous and burghul are quick and give separate, fine grains; polenta gives a soft porridge or, set, a firm cake; barley, farro and freekeh have a pronounced chew and stand up in soups and salads; quinoa is light and slightly crunchy; oats are soft and creamy. All are sold in Australian supermarkets, and health-food shops and Middle Eastern and Italian grocers stock the wider range. Whole grains keep for some months, longer in the refrigerator; pearled and processed grains keep for a year or more.`,
    sources: [MCGEE_SEEDS, { work: "larousse" }, { work: "alexander" }, { work: "fsanz" }],
    groups: [
      { title: "Wheat", members: ["couscous", "burghul", "freekeh", "farro"] },
      { title: "Other cereals", members: ["polenta", "pearl-barley", "oats"] },
      { title: "Seeds cooked as grains", members: ["quinoa"] },
    ],
    related: ["rice", "pilaf", "gluten", "starch", "flour"],
  },
  {
    slug: "couscous",
    kind: "ingredient",
    parent: "other-grains",
    name: "Couscous",
    summary: "Tiny granules of durum wheat semolina, steamed in North Africa and sold pre-cooked for quick soaking elsewhere.",
    aka: ["instant couscous", "wholemeal couscous", "pearl couscous", "israeli couscous", "giant couscous", "moghrabieh"],
    body: `Couscous is the staple grain dish of the Maghreb, of Morocco, Algeria, Tunisia and Libya. It is not a grain but a pasta of a kind: durum wheat semolina is sprinkled with salted water and rolled by hand, or by machine, into small granules about 1 to 2 mm across, which are coated with finer flour and dried.

## Traditional and instant

In North Africa couscous is steamed, not boiled. It is moistened, left to swell, then steamed in the perforated upper part of a *couscoussier* over a simmering stew, so that it takes on the stew's aroma. Between steamings it is turned out, broken up by hand with oil or butter and a little water, and returned to the steamer, two or three times in all, until it is light, tender and separate. It is served heaped with the stew, called a *tagine* in Morocco.

The couscous sold in Australian supermarkets is *instant* couscous, which has already been steamed and dried. It needs only to be rehydrated: an equal volume of boiling water or stock is poured over it, with salt and a little butter or oil, the bowl is covered for about five minutes, and the grains are fluffed with a fork. Rubbing the dry grains with a little oil first keeps them from clumping. Cooked couscous suits stews, salads with herbs and roasted vegetables, and stuffings.

## Pearl couscous

*Pearl* or *Israeli couscous*, *ptitim* in Hebrew, and the larger Lebanese *moghrabieh* are not couscous in the North African sense. They are small balls of wheat dough, toasted or dried, and are boiled like pasta for about eight to ten minutes, with a chewy texture.

## Buying

Instant couscous, wholemeal couscous and pearl couscous are sold in every supermarket and keep for a year or more.`,
    sources: [{ work: "larousse" }, { work: "alexander" }],
    substitutes: [
      { slug: "burghul", name: "Burghul", note: "Chewier, nuttier" },
      { slug: "quinoa", name: "Quinoa", note: "Gluten-free; firmer" },
      { slug: "orzo", name: "Risoni", note: "For pearl couscous" },
    ],
    related: ["other-grains", "steaming", "burghul", "stewing"],
  },
  {
    slug: "polenta",
    kind: "ingredient",
    parent: "other-grains",
    name: "Polenta",
    summary: "Ground dried maize, and the soft porridge or firm cake made from it, the staple of northern Italy.",
    aka: ["cornmeal", "instant polenta", "corn meal", "polenta flour"],
    body: `Polenta is the Italian name both for coarsely or finely ground dried maize and for the dish made by cooking it in water. Before maize reached Italy from the Americas in the sixteenth century, polenta was made from other grains and from chestnut flour; maize polenta became the staple food of the poor in the Veneto, Friuli and Lombardy. Maize contains no gluten.

## Kinds

Coarse polenta, yellow or sometimes white, gives a rustic texture; fine polenta gives a smoother one. White polenta, from white maize, is preferred in the Veneto with fish. *Instant* polenta has been pre-cooked and dried, and cooks in about five minutes, with a somewhat flatter taste and texture. American grits are a coarse meal of maize, usually treated with alkali, and cornmeal is a broader term for meal of varying fineness.

## Cooking

Traditional polenta is made by bringing salted water to the boil, about four to five times the volume of the polenta, and pouring in the meal in a thin stream while stirring constantly, so that it does not form lumps. It is then cooked over low heat, stirred often with a long wooden spoon, for about forty to forty-five minutes, until it is thick, smooth and pulls away from the sides of the pan. Hazan describes this traditional method in detail. Many cooks now cook it for the same time in a covered pan in a low oven, or with frequent rather than constant stirring, with little difference in the result. Butter and parmesan stirred in at the end make a soft polenta to serve with braised meats, sausages, mushrooms or stews.

Poured into a dish and left to cool, polenta sets firm. It is then cut into slices or fingers and grilled, fried or baked. Fine polenta is also used in cakes and as a crisp coating for frying.

## Buying

Coarse, fine and instant polenta are sold in Australian supermarkets and Italian grocers. Stone-ground polenta, which keeps some of the germ, has more flavour but turns rancid sooner and is best kept in the refrigerator.`,
    sources: [{ work: "hazan" }, { work: "larousse" }, MCGEE_SEEDS],
    substitutes: [{ slug: "couscous", name: "Couscous", note: "For a quick soft base" }],
    related: ["other-grains", "sweet-corn", "braising"],
  },
  {
    slug: "quinoa",
    kind: "ingredient",
    parent: "other-grains",
    name: "Quinoa",
    summary: "The small seed of an Andean plant related to beets and spinach, cooked like a grain, light and slightly crunchy, with a complete protein.",
    aka: ["white quinoa", "red quinoa", "black quinoa", "tri-colour quinoa", "quinoa flakes"],
    body: `Quinoa is the seed of *Chenopodium quinoa*, a plant of the amaranth family, related to beetroot, spinach and the weed fat hen. It was domesticated in the Andes of Bolivia and Peru several thousand years ago and was a staple of the Inca. Because it is not a grass, it is called a *pseudocereal*; it contains no gluten.

## Character

The seeds are small and disc-shaped, white, red or black. As they cook, the germ separates and curls around the seed as a visible white spiral, which gives cooked quinoa its slight crunch. The flavour is mild and nutty. Quinoa is unusually rich in protein for a grain, about 14 per cent, and its protein contains all the essential amino acids in good proportion.

The seed coat carries *saponins*, bitter, soapy compounds that protect the plant from birds and insects. Most quinoa sold is washed before packing to remove them, but rinsing it in a fine sieve under running water until the water no longer foams removes any that remain.

## Cooking

Quinoa is cooked by absorption in about twice its volume of water or stock, simmered covered for twelve to fifteen minutes until the spirals show and the water is absorbed, then rested covered for five minutes and fluffed. Toasting the rinsed and drained seeds in a dry pan first gives a nuttier flavour. Red and black quinoa are a little firmer and take slightly longer. It suits salads, pilafs, stuffings and porridge, and is often used in place of couscous or rice.

## Buying in Australia

Quinoa is sold in supermarkets and health-food shops, imported chiefly from South America, with some grown in Australia. It keeps for a year or more in an airtight container.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }],
    substitutes: [
      { slug: "couscous", name: "Couscous", note: "Contains gluten; softer" },
      { slug: "burghul", name: "Burghul", note: "Contains gluten; chewier" },
    ],
    related: ["other-grains", "cooking-rice", "couscous", "burghul"],
  },
  {
    slug: "pearl-barley",
    kind: "ingredient",
    parent: "other-grains",
    name: "Pearl barley",
    summary: "Barley with its husk and bran polished away, plump and chewy when cooked, used to thicken soups and in salads and risotto-like dishes.",
    aka: ["barley", "pearled barley", "pot barley", "hulled barley", "barley groats"],
    body: `Barley, *Hordeum vulgare*, is one of the oldest cultivated cereals, domesticated in the Near East with wheat some ten thousand years ago. Most of the world's crop goes to animal feed and to malting for beer and whisky; in the kitchen it is eaten chiefly as pearl barley.

## Forms

The barley grain is enclosed in a tough, inedible husk fused to it, which must be abraded away. *Hulled* or *pot* barley has had only the husk removed and keeps most of its bran; it is chewy and takes an hour or more to cook, preferably after soaking. *Pearl barley* has been polished further to remove the bran and some of the outer endosperm, leaving a small, round, ivory grain that cooks more quickly and is softer.

## Character and cooking

Barley is rich in *beta-glucans*, soluble fibres concentrated throughout the grain rather than only in the bran, and as it cooks they dissolve into the liquid and thicken it. Barley gives body in this way to Scotch broth, to beef and barley soup and to Polish *krupnik*. Pearl barley is simmered in water or stock for about thirty to forty-five minutes, until tender but still chewy; it absorbs about three times its volume of liquid and swells considerably. For salads it is boiled in plenty of water and drained, which removes most of the thickening starch. Cooked like a risotto, with stock added gradually, it makes the Italian *orzotto*, which keeps its separate, chewy grains more than rice does.

Barley contains gluten and is not suitable for people with coeliac disease.

## Buying in Australia

Australia is one of the world's largest exporters of barley, much of it for malting. Pearl barley is sold in every supermarket and keeps for a year or more.`,
    sources: [MCGEE_SEEDS, { work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "farro", name: "Farro", note: "Similar chew, nuttier" },
      { slug: "freekeh", name: "Freekeh", note: "Smoky" },
    ],
    related: ["other-grains", "soups", "risotto"],
  },
  {
    slug: "freekeh",
    kind: "ingredient",
    parent: "other-grains",
    name: "Freekeh",
    summary: "Young green wheat, roasted so that its straw burns away, then rubbed and often cracked, with a smoky, grassy flavour.",
    aka: ["frikeh", "farik", "cracked freekeh", "whole freekeh"],
    body: `Freekeh is wheat, usually durum, harvested while the grain is still young and green, then roasted or set alight in the field so that the straw and chaff burn while the moist grains inside only parch. The roasted heads are threshed and rubbed to free the grains, from which the name, Arabic for "rubbed", comes. It is an old food of the Levant, Egypt and North Africa, eaten in Syria, Lebanon, Jordan and Palestine as a pilaf, a stuffing and a soup.

## Character

Because it is harvested before the starch has fully formed, freekeh is firmer and less starchy than mature wheat, and the roasting gives it a smoky, nutty, slightly grassy flavour. It is sold whole and cracked into smaller pieces.

## Cooking

Freekeh is rinsed and picked over, since stray husks and small stones may remain. Cracked freekeh is simmered in about two and a half times its volume of water or stock for fifteen to twenty minutes; whole freekeh needs about three times its volume and thirty-five to forty-five minutes. Both keep a pleasantly chewy texture. It is cooked by the pilaf method, in fat with onion and spices, under roast chicken or lamb in the Levantine manner, in soups with chicken, or boiled and drained for salads with herbs, nuts and pomegranate. It contains gluten.

## Buying in Australia

Freekeh is grown and processed in Australia as well as imported from the Middle East. It is sold by supermarkets, health-food shops and Middle Eastern grocers.`,
    sources: [{ work: "alexander" }, { work: "larousse" }],
    substitutes: [
      { slug: "burghul", name: "Coarse burghul", note: "Not smoky; quicker" },
      { slug: "farro", name: "Farro", note: "Similar chew" },
    ],
    related: ["other-grains", "pilaf", "burghul", "farro"],
  },
  {
    slug: "burghul",
    kind: "ingredient",
    parent: "other-grains",
    name: "Burghul",
    summary: "Wheat that has been parboiled, dried and cracked, which needs only soaking or brief cooking, the grain of tabbouleh and kibbeh.",
    aka: ["bulgur", "bulgur wheat", "bulghur", "bourghol", "cracked wheat", "fine burghul", "coarse burghul"],
    body: `Burghul, also spelt bulgur, is a staple of the Middle East, Turkey and the Caucasus. Whole wheat, usually durum, is boiled or steamed until partly cooked, dried, often with some of its bran rubbed away, and cracked into pieces of graded size. The parboiling gelatinises the starch, hardens the grain and preserves it, and it means burghul needs only to absorb water to be ready to eat. It is distinct from plain cracked wheat, which has not been cooked and takes much longer.

## Grades

Burghul is sold in grades from very fine to coarse. *Fine* burghul is used raw, simply soaked, in tabbouleh and in *kibbeh*, the paste of burghul and meat or vegetables. *Coarse* burghul is cooked like rice, especially in Turkish and Armenian pilafs, and in stuffings and soups.

## Cooking

Fine burghul is soaked in cold or warm water for ten to twenty minutes, then squeezed dry in the hands or a cloth; for tabbouleh it is often merely moistened with lemon juice and the juices of the tomatoes. Coarse burghul is cooked by the pilaf method, turned in butter or oil and simmered in about one and a half to two times its volume of water or stock for about fifteen minutes, then rested covered. In Lebanese tabbouleh the burghul is a minor ingredient, a few spoonfuls to a large quantity of chopped parsley.

Burghul contains gluten.

## Buying in Australia

Fine and coarse burghul are sold by supermarkets and Middle Eastern grocers, often under the name bulgur. It keeps for a year or more.`,
    sources: [{ work: "alexander" }, { work: "larousse" }, MCGEE_SEEDS],
    substitutes: [
      { slug: "couscous", name: "Couscous", note: "Softer, finer" },
      { slug: "quinoa", name: "Quinoa", note: "Gluten-free" },
    ],
    related: ["other-grains", "pilaf", "herbs"],
  },
  {
    slug: "farro",
    kind: "ingredient",
    parent: "other-grains",
    name: "Farro",
    summary: "The Italian name for the hulled ancient wheats, emmer above all, cooked as a firm, nutty grain in soups and salads.",
    aka: ["emmer", "emmer wheat", "pearled farro", "semi-pearled farro"],
    body: `Farro is an Italian name for three ancient species of hulled wheat: *farro piccolo*, einkorn; *farro medio*, emmer; and *farro grande*, spelt. In Italian cooking, and on most packets sold as farro, it means emmer, *Triticum dicoccum*, one of the first wheats to be cultivated and the grain of the Roman legions. Its stronghold today is the Garfagnana in Tuscany, whose farro has a protected designation, and Umbria and Lazio.

## Character

Unlike common wheat, the hulled wheats keep their husks after threshing, which must be removed in a separate step. The grains are long, brown and firm, and cook to a distinct chew and a nutty, slightly sweet flavour. Farro is sold whole, semi-pearled, with some bran removed, and pearled, with more.

## Cooking

Pearled farro cooks in about twenty to thirty minutes, semi-pearled in about thirty, and whole farro, which is best soaked overnight, in forty-five minutes to an hour. It may be boiled in plenty of salted water and drained, or cooked by absorption. It keeps its chew even when fully cooked, and does not turn soft in soups. It is used in Tuscan soups with beans, in salads, and in *farrotto*, cooked in the manner of risotto. The packet usually says which grade it contains, and that governs the time more than anything else.

Farro contains gluten, though some people with a sensitivity to modern wheat tolerate it better; it is not suitable for people with coeliac disease.

## Buying in Australia

Farro is imported from Italy and sold by delicatessens, health-food shops and larger supermarkets. Australian-grown spelt and emmer are also sold, often as whole grains.`,
    sources: [{ work: "larousse" }, MCGEE_SEEDS],
    substitutes: [
      { slug: "pearl-barley", name: "Pearl barley", note: "Softer, starchier" },
      { slug: "freekeh", name: "Freekeh", note: "Smoky" },
    ],
    related: ["other-grains", "risotto", "soups"],
  },
  {
    slug: "oats",
    kind: "ingredient",
    parent: "other-grains",
    name: "Oats",
    summary:
      "The grain of Avena sativa, sold steamed and rolled or cut, cooked as porridge and used in baking, rich in the soluble fibre that makes them creamy.",
    aka: ["rolled oats", "oat", "porridge oats", "quick oats", "instant oats", "steel-cut oats", "steel cut oats", "pinhead oats", "oatmeal", "oat groats"],
    body: `Oats, *Avena sativa*, are a cereal of cool, damp climates, long the staple grain of Scotland and northern Europe. They are higher in fat and protein than most cereals, and the enzymes in the grain that would turn the fat rancid are inactivated by heat during processing, and nearly all oats are steamed or kilned before sale for that reason.

## Forms

The hulled whole grain is a *groat*. *Steel-cut* or *pinhead* oats are groats cut into two or three pieces. *Rolled oats* are groats steamed and flattened between rollers into flakes; *quick* oats are cut finer or rolled thinner, and *instant* oats are pre-cooked and rolled thinner still. *Oatmeal*, in British use, is groats ground into fine, medium or coarse meal, used for Scottish porridge and oatcakes.

## Character and cooking

Oats are rich in *beta-glucans*, soluble fibres that dissolve as the oats cook and give porridge its smooth, creamy body. Rolled oats are simmered in about two to three times their volume of water or milk, or a mixture, with a pinch of salt, stirring, for about five minutes; steel-cut oats need about three to four times their volume and twenty to thirty minutes, or less if soaked overnight. Rolled oats are also soaked raw in milk or yoghurt overnight, as in Swiss *Bircher muesli*, and baked in muesli, granola, biscuits such as Anzacs, crumbles and bread.

## Oats and gluten

Oats do not contain gluten in the strict sense, but they contain a related protein, avenin, and are commonly contaminated with wheat or barley in the field or the mill. Some people with coeliac disease react to avenin itself. Under the Australia New Zealand Food Standards Code, oats and oat products may not be labelled gluten-free.

## Buying in Australia

Australia is one of the world's larger producers and exporters of oats, grown across the southern cropping regions. Rolled, quick and steel-cut oats are sold everywhere. They keep for some months in an airtight container, and oats that smell stale or bitter have turned rancid.`,
    sources: [MCGEE_SEEDS, { work: "fsanz" }, { work: "alexander" }],
    substitutes: [{ slug: "quinoa", name: "Quinoa flakes", note: "For a gluten-free porridge" }],
    related: ["other-grains", "baking-is-chemistry", "pearl-barley", "biscuits"],
  },
  {
    slug: "al-dente",
    kind: "term",
    name: "Al dente",
    summary: "Cooked so that pasta, rice or vegetables are tender but still offer a slight, firm resistance at the centre when bitten.",
    body: `*Al dente* is Italian for "to the tooth", and describes pasta, rice or vegetables cooked until tender but not soft, so that they still offer a slight resistance when bitten. In dried pasta it is the point at which the outer layers have fully softened while a thin core at the centre remains firm; a strand bitten or cut across shows a fine pale line or dot in the middle, with no hard or chalky core. In risotto it is the point at which each grain is tender but still has a firm centre.

The term is used chiefly of dried pasta, whose durum wheat keeps a definite bite. Fresh egg pasta has no firm core and is cooked until tender rather than al dente. Because pasta continues to soften as it is tossed in its sauce, and in the bowl, it is usually drained a minute or so before it reaches this point. Italian preferences vary by region, and pasta in southern Italy is often served firmer than in the north. Applied to vegetables, the term means cooked to tender-crisp.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    see: "cooking-pasta",
  },
  {
    slug: "mantecatura",
    kind: "term",
    name: "Mantecatura",
    summary: "The final stage of making risotto, in which cold butter and grated cheese are beaten in off the heat to make it creamy and glossy.",
    body: `*Mantecatura* is the last step in making a risotto. When the rice is just cooked and still slightly loose, the pan is taken off the heat and cold butter, cut in pieces, and freshly grated parmesan are added and beaten in vigorously with a wooden spoon. The risotto is then usually covered and left to stand for a minute or two before it is served. The verb is *mantecare*, from *manteca*, an old word for a soft fat or butter.

The beating emulsifies the butter and cheese with the starchy liquid around the grains, so that the risotto becomes creamy and glossy rather than greasy, and the brief rest lets the rice settle to its final consistency. The butter is used cold so that it melts gradually into the emulsion. A risotto that is already too dry at this stage cannot be properly finished, so the rice comes off the heat a little looser than it is wanted at the table. Seafood risottos are generally finished with butter or olive oil alone, without cheese.`,
    sources: [{ work: "hazan" }, { work: "larousse" }],
    see: "risotto",
  },
  {
    slug: "pilaf",
    kind: "term",
    name: "Pilaf",
    summary: "Rice or another grain first turned in hot fat and then cooked in a measured quantity of hot stock or water until the liquid is absorbed.",
    body: `A pilaf is a dish of rice, or of another grain such as burghul, that is first stirred in hot fat, usually with onion or other aromatics, and then cooked in a measured quantity of hot stock or water, covered, until the liquid has been absorbed. The fat coats each grain and the brief frying firms its surface, so that the grains cook to a separate, fluffy texture rather than clinging together. The pilaf method is also used in classical French cookery, where it is called *riz pilaf* and is often finished in the oven.

The dish is common to a wide region, from the Balkans through Turkey (*pilav*), Iran (*polow*) and Central Asia (*plov*) to India (*pulao*), and the name, which comes from Persian, has many forms. Long-grain rices, basmati above all, are the usual choice. Meat, vegetables, dried fruit, nuts and spices are often cooked in it. It differs from risotto, which uses a medium-grain rice and is stirred with liquid added gradually so that the grains release their starch.`,
    sources: [{ work: "larousse" }, { work: "pro-chef" }],
    see: "cooking-rice",
  },
];
