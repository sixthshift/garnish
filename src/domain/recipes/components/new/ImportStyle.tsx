import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { toast } from "@sixthshift/design-system/overlay";
import { useMemo, useState } from "react";
import { createRecipe } from "../../../../api/rpc/recipes";
import { useMutate } from "../../../../lib/mutate";
import { useBackStack } from "../../../../lib/useBackStack";
import { createRestyledRecipe, restyleDraft } from "../../../../server/ai/restyle";
import { type RecipeDraft, validateDraft } from "../../draft";
import { printedWords } from "../../recipe";
import type { RestyledRecipe } from "../../restyle";
import { DiscardImportDialog, useImportGuard } from "../editor/DiscardImport";
import { type RecipePicture, savePicture } from "../editor/importedImage";
import { saveNotice } from "../editor/recipeFormText";
import { StyleSpace } from "../style/StyleSpace";
import { forSaving } from "../style/styleSession";

export type ImportStyleProps = {
  /** The import as Check left it. */
  draft: RecipeDraft;
  picture: RecipePicture;
  /** Back to Check, with the draft as it was handed on. */
  onBack: () => void;
  /**
   * Drop the import and go back to the chooser. From here the phone has no
   * tab bar, so this is the way out short of saving or going back to Check;
   * it asks first, since nothing is stored yet.
   * Leaving the page any other way (the browser's Back) asks the same.
   */
  onCancel: () => void;
};

/**
 * The import's third stage: the house style over the recipe before anything
 * is stored, so it lands in the library already in the household's voice.
 * Save creates it: restyled, with the author's words kept for Restore, or as
 * the author wrote it when nothing was taken.
 */
export function ImportStyle({ draft, picture, onBack, onCancel }: ImportStyleProps) {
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
        <Message intent="warning" title="This import needs a fix first" data-testid="import-style-invalid">
          {Object.values(checked.errors)[0] ?? "Something in the recipe is not valid."} Fix it on Check, then come back to the style.
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" intent="neutral" onClick={onBack}>
              Back to Check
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
        run={() => restyleDraft({ data: { doc } })}
        onSave={save}
        saveLabels={{ rewrite: "Save in house style", original: "Save as written" }}
        skipLabel="Skip, save as written"
        secondary={
          <>
            {cancel}
            <Button type="button" variant="outline" intent="neutral" onClick={onBack}>
              Back
            </Button>
          </>
        }
      />
      {confirm}
    </>
  );
}
