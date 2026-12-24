import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { Select } from "@sixthshift/design-system/select";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { chooseAiModel, removeAiConnection, saveAiConnection, testAiConnection } from "../../../../../api/rpc/ai";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { messageFrom } from "../../../../../lib/errors";
import { toastError } from "../../../../../lib/toast";
import { AI_USE_LABELS, type AiStatus, type AiUse, type ConnectionCheck, type OfferedModel, type StatusModel } from "../../../../../server/ai/client";
import { AiConnectionSheet } from "../AiConnectionSheet";
import { useSaved } from "../Saved";
import { SettingRow, SettingsColumn, SettingsPanel } from "../SettingsPanel";

/** The choice's value for "no model selected": the feature is off until one is. */
const NOT_SELECTED = "__none__";

/**
 * The dropdown's options for one use: Not selected, the model selected now
 * when the list does not name it — so the choice still shows what is in use —
 * and every model the provider offers. There is no default: garnish cannot know which of a provider's models can answer. Pure.
 */
export function modelOptions(row: StatusModel, offered: readonly OfferedModel[] | null): { value: string; label: string }[] {
  const list = offered ?? [];
  const names = list.map((offer) => offer.name);
  return [
    { value: NOT_SELECTED, label: "Not selected" },
    ...(row.model !== null && !names.includes(row.model) ? [{ value: row.model, label: row.model }] : []),
    ...list.map((offer) => ({ value: offer.name, label: offer.name })),
  ];
}

/**
 * One use's model, chosen here from the models the provider offers. The list comes from the connection check the
 * tab runs on opening — no tokens — so until it answers, or when it fails, the
 * dropdown shows the model selected and cannot be opened. A choice writes
 * straight through; Not selected clears it, and the feature says so when used.
 */
export function ModelChoice({ row, offered }: { row: StatusModel; offered: readonly OfferedModel[] | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const saved = useSaved();

  const choose = async (value: string) => {
    setBusy(true);
    try {
      await chooseAiModel({ data: { use: row.use, model: value === NOT_SELECTED ? null : value } });
      await router.invalidate();
      saved();
    } catch (error) {
      toastError("Could not choose that model", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Select
      aria-label={`${AI_USE_LABELS[row.use]} model`}
      options={modelOptions(row, offered)}
      value={row.model ?? NOT_SELECTED}
      searchable={(offered?.length ?? 0) > 8}
      disabled={busy || offered === null}
      onValueChange={(value) => void choose(value)}
    />
  );
}

type Connected = Extract<ConnectionCheck, { ok: true }>;

/** The success message's title: whether every model is listed. Pure. */
export function connectedTitle(result: Connected): string {
  return result.models.every((row) => row.listed) ? "Connected" : "Connected, but a model is not listed";
}

/** What a successful check proved, in words: the key, and whether each model selected is offered. Pure. */
export function connectedMessage(result: Connected): string {
  const proved = "The key works";
  if (result.models.length === 0) return `${proved}. Select a model for each feature below.`;
  return result.models.every((row) => row.listed)
    ? `${proved}, and every model selected is offered.`
    : `${proved}. A model marked Not listed may be misspelt, or may be an alias the provider accepts without listing it.`;
}

/** The free tier's caveat, shown while the endpoint is Gemini's. */
const GEMINI_CAVEAT =
  "Gemini's free tier may train on what is sent to it — for an import, text only: the recipe's words and the household's tag names, never pictures or the page's code. Change the endpoint to a paid provider or a model on the LAN to avoid that.";

/**
 * The AI tab, in the order it is set up: the provider — its endpoint and key,
 * saved here and nowhere else; the connection, checked as the tab opens — the
 * provider's model list, so no tokens — and again on Test; and each use's
 * model, chosen here from that list. With no provider saved, only the first is
 * drawn. The key is typed here and never shown back: only its last four
 * characters come from the server.
 */
export function AiTab({ status }: { status: AiStatus }) {
  const router = useRouter();
  const saved = useSaved();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ConnectionCheck | null>(null);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    try {
      setResult(await testAiConnection());
    } catch (error) {
      setResult({ ok: false, baseUrl: status.baseUrl, message: messageFrom(error) });
    } finally {
      setBusy(false);
    }
  };

  // The dropdowns need the provider's list, so the check runs once as the tab opens.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per opening, not on every status change
  useEffect(() => {
    if (status.configured) void run();
  }, []);

  const save = async (connection: { baseUrl: string; apiKey: string }) => {
    setSaving(true);
    setProblem(null);
    try {
      await saveAiConnection({ data: connection });
      setEditing(false);
      await router.invalidate();
      saved();
      // The new key and endpoint are proved at once, and the dropdowns get the new provider's models.
      await run();
    } catch (error) {
      setProblem(messageFrom(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await removeAiConnection();
      setRemoving(false);
      setResult(null);
      await router.invalidate();
    } catch (error) {
      toastError("Could not remove the provider", error);
    } finally {
      setSaving(false);
    }
  };

  const listed = (use: AiUse) => (result?.ok ? result.models.find((row) => row.use === use)?.listed : undefined);
  const offered = result?.ok ? result.offered : null;

  return (
    <SettingsColumn>
      <SettingsPanel
        title="Provider"
        lead="Any model API that accepts OpenAI-style chat requests, reached with an API key. Without one, an import is read by rules alone, pasted prose is sorted by hand on Check, and restyle and the cooking assistant are unavailable; everything else works, planning the week included."
        foot={status.isDefaultProvider ? GEMINI_CAVEAT : undefined}
      >
        {status.configured ? (
          <>
            <SettingRow label="Endpoint">
              <code className="truncate text-sm">{status.baseUrl}</code>
            </SettingRow>
            <SettingRow label="API key" description="Kept on this server and never shown.">
              {/* A fixed-length mask: the key never leaves the server, and neither does its length. */}
              <code className="text-sm text-fg-subtle" data-testid="ai-key-status">
                <span aria-hidden="true" className="text-[0.625rem] tracking-widest">
                  ●●●●●●●●
                </span>
                {status.keyEnding !== null && <span aria-hidden="true">{status.keyEnding}</span>}
                <span className="sr-only">{status.keyEnding === null ? "Set" : `Set, ending in ${status.keyEnding}`}</span>
              </code>
            </SettingRow>
            <SettingRow label="Change provider" description="A new endpoint or a new key. The key is typed again either way.">
              <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setEditing(true)}>
                Change
              </Button>
              <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setRemoving(true)}>
                Remove
              </Button>
            </SettingRow>
          </>
        ) : (
          <SettingRow label="No provider" description="Add a provider's API key to turn the AI on.">
            <Button type="button" variant="solid" intent="brand" size="sm" onClick={() => setEditing(true)}>
              Set up
            </Button>
          </SettingRow>
        )}
      </SettingsPanel>

      {status.configured && (
        <SettingsPanel title="Connection">
          <SettingRow label="Test connection" description="Asks the provider which models it offers, not for an answer, so it uses no tokens.">
            <Button type="button" variant="outline" intent="neutral" size="sm" loading={busy} onClick={() => void run()}>
              {result === null ? "Test" : "Test again"}
            </Button>
          </SettingRow>
        </SettingsPanel>
      )}

      {result && !result.ok && (
        <Message intent="danger" size="sm" title="Could not connect">
          {result.message}
        </Message>
      )}
      {result?.ok && (
        <Message intent={result.models.every((row) => row.listed) ? "success" : "warning"} size="sm" title={connectedTitle(result)}>
          {connectedMessage(result)}
        </Message>
      )}

      {status.configured && (
        <SettingsPanel
          title="Models"
          lead="Each feature's model, chosen from the ones the provider offers. A feature with none selected is off until one is. A change applies to the next question."
        >
          {status.models.map((row) => (
            <SettingRow key={row.use} label={AI_USE_LABELS[row.use]}>
              <ModelChoice row={row} offered={offered} />
              {listed(row.use) === false && (
                <Badge variant="soft" intent="warning">
                  Not listed
                </Badge>
              )}
            </SettingRow>
          ))}
        </SettingsPanel>
      )}

      {editing && (
        <AiConnectionSheet
          open
          baseUrl={status.baseUrl}
          busy={saving}
          problem={problem}
          onCancel={() => {
            if (saving) return;
            setEditing(false);
            setProblem(null);
          }}
          onSave={(connection) => void save(connection)}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Remove the provider?"
          aria-label="Remove the provider"
          confirmLabel="Remove"
          busy={saving}
          busyLabel="Removing…"
          onCancel={() => !saving && setRemoving(false)}
          onConfirm={() => void remove()}
        >
          The key is deleted from this server and the AI is off until a provider is set up again. Recipes, and the models chosen below, are not touched.
        </ConfirmDialog>
      )}
    </SettingsColumn>
  );
}
