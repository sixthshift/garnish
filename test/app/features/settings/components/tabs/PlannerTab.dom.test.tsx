// Settings › Planner, pressed (decisions.md rows 264 to 266): a day of the week
// edited from its tile, a rule switched and moved, a rhythm by kind added in its
// sheet, the rules put back after a confirm, and the preview of next week planned
// again when the rules change. Each writes through the server function.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { PlanPreview, previewDays } from "../../../../../../src/app/features/settings/components/planner/PlanPreview";
import { PlannerTab } from "../../../../../../src/app/features/settings/components/tabs/PlannerTab";
import { DEFAULT_PLAN_RULES } from "../../../../../../src/domain/plan/planner";
import { renderInRouter } from "../../../../../helpers/dom";

const RAGU = "00000000-0000-4000-8000-000000000001";
const DAL = "00000000-0000-4000-8000-000000000002";
const reason = (rule: string, text: string, points: number | null, broken = false) => ({
  rule,
  text,
  tier: points === null ? ("must" as const) : ("score" as const),
  broken,
  points,
});
// Next week from Monday 2 November 2026: Monday and Tuesday planned, Thursday a night off, the rest already on the plan.
const planned = {
  dates: ["2026-11-02", "2026-11-03"],
  nightsOff: [{ date: "2026-11-05", text: "Leftovers" }],
  weeks: [
    {
      nights: [
        { date: "2026-11-02", recipeId: RAGU, reasons: [reason("overdue", "Last had 3 weeks ago", 1.5), reason("liked", "A favourite", 0.5)] },
        { date: "2026-11-03", recipeId: DAL, reasons: [reason("recent", "Had it 4 days ago", null, true), reason("overdue", "Last had 4 days ago", 0.25)] },
      ],
      broken: [],
    },
  ],
  proven: true,
};

const rpc = vi.hoisted(() => ({
  updatePlanRule: vi.fn(async () => []),
  reorderPlanRules: vi.fn(async () => []),
  resetPlanRules: vi.fn(async () => []),
  planTheWeek: vi.fn(async () => planned),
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

test("a rule moved from its menu: the week itself stays first, the rest in their new order", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: "Move Not two weeks running" }));
  await user.click(await screen.findByRole("menuitem", { name: "Move down" }));
  await waitFor(() => expect(rpc.reorderPlanRules).toHaveBeenCalledOnce());
  expect(rpc.reorderPlanRules.mock.calls[0]).toEqual([{ data: { types: ["template", "running", "recent", "cap", "new", "vegetarian"] } }]);
});

test("the preview: next week's seven days, each night's points, what gave way, and the total", () => {
  const name = (id: string) => (id === RAGU ? "Ragu" : "Dal");
  expect(previewDays("2026-11-02", planned, name)).toEqual([
    { date: "2026-11-02", dish: "Ragu", note: null, points: 2, gaveWay: null },
    { date: "2026-11-03", dish: "Dal", note: null, points: 0.25, gaveWay: "Had it 4 days ago" },
    { date: "2026-11-04", dish: null, note: "Already on the plan", points: null, gaveWay: null },
    { date: "2026-11-05", dish: null, note: "Leftovers", points: null, gaveWay: null },
    { date: "2026-11-06", dish: null, note: "Already on the plan", points: null, gaveWay: null },
    { date: "2026-11-07", dish: null, note: "Already on the plan", points: null, gaveWay: null },
    { date: "2026-11-08", dish: null, note: "Already on the plan", points: null, gaveWay: null },
  ]);
});

test("the preview plans next week again whenever the rules change", async () => {
  const user = userEvent.setup();
  function Harness() {
    const [version, setVersion] = useState("first");
    return (
      <>
        <button type="button" onClick={() => setVersion("second")}>
          Change a rule
        </button>
        <PlanPreview version={version} recipes={[]} />
      </>
    );
  }
  // Saturday 31 October: next week is the one from Monday 2 November.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-31T10:00:00"));
  await renderInRouter(<Harness />);
  vi.useRealTimers();
  expect(await screen.findByRole("link", { name: "Plan this week" })).toBeInTheDocument();
  expect(rpc.planTheWeek).toHaveBeenCalledWith({ data: { monday: "2026-11-02", today: "2026-10-31" } });
  expect(rpc.planTheWeek).toHaveBeenCalledOnce();
  expect(screen.getByText("Leftovers")).toBeInTheDocument();
  expect(screen.getByText("Gave way: Had it 4 days ago")).toBeInTheDocument();
  expect(screen.getByText("2.25")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Change a rule" }));
  await waitFor(() => expect(rpc.planTheWeek).toHaveBeenCalledTimes(2));
});
