import { toast } from "@sixthshift/design-system/overlay";
import { useState } from "react";
import { findOrCreateAisle } from "../../../../../api/rpc/aisles";
import { deleteDefinition, mergeDefinition, usingDefinition } from "../../../../../api/rpc/ingredientDefinitions";
import { UsageConfirmDialog } from "../../../../../components/ui/UsageConfirmDialog";
import type { DefinitionLink } from "../../../../../domain/library/library";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import type { Aisle, DefinitionPack, IngredientDefinitionRow, Unit } from "../../../../../domain/recipes/reference";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { MergeDialog } from "../MergeDialog";
import { dedupeSummaries, definitionsLabel } from "../settingsLabels";
import { DefinitionEditSheet, type DefinitionPatch } from "./DefinitionEditSheet";
import { choiceOf } from "./definitionLink";
import { saveDefinition } from "./saveDefinition";

/** A definition not saved yet: what Add definition opens the sheet on. The empty id is how a save knows to create. */
export const NEW_DEFINITION: IngredientDefinitionRow = {
  id: "",
  name: "",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};

/** Effect line for the Definitions delete confirm, Mealie's own wording for the definition side of the FK. */
const DEFINITION_DELETE_EFFECT = "they will keep the line as plain text.";

export type DefinitionActionsProps = {
  definitions: readonly IngredientDefinitionRow[];
  packs?: readonly DefinitionPack[];
  aisles: readonly Aisle[];
  units: readonly Unit[];
  recipes: readonly RecipeSummary[];
  /** The household's links to the library; given, the sheet shows "In the library". */
  links?: readonly DefinitionLink[];
  /** After a delete lands, with the ids that went: the desktop grid drops them from its selection and its pane. */
  onDeleted?: (ids: string[]) => void;
};

/**
 * What a definition can have done to it, wherever the list of definitions is drawn (a
 * phone's table, a desktop's grid): the edit sheet, the delete confirm that
 * names the recipes it touches, and the merge. One place, so the two lists
 * cannot drift on what Delete warns about or what Merge asks.
 */
export function useDefinitionActions({ definitions, packs = [], aisles, units, recipes, links, onDeleted }: DefinitionActionsProps) {
  const mutate = useMutate();
  const [editing, setEditing] = useState<IngredientDefinitionRow | null>(null);
  const [deleting, setDeleting] = useState<IngredientDefinitionRow[] | null>(null);
  const [deleteUsage, setDeleteUsage] = useState<RecipeSummary[]>([]);
  const [merging, setMerging] = useState<IngredientDefinitionRow | null>(null);
  /** The definition a merge offers first: the one a rename collided with. */
  const [mergeFirst, setMergeFirst] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const askDelete = async (items: IngredientDefinitionRow[]) => {
    if (items.length === 0) return;
    const lists = await Promise.all(items.map((definition) => usingDefinition({ data: { id: definition.id } })));
    setDeleteUsage(dedupeSummaries(lists));
    setDeleting(items);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await mutate(() => Promise.all(deleting.map((definition) => deleteDefinition({ data: { id: definition.id } }))));
      toast({ intent: "success", title: `${definitionsLabel(deleting)} deleted` });
      onDeleted?.(deleting.map((definition) => definition.id));
      setDeleting(null);
    } catch (error) {
      toastError("Could not delete", error);
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (patch: DefinitionPatch) => {
    setBusy(true);
    try {
      await mutate(() => saveDefinition(patch));
      toast({ intent: "success", title: `${patch.name} saved` });
      setEditing(null);
    } catch (error) {
      toastError("Could not save ingredient", error);
      // Renamed onto another definition's name: offer to merge into that definition instead.
      const clash = editing && editing.id !== "" ? sameName(definitions, patch.name, editing.id) : undefined;
      if (editing && clash) {
        setMergeFirst(clash.id);
        setMerging(editing);
        setEditing(null);
      }
    } finally {
      setBusy(false);
    }
  };

  const createAisle = (name: string) => mutate(() => findOrCreateAisle({ data: { name } }));

  const confirmMerge = async (targetId: string) => {
    if (!merging) return;
    setBusy(true);
    try {
      await mutate(() => mergeDefinition({ data: { sourceId: merging.id, targetId } }));
      toast({ intent: "success", title: `${merging.name} merged` });
      onDeleted?.([merging.id]);
      setMerging(null);
      setMergeFirst(null);
    } catch (error) {
      toastError("Could not merge ingredient", error);
    } finally {
      setBusy(false);
    }
  };

  const dialogs = (
    <>
      {editing && (
        <DefinitionEditSheet
          open
          definition={editing}
          packs={packs.filter((pack) => pack.definitionId === editing.id)}
          aisles={aisles}
          units={units}
          recipes={recipes}
          library={links && choiceOf(links.find((link) => link.definitionId === editing.id))}
          busy={busy}
          onCancel={() => !busy && setEditing(null)}
          onSave={(patch) => void saveEdit(patch)}
          onCreateAisle={createAisle}
        />
      )}
      {deleting && (
        <UsageConfirmDialog
          name={definitionsLabel(deleting)}
          itemName="ingredient"
          count={deleting.length}
          effect={DEFINITION_DELETE_EFFECT}
          recipes={deleteUsage}
          busy={busy}
          onCancel={() => !busy && setDeleting(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
      {merging && (
        <MergeDialog
          noun="ingredient"
          source={merging}
          targets={mergeTargets(definitions, merging.id, mergeFirst)}
          busy={busy}
          onCancel={() => {
            if (busy) return;
            setMerging(null);
            setMergeFirst(null);
          }}
          onConfirm={(targetId) => void confirmMerge(targetId)}
        />
      )}
    </>
  );

  return { edit: setEditing, askDelete: (items: IngredientDefinitionRow[]) => void askDelete(items), merge: setMerging, dialogs };
}

/** Another definition already called `name`, compared as the database does (case-insensitively). Pure. */
export function sameName(definitions: readonly IngredientDefinitionRow[], name: string, exceptId: string): IngredientDefinitionRow | undefined {
  const key = name.trim().toLowerCase();
  return definitions.find((definition) => definition.id !== exceptId && definition.name.trim().toLowerCase() === key);
}

/** The definitions `sourceId` can merge into, `firstId` leading so the dialog offers it. Pure. */
export function mergeTargets(definitions: readonly IngredientDefinitionRow[], sourceId: string, firstId: string | null): IngredientDefinitionRow[] {
  const others = definitions.filter((definition) => definition.id !== sourceId);
  const first = others.find((definition) => definition.id === firstId);
  return first ? [first, ...others.filter((definition) => definition !== first)] : others;
}
