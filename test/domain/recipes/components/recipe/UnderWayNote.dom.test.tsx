// The note over a recipe the model still works on: it says so, follows it from the reading to the steps alone, and has the
// page read again once the work is over and nothing is open over it.
import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ASK_EVERY_MS, UnderWayNote } from "../../../../../src/domain/recipes/components/recipe/UnderWayNote";
import { renderInRouter } from "../../../../helpers/dom";

const ai = vi.hoisted(() => ({ recipeUnderWay: vi.fn() }));
vi.mock("../../../../../src/api/rpc/ai", () => ai);

const nextAsk = () => act(() => vi.advanceTimersByTimeAsync(ASK_EVERY_MS));
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  ai.recipeUnderWay.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  document.querySelector("[data-over]")?.remove();
});

test("it says the recipe is still being read, and the page is read again when that is over", async () => {
  ai.recipeUnderWay.mockResolvedValueOnce("reading").mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce("styling").mockResolvedValue(null);
  const { router } = await renderInRouter(<UnderWayNote recipeId="soup" initial="reading" />);
  const again = vi.spyOn(router, "invalidate").mockResolvedValue(undefined);
  expect(screen.getByRole("status")).toHaveTextContent("Still being read");
  await nextAsk();
  await nextAsk();
  expect(screen.getByRole("status")).toHaveTextContent("Still being read");
  await nextAsk();
  expect(screen.getByRole("status")).toHaveTextContent("The steps are being laid out");
  expect(again).not.toHaveBeenCalled();
  await nextAsk();
  expect(again).toHaveBeenCalledOnce();
});

test("a sheet open over the page is not taken away: the page waits for it to close", async () => {
  ai.recipeUnderWay.mockResolvedValue(null);
  const { router, unmount } = await renderInRouter(<UnderWayNote recipeId="soup" initial="reading" />);
  const again = vi.spyOn(router, "invalidate").mockResolvedValue(undefined);
  const sheet = document.createElement("div");
  sheet.setAttribute("role", "dialog");
  sheet.dataset.over = "";
  document.body.append(sheet);
  await nextAsk();
  expect(again).not.toHaveBeenCalled();
  sheet.remove();
  await nextAsk();
  expect(again).toHaveBeenCalledOnce();
  unmount();
  await nextAsk();
  expect(ai.recipeUnderWay).toHaveBeenCalledTimes(2);
});
