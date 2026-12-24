import { FormField } from "@sixthshift/design-system/form-field";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useState } from "react";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { Sheet } from "../../../../components/ui/Sheet";
import { messageFrom } from "../../../../lib/errors";
import { DEFAULT_AI_BASE_URL, endpointUrl } from "../../../../server/ai/provider/api";

export type AiConnectionSheetContentProps = {
  /** The endpoint saved now, or empty when none is. */
  baseUrl: string;
  onSave: (connection: { baseUrl: string; apiKey: string }) => void;
  onCancel: () => void;
  busy?: boolean;
  /** Why the last save was refused, in the server's words. */
  problem?: string | null;
};

/**
 * The provider's endpoint and key. The endpoint starts as the one saved; the
 * key always starts empty, because the saved one never leaves the server, and
 * is asked for on every save.
 */
export function AiConnectionSheetContent({ baseUrl, onSave, onCancel, busy = false, problem = null }: AiConnectionSheetContentProps) {
  const [endpoint, setEndpoint] = useState(baseUrl === DEFAULT_AI_BASE_URL ? "" : baseUrl);
  const [apiKey, setApiKey] = useState("");
  const [endpointError, setEndpointError] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);

  const submit = () => {
    let checked: string | null = null;
    try {
      checked = endpointUrl(endpoint);
      setEndpointError(null);
    } catch (error) {
      setEndpointError(messageFrom(error));
    }
    const key = apiKey.trim();
    setKeyError(key === "" ? "Enter the provider's API key." : null);
    if (checked !== null && key !== "") onSave({ baseUrl: checked, apiKey: key });
  };

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">Model provider</h2>
      </Sheet.Header>
      <Sheet.Body>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <FormField
            label="Endpoint"
            description="The address of any model API that accepts OpenAI-style chat requests. Leave it empty for Google Gemini."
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
          <FormField
            label="API key"
            required
            description="Kept on this server and never shown again. A model server that needs no key, such as Ollama, still wants something typed here."
            feedback={(keyError ?? problem) ? { message: keyError ?? problem ?? "", intent: "danger" } : undefined}
          >
            <TextInput type="password" autoComplete="off" value={apiKey} disabled={busy} onChange={(event) => setApiKey(event.target.value)} />
          </FormField>
        </form>
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={submit} />
    </>
  );
}

export type AiConnectionSheetProps = AiConnectionSheetContentProps & { open: boolean };

export function AiConnectionSheet({ open, ...props }: AiConnectionSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label="Model provider">
      <AiConnectionSheetContent {...props} />
    </Sheet>
  );
}
