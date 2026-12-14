import { toast } from "@sixthshift/design-system/overlay";
import { useBlocker } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { createRecipe, updateRecipe } from "../../../../api/rpc/recipes";
import { messageFrom } from "../../../../lib/errors";
import { uploadRecipeImage } from "../../../../lib/images";
import { useMutate } from "../../../../lib/mutate";
import { browserStorage } from "../../../../lib/storage";
import { toastError } from "../../../../lib/toast";
import { useBackStack } from "../../../../lib/useBackStack";
import { useOnline } from "../../../../lib/useOnline";
import {
  clearDraft,
  draftFromInput,
  draftFromJson,
  draftNoticeText,
  draftToJson,
  type FieldErrors,
  findNewDraft,
  getDraft,
  isDirty,
  newDraftId,
  putDraft,
  type RecipeDraft,
  validateDraft,
} from "../../draft";
import { useImportCheckState } from "./ImportCheck";
import { imageFromUrl } from "./importedImage";
import type { RecipeFormProps } from "./RecipeForm";
import { saveNotice } from "./recipeFormText";

export type UseRecipeFormOptions = Pick<
  RecipeFormProps,
  "initial" | "existing" | "online" | "importedImageUrl" | "storage" | "continueWith" | "isImport" | "importCheck"
>;

export function useRecipeForm({
  initial,
  existing,
  online: onlineOverride,
  importedImageUrl,
  storage: storageProp,
  continueWith,
  isImport = false,
  importCheck,
}: UseRecipeFormOptions) {
  const { returnTo } = useBackStack();
  const mutate = useMutate();
  const detectedOnline = useOnline();
  const online = onlineOverride ?? detectedOnline;
  const [draft, setDraft] = useState<RecipeDraft>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [json, setJson] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const storage = storageProp ?? browserStorage();
  // Where this form's draft is stored: the recipe's id, or for a new recipe
  // this tab's own id, so two tabs writing new recipes keep a draft each.
  const [draftId] = useState(() => existing?.id ?? newDraftId(storageProp === undefined ? browserStorage("session") : undefined));
  // A draft left behind by an earlier visit, read once on mount and only kept
  // if it actually differs from what the form opened on. While it is here the
  // fields are live but nothing is written back: the choice comes first. A
  // new recipe also offers the newest draft another tab left (`findNewDraft`),
  // which this tab takes over if it is resumed.
  const [pending, setPending] = useState<{ draft: RecipeDraft; text: string; from: string } | null>(() => {
    if (!storage) return null;
    const found = existing ? { id: existing.id, stored: getDraft(storage, existing.id) } : findNewDraft(storage, draftId);
    if (found === null || found.stored === null) return null;
    const candidate = draftFromInput(found.stored.draft);
    return isDirty(initial, candidate) ? { draft: candidate, text: draftNoticeText(found.stored), from: found.id } : null;
  });

  // The import's own picture, fetched into `file` on arrival, is not a change anyone made.
  const [fileImported, setFileImported] = useState(false);
  const dirty = (isDirty(initial, draft) || (file !== null && !fileImported)) && !saving;
  // An import is held however little it has been changed: nothing stores it but this form.
  const holding = dirty || (isImport && !saving);
  // An import's stages share /recipes/new, so only leaving the page is held; Back to the chooser asks on its own.
  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) => !isImport || next.pathname !== current.pathname,
    enableBeforeUnload: () => holding,
    disabled: !holding,
    withResolver: true,
  });

  const patch = (fields: Partial<RecipeDraft>) => setDraft((current) => ({ ...current, ...fields }));
  const check = useImportCheckState(importCheck?.pending, draft, setDraft);

  // Write through on every change while the form is dirty. The picked file is
  // not stored (it is a File handle, not JSON); `hadImage` remembers there was
  // one so the notice can say to pick it again.
  useEffect(() => {
    if (storage === undefined || pending !== null || saving) return;
    if (isDirty(initial, draft) || file !== null) putDraft(storage, draftId, draft, file !== null);
  }, [storage, pending, saving, initial, draft, file, draftId]);

  // An imported image is a URL on someone else's server. Fetch it once, into
  // the same `file` a picked one lands in, so Save stores it here.
  useEffect(() => {
    if (importedImageUrl == null || importedImageUrl === "") return;
    let stale = false;
    imageFromUrl(importedImageUrl)
      .then((fetched) => {
        if (stale) return;
        setFile(fetched);
        setFileImported(true);
      })
      .catch(() => {
        // Shown as a warning by `saveNotice` only if a save actually tries it.
      });
    return () => {
      stale = true;
    };
  }, [importedImageUrl]);

  /** Forget the stored draft: after a save, a discard, or leaving anyway. */
  const clearStoredDraft = () => {
    if (storage) clearDraft(storage, draftId);
  };

  const resumePending = () => {
    if (pending === null) return;
    // Another tab's draft becomes this tab's: it is written again under this tab's id on the next change.
    if (storage && pending.from !== draftId) {
      putDraft(storage, draftId, pending.draft, false);
      clearDraft(storage, pending.from);
    }
    setDraft(pending.draft);
    setPending(null);
  };

  const discardPending = () => {
    if (storage && pending !== null) clearDraft(storage, pending.from);
    clearStoredDraft();
    setPending(null);
  };

  const toggleJson = () => {
    if (json !== null) {
      setJson(null);
      setJsonError(null);
      return;
    }
    setJson(draftToJson(draft));
    setJsonError(null);
  };

  const applyJson = () => {
    const result = draftFromJson(json ?? "");
    if (!result.ok) {
      setJsonError(result.error);
      return;
    }
    setDraft(result.draft);
    setErrors({});
    setJsonError(null);
    setJson(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!online) return;
    const result = validateDraft(draft);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (continueWith) {
      // Nothing is written here: the draft goes back to the stage that saves it.
      clearStoredDraft();
      continueWith.onContinue(draft, file, check?.pending ?? {});
      return;
    }
    setSaving(true);
    // A failed image does not fail the save: the document is stored either way and the notice says so.
    const image: { error: string | null } = { error: null };
    try {
      const saved = await mutate(async () => {
        // The stamp the page loaded: a recipe saved elsewhere since is refused ("This recipe changed elsewhere — reload"), and the draft stays stored.
        const recipe = existing
          ? await updateRecipe({ data: { id: existing.id, doc: result.data, expectedUpdatedAt: existing.updatedAt } })
          : await createRecipe({ data: result.data });
        if (file) {
          try {
            await uploadRecipeImage(recipe.id, file);
          } catch (error) {
            image.error = messageFrom(error);
          }
        }
        return recipe;
      });
      clearStoredDraft();
      toast(saveNotice({ existing: existing !== undefined, imageError: image.error }));
      // The editor's card becomes the recipe (row 273): Back goes where the edit began, not into the editor again.
      // The recipe below is sought at the address it was opened at, since a rename moves it.
      await returnTo(
        { to: "/recipes/$slug", params: { slug: saved.slug }, search: {} },
        existing ? { below: `/recipes/${encodeURIComponent(existing.slug)}` } : undefined
      );
    } catch (error) {
      toastError(existing ? "Could not save changes" : "Could not create recipe", error);
      setSaving(false);
    }
  };

  return {
    check,
    online,
    draft,
    setDraft,
    patch,
    errors,
    file,
    setFile: (picked: File | null) => {
      setFile(picked);
      setFileImported(false);
    },
    saving,
    json,
    setJson,
    jsonError,
    pending,
    dirty,
    blocker,
    clearStoredDraft,
    resumePending,
    discardPending,
    toggleJson,
    applyJson,
    submit,
  };
}
