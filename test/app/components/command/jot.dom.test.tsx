// The command bar's "jot …" after a restore on another device (decisions.md
// row 244): the notebook changes waiting from before it are dropped, unsent,
// with a toast, and the note just typed is kept and sent.
import { toastStore } from "@sixthshift/design-system/overlay";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { DesktopLayout } from "../../../../src/app/desktop/components/DesktopLayout";
import { PanelSearch } from "../../../../src/app/model/panel";
import { NOTEBOOK_GENERATION_KEY, NOTEBOOK_QUEUE_KEY, notebookQueue } from "../../../../src/domain/notebook/components/notebookQueue";
import { atDesktop } from "../../../helpers/layout";

const rpc = vi.hoisted(() => ({ saveNote: vi.fn(async () => ({})), restoreGeneration: vi.fn(async () => ({ generation: 1 })) }));
vi.mock("../../../../src/api/rpc/recipes", () => ({ listRecipes: async () => [], getRecipe: vi.fn(), subRecipesOf: async () => [] }));
vi.mock("../../../../src/api/rpc/plan", () => ({ listPlanWeek: async () => [], addPlanEntry: vi.fn() }));
vi.mock("../../../../src/api/rpc/shopping", () => ({ addShoppingItems: vi.fn() }));
vi.mock("../../../../src/api/rpc/notebook", () => ({ saveNote: rpc.saveNote, deleteNote: vi.fn() }));
vi.mock("../../../../src/api/rpc/backup", () => ({ restoreGeneration: rpc.restoreGeneration }));

afterEach(() => {
  for (const record of toastStore.snapshot()) toastStore.remove(record.id);
});

atDesktop();

test("a jot after a restore drops the stale changes, keeps and sends the new note, and says both", async () => {
  // An edit waiting from before the restore, made under generation 0; the server is now at 1.
  localStorage.setItem(NOTEBOOK_GENERATION_KEY, "0");
  localStorage.setItem(NOTEBOOK_QUEUE_KEY, JSON.stringify([{ kind: "save", id: "old", text: "stale edit", at: "2026-12-01T10:00:00.000Z" }]));

  const root = createRootRoute({ validateSearch: PanelSearch, component: DesktopLayout });
  const home = createRoute({ getParentRoute: () => root, path: "/", component: () => <h1>Home</h1> });
  const router = createRouter({ routeTree: root.addChildren([home]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  render(<RouterProvider router={router as never} />);
  await screen.findByRole("heading", { name: "Home" });

  const user = userEvent.setup();
  await user.keyboard("{Control>}k{/Control}");
  await user.type(await screen.findByRole("combobox", { name: "Search, plan or add" }), "jot buy a wok");
  // The note is the bar's only option, so Enter chooses it.
  await screen.findByRole("option");
  await user.keyboard("{Enter}");

  await waitFor(() => expect(rpc.saveNote).toHaveBeenCalledOnce());
  expect(rpc.saveNote).toHaveBeenCalledWith({ data: expect.objectContaining({ text: "buy a wok" }) });
  expect(rpc.saveNote).not.toHaveBeenCalledWith({ data: expect.objectContaining({ id: "old" }) });
  await waitFor(() => expect(notebookQueue().list()).toEqual([]));
  const titles = toastStore.snapshot().map((record) => record.options.title);
  expect(titles).toContain("The notebook was restored from a backup, so the changes waiting on this device were dropped");
  expect(titles).toContain("Added “buy a wok” to the notebook");
});
