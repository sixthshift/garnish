import type { Entry } from "../entry";

export const reference: readonly Entry[] = [
  {
    slug: "doneness-temperatures",
    kind: "table",
    name: "Doneness temperatures",
    summary: "How hot the middle of a steak or roast is at each doneness.",
    about: `Measured with a probe thermometer in the thickest part, away from the bone. The first temperature is when to take it off the heat; resting carries it up to the second.`,
    columns: ["Doneness", "Take it off at", "After resting", "The middle"],
    rows: [
      ["Rare", "48 °C", "52 °C", "Deep red, cool to warm"],
      ["Medium-rare", "52 °C", "57 °C", "Red and warm through"],
      ["Medium", "57 °C", "63 °C", "Pink"],
      ["Medium-well", "63 °C", "68 °C", "A trace of pink"],
      ["Well done", "68 °C", "71 °C", "No pink"],
    ],
    notes: `These are for whole cuts of beef and lamb, where any bacteria are on the surface and searing kills them. **Mince, sausages, poultry and stuffed meats are always cooked through**, with no pink in the middle and juices running clear.

A large roast carries over more than a steak; take it off a degree or two earlier.`,
    related: ["resting-meat", "carryover-cooking"],
  },
  {
    slug: "seasons",
    kind: "calendar",
    name: "Seasons",
    summary: "What is at its best in Australia, month by month.",
    about: `When each ingredient in the library is at its peak, grown outdoors in Australia. Much of it can be bought all year from glasshouses or overseas; this is when it is best and cheapest.`,
    related: ["produce"],
  },
];
