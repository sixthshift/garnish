// The provider form, pressed: an endpoint and a key and no kinds, the stored key
// never in the form, and an endpoint that is not an address refused here.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProviderForm } from "../../../../../../src/app/features/settings/components/ai/ProviderForm";
import { DEFAULT_AI_BASE_URL } from "../../../../../../src/server/ai/provider/api";
import { renderInRouter } from "../../../../../helpers/dom";

test("the form is an endpoint and a key: both are saved as typed, trimmed, and the trailing slash dropped", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

  expect(screen.queryByRole("radio")).toBeNull();
  expect((screen.getByLabelText(/Endpoint/) as HTMLInputElement).value).toBe("");
  await user.type(screen.getByLabelText(/Endpoint/), ` ${DEFAULT_AI_BASE_URL}/ `);
  await user.type(screen.getByLabelText(/API key/), " a-key ");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).toHaveBeenCalledWith({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: "a-key" });
});

test("Gemini's caveat shows only while the endpoint typed is Gemini's", async () => {
  const user = userEvent.setup();
  await renderInRouter(<ProviderForm baseUrl="" onSave={() => {}} />);

  expect(screen.queryByText(/free tier may train/)).toBeNull();
  await user.type(screen.getByLabelText(/Endpoint/), `${DEFAULT_AI_BASE_URL}/`);
  expect(screen.getByText(/free tier may train/)).toBeTruthy();
});

test("Change shows the saved endpoint and never the key, which starts empty", async () => {
  await renderInRouter(<ProviderForm baseUrl="https://api.groq.com/openai/v1" onSave={() => {}} onCancel={() => {}} />);

  expect((screen.getByLabelText(/Endpoint/) as HTMLInputElement).value).toBe("https://api.groq.com/openai/v1");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).value).toBe("");
  expect((screen.getByLabelText(/API key/) as HTMLInputElement).type).toBe("password");
});

test("the key may be left empty for a model server that asks for none, and something is sent in its place", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

  await user.type(screen.getByLabelText(/Endpoint/), "http://ollama.lan:11434/v1/");
  await user.click(screen.getByRole("button", { name: "Connect" }));
  expect(onSave).toHaveBeenCalledWith({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "none" });
});

test("an endpoint that is empty, or not an http or https address, is refused before anything is sent", async () => {
  const user = userEvent.setup();
  const onSave = vi.fn();
  await renderInRouter(<ProviderForm baseUrl="" onSave={onSave} />);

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
