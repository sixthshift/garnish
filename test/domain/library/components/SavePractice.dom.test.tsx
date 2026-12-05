// A practice recipe's "Save to my recipes" (decisions.md row 236): pressed, it saves through the
// server's import save and links to the recipe made; one saved before is named instead.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { savePracticeRecipe } from "../../../../src/api/rpc/library";
import { SavePractice } from "../../../../src/domain/library/components/SavePractice";
import { renderInRouter } from "../../../helpers/dom";

vi.mock("../../../../src/api/rpc/library", () => ({ savePracticeRecipe: vi.fn() }));
const save = vi.mocked(savePracticeRecipe);

describe("Save to my recipes", () => {
  test("saves the lesson's recipe and links to the one made", async () => {
    save.mockResolvedValueOnce({ status: "saved", name: "Braised beef shin", slug: "braised-beef-shin", foodsCreated: [], unitsCreated: [] });
    const user = userEvent.setup();
    await renderInRouter(<SavePractice slug="braising" index={0} name="Braised beef shin" />);
    await user.click(screen.getByRole("button", { name: "Save Braised beef shin to my recipes" }));
    expect(save).toHaveBeenCalledWith({ data: { slug: "braising", index: 0 } });
    expect(await screen.findByRole("status")).toHaveTextContent("Saved to your recipes: Braised beef shin");
    expect(screen.getByRole("link", { name: "Braised beef shin" })).toHaveAttribute("href", "/recipes/braised-beef-shin");
  });

  test("one saved before is named, not saved again", async () => {
    save.mockResolvedValueOnce({ status: "duplicate", existing: { id: crypto.randomUUID(), name: "Braised beef shin", slug: "braised-beef-shin" } });
    const user = userEvent.setup();
    await renderInRouter(<SavePractice slug="braising" index={0} name="Braised beef shin" />);
    await user.click(screen.getByRole("button", { name: "Save Braised beef shin to my recipes" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Already in your recipes: Braised beef shin");
  });
});
