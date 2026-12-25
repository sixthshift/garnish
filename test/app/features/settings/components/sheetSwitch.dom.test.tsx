// A sheet leaves the page behind it usable, so another item can be pressed
// while one's sheet is open. Each edit sheet then shows the new item's values,
// not the first's: the shared rename sheet (Tags, Aisles), Units and Definitions.

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { expect, test } from "vitest";
import { DefinitionEditSheet } from "../../../../../src/app/features/settings/components/definition/DefinitionEditSheet";
import { UnitEditSheet } from "../../../../../src/app/features/settings/components/UnitEditSheet";
import { EditSheet } from "../../../../../src/components/ui/EditSheet";
import { EditNoteSheet } from "../../../../../src/domain/notebook/components/EditNoteSheet";
import type { Aisle, IngredientDefinitionRow, Unit } from "../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../helpers/dom";

const unit = (id: string, name: string): Unit => ({
  id,
  name,
  pluralName: null,
  abbreviation: "",
  useAbbreviation: false,
  fraction: true,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
});
const definition = (id: string, name: string): IngredientDefinitionRow => ({
  id,
  name,
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});

/** Two buttons standing for the page's rows, and the sheet for whichever was pressed last. */
function Page<T extends { id: string; name: string }>({ items, sheet }: { items: readonly T[]; sheet: (item: T) => ReactNode }) {
  const [editing, setEditing] = useState<T | null>(null);
  return (
    <>
      {items.map((item) => (
        <button key={item.id} type="button" onClick={() => setEditing(item)}>
          {`Edit ${item.name}`}
        </button>
      ))}
      {editing && sheet(editing)}
    </>
  );
}

async function switchesFrom(first: string, second: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: `Edit ${first}` }));
  expect(await screen.findByDisplayValue(first)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: `Edit ${second}` }));
  expect(await screen.findByDisplayValue(second)).toBeInTheDocument();
  expect(screen.queryByDisplayValue(first)).toBeNull();
}

test("the shared rename sheet (Tags, Aisles) shows the second item's name", async () => {
  await renderInRouter(
    <Page
      items={[
        { id: "a", name: "Dairy" },
        { id: "b", name: "Frozen" },
      ]}
      sheet={(item) => (
        <EditSheet
          open
          title={`Rename ${item.name}`}
          fields={[{ name: "name", label: "Name", kind: "text" }]}
          item={item}
          onSave={() => {}}
          onCancel={() => {}}
        />
      )}
    />
  );
  await switchesFrom("Dairy", "Frozen");
});

test("a unit's sheet shows the second unit's name", async () => {
  await renderInRouter(
    <Page items={[unit("u1", "gram"), unit("u2", "cup")]} sheet={(item) => <UnitEditSheet open unit={item} onSave={() => {}} onCancel={() => {}} />} />
  );
  await switchesFrom("gram", "cup");
});

test("an ingredient's sheet shows the second ingredient's name", async () => {
  const aisles: Aisle[] = [];
  await renderInRouter(
    <Page
      items={[definition("f1", "Butter"), definition("f2", "Coriander")]}
      sheet={(item) => (
        <DefinitionEditSheet
          open
          definition={item}
          aisles={aisles}
          onSave={() => {}}
          onCancel={() => {}}
          onCreateAisle={async (name) => ({ id: "x", name, position: 0 })}
        />
      )}
    />
  );
  await switchesFrom("Butter", "Coriander");
});

test("a note's sheet shows the second note's text, so Save does not write the first's over it", async () => {
  const note = (id: string, name: string) => ({ id, name, text: name, createdAt: "2026-12-14T00:00:00.000Z", updatedAt: "2026-12-14T00:00:00.000Z" });
  await renderInRouter(
    <Page
      items={[note("n1", "Buy saffron"), note("n2", "Sharpen knives")]}
      sheet={(item) => <EditNoteSheet note={item as never} onSave={() => {}} onCancel={() => {}} />}
    />
  );
  await switchesFrom("Buy saffron", "Sharpen knives");
});
