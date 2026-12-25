import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Toggle } from "@sixthshift/design-system/toggle";
import { cn } from "@sixthshift/design-system/utils";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { updateDefinition } from "../../../../../api/rpc/ingredientDefinitions";
import { DefinitionThumb } from "../../../../../components/DefinitionThumb";
import { SortArrow } from "../../../../../components/ui/DataTable";
import { Menu } from "../../../../../components/ui/Menu";
import { useWindowTableRows } from "../../../../../components/ui/useWindowTableRows";
import type { DefinitionLink } from "../../../../../domain/library/library";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import { type Aisle, CHECK_IN_LABELS, CHECK_INS, type DefinitionPack, type IngredientDefinitionRow, type Unit } from "../../../../../domain/recipes/reference";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { type DataTableColumn, filterItems, headerChecked, nextSort, type SortState, sortItems, toggleAll, toggleKey } from "../../../../../lib/ui/dataTable";
import { checkInStatus } from "../definition/CheckInField";
import { NEW_DEFINITION, useDefinitionActions } from "../definition/useDefinitionActions";
import { usePendingDefinitions } from "../definition/usePendingDefinitions";
import { aisleOptions, DefinitionDetails, NO_AISLE } from "./DefinitionDetails";
import { conversionsText, FIELD_LABEL, type GridField, packsText, parseAliasList } from "./definitionGrid";

/** The fields a cell or the pane saves on their own. */

/** How long a row's click waits to see whether it is the first of a double-click. */
const DOUBLE_CLICK_MS = 250;

/** The cell being edited: which definition, which field. */
type Editing = { id: string; field: GridField } | null;

/**
 * A desktop's Settings › Ingredients: the definitions as a
 * spreadsheet the width of the page. A cell's double-click or Enter edits the
 * name, the aliases or the aisle in place and saves on Enter or leaving it (Esc
 * puts it back); ticked rows get a bar of what can be done to them all; a click
 * on a row opens its details beside the grid. The phone keeps its table and
 * sheet (DefinitionsTab).
 */
export function DefinitionsGrid({
  definitions,
  usage,
  packs = [],
  links = [],
  aisles,
  units,
  recipes,
}: {
  definitions: readonly IngredientDefinitionRow[];
  usage: Readonly<Record<string, number>>;
  packs?: readonly DefinitionPack[];
  /** The household's links to the library. */
  links?: readonly DefinitionLink[];
  aisles: readonly Aisle[];
  units: readonly Unit[];
  recipes: readonly RecipeSummary[];
}) {
  const mutate = useMutate();
  const [query, setQuery] = useState("");
  const [checkedInOnly, setCheckedInOnly] = useState(false);
  // The moment the grid was opened: what each definition's check-in is measured against.
  const [now] = useState(() => new Date());
  const [sort, setSort] = useState<SortState>({ key: "name", dir: "asc" });
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  // What a save has written but the loader has not brought back yet, so a cell shows its new value at once.
  const { shown, save } = usePendingDefinitions(definitions);
  // The cell to give focus back to once its field closes, so the keyboard stays where it was.
  const [refocus, setRefocus] = useState<string | null>(null);
  const openTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const actions = useDefinitionActions({
    definitions,
    packs,
    links,
    aisles,
    units,
    recipes,
    onDeleted: (ids) => {
      setSelected((keys) => keys.filter((key) => !ids.includes(key)));
      setOpenId((id) => (id !== null && ids.includes(id) ? null : id));
    },
  });

  const columns = useMemo(() => gridColumns(aisles, usage), [aisles, usage]);
  const visible = useMemo(
    () => sortItems(filterItems(checkedInOnly ? shown.filter((definition) => definition.checkIn !== null) : shown, columns, query), columns, sort),
    [shown, checkedInOnly, columns, query, sort]
  );
  const visibleKeys = visible.map((definition) => definition.id);
  const selectedDefinitions = shown.filter((definition) => selected.includes(definition.id));
  const open = openId === null ? null : (shown.find((definition) => definition.id === openId) ?? null);

  const setAisleOf = async (items: IngredientDefinitionRow[], aisleId: string | null) => {
    try {
      await mutate(() => Promise.all(items.map((definition) => updateDefinition({ data: { id: definition.id, aisleId } }))));
    } catch (error) {
      toastError("Could not set the aisle", error);
    }
  };

  const finish = (definition: IngredientDefinitionRow, field: GridField) => {
    setEditing(null);
    setRefocus(cellId(definition.id, field));
  };

  const commit = (definition: IngredientDefinitionRow, field: GridField, text: string) => {
    finish(definition, field);
    if (field === "name") {
      const name = text.trim();
      if (name === "") toastError("Could not save", new Error("An ingredient needs a name."));
      else if (name !== definition.name) void save(definition, { name });
    } else if (field === "aliases") {
      const aliases = parseAliasList(text);
      if (aliases.join("\n") !== definition.aliases.join("\n")) void save(definition, { aliases });
    }
  };

  useEffect(() => {
    if (refocus === null) return;
    document.querySelector<HTMLElement>(`[data-cell="${refocus}"]`)?.focus();
    setRefocus(null);
  }, [refocus]);

  // A virtual list over the page's own scroll, as every table's.
  const columnCount = 11;
  const {
    body,
    rows: rowsDrawn,
    measureElement,
    gapAbove,
    gapEnd,
    spacer,
  } = useWindowTableRows({
    count: visible.length,
    keyAt: (index) => visibleKeys[index] ?? index,
    columnCount,
  });

  const header = (key: string, label: string, className?: string) => {
    const sorted = sort?.key === key ? sort.dir : null;
    return (
      <th scope="col" className={cn(HEAD, className)} aria-sort={sorted === null ? "none" : sorted === "asc" ? "ascending" : "descending"}>
        <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => setSort(nextSort(sort, key))}>
          {label}
          <SortArrow direction={sorted} />
        </button>
      </th>
    );
  };

  return (
    // From xl the pane has a column of its own, held empty until a definition is chosen, so opening one never
    // reflows the grid under the pointer; narrower, it floats over the grid's right edge while open.
    <div className="grid items-start gap-6 desktop:xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-3" data-table="definition">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            className="w-72"
            value={query}
            onValueChange={setQuery}
            placeholder="Search ingredients"
            aria-label="Search ingredients"
            clearLabel="Clear search"
          />
          <Muted as="p" className="flex-1 text-sm" data-table-count>
            {visible.length === definitions.length ? `${definitions.length} ingredients` : `${visible.length} of ${definitions.length} ingredients`}
          </Muted>
          <Toggle type="button" variant="outline" intent="neutral" size="sm" pressed={checkedInOnly} onPressedChange={setCheckedInOnly}>
            Check-ins
          </Toggle>
          <Button type="button" variant="solid" intent="brand" size="sm" onClick={() => actions.edit(NEW_DEFINITION)}>
            Add ingredient
          </Button>
        </div>

        <Card variant="elevated" size="sm" className="min-w-0 p-0">
          <table className="w-full border-separate border-spacing-0 text-left text-sm" aria-rowcount={visible.length + 1}>
            <caption className="sr-only">ingredients</caption>
            <thead>
              <tr aria-rowindex={1}>
                <th scope="col" className={cn(HEAD, "w-10 rounded-tl-lg pl-4")}>
                  <Checkbox
                    aria-label={`Select all ${visible.length} ingredients`}
                    checked={headerChecked(selected, visibleKeys)}
                    onCheckedChange={() => setSelected(toggleAll(selected, visibleKeys))}
                  />
                </th>
                <th scope="col" className={cn(HEAD, "w-14")}>
                  <span className="sr-only">Picture</span>
                </th>
                {header("name", "Name")}
                {header("aliases", "Also called")}
                {header("aisle", "Aisle")}
                {header("checkIn", "Check in after")}
                <th scope="col" className={cn(HEAD, WIDE)}>
                  Plural
                </th>
                <th scope="col" className={cn(HEAD, WIDE)}>
                  Sold in
                </th>
                <th scope="col" className={cn(HEAD, WIDE)}>
                  Converts
                </th>
                {header("recipes", "Recipes", "w-px text-right")}
                <th scope="col" className={cn(HEAD, "w-12 rounded-tr-lg")}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody ref={body}>
              {rowsDrawn.flatMap((row, at) => {
                const definition = visible[row.index] as IngredientDefinitionRow;
                const editingHere = editing?.id === definition.id ? editing.field : null;
                const cell = (field: GridField, display: ReactNode, text: string) => (
                  <GridCell
                    definition={definition}
                    field={field}
                    display={display}
                    text={text}
                    editing={editingHere === field}
                    aisles={aisles}
                    onStart={() => setEditing({ id: definition.id, field })}
                    onCommit={(value) => commit(definition, field, value)}
                    onPick={(aisleId) => {
                      finish(definition, field);
                      if (aisleId !== definition.aisleId) void save(definition, { aisleId });
                    }}
                    onCancel={() => finish(definition, field)}
                  />
                );
                const aisle = aisles.find((candidate) => candidate.id === definition.aisleId)?.name ?? null;
                const status = checkInStatus(definition, now);
                const isOpen = definition.id === openId;
                const isSelected = selected.includes(definition.id);
                return [
                  spacer(gapAbove(at), `gap-${definition.id}`),
                  <tr
                    key={definition.id}
                    ref={measureElement}
                    data-index={row.index}
                    data-row={definition.id}
                    aria-rowindex={row.index + 2}
                    aria-selected={isOpen}
                    className={cn(
                      "group cursor-pointer [&>td]:border-t [&>td]:border-border-subtle",
                      isOpen || isSelected ? "bg-bg-brand-subtle" : "hover:bg-bg-subtle"
                    )}
                    // A click anywhere but the checkbox, a field being typed in and the ⋯ opens the details beside.
                    // A pointer's click waits out a double-click's second one, which edits the cell instead.
                    onClick={(event) => {
                      if ((event.target as Element).closest("[data-no-open]") !== null) return;
                      window.clearTimeout(openTimer.current);
                      if (event.detail > 1) return;
                      if (editing !== null && editing.id !== definition.id) setEditing(null);
                      if (event.detail === 0) setOpenId(definition.id);
                      else openTimer.current = window.setTimeout(() => setOpenId(definition.id), DOUBLE_CLICK_MS);
                    }}
                  >
                    <td className="w-10 py-1.5 pl-4" data-no-open>
                      <Checkbox
                        aria-label={`Select ${definition.name}`}
                        checked={isSelected}
                        onCheckedChange={() => setSelected(toggleKey(selected, definition.id))}
                      />
                    </td>
                    <td className="w-14 py-1 pl-2">
                      <DefinitionThumb image={definition.image} gap className="size-10" />
                    </td>
                    <td className="min-w-40 py-1 font-medium wrap-anywhere">{cell("name", definition.name, definition.name)}</td>
                    <td className="py-1 text-fg-subtle">
                      {/* Three lines at most, so one definition of many names does not fill the screen; the details have them all. */}
                      {cell("aliases", <span className="line-clamp-3">{definition.aliases.join(", ") || "—"}</span>, definition.aliases.join(", "))}
                    </td>
                    <td className="py-1 whitespace-nowrap">{cell("aisle", aisle ?? <Muted as="span">—</Muted>, aisle ?? "")}</td>
                    {/* Read here and set in the details, which a click on the row opens. */}
                    <td className="px-2 py-1.5 whitespace-nowrap" data-testid="definition-check-in-cell">
                      {definition.checkIn === null ? <Muted as="span">—</Muted> : CHECK_IN_LABELS[definition.checkIn]}
                      {status !== "" && <span className={status === "due" ? "font-medium text-fg-brand" : "text-fg-subtle"}>{` · ${status}`}</span>}
                    </td>
                    <td className={cn("px-2 py-1.5 text-fg-subtle", WIDE)}>{definition.pluralName ?? "—"}</td>
                    <td className={cn("px-2 py-1.5 text-fg-subtle", WIDE)}>
                      {packsText(
                        packs.filter((pack) => pack.definitionId === definition.id),
                        units
                      ) || "—"}
                    </td>
                    <td className={cn("px-2 py-1.5 text-fg-subtle", WIDE)}>{conversionsText(definition.conversions, units) || "—"}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{usage[definition.id] ?? 0}</td>
                    <td className="py-1 pr-3 text-right" data-no-open>
                      <Menu label={`Actions for ${definition.name}`} iconOnly className="inline-block">
                        <Menu.Item onSelect={() => setOpenId(definition.id)}>Details</Menu.Item>
                        <Menu.Item onSelect={() => actions.edit(definition)}>Edit all fields</Menu.Item>
                        <Menu.Item onSelect={() => actions.merge(definition)}>Merge</Menu.Item>
                        {/* Neutral, as the pane's and the bar's Delete: the confirm it opens carries the red (rule 5). */}
                        <Menu.Item onSelect={() => actions.askDelete([definition])}>Delete</Menu.Item>
                      </Menu>
                    </td>
                  </tr>,
                ];
              })}
              {spacer(gapEnd, "gap-end")}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={columnCount} className="p-4">
                    <Muted as="span">{definitions.length === 0 ? "No ingredients yet." : `No ingredients match “${query.trim()}”.`}</Muted>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </div>

      {open === null ? (
        <Card variant="elevated" className="sticky top-[calc(var(--top-bar)+1.5rem)] hidden desktop:xl:block" data-testid="definition-details-empty">
          <Muted as="p" className="text-sm">
            Click an ingredient to see what it is also called, its aisle and the recipes that use it.
          </Muted>
        </Card>
      ) : (
        <div className="fixed top-[calc(var(--top-bar)+1.5rem)] right-6 z-content-sticky max-h-[calc(100dvh-var(--top-bar)-3rem)] w-[380px] overflow-y-auto rounded-xl shadow-lg desktop:xl:sticky desktop:xl:right-auto desktop:xl:w-auto desktop:xl:shadow-none">
          <DefinitionDetails
            definition={open}
            aisles={aisles}
            units={units}
            packs={packs.filter((pack) => pack.definitionId === open.id)}
            link={links.find((link) => link.definitionId === open.id)}
            recipes={recipes}
            usage={usage[open.id] ?? 0}
            onPatch={(patch) => void save(open, patch)}
            onClose={() => setOpenId(null)}
            onEdit={() => actions.edit(open)}
            onMerge={() => actions.merge(open)}
            onDelete={() => actions.askDelete([open])}
          />
        </div>
      )}

      {selectedDefinitions.length > 0 && (
        <BulkBar
          count={selectedDefinitions.length}
          aisles={aisles}
          onSetAisle={(aisleId) => void setAisleOf(selectedDefinitions, aisleId)}
          onDelete={() => actions.askDelete(selectedDefinitions)}
          onClear={() => setSelected([])}
        />
      )}

      {actions.dialogs}
    </div>
  );
}

/** The header cells: quiet, and stuck under the top bar as the page scrolls past them. */
const HEAD = "sticky top-[var(--top-bar)] z-10 border-b border-border-normal bg-bg-normal px-2 py-2 text-sm font-medium whitespace-nowrap";

/** A column only a wide screen has room for. */
const WIDE = "hidden desktop:2xl:table-cell";

function cellId(id: string, field: GridField): string {
  return `${id}:${field}`;
}

/**
 * One editable cell. At rest a button the width of the cell: a click is the
 * row's (it opens the details), a double-click or Enter opens the field. The
 * name and the aliases edit as text, saved on Enter or on leaving the field;
 * the aisle is a Select, saved when one is picked. Esc puts it back.
 */
function GridCell({
  definition,
  field,
  display,
  text,
  editing,
  aisles,
  onStart,
  onCommit,
  onPick,
  onCancel,
}: {
  definition: IngredientDefinitionRow;
  field: GridField;
  display: ReactNode;
  text: string;
  editing: boolean;
  aisles: readonly Aisle[];
  onStart: () => void;
  onCommit: (text: string) => void;
  onPick: (aisleId: string | null) => void;
  onCancel: () => void;
}) {
  const label = `Edit ${FIELD_LABEL[field]}: ${definition.name}`;
  if (editing && field === "aisle") return <AisleField definition={definition} aisles={aisles} label={label} onPick={onPick} onCancel={onCancel} />;
  if (editing) return <TextField initial={text} label={label} onCommit={onCommit} onCancel={onCancel} />;
  return (
    <button
      type="button"
      className="block w-full cursor-text rounded px-2 py-1 text-left hover:shadow-[inset_0_0_0_1px_var(--border-normal)]"
      aria-label={label}
      data-cell={cellId(definition.id, field)}
      onDoubleClick={onStart}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        // Enter edits rather than clicking, which would open the details.
        event.preventDefault();
        onStart();
      }}
    >
      {display}
    </button>
  );
}

function TextField({ initial, label, onCommit, onCancel }: { initial: string; label: string; onCommit: (text: string) => void; onCancel: () => void }) {
  const [value, setValue] = useState(initial);
  // Enter and Esc each end the edit; the blur their unmounting can fire must not end it a second time.
  const done = useRef(false);
  const end = (then: () => void) => {
    if (done.current) return;
    done.current = true;
    then();
  };
  return (
    <div data-no-open>
      <TextInput
        autoFocus
        aria-label={label}
        value={value}
        className="h-8"
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => end(() => onCommit(value))}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === "Enter") {
            event.preventDefault();
            end(() => onCommit(value));
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            end(onCancel);
          }
        }}
      />
    </div>
  );
}

function AisleField({
  definition,
  aisles,
  label,
  onPick,
  onCancel,
}: {
  definition: IngredientDefinitionRow;
  aisles: readonly Aisle[];
  label: string;
  onPick: (aisleId: string | null) => void;
  onCancel: () => void;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    wrapper.current?.querySelector<HTMLElement>("button, [tabindex]")?.focus();
  }, []);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Esc that the Select did not take (its list closed) puts the cell back.
    <div
      ref={wrapper}
      data-no-open
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          onCancel();
        }
      }}
    >
      <Select
        aria-label={label}
        options={aisleOptions(aisles)}
        value={definition.aisleId ?? NO_AISLE}
        onValueChange={(value) => onPick(value === NO_AISLE ? null : value)}
      />
    </div>
  );
}

/**
 * What can be done to every ticked definition at once, floating over the foot of the
 * grid while any is ticked: give them an aisle, delete them, or untick them.
 */
function BulkBar({
  count,
  aisles,
  onSetAisle,
  onDelete,
  onClear,
}: {
  count: number;
  aisles: readonly Aisle[];
  onSetAisle: (aisleId: string | null) => void;
  onDelete: () => void;
  onClear: () => void;
}) {
  // The Select is an action, not a value: once an aisle is given it is drawn afresh, empty again.
  const [round, setRound] = useState(0);
  return (
    <section
      aria-label="Selected ingredients"
      className="fixed bottom-6 left-1/2 z-content-sticky flex -translate-x-1/2 items-center gap-2 rounded-xl border border-border-normal bg-bg-normal py-2 pr-2 pl-4 shadow-lg"
      data-testid="bulk-bar"
    >
      <span className="text-sm font-semibold whitespace-nowrap">{count} selected</span>
      <Select
        key={round}
        aria-label="Set aisle"
        className="w-44"
        placeholder="Set aisle…"
        options={aisleOptions(aisles)}
        onValueChange={(value) => {
          onSetAisle(value === NO_AISLE ? null : value);
          setRound((n) => n + 1);
        }}
      />
      <Button type="button" variant="outline" intent="neutral" size="sm" onClick={onDelete}>
        {`Delete ${count}`}
      </Button>
      <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={onClear}>
        Clear
      </Button>
    </section>
  );
}

/** What the grid sorts and searches on; the cells draw themselves. */
function gridColumns(aisles: readonly Aisle[], usage: Readonly<Record<string, number>>): DataTableColumn<IngredientDefinitionRow>[] {
  return [
    { key: "name", header: "Name", value: (definition) => definition.name, search: (definition) => [definition.name, definition.pluralName ?? ""].join(" ") },
    { key: "aliases", header: "Also called", value: (definition) => definition.aliases.join(", ") },
    { key: "aisle", header: "Aisle", value: (definition) => aisles.find((aisle) => aisle.id === definition.aisleId)?.name ?? null },
    // By length, shortest first; a definition with none sorts as any blank does.
    {
      key: "checkIn",
      header: "Check in after",
      value: (definition) => (definition.checkIn === null ? null : CHECK_INS.indexOf(definition.checkIn)),
      searchable: false,
    },
    { key: "recipes", header: "Recipes", value: (definition) => usage[definition.id] ?? 0, searchable: false },
  ];
}
