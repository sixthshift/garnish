import { type ToastHandle, toast } from "@sixthshift/design-system/overlay";
import { useBlocker } from "@tanstack/react-router";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { createRecipe, updateRecipe } from "../../../../api/rpc/recipes";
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
import { savePicture } from "./importedImage";
import type { RecipeFormProps } from "./RecipeForm";
import { saveNotice } from "./recipeFormText";

type UseRecipeFormOptions = Pick<
  RecipeFormProps,
  "initial" | "existing" | "online" | "initialPicture" | "storage" | "continueWith" | "isImport" | "importCheck"
>;

export function useRecipeForm({
  initial,
  existing,
  online: onlineOverride,
  initialPicture = null,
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
  const [picture, setPicture] = useState(initialPicture);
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
  const [pending, setPending] = useState<{ draft: RecipeDraft; text: string; from: string; raw: string } | null>(() => {
    if (!storage) return null;
    const found = existing ? { id: existing.id, stored: getDraft(storage, existing.id) } : findNewDraft(storage, draftId);
    if (found === null || found.stored === null) return null;
    const candidate = draftFromInput(found.stored.draft);
    return isDirty(initial, candidate) ? { draft: candidate, text: draftNoticeText(found.stored), from: found.id, raw: found.stored.raw } : null;
  });

  const changed = isDirty(initial, draft) || picture !== initialPicture;
  const dirty = changed && !saving;
  const holding = (changed || isImport) && !saving;
  // An import's stages share /recipes/new, so only leaving the page is held; Back to the chooser asks on its own.
  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) => !isImport || next.pathname !== current.pathname,
    enableBeforeUnload: () => holding,
    disabled: !holding,
    withResolver: true,
  });

  const patch = (fields: Partial<RecipeDraft>) => setDraft((current) => ({ ...current, ...fields }));
  const check = useImportCheckState(importCheck?.pending, draft, setDraft);

  // Undoing the last edit clears only this form's write. Another tab may
  // have edited the same recipe since this form last touched storage.
  const lastWrite = useRef<string | null>(null);
  const transfer = useRef<{ from: string; raw: string } | null>(null);
  const clearStoredDraft = useCallback(() => {
    if (storage && lastWrite.current !== null) clearDraft(storage, draftId, lastWrite.current);
    lastWrite.current = null;
  }, [storage, draftId]);

  useEffect(() => {
    if (!storage || pending || saving) return;
    if (!changed) return clearStoredDraft();
    const written = putDraft(storage, draftId, draft, picture !== null);
    if (written === null) return;
    lastWrite.current = written;
    // Remove the source only after this tab has a copy and only if the
    // other tab hasn't changed it since the offer appeared.
    if (transfer.current) {
      clearDraft(storage, transfer.current.from, transfer.current.raw);
      transfer.current = null;
    }
  }, [storage, pending, saving, changed, draft, picture, draftId, clearStoredDraft]);

  const resumePending = () => {
    if (pending === null) return;
    if (pending.from !== draftId) transfer.current = { from: pending.from, raw: pending.raw };
    else lastWrite.current = pending.raw;
    setDraft(pending.draft);
    setPending(null);
  };

  const discardPending = () => {
    if (storage && pending !== null) clearDraft(storage, pending.from, pending.raw);
    setPending(null);
  };

  const toggleJson = () => {
    setJson(json === null ? draftToJson(draft) : null);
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

  // The last refusal, which stays until it is read; the next try takes it down.
  const refusal = useRef<ToastHandle | null>(null);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!online || saving) return;
    refusal.current?.close();
    const result = validateDraft(draft);
    if (!result.ok) {
      setErrors(result.errors);
      // A line of a step's form may be closed, or in the phone's other tab, so its problem is said here too.
      const line = Object.entries(result.errors).find(([path]) => path.includes(".actions."));
      if (line) refusal.current = toast({ intent: "danger", title: "Not saved yet", children: line[1] });
      return;
    }
    setErrors({});
    if (continueWith) {
      // Nothing is written here: the draft goes back to the stage that saves it.
      clearStoredDraft();
      continueWith.onContinue(draft, picture, check?.pending ?? {});
      return;
    }
    setSaving(true);
    try {
      const { slug, imageError } = await mutate(async () => {
        // The stamp the page loaded: a recipe saved elsewhere since is refused ("This recipe changed elsewhere — reload"), and the draft stays stored.
        const recipe = existing
          ? await updateRecipe({ data: { id: existing.id, doc: result.data, expectedUpdatedAt: existing.updatedAt } })
          : await createRecipe({ data: result.data });
        return { slug: recipe.slug, imageError: await savePicture(recipe.id, picture) };
      });
      clearStoredDraft();
      toast(saveNotice({ existing: existing !== undefined, imageError }));
      // The editor's card becomes the recipe: Back goes where the edit began, not into the editor again.
      // The recipe below is sought at the address it was opened at, since a rename moves it.
      await returnTo({ to: "/recipes/$slug", params: { slug }, search: {} }, existing ? { below: `/recipes/${encodeURIComponent(existing.slug)}` } : undefined);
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
    picture,
    setPicture,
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
