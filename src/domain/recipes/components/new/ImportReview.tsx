import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { toast } from "@sixthshift/design-system/overlay";
import { type RefObject, useMemo, useState } from "react";
import { createRecipe } from "../../../../api/rpc/recipes";
import { useMutate } from "../../../../lib/mutate";
import { useBackStack } from "../../../../lib/useBackStack";
import { createRestyledRecipe, restyleDraft } from "../../../../server/ai/restyle";
import { type DraftIngredient, matchUnit, type RecipeDraft, unitReference, validateDraft } from "../../draft";
import { type ParsedRecipeInput, printedWords } from "../../recipe";
import type { Unit } from "../../reference";
import { inHouseUnits, type RestyledRecipe } from "../../style";
import { DiscardImportDialog, useImportGuard } from "../editor/DiscardImport";
import { type RecipePicture, savePicture } from "../editor/importedImage";
import { saveNotice } from "../editor/recipeFormText";
import { QuickEditIngredientSheet } from "../recipe/QuickEditIngredient";
import { StyleSpace } from "../style/StyleSpace";
import { forSaving, type StyleAnswer } from "../style/styleSession";
import type { StyleChoices } from "../style/useStyleSpace";
import { DecidedCard } from "./DecidedCard";
import { decidedOf } from "./decided";
import type { ImportedCheck } from "./reviewFlows";

/**
 * The form filled for a method and what was done to it, kept while the import
 * is edited: it is filled again only when the method or which lines there are
 * changed. `parts` are the import's when it was filled, which the author's side goes on showing, and `notes` its notes then, to tell whether the household has changed them.
 */
export type FilledForm = {
  from: string;
  parts: ParsedRecipeInput["parts"];
  notes: ParsedRecipeInput["notes"];
  answer: Promise<StyleAnswer>;
  choices?: StyleChoices;
  run: AbortController;
};

export type ImportReviewProps = {
  /** The import as it was read, or as the editor left it. */
  draft: RecipeDraft;
  picture: RecipePicture;
  /** What was true of the read, and what it has to say. */
  read: Pick<ImportedCheck, "knownDefinitions" | "note" | "duplicate" | "draft" | "form" | "skipped">;
  /** Where the filled form is kept across a visit to the editor. */
  filled: RefObject<FilledForm | null>;
  /** The household's units, for changing an ingredient line here. */
  units: readonly Unit[];
  /** The import with an ingredient line changed here. */
  onDraft: (draft: RecipeDraft) => void;
  /** To the editor, on the draft. */
  onEdit: () => void;
  /**
   * Drop the import and go back to the chooser. From here the phone has no
   * tab bar, so this is the way out short of saving;
   * it asks first, since nothing is stored yet.
   * Leaving the page any other way (the browser's Back) asks the same.
   */
  onCancel: () => void;
};

/**
 * An import's one review, with a model: what Garnish decided, and the finished
 * recipe beside the author's, before anything is stored. The import read it
 * whole, method and all, so it opens finished; only an import whose steps were
 * edited since, or its lines added, moved or removed, has its method put in the
 * form again. A line changed, here or in the editor, is changed in the finished
 * recipe alone, and the author's side goes on showing what the page had. Save creates the recipe: in the form, with the author's words kept for Restore, or as
 * the author wrote it when nothing was taken.
 */
export function ImportReview({ draft, picture, read, filled, units, onDraft, onEdit, onCancel }: ImportReviewProps) {
  const { returnTo } = useBackStack();
  const mutate = useMutate();
  const checked = useMemo(() => validateDraft(draft), [draft]);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const guard = useImportGuard(true);
  // The line being changed: its place in the recipe, and as the finished recipe has it.
  const [line, setLine] = useState<{ row: number; ingredient: DraftIngredient; error: string | null } | null>(null);

  const cancel = (
    <Button type="button" variant="ghost" intent="neutral" onClick={() => setConfirmingCancel(true)}>
      Cancel
    </Button>
  );
  const confirm = (
    <>
      {confirmingCancel && <DiscardImportDialog onStay={() => setConfirmingCancel(false)} onDiscard={onCancel} />}
      {guard.dialog}
    </>
  );

  if (!checked.ok) {
    return (
      <>
        <Message intent="warning" title="This import needs a fix first" data-testid="import-review-invalid">
          {Object.values(checked.errors)[0] ?? "Something in the recipe is not valid."}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" intent="neutral" onClick={onEdit}>
              Edit details
            </Button>
            <Button type="button" size="sm" variant="ghost" intent="neutral" onClick={() => setConfirmingCancel(true)}>
              Cancel
            </Button>
          </div>
        </Message>
        {confirm}
      </>
    );
  }
  // What a restyle reads is the words, which a draft leaves out of a step in the form. A save sends the draft's own, so that
  // the server prints them.
  const inWords = (parts: ParsedRecipeInput["parts"]) => ({
    ...checked.data,
    parts: parts.map((part) => ({ ...part, steps: part.steps.map(printedWords) })),
  });
  const doc = inWords(checked.data.parts);

  // A form is a minute's work, so one filled from these very steps, over the same lines whatever they now say, is kept.
  const from = JSON.stringify([doc.parts.map((part) => [part.name, part.ingredients.map(({ id }) => id), part.steps]), doc.equipment, doc.keeping]);
  // The author's side: the lines as they were when the form was filled. With no form there is one version, and it is the draft.
  const authorParts = filled.current?.from === from ? filled.current.parts : checked.data.parts;
  const filledNotes = filled.current?.from === from ? filled.current.notes : checked.data.notes;
  const fill = () => {
    if (filled.current?.from === from) return filled.current.answer;
    // One being filled for lines since edited is no use to anybody, and may hold the provider up.
    filled.current?.run.abort();
    const run = new AbortController();
    // The import was read with its method in the form; only lines or steps edited since need it filled again.
    const whole = draft === read.draft ? read.form : null;
    const form: FilledForm = {
      from,
      parts: checked.data.parts,
      notes: checked.data.notes,
      answer: whole ? Promise.resolve(whole) : restyleDraft({ data: { doc }, signal: run.signal }),
      run,
    };
    filled.current = form;
    // A failed one is not: Try again asks again.
    form.answer.catch(() => {
      if (filled.current === form) filled.current = null;
    });
    return form.answer;
  };

  const save = async (restyled: RestyledRecipe | null) => {
    const { slug, imageError } = await mutate(async () => {
      const recipe =
        restyled === null
          ? await createRecipe({ data: { ...checked.data, parts: authorParts } })
          : await createRestyledRecipe({ data: { doc: checked.data, ...forSaving(restyled) } });
      return { slug: recipe.slug, imageError: await savePicture(recipe.id, picture) };
    });
    toast(saveNotice({ existing: false, imageError }));
    guard.release();
    // The import's card becomes the recipe: Back leaves it for where the import began.
    await returnTo({ to: "/recipes/$slug", params: { slug } });
  };

  /** Open a line of the finished recipe as it reads there: in metric, with the note the form gave it. */
  const editLine = (row: number, note: string) => {
    const ingredient = draft.parts.flatMap((part) => part.ingredients)[row];
    if (ingredient === undefined) return;
    const { unit, quantity, quantityMax } = checked.data.parts.flatMap((part) => part.ingredients)[row]!;
    const metric = inHouseUnits({ unit, quantity, quantityMax });
    const named = metric.unit && metric.unit !== unit ? (matchUnit(units, metric.unit.name) ?? unitReference(metric.unit.name)) : unit;
    setLine({ row, error: null, ingredient: { ...ingredient, quantity: metric.quantity, quantityMax: metric.quantityMax, unit: named, note } });
  };
  const saveLine = (next: DraftIngredient) => {
    if (line === null) return;
    // Saved as it was opened, it is still the form's line, with whatever the check said of it.
    if (JSON.stringify(next) !== JSON.stringify(line.ingredient)) {
      const changed = withLine(draft, line.row, next);
      const valid = validateDraft(changed);
      if (!valid.ok) return setLine({ ...line, error: Object.values(valid.errors)[0] ?? "This line is not valid." });
      onDraft(changed);
    }
    setLine(null);
  };

  return (
    <>
      <StyleSpace
        recipe={{ ...inWords(authorParts), notes: filledNotes }}
        corrected={doc}
        onEditLine={editLine}
        fromPage
        run={fill}
        idle={read.skipped}
        resume={filled.current?.from === from ? filled.current.choices : undefined}
        onChoices={(choices) => {
          if (filled.current?.from === from) filled.current.choices = choices;
        }}
        above={<DecidedCard decided={decidedOf(draft, read.knownDefinitions)} note={read.note} duplicate={read.duplicate} />}
        onSave={save}
        saveLabels={{ rewrite: "Save recipe", original: "Save as written" }}
        skipLabel="Skip, keep the author’s words"
        onSkip={() => filled.current?.run.abort()}
        secondary={
          <>
            {cancel}
            <Button type="button" variant="outline" intent="neutral" onClick={onEdit}>
              Edit details
            </Button>
          </>
        }
      />
      {line !== null && (
        <QuickEditIngredientSheet
          key={line.row}
          open
          ingredient={line.ingredient}
          units={units}
          error={line.error}
          onSave={saveLine}
          onCancel={() => setLine(null)}
        />
      )}
      {confirm}
    </>
  );
}

/** `draft` with the ingredient line at `row`, counted through its parts, as `next`. Pure. */
function withLine(draft: RecipeDraft, row: number, next: DraftIngredient): RecipeDraft {
  let first = 0;
  const parts = draft.parts.map((part) => {
    const at = row - first;
    first += part.ingredients.length;
    return part.ingredients[at] === undefined ? part : { ...part, ingredients: part.ingredients.map((old, i) => (i === at ? next : old)) };
  });
  return { ...draft, parts };
}
