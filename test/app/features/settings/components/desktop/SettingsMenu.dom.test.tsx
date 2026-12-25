// A desktop's Settings: the places as a menu down the
// left, grouped, each with its count, and the one pressed filling the rest.
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, useState } from "react";
import { expect, test, vi } from "vitest";
import { type SettingsGroup, SettingsMenu } from "../../../../../../src/app/features/settings/components/desktop/SettingsMenu";
import { useSaved } from "../../../../../../src/app/features/settings/components/Saved";
import { renderInRouter } from "../../../../../helpers/dom";
import { atDesktop } from "../../../../../helpers/layout";

atDesktop();

const groups: SettingsGroup[] = [
  {
    label: "Library",
    sections: [
      { value: "definitions", label: "Ingredients", wide: true, content: <p>The ingredients grid</p> },
      { value: "units", label: "Units", wide: true, content: <p>The units table</p> },
    ],
  },
  { label: "Cooking", sections: [{ value: "planner", label: "Planner", badge: 12, content: <p>The rules</p> }] },
];

/** The menu as the page holds it: the choice kept outside it, as the address keeps it. */
function Menu(props: Omit<ComponentProps<typeof SettingsMenu>, "value" | "onChange">) {
  const [value, setValue] = useState<string>();
  return <SettingsMenu {...props} value={value} onChange={setValue} />;
}

test("the menu groups the places, Ingredients first, and a press shows another in the rest of the page", async () => {
  const user = userEvent.setup();
  await renderInRouter(<Menu groups={groups} footer={<p>Garnish 1.9.0</p>} />);

  const menu = screen.getByRole("navigation", { name: "Settings" });
  expect(within(menu).getByRole("heading", { level: 1, name: "Settings" })).toBeTruthy();
  expect(
    within(menu)
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent)
  ).toEqual(["Library", "Cooking"]);
  expect(within(menu).getByRole("button", { name: "Ingredients" }).getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("heading", { level: 2, name: "Ingredients" })).toBeTruthy();
  expect(screen.getByText("The ingredients grid")).toBeTruthy();
  expect(within(menu).getByText("Garnish 1.9.0")).toBeTruthy();

  await user.click(within(menu).getByRole("button", { name: "Planner 12" }));
  expect(screen.getByRole("heading", { level: 2, name: "Planner" })).toBeTruthy();
  expect(screen.getByText("The rules")).toBeTruthy();
  expect(screen.queryByText("The ingredients grid")).toBeNull();
  expect(within(menu).getByRole("button", { name: "Planner 12" }).getAttribute("aria-current")).toBe("page");
  expect(within(menu).getByRole("button", { name: "Ingredients" }).getAttribute("aria-current")).toBeNull();
});

test("a column of settings keeps a reading measure; a table takes the width", async () => {
  const user = userEvent.setup();
  const { container } = await renderInRouter(<Menu groups={groups} />);
  const body = () => container.querySelector("[data-section]")?.lastElementChild;
  expect(body()?.className).not.toContain("max-w-3xl");
  await user.click(screen.getByRole("button", { name: "Planner 12" }));
  expect(body()?.className).toContain("max-w-3xl");
});

test("the place shown is the one it is given, and a press asks for another rather than keeping its own", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  await renderInRouter(<SettingsMenu groups={groups} value="units" onChange={onChange} />);
  expect(screen.getByRole("heading", { level: 2, name: "Units" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Planner 12" }));
  expect(onChange).toHaveBeenCalledWith("planner");
  // Until the address moves, the place shown stays.
  expect(screen.getByRole("heading", { level: 2, name: "Units" })).toBeTruthy();
});

/** A setting that saves the moment it changes, as the AI model's dropdown does. */
function InstantSetting() {
  const saved = useSaved();
  return (
    <button type="button" onClick={saved}>
      Change it
    </button>
  );
}

test("a setting that saves at once says Saved beside the section's heading, quietly, rather than in a toast", async () => {
  const user = userEvent.setup();
  const withSetting: SettingsGroup[] = [{ label: "Connections", sections: [{ value: "ai", label: "AI model", content: <InstantSetting /> }] }];
  await renderInRouter(<Menu groups={withSetting} />);

  const status = screen.getByRole("status");
  expect(status.textContent).toBe("");
  await user.click(screen.getByRole("button", { name: "Change it" }));
  expect(status.textContent).toBe("Saved");
  expect(status.closest("section")?.querySelector("h2")?.textContent).toBe("AI model");
});
