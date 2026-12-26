// Four recipes' forms as a stand-in model filled them from their authors'
// methods, in the stored shape: a stir-fry, a curry, a caramel and a loaf. What
// a model answers is not tidied here, faults and all, since that is what the
// printer is given.
import { stepActionSchema } from "../../src/domain/recipes/form";
import bread from "../domain/recipes/form/fixtures/bread.json";
import caramel from "../domain/recipes/form/fixtures/caramel.json";
import curry from "../domain/recipes/form/fixtures/curry.json";
import stirfry from "../domain/recipes/form/fixtures/stirfry.json";

const read = (steps: { part: string; title: string; actions: unknown[] }[]) =>
  steps.map((step) => ({ ...step, actions: step.actions.map((action) => stepActionSchema.parse(action)) }));

export const FORMS = { stirfry: read(stirfry), curry: read(curry), caramel: read(caramel), bread: read(bread) };

/** One action from what a test cares about; the rest is the schema's defaults. */
export const action = (fields: Record<string, unknown>) => stepActionSchema.parse({ say: "Cook the onions", ...fields });
