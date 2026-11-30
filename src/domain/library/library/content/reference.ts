import type { Entry } from "../entry";

export const reference: readonly Entry[] = [
  {
    slug: "doneness-temperatures",
    kind: "table",
    name: "Doneness temperatures",
    summary: "The temperature at the centre of a steak or roast at each degree of doneness, and when to take it from the heat.",
    body: `Rare, medium and well done describe the meat at its centre, and each corresponds to a range of internal temperature. A thermometer gives a more reliable reading than colour, touch or time, since the time a piece of meat needs depends on its thickness, its starting temperature and the heat of the pan or oven.

## Doneness and the proteins of meat

Muscle is made largely of protein fibres bathed in water, and the changes a cook sees as the meat heats are the proteins of those fibres *denaturing*, unfolding from their natural shape and bonding to one another. Myosin, the principal protein of the contracting fibres, begins to denature at around 50 °C. The meat turns from translucent to opaque, firms slightly, and starts to release juice. Between about 60 and 65 °C the collagen of the connective tissue shrinks and squeezes the fibres, and the meat releases juice more rapidly. Myoglobin, the pigment that makes raw beef and lamb red, denatures from about 60 °C, and by 70 °C or so most of it has turned grey-brown. Above about 66 °C actin, another fibre protein, denatures as well, and the meat becomes noticeably firmer, drier and more fibrous.

A rare steak has been heated only to the point at which myosin has begun to set; it is soft and moist and its centre is still red. At medium the meat has lost much of its translucence and some of its juice, and the centre is pink. Well done meat has passed the point at which actin sets and has lost a substantial part of its moisture. Tough, collagen-rich cuts such as chuck and shin are an exception to this scale: they are cooked well beyond these temperatures, for long enough to convert their collagen to gelatine, and the doneness table does not apply to them.

## Measuring

The reading that matters is the lowest temperature in the piece, which is normally at its geometric centre. The probe should be inserted into the thickest part, away from bone and from pockets of fat, both of which conduct heat differently from the muscle around them. For a steak or chop the probe is best inserted from the side, horizontally, so that its tip sits in the middle of the thickness rather than near the far surface. For a roast it is pushed in from the end or the top until the tip reaches the centre; with an instant-read thermometer, moving the tip slowly in and out and noting the lowest reading finds the centre reliably. Digital thermometers with a thermocouple or thermistor in the tip respond within a few seconds. Dial thermometers respond slowly and measure over a length of the stem, and they are less accurate in a thin piece of meat.

## Carryover cooking

Meat taken from the heat continues to cook. At that moment its outer layers are much hotter than its centre, and heat continues to flow inwards until the temperature evens out, so the centre goes on rising for some minutes. This *carryover cooking* depends on the size of the piece and on the difference between surface and centre. A thin steak cooked in a pan rises by perhaps 2 to 5 °C; a large roast cooked in a hot oven can rise by 5 °C or more, and by up to about 10 °C in a large joint roasted at a high temperature. Meat cooked gently, at a low oven temperature or in a water bath, has a small temperature gradient and carries over very little.

The table gives two temperatures for each degree of doneness. The first is the reading at which to remove the meat from the heat, the second the temperature it should reach at the centre after resting. The figures assume a steak or a moderate roast cooked at a high temperature. For a large roast the meat should be removed a degree or two earlier; for meat cooked gently it can be removed at, or very close to, the final temperature.

## Chef convention and Australian guidance

The temperatures in the table are those generally used in professional and well-informed home kitchens, and they are close to the figures given in *The Food Lab* and *Modernist Cuisine*. The consumer guidance of Meat & Livestock Australia gives higher figures for beef, of about 60 °C at the centre for rare, 60 to 65 °C for medium-rare, 65 to 70 °C for medium, 70 °C for medium-well and 75 °C for well done (its lamb guide gives 58 °C for rare, 65 °C for medium and 70 °C for well done), and advises removing the meat from the heat 3 to 6 °C short of the target. The Food Safety Information Council, the national health promotion charity, gives higher figures still for whole cuts of beef and lamb: 63 °C for medium-rare, 71 °C for medium and 77 °C for well done, with a rest of three to five minutes. Three scales are therefore in use, the chef's, the industry's and the safety council's, and a recipe's 'medium-rare' depends on which it follows. By the convention of the table, MLA's rare is close to medium, and its medium close to medium-well. The two scales differ in taste, not in safety: for whole cuts of beef and lamb the lower figures are safe, for the reasons given in the notes below.

Food Standards Australia New Zealand advises that, in general, cooking food to 70 °C at the centre will help ensure that it is safe, and it recommends at least 75 °C at the centre for poultry, for meat that has been minced or rolled, and for liver and other offal. Those figures are written for the foods described in the notes, not for a whole steak or roast. Pork is treated in its own entry.`,
    columns: ["Doneness", "Take it off at", "After resting", "The middle"],
    rows: [
      ["Rare", "48 °C", "52 °C", "Deep red, cool to warm"],
      ["Medium-rare", "52 °C", "57 °C", "Red and warm through"],
      ["Medium", "57 °C", "63 °C", "Pink"],
      ["Medium-well", "63 °C", "68 °C", "A trace of pink"],
      ["Well done", "68 °C", "71 °C", "No pink"],
    ],
    notes: `The table applies to whole cuts of beef and lamb. In an intact muscle, bacteria are found on the surface, not inside, and the high heat of searing or roasting kills them there, so the centre may safely be left rare.

Mince, sausages and hamburgers, rolled and stuffed roasts, and meat that has been tenderised with blades or needles are different, since handling has carried surface bacteria into the interior. FSANZ recommends that these, all poultry whether whole, in cuts or minced, and liver and other offal be cooked to at least 75 °C at the centre.

Resting times are given in the entry on resting meat. A steak needs about five minutes and a roast fifteen to twenty, during which the temperature evens out and carryover is completed.`,
    sources: [{ work: "mcgee", where: "Chapter 3, Meat" }, { work: "food-lab" }, { work: "modernist" }, { work: "mla" }, { work: "fsanz" }],
    related: ["resting-meat", "carryover-cooking", "thermometers", "cooking-a-steak", "safe-internal-temperatures"],
  },
  {
    slug: "seasons",
    kind: "calendar",
    name: "Seasons",
    summary: "The months in which each ingredient in the library is at its best in Australia.",
    body: `This calendar lists, for each month, the ingredients in the library that are at their best in that month when grown outdoors in Australia. The seasons are those of the southern hemisphere: summer runs from December to February, autumn from March to May, winter from June to August and spring from September to November.

Australia spans climates from the tropical north to cool-temperate Tasmania, and the same crop is harvested at different times in different regions. Tomatoes, for example, are picked in the south from about December to April, while northern Queensland supplies field-grown tomatoes through the winter. Much produce is also grown in glasshouses, held in cold storage or imported, so that a great deal of it can be bought in every month. The months given here are those in which the ingredient is grown outdoors in the main southern growing regions and is at its most plentiful, its best in flavour and generally its cheapest. Outside them it is still available, but it has more often been picked under-ripe or carried a long distance.`,
    sources: [{ work: "alexander" }],
    related: ["produce", "fruit", "plants-in-the-kitchen"],
  },
];
