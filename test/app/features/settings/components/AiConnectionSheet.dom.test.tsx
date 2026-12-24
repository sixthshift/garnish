// The provider sheet, pressed: a save needs the key every time, the stored key
// is never in the form, and an endpoint that is not an address is refused here.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AiConnectionSheet } from "../../../../../src/app/features/settings/components/AiConnectionSheet";
import { DEFAULT_AI_BASE_URL } from "../../../../../src/server/ai/provider/api";
import { renderInRouter } from "../../../../helpers/dom";

test("an empty endpoint and a typed key save as Gemini's endpoint and the key, trimmed", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<AiConnectionSheet open baseUrl="" onSave={onSave} onCancel={() => {}} />);

  await user.type(screen.getByLabelText(/API key/), " a-key ");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(onSave).toHaveBeenCalledWith({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: "a-key" });
});

test("changing the endpoint alone is refused: the key starts empty and is asked for again", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<AiConnectionSheet open baseUrl="http://ollama.lan:11434/v1" onSave={onSave} onCancel={() => {}} />);

  expect((screen.getByLabelText(/Endpoint/) as HTMLInputElement).value).toBe("http://ollama.lan:11434/v1");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).value).toBe("");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).type).toBe("password");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByText("Enter the provider's API key.")).toBeTruthy();
});

test("an endpoint that is not an http or https address is refused before anything is sent", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<AiConnectionSheet open baseUrl="" onSave={onSave} onCancel={() => {}} />);

  await user.type(screen.getByLabelText(/Endpoint/), "api.groq.com/openai/v1");
  await user.type(screen.getByLabelText(/API key/), "a-key");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByText(/must be an http or https address/)).toBeTruthy();
});
