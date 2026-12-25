import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { toast } from "@sixthshift/design-system/overlay";
import { type RefObject, useMemo, useState } from "react";
import { createRecipe } from "../../../../api/rpc/recipes";
import { useMutate } from "../../../../lib/mutate";
import { useBackStack } from "../../../../lib/useBackStack";
import { createRestyledRecipe, restyleDraft } from "../../../../server/ai/restyle";
import { type RecipeDraft, validateDraft } from "../../draft";
import { printedWords } from "../../recipe";
import type { RestyledRecipe } from "../../style";
import { DiscardImportDialog, useImportGuard } from "../editor/DiscardImport";
import { type RecipePicture, savePicture } from "../editor/importedImage";
import { saveNotice } from "../editor/recipeFormText";
import { StyleSpace } from "../style/StyleSpace";
import { forSaving, type StyleAnswer } from "../style/styleSession";
import type { StyleChoices } from "../style/useStyleSpace";
import { DecidedCard } from "./DecidedCard";
import { decidedOf } from "./decided";
import type { ImportedCheck } from "./reviewFlows";

/** The form filled for a method and what was done to it, kept while the import is edited: it is filled again only when what it was filled from changed. */
export type FilledForm = { from: string; answer: Promise<StyleAnswer>; choices?: StyleChoices; run: AbortController };

export type ImportReviewProps = {
  /** The import as it was read, or as the editor left it. */
  draft: RecipeDraft;
  picture: RecipePicture;
  /** What was true of the read, and what it has to say. */
  read: Pick<ImportedCheck, "facts" | "note" | "duplicate" | "draft" | "form" | "skipped">;
  /** Where the filled form is kept across a visit to the editor. */
  filled: RefObject<FilledForm | null>;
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
 * whole, method and all, so it opens finished; only an import edited since has
 * its method put in the form again, over the lines as edited. Save creates the recipe: in the form, with the author's words kept for Restore, or as
 * the author wrote it when nothing was taken.
 */
export function ImportReview({ draft, picture, read, filled, onEdit, onCancel }: ImportReviewProps) {
  const { returnTo } = useBackStack();
  const mutate = useMutate();
  const checked = useMemo(() => validateDraft(draft), [draft]);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const guard = useImportGuard(true);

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
  const doc = { ...checked.data, parts: checked.data.parts.map((part) => ({ ...part, steps: part.steps.map(printedWords) })) };

  // A form is a minute's work, so one filled from these very lines and steps is kept.
  const from = JSON.stringify([doc.parts, doc.equipment, doc.keeping]);
  const fill = () => {
    if (filled.current?.from === from) return filled.current.answer;
    // One being filled for lines since edited is no use to anybody, and may hold the provider up.
    filled.current?.run.abort();
    const run = new AbortController();
    // The import was read with its method in the form; only lines or steps edited since need it filled again.
    const whole = draft === read.draft ? read.form : null;
    const form: FilledForm = { from, answer: whole ? Promise.resolve(whole) : restyleDraft({ data: { doc }, signal: run.signal }), run };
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
        restyled === null ? await createRecipe({ data: checked.data }) : await createRestyledRecipe({ data: { doc: checked.data, ...forSaving(restyled) } });
      return { slug: recipe.slug, imageError: await savePicture(recipe.id, picture) };
    });
    toast(saveNotice({ existing: false, imageError }));
    guard.release();
    // The import's card becomes the recipe: Back leaves it for where the import began.
    await returnTo({ to: "/recipes/$slug", params: { slug } });
  };

  return (
    <>
      <StyleSpace
        recipe={doc}
        run={fill}
        idle={read.skipped}
        resume={filled.current?.from === from ? filled.current.choices : undefined}
        onChoices={(choices) => {
          if (filled.current?.from === from) filled.current.choices = choices;
        }}
        above={<DecidedCard decided={decidedOf(draft, read.facts)} note={read.note} duplicate={read.duplicate} />}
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
      {confirm}
    </>
  );
}
