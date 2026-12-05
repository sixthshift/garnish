import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { Toggle } from "@sixthshift/design-system/toggle";
import { type ReactNode, useState } from "react";
import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";
import { SaveBar } from "../../../../components/ui/SaveBar";
import type { RemovableStorage } from "../../../../lib/storage";
import { useLayout } from "../../../../lib/useLayout";
import type { PendingLines, RecipeDraft } from "../../draft";
import type { Tag, Unit } from "../../reference";
import { SCROLL_COLUMN } from "../desktop/scrollColumn";
import { DiscardImportDialog } from "./DiscardImport";
import { DraftNotice } from "./DraftNotice";
import { EditorColumns } from "./desktop/EditorColumns";
import { ImportCheckCard, ImportCheckContext, type ImportCheckProps, PastedTextContext } from "./ImportCheck";
import { PhoneEditor } from "./mobile/PhoneEditor";
import { IngredientsColumn, MethodColumn } from "./PartsColumns";
import { AboutColumn, type RecipeAboutProps } from "./RecipeAbout";
import { RecipeFormCancel, RecipeFormToolbar } from "./RecipeFormToolbar";
import { RecipeJsonView } from "./RecipeJsonView";
import { useRecipeForm } from "./useRecipeForm";

/** An import's Check with a model: the form checks the draft and hands it on to Style rather than saving it. */
export type ContinueWith = {
  label: string;
  /** The draft as checked, a picture picked here, and the lines Check still asks about, for a return from Style. */
  onContinue: (draft: RecipeDraft, file: File | null, pending: PendingLines) => void;
  onBack: () => void;
};

export type RecipeFormProps = {
  initial: RecipeDraft;
  units: Unit[];
  tags: Tag[];
  /**
   * The stored recipe being edited. Absent for a new recipe. `servings`, when
   * the edit link carried one, is only used to send Cancel back to the same
   * scale on the view page.
   */
  /** The recipe being edited; `updatedAt` is the stamp it was loaded with, so a save never overwrites a newer one. */
  existing?: { id: string; slug: string; servings?: number; updatedAt?: string };
  /** Override the detected online state (tests). Writes are refused offline; nothing is queued. */
  online?: boolean;
  /**
   * Where the unsaved draft is kept (src/domain/recipes/draft/stored.ts). Defaults to
   * `localStorage`; tests pass an in-memory one.
   */
  storage?: RemovableStorage;
  /**
   * An image an import found, as a remote URL. Shown straight away and
   * fetched once through `fetchImage`, so it joins the same upload path a
   * picked file does. A failure is silent: the recipe is worth more than its
   * picture, and the field is right there to try again with.
   */
  importedImageUrl?: string | null;
  /**
   * Hand the checked draft back instead of saving it: the import's "Edit
   * details", which returns to the Style stage, where Save lives. `label`
   * names the button that does it, and `onBack` replaces Cancel.
   */
  continueWith?: ContinueWith;
  /**
   * The draft is an import's and is stored nowhere yet: leaving the form
   * asks whether to discard the import, changed or not, as the import's
   * other stages do.
   */
  isImport?: boolean;
  /** The import's Check (decisions.md row 203): what the read says, the lines it asks about, the tags it offers, and Back. */
  importCheck?: ImportCheckProps;
  /**
   * Forwarded to the JSON toggle's `Menu` (tests). The menu is closed by
   * default and opens on click, like every other `Menu` in the app; there is
   * no jsdom in this project's vitest config, so a render test cannot click
   * it open and instead renders it open through this prop.
   */
  jsonMenuOpen?: boolean;
  /** On a desktop, what sits above the toolbar inside the editor's screen-tall frame: an import's steps. */
  above?: ReactNode;
};

export function RecipeForm({
  initial,
  units,
  tags: knownTags,
  existing,
  online,
  importedImageUrl,
  storage,
  continueWith,
  isImport = false,
  importCheck,
  jsonMenuOpen,
  above,
}: RecipeFormProps) {
  const phone = useLayout() === "mobile";
  const form = useRecipeForm({ initial, existing, online, importedImageUrl, storage, continueWith, isImport, importCheck });
  const { draft, errors, saving, dirty, json, blocker } = form;
  const back = continueWith?.onBack ?? importCheck?.onBack;
  const cancelLink = back ? (
    <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={saving} onClick={back}>
      Back
    </Button>
  ) : (
    <RecipeFormCancel existing={existing} disabled={saving} />
  );
  const saveLabel = continueWith?.label ?? (existing ? "Save changes" : importCheck ? "Save recipe" : "Create recipe");

  const [preview, setPreview] = useState(false);
  const about: RecipeAboutProps = {
    draft,
    errors,
    saving,
    existing: existing !== undefined,
    importedImageUrl,
    units,
    knownTags,
    suggestedTags: importCheck?.suggestedTags,
    leftOutTags: importCheck?.leftOutTags,
    onPatch: form.patch,
    onChange: form.setDraft,
    onFile: form.setFile,
  };
  const notices = (
    <>
      {!form.online && (
        <Message intent="warning" title="You are offline" data-testid="offline-notice">
          Changes cannot be saved offline. Keep editing; Save comes back with the connection.
        </Message>
      )}
      {form.pending !== null && <DraftNotice text={form.pending.text} onResume={form.resumePending} onDiscard={form.discardPending} />}
    </>
  );
  const toolbar = (
    <RecipeFormToolbar
      title={draft.name}
      existing={existing !== undefined}
      label={saveLabel}
      saving={saving}
      online={form.online}
      dirty={dirty}
      cancel={cancelLink}
      jsonOpen={json !== null}
      jsonMenuOpen={jsonMenuOpen}
      onToggleJson={form.toggleJson}
      className={phone ? undefined : "desktop:mx-0 desktop:top-0"}
    />
  );
  const jsonView = json !== null && <RecipeJsonView json={json} error={form.jsonError} disabled={saving} onChange={form.setJson} onApply={form.applyJson} />;
  const parts = { draft, onChange: form.setDraft, units, errors, disabled: saving };

  const body = phone ? (
    <>
      {toolbar}
      {notices}
      {jsonView || <PhoneEditor about={about} initial={initial} file={form.file} importCheck={importCheck} check={form.check} preview={preview} />}
      <SaveBar
        label={saveLabel}
        busyLabel="Saving…"
        busy={saving}
        disabled={!form.online}
        note={dirty ? "Unsaved changes" : undefined}
        cancel={cancelLink}
        extra={
          json === null && (
            <Toggle variant="outline" intent="neutral" size="sm" pressed={preview} onPressedChange={setPreview}>
              Preview
            </Toggle>
          )
        }
      />
    </>
  ) : (
    // A desktop's editor is the recipe page's three columns under the toolbar, a screen tall (decisions.md row 211).
    <div className="flex h-[calc(100dvh-var(--top-bar))] flex-col">
      {above !== undefined && <div className="px-6 pt-4">{above}</div>}
      {toolbar}
      {jsonView ? (
        <div className={`${SCROLL_COLUMN} flex-1 p-6`}>{jsonView}</div>
      ) : (
        <EditorColumns
          draft={draft}
          initial={initial}
          sourceText={importCheck?.sourceText}
          about={
            <AboutColumn
              {...about}
              top={
                <>
                  {notices}
                  {importCheck !== undefined && form.check !== null && <ImportCheckCard draft={draft} check={importCheck} state={form.check} />}
                </>
              }
            />
          }
          ingredients={<IngredientsColumn {...parts} />}
          method={<MethodColumn {...parts} />}
        />
      )}
    </div>
  );

  return (
    <form
      onSubmit={(event) => void form.submit(event)}
      noValidate
      className={phone ? "flex flex-col gap-6" : undefined}
      aria-label={existing ? "Edit recipe" : "New recipe"}
    >
      <ImportCheckContext.Provider value={form.check}>
        <PastedTextContext.Provider value={importCheck?.pastedText}>{body}</PastedTextContext.Provider>
      </ImportCheckContext.Provider>

      {blocker.status === "blocked" && isImport && (
        <DiscardImportDialog
          onStay={blocker.reset}
          onDiscard={() => {
            form.clearStoredDraft();
            blocker.proceed();
          }}
        />
      )}
      {blocker.status === "blocked" && !isImport && (
        <ConfirmDialog
          title="Discard changes?"
          confirmLabel="Discard"
          aria-label="Discard changes"
          onCancel={blocker.reset}
          onConfirm={() => {
            form.clearStoredDraft();
            blocker.proceed();
          }}
        >
          <p>This recipe has changes that have not been saved. Leaving now loses them.</p>
        </ConfirmDialog>
      )}
    </form>
  );
}
