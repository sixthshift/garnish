// Everything the library holds, a file a chapter or part of one, in the
// contents' order (`library/contents.ts`, `docs/library-contents.md`). A new
// batch is a new file added here.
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

export const CONTENT: readonly Entry[] = [
  ...theoryHeat,
  ...theoryMolecules,
  ...glossary,
  ...kitchen,
  ...equipment,
  ...appliances,
  ...lessonsKitchen,
  ...techniques,
  ...methodsDry,
  ...methodsMoist,
  ...stocksSauces,
  ...saucesMore,
  ...lessonsSaucesDairy,
  ...meat,
  ...meatMore,
  ...lambPork,
  ...game,
  ...lessonsMeat,
  ...poultryFish,
  ...seafood,
  ...lessonsPoultryFish,
  ...eggsDairy,
  ...produce,
  ...vegetables,
  ...fruitHerbs,
  ...produceNative,
  ...lessonsProduce,
  ...grains,
  ...nutsSoy,
  ...lessonsGrainsPantry,
  ...baking,
  ...bakingMore,
  ...lessonsBaking,
  ...pantry,
  ...pantryMore,
  ...lessonsPreserving,
  ...preservingSafety,
  ...safetyReferenceMore,
  ...reference,
  ...drinks,
];
