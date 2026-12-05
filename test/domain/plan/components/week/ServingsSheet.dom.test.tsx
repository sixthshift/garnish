// A plan entry's servings, set from its menu: the stepper starts on the entry's own, or its recipe's when it set none, and Save patches the entry.
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { ServingsSheet } from "../../../../../src/domain/plan/components/week/ServingsSheet";
import { type PlanEntry, planEntrySchema } from "../../../../../src/domain/plan/plan";
import { renderInRouter } from "../../../../helpers/dom";

const fns = vi.hoisted(() => ({ updatePlanEntry: vi.fn(async () => ({})), getRecipe: vi.fn(async () => ({ recipeServings: 6 })) }));
vi.mock("../../../../../src/api/rpc/plan", () => ({ updatePlanEntry: fns.updatePlanEntry }));
vi.mock("../../../../../src/api/rpc/recipes", () => ({ getRecipe: fns.getRecipe }));

const entry = (servings: number | null): PlanEntry =>
  planEntrySchema.parse({
    id: "99999999-9999-4999-8999-000000000001",
    date: "2026-09-16",
    position: 0,
    recipe: { id: "44444444-4444-4444-8444-444444444444", slug: "soup", name: "Pea soup", image: null },
    text: "Pea soup",
    servings,
  });

beforeEach(() => {
  fns.updatePlanEntry.mockClear();
  fns.getRecipe.mockClear();
});

test("steps the entry's own servings and saves them", async () => {
  const onOpenChange = vi.fn();
  await renderInRouter(<ServingsSheet entry={entry(4)} open onOpenChange={onOpenChange} />);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Increase Servings" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(fns.updatePlanEntry).toHaveBeenCalledWith({ data: { id: "99999999-9999-4999-8999-000000000001", servings: 5 } }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(fns.getRecipe).not.toHaveBeenCalled();
});

test("an entry that set none starts on its recipe's servings", async () => {
  await renderInRouter(<ServingsSheet entry={entry(null)} open onOpenChange={() => {}} />);
  await waitFor(() => expect(screen.getByRole("textbox", { name: "Servings" })).toHaveValue("6"));
  expect(fns.getRecipe).toHaveBeenCalledWith({ data: { slug: "soup" } });
});
