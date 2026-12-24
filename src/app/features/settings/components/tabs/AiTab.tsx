import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { removeAiConnection, saveAiConnection, testAiConnection } from "../../../../../api/rpc/ai";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { messageFrom } from "../../../../../lib/errors";
import { toastError } from "../../../../../lib/toast";
import type { AiStatus, ConnectionCheck } from "../../../../../server/ai/client";
import { ModelsPanel } from "../ai/ModelsPanel";
import { GEMINI_CAVEAT, ProviderForm } from "../ai/ProviderForm";
import { useSaved } from "../Saved";
import { SettingRow, SettingsColumn, SettingsPanel } from "../SettingsPanel";

/** What AI adds, and what is lost without it: the page's first words while it is off. */
const INTRO =
  "With a model, Garnish sorts an imported recipe into parts, reads a recipe out of pasted text, puts a method in your house style and answers questions while you cook. Everything else works without one, planning the week included.";

/** The connection row's badge and its line of words, from the last check; `checking` while one is out. Pure. */
export function connectionState(result: ConnectionCheck | null, checking: boolean): { badge: string; intent: "neutral" | "success" | "danger"; line: string } {
  if (checking || result === null) {
    return {
      badge: checking ? "Checking…" : "Not checked",
      intent: "neutral",
      line: "Asks the provider which models it offers, not for an answer, so it uses no tokens.",
    };
  }
  if (!result.ok) return { badge: "Not connected", intent: "danger", line: result.message };
  const count = result.offered.length;
  return {
    badge: "Connected",
    intent: "success",
    line: `The provider answered and offers ${count} ${count === 1 ? "model" : "models"}. The check uses no tokens.`,
  };
}

/**
 * The AI page, as one place in two states. Off, it is the provider's form, in
 * the page. On, it reads top to bottom as it was set up: the provider — its
 * endpoint, its key and whether it answers, checked as the page opens and
 * again on Check again — then the models, then turning it off. Change puts the
 * form back where the provider's rows are, so a provider is typed where it is
 * shown. Connect saves only a provider that answers. The key is never shown
 * back: only its last four characters come from the server.
 */
export function AiTab({ status }: { status: AiStatus }) {
  const router = useRouter();
  const saved = useSaved();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<ConnectionCheck | null>(null);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async () => {
    setChecking(true);
    try {
      setResult(await testAiConnection());
    } catch (error) {
      setResult({ ok: false, baseUrl: status.baseUrl, message: messageFrom(error) });
    } finally {
      setChecking(false);
    }
  };

  // The dropdowns need the provider's list, so the check runs once as the page opens.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per opening, not on every status change
  useEffect(() => {
    if (status.configured) void run();
  }, []);

  const save = async (connection: { baseUrl: string; apiKey: string }) => {
    setSaving(true);
    setProblem(null);
    try {
      const { check } = await saveAiConnection({ data: connection });
      if (!check.ok) {
        setProblem(check.message);
        return;
      }
      // The check that let the save through is the page's too: the dropdowns get this provider's models.
      setResult(check);
      setEditing(false);
      await router.invalidate();
      saved();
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
      toastError("Could not turn the AI off", error);
    } finally {
      setSaving(false);
    }
  };

  const connection = connectionState(result, checking);

  return (
    <SettingsColumn>
      {!status.configured || editing ? (
        <section className="flex flex-col gap-2" aria-label="Provider">
          <SectionTitle as="h2">Provider</SectionTitle>
          {!status.configured && (
            <Muted as="p" className="text-sm">
              {INTRO}
            </Muted>
          )}
          <Card variant="elevated" size="sm">
            <ProviderForm
              baseUrl={status.baseUrl}
              busy={saving}
              problem={problem}
              onSave={(next) => void save(next)}
              onCancel={
                status.configured
                  ? () => {
                      setEditing(false);
                      setProblem(null);
                    }
                  : undefined
              }
            />
          </Card>
        </section>
      ) : (
        <SettingsPanel title="Provider" foot={status.isDefaultProvider ? GEMINI_CAVEAT : undefined}>
          <SettingRow label="Endpoint" description={status.isDefaultProvider ? "Google Gemini" : undefined}>
            <code className="truncate text-sm">{status.baseUrl}</code>
            <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setEditing(true)}>
              Change
            </Button>
          </SettingRow>
          <SettingRow label="API key" description="Kept on this server and never shown. Change asks for it again.">
            {/* A fixed-length mask: the key never leaves the server, and neither does its length. */}
            <code className="text-sm text-fg-subtle" data-testid="ai-key-status">
              <span aria-hidden="true" className="text-[0.625rem] tracking-widest">
                ●●●●●●●●
              </span>
              {status.keyEnding !== null && <span aria-hidden="true">{status.keyEnding}</span>}
              <span className="sr-only">{status.keyEnding === null ? "Set" : `Set, ending in ${status.keyEnding}`}</span>
            </code>
          </SettingRow>
          <SettingRow label="Connection" description={<span role="status">{connection.line}</span>}>
            <Badge variant="soft" intent={connection.intent}>
              {connection.badge}
            </Badge>
            <Button type="button" variant="outline" intent="neutral" size="sm" loading={checking} onClick={() => void run()}>
              Check again
            </Button>
          </SettingRow>
        </SettingsPanel>
      )}

      {status.configured && <ModelsPanel models={status.models} result={result} />}

      {status.configured && (
        <SettingsPanel title="Turn off">
          <SettingRow
            label="Turn off AI"
            description="Deletes the key from this server. Model-backed actions leave the screens; recipes and the models chosen here are kept."
          >
            <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setRemoving(true)}>
              Turn off
            </Button>
          </SettingRow>
        </SettingsPanel>
      )}

      {removing && (
        <ConfirmDialog
          title="Turn off AI?"
          aria-label="Turn off AI"
          confirmLabel="Turn off"
          busy={saving}
          busyLabel="Turning off…"
          onCancel={() => !saving && setRemoving(false)}
          onConfirm={() => void remove()}
        >
          The key is deleted from this server and the AI is off until a provider is connected again. Recipes, and the models chosen here, are not touched.
        </ConfirmDialog>
      )}
    </SettingsColumn>
  );
}
