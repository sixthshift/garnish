// Every content file at once, in the contents' order: what builds the index
// (`bun run library:index`) and what the tests check. The app never imports
// this; it reads the index and loads a file when an entry in it is opened
// (`./index.ts`).
import type { Entry } from "../entry";
import { appliances } from "./appliances";
import { baking } from "./baking";
import { bakingMore } from "./baking-more";
import { drinks } from "./drinks";
import { eggsDairy } from "./eggs-dairy";
import { equipment } from "./equipment";
import { fruitHerbs } from "./fruit-herbs";
import { game } from "./game";
import { glossary } from "./glossary";
import { grains } from "./grains";
import { kitchen } from "./kitchen";
import { lambPork } from "./lamb-pork";
import { lessonsBaking } from "./lessons-baking";
import { lessonsGrainsPantry } from "./lessons-grains-pantry";
import { lessonsKitchen } from "./lessons-kitchen";
import { lessonsMeat } from "./lessons-meat";
import { lessonsPoultryFish } from "./lessons-poultry-fish";
import { lessonsPreserving } from "./lessons-preserving";
import { lessonsProduce } from "./lessons-produce";
import { lessonsSaucesDairy } from "./lessons-sauces-dairy";
import { meat } from "./meat";
import { meatMore } from "./meat-more";
import { methodsDry } from "./methods-dry";
import { methodsMoist } from "./methods-moist";
import { nutsSoy } from "./nuts-soy";
import { pantry } from "./pantry";
import { pantryMore } from "./pantry-more";
import { poultryFish } from "./poultry-fish";
import { preservingSafety } from "./preserving-safety";
import { produce } from "./produce";
import { produceNative } from "./produce-native";
import { reference } from "./reference";
import { safetyReferenceMore } from "./safety-reference-more";
import { saucesMore } from "./sauces-more";
import { seafood } from "./seafood";
import { stocksSauces } from "./stocks-sauces";
import { techniques } from "./techniques";
import { theoryHeat } from "./theory-heat";
import { theoryMolecules } from "./theory-molecules";
import { vegetables } from "./vegetables";

/** Each content file's name and its entries, in the contents' order. Its names are `CONTENT_FILES`'s. */
export const CONTENT_BY_FILE: readonly (readonly [file: string, entries: readonly Entry[]])[] = [
  ["theory-heat", theoryHeat],
  ["theory-molecules", theoryMolecules],
  ["glossary", glossary],
  ["kitchen", kitchen],
  ["equipment", equipment],
  ["appliances", appliances],
  ["lessons-kitchen", lessonsKitchen],
  ["techniques", techniques],
  ["methods-dry", methodsDry],
  ["methods-moist", methodsMoist],
  ["stocks-sauces", stocksSauces],
  ["sauces-more", saucesMore],
  ["lessons-sauces-dairy", lessonsSaucesDairy],
  ["meat", meat],
  ["meat-more", meatMore],
  ["lamb-pork", lambPork],
  ["game", game],
  ["lessons-meat", lessonsMeat],
  ["poultry-fish", poultryFish],
  ["seafood", seafood],
  ["lessons-poultry-fish", lessonsPoultryFish],
  ["eggs-dairy", eggsDairy],
  ["produce", produce],
  ["vegetables", vegetables],
  ["fruit-herbs", fruitHerbs],
  ["produce-native", produceNative],
  ["lessons-produce", lessonsProduce],
  ["grains", grains],
  ["nuts-soy", nutsSoy],
  ["lessons-grains-pantry", lessonsGrainsPantry],
  ["baking", baking],
  ["baking-more", bakingMore],
  ["lessons-baking", lessonsBaking],
  ["pantry", pantry],
  ["pantry-more", pantryMore],
  ["lessons-preserving", lessonsPreserving],
  ["preserving-safety", preservingSafety],
  ["safety-reference-more", safetyReferenceMore],
  ["reference", reference],
  ["drinks", drinks],
];

/** Every entry the library holds, in the contents' order. */
export const CONTENT: readonly Entry[] = CONTENT_BY_FILE.flatMap(([, entries]) => entries);
