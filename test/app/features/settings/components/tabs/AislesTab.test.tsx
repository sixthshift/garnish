// Settings › Aisles as it renders: the drag list, and each aisle's rename and delete.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { AislesTab } from "../../../../../../src/app/features/settings/components/tabs/AislesTab";
import type { Aisle } from "../../../../../../src/domain/recipes/reference";

function aisle(id: string, name: string, position: number): Aisle {
  return { id, name, position };
}

describe("AislesTab render", () => {
  test("lists aisles in order with a drag handle and an actions menu (rename, delete), no dialog open", () => {
    const html = renderToString(<AislesTab aisles={[aisle("a1", "Frozen", 0), aisle("a2", "Dairy", 1)]} />);
    expect(html).toContain("Frozen");
    expect(html).toContain("Dairy");
    expect(html).toContain('aria-label="Drag aisle 1"');
    expect(html).toContain('aria-label="Drag aisle 2"');
    expect(html).toContain('aria-label="Actions for Frozen"');
    expect(html).toContain('aria-label="Actions for Dairy"');
    expect(html).not.toContain("will be deleted");
    expect(html).not.toContain('aria-label="Delete Frozen"');
  });

  test("no aisles says so instead of an empty list", () => {
    expect(renderToString(<AislesTab aisles={[]} />)).toContain("No aisles yet.");
  });
});
