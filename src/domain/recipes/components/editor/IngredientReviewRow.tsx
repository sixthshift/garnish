import { useCallback, useState } from "react";
import type { IngredientReview } from "../../draft";
import type { IngredientDefinitionRow, Unit } from "../../reference";
import { asText, IngredientReviewFields, NO_UNIT, withoutUnit } from "./IngredientReviewFields";
import { useDefinitionSuggestions } from "./useDefinitionSuggestions";

/** The words of a definition phrase worth searching on their own: "caster sugar, sifted" → caster, sugar, sifted. Pure. */
export function definitionSearchWords(text: string): string[] {
  const words = text
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((word) => word.length >= 3);
  return [...new Set(words)];
}

/**
 * The definitions a picker's text suggests. Empty text lists every definition, so a picker
 * can be browsed; text lists the definitions whose name contains it; and when the
 * page's whole phrase matches nothing, the definitions matching any of its words,
 * those matching the most first — "caster sugar, sifted" still offers "sugar".
 */
export async function suggestDefinitions(
  searchDefinitions: (q: string) => Promise<IngredientDefinitionRow[]>,
  text: string
): Promise<IngredientDefinitionRow[]> {
  const q = text.trim();
  const whole = await searchDefinitions(q);
  const words = definitionSearchWords(q);
  if (whole.length > 0 || words.length < 2) return whole;
  const hits = new Map<string, { definition: IngredientDefinitionRow; count: number }>();
  for (const rows of await Promise.all(words.map((word) => searchDefinitions(word)))) {
    for (const definition of rows) {
      const hit = hits.get(definition.id);
      if (hit) hit.count += 1;
      else hits.set(definition.id, { definition, count: 1 });
    }
  }
  return [...hits.values()].sort((a, b) => b.count - a.count || a.definition.name.localeCompare(b.definition.name)).map((hit) => hit.definition);
}

export type IngredientReviewRowProps = {
  row: IngredientReview;
  /** Label prefix for every control, e.g. "Line 2". */
  label: string;
  /** The units the editor loaded, filtered by the typed text. */
  unitMatches: (text: string) => readonly Unit[];
  /** Definition suggestions for "pick existing"; the editor passes `listDefinitions`. */
  searchDefinitions: (q: string) => Promise<IngredientDefinitionRow[]>;
  disabled?: boolean;
  onChange: (row: IngredientReview) => void;
};

export function IngredientReviewRow({ row, label, unitMatches, searchDefinitions, disabled, onChange }: IngredientReviewRowProps) {
  // Each picker starts from what the row holds: the chosen row's name, the name to create, or the page's word.
  const [unitQuery, setUnitQuery] = useState(choiceText(row.unit, row.unitText));
  const [definitionQuery, setDefinitionQuery] = useState(choiceText(row.definition, row.definitionText));
  const [definitionFocused, setDefinitionFocused] = useState(false);
  const suggest = useCallback((query: string) => suggestDefinitions(searchDefinitions, query), [searchDefinitions]);
  const definitionRows = useDefinitionSuggestions(definitionFocused ? definitionQuery : null, suggest);

  const units = unitMatches(unitQuery);

  return (
    <IngredientReviewFields
      row={row}
      label={label}
      unitQuery={unitQuery}
      definitionQuery={definitionQuery}
      disabled={disabled}
      unitOptions={units.map((unit) => ({ value: unit.id, label: unit.name, hint: unit.abbreviation || undefined }))}
      definitionOptions={definitionRows.map((definition) => ({ value: definition.id, label: definition.name }))}
      onUnitQuery={setUnitQuery}
      onDefinitionQuery={setDefinitionQuery}
      onDefinitionFocus={() => setDefinitionFocused(true)}
      onDefinitionBlur={() => setDefinitionFocused(false)}
      onPickUnit={(option) => {
        if (option.value === NO_UNIT.value) {
          setUnitQuery("");
          onChange(withoutUnit(row));
          return;
        }
        const unit = units.find((candidate) => candidate.id === option.value);
        if (!unit) return;
        setUnitQuery(unit.name);
        onChange({ ...row, unit: { kind: "existing", row: unit } });
      }}
      onPickDefinition={(option) => {
        const definition = definitionRows.find((candidate) => candidate.id === option.value);
        if (!definition) return;
        setDefinitionQuery(definition.name);
        onChange({ ...row, definition: { kind: "existing", row: definition } });
      }}
      onLeaveAsText={() => {
        setDefinitionQuery("");
        onChange(asText(row));
      }}
      onChange={onChange}
    />
  );
}

/** What a picker shows for a slot: the chosen row's name, the name to create, or the parser's text. Pure. */
function choiceText(choice: IngredientReview["unit"] | IngredientReview["definition"], text: string): string {
  if (choice.kind === "existing") return choice.row.name;
  return choice.kind === "create" ? choice.name : text;
}
