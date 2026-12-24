import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useState } from "react";
import { Segmented } from "../../../../../components/ui/Segmented";
import { messageFrom } from "../../../../../lib/errors";
import { DEFAULT_AI_BASE_URL, endpointUrl } from "../../../../../server/ai/provider/api";

/** The three kinds of provider the form offers. Each fills in what it can and words the rest for itself. */
export type ProviderKind = "gemini" | "service" | "network";

const KINDS: { value: ProviderKind; label: string }[] = [
  { value: "gemini", label: "Google Gemini" },
  { value: "service", label: "Another service" },
  { value: "network", label: "On my network" },
];

/** The kind a saved endpoint is: Gemini's own, a plain-http address as a model server on the LAN has, or another service. None saved starts on Gemini. Pure. */
export function providerKind(baseUrl: string): ProviderKind {
  if (baseUrl === "" || baseUrl === DEFAULT_AI_BASE_URL) return "gemini";
  return baseUrl.startsWith("http://") ? "network" : "service";
}

/** What is sent as the key when a model server on the LAN asks for none: the request format wants one, and the server ignores it. */
export const NO_KEY_NEEDED = "none";

/** The free tier's caveat, shown while the provider is Gemini. */
export const GEMINI_CAVEAT = "Gemini's free tier may train on what is sent to it. A paid provider, or a model on your network, avoids that.";

const ENDPOINT_HELP: Record<Exclude<ProviderKind, "gemini">, { description: string; placeholder: string }> = {
  service: {
    description: "The address of any service that accepts OpenAI-style chat requests, such as Groq or OpenRouter.",
    placeholder: "https://api.groq.com/openai/v1",
  },
  network: {
    description:
      "The address of a model server such as Ollama. Use its network address, not localhost: Garnish runs in a container, where localhost is the container itself.",
    placeholder: "http://ollama.lan:11434/v1",
  },
};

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
 * The provider, typed in the page where it is afterwards shown: which kind,
 * its endpoint — always in view, Gemini's filled in — and its key. The key
 * always starts empty, because the saved one never leaves the server, and is
 * asked for on every save; a model server on the LAN may leave it empty.
 * Connect hands the two to the page, which saves them only if the provider
 * answers; a refusal comes back as `problem` with everything typed still here.
 */
export function ProviderForm({ baseUrl, onSave, onCancel, busy = false, problem = null }: ProviderFormProps) {
  const [kind, setKind] = useState<ProviderKind>(providerKind(baseUrl));
  const [endpoint, setEndpoint] = useState(providerKind(baseUrl) === "gemini" ? "" : baseUrl);
  const [apiKey, setApiKey] = useState("");
  const [endpointError, setEndpointError] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);

  const submit = () => {
    let checked: string | null = null;
    if (kind === "gemini") checked = DEFAULT_AI_BASE_URL;
    else if (endpoint.trim() === "") setEndpointError("Enter the provider's address.");
    else {
      try {
        checked = endpointUrl(endpoint);
      } catch (error) {
        setEndpointError(messageFrom(error));
      }
    }
    if (checked !== null) setEndpointError(null);
    const key = apiKey.trim() === "" && kind === "network" ? NO_KEY_NEEDED : apiKey.trim();
    setKeyError(key === "" ? "Enter the provider's API key." : null);
    if (checked !== null && key !== "") onSave({ baseUrl: checked, apiKey: key });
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
      <FormField label="Provider">
        <Segmented
          label="Provider"
          // The track is the form's width, and three names share it on a phone.
          className="w-full [&>button]:min-w-0 [&>button]:px-1.5"
          options={KINDS}
          value={kind}
          onChange={(next) => {
            setKind(next);
            setEndpointError(null);
            setKeyError(null);
          }}
        />
      </FormField>
      {kind === "gemini" ? (
        <FormField label="Endpoint" description="Gemini's own address. Nothing to type.">
          <TextInput type="url" value={DEFAULT_AI_BASE_URL} readOnly disabled />
        </FormField>
      ) : (
        <FormField
          label="Endpoint"
          required
          description={ENDPOINT_HELP[kind].description}
          feedback={endpointError ? { message: endpointError, intent: "danger" } : undefined}
        >
          <TextInput
            type="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder={ENDPOINT_HELP[kind].placeholder}
            value={endpoint}
            disabled={busy}
            onChange={(event) => setEndpoint(event.target.value)}
          />
        </FormField>
      )}
      <FormField
        label="API key"
        required={kind !== "network"}
        description={
          kind === "gemini" ? (
            <>
              A key from{" "}
              <a className="underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                Google AI Studio
              </a>
              . Kept on this server and never shown again.
            </>
          ) : kind === "network" ? (
            "Leave it empty if your server asks for none. Kept on this server and never shown again."
          ) : (
            "Kept on this server and never shown again."
          )
        }
        feedback={keyError ? { message: keyError, intent: "danger" } : undefined}
      >
        <TextInput type="password" autoComplete="off" value={apiKey} disabled={busy} onChange={(event) => setApiKey(event.target.value)} />
      </FormField>
      <Muted as="p" className="text-sm">
        The provider is sent recipe text with each question: the recipe's words and your tag names, never pictures.
        {kind === "gemini" && ` ${GEMINI_CAVEAT}`}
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
