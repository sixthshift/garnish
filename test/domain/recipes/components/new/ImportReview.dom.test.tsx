// An import's Review pressed: Cancel is its way out (critique #11), Edit details
// goes to the editor and back without filling the form again, Skip shows the
// steps as written, and a form that fails leaves Save working. A form
// that comes back is saved as one. The model is faked: nothing here may reach a
// hosted model.
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type FilledForm, ImportReview, type ImportReviewProps } from "../../../../../src/domain/recipes/components/new/ImportReview";
import { draftFromInput, emptyDraft } from "../../../../../src/domain/recipes/draft";
import { recipeInputSchema } from "../../../../../src/domain/recipes/recipe";
import { formedStep, restyledAction, styleAnswer } from "../../../../helpers/restyle";

const model = vi.hoisted(() => ({ restyleDraft: vi.fn((): Promise<unknown> => new Promise(() => {})), createRestyledRecipe: vi.fn() }));
vi.mock("../../../../../src/server/ai/restyle", () => model);
const rpc = vi.hoisted(() => ({
  createRecipe: vi.fn(async (_: { data: { name: string } }) => ({ id: "99999999-9999-4999-8999-999999999999", slug: "kung-pao-chicken" })),
}));
vi.mock("../../../../../src/api/rpc/recipes", async (importOriginal) => ({ ...(await importOriginal<object>()), createRecipe: rpc.createRecipe }));

type Stage = Partial<ImportReviewProps> & { draft: ImportReviewProps["draft"] };
const read: ImportReviewProps["read"] = { draft: emptyDraft(), facts: { knownDefinitions: new Set(), matched: {} }, note: null, duplicate: null };

async function renderStage(props: Stage) {
  const rootRoute = createRootRoute({
    component: () => <ImportReview picture={null} read={read} filled={{ current: null }} onEdit={() => {}} onCancel={() => {}} {...props} />,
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
