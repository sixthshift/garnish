// The provider form, pressed: a save needs the key every time, the stored key
// is never in the form, and an endpoint that is not an address is refused here.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProviderForm } from "../../../../../../src/app/features/settings/components/ai/ProviderForm";
import { DEFAULT_AI_BASE_URL } from "../../../../../../src/server/ai/provider/api";
import { renderInRouter } from "../../../../../helpers/dom";

test("Gemini needs only a key: its endpoint is shown, filled in, and saved with the key, trimmed", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

  expect(screen.getByRole("radio", { name: "Google Gemini" }).getAttribute("aria-checked")).toBe("true");
  expect((screen.getByLabelText(/Endpoint/) as HTMLInputElement).value).toBe(DEFAULT_AI_BASE_URL);
  await user.type(screen.getByLabelText(/API key/), " a-key ");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).toHaveBeenCalledWith({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: "a-key" });
});

test("changing a service's endpoint alone is refused: the key starts empty and is asked for again", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="https://api.groq.com/openai/v1" onSave={onSave} onCancel={() => {}} />);

  expect((screen.getByLabelText(/Endpoint/) as HTMLInputElement).value).toBe("https://api.groq.com/openai/v1");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).value).toBe("");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).type).toBe("password");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByText("Enter the provider's API key.")).toBeTruthy();
});

test("a model server on the network may leave the key empty, and something is sent in its place", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

  await user.click(screen.getByRole("radio", { name: "On my network" }));
  await user.type(screen.getByLabelText(/Endpoint/), "http://ollama.lan:11434/v1/");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).toHaveBeenCalledWith({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "none" });
});

test("an endpoint that is empty, or not an http or https address, is refused before anything is sent", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

  await user.click(screen.getByRole("radio", { name: "Another service" }));
  await user.type(screen.getByLabelText(/API key/), "a-key");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(screen.getByText("Enter the provider's address.")).toBeTruthy();

  await user.type(screen.getByLabelText(/Endpoint/), "api.groq.com/openai/v1");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByText(/must be an http or https address/)).toBeTruthy();
});

test("a provider that did not answer says so in the form, and Cancel is offered only with a provider to go back to", async () => {
  await renderInRouter(<ProviderForm baseUrl="" onSave={() => {}} />);
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  expect(screen.queryByText(/Nothing was saved/)).toBeNull();

  await renderInRouter(
    <ProviderForm baseUrl="https://api.groq.com/openai/v1" onSave={() => {}} onCancel={() => {}} problem="The model provider rejected the API key." />
  );
  expect(screen.getByText(/rejected the API key\. Nothing was saved\./)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
});
