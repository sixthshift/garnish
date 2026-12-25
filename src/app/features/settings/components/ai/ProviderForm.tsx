import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useState } from "react";
import { messageFrom } from "../../../../../lib/errors";
import { DEFAULT_AI_BASE_URL, endpointUrl } from "../../../../../server/ai/provider/api";

/** What is sent as the key when a model server on the LAN asks for none: the request format wants one, and the server ignores it. */
export const NO_KEY_NEEDED = "none";

/** The free tier's caveat, shown while the provider is Gemini. */
export const GEMINI_CAVEAT = "Gemini's free tier may train on what is sent to it. A paid provider, or a model on your network, avoids that.";

/** Whether what is typed is Gemini's own address, however it is spaced or slashed. Pure. */
export function isGemini(typed: string): boolean {
  return typed.trim().replace(/\/+$/, "") === DEFAULT_AI_BASE_URL;
}

export type ProviderFormProps = {
  /** The endpoint saved now, or empty when none is. */
  baseUrl: string;
  onSave: (connection: { baseUrl: string; apiKey: string }) => void;
  /** Given when there is a saved provider to go back to: the form then offers Cancel. */
  onCancel?: () => void;
  busy?: boolean;
  /** Why the provider did not answer, or why the server refused the save, in its words. */
  problem?: string | null;
};

/**
 * The provider, typed in the page where it is afterwards shown: its endpoint
 * and its key, and nothing else, since every provider Garnish reaches takes the
 * same request. The key always starts empty, because the saved one never
 * leaves the server, and is asked for on every save; it may be left empty for
 * a model server that asks for none. Connect hands the two to the page, which
 * saves them only if the provider answers; a refusal comes back as `problem`
 * with everything typed still here.
 */
export function ProviderForm({ baseUrl, onSave, onCancel, busy = false, problem = null }: ProviderFormProps) {
  const [endpoint, setEndpoint] = useState(baseUrl);
  const [apiKey, setApiKey] = useState("");
  const [endpointError, setEndpointError] = useState<string | null>(null);

  const submit = () => {
    if (endpoint.trim() === "") {
      setEndpointError("Enter the provider's address.");
      return;
    }
    let checked: string;
    try {
      checked = endpointUrl(endpoint);
    } catch (error) {
      setEndpointError(messageFrom(error));
      return;
    }
    setEndpointError(null);
    onSave({ baseUrl: checked, apiKey: apiKey.trim() === "" ? NO_KEY_NEEDED : apiKey.trim() });
  };

  return (
    <form
      // The form words its own refusals, beside the field, so the browser's bubbles are off.
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <FormField
        label="Endpoint"
        required
        description="The address of any service that accepts OpenAI-style chat requests, such as Gemini, Groq or OpenRouter, or of a model server on your network, such as Ollama. For a model server use its network address, not localhost: Garnish runs in a container, where localhost is the container itself."
        feedback={endpointError ? { message: endpointError, intent: "danger" } : undefined}
      >
        <TextInput
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={DEFAULT_AI_BASE_URL}
          value={endpoint}
          disabled={busy}
          onChange={(event) => setEndpoint(event.target.value)}
        />
      </FormField>
      <FormField label="API key" description="Kept on this server and never shown again. Leave it empty if your model server asks for none.">
        <TextInput type="password" autoComplete="off" value={apiKey} disabled={busy} onChange={(event) => setApiKey(event.target.value)} />
      </FormField>
      <Muted as="p" className="text-sm">
        The provider is sent recipe text with each question: the recipe's words and your tag names, never pictures.
        {isGemini(endpoint) && ` ${GEMINI_CAVEAT}`}
      </Muted>
      {problem !== null && (
        <Message intent="danger" size="sm" title="Could not connect">
          {problem} Nothing was saved.
        </Message>
      )}
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" intent="neutral" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="solid" intent="brand" loading={busy}>
          Connect
        </Button>
      </div>
    </form>
  );
}
