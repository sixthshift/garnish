// Everything the library holds, in the order its shelves list it. One file a
// subject; a new batch is a new file added here.
import type { Entry } from "../entry";
import { equipment } from "./equipment";
import { glossary } from "./glossary";
import { meat } from "./meat";
import { produce } from "./produce";
import { reference } from "./reference";
import { techniques } from "./techniques";

export const CONTENT: readonly Entry[] = [...meat, ...produce, ...techniques, ...equipment, ...reference, ...glossary];
