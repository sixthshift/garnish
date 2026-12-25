import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { useEffect, useState } from "react";
import { isFoodEntry, type NamedDefinition } from "../../../../../domain/library/library";
import { picker } from "../../../../../lib/ui/picker";
import { entryLabel, entryOfChoice, type LinkChoice, settled } from "./definitionLink";
import { useLibrary } from "./useLibrary";

/** How many entries the picker offers for what is typed. */
const SHOWN = 12;

/**
 * The definition sheet's "In the library": the entry the
 * definition is about, found by its names unless the household has said otherwise.
 * Picking another entry links the definition to it; clearing the field keeps it out
 * of the library; "Match by its names" takes the household's word back.
 */
export function LibraryField({
  definition,
  choice,
  busy,
  onChange,
}: {
  definition: NamedDefinition;
  choice: LinkChoice;
  busy: boolean;
  onChange: (choice: LinkChoice) => void;
}) {
  const library = useLibrary();
  const current = library && entryOfChoice(library, definition, choice);
  const shown = library && current ? entryLabel(library, current) : "";
  const [text, setText] = useState(shown);
  // The field shows the choice once the library arrives, and again whenever the choice moves.
  useEffect(() => setText(shown), [shown]);

  if (!library)
    return (
      <FormField label="In the library">
        <Muted as="p" className="text-sm">
          Opening the library…
        </Muted>
      </FormField>
    );

  const byNames = library.entryOf(definition);
  const choose = (next: LinkChoice) => onChange(settled(next, byNames));
  const found = text.trim() === "" || text === shown ? [] : library.search(text).filter(isFoodEntry).slice(0, SHOWN);
  const description =
    choice.by === "entry"
      ? "Linked by hand."
      : choice.by === "none"
        ? "Kept out of the library by hand."
        : byNames
          ? "Found by its name. Pick another entry to correct it, or clear it to keep the ingredient out."
          : "None of its names is in the library. Pick the entry it is.";

  return (
    <FormField label="In the library" description={description}>
      <div className="flex flex-col items-start gap-1">
        <SearchInput
          value={text}
          disabled={busy}
          aria-label="In the library"
          placeholder="Not in the library"
          onValueChange={(next) => {
            setText(next);
            if (next.trim() === "") choose({ by: "none" });
          }}
          {...picker({
            options: found.map((entry) => ({ value: entry.slug, label: entryLabel(library, entry) })),
            text,
            label: "Library entries",
            onSelect: (option) => choose({ by: "entry", entry: option.value }),
          })}
        />
        {choice.by !== "names" && (
          <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={busy} onClick={() => onChange({ by: "names" })}>
            Match by its names{byNames ? ` (${entryLabel(library, byNames)})` : ""}
          </Button>
        )}
      </div>
    </FormField>
  );
}
