// Plan the week, pressed (decisions.md row 264): the rules' week shown with its
// reasons; Swap asks for the night's next best with the others held and steps
// on when pressed again; Night off judges the week again; Next best week steps
// through the weeks the server sent; Add writes the dinners, the template's
// nights off and the head count.
import { RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { noFacets, type RecipeSummary } from "../../../../src/domain/recipes/recipe";
import type { Layout } from "../../../../src/lib/layout";
import { LayoutContext } from "../../../../src/lib/useLayout";
import { testRouter } from "../../../helpers/routes";

const MONDAY = "2026-11-02";

function summary(id: string, name: string): RecipeSummary {
  return {
    id,
    slug: name.toLowerCase(),
    name,
    image: null,
    rating: null,
    prepTime: null,
    performTime: null,
    totalTime: null,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    tags: [],
    ingredientPreview: [],
  };
}
const dal = summary("00000000-0000-4000-8000-000000000001", "Dal");
const kofta = summary("00000000-0000-4000-8000-000000000002", "Kofta");
const lamb = summary("00000000-0000-4000-8000-000000000003", "Lamb");
const pie = summary("00000000-0000-4000-8000-000000000004", "Pie");

const reason = (text: string, broken = false) => ({
  rule: broken ? "cap:0" : "overdue",
  name: broken ? "Each cuisine at most twice a week" : "Bring back what is due",
  text,
  tier: broken ? ("must" as const) : ("score" as const),
  broken,
  points: broken ? null : 1.5,
});
const night = (date: string, recipe: RecipeSummary, ...reasons: ReturnType<typeof reason>[]) => ({ date, recipeId: recipe.id, reasons });

const planned = {
  dates: ["2026-11-02", "2026-11-03", "2026-11-07"],
  nightsOff: [{ date: "2026-11-05", text: "Leftovers" }],
  weeks: [
    {
      nights: [
        night("2026-11-02", dal, reason("Last had 5 weeks ago, wanted every 3 weeks")),
        night("2026-11-03", kofta, reason("Not made yet, added 3 weeks ago")),
        night("2026-11-07", lamb, reason("Saturday is long cook")),
      ],
      broken: [],
    },
    { nights: [night("2026-11-02", pie), night("2026-11-03", kofta), night("2026-11-07", lamb)], broken: [] },
  ],
  proven: true,
  suggested: false,
};

const choice = (recipe: RecipeSummary, total: number, more: { current?: boolean; elsewhere?: string; breaks?: string[] } = {}) => ({
  recipeId: recipe.id,
  current: more.current ?? false,
  total,
  elsewhere: more.elsewhere ?? null,
  breaks: more.breaks ?? [],
});
// Monday: Dal there; Pie fewer points; Lamb more, but lamb two nights running; Kofta is Tuesday's.
const mondayChoices = [
  choice(dal, 2.5, { current: true }),
  choice(pie, 2),
  choice(lamb, 3, { breaks: ["Lamb two nights running"] }),
  choice(kofta, 4, { elsewhere: "2026-11-03" }),
];

const fns = vi.hoisted(() => ({
  planTheWeek: vi.fn(),
  swapPlanNight: vi.fn(),
  judgePlanWeek: vi.fn(),
  listNightChoices: vi.fn(),
  applyPlanProposal: vi.fn(async () => []),
  addPlanWeekToShopping: vi.fn(async () => ({ added: 3, meals: 3, skipped: 0 })),
}));

vi.mock("../../../../src/api/rpc/plan", () => ({
  listPlanWeek: vi.fn(async ({ data }: { data: { monday: string } }) =>
    Array.from({ length: 7 }, (_, i) => {
      const at = new Date(`${data.monday}T00:00:00Z`);
      at.setUTCDate(at.getUTCDate() + i);
      return { date: at.toISOString().slice(0, 10), entries: [] };
    })
  ),
  addPlanWeekToShopping: fns.addPlanWeekToShopping,
}));
vi.mock("../../../../src/api/rpc/recipes", () => ({ listRecipes: vi.fn(async () => [dal, kofta, lamb, pie]) }));
vi.mock("../../../../src/api/rpc/planner", () => ({
  getPlanSuggestion: async () => null,
  planTheWeek: fns.planTheWeek,
  swapPlanNight: fns.swapPlanNight,
  judgePlanWeek: fns.judgePlanWeek,
  listNightChoices: fns.listNightChoices,
  applyPlanProposal: fns.applyPlanProposal,
}));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-31T10:00:00"));
  for (const fn of Object.values(fns)) fn.mockClear();
  fns.planTheWeek.mockResolvedValue(planned);
  fns.listNightChoices.mockResolvedValue(mondayChoices);
  window.localStorage.clear();
});
afterEach(() => vi.useRealTimers());

async function open(layout?: Layout) {
  const router = testRouter(`/plan/fill?week=${MONDAY}`);
  await router.load();
  const page = <RouterProvider router={router} />;
  render(layout === undefined ? page : <LayoutContext value={layout}>{page}</LayoutContext>);
  await screen.findByText("Dal");
  return router;
}

test("the rules' week with its reasons, and the template's night off as it will be written", async () => {
  await open();
  expect(fns.planTheWeek).toHaveBeenCalledWith({ data: { monday: MONDAY, today: "2026-10-31" } });
  expect(screen.getByText("Last had 5 weeks ago, wanted every 3 weeks ›")).toBeInTheDocument();
  expect(screen.getByText("Leftovers")).toBeInTheDocument();
  expect(screen.getByText("A night off in your week")).toBeInTheDocument();
});

test("a phone: a night's reasons open its breakdown in a sheet, each rule with its points and the total, and Swap from there", async () => {
  fns.swapPlanNight.mockResolvedValueOnce({ nights: [night("2026-11-02", pie), night("2026-11-03", kofta), night("2026-11-07", lamb)], broken: [] });
  await open("mobile");
  const user = userEvent.setup();
  expect(screen.queryByRole("complementary", { name: "Why this night" })).toBeNull();
  await user.click(screen.getByRole("button", { name: /^Why Mon/ }));
  const sheet = await screen.findByRole("dialog");
  expect(within(sheet).getByText("Mon · Dal")).toBeInTheDocument();
  expect(within(sheet).getByText("Bring back what is due")).toBeInTheDocument();
  expect(within(sheet).getByText("+1.5")).toBeInTheDocument();
  expect(within(sheet).getByRole("rowheader", { name: "Total" }).closest("tr")?.textContent).toBe("Total1.5");
  await user.click(within(sheet).getByRole("button", { name: "Swap" }));
  await waitFor(() => expect(fns.swapPlanNight).toHaveBeenCalledTimes(1));
  expect((fns.swapPlanNight.mock.calls[0] as unknown as [{ data: { date: string } }])[0].data.date).toBe("2026-11-02");
  expect(await within(sheet).findByText("Mon · Pie")).toBeInTheDocument();
});

test("a desktop: the panel beside the list shows the first night, and another night's reasons show it instead", async () => {
  await open("desktop");
  const user = userEvent.setup();
  const panel = screen.getByRole("complementary", { name: "Why this night" });
  expect(within(panel).getByText("Mon · Dal")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Why Mon/ })).toHaveAttribute("aria-pressed", "true");
  await user.click(screen.getByRole("button", { name: /^Why Sat/ }));
  expect(within(panel).getByText("Sat · Lamb")).toBeInTheDocument();
  expect(within(panel).getByText("Saturday is long cook")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Why Mon/ })).toHaveAttribute("aria-pressed", "false");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Swap holds the others, steps on when pressed again, and shows what the new week gives way on", async () => {
  fns.swapPlanNight
    .mockResolvedValueOnce({
      nights: [
        night("2026-11-02", pie, { ...reason("Italian 3 times this week", true), tier: "score" as const, points: -5 }),
        night("2026-11-03", kofta),
        night("2026-11-07", lamb),
      ],
      broken: [{ date: "2026-11-02", rule: "cap:0", name: "Each cuisine at most twice a week", reason: "Italian 3 times this week", points: -5 }],
    })
    .mockResolvedValueOnce({ nights: [night("2026-11-02", dal), night("2026-11-03", kofta), night("2026-11-07", lamb)], broken: [] });
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Swap Mon" }));
  await screen.findByText("Pie");
  expect(fns.swapPlanNight).toHaveBeenLastCalledWith({
    data: {
      monday: MONDAY,
      today: "2026-10-31",
      nights: [
        { date: "2026-11-02", recipeId: dal.id },
        { date: "2026-11-03", recipeId: kofta.id },
        { date: "2026-11-07", recipeId: lamb.id },
      ],
      date: "2026-11-02",
      skip: [dal.id],
    },
  });
  // A broken rule says what it cost.
  expect(screen.getByText("−5 · Italian 3 times this week")).toBeInTheDocument();
  expect(screen.getByText(/A rule is broken this week, at the cost shown/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Swap Mon" }));
  await waitFor(() => expect(fns.swapPlanNight).toHaveBeenCalledTimes(2));
  expect((fns.swapPlanNight.mock.calls[1] as unknown as [{ data: { skip: string[] } }])[0].data.skip).toEqual([dal.id, pie.id]);
});

test("Night off judges the week again without that night; Next best week steps to the second", async () => {
  fns.judgePlanWeek.mockResolvedValue({ nights: [night("2026-11-02", dal), night("2026-11-07", lamb)], broken: [] });
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Tue night off" }));
  await waitFor(() =>
    expect(fns.judgePlanWeek).toHaveBeenCalledWith({
      data: {
        monday: MONDAY,
        today: "2026-10-31",
        nights: [
          { date: "2026-11-02", recipeId: dal.id },
          { date: "2026-11-07", recipeId: lamb.id },
        ],
      },
    })
  );
  expect(screen.queryByText("Kofta")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Next best week" }));
  expect(await screen.findByText("Pie")).toBeInTheDocument();
  expect(screen.getByText(/second best week/)).toBeInTheDocument();
});

test("Add writes the dinners, the nights off and the head count", async () => {
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Add 4 to the plan" }));
  await waitFor(() =>
    expect(fns.applyPlanProposal).toHaveBeenCalledWith({
      data: {
        entries: [
          { date: "2026-11-02", meal: "dinner", recipeId: dal.id },
          { date: "2026-11-03", meal: "dinner", recipeId: kofta.id },
          { date: "2026-11-07", meal: "dinner", recipeId: lamb.id },
        ],
        lines: [{ date: "2026-11-05", text: "Leftovers" }],
        servings: 4,
      },
    })
  );
  expect(fns.addPlanWeekToShopping).toHaveBeenCalledWith({ data: { monday: MONDAY } });
});

test("Next best week keeps a night taken off, and judges the new week without it", async () => {
  fns.judgePlanWeek.mockResolvedValue({ nights: [night("2026-11-02", dal), night("2026-11-07", lamb)], broken: [] });
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Tue night off" }));
  await waitFor(() => expect(fns.judgePlanWeek).toHaveBeenCalledTimes(1));
  fns.judgePlanWeek.mockResolvedValue({ nights: [night("2026-11-02", pie), night("2026-11-07", lamb)], broken: [] });
  await user.click(screen.getByRole("button", { name: "Next best week" }));
  await waitFor(() => expect(fns.judgePlanWeek).toHaveBeenCalledTimes(2));
  expect((fns.judgePlanWeek.mock.calls[1] as unknown as [{ data: { nights: unknown[] } }])[0].data.nights).toEqual([
    { date: "2026-11-02", recipeId: pie.id },
    { date: "2026-11-07", recipeId: lamb.id },
  ]);
  expect(screen.getByRole("button", { name: "Tue night off" })).toHaveAttribute("aria-pressed", "true");
});

test("a retry after the shopping list failed does not write the week twice", async () => {
  fns.addPlanWeekToShopping.mockRejectedValueOnce(new Error("offline"));
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Add 4 to the plan" }));
  await waitFor(() => expect(fns.addPlanWeekToShopping).toHaveBeenCalledTimes(1));
  await user.click(screen.getByRole("button", { name: "Add 4 to the plan" }));
  await waitFor(() => expect(fns.addPlanWeekToShopping).toHaveBeenCalledTimes(2));
  expect(fns.applyPlanProposal).toHaveBeenCalledTimes(1);
});

test("the next best at the card's foot; Compare all opens every recipe for the night in a modal, each with its points and why it lost, and one pressed goes on the night", async () => {
  fns.judgePlanWeek.mockResolvedValue({ nights: [night("2026-11-02", pie), night("2026-11-03", kofta), night("2026-11-07", lamb)], broken: [] });
  await open("desktop");
  const user = userEvent.setup();
  const panel = screen.getByRole("complementary", { name: "Why this night" });
  // Lamb has more points, but breaks a rule: the next best that fits is Pie.
  expect(await within(panel).findByText("Pie")).toBeInTheDocument();
  expect(within(panel).getByText("Next best:")).toBeInTheDocument();
  expect(fns.listNightChoices).toHaveBeenLastCalledWith({
    data: {
      monday: MONDAY,
      today: "2026-10-31",
      nights: [
        { date: "2026-11-02", recipeId: dal.id },
        { date: "2026-11-03", recipeId: kofta.id },
        { date: "2026-11-07", recipeId: lamb.id },
      ],
      date: "2026-11-02",
    },
  });
  expect(within(panel).queryByRole("table", { name: /Every recipe for this night/ })).toBeNull();

  await user.click(within(panel).getByRole("button", { name: "Compare all 4" }));
  const modal = await screen.findByRole("dialog");
  const table = within(modal).getByRole("table", { name: /Every recipe for this night/ });
  const rows = () =>
    within(table)
      .getAllByRole("row")
      .slice(1)
      .map((row) => row.textContent);
  // Only ones that fit, at first: the one there now, and Pie.
  expect(rows()).toEqual(["DalOn the plan2.5", "Pie2"]);
  await user.click(within(modal).getByRole("switch", { name: "Only ones that fit" }));
  expect(rows()).toEqual(["DalOn the plan2.5", "Pie2", "LambLamb two nights running3", "KoftaOn Tue4"]);
  await user.type(within(modal).getByLabelText("Search recipes"), "lam");
  expect(rows()).toEqual(["LambLamb two nights running3"]);
  await user.clear(within(modal).getByLabelText("Search recipes"));
  // Neither the one there nor another night's can be pressed.
  expect(within(table).queryByRole("button", { name: /Dal/ })).toBeNull();
  expect(within(table).queryByRole("button", { name: /Kofta/ })).toBeNull();
  await user.click(within(table).getByRole("button", { name: "Put Pie on this night" }));
  await waitFor(() => expect(fns.judgePlanWeek).toHaveBeenCalledTimes(1));
  expect((fns.judgePlanWeek.mock.calls[0] as unknown as [{ data: { nights: { recipeId: string }[] } }])[0].data.nights[0]!.recipeId).toBe(pie.id);
  expect(await within(panel).findByText("Mon · Pie")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
