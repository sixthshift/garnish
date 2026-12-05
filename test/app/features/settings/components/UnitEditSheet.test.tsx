// The Units tab's editor sheet: the form UnitEditSheetContent renders.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { UnitEditSheetContent } from "../../../../../src/app/features/settings/components/UnitEditSheet";
import type { Unit } from "../../../../../src/db/models/unit/repo";

const gram: Unit = {
  id: "u1",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};

describe("UnitEditSheetContent render", () => {
  const render = (unit: Unit, busy = false) => renderToString(<UnitEditSheetContent unit={unit} busy={busy} onSave={() => {}} onCancel={() => {}} />);

  test("shows the unit's current values: name, plural, abbreviation and flags", () => {
    const html = render(gram);
    expect(html).toContain("Edit gram");
    expect(html).toContain('value="gram"');
    expect(html).toContain('value="grams"');
    expect(html).toContain('value="g"');
    expect(html).toContain("Use abbreviation");
    expect(html).toContain("Fractions");
    expect(html).toContain(">Save<");
    expect(html).toContain(">Cancel<");
  });

  test("shows the standard link: its amount and the other units to pick, not the unit itself", () => {
    const kg: Unit = { ...gram, id: "u2", name: "kilogram", pluralName: "kilograms", abbreviation: "kg", standardQuantity: 1000, standardUnitId: "u1" };
    const html = renderToString(<UnitEditSheetContent unit={kg} units={[gram, kg]} onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain("Standard");
    expect(html).toContain('aria-label="Standard amount"');
    expect(html).toContain('value="1000"');
    expect(html).toContain(">gram<");
    expect(html).not.toContain(">kilogram<");
  });

  test("a null plural and an empty abbreviation show blank", () => {
    const html = render({ ...gram, pluralName: null, abbreviation: "" });
    expect(html).not.toContain('value="grams"');
  });

  test("busy disables the form and Save reads Saving…", () => {
    const html = render(gram, true);
    expect(html).toContain("Saving…");
    expect(html.match(/disabled/g)?.length).toBeGreaterThan(0);
  });
});
