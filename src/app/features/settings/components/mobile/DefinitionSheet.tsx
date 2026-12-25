import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { TagChip } from "@sixthshift/design-system/tag-chip";
import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { Modal, ModalBody, ModalHeader } from "../../../../../components/ui/Modal";
import type { DefinitionLink } from "../../../../../domain/library/library";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import type { Aisle, IngredientDefinitionRow } from "../../../../../domain/recipes/reference";
import { recipeImageUrl } from "../../../../../lib/images";
import { CheckInField } from "../definition/CheckInField";
import { DefinitionLibraryLink } from "../definition/DefinitionLibraryLink";
import { DefinitionPicture } from "../definition/DefinitionPicture";
import { useDefinitionUsage } from "../definition/useDefinitionUsage";

/** What a tap in the sheet saves at once. */
export type DefinitionSheetPatch = Partial<Pick<IngredientDefinitionRow, "aliases" | "aisleId" | "checkIn" | "lastGotAt">>;

export type DefinitionSheetProps = {
  definition: IngredientDefinitionRow;
  /** The household's link to the library for this definition, if it made one. */
  link?: DefinitionLink;
  aisles: readonly Aisle[];
  /** How many recipes use it, from the page's loader, shown until the list arrives. */
  usage: number;
  onPatch: (patch: DefinitionSheetPatch) => void;
  onClose: () => void;
  /** The full editor, for the plural, sizes, conversions and the recipe that makes it. */
  onEditAll: () => void;
  onMerge: () => void;
  onDelete: () => void;
};

/** `aliases` with `name` added, unless it is blank or one of them already, in any case. Pure. */
export function withAlias(aliases: readonly string[], name: string): string[] {
  const added = name.trim();
  if (added === "" || aliases.some((alias) => alias.toLowerCase() === added.toLowerCase())) return [...aliases];
  return [...aliases, added];
}

/**
 * A definition on a phone (the mockup's definition sheet): what it
 * is also called, as chips that come off with their × and a name to add; its
 * aisle, a chip grid that saves on a tap; its check-in; the recipes that use it as photos;
 * and Merge and Delete. The rarer fields stay in the full editor, one press
 * away, rather than built twice.
 */
export function DefinitionSheet({ definition, link, aisles, usage, onPatch, onClose, onEditAll, onMerge, onDelete }: DefinitionSheetProps) {
  const [adding, setAdding] = useState<string | null>(null);
  const using = useDefinitionUsage(definition.id);

  const addAlias = (name: string) => {
    const next = withAlias(definition.aliases, name);
    if (next.length !== definition.aliases.length) onPatch({ aliases: next });
    setAdding(null);
  };
  const count = using?.length ?? usage;
  const aisleChoices = [{ id: null, name: "No aisle" }, ...aisles.map((aisle) => ({ id: aisle.id as string | null, name: aisle.name }))];

  return (
    <Modal size="md" closable onOpenChange={(open) => !open && onClose()}>
      <ModalHeader>{definition.name}</ModalHeader>
      <ModalBody className="flex flex-col gap-5">
        <DefinitionPicture definition={definition} />

        <Field label="Also called">
          <div className="flex flex-wrap items-center gap-1.5" data-testid="definition-aliases">
            {definition.aliases.map((alias) => (
              <TagChip key={alias} tag={alias} size="md" onRemove={() => onPatch({ aliases: definition.aliases.filter((other) => other !== alias) })} />
            ))}
            {adding === null ? (
              <Button type="button" variant="outline" intent="neutral" size="sm" className="rounded-full border-dashed" onClick={() => setAdding("")}>
                + Add a name
              </Button>
            ) : (
              <TextInput
                autoFocus
                className="w-48"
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
                    event.stopPropagation();
                    setAdding(null);
                  }
                }}
              />
            )}
          </div>
        </Field>

        <Field label="Aisle">
          {/* A tap saves: the shop walk is the reason a definition has an aisle, and choosing one is the sheet's commonest job. */}
          <fieldset className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0" aria-label="Aisle">
            {aisleChoices.map((aisle) => {
              const on = aisle.id === definition.aisleId;
              return (
                <button
                  key={aisle.id ?? "none"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => !on && onPatch({ aisleId: aisle.id })}
                  className={cn(
                    "min-h-9 rounded-full border px-3 text-sm",
                    on ? "border-transparent bg-bg-strong font-medium text-fg-on-strong" : "border-border-normal text-fg-normal hover:bg-bg-normal-hovered"
                  )}
                >
                  {aisle.name}
                </button>
              );
            })}
          </fieldset>
        </Field>

        <Field label="Check in after">
          <CheckInField definition={definition} onChange={(checkIn) => onPatch({ checkIn })} onGot={() => onPatch({ lastGotAt: new Date().toISOString() })} />
        </Field>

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
            <ul className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1" data-testid="definition-used-in">
              {using.map((recipe) => (
                <li key={recipe.id} className="shrink-0 snap-start">
                  <UsedInCard recipe={recipe} />
                </li>
              ))}
            </ul>
          )}
        </Field>

        <Field label="In the library">
          <p className="text-sm">
            <DefinitionLibraryLink definition={definition} link={link} />
          </p>
        </Field>

        <div className="flex flex-col gap-2">
          <Button type="button" variant="outline" intent="neutral" size="lg" onClick={onEditAll}>
            Edit all fields
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" intent="neutral" size="lg" className="flex-1" onClick={onMerge}>
              Merge into…
            </Button>
            {/* Neutral: it opens the confirm, which carries the red (design-language rule 5). */}
            <Button type="button" variant="outline" intent="neutral" size="lg" className="flex-1" onClick={onDelete}>
              Delete
            </Button>
          </div>
        </div>
      </ModalBody>
    </Modal>
  );
}

/** A recipe that uses the definition: its photo with its name over it, to the recipe's page. */
function UsedInCard({ recipe }: { recipe: RecipeSummary }) {
  const photo = recipeImageUrl(recipe.image);
  return (
    <Link
      to="/recipes/$slug"
      params={{ slug: recipe.slug }}
      className="relative flex h-28 w-24 flex-col justify-end overflow-hidden rounded-xl bg-bg-subtle-pressed"
      data-testid="used-in-card"
    >
      {photo !== null && <img src={photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
      <span
        className={cn(
          "relative line-clamp-3 p-2 text-xs leading-tight font-semibold",
          photo !== null ? "bg-gradient-to-t from-black/70 to-transparent pt-6 text-white" : "text-fg-strong"
        )}
      >
        {recipe.name}
      </span>
    </Link>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <SectionTitle as="h3">{label}</SectionTitle>
      {children}
    </div>
  );
}
