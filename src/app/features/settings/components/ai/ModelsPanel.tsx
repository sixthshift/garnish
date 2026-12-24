import { Badge } from "@sixthshift/design-system/badge";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { chooseAiModel } from "../../../../../api/rpc/ai";
import { toastError } from "../../../../../lib/toast";
import { AI_USE_LABELS, type AiUse, type ConnectionCheck, type OfferedModel, type StatusModel } from "../../../../../server/ai/client";
import { useSaved } from "../Saved";
import { SettingRow, SettingsPanel } from "../SettingsPanel";

/** The choice's value for "no model selected": the feature is off until one is. */
const NOT_SELECTED = "__none__";

/** The one choice's value while the features do not share a model. Never written: it only shows that they differ. */
const DIFFERENT = "__different__";

/** What each feature does with its model, in the household's words. */
const AI_USE_DOES: Record<AiUse, string> = {
  import: "Sorts an imported recipe into parts, reads a recipe out of pasted text and says what kind of dish it is.",
  restyle: "Puts a recipe's method in your house style.",
  cook: "Answers questions while you cook.",
};

/**
 * The model every feature shares: its name, null when none has a model, or
 * `undefined` when they differ. Pure.
 */
export function sharedModel(models: readonly StatusModel[]): string | null | undefined {
  const first = models[0]?.model ?? null;
  return models.every((row) => row.model === first) ? first : undefined;
}

/**
 * A dropdown's options: Not selected, the model selected now when the list
 * does not name it — so the choice still shows what is in use — and every
 * model the provider offers. There is no default: garnish cannot know which of
 * a provider's models can answer. Pure.
 */
export function modelOptions(selected: string | null, offered: readonly OfferedModel[] | null): { value: string; label: string }[] {
  const list = offered ?? [];
  const names = list.map((offer) => offer.name);
  return [
    { value: NOT_SELECTED, label: "Not selected" },
    ...(selected !== null && !names.includes(selected) ? [{ value: selected, label: selected }] : []),
    ...list.map((offer) => ({ value: offer.name, label: offer.name })),
  ];
}

/** The lead above the models: what to do next, or why nothing can be chosen. Pure. */
export function modelsLead(models: readonly StatusModel[], result: ConnectionCheck | null): string {
  if (result !== null && !result.ok) return "The provider's models can be chosen once it connects. The ones selected are still in use.";
  if (models.every((row) => row.model === null)) return "Choose a model to turn the features on. Garnish can't know which of a provider's models answers well.";
  return "A feature with no model is off. A change applies to the next question.";
}

/**
 * One dropdown of the provider's models, writing straight through: for one
 * feature, or for all of them at once. The list comes from the connection
 * check — no tokens — so until it answers, or when it fails, the dropdown
 * shows the model selected and cannot be opened.
 */
function ModelSelect({
  use,
  label,
  selected,
  offered,
  different = false,
}: {
  use: AiUse | "all";
  label: string;
  selected: string | null;
  offered: readonly OfferedModel[] | null;
  /** The features differ: shown as a choice of its own, which picking any model replaces. */
  different?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const saved = useSaved();

  const choose = async (value: string) => {
    if (value === DIFFERENT) return;
    setBusy(true);
    try {
      await chooseAiModel({ data: { use, model: value === NOT_SELECTED ? null : value } });
      await router.invalidate();
      saved();
    } catch (error) {
      toastError("Could not choose that model", error);
    } finally {
      setBusy(false);
    }
  };

  const options = modelOptions(selected, offered);
  return (
    <Select
      aria-label={label}
      options={different ? [{ value: DIFFERENT, label: "Different for each feature" }, ...options] : options}
      value={different ? DIFFERENT : (selected ?? NOT_SELECTED)}
      searchable={(offered?.length ?? 0) > 8}
      disabled={busy || offered === null}
      onValueChange={(value) => void choose(value)}
    />
  );
}

/**
 * The models: one choice that every feature uses, then the features, each
 * saying what it does and whether it is on. "A model for each feature" swaps
 * each feature's On or Off for a dropdown of its own, and starts on when the
 * features already differ. The database holds a model a feature either way;
 * the one choice writes all three.
 */
export function ModelsPanel({ models, result }: { models: readonly StatusModel[]; result: ConnectionCheck | null }) {
  const shared = sharedModel(models);
  const [perFeature, setPerFeature] = useState(shared === undefined);
  const offered = result?.ok ? result.offered : null;
  const listed = (use: AiUse) => (result?.ok ? result.models.find((row) => row.use === use)?.listed : undefined);

  return (
    <SettingsPanel title="Models" lead={modelsLead(models, result)}>
      <SettingRow label="Model" description="The model every feature asks.">
        <ModelSelect use="all" label="Model for every feature" selected={shared ?? null} different={shared === undefined} offered={offered} />
      </SettingRow>
      {models.map((row) => (
        <SettingRow key={row.use} label={AI_USE_LABELS[row.use]} description={AI_USE_DOES[row.use]}>
          {listed(row.use) === false && (
            <Badge variant="soft" intent="warning" title="The provider does not list this model. It may be misspelt, or an alias the provider accepts.">
              Not listed
            </Badge>
          )}
          {perFeature ? (
            <ModelSelect use={row.use} label={`${AI_USE_LABELS[row.use]} model`} selected={row.model} offered={offered} />
          ) : (
            <Badge variant="soft" intent={row.model === null ? "neutral" : "success"}>
              {row.model === null ? "Off" : "On"}
            </Badge>
          )}
        </SettingRow>
      ))}
      <SettingRow label="A model for each feature" description="Give a feature a different model, or turn one off, on its own.">
        <Switch aria-label="A model for each feature" checked={perFeature} onCheckedChange={setPerFeature} />
      </SettingRow>
    </SettingsPanel>
  );
}
