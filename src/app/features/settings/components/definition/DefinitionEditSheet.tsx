import { FormField } from "@sixthshift/design-system/form-field";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { useState } from "react";
import { SaveFooter } from "../../../../../components/ui/EditSheet";
import { Sheet } from "../../../../../components/ui/Sheet";
import type { IngredientDefinition } from "../../../../../db/models/ingredientDefinition/repo";
import type { Unit } from "../../../../../db/models/unit/repo";
import type { Aisle, DefinitionConversionInput, DefinitionPack, DefinitionPackInput } from "../../../../../domain/recipes/reference";
import { picker } from "../../../../../lib/ui/picker";
import { ConversionRows } from "./ConversionRows";
import {
  aliasesText,
  type ConversionDraft,
  conversionDraft,
  type PackDraft,
  packDraft,
  parseAliases,
  parseConversions,
  parsePacks,
} from "./definitionEditDraft";
import { type LinkChoice, sameChoice } from "./definitionLink";
import { LibraryField } from "./LibraryField";
import { PackRows } from "./PackRows";

/** A recipe as the "Made by a recipe" Combobox offers it. */
export type RecipeOption = { id: string; name: string };

/** What a save hands back: the repository's flat patch shape. */
export type DefinitionPatch = {
  id: string;
  name: string;
  pluralName: string | null;
  aliases: string[];
  aisleId: string | null;
  /** The recipe this definition is made by, or null for an ordinary definition. */
  recipeId: string | null;
  /** Replaces the definition's conversions wholesale. */
  conversions: DefinitionConversionInput[];
  /** Replaces the sizes the definition is sold in wholesale. */
  packs: DefinitionPackInput[];
  /** How the definition meets the library, when the sheet changed it. */
  library?: LinkChoice;
};

export type DefinitionEditSheetContentProps = {
  definition: IngredientDefinition;
  /** The sizes this definition is sold in, for "Sold in". */
  packs?: readonly DefinitionPack[];
  aisles: readonly Aisle[];
  /** Every unit, for the conversions editor's two Selects. Empty hides the editor. */
  units?: readonly Unit[];
  /** Every recipe, for "Made by a recipe". Empty hides the field. */
  recipes?: readonly RecipeOption[];
  /** How the definition meets the library now, for "In the library"; absent hides the field (only Settings › Ingredients shows it). */
  library?: LinkChoice;
  onSave: (patch: DefinitionPatch) => void;
  onCancel: () => void;
  /** Creates (or finds) an aisle by name, for the Combobox's "Create" row. */
  onCreateAisle: (name: string) => Promise<Aisle>;
  busy?: boolean;
};

export function DefinitionEditSheetContent({
  definition,
  packs = [],
  aisles,
  units = [],
  recipes = [],
  library,
  onSave,
  onCancel,
  onCreateAisle,
  busy = false,
}: DefinitionEditSheetContentProps) {
  const [name, setName] = useState(definition.name);
  const [pluralName, setPluralName] = useState(definition.pluralName ?? "");
  const [aliases, setAliases] = useState(() => aliasesText(definition.aliases));
  const [aisleId, setAisleId] = useState(definition.aisleId);
  const [conversions, setConversions] = useState<ConversionDraft[]>(() => definition.conversions.map(conversionDraft));
  const [sizes, setSizes] = useState<PackDraft[]>(() => packs.map(packDraft));
  const [aisleText, setAisleText] = useState(() => aisles.find((aisle) => aisle.id === definition.aisleId)?.name ?? "");
  const [recipeId, setRecipeId] = useState(definition.recipeId);
  const [link, setLink] = useState(library);
  const [recipeText, setRecipeText] = useState(() => recipes.find((recipe) => recipe.id === definition.recipeId)?.name ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed === "") {
      setError("Name is required.");
      return;
    }
    const parsed = parseConversions(conversions);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    const parsedSizes = parsePacks(sizes);
    if (parsedSizes.error) {
      setError(parsedSizes.error);
      return;
    }
    setError(null);
    onSave({
      id: definition.id,
      name: trimmed,
      pluralName: pluralName.trim() || null,
      aliases: parseAliases(aliases),
      aisleId,
      recipeId,
      conversions: parsed.conversions,
      packs: parsedSizes.packs,
      ...(library && link && !sameChoice(library, link) ? { library: link } : {}),
    });
  };

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">{sheetTitle(definition)}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <FormField label="Name" required feedback={error ? { message: error, intent: "danger" } : undefined}>
            <TextInput value={name} disabled={busy} onChange={(event) => setName(event.target.value)} />
          </FormField>
          <FormField label="Plural">
            <TextInput value={pluralName} disabled={busy} onChange={(event) => setPluralName(event.target.value)} />
          </FormField>
          <FormField label="Aisle" description="Type to pick one, or create a new one.">
            <SearchInput
              value={aisleText}
              disabled={busy}
              aria-label="Aisle"
              placeholder="None"
              onValueChange={(text) => {
                setAisleText(text);
                if (text.trim() === "") setAisleId(null);
              }}
              {...picker({
                options: aisles.map((aisle) => ({ value: aisle.id, label: aisle.name })),
                text: aisleText,
                label: "Aisle suggestions",
                onSelect: (option) => {
                  setAisleId(option.value);
                  setAisleText(option.label);
                },
                onCreate: (text) => {
                  void onCreateAisle(text).then((aisle) => {
                    setAisleId(aisle.id);
                    setAisleText(aisle.name);
                  });
                },
              })}
            />
          </FormField>
          {recipes.length > 0 && (
            <FormField label="Made by a recipe" description="This ingredient is the result of another recipe; leave it blank for an ordinary ingredient.">
              <SearchInput
                value={recipeText}
                disabled={busy}
                aria-label="Made by a recipe"
                placeholder="None"
                onValueChange={(text) => {
                  setRecipeText(text);
                  if (text.trim() === "") setRecipeId(null);
                }}
                {...picker({
                  options: recipes.map((recipe) => ({ value: recipe.id, label: recipe.name })),
                  text: recipeText,
                  label: "Recipe suggestions",
                  onSelect: (option) => {
                    setRecipeId(option.value);
                    setRecipeText(option.label);
                  },
                })}
              />
            </FormField>
          )}
          {link && <LibraryField definition={definition} choice={link} busy={busy} onChange={setLink} />}
          <FormField label="Aliases" description="One per line.">
            <Textarea value={aliases} disabled={busy} onChange={(event) => setAliases(event.target.value)} />
          </FormField>
          <PackRows packs={sizes} units={units} busy={busy} onChange={setSizes} />
          <ConversionRows conversions={conversions} units={units} busy={busy} onChange={setConversions} />
        </form>
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={submit} />
    </>
  );
}

export type DefinitionEditSheetProps = DefinitionEditSheetContentProps & { open: boolean };

/** "New definition" for a definition not saved yet (an empty id), "Edit aioli" otherwise. */
function sheetTitle(definition: IngredientDefinition): string {
  return definition.id === "" ? "New ingredient" : `Edit ${definition.name}`;
}

export function DefinitionEditSheet({ open, ...props }: DefinitionEditSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label={sheetTitle(props.definition)}>
      {/* Keyed on what it edits: the page stays usable behind a sheet, and another item pressed while it is open must start afresh, not keep this one's form. */}
      <DefinitionEditSheetContent key={props.definition.id} {...props} />
    </Sheet>
  );
}
