// Settings › Planner, pressed (decisions.md rows 264 to 266): a day of the week
// edited from its tile, a rule switched and moved, a rhythm by kind added in its
// sheet, and the rules put back after a confirm. Each writes through the server
// function.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { PlannerTab } from "../../../../../../src/app/features/settings/components/tabs/PlannerTab";
import { DEFAULT_PLAN_RULES } from "../../../../../../src/domain/plan/planner";
import { renderInRouter } from "../../../../../helpers/dom";

const rpc = vi.hoisted(() => ({
  updatePlanRule: vi.fn(async () => []),
  reorderPlanRules: vi.fn(async () => []),
  resetPlanRules: vi.fn(async () => []),
}));
vi.mock("../../../../../../src/api/rpc/planner", () => rpc);

beforeEach(() => {
  for (const fn of Object.values(rpc)) fn.mockClear();
});

test("a day's sheet: Friday asks for fish, and the whole week is written", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: /^Edit Friday/ }));
  const sheet = await screen.findByRole("dialog", { name: "Edit Friday" });
  await user.click(within(sheet).getByRole("combobox", { name: "Asks for" }));
  await user.click(await screen.findByRole("option", { name: "Main ingredient" }));
  await user.click(within(sheet).getByRole("checkbox", { name: "Fish" }));
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  const { data } = (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: { type: string; params: { days: { facets: unknown[] }[] } } }])[0];
  expect(data.type).toBe("template");
  expect(data.params.days).toHaveLength(7);
  expect(data.params.days[4]!.facets).toEqual([{ layer: "mainIngredient", values: ["fish"] }]);
  expect(data.params.days[0]!.facets).toEqual([]);
});

test("a night off writes its line, and a rule's switch writes the switch alone", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: /^Edit Thursday/ }));
  const sheet = await screen.findByRole("dialog", { name: "Edit Thursday" });
  await user.click(within(sheet).getByRole("switch", { name: "Plan a dinner" }));
  await user.type(within(sheet).getByPlaceholderText("Leftovers"), "Leftovers");
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  const first = (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: { params: { days: { plan: boolean; text: string }[] } } }])[0];
  expect(first.data.params.days[3]).toMatchObject({ plan: false, text: "Leftovers" });

  await user.click(screen.getByRole("switch", { name: "Vegetarian nights" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([{ data: { type: "vegetarian", enabled: true } }]);
});

test("a rhythm by kind is added in its sheet to how what is due comes back", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  expect(screen.queryByRole("combobox", { name: "Which" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Add a rhythm" }));
  const sheet = await screen.findByRole("dialog", { name: "Add a rhythm" });
  expect(within(sheet).getByRole("button", { name: "Add" })).toBeDisabled();
  await user.click(within(sheet).getByRole("combobox", { name: "Which" }));
  await user.click(await screen.findByRole("option", { name: "Fish" }));
  await user.click(within(sheet).getByRole("button", { name: "Add" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  const { data } = (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: { type: string; params: { rhythms: unknown[] } } }])[0];
  expect(data.type).toBe("overdue");
  expect(data.params.rhythms).toEqual([{ layer: "mainIngredient", value: "fish", weeks: 1 }]);
});

test("putting the rules back asks first", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: "Put the rules back as they were" }));
  expect(rpc.resetPlanRules).not.toHaveBeenCalled();
  await user.click(await screen.findByRole("button", { name: "Put them back" }));
  await waitFor(() => expect(rpc.resetPlanRules).toHaveBeenCalledOnce());
});

test("a rule's points: what breaking it costs is set beside it, its other settings sent with it", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("combobox", { name: "Not two nights running: what breaking it costs" }));
  await user.click(await screen.findByRole("option", { name: "−200" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect(rpc.updatePlanRule.mock.calls[0]).toEqual([{ data: { type: "running", params: { layers: ["mainIngredient"], penalty: 200 } } }]);
  // Nothing to reorder: a rule's points, not its place, say how much it matters.
  expect(screen.queryByRole("button", { name: /^Move / })).toBeNull();
});

test("every rule has a switch: a favourite's off sets its points to nothing and keeps a high rating's; the week itself can go off", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("switch", { name: "A favourite" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect(rpc.updatePlanRule.mock.calls[0]).toEqual([{ data: { type: "liked", params: { favourite: 0, rated: 25 }, enabled: true } }]);
  await user.click(screen.getByRole("switch", { name: "Your week" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([{ data: { type: "template", enabled: false } }]);
});
