// Settings › Planner, pressed (decisions.md rows 264 to 266): a day of the week
// edited from its tile, a rule switched, a rhythm by kind added in its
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
  resetPlanRules: vi.fn(async () => []),
  updateAutoPlan: vi.fn(async () => ({})),
  planNextWeekNow: vi.fn(async () => ({ monday: "2026-12-21", dinners: 6 })),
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
  await user.type(within(sheet).getByPlaceholderText("Leftovers"), "Eat up the fridge");
  // Its line is what is written; whether it is a leftovers night is its own switch (row 270).
  await user.click(within(sheet).getByRole("switch", { name: "A leftovers night" }));
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  const first = (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: { params: { days: { plan: boolean; text: string }[] } } }])[0];
  expect(first.data.params.days[3]).toMatchObject({ plan: false, text: "Eat up the fridge", leftovers: true });

  await user.click(screen.getByRole("switch", { name: "Vegetarian nights" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([{ data: { type: "vegetarian", enabled: true } }]);
});

test("the library summary uses the household's interval for new recipes", async () => {
  const rules = DEFAULT_PLAN_RULES.map((rule) => (rule.type === "overdue" ? { ...rule, params: { ...rule.params, newWeeks: 4 } } : rule));
  await renderInRouter(<PlannerTab rules={rules} recipes={[]} />);
  expect(screen.getByText(/due 4 weeks after you added them/)).toBeVisible();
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

test("a rule's points are typed with their sign: saved on Enter or leaving the field, any whole number, its other settings sent with it", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  const running = screen.getByRole("textbox", { name: "Not two nights running: points when broken" });
  expect(running).toHaveValue("-500");
  await user.clear(running);
  await user.type(running, "-130");
  // Nothing is saved while typing.
  expect(rpc.updatePlanRule).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect(rpc.updatePlanRule.mock.calls[0]).toEqual([{ data: { type: "running", params: { layers: ["mainIngredient"], points: -130 } } }]);

  // The sign is typed, never assumed (row 268): a positive number for a broken rule goes back and saves nothing.
  await user.clear(running);
  await user.type(running, "300");
  await user.keyboard("{Enter}");
  expect(running).toHaveValue("-500");
  expect(rpc.updatePlanRule).toHaveBeenCalledOnce();

  // An extra the same way, on leaving the field; something that is not a whole number goes back and saves nothing.
  const season = screen.getByRole("textbox", { name: "In season" });
  await user.clear(season);
  await user.type(season, "40");
  await user.tab();
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([{ data: { type: "season", params: { points: 40 }, enabled: true } }]);
  const shared = screen.getByRole("textbox", { name: "Shared fresh food" });
  await user.clear(shared);
  await user.type(shared, "lots");
  await user.tab();
  expect(shared).toHaveValue("25");
  expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2);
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

test("with a day's sheet open, pressing another day shows that day's settings, not the first's", async () => {
  const user = userEvent.setup();
  const fishFriday = DEFAULT_PLAN_RULES.map((r) =>
    r.type === "template"
      ? {
          ...r,
          params: {
            ...r.params,
            days: r.params.days.map((d, i) => (i === 4 ? { ...d, facets: [{ layer: "mainIngredient" as const, values: ["fish"] }] } : d)),
          },
        }
      : r
  );
  await renderInRouter(<PlannerTab rules={fishFriday} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: /^Edit Friday/ }));
  const friday = await screen.findByRole("dialog", { name: "Edit Friday" });
  expect(within(friday).getByRole("combobox", { name: "Asks for" })).toHaveTextContent("Main ingredient");
  // The sheet leaves the page usable: Monday's tile is pressed while Friday's is open.
  await user.click(screen.getByRole("button", { name: /^Edit Monday/ }));
  const monday = await screen.findByRole("dialog", { name: "Edit Monday" });
  expect(within(monday).getByRole("combobox", { name: "Asks for" })).toHaveTextContent("Anything");
  expect(within(monday).queryByRole("checkbox", { name: "Fish" })).toBeNull();
});

test("with a rule's sheet open, pressing another rule's Edit shows that rule's settings", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: "Edit Not two nights running" }));
  await screen.findByRole("dialog", { name: "Edit Not two nights running" });
  await user.click(screen.getByRole("button", { name: "Edit New recipes" }));
  const sheet = await screen.findByRole("dialog", { name: "Edit New recipes" });
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  // New recipes' own settings are saved, not the cuisine cap's under its name.
  expect((rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: unknown }])[0].data).toMatchObject({ type: "new", params: { max: 2, points: -500 } });
});

test("a limit is added in its sheet, beside the one there was: beef or lamb at most once, the list written whole (row 269)", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: "Add a limit" }));
  const sheet = await screen.findByRole("dialog", { name: "Add a limit" });
  await user.click(within(sheet).getByRole("combobox", { name: "Kind" }));
  await user.click(await screen.findByRole("option", { name: "Main ingredient" }));
  await user.click(within(sheet).getByRole("checkbox", { name: "Beef" }));
  await user.click(within(sheet).getByRole("checkbox", { name: "Lamb" }));
  await user.click(within(sheet).getByRole("combobox", { name: "At most" }));
  await user.click(await screen.findByRole("option", { name: "Once a week" }));
  await user.click(within(sheet).getByRole("button", { name: "Add" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect(rpc.updatePlanRule.mock.calls[0]).toEqual([
    {
      data: {
        type: "cap",
        enabled: true,
        params: {
          limits: [
            { layer: "cuisine", values: [], max: 2, points: -500, enabled: true },
            { layer: "mainIngredient", values: ["beef", "lamb"], max: 1, points: -500, enabled: true },
          ],
        },
      },
    },
  ]);
});

test("a limit's switch, points and Remove each write the list with that limit alone changed", async () => {
  const user = userEvent.setup();
  const two = DEFAULT_PLAN_RULES.map((r) =>
    r.type === "cap"
      ? {
          ...r,
          params: {
            limits: [
              { layer: "cuisine" as const, values: [], max: 2, points: -500, enabled: true },
              { layer: "method" as const, values: ["bbq"], max: 0, points: -900, enabled: true },
            ],
          },
        }
      : r
  );
  await renderInRouter(<PlannerTab rules={two} recipes={[]} />);
  await user.click(screen.getByRole("switch", { name: "No bbq" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect(
    (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: { params: { limits: { enabled: boolean }[] } } }])[0].data.params.limits.map((l) => l.enabled)
  ).toEqual([true, false]);
  await user.click(screen.getByRole("button", { name: "Edit Each cuisine at most twice a week" }));
  const sheet = await screen.findByRole("dialog", { name: "Edit the limit" });
  await user.click(within(sheet).getByRole("button", { name: "Remove the limit" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([
    { data: { type: "cap", enabled: true, params: { limits: [{ layer: "method", values: ["bbq"], max: 0, points: -900, enabled: true }] } } },
  ]);
});

test("cook extra before leftovers: how many it must serve is set in its sheet; rated two or less takes its points typed negative", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: "Edit Cook extra before leftovers" }));
  const sheet = await screen.findByRole("dialog", { name: "Edit Cook extra before leftovers" });
  await user.click(within(sheet).getByRole("combobox", { name: "Serves at least" }));
  await user.click(await screen.findByRole("option", { name: "8 people" }));
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  expect((rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: unknown }])[0].data).toMatchObject({
    type: "leftovers",
    params: { servings: 8, points: 100 },
  });

  const disliked = screen.getByRole("textbox", { name: "Rated two or less: points" });
  await user.clear(disliked);
  await user.type(disliked, "-250");
  await user.keyboard("{Enter}");
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledTimes(2));
  expect(rpc.updatePlanRule.mock.calls[1]).toEqual([{ data: { type: "disliked", params: { points: -250 }, enabled: true } }]);
});

test("changing the leftovers score keeps the serving threshold", async () => {
  const user = userEvent.setup();
  const rules = DEFAULT_PLAN_RULES.map((rule) => (rule.type === "leftovers" ? { ...rule, params: { ...rule.params, servings: 8 } } : rule));
  await renderInRouter(<PlannerTab rules={rules} recipes={[]} />);
  const points = screen.getByRole("textbox", { name: "Cook extra before leftovers" });
  await user.clear(points);
  await user.type(points, "250{Enter}");
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledWith({ data: { type: "leftovers", params: { servings: 8, points: 250 }, enabled: true } }));
});

test("planning on its own: the switch saves with this device's time zone, the day and time follow it, and Plan now plans next week", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  // Off by default: the day and time wait for the switch.
  expect(screen.getByRole("combobox", { name: "Day" })).toBeDisabled();
  await user.click(screen.getByRole("switch", { name: "Plan next week on its own" }));
  await waitFor(() => expect(rpc.updateAutoPlan).toHaveBeenCalledOnce());
  expect(rpc.updateAutoPlan.mock.calls[0]).toEqual([
    { data: { enabled: true, weekday: 6, hour: 9, minute: 0, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone } },
  ]);

  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} autoPlan={{ enabled: true, weekday: 6, hour: 9, minute: 0, timeZone: "UTC" }} />);
  const days = screen.getAllByRole("combobox", { name: "Day" });
  await user.click(days.at(-1)!);
  await user.click(await screen.findByRole("option", { name: "Friday" }));
  await waitFor(() => expect(rpc.updateAutoPlan).toHaveBeenCalledTimes(2));
  expect((rpc.updateAutoPlan.mock.calls[1] as unknown as [{ data: { weekday: number; enabled: boolean } }])[0].data).toMatchObject({
    enabled: true,
    weekday: 5,
  });

  // The time is the picker's: typed straight through, saved with its minutes.
  const time = screen.getAllByRole("group", { name: "Time" }).at(-1)!;
  await user.click(within(time).getAllByRole("spinbutton")[0]!);
  await user.keyboard("0630p");
  await waitFor(() => expect(rpc.updateAutoPlan).toHaveBeenCalledTimes(3));
  expect((rpc.updateAutoPlan.mock.calls.at(-1) as unknown as [{ data: { hour: number; minute: number } }])[0].data).toMatchObject({ hour: 18, minute: 30 });

  await user.click(screen.getAllByRole("button", { name: "Plan now" }).at(-1)!);
  await waitFor(() => expect(rpc.planNextWeekNow).toHaveBeenCalledOnce());
});

// Row 271: the page stays usable behind a sheet, so Save writes the rule's settings alone, never the switch it read when it opened.
test("a rule's sheet saves its settings alone: a switch flipped behind it is not undone", async () => {
  const user = userEvent.setup();
  await renderInRouter(<PlannerTab rules={DEFAULT_PLAN_RULES} recipes={[]} />);
  await user.click(screen.getByRole("button", { name: /^Edit Not two weeks running/ }));
  const sheet = await screen.findByRole("dialog");
  await user.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(rpc.updatePlanRule).toHaveBeenCalledOnce());
  const { data } = (rpc.updatePlanRule.mock.calls[0] as unknown as [{ data: Record<string, unknown> }])[0];
  expect(data.type).toBe("recent");
  expect(data).not.toHaveProperty("enabled");
});
