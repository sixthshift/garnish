import { Button } from "@sixthshift/design-system/button";
import { useState } from "react";
import { addStep, canSplitAll, type DraftPart, mergeAllSteps, mergeLosesForm, type RecipeDraft, splitAllSteps, suggestPartLinks } from "../../draft";

type DraftStep = DraftPart["steps"][number];

import { toast } from "@sixthshift/design-system/overlay";
import { EditorSectionHeader } from "./EditorSectionHeader";
import { MergeAsWords } from "./MergeAsWords";
import { suggestNotice } from "./stepsEditorText";

export type StepsEditorActionsProps = {
  heading: string;
  draft: RecipeDraft;
  pi: number;
  steps: readonly DraftStep[];
  /** How many ingredient rows the whole recipe has; "Suggest links" needs at least one, in any part. */
  ingredientCount: number;
  disabled?: boolean;
  onChange: (draft: RecipeDraft) => void;
  onBulkAdd: () => void;
};

/**
 * The section header: the heading and the list actions, once above the list.
 * Split all is for the steps in words, a step a paragraph; one in the form is
 * split at a line of its own. Merge all joins every line where all are in the
 * form, and asks first where some are not, since the one step is then in words.
 */
export function StepsEditorActions({ heading, draft, pi, steps, ingredientCount, disabled, onChange, onBulkAdd }: StepsEditorActionsProps) {
  const [merging, setMerging] = useState(false);
  const merge = () => {
    setMerging(false);
    onChange(mergeAllSteps(draft, pi));
  };
  return (
    <>
      <EditorSectionHeader
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              intent="neutral"
              size="sm"
              disabled={disabled || steps.length === 0 || ingredientCount === 0}
              onClick={() => {
                const suggested = suggestPartLinks(draft, pi);
                onChange(suggested.draft);
                toast({ intent: suggested.filled === 0 ? "neutral" : "success", title: suggestNotice(suggested.filled) });
              }}
            >
              Suggest links
            </Button>
            <Button
              type="button"
              variant="ghost"
              intent="neutral"
              size="sm"
              disabled={disabled || !canSplitAll(steps)}
              onClick={() => onChange(splitAllSteps(draft, pi))}
            >
              Split all
            </Button>
            <Button
              type="button"
              variant="ghost"
              intent="neutral"
              size="sm"
              disabled={disabled || steps.length < 2}
              onClick={() => (mergeLosesForm(steps) ? setMerging(true) : merge())}
            >
              Merge all
            </Button>
            <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={onBulkAdd}>
              Bulk add
            </Button>
            <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => onChange(addStep(draft, pi))}>
              Add step
            </Button>
          </>
        }
      >
        {heading}
      </EditorSectionHeader>
      {merging && <MergeAsWords title="Merge every step as plain text?" onCancel={() => setMerging(false)} onConfirm={merge} />}
    </>
  );
}
