import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { type ReactNode, useState } from "react";
import { messageFrom } from "../../../../lib/errors";
import { scrollClearance } from "../../../../lib/ui/scrollClearance";
import { RECIPE_CHANGED } from "../../../../server/core/errors";
import type { RestyledRecipe } from "../../restyle";
import { RecipeVersion, StyleCompare } from "./StyleCompare";
import { StyleWait } from "./StyleWait";
import { type Choice, type StyleAnswer, type StyleSource, unfinishedLine } from "./styleSession";
import { type StyleChoices, useStyleSpace } from "./useStyleSpace";

export type StyleSpaceProps = {
  /** The recipe as it stands: a saved one, or an import before it is saved. */
  recipe: StyleSource;
  /** One restyle over that recipe. */
  run: () => Promise<StyleAnswer>;
  /**
   * Write the result: the recipe in the house style, or null when it is kept
   * as written and there is nothing to restyle. A throw is shown under the
   * buttons and the space stays as it was; for a recipe saved elsewhere since
   * the run read it (`RECIPE_CHANGED`), with a way to run it again.
   */
  onSave: (restyled: RestyledRecipe | null) => Promise<void>;
  /** The primary button for each version, so it says which one Save keeps: "Save in house style", "Save as written". */
  saveLabels: Record<Choice, string>;
  /** What the recipe as it stands is headed: "As written" unless it was restyled before, when it is no longer the author's. */
  currentLabel?: string;
  /** The buttons before Save: Back, Cancel. */
  secondary?: ReactNode;
  /** While the rewrite runs, a way past it, to the recipe as written: an import's "Skip, keep the author's words". */
  skipLabel?: string;
  /** What is shown above the versions once the run is over: what an import decided by itself. */
  above?: ReactNode;
  /** The edits and the choice made here before, and where to tell them, for a space that is left and come back to. */
  resume?: StyleChoices;
  onChoices?: (choices: StyleChoices) => void;
};

/** "Saving this drops “if the sauce is sour” and adds “until fragrant”." — what the check over what is saved found, as one sentence. Pure. */
export function saveWarning(check: {
  missingConditions: readonly string[];
  missingFacts: readonly string[];
  missingFoods: readonly string[];
  missingLines?: readonly string[];
  addedConditions?: readonly string[];
}): string | null {
  const quote = (items: readonly string[]) => items.map((item) => `“${item}”`).join(", ");
  const lost = [...check.missingConditions, ...check.missingFacts, ...check.missingFoods, ...(check.missingLines ?? [])];
  const added = check.addedConditions ?? [];
  const clauses = [lost.length > 0 ? `drops ${quote(lost)}` : "", added.length > 0 ? `adds ${quote(added)}` : ""].filter((clause) => clause !== "");
  if (clauses.length === 0) return null;
  return `Saving this ${clauses.join(" and ")}.`;
}

/**
 * The Style space: the author's recipe and the house style's side by side,
 * one of them chosen whole to save, starting on the house style, with Save
 * naming the one it keeps. Shared by the import, where
 * it comes before Save, and a saved recipe's Style page.
 */
export function StyleSpace({ recipe, run, onSave, saveLabels, currentLabel = "As written", secondary, skipLabel, above, resume, onChoices }: StyleSpaceProps) {
  const style = useStyleSpace({ recipe, run, resume, onChoices });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { author, rewrite, lines, check, running } = style;
  // While a run is out Save waits for it, named for what it will most likely keep.
  const choice: Choice = running ? "rewrite" : style.choice;
  const warning = !running && choice === "rewrite" && check !== null && !check.ok ? saveWarning(check) : null;

  const save = async (restyled: RestyledRecipe | null) => {
    const unfinished = restyled && unfinishedLine(restyled);
    if (unfinished) {
      setSaveError(unfinished);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(restyled);
    } catch (cause) {
      setSaveError(messageFrom(cause));
      setSaving(false);
    }
  };

  return (
    // While a run is out the space is its loading screen, the recipe coming back with the answer;
    // `style-landed` then, so the rewritten steps land in turn (styles.css).
    <div className={cn("flex flex-col gap-6", !running && rewrite !== null && "style-landed")} data-testid="style-space">
      {running ? (
        <StyleWait
          startedAt={style.startedAt}
          steps={author.parts.reduce((total, part) => total + part.steps.length, 0)}
          actions={
            skipLabel !== undefined && (
              <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={style.skip}>
                {skipLabel}
              </Button>
            )
          }
        />
      ) : (
        <>
          {above}
          {rewrite !== null && (
            <p className="text-sm" aria-live="polite" data-testid="style-status">
              {style.changed ? "Choose the version to save." : "The house style changes nothing here."}
            </p>
          )}

          {style.error !== null && (
            <Message intent="warning" title="Couldn't put this in your house style" data-testid="style-error">
              {style.error} The steps are unchanged{rewrite === null && ", and Save keeps them that way"}.
              <div className="mt-2">
                <Button type="button" size="sm" variant="outline" intent="neutral" onClick={style.runAgain}>
                  Try again
                </Button>
              </div>
            </Message>
          )}

          {rewrite !== null && style.changed ? (
            <StyleCompare
              author={author}
              authorLabel={currentLabel}
              rewrite={rewrite}
              lines={lines}
              choice={choice}
              findings={style.findings}
              rebuilt={style.rebuilt}
              revised={style.revised}
              editing={style.editing}
              onChoose={style.choose}
              onEdit={style.setEditing}
              onDraft={(key, step) => {
                setSaveError(null);
                style.editStep(key, step);
              }}
            />
          ) : (
            <Card variant="elevated" size="sm" className="mx-auto w-full max-w-2xl" data-testid="style-original">
              <RecipeVersion recipe={author} lines={lines} />
            </Card>
          )}
        </>
      )}

      <div
        ref={scrollClearance}
        className="sticky bottom-(--app-bar) z-content-sticky -mx-4 -mb-4 flex flex-col gap-2 border-t border-border-normal bg-bg-normal px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] desktop:mb-0 desktop:mx-0 desktop:rounded-t-lg desktop:px-4"
        data-testid="style-footer"
      >
        {warning !== null && (
          <Message intent="warning" size="sm" data-testid="style-save-warning">
            {warning}
          </Message>
        )}
        {saveError !== null && (
          <Message intent="danger" size="sm">
            {saveError}
            {saveError === RECIPE_CHANGED && (
              <>
                {" "}
                Nothing was saved. Running it again reads the recipe as it is now, and any step you edited here starts over.
                <div className="mt-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    intent="neutral"
                    onClick={() => {
                      setSaveError(null);
                      style.runAgain();
                    }}
                  >
                    Run it again
                  </Button>
                </div>
              </>
            )}
          </Message>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Muted as="span" className="grow text-sm">
            Quantities are never changed. The author’s recipe is kept, so Restore can bring it back.
          </Muted>
          {secondary}
          <Button
            type="button"
            variant="solid"
            intent="brand"
            disabled={running || saving}
            onClick={() => void save(choice === "rewrite" ? rewrite : null)}
            data-testid="style-save"
          >
            {saving ? "Saving…" : saveLabels[choice]}
          </Button>
        </div>
      </div>
    </div>
  );
}
