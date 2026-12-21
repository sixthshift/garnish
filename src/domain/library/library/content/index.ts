// Everything the library holds, a file a chapter or part of one, in the
// contents' order (`library/contents.ts`, `docs/development/library-contents.md`). Each
// file loads on its own, when an entry in it is opened (`loadEntry`): the
// contents, the shelves and the search read the index (`index.gen.ts`)
// instead, so the prose never ships with them. A new batch is a new file
// added here and in `all.ts`, then `bun run library:index`.
import type { Entry } from "../entry";

/** Each content file, by name, as a load of its entries. */
export const CONTENT_FILES: Record<string, () => Promise<readonly Entry[]>> = {
  "theory-heat": () => import("./theory-heat").then((file) => file.theoryHeat),
  "theory-molecules": () => import("./theory-molecules").then((file) => file.theoryMolecules),
  glossary: () => import("./glossary").then((file) => file.glossary),
  kitchen: () => import("./kitchen").then((file) => file.kitchen),
  equipment: () => import("./equipment").then((file) => file.equipment),
  appliances: () => import("./appliances").then((file) => file.appliances),
  "lessons-kitchen": () => import("./lessons-kitchen").then((file) => file.lessonsKitchen),
  techniques: () => import("./techniques").then((file) => file.techniques),
  "methods-dry": () => import("./methods-dry").then((file) => file.methodsDry),
  "methods-moist": () => import("./methods-moist").then((file) => file.methodsMoist),
  "stocks-sauces": () => import("./stocks-sauces").then((file) => file.stocksSauces),
  "sauces-more": () => import("./sauces-more").then((file) => file.saucesMore),
  "lessons-sauces-dairy": () => import("./lessons-sauces-dairy").then((file) => file.lessonsSaucesDairy),
  meat: () => import("./meat").then((file) => file.meat),
  "meat-more": () => import("./meat-more").then((file) => file.meatMore),
  "lamb-pork": () => import("./lamb-pork").then((file) => file.lambPork),
  game: () => import("./game").then((file) => file.game),
  "lessons-meat": () => import("./lessons-meat").then((file) => file.lessonsMeat),
  "poultry-fish": () => import("./poultry-fish").then((file) => file.poultryFish),
  seafood: () => import("./seafood").then((file) => file.seafood),
  "lessons-poultry-fish": () => import("./lessons-poultry-fish").then((file) => file.lessonsPoultryFish),
  "eggs-dairy": () => import("./eggs-dairy").then((file) => file.eggsDairy),
  produce: () => import("./produce").then((file) => file.produce),
  vegetables: () => import("./vegetables").then((file) => file.vegetables),
  "fruit-herbs": () => import("./fruit-herbs").then((file) => file.fruitHerbs),
  "produce-native": () => import("./produce-native").then((file) => file.produceNative),
  "lessons-produce": () => import("./lessons-produce").then((file) => file.lessonsProduce),
  grains: () => import("./grains").then((file) => file.grains),
  "nuts-soy": () => import("./nuts-soy").then((file) => file.nutsSoy),
  "lessons-grains-pantry": () => import("./lessons-grains-pantry").then((file) => file.lessonsGrainsPantry),
  baking: () => import("./baking").then((file) => file.baking),
  "baking-more": () => import("./baking-more").then((file) => file.bakingMore),
  "lessons-baking": () => import("./lessons-baking").then((file) => file.lessonsBaking),
  pantry: () => import("./pantry").then((file) => file.pantry),
  "pantry-more": () => import("./pantry-more").then((file) => file.pantryMore),
  "lessons-preserving": () => import("./lessons-preserving").then((file) => file.lessonsPreserving),
  "preserving-safety": () => import("./preserving-safety").then((file) => file.preservingSafety),
  "safety-reference-more": () => import("./safety-reference-more").then((file) => file.safetyReferenceMore),
  reference: () => import("./reference").then((file) => file.reference),
  drinks: () => import("./drinks").then((file) => file.drinks),
};
