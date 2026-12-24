// Critique #8, design-language rule 5: colour is identity and state. These read
// the source, as AppShell.test does, for the places the rule was broken: brand
// as the nav's emphasis, red on affordances that open nothing, a scale named
// for a hue it is not, and a neutral Badge painted in the page's own tone.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "vitest";

const src = (path: string) => readFileSync(join(import.meta.dirname, "..", "..", "src", path), "utf8");
const theme = src("styles/theme.css");

test("the brand ramp is teal, with the values that ship", () => {
  expect(theme).toContain("--color-brand-600: #2c666c;");
  expect(theme).toContain("--color-brand-400: #4ba5a9;");
  expect(theme).not.toMatch(/--color-emerald-\d+:/);
  expect(theme).not.toMatch(/var\(--color-emerald-/);
});

test("the nav's current place takes the toggles' neutral solid fill, not brand", () => {
  const shell = src("app/components/layout/Nav.tsx");
  const active = shell.match(/const activeClass = "([^"]+)"/)?.[1] ?? "";
  expect(active).toBe("bg-bg-strong text-fg-on-strong");
});

/** Every `.tsx` under src/, relative to it. */
function tsxFiles(dir = join(import.meta.dirname, "..", "..", "src")): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsxFiles(path);
    return entry.name.endsWith(".tsx") ? [relative(join(import.meta.dirname, "..", "..", "src"), path)] : [];
  });
}

/** True when `source` has a Button or Menu.Item whose props say `intent="danger"`; an arrow function's `=>` in an earlier prop does not end the tag. Pure. */
export function hasRedAction(source: string): boolean {
  return /<(Button|Menu\.Item)\b(?:=>|[^>])*?intent="danger"/.test(source);
}

test("hasRedAction reads past an arrow function in an earlier prop", () => {
  expect(hasRedAction('<Button onClick={() => x()} intent="danger">')).toBe(true);
  expect(hasRedAction('<Menu.Item\n  onSelect={() => setOpen(true)}\n  intent="danger"\n>')).toBe(true);
  expect(hasRedAction('<Button onClick={() => x()} intent="neutral">Delete</Button> <Message intent="danger" />')).toBe(false);
});

// A favourited heart is red too, but that is state (`aria-pressed`), not an action, and its intent is an expression.
test("red is the confirm's: a danger Button or menu item is a confirm, or a ⋯ item that opens one", () => {
  // Each allowed file, and whether its red opens a dialog it must render (false: the red is the confirm step itself).
  const allowed: Record<string, boolean> = {
    "components/ui/ConfirmDialog.tsx": false, // the confirm itself
    "domain/recipes/components/form/StepFormEditor.tsx": false, // Edit as plain text, the inline confirm's second step
    "domain/recipes/components/recipe/RecipeActions.tsx": true, // Delete recipe
    "domain/recipes/components/recipe/TimelineRow.tsx": true, // Delete a cook-log entry
    "domain/recipes/pages/StyleRecipePage.tsx": false, // Restore, the inline confirm's second step
    "app/features/settings/components/RestoreSheet.tsx": false, // the backup restore's own confirm
    "app/features/settings/components/tabs/AislesTab.tsx": true, // Delete aisle
  };
  const red = tsxFiles().filter((file) => hasRedAction(src(file)));
  expect(red.sort()).toEqual(Object.keys(allowed).sort());
  for (const [file, opensConfirm] of Object.entries(allowed)) {
    if (opensConfirm) expect(src(file), file).toMatch(/<(ConfirmDialog|UsageConfirmDialog)\b/);
  }
});

test("a neutral soft Badge is filled one step past the page, once, in the theme", () => {
  expect(theme).toMatch(/\.badge\[data-variant="soft"\]\[data-intent="neutral"\] \{\s*--badge-bg: var\(--bg-subtle-pressed\);/);
  expect(src("app/features/settings/pages/SettingsPage.tsx")).not.toContain("--badge-bg");
});

test("the selected Tab is raised on its track as a switch is, and a pressed Toggle takes the neutral solid fill, in the theme", () => {
  expect(theme).toMatch(/\.tabs-trigger\[data-selected="true"\] \{\s*--tabs-trigger-bg: var\(--bg-normal\);\s*--tabs-trigger-fg: var\(--fg-strong\);/);
  expect(theme).toMatch(/\.toggle\[data-state="on"\]:is\(\[data-variant="outline"\], \[data-variant="ghost"\]\) \{\s*--toggle-bg: var\(--intent-solid-bg\);/);
});

test("the Style space's chosen version takes the neutral solid fill on its heading, and brand only on its checked radio", () => {
  const compare = src("domain/recipes/components/style/StyleCompare.tsx");
  expect(compare).toContain('chosen ? "bg-bg-strong text-fg-on-strong"');
  expect(compare).toContain('chosen ? "border-border-brand bg-bg-brand"');
  expect(compare).not.toContain('"solid"');
});

test("every switch between views is the one Segmented, so the chosen side reads one way", () => {
  const joined = tsxFiles().filter((file) => /appearance="segmented"/.test(src(file)));
  expect(joined).toEqual([]);
});
