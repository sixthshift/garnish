import { expect, test, vi } from "vitest";
import { savePicture } from "../../../../../src/domain/recipes/components/editor/importedImage";
import { uploadRecipeImage } from "../../../../../src/lib/images";

vi.mock("../../../../../src/lib/images", () => ({ uploadRecipeImage: vi.fn() }));

test("saving while the import picture downloads waits for the same file", async () => {
  const pending = Promise.withResolvers<File>();
  const file = new File(["photo"], "tart.jpg");
  const saving = savePicture("tart", { url: "https://recipes.example/photo.jpg", download: pending.promise });
  expect(uploadRecipeImage).not.toHaveBeenCalled();
  pending.resolve(file);
  await expect(saving).resolves.toBeNull();
  expect(uploadRecipeImage).toHaveBeenCalledOnce();
  expect(uploadRecipeImage).toHaveBeenCalledWith("tart", file);
});

test("a failed upload reports a warning after the recipe was saved", async () => {
  vi.mocked(uploadRecipeImage).mockRejectedValueOnce(new Error("Image too large"));
  await expect(savePicture("pie", new File(["photo"], "pie.jpg"))).resolves.toBe("Image too large");
});
