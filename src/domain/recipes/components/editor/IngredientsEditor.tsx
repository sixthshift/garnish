import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { EmptyBoundary } from "@sixthshift/design-system/empty-boundary";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { useContext, useEffect, useState } from "react";
import { listDefinitions } from "../../../../api/rpc/ingredientDefinitions";
import { BulkAddSheet } from "../../../../components/ui/bulk/BulkAddSheet";
import { BulkInlineAdd } from "../../../../components/ui/bulk/BulkInlineAdd";
import { ReorderList } from "../../../../components/ui/ReorderList";
import { focusNamed, rowEnter, rowFieldName } from "../../../../lib/rowKeys";
import { useLayout } from "../../../../lib/useLayout";
import {
  addIngredient,
  type FieldErrors,
  type IngredientReview,
  isTextOnly,
  moveIngredient,
  moveIngredientTo,
  needsParseAll,
  type RecipeDraft,
  removeIngredient,
  updateIngredient,
  withIngredients,
} from "../../draft";
import type { IngredientDefinitionRow, Unit } from "../../reference";
import { EditorSectionHeader } from "./EditorSectionHeader";
import { PastedTextContext, useImportCheck } from "./ImportCheck";
import { IngredientEditRow } from "./IngredientEditRow";
import { confirmReviewedIngredients, ingredientReview } from "./ingredientReview";
import { ParseAllSheet } from "./ParseAllSheet";
import { partLabel } from "./PartsColumns";

/** Every part's ingredient list shares this drag group, so a row can be dragged from one to another. */
export const INGREDIENT_DRAG_GROUP = "recipe-ingredients";

export type IngredientsEditorProps = {
  draft: RecipeDraft;
  /** Index of the part whose rows these are. */
  pi: number;
  units: readonly Unit[];
  onChange: (draft: RecipeDraft) => void;
  errors?: FieldErrors;
  disabled?: boolean;
  /** The list's heading: "Ingredients", or the part's name where the column already says what it lists. */
  heading?: string;
  /** With no lines, one quiet line rather than the paste box: a part whose ingredients are all in another. */
  quietWhenEmpty?: boolean;
};

export function IngredientsEditor({
  draft,
  pi,
  units,
  onChange,
  errors = {},
  disabled,
  heading = "Ingredients",
  quietWhenEmpty = false,
}: IngredientsEditorProps) {
  // A desktop reads its rows as a table under one header; a phone's rows are one tappable line each.
  const desktop = useLayout() === "desktop";
  const [bulkOpen, setBulkOpen] = useState(false);
  const check = useImportCheck();
  // Pasted text with no model to read it starts in the first part's box.
  const pasted = useContext(PastedTextContext);
  const [parseAllOpen, setParseAllOpen] = useState(false);
  // Bumped when Parse all applies: its rows are patched in place, so each mounts afresh to read its new definition rather than keep its text-only fields.
  const [parsedAll, setParsedAll] = useState(0);
  // The whole definition vocabulary, loaded once the bulk sheet opens or the list is
  // empty and showing its inline entry: parsing a pasted block needs every
  // definition, not the query-by-query slice a row's combobox asks for.
  const [vocabularyDefinitions, setVocabularyDefinitions] = useState<IngredientDefinitionRow[]>([]);
  const part = draft.parts[pi];
  const isEmpty = (part?.ingredients.length ?? 0) === 0;

  useEffect(() => {
    if (!bulkOpen && !isEmpty) return;
    let stale = false;
    listDefinitions({ data: {} })
      .then((rows) => {
        if (!stale) setVocabularyDefinitions(rows);
      })
      .catch(() => {
        if (!stale) setVocabularyDefinitions([]);
      });
    return () => {
      stale = true;
    };
  }, [bulkOpen, isEmpty]);

  /** Create only what the reviewer approved, then append the rows. */
  const confirmBulk = async (rows: IngredientReview[]) => {
    onChange(await confirmReviewedIngredients(rows, draft, pi));
  };

  const review = ingredientReview({ units, definitions: vocabularyDefinitions, disabled, confirm: confirmBulk, readAsYouType: !desktop });

  if (!part) return null;
  const { ingredients } = part;
  const path = `parts.${pi}.ingredients`;

  /**
   * Enter on row `ii`'s last field: append and focus from the last row, move
   * to the next row's first field from any earlier one.
   * The new row's first field is `quantity` on a structured row and `text` on
   * a text-only one; a blank row is always structured.
   */
  const enterOnRow = (ii: number) => {
    const action = rowEnter(ii, ingredients.length);
    if (action === "ignore") return;
    if (action === "append") {
      onChange(addIngredient(draft, pi));
      focusNamed(rowFieldName(path, ingredients.length, "quantity"));
      return;
    }
    const next = ingredients[ii + 1]!;
    focusNamed(rowFieldName(path, ii + 1, isTextOnly(next) ? "originalText" : "quantity"));
  };

  return (
    <div className="flex flex-col gap-2" data-ingredients={pi}>
      <EditorSectionHeader
        actions={
          <>
            <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => setBulkOpen(true)}>
              Bulk add
            </Button>
            <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => onChange(addIngredient(draft, pi))}>
              Add ingredient
            </Button>
          </>
        }
      >
        {heading}
      </EditorSectionHeader>
      {needsParseAll(part) && (
        <Message intent="info" title="Nothing here is parsed" data-testid="parse-all-banner">
          <div className="flex flex-col gap-2">
            <span>These rows are plain text, so they will not scale, merge or match an ingredient filter.</span>
            <div>
              <Button type="button" variant="outline" intent="brand" size="sm" disabled={disabled} onClick={() => setParseAllOpen(true)}>
                Parse all
              </Button>
            </div>
          </div>
        </Message>
      )}
      <ParseAllSheet
        open={parseAllOpen}
        onOpenChange={setParseAllOpen}
        draft={draft}
        pi={pi}
        units={units}
        disabled={disabled}
        onChange={(next) => {
          setParsedAll((n) => n + 1);
          onChange(next);
        }}
      />
      <BulkAddSheet<IngredientReview> open={bulkOpen} onOpenChange={setBulkOpen} itemName="ingredient" disabled={disabled} review={review} />
      <Card variant="elevated" size="sm">
        <EmptyBoundary
          isEmpty={ingredients.length === 0}
          fallback={
            quietWhenEmpty && !(pi === 0 && pasted) ? (
              <Muted as="p" className="text-sm" data-empty="ingredients">
                No ingredients of its own
              </Muted>
            ) : (
              <BulkInlineAdd<IngredientReview> itemName="ingredient" review={review} disabled={disabled} initialText={pi === 0 ? pasted : undefined} />
            )
          }
        >
          <ReorderList
            items={ingredients}
            keyOf={(row) => row.id ?? "unsaved"}
            itemName="ingredient"
            narrow="row"
            align="start"
            group={INGREDIENT_DRAG_GROUP}
            listKey={String(pi)}
            onMoveOut={(_, ii, toPi, toIndex) => onChange(moveIngredientTo(draft, pi, ii, Number(toPi), toIndex))}
            onReorder={(next) => onChange(withIngredients(draft, pi, next))}
            onRemove={(_, ii) => onChange(removeIngredient(draft, pi, ii))}
            renderItem={(row, ii, reorder) => (
              <IngredientEditRow
                // A row Check fills (Add, Pick) or Parse all applies to mounts afresh, so its fields read the new definition.
                key={`${row.id ?? ii}:${(row.id && check?.revisions[row.id]) || 0}:${parsedAll}`}
                ingredient={row}
                pi={pi}
                ii={ii}
                units={units}
                reorder={reorder}
                onRemove={() => onChange(removeIngredient(draft, pi, ii))}
                onEnter={() => enterOnRow(ii)}
                parts={draft.parts.map((c, i) => ({ value: String(i), label: partLabel(c, i) })).filter((_, i) => i !== pi)}
                errors={errors}
                disabled={disabled}
                onPatch={(patch) => {
                  // A line changed by hand is settled: Check stops asking about it.
                  if (row.id) check?.settle(row.id);
                  onChange(updateIngredient(draft, pi, ii, patch));
                }}
                onMove={(toPi) => onChange(moveIngredient(draft, pi, ii, toPi))}
              />
            )}
          />
        </EmptyBoundary>
      </Card>
    </div>
  );
}
