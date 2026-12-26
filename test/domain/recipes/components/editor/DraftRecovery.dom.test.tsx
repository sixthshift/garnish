import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { RecipeForm } from "../../../../../src/domain/recipes/components/editor/RecipeForm";
import { emptyDraft, getDraft, putDraft } from "../../../../../src/domain/recipes/draft";
import { renderInRouter } from "../../../../helpers/dom";
import { memoryStorage } from "../../../../helpers/storage";

const { createRecipe } = vi.hoisted(() => ({ createRecipe: vi.fn() }));
vi.mock("../../../../../src/api/rpc/recipes", async (importOriginal) => ({ ...(await importOriginal<object>()), createRecipe }));

test("a draft is kept while its save fails, and gone once the recipe is stored", async () => {
  const user = userEvent.setup();
  const storage = memoryStorage();
  await renderInRouter(<RecipeForm initial={emptyDraft()} units={[]} tags={[]} storage={storage} />);
  await user.type(screen.getByRole("textbox", { name: /^Name/ }), "Tart");
  const save = screen.getByRole("button", { name: "Create recipe" });

  createRecipe.mockRejectedValueOnce(new Error("The server is away"));
  await user.click(save);
  await waitFor(() => expect(createRecipe).toHaveBeenCalledTimes(1));
  expect(getDraft(storage)?.draft.name).toBe("Tart");

  createRecipe.mockResolvedValueOnce({ id: "99999999-9999-4999-8999-999999999999", slug: "tart" });
  await waitFor(() => expect(save).toBeEnabled());
  await user.click(save);
  await waitFor(() => expect(storage.size()).toBe(0));
});

test("undoing the last edit clears this draft and leaves another tab's replacement alone", async () => {
  const user = userEvent.setup();
  const storage = memoryStorage();
  const initial = { ...emptyDraft(), name: "Tart" };
  await renderInRouter(<RecipeForm initial={initial} units={[]} tags={[]} storage={storage} />);
  const name = screen.getByRole("textbox", { name: /^Name/ });
  await user.type(name, "s");
  expect(getDraft(storage)?.draft.name).toBe("Tarts");
  await user.keyboard("{Backspace}");
  expect(getDraft(storage)).toBeNull();
  await user.type(name, "s");
  putDraft(storage, "new", { ...initial, name: "Another tab" }, false);
  await user.keyboard("{Backspace}");
  expect(getDraft(storage)?.draft.name).toBe("Another tab");
});

test.each(["full", "changed", "copied"])("resuming a draft from another tab when storage is %s", async (state) => {
  const storage = memoryStorage();
  const initial = emptyDraft();
  putDraft(storage, "new.other", { ...initial, name: "Pie" }, false);
  await renderInRouter(<RecipeForm initial={initial} units={[]} tags={[]} storage={storage} />);
  if (state === "full")
    storage.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  if (state === "changed") putDraft(storage, "new.other", { ...initial, name: "Pie and mash" }, false);
  await userEvent.setup().click(screen.getByRole("button", { name: "Resume" }));
  expect(screen.getByRole("textbox", { name: /^Name/ })).toHaveValue("Pie");
  expect(getDraft(storage)?.draft.name).toBe(state === "full" ? undefined : "Pie");
  expect(getDraft(storage, "new.other")?.draft.name).toBe(state === "copied" ? undefined : state === "changed" ? "Pie and mash" : "Pie");
});
