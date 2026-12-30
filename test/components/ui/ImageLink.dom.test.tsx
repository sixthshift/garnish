// An image by its address: pasted, typed, refused, and called off.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ImageUpload } from "../../../src/components/ui/ImageUpload";

const LINK = "https://recipes.example/soup.jpg";
const photo = new File(["photo"], "soup.jpg", { type: "image/jpeg" });

/** An upload inside a form, as the editor has it, with its link field open. */
async function opened(fromUrl: (url: string) => Promise<File>) {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(
    <form onSubmit={onSubmit}>
      <ImageUpload onSelect={onSelect} fromUrl={fromUrl} />
    </form>
  );
  await user.click(screen.getByRole("button", { name: "Use a link" }));
  const field = await screen.findByRole("textbox", { name: "Image link" });
  // Ready to paste into: nobody has to press the field first.
  await waitFor(() => expect(field).toHaveFocus());
  return { user, onSelect, onSubmit, field };
}

test("a pasted link gets the image at once, and the field closes", async () => {
  const fromUrl = vi.fn(async () => photo);
  const { user, onSelect } = await opened(fromUrl);
  await user.paste(` ${LINK}\n`);
  await waitFor(() => expect(onSelect).toHaveBeenCalledExactlyOnceWith(photo));
  expect(fromUrl).toHaveBeenCalledExactlyOnceWith(LINK);
  expect(screen.queryByRole("textbox", { name: "Image link" })).toBeNull();
});

test("a typed link waits for Enter, which does not submit the form around it", async () => {
  const fromUrl = vi.fn(async () => photo);
  const { user, onSelect, onSubmit, field } = await opened(fromUrl);
  await user.type(field, LINK);
  expect(fromUrl).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");
  await waitFor(() => expect(onSelect).toHaveBeenCalledExactlyOnceWith(photo));
  expect(onSubmit).not.toHaveBeenCalled();
});

test("a link that is no good says why and stays to be corrected", async () => {
  const { user, onSelect, field } = await opened(async () => {
    throw new Error("not a png, jpeg, webp or gif image");
  });
  await user.paste(LINK);
  expect(await screen.findByText("Couldn't use that link: not a png, jpeg, webp or gif image")).toBeInTheDocument();
  expect(field).toHaveValue(LINK);
  expect(screen.getByRole("button", { name: "Use image" })).toBeEnabled();
  expect(onSelect).not.toHaveBeenCalled();
});

test("closing the field while the image is on its way leaves the photo as it was", async () => {
  const pending = Promise.withResolvers<File>();
  const { user, onSelect } = await opened(() => pending.promise);
  await user.paste(LINK);
  expect(screen.getByRole("button", { name: "Getting image…" })).toBeDisabled();
  await user.keyboard("{Escape}");
  pending.resolve(photo);
  await pending.promise;
  expect(onSelect).not.toHaveBeenCalled();
});

test("no link button where the caller cannot fetch one", () => {
  render(<ImageUpload onSelect={() => {}} />);
  expect(screen.queryByRole("button", { name: "Use a link" })).toBeNull();
});
