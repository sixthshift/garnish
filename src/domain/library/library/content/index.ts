// Everything the library holds, a file a chapter or part of one, in the
// contents' order (`library/contents.ts`, `docs/library-contents.md`). A new
// batch is a new file added here.
import type { Entry } from "../entry";
import { baking } from "./baking";
import { eggsDairy } from "./eggs-dairy";
import { equipment } from "./equipment";
import { fruitHerbs } from "./fruit-herbs";
import { glossary } from "./glossary";
import { grains } from "./grains";
import { kitchen } from "./kitchen";
import { lambPork } from "./lamb-pork";
import { meat } from "./meat";
import { meatMore } from "./meat-more";
import { methodsDry } from "./methods-dry";
import { methodsMoist } from "./methods-moist";
import { pantry } from "./pantry";
import { poultryFish } from "./poultry-fish";
import { preservingSafety } from "./preserving-safety";
import { produce } from "./produce";
import { reference } from "./reference";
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
  ...techniques,
  ...methodsDry,
  ...methodsMoist,
  ...stocksSauces,
  ...meat,
  ...meatMore,
  ...lambPork,
  ...poultryFish,
  ...seafood,
  ...eggsDairy,
  ...produce,
  ...vegetables,
  ...fruitHerbs,
  ...grains,
  ...baking,
  ...pantry,
  ...preservingSafety,
  ...reference,
];
