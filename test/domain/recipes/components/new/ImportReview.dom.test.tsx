// An import's Review pressed: Cancel is its way out (critique #11), Edit details
// goes to the editor and back without filling the form again, Skip shows the
// steps as written, and a form that fails leaves Save working. A form
// that comes back is saved as one, with any line put right here. The model is faked: nothing here may reach a
// hosted model.
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { type FilledForm, ImportReview, type ImportReviewProps } from "../../../../../src/domain/recipes/components/new/ImportReview";
import { draftFromInput, emptyDraft } from "../../../../../src/domain/recipes/draft";
import { recipeInputSchema } from "../../../../../src/domain/recipes/recipe";
import { finding, formedStep, restyledAction, styleAnswer } from "../../../../helpers/restyle";

const model = vi.hoisted(() => ({ restyleDraft: vi.fn((): Promise<unknown> => new Promise(() => {})), createRestyledRecipe: vi.fn() }));
vi.mock("../../../../../src/server/ai/restyle", () => model);
const rpc = vi.hoisted(() => ({
  createRecipe: vi.fn(async (_: { data: { name: string } }) => ({ id: "99999999-9999-4999-8999-999999999999", slug: "kung-pao-chicken" })),
}));
vi.mock("../../../../../src/api/rpc/recipes", async (importOriginal) => ({ ...(await importOriginal<object>()), createRecipe: rpc.createRecipe }));

type Stage = Partial<ImportReviewProps> & { draft: ImportReviewProps["draft"] };
const read: ImportReviewProps["read"] = { draft: emptyDraft(), knownDefinitions: new Set(), note: null, duplicate: null };

async function renderStage(props: Stage) {
  const rootRoute = createRootRoute({
    component: () => (
      <ImportReview picture={null} units={[]} onDraft={() => {}} read={read} filled={{ current: null }} onEdit={() => {}} onCancel={() => {}} {...props} />
    ),
  });
  const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return render(<RouterProvider router={router} />);
}

const valid = draftFromInput(
  recipeInputSchema.parse({ name: "Kung pao chicken", parts: [{ name: "", ingredients: [], steps: [{ text: "Toast the peanuts." }] }] })
);

test("Cancel asks before it drops the import, and Keep stays on Review", async () => {
  const onCancel = vi.fn();
  const user = userEvent.setup();
  await renderStage({ draft: valid, onCancel });
  await user.click(await screen.findByRole("button", { name: "Cancel" }));
  const dialog = screen.getByRole("dialog", { name: "Discard this import" });
  await user.click(screen.getAllByRole("button", { name: "Cancel" }).find((button) => dialog.contains(button))!);
  expect(onCancel).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Discard" }));
  expect(onCancel).toHaveBeenCalledOnce();
});

test("a draft that needs a fix can still be left", async () => {
  const onCancel = vi.fn();
  const user = userEvent.setup();
  await renderStage({ draft: emptyDraft(), onCancel });
  await user.click(await screen.findByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Discard" }));
  expect(onCancel).toHaveBeenCalledOnce();
});

test("Edit details goes to the editor", async () => {
  const onEdit = vi.fn();
  const user = userEvent.setup();
  await renderStage({ draft: valid, onEdit });
  await user.click(await screen.findByRole("button", { name: "Edit details" }));
  expect(onEdit).toHaveBeenCalledOnce();
});

test("while the form is filled, Skip shows the recipe as written, to be saved so", async () => {
  rpc.createRecipe.mockClear();
  model.restyleDraft.mockImplementation(() => new Promise(() => {}));
  const user = userEvent.setup();
  await renderStage({ draft: valid });
  expect(await screen.findByText("Putting this in your house style…")).toBeInTheDocument();
  const { signal } = (model.restyleDraft.mock.calls.at(-1) as unknown as [{ signal: AbortSignal }])[0];
  expect(signal.aborted).toBe(false);
  await user.click(screen.getByRole("button", { name: "Skip, keep the author’s words" }));
  // Nobody waits for it now, and the provider may be holding others up for it.
  expect(signal.aborted).toBe(true);
  expect(rpc.createRecipe).not.toHaveBeenCalled();
  expect(screen.getByText("Toast the peanuts.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Save as written" }));
  await waitFor(() => expect(rpc.createRecipe).toHaveBeenCalledOnce());
  expect(rpc.createRecipe.mock.calls[0]![0].data.name).toBe("Kung pao chicken");
  expect(model.createRestyledRecipe).not.toHaveBeenCalled();
});

test("a rewrite that fails says so once, and Save keeps the steps as written", async () => {
  rpc.createRecipe.mockClear();
  model.restyleDraft.mockImplementation(() => Promise.reject(new Error("The model could not be reached.")));
  const user = userEvent.setup();
  await renderStage({ draft: valid });
  expect(await screen.findByTestId("style-error")).toHaveTextContent("Couldn't put this in your house style");
  expect(screen.getByText("Toast the peanuts.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Save as written" }));
  await waitFor(() => expect(rpc.createRecipe).toHaveBeenCalledOnce());
});

test("the house style is saved over the author's recipe with its actions, equipment and keeping", async () => {
  rpc.createRecipe.mockClear();
  const toast = formedStep("Toast the peanuts", restyledAction("Toast the peanuts", { during: "stirring" }));
  const answer = styleAnswer([{ name: "", rows: [], notes: [], steps: [toast] }], {
    equipment: ["a wok"],
    keeping: ["Serves 4."],
  });
  model.restyleDraft.mockImplementation(async () => answer);
  model.createRestyledRecipe.mockResolvedValue({ id: "99999999-9999-4999-8999-999999999999", slug: "kung-pao-chicken" });
  const user = userEvent.setup();
  await renderStage({ draft: valid });
  await user.click(await screen.findByRole("button", { name: "Save recipe" }));
  await waitFor(() => expect(model.createRestyledRecipe).toHaveBeenCalledOnce());
  const { data } = model.createRestyledRecipe.mock.calls[0]![0];
  expect(data.doc.parts[0].steps[0].text).toBe("Toast the peanuts.");
  expect(data).toMatchObject({ parts: [{ steps: [{ ...toast, text: "", summary: "" }] }], equipment: ["a wok"], keeping: ["Serves 4."] });
  expect(rpc.createRecipe).not.toHaveBeenCalled();
});

test("the finished recipe has the notes the reading left, the author's side theirs whole, and notes changed in the editor win over both", async () => {
  const toast = formedStep("Toast the peanuts", restyledAction("Toast the peanuts", { during: "stirring" }));
  const left = [{ title: "Which peanuts", text: "Raw ones." }];
  const answer = { ...styleAnswer([{ name: "", rows: [], notes: [], steps: [toast] }]), notes: left };
  const noted = { ...valid, notes: [{ id: "88888888-8888-4888-8888-888888888888", title: "", text: "1. Raw peanuts. 2. Freezes well." }] };
  const filled: { current: FilledForm | null } = { current: null };
  const stage = { read: { ...read, draft: noted, form: answer }, filled };
  model.restyleDraft.mockClear();
  model.createRestyledRecipe.mockClear();
  model.createRestyledRecipe.mockResolvedValue({ id: "99999999-9999-4999-8999-999999999999", slug: "kung-pao-chicken" });
  const user = userEvent.setup();
  const opened = await renderStage({ draft: noted, ...stage });
  const notesOf = async (side: string) => within(await screen.findByTestId(side)).getByRole("region", { name: "Notes" });
  expect(await notesOf("style-rewrite")).toHaveTextContent("NotesWhich peanutsRaw ones.");
  expect(await notesOf("style-original")).toHaveTextContent("1. Raw peanuts. 2. Freezes well.");
  await user.click(screen.getByRole("button", { name: "Save recipe" }));
  await waitFor(() => expect(model.createRestyledRecipe).toHaveBeenCalledOnce());
  expect(model.createRestyledRecipe.mock.calls[0]![0].data).toMatchObject({ doc: { notes: [{ text: "1. Raw peanuts. 2. Freezes well." }] }, notes: left });
  opened.unmount();

  // The form is kept, since the method is the same; the household's notes are saved as they left them.
  await renderStage({ draft: { ...noted, notes: [{ ...noted.notes[0]!, text: "Buy raw peanuts." }] }, ...stage });
  expect(await notesOf("style-rewrite")).toHaveTextContent("Buy raw peanuts.");
  await user.click(screen.getByRole("button", { name: "Save recipe" }));
  await waitFor(() => expect(model.createRestyledRecipe).toHaveBeenCalledTimes(2));
  const { data } = model.createRestyledRecipe.mock.calls[1]![0];
  expect(data.doc.notes[0].text).toBe("Buy raw peanuts.");
  expect(data).not.toHaveProperty("notes");
  expect(model.restyleDraft).not.toHaveBeenCalled();
});

test("an import read whole opens finished, with nothing more asked, until its method is edited", async () => {
  const toast = formedStep("Toast the peanuts", restyledAction("Toast the peanuts", { during: "stirring" }));
  const answer = styleAnswer([{ name: "", rows: [], notes: [], steps: [toast] }]);
  model.restyleDraft.mockClear();
  model.restyleDraft.mockImplementation(async () => answer);
  const whole = { ...read, draft: valid, form: answer };
  const opened = await renderStage({ draft: valid, read: whole });
  expect(await screen.findByRole("button", { name: "Save recipe" })).toBeInTheDocument();
  expect(model.restyleDraft).not.toHaveBeenCalled();
  opened.unmount();

  const changed = { ...valid, parts: valid.parts.map((part) => ({ ...part, steps: part.steps.map((step) => ({ ...step, text: "Toast the cashews." })) })) };
  await renderStage({ draft: changed, read: whole });
  await waitFor(() => expect(model.restyleDraft).toHaveBeenCalledOnce());
});

test("an import whose reading was skipped opens on the author's words, and asks for nothing", async () => {
  model.restyleDraft.mockClear();
  await renderStage({ draft: valid, read: { ...read, draft: valid, skipped: true } });
  expect(await screen.findByRole("button", { name: "Save as written" })).toBeEnabled();
  expect(screen.getByText("Toast the peanuts.")).toBeInTheDocument();
  expect(model.restyleDraft).not.toHaveBeenCalled();
});

test("back from the editor the form and the steps edited here are as they were, and it is filled again only when the method changed", async () => {
  const toast = formedStep("Toast the peanuts", restyledAction("Toast the peanuts", { during: "stirring" }));
  const answer = styleAnswer([{ name: "", rows: [], notes: [], steps: [toast] }]);
  model.restyleDraft.mockClear();
  model.restyleDraft.mockImplementation(async () => answer);
  const user = userEvent.setup();
  const filled: { current: FilledForm | null } = { current: null };

  const first = await renderStage({ draft: valid, filled });
  const versions = await screen.findAllByRole("button", { name: /^Edit step/ });
  expect(versions.length).toBeGreaterThan(0);
  await user.click(screen.getByRole("radio", { name: /As written/ }));
  first.unmount();

  // Left for the editor, it is still wanted.
  expect((model.restyleDraft.mock.calls[0] as unknown as [{ signal: AbortSignal }])[0].signal.aborted).toBe(false);

  // The name is not what the form is filled from.
  const second = await renderStage({ draft: { ...valid, name: "Gong bao chicken" }, filled });
  // The version chosen before is still the one Save keeps.
  expect(await screen.findByRole("button", { name: "Save as written" })).toBeInTheDocument();
  expect(model.restyleDraft).toHaveBeenCalledOnce();
  second.unmount();

  const changed = { ...valid, parts: valid.parts.map((part) => ({ ...part, steps: part.steps.map((step) => ({ ...step, text: "Toast the cashews." })) })) };
  await renderStage({ draft: changed, filled });
  await waitFor(() => expect(model.restyleDraft).toHaveBeenCalledTimes(2));
  expect(await screen.findByRole("button", { name: "Save recipe" })).toBeInTheDocument();
});

test("above the finished recipe is what Garnish decided and what the read had to say", async () => {
  model.restyleDraft.mockImplementation(() => Promise.reject(new Error("The model could not be reached.")));
  await renderStage({ draft: { ...valid, facets: { ...valid.facets, course: ["main"] } }, read: { ...read, note: "Couldn't match the lines." } });
  const card = await screen.findByTestId("import-decided");
  expect(card).toHaveTextContent("What it is");
  expect(card).toHaveTextContent("Main");
  expect(card).toHaveTextContent("Couldn't match the lines.");
});

/** An import of two lines read whole, its form with one step, and the page's note on neither. */
const GRAM = { id: "44444444-4444-4444-8444-444444444444", name: "gram", pluralName: "grams", abbreviation: "g", useAbbreviation: true };
const OUNCE = { id: "55555555-5555-4555-8555-555555555555", name: "ounce", pluralName: "ounces", abbreviation: "oz", useAbbreviation: true };
const line = (id: string, name: string, quantity: number, unit: object | null) => ({
  id: `${id.repeat(8)}-${id.repeat(4)}-4${id.repeat(3)}-8${id.repeat(3)}-${id.repeat(12)}`,
  quantity,
  unit,
  definition: { id: `${id.repeat(8)}-${id.repeat(4)}-4${id.repeat(3)}-9${id.repeat(3)}-${id.repeat(12)}`, name },
  originalText: `${quantity} of the ${name} (Note 1)`,
});
const buttered = draftFromInput(
  recipeInputSchema.parse({
    name: "Shortbread",
    parts: [{ name: "", ingredients: [line("a", "butter", 8, OUNCE), line("b", "flour", 300, GRAM)], steps: [{ text: "Rub the butter in." }] }],
  })
);
const rub = formedStep("Rub in", restyledAction("Rub the butter in"));
const flagged = (over: object) => styleAnswer([{ name: "", rows: [1, 0], notes: ["sifted", "cold"], steps: [rub] }], over);

/** The page as `NewRecipePage` holds it: a line changed on Review comes back as the draft. */
async function renderHeld(answer: ReturnType<typeof flagged>, start = buttered) {
  const Held = () => {
    const [draft, setDraft] = useState(start);
    return (
      <ImportReview
        picture={null}
        units={[{ ...GRAM, fraction: false, portion: false, standardQuantity: null, standardUnitId: null }]}
        read={{ ...read, draft: buttered, form: answer }}
        filled={held}
        draft={draft}
        onDraft={setDraft}
        onEdit={() => {}}
        onCancel={() => {}}
      />
    );
  };
  const rootRoute = createRootRoute({ component: Held });
  const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return render(<RouterProvider router={router} />);
}
let held: { current: FilledForm | null } = { current: null };
const side = (name: string) => within(screen.getByRole("region", { name }));

test("a line put right on Review changes the finished recipe alone, answers what the check said of it, and asks the model nothing", async () => {
  held = { current: null };
  model.restyleDraft.mockClear();
  model.createRestyledRecipe.mockClear();
  model.createRestyledRecipe.mockResolvedValue({ id: "99999999-9999-4999-8999-999999999999", slug: "shortbread" });
  const user = userEvent.setup();
  // The butter is the form's second line, the recipe's first.
  await renderHeld(flagged({ findings: [finding("There is too little butter.", { kind: "changed", line: 2 })] }));
  const found = await screen.findByTestId("style-finding");
  expect(found.closest("li")).toHaveTextContent("230 g butter, cold");
  expect(side("As written").getByText("8 of the butter (Note 1)")).toBeInTheDocument();

  // Opened and saved as it was, nothing is answered.
  await user.click(screen.getByRole("button", { name: "Edit 230 g butter" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByTestId("style-finding")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Edit step 1" }));
  await user.click(screen.getByRole("button", { name: "Done" }));
  await user.click(screen.getByRole("button", { name: "Edit 230 g butter" }));
  const amount = within(screen.getByRole("dialog", { name: "Edit ingredient" })).getByRole("textbox", { name: /quantity|amount/i });
  await user.clear(amount);
  await user.type(amount, "250");
  await user.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("button", { name: "Edit 250 g butter" })).toHaveTextContent("250 g butter, cold");
  expect(side("As written").getByText("8 of the butter (Note 1)")).toBeInTheDocument();
  expect(screen.queryByTestId("style-finding")).not.toBeInTheDocument();
  expect(screen.queryByTestId("style-save-warning")).not.toBeInTheDocument();
  expect(model.restyleDraft).not.toHaveBeenCalled();

  await user.click(screen.getByRole("button", { name: "Save recipe" }));
  await waitFor(() => expect(model.createRestyledRecipe).toHaveBeenCalledOnce());
  const { data } = model.createRestyledRecipe.mock.calls[0]![0];
  expect(data.doc.parts[0].ingredients[0]).toMatchObject({ quantity: 250, unit: { name: "gram" }, definition: { name: "butter" } });
  expect(data.parts[0]).toMatchObject({ rows: [1, 0], notes: ["sifted", "cold"] });
});

test("Save as written keeps the lines the author's side shows, not one put right in the finished recipe", async () => {
  held = { current: null };
  rpc.createRecipe.mockClear();
  const user = userEvent.setup();
  await renderHeld(flagged({}));
  await user.click(await screen.findByRole("button", { name: "Edit 300 g flour" }));
  const note = within(screen.getByRole("dialog", { name: "Edit ingredient" })).getByRole("textbox", { name: /note/i });
  await user.clear(note);
  await user.type(note, "wholemeal");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("button", { name: "Edit 300 g flour" })).toHaveTextContent("300 g flour, wholemeal");
  await user.click(screen.getByRole("radio", { name: /As written/ }));
  await user.click(screen.getByRole("button", { name: "Save as written" }));
  await waitFor(() => expect(rpc.createRecipe).toHaveBeenCalledOnce());
  const saved = (rpc.createRecipe.mock.calls[0]![0] as unknown as { data: typeof buttered }).data;
  expect(saved.parts[0]!.ingredients.map((row) => row.note)).toEqual(["", ""]);
});

test("a line changed in the editor keeps the form; a line taken away has it filled again", async () => {
  held = { current: null };
  model.restyleDraft.mockClear();
  model.restyleDraft.mockImplementation(() => new Promise(() => {}));
  const first = await renderHeld(flagged({}));
  await screen.findByRole("button", { name: "Save recipe" });
  first.unmount();
  const rows = buttered.parts[0]!.ingredients;
  const withRows = (ingredients: typeof rows) => ({ ...buttered, parts: [{ ...buttered.parts[0]!, ingredients }] });

  const second = await renderHeld(flagged({}), withRows([rows[0]!, { ...rows[1]!, quantity: 350 }]));
  expect(await screen.findByRole("button", { name: "Edit 350 g flour" })).toBeInTheDocument();
  expect(side("As written").getByText("300 of the flour (Note 1)")).toBeInTheDocument();
  expect(model.restyleDraft).not.toHaveBeenCalled();
  second.unmount();

  await renderHeld(flagged({}), withRows([rows[0]!]));
  await waitFor(() => expect(model.restyleDraft).toHaveBeenCalledOnce());
});
