/**
 * The fourth starter batch: a check-in for the definitions where one pack plainly
 * covers many recipes, so the shopping list stops naming the cumin from the
 * first time it is bought. A definition a recipe tends to finish (a tin, a packet of
 * pasta) has none, and neither does one that could go either way: butter,
 * garlic, rice, flour, curry pastes, saffron and vanilla beans are left for
 * the household. The staples' `never` is the first batch's (`onHand`).
 *
 * Applied once per database, after the first three batches: a starter definition
 * still named as here and with no check-in gets one. A definition the household
 * renamed, deleted or already gave a check-in is left alone. A definition is still
 * listed until it has been got once, so a default hides nothing by itself.
 */

import type { Database } from "bun:sqlite";
import type { CheckIn } from "../../domain/recipes/reference";
import { definitionRepository } from "../models/ingredientDefinition/repo";
import { seedBatchRepository } from "../models/seed/repo";

/** The batch name `seed_batch` records. */
export const STARTER_CHECK_INS_BATCH = "starter-check-ins-1";

export const STARTER_CHECK_INS: Partial<Record<CheckIn, readonly string[]>> = {
  "6m": [
    // Spices
    ...["sea salt flakes", "black peppercorns", "sichuan pepper", "ground cumin", "cumin seeds", "ground coriander", "coriander seeds", "paprika"],
    ...["smoked paprika", "cayenne pepper", "chilli powder", "kashmiri chilli powder", "chilli flakes", "dried chilli", "aleppo pepper", "ground turmeric"],
    ...["ground cinnamon", "cinnamon stick", "cassia bark", "ground nutmeg", "ground mace", "ground ginger", "ground cardamom", "cardamom pod"],
    ...["ground cloves", "whole clove", "ground allspice", "mixed spice", "star anise", "juniper berry", "fennel seeds", "yellow mustard seeds"],
    ...["black mustard seeds", "mustard powder", "fenugreek seeds", "nigella seeds", "caraway seeds", "celery seeds"],
    ...["garam masala", "curry powder", "chinese five spice", "ras el hanout", "za'atar", "sumac", "dukkah", "baharat", "chaat masala", "shichimi togarashi"],
    ...["cajun seasoning", "taco seasoning", "italian seasoning", "poultry seasoning", "seasoned salt", "lemon pepper", "chicken salt", "celery salt"],
    ...["garlic powder", "onion powder", "garlic salt", "onion salt", "msg"],
    ...["dried mixed herbs", "dried oregano", "dried thyme", "dried basil", "dried rosemary", "dried parsley", "dried dill", "dried mint", "bay leaf"],
    // Baking
    ...["baking powder", "bicarbonate of soda", "cream of tartar", "cornflour", "xanthan gum", "gelatine powder", "gelatine sheet"],
    ...["vanilla extract", "vanilla essence", "vanilla bean paste", "almond extract", "rosewater", "orange blossom water"],
    ...["cocoa powder", "cacao powder", "food colouring"],
    // Vinegars, syrups and stock cubes
    ...["balsamic vinegar", "white balsamic vinegar", "red wine vinegar", "white wine vinegar", "apple cider vinegar", "white vinegar"],
    ...["sherry vinegar", "malt vinegar", "rice vinegar", "chinese black vinegar", "honey", "golden syrup", "treacle"],
    ...["chicken stock cube", "beef stock cube", "vegetable stock cube"],
  ],
  "3m": [
    // Sauces and condiments
    ...["soy sauce", "dark soy sauce", "kecap manis", "tamari", "fish sauce", "oyster sauce", "hoisin sauce", "chinese cooking wine", "mirin"],
    ...["sesame oil", "chilli oil", "chilli bean paste", "gochujang", "sambal oelek", "miso paste"],
    ...["worcestershire sauce", "tomato sauce", "barbecue sauce", "hot sauce", "sweet chilli sauce", "sriracha", "chilli sauce"],
    ...["dijon mustard", "wholegrain mustard", "american mustard", "english mustard", "horseradish", "capers", "tahini"],
    ...["peanut butter", "vegemite", "jam", "strawberry jam", "raspberry jam", "apricot jam", "maple syrup"],
    // Sugars and seeds
    ...["brown sugar", "dark brown sugar", "icing sugar", "sesame seeds", "black sesame seeds"],
  ],
  "1m": ["rolled oats", "couscous", "quinoa", "mayonnaise", "kewpie mayonnaise"],
};

/**
 * Give each starter definition still named as in `STARTER_CHECK_INS`, and with no
 * check-in yet, its length; once per database. Returns the definitions given one on
 * this run.
 */
export function seedStarterCheckIns(db: Database): string[] {
  const batches = seedBatchRepository(db);
  if (batches.applied(STARTER_CHECK_INS_BATCH)) return [];

  const definitions = definitionRepository(db);
  const byName = new Map(definitions.list().map((definition) => [definition.name.trim().toLowerCase(), definition]));

  const given: string[] = [];
  for (const [checkIn, names] of Object.entries(STARTER_CHECK_INS) as [CheckIn, readonly string[]][]) {
    for (const name of names) {
      const definition = byName.get(name);
      if (definition === undefined || definition.checkIn !== null) continue;
      definitions.update(definition.id, { checkIn });
      given.push(definition.name);
    }
  }
  batches.record(STARTER_CHECK_INS_BATCH);
  return given;
}
