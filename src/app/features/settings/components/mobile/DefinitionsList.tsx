import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { toast } from "@sixthshift/design-system/overlay";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Toggle } from "@sixthshift/design-system/toggle";
import { cn } from "@sixthshift/design-system/utils";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { type PointerEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DefinitionThumb } from "../../../../../components/DefinitionThumb";
import { Menu } from "../../../../../components/ui/Menu";
import { SwipeRow } from "../../../../../components/ui/SwipeRow";
import type { DefinitionLink } from "../../../../../domain/library/library";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import type { Aisle, DefinitionPack, IngredientDefinitionRow, Unit } from "../../../../../domain/recipes/reference";
import { useMutate } from "../../../../../lib/mutate";
import { checkInSummary } from "../definition/CheckInField";
import { NEW_DEFINITION, useDefinitionActions } from "../definition/useDefinitionActions";
import { usePendingDefinitions } from "../definition/usePendingDefinitions";
import { DefinitionSheet, type DefinitionSheetPatch } from "./DefinitionSheet";

/** The scrubber's letters, and `#` for a name that starts with anything else. */
export const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"] as const;

/** One line of the list: a letter's header or a definition. */
export type DefinitionListItem = { kind: "letter"; letter: string } | { kind: "definition"; letter: string; definition: IngredientDefinitionRow };

/** The letter a name is filed under: its first letter without an accent, or `#`. Pure. */
export function letterOf(name: string): string {
  const first = name.trim().normalize("NFD").charAt(0).toUpperCase();
  return first >= "A" && first <= "Z" ? first : "#";
}

/** Whether `definition` answers to `query` by its name, its plural or another name it goes by. Pure. */
export function definitionMatches(definition: IngredientDefinitionRow, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q === "") return true;
  return [definition.name, definition.pluralName ?? "", ...definition.aliases].some((name) => name.toLowerCase().includes(q));
}

/** The definitions filed by letter, A to Z then `#`, each letter's header before its definitions. Pure. */
export function definitionListItems(definitions: readonly IngredientDefinitionRow[]): DefinitionListItem[] {
  const filed = definitions
    .map((definition) => ({ definition, letter: letterOf(definition.name) }))
    .sort(
      (a, b) =>
        LETTERS.indexOf(a.letter as (typeof LETTERS)[number]) - LETTERS.indexOf(b.letter as (typeof LETTERS)[number]) ||
        a.definition.name.localeCompare(b.definition.name, "en-AU", { sensitivity: "base" })
    );
  const items: DefinitionListItem[] = [];
  for (const { definition, letter } of filed) {
    if (items.at(-1)?.letter !== letter) items.push({ kind: "letter", letter });
    items.push({ kind: "definition", letter, definition });
  }
  return items;
}

const LETTER_HEIGHT = 34;
const DEFINITION_HEIGHT = 64;

export type DefinitionsListProps = {
  definitions: readonly IngredientDefinitionRow[];
  usage: Readonly<Record<string, number>>;
  packs?: readonly DefinitionPack[];
  /** The household's links to the library. */
  links?: readonly DefinitionLink[];
  aisles: readonly Aisle[];
  units: readonly Unit[];
  recipes: readonly RecipeSummary[];
};

/**
 * Settings › Ingredients on a phone (the mockup's `mDefinitions`):
 * the search held at the top, the definitions filed by letter under headers that
 * stay put while their letter is on screen, and an alphabet down the right
 * edge that jumps to a letter at a tap or as a thumb slides down it. A row
 * dragged left deletes (through the same confirm as its ⋯ menu's Delete); a
 * tap opens the definition in a sheet. Hundreds of definitions, so only those near the
 * screen are drawn; the letter held at the top is
 * drawn once, over the list, for the row it is on, since a drawn row is
 * placed by the virtual list and cannot stick by itself.
 */
export function DefinitionsList({ definitions, usage, packs = [], links = [], aisles, units, recipes }: DefinitionsListProps) {
  const _mutate = useMutate();
  const [query, setQuery] = useState("");
  const [checkedInOnly, setCheckedInOnly] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const actions = useDefinitionActions({ definitions, packs, links, aisles, units, recipes });
  // A tap's change shows at once, before the reload brings it back saved.
  const { shown: withPending, save: saveDefinition } = usePendingDefinitions(definitions);
  const shown = useMemo(() => withPending.filter((definition) => !checkedInOnly || definition.checkIn !== null), [withPending, checkedInOnly]);
  const items = useMemo(() => definitionListItems(shown.filter((definition) => definitionMatches(definition, query))), [shown, query]);
  const firstOf = useMemo(() => {
    const at = new Map<string, number>();
    items.forEach((item, index) => {
      if (item.kind === "letter") at.set(item.letter, index);
    });
    return at;
  }, [items]);
  const open = openId === null ? null : (shown.find((definition) => definition.id === openId) ?? null);
  const aisleName = (id: string | null) => aisles.find((aisle) => aisle.id === id)?.name ?? null;

  // The list scrolls with the page; it starts below the header, and a jump lands below the held search.
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const [barHeight, setBarHeight] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      setScrollMargin((list.current?.getBoundingClientRect().top ?? 0) + window.scrollY);
      setBarHeight(bar.current?.offsetHeight ?? 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: (index) => (items[index]?.kind === "letter" ? LETTER_HEIGHT : DEFINITION_HEIGHT),
    // A drawn row is never 0px tall; one that measures so has no layout yet (a test's DOM).
    measureElement: (element) => element.getBoundingClientRect().height || (element.getAttribute("data-kind") === "letter" ? LETTER_HEIGHT : DEFINITION_HEIGHT),
    overscan: 10,
    scrollMargin,
    scrollPaddingStart: barHeight,
    initialRect: { width: 0, height: 800 },
    getItemKey: (index) => {
      const item = items[index];
      return item === undefined ? index : item.kind === "letter" ? `letter-${item.letter}` : item.definition.id;
    },
  });
  const drawn = virtualizer.getVirtualItems();

  // The letter of the first row under the held search, shown over the list
  // once its own header has gone up under the search.
  const top = (typeof window === "undefined" ? 0 : window.scrollY) + barHeight;
  const under = drawn.find((row) => row.end > top);
  const held = under !== undefined && under.start < top - 1 ? items[under.index]?.letter : undefined;

  const jump = (letter: string) => {
    const index = firstOf.get(letter);
    if (index !== undefined) virtualizer.scrollToIndex(index, { align: "start" });
  };

  const save = (definition: IngredientDefinitionRow, patch: DefinitionSheetPatch) =>
    saveDefinition(definition, patch, () => {
      if (patch.aisleId !== undefined) toast({ intent: "success", title: `${definition.name}: ${aisleName(patch.aisleId) ?? "no aisle"}` });
    });

  return (
    <div className="flex flex-col" data-testid="definitions-list">
      <div className="flex items-center gap-2 pb-2">
        <Heading as="h1" className="flex-1">
          Ingredients
        </Heading>
        <Toggle type="button" variant="outline" intent="neutral" size="sm" pressed={checkedInOnly} onPressedChange={setCheckedInOnly}>
          Check-ins
        </Toggle>
        <Button type="button" variant="solid" intent="brand" size="sm" aria-label="Add ingredient" onClick={() => actions.edit(NEW_DEFINITION)}>
          <span aria-hidden="true">+</span> Add
        </Button>
      </div>

      <div ref={bar} className="sticky top-0 z-content-sticky -mx-4 bg-bg-subtle px-4 pt-1.5 pb-2">
        <SearchInput
          aria-label="Search ingredients"
          placeholder="Search ingredients and their other names"
          clearLabel="Clear search"
          value={query}
          onValueChange={setQuery}
        />
        {held !== undefined && (
          <div aria-hidden="true" className="absolute inset-x-0 top-full bg-bg-subtle px-5 pt-2 pb-1 text-sm font-bold text-fg-brand" data-held-letter>
            {held}
          </div>
        )}
      </div>

      <Muted as="p" className="py-1 text-xs" data-table-count>
        {shown.length === items.filter((item) => item.kind === "definition").length
          ? `${shown.length} ingredients`
          : `${items.filter((item) => item.kind === "definition").length} of ${shown.length} ingredients`}
      </Muted>

      {items.length === 0 ? (
        <Muted as="p" className="py-6 text-center">
          {query.trim() === "" ? "No ingredients yet." : `No ingredient goes by “${query.trim()}”.`}
        </Muted>
      ) : (
        <ul ref={list} className="relative mr-4" style={{ height: virtualizer.getTotalSize() }} aria-label="Ingredients">
          {drawn.map((row) => {
            const item = items[row.index];
            if (item === undefined) return null;
            return (
              <li
                key={row.key}
                ref={virtualizer.measureElement}
                data-index={row.index}
                data-kind={item.kind}
                className="absolute inset-x-0 top-0"
                style={{ transform: `translateY(${row.start - scrollMargin}px)` }}
              >
                {item.kind === "letter" ? (
                  <h2 className="px-1 pt-3 pb-1 text-sm font-bold text-fg-brand" data-letter={item.letter}>
                    {item.letter}
                  </h2>
                ) : (
                  <DefinitionLine
                    definition={item.definition}
                    aisle={aisleName(item.definition.aisleId)}
                    onOpen={() => setOpenId(item.definition.id)}
                    onMerge={() => actions.merge(item.definition)}
                    onDelete={() => actions.askDelete([item.definition])}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Scrubber present={new Set(firstOf.keys())} onLetter={jump} />

      {open !== null && (
        <DefinitionSheet
          definition={open}
          link={links.find((link) => link.definitionId === open.id)}
          aisles={aisles}
          usage={usage[open.id] ?? 0}
          onPatch={(patch) => void save(open, patch)}
          onClose={() => setOpenId(null)}
          onEditAll={() => {
            setOpenId(null);
            actions.edit(open);
          }}
          onMerge={() => {
            setOpenId(null);
            actions.merge(open);
          }}
          onDelete={() => {
            setOpenId(null);
            actions.askDelete([open]);
          }}
        />
      )}
      {actions.dialogs}
    </div>
  );
}

/**
 * One definition: its name, the other names it goes by and its aisle, opening the
 * sheet at a tap. Dragged left it deletes, a shortcut for the ⋯ menu's
 * Delete, which asks first either way.
 */
function DefinitionLine({
  definition,
  aisle,
  onOpen,
  onMerge,
  onDelete,
}: {
  definition: IngredientDefinitionRow;
  aisle: string | null;
  onOpen: () => void;
  onMerge: () => void;
  onDelete: () => void;
}) {
  const aliases = definition.aliases.join(", ");
  const checkIn = checkInSummary(definition, new Date());
  return (
    <SwipeRow left={{ label: "Delete", tone: "stop", onSwipe: onDelete }} className="border-b border-border-subtle">
      <div className="flex items-center gap-1 bg-bg-subtle">
        <button type="button" onClick={onOpen} className="flex min-h-16 min-w-0 flex-1 items-center gap-2.5 py-2 pl-1 text-left">
          <DefinitionThumb image={definition.image} gap className="size-11" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-medium text-fg-strong">{definition.name}</span>
            <span className="truncate text-sm text-fg-subtle">
              {checkIn !== "" && <span className="text-fg-normal">{checkIn}</span>}
              {checkIn !== "" && aliases !== "" && " · "}
              {aliases !== "" ? aliases : checkIn === "" && "—"}
            </span>
          </span>
          {aisle !== null && (
            <Badge variant="outline" intent="neutral" className="shrink-0">
              {aisle}
            </Badge>
          )}
        </button>
        <Menu label={`Actions for ${definition.name}`} iconOnly className="shrink-0">
          <Menu.Item onSelect={onMerge}>Merge into…</Menu.Item>
          <Menu.Item onSelect={onDelete}>Delete</Menu.Item>
        </Menu>
      </div>
    </SwipeRow>
  );
}

/**
 * The alphabet down the right edge: a tap on a letter jumps to it, and a
 * thumb pressed on the strip and slid down it jumps as it passes each one, as
 * a phone's contacts do. A letter with no definitions is greyed and passed over.
 */
function Scrubber({ present, onLetter }: { present: ReadonlySet<string>; onLetter: (letter: string) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const letters = LETTERS.filter((letter) => letter !== "#" || present.has("#"));

  const at = (event: PointerEvent<HTMLElement>) => {
    const box = strip.current?.getBoundingClientRect();
    if (!box || box.height === 0) return;
    const letter = letters[Math.min(letters.length - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * letters.length)))];
    if (letter === undefined || letter === last.current || !present.has(letter)) return;
    last.current = letter;
    onLetter(letter);
  };

  return (
    <nav
      aria-label="Jump to a letter"
      className="fixed top-1/2 right-0.5 z-content-sticky -translate-y-1/2"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse") return;
        last.current = null;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        at(event);
      }}
      onPointerMove={(event) => event.buttons !== 0 && event.pointerType !== "mouse" && at(event)}
      onPointerUp={() => (last.current = null)}
    >
      <div ref={strip} className="flex touch-none flex-col items-center select-none">
        {letters.map((letter) => {
          const has = present.has(letter);
          return (
            <button
              key={letter}
              type="button"
              disabled={!has}
              aria-label={`Jump to ${letter}`}
              className={cn("px-1.5 text-[10px] leading-[1.35] font-bold", has ? "text-fg-brand" : "text-fg-subtle opacity-40")}
              onClick={() => onLetter(letter)}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
