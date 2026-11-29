import type { Entry } from "../entry";

export const equipment: readonly Entry[] = [
  {
    slug: "cast-iron-pan",
    kind: "equipment",
    name: "Cast iron pan",
    summary: "Heavy, slow to heat, and holds that heat like nothing else.",
    about: `A pan cast in one piece of iron, thick and heavy. Bare cast iron is protected by *seasoning*, layers of oil baked onto the surface until they harden into a smooth black coating. Enamelled cast iron, as in a Dutch oven, is coated in glass instead and needs no seasoning.`,
    goodAt: `Holding heat. Its weight means it barely cools when cold meat goes in, so it sears hard and evenly. It goes from the stove top into the oven, works on induction, and lasts for generations.`,
    badAt: `It is heavy, slow to heat, and heats unevenly on a burner smaller than its base. Bare cast iron reacts with acid: a long simmer of tomato or wine can strip the seasoning and taste of metal.`,
    care: `Wash it with hot water and a brush; a little detergent does no harm to good seasoning. Dry it at once over heat, then wipe on a very thin film of oil. Never leave it wet or soaking, which rusts it. If it does rust, scrub the rust off and season it again.`,
    related: ["carbon-steel-pan", "searing"],
  },
  {
    slug: "carbon-steel-pan",
    kind: "equipment",
    name: "Carbon steel pan",
    summary: "Light, quick and fierce: the restaurant frying pan, and the wok.",
    about: `A pan pressed from a sheet of carbon steel, thinner and lighter than cast iron. Like cast iron it is seasoned with baked-on oil, which builds up with use into a slick dark coating. Most woks are carbon steel.`,
    goodAt: `High heat and quick responses: it heats fast, takes any heat you give it and cools when you turn it down. Once seasoned it is close to non-stick for eggs and fish, and it is light enough to toss food in.`,
    badAt: `It holds less heat than cast iron, so a big cold steak drops its temperature more. It reacts with acid, rusts if left wet, and arrives needing to be seasoned before its first use.`,
    care: `Like cast iron: rinse and scrub, dry over heat, wipe with a thin film of oil. Blotchy colours on the surface are normal seasoning, not dirt. Avoid long acidic simmers until the seasoning is well built up.`,
    related: ["cast-iron-pan", "searing"],
  },
  {
    slug: "pressure-cooker",
    kind: "equipment",
    name: "Pressure cooker",
    summary: "A sealed pot that cooks at about 120 °C: a braise in a third of the time.",
    about: `A pot with a locking, sealed lid. As it heats, the steam inside cannot escape, and the pressure builds. Stove-top pressure cookers and electric multi-cookers work the same way.`,
    goodAt: `Speed. Under pressure, water boils at about 120 °C instead of 100 °C, so everything cooks much faster: a braise of chuck or shin in about an hour, dried beans without soaking in under an hour, stock in about an hour. It is good at everything that is usually simmered for a long time.`,
    badAt: `You cannot look, taste or adjust while it is sealed, so timing has to be known in advance. Nothing reduces or browns under pressure: brown the meat first, and reduce the sauce with the lid off afterwards.`,
    care: `Keep the sealing ring and the valve clean and check them before each use; a ring that has hardened or cracked will not seal. Never fill it past the line marked inside, and never force the lid open while there is pressure.`,
    related: ["braising"],
  },
];
