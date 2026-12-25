import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { TagChip } from "@sixthshift/design-system/tag-chip";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import type { DefinitionLink } from "../../../../../domain/library/library";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import type { Aisle, DefinitionPack, IngredientDefinitionRow, Unit } from "../../../../../domain/recipes/reference";
import { CheckInField } from "../definition/CheckInField";
import { DefinitionLibraryLink } from "../definition/DefinitionLibraryLink";
import { DefinitionPicture } from "../definition/DefinitionPicture";
import { useDefinitionUsage } from "../definition/useDefinitionUsage";
import { conversionsText, packsText, parseAliasList } from "./definitionGrid";

/** The Select's value for "no aisle": an option's value cannot be null. */
export const NO_AISLE = "none";

/** Every aisle as the Select offers it, "No aisle" first. Pure. */
export function aisleOptions(aisles: readonly Aisle[]): { value: string; label: string }[] {
  return [{ value: NO_AISLE, label: "No aisle" }, ...aisles.map((aisle) => ({ value: aisle.id, label: aisle.name }))];
}

export type DefinitionDetailsProps = {
  definition: IngredientDefinitionRow;
  aisles: readonly Aisle[];
  units: readonly Unit[];
  /** This definition's sizes. */
  packs: readonly DefinitionPack[];
  /** The household's link to the library for this definition, if it made one. */
  link?: DefinitionLink;
  /** Every recipe, to name the one this definition is made by. */
  recipes: readonly RecipeSummary[];
  /** How many recipes use it, from the page's loader, shown before the list arrives. */
  usage: number;
  /** Save these fields of the definition at once, as the grid's cells do. */
  onPatch: (patch: Partial<Pick<IngredientDefinitionRow, "aliases" | "aisleId" | "checkIn" | "lastGotAt">>) => void;
  onClose: () => void;
  /** Open the full editor (the sheet), for the sizes, conversions, plural and recipe. */
  onEdit: () => void;
  onMerge: () => void;
  onDelete: () => void;
};

/**
 * A desktop's definition details pane, beside the definitions grid:
 * what a definition is called, where it shops and what uses it, at a glance, with
 * the quick fields (aliases, aisle, check-in) changed in place. The rarer ones
 * (sizes, conversions, plural, made by a recipe) are shown here and changed in
 * the sheet, which already edits them well, rather than built twice.
 */
export function DefinitionDetails({
  definition,
  aisles,
  units,
  packs,
  link,
  recipes,
  usage,
  onPatch,
  onClose,
  onEdit,
  onMerge,
  onDelete,
}: DefinitionDetailsProps) {
  const [adding, setAdding] = useState<string | null>(null);
  const using = useDefinitionUsage(definition.id);
  // A half-typed alias belongs to the definition it was typed on.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset when the pane moves to another definition.
  useEffect(() => setAdding(null), [definition.id]);

  const addAlias = (text: string) => {
    const next = parseAliasList([...definition.aliases, text].join(","));
    if (next.length !== definition.aliases.length) onPatch({ aliases: next });
    setAdding(null);
  };

  const madeBy = definition.recipeId === null ? null : (recipes.find((recipe) => recipe.id === definition.recipeId) ?? null);
  const sizes = packsText(packs, units);
  const conversions = conversionsText(definition.conversions, units);
  const count = using?.length ?? usage;

  return (
    <Card variant="elevated" className="flex flex-col gap-5" role="region" aria-labelledby="definition-details" data-testid="definition-details">
      <div className="flex items-start gap-2">
        <h2 id="definition-details" className="min-w-0 flex-1 text-xl font-semibold text-fg-strong wrap-anywhere">
          {definition.name}
        </h2>
        <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={onClose} aria-label="Close the details">
          ×
        </Button>
      </div>

      <DefinitionPicture key={definition.id} definition={definition} />

      <Field label="Also called">
        <div className="flex flex-wrap items-center gap-1.5" data-testid="definition-aliases">
          {definition.aliases.map((alias) => (
            <TagChip key={alias} tag={alias} onRemove={() => onPatch({ aliases: definition.aliases.filter((other) => other !== alias) })} />
          ))}
          {adding === null ? (
            <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={() => setAdding("")}>
              Add a name
            </Button>
          ) : (
            <TextInput
              autoFocus
              className="w-44"
              aria-label="New name"
              value={adding}
              onChange={(event) => setAdding(event.target.value)}
              onBlur={() => (adding.trim() === "" ? setAdding(null) : addAlias(adding))}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addAlias(adding);
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  setAdding(null);
                }
              }}
            />
          )}
        </div>
      </Field>

      <Field label="Aisle">
        <Select
          aria-label="Aisle"
          options={aisleOptions(aisles)}
          value={definition.aisleId ?? NO_AISLE}
          onValueChange={(value) => onPatch({ aisleId: value === NO_AISLE ? null : value })}
        />
      </Field>

      <Field label="Check in after">
        <CheckInField definition={definition} onChange={(checkIn) => onPatch({ checkIn })} onGot={() => onPatch({ lastGotAt: new Date().toISOString() })} />
      </Field>

      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <Fact term="Plural">{definition.pluralName ?? "—"}</Fact>
        <Fact term="Sold in">{sizes === "" ? "—" : sizes}</Fact>
        <Fact term="Converts">{conversions === "" ? "—" : conversions}</Fact>
        <Fact term="Library">
          <DefinitionLibraryLink definition={definition} link={link} />
        </Fact>
        <Fact term="Made by">
          {madeBy === null ? (
            "—"
          ) : (
            <Link to="/recipes/$slug" params={{ slug: madeBy.slug }} className="underline">
              {madeBy.name}
            </Link>
          )}
        </Fact>
      </dl>
      <div>
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={onEdit}>
          Edit all fields
        </Button>
      </div>

      <Field label={count === 1 ? "Used in 1 recipe" : `Used in ${count} recipes`}>
        {using === null ? (
          <Muted as="p" className="text-sm">
            Looking…
          </Muted>
        ) : using.length === 0 ? (
          <Muted as="p" className="text-sm">
            No recipe uses it.
          </Muted>
        ) : (
          <ul className="flex flex-col gap-1 text-sm" data-testid="definition-used-in">
            {using.map((recipe) => (
              <li key={recipe.id}>
                <Link to="/recipes/$slug" params={{ slug: recipe.slug }} className="hover:underline">
                  {recipe.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Field>

      <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={onMerge}>
          Merge into…
        </Button>
        {/* Neutral: it opens the confirm, which carries the red (design-language rule 5). */}
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={onDelete}>
          Delete
        </Button>
      </div>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <SectionTitle as="h3">{label}</SectionTitle>
      {children}
    </div>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-fg-subtle">{term}</dt>
      <dd className="min-w-0 wrap-anywhere">{children}</dd>
    </>
  );
}
