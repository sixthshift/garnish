// `bun run restyle <recipe>`: fill one recipe's form from the author's steps, on one or more models or from an answer in a file, and print it with the check's verdict. Nothing is written.

import { recipeRepository } from "../../db/models/recipe/repo";
import type { Recipe } from "../../domain/recipes/recipe";
import { eachModel, labAiSettings, openLabBackup, openLabDb } from "./lab";
import { apiProvider } from "./provider/api";
import { runRestyle } from "./restyle";
import { answeredFrom, authorRecipe, LAB_USAGE, onlyPart, parseLabFlags, questionLines, reportLines } from "./restyleLab";
import { partsWithSteps, promptParts, restylePrompt } from "./restylePrompt";

if (import.meta.main) {
  // The provider and the Restyle model are the ones saved in Settings › AI model.
  const settings = await labAiSettings();
  const flags = parseLabFlags(process.argv.slice(2), settings.model("restyle"));
  // The lab writes nothing: read-only, so it cannot touch the live database it reads.
  const db = flags.backup === null ? await openLabDb(LAB_USAGE, { readonly: true }) : await openLabBackup(flags.backup);
  try {
    const recipes = recipeRepository(db);
    const byName = recipes.query({ by: "name", name: flags.recipe })[0];
    const found: Recipe | null = recipes.get(flags.recipe) ?? recipes.getById(flags.recipe) ?? (byName ? recipes.getById(byName.id) : null);
    if (found === null) throw new Error(`No recipe "${flags.recipe}" by slug, id or name.`);
    const recipe = onlyPart(authorRecipe(found, recipes.ref(found.id).authorParts()), flags.part);

    console.log(`# ${found.name}  (${recipe.parts.length} parts, ${partsWithSteps(recipe.parts).length} with steps)`);
    if (flags.showPrompt) console.log(questionLines(restylePrompt({ ...recipe, parts: promptParts(recipe.parts) })).join("\n"));

    if (flags.ask) {
      const provider = apiProvider(() => settings.connection);
      // A form read from a file is still read against the original by the household's own model, where there is one.
      const client =
        flags.answerFile === null ? provider : answeredFrom(await Bun.file(flags.answerFile).text(), settings.connection === null ? null : provider);
      const lines = await eachModel(
        flags.answerFile === null ? flags.models : [flags.answerFile],
        (model) => runRestyle(recipe, { ai: client, model: flags.answerFile === null ? model : (settings.model("restyle") ?? "") }),
        (model, seconds, result) => reportLines(model, seconds, recipe, result)
      );
      console.log(lines.join("\n"));
    }
  } finally {
    db.close();
  }
}
