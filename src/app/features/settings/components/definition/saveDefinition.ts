import { createDefinition, setDefinitionPacks, updateDefinition } from "../../../../../api/rpc/ingredientDefinitions";
import { setDefinitionLink } from "../../../../../api/rpc/library";
import type { DefinitionPatch } from "./DefinitionEditSheet";

/**
 * What the definition sheet's Save does, wherever the sheet is opened (Settings ›
 * Definitions, a shopping row's "Edit definition"): create or update the definition, then write
 * the sizes it is sold in, which are kept beside it rather than on it. A new definition with no sizes has none to write. Then,
 * when the sheet changed it, the definition's link to the library.
 */
export async function saveDefinition(patch: DefinitionPatch): Promise<void> {
  const { id, packs, library, ...fields } = patch;
  const saved = id === "" ? await createDefinition({ data: fields }) : await updateDefinition({ data: { id, ...fields } });
  if (id !== "" || packs.length > 0) await setDefinitionPacks({ data: { id: saved.id, packs } });
  if (library) await setDefinitionLink({ data: { definitionId: saved.id, link: library } });
}
