import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { recipeByName, recipeBySource } from "../../../api/rpc/recipes";
import { Page, PageHeader } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { DiscardImportDialog } from "../components/editor/DiscardImport";
import { importPicture, type RecipePicture } from "../components/editor/importedImage";
import { RecipeForm } from "../components/editor/RecipeForm";
import { type FilledForm, ImportReview } from "../components/new/ImportReview";
import { ImportSteps } from "../components/new/ImportSteps";
import type { SourceKind } from "../components/new/importSummary";
import { RecipeSource } from "../components/new/RecipeSource";
import type { ImportedCheck } from "../components/new/reviewFlows";
import { emptyDraft, type PendingLines, type RecipeDraft } from "../draft";

const route = getRouteApi("/recipes/new");

/**
 * An import in flight: the read as it landed, the draft as the editor last
 * left it, the lines Check still asks about, a picture picked there, and which
 * stage it is on: `edit` is the editor, Check with no model and Review's Edit
 * with one. `reviewed` is whether Review has been seen, so the editor's Back
 * goes there.
 */
type Imported = {
  check: ImportedCheck;
  draft: RecipeDraft;
  pending: PendingLines;
  picture: RecipePicture;
  stage: "edit" | "review";
  reviewed: boolean;
};

export function NewRecipePage() {
  const { units, tags, aiAvailable } = route.useLoaderData();
  const { source, url } = route.useSearch();
  const navigate = route.useNavigate();
  // An import has no URL of its own, and the form must not be remounted under
  // an edit in progress. The blank one is made once per mount so the form's
  // dirty comparison has a stable object to compare against.
  const [imported, setImported] = useState<Imported | null>(null);
  // The form filled for the import, kept while the editor is open over it.
  const filled = useRef<FilledForm | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [blank] = useState(emptyDraft);
  // The editor, on Check or typed by hand, sits beside its preview across a desktop's width; a phone's is one column.
  // A desktop's editor is the recipe page's three columns, a screen tall and edge to edge: no page around it.
  const desktop = useLayout() === "desktop";

  const choose = (kind: SourceKind | null) => void navigate({ search: kind === null ? {} : { source: kind }, replace: true });
  /** Drop the form, and stop it being filled. */
  const dropForm = () => {
    filled.current?.run.abort();
    filled.current = null;
  };
  useEffect(() => () => filled.current?.run.abort(), []);
  const discard = () => {
    setLeaving(false);
    setImported(null);
    dropForm();
    choose(null);
  };
  const leave = leaving && <DiscardImportDialog onStay={() => setLeaving(false)} onDiscard={discard} />;

  // Each stage opens at its top: one is reached from the foot of another.
  const stage = imported?.stage ?? null;
  useEffect(() => {
    if (stage !== null) window.scrollTo(0, 0);
  }, [stage]);

  if (imported?.stage === "review") {
    return (
      <Page>
        <PageHeader title={imported.draft.name.trim() || "New recipe"} actions={<ImportSteps current="Review" model compact />} />
        <ImportReview
          draft={imported.draft}
          picture={imported.picture}
          read={imported.check}
          filled={filled}
          units={units}
          onDraft={(draft) => setImported({ ...imported, draft })}
          onEdit={() => setImported({ ...imported, stage: "edit", reviewed: true })}
          onCancel={discard}
        />
      </Page>
    );
  }

  if (imported !== null) {
    const steps = <ImportSteps current={aiAvailable ? "Review" : "Check"} model={aiAvailable} />;
    // From Review, Back drops what was changed here; before it, there is nothing to go back to but the chooser.
    const back = () => (imported.reviewed ? setImported({ ...imported, stage: "review" }) : setLeaving(true));
    const form = (
      <RecipeForm
        above={desktop ? steps : undefined}
        initial={imported.draft}
        units={units}
        tags={tags}
        initialPicture={imported.picture}
        isImport
        importCheck={{
          pending: imported.pending,
          note: imported.check.note,
          duplicate: imported.check.duplicate,
          pastedText: imported.check.pastedText,
          sourceText: imported.check.sourceText,
          onBack: back,
        }}
        continueWith={
          aiAvailable
            ? {
                label: imported.reviewed ? "Done" : "Review",
                onContinue: (draft, picture, pending) => setImported({ ...imported, draft, pending, picture, stage: "review" }),
                onBack: back,
              }
            : undefined
        }
      />
    );
    if (desktop) {
      return (
        <>
          {form}
          {leave}
        </>
      );
    }
    return (
      <Page width="focus">
        <PageHeader title="New recipe" />
        {steps}
        {form}
        {leave}
      </Page>
    );
  }

  if (source === "manual") {
    const form = <RecipeForm initial={blank} units={units} tags={tags} />;
    if (desktop) return form;
    return (
      <Page width="focus">
        <PageHeader title="New recipe" />
        {form}
      </Page>
    );
  }

  // One centred column, the step line beside the title: the chooser and each source's form at the same width.
  return (
    <Page width="focus">
      <PageHeader title="New recipe" actions={<ImportSteps current="Source" model={aiAvailable} compact />} />
      <RecipeSource
        units={units}
        tags={tags}
        source={source ?? null}
        initialUrl={url ?? null}
        aiAvailable={aiAvailable}
        onChoose={choose}
        onDraft={(check) => {
          dropForm();
          setImported({
            check,
            draft: check.draft,
            pending: check.pending,
            picture: importPicture(check.imageUrl),
            // A page that gave only a title has nothing to review yet.
            stage: aiAvailable && check.draft.parts.some((part) => part.steps.length > 0 || part.ingredients.length > 0) ? "review" : "edit",
            reviewed: false,
          });
        }}
        findDuplicate={findDuplicateBySource}
        findDuplicateByName={findDuplicateByName}
      />
    </Page>
  );
}

/**
 * A recipe already imported from `url`, for the review's warning. A
 * lookup that fails is reported as "no duplicate": a warning nobody got is
 * better than an import nobody could finish.
 */
async function findDuplicateBySource(url: string): Promise<{ name: string; slug: string } | null> {
  try {
    return await recipeBySource({ data: { sourceUrl: url } });
  } catch {
    return null;
  }
}

/** A recipe already here under this name, for an uploaded export's warning. Same rule: a failed lookup is no duplicate. */
async function findDuplicateByName(name: string): Promise<{ name: string; slug: string } | null> {
  if (name.trim() === "") return null;
  try {
    return await recipeByName({ data: { name } });
  } catch {
    return null;
  }
}
