import { SearchInput } from "@sixthshift/design-system/search-input";
import { TagChip } from "@sixthshift/design-system/tag-chip";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";
import { addUnique, withoutId } from "../../../../lib/lists";
import { type PickerOption, picker } from "../../../../lib/ui/picker";
import type { IngredientDefinitionSummary } from "../../reference";

export type DefinitionFilterProps = {
  allDefinitions: readonly IngredientDefinitionSummary[];
  /** The definition ids filtered by. */
  definitions: readonly string[];
  onDefinitionsChange: (definitions: string[]) => void;
  /** The field's width; the chips under it wrap to whatever they are given. */
  inputClassName?: string;
};

/** "Made with": type a definition, pick it from the suggestions, and it becomes a chip that filters by it. The filter bar's and a desktop's filters column's. */
export function DefinitionFilter({ allDefinitions, definitions, onDefinitionsChange, inputClassName }: DefinitionFilterProps) {
  const [definitionText, setDefinitionText] = useState("");
  const definitionById = new Map(allDefinitions.map((definition) => [definition.id, definition]));
  const q = definitionText.trim().toLowerCase();
  const options: PickerOption[] = allDefinitions
    .filter((definition) => !definitions.includes(definition.id) && (q === "" || definition.name.toLowerCase().includes(q)))
    .map((definition) => ({ value: definition.id, label: definition.name }));

  return (
    <div className="flex flex-col gap-2">
      <SearchInput
        value={definitionText}
        onValueChange={setDefinitionText}
        aria-label="Filter by ingredient"
        placeholder="Filter by ingredient"
        className={cn(inputClassName)}
        {...picker({
          options,
          text: definitionText,
          label: "Ingredient filter suggestions",
          onSelect: (option) => {
            onDefinitionsChange(addUnique(definitions, option.value));
            setDefinitionText("");
          },
        })}
      />
      {definitions.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Ingredient filters">
          {definitions.map((id) => (
            <li key={id}>
              <TagChip tag={definitionById.get(id)?.name ?? id} onRemove={() => onDefinitionsChange(withoutId(definitions, id))} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
