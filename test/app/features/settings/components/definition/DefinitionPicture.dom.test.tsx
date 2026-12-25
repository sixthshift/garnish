// A definition's picture in its sheet: put on from a file, and taken off, each saved at once.
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { DefinitionPicture } from "../../../../../../src/app/features/settings/components/definition/DefinitionPicture";
import { renderInRouter } from "../../../../../helpers/dom";

const rpc = vi.hoisted(() => ({ updateDefinition: vi.fn(async (_: unknown) => ({})) }));
vi.mock("../../../../../../src/api/rpc/ingredientDefinitions", () => rpc);
afterEach(() => vi.unstubAllGlobals());

test("an ingredient with none offers one, and a chosen file is sent to that ingredient", async () => {
  const fetcher = vi.fn(async () => Response.json({ image: "x.png" }));
  vi.stubGlobal("fetch", fetcher);
  await renderInRouter(<DefinitionPicture definition={{ id: "f1", name: "galangal", image: null }} />);
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.queryByRole("button", { name: "Remove picture" })).toBeNull();
  await userEvent.upload(screen.getByLabelText("Photo of galangal"), new File(["x"], "x.png", { type: "image/png" }));
  await waitFor(() => expect(fetcher).toHaveBeenCalledWith("/api/ingredients/f1/image", expect.objectContaining({ method: "POST" })));
});

test("a picture can be taken off", async () => {
  await renderInRouter(<DefinitionPicture definition={{ id: "f1", name: "galangal", image: "p.webp" }} />);
  expect(screen.getByRole("img", { name: "galangal" }).getAttribute("src")).toBe("/api/images/ingredients/p.webp");
  await userEvent.click(screen.getByRole("button", { name: "Remove picture" }));
  expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "f1", image: null } });
});
