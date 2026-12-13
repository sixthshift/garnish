import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { useEffect, useState } from "react";
import { reorderPlanRules, resetPlanRules, updatePlanRule } from "../../../../../api/rpc/planner";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { ReorderList } from "../../../../../components/ui/ReorderList";
import { slotPool } from "../../../../../domain/plan/plan";
import {
  type DayTemplate,
  describeDay,
  describeRule,
  type OverdueParams,
  type PlanRuleSettings,
  readiness,
  type StoredPlanRule,
} from "../../../../../domain/plan/planner";
import type { FacetLayer, RecipeSummary } from "../../../../../domain/recipes/recipe";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { DaySheet } from "../planner/DaySheet";
import { ASKABLE_LAYERS, dayLine, mustRules, RULE_NAMES, valueLabel, valueOptions, WEEKDAY_NAMES, weekOptions } from "../planner/labels";
import { type EditableRule, isEditable, RuleSheet } from "../planner/RuleSheet";
import { useSaved } from "../Saved";
import { SettingRow, SettingsColumn, SettingsPanel } from "../SettingsPanel";

export type PlannerTabProps = {
  /** The planner's rules, each its own or its default, in order (decisions.md rows 264 and 265). */
  rules: readonly StoredPlanRule[];
  /** Every recipe: what the planner can see is counted from the dinners among them. */
  recipes: readonly RecipeSummary[];
};

const AUTO = "auto";

/**
 * Settings › Planner: the rules Plan the week plans by (decisions.md rows 264
 * and 265). What the planner can see of the library; the week's template, a
 * day at a time; the must rules in the order they give way; how what is due
 * comes back; and the tie-breaks. Every change saves at once.
 */
export function PlannerTab({ rules, recipes }: PlannerTabProps) {
  const mutate = useMutate();
  const saved = useSaved();
  const [order, setOrder] = useState(() => mustRules(rules));
  const [day, setDay] = useState<number | null>(null);
  const [editing, setEditing] = useState<EditableRule | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  useEffect(() => setOrder(mustRules(rules)), [rules]);

  const rule = <T extends PlanRuleSettings["type"]>(type: T) => rules.find((r) => r.type === type) as Extract<StoredPlanRule, { type: T }>;
  const template = rule("template");
  const overdue = rule("overdue");
  const seen = readiness(
    slotPool(recipes, "dinner").map((r) => ({ facets: r.facets, totalTime: r.totalTime, lastMade: r.lastMade })),
    rules
  );
  const auto = Math.round(seen.autoWeeks);

  const write = async (data: Parameters<typeof updatePlanRule>[0]["data"], failure: string) => {
    setBusy(true);
    try {
      await mutate(() => updatePlanRule({ data }));
      saved();
      return true;
    } catch (error) {
      toastError(failure, error);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveDay = async (index: number, next: DayTemplate) => {
    const days = template.params.days.map((d, i) => (i === index ? next : d));
    if (await write({ type: "template", params: { days } }, "Could not save the day")) setDay(null);
  };

  const saveOverdue = (params: OverdueParams) => void write({ type: "overdue", params }, "Could not save how what is due comes back");

  const persistOrder = async (next: StoredPlanRule[]) => {
    setOrder(next);
    try {
      await mutate(() => reorderPlanRules({ data: { types: next.map((r) => r.type) } }));
      saved();
    } catch (error) {
      setOrder(mustRules(rules));
      toastError("Could not reorder the rules", error);
    }
  };

  return (
    <SettingsColumn>
      <SettingsPanel
        title="What the planner sees"
        lead="Plan the week reads what you have said about your recipes. A gap makes it less sure, never wrong: a recipe that hasn't said something is let through."
      >
        <SettingRow label="Dinners" description="Mains, soups, salads, and anything whose course isn't said.">
          <span className="text-sm tabular-nums">{seen.dinners}</span>
        </SettingRow>
        <SettingRow label="Weeknight, weekend, neither" description="Neither goes on any night.">
          <span className="text-sm tabular-nums">{`${seen.weeknight} · ${seen.weekend} · ${seen.unmarked}`}</span>
        </SettingRow>
        <SettingRow label="No main ingredient" description="Not two nights running can't see these.">
          <span className="text-sm tabular-nums">{seen.noMainIngredient}</span>
        </SettingRow>
        <SettingRow label="No time" description="A night's time limit lets these through.">
          <span className="text-sm tabular-nums">{seen.noTime}</span>
        </SettingRow>
        <SettingRow label="Never marked made" description="No Made this logged. The planner also counts a dinner planned on a day gone by as made.">
          <span className="text-sm tabular-nums">{seen.neverMade}</span>
        </SettingRow>
      </SettingsPanel>

      <SettingsPanel title="Your week" lead="What each night is. The planner fills a night only as its day asks.">
        {template.params.days.map((d, i) => (
          <SettingRow key={WEEKDAY_NAMES[i]} label={WEEKDAY_NAMES[i]} description={dayLine(d, describeDay)}>
            <Button type="button" variant="outline" intent="neutral" size="sm" aria-label={`Edit ${WEEKDAY_NAMES[i]}`} onClick={() => setDay(i)}>
              Edit
            </Button>
          </SettingRow>
        ))}
      </SettingsPanel>

      <section className="flex flex-col gap-2" aria-label="Rules">
        <SectionTitle as="h2">Rules</SectionTitle>
        <Muted as="p" className="text-sm">
          Kept whenever the library can keep them. When it can't, the lowest gives way first, and Plan the week says which.
        </Muted>
        <Card variant="elevated" size="sm">
          <ReorderList
            items={order}
            keyOf={(r) => r.type}
            itemName="rule"
            narrow="above"
            onReorder={(next) => void persistOrder(next)}
            renderItem={(r) => (
              <div className="flex items-start gap-3 rounded-md px-3 py-2">
                <Switch
                  checked={r.enabled}
                  aria-label={RULE_NAMES[r.type]}
                  className="mt-0.5"
                  disabled={busy}
                  onCheckedChange={(enabled) => void write({ type: r.type, enabled }, "Could not change the rule")}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-medium">{RULE_NAMES[r.type]}</span>
                  <Muted as="span" className="text-sm">
                    {r.type === "template" ? "Each night as set in Your week." : describeRule(r)}
                  </Muted>
                </div>
                {isEditable(r) && (
                  <Button type="button" variant="outline" intent="neutral" size="sm" aria-label={`Edit ${RULE_NAMES[r.type]}`} onClick={() => setEditing(r)}>
                    Edit
                  </Button>
                )}
              </div>
            )}
          />
        </Card>
      </section>

      <DueSettings params={overdue.params} auto={auto} busy={busy} onChange={saveOverdue} />

      <SettingsPanel title="Between equals" lead="When two weeks are as due as each other, these decide. None outweighs a dish being more overdue.">
        {(["season", "liked", "shared"] as const).map((type) => (
          <SettingRow key={type} label={RULE_NAMES[type]} description={describeRule(rule(type))}>
            <Switch
              checked={rule(type).enabled}
              aria-label={RULE_NAMES[type]}
              disabled={busy}
              onCheckedChange={(enabled) => void write({ type, enabled }, "Could not change the rule")}
            />
          </SettingRow>
        ))}
      </SettingsPanel>

      <div>
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setResetting(true)}>
          Put the rules back as they were
        </Button>
      </div>

      {day !== null && (
        <DaySheet
          open
          name={WEEKDAY_NAMES[day]!}
          day={template.params.days[day]!}
          busy={busy}
          onCancel={() => setDay(null)}
          onSave={(next) => void saveDay(day, next)}
        />
      )}
      {editing !== null && (
        <RuleSheet
          open
          rule={editing}
          busy={busy}
          onCancel={() => setEditing(null)}
          onSave={(next) => void write(next, "Could not save the rule").then((ok) => ok && setEditing(null))}
        />
      )}
      {resetting && (
        <ConfirmDialog
          title="Put the rules back as they were?"
          confirmLabel="Put them back"
          busy={busy}
          onCancel={() => setResetting(false)}
          onConfirm={() => {
            setBusy(true);
            void mutate(() => resetPlanRules())
              .then(() => {
                saved();
                setResetting(false);
              })
              .catch((error) => toastError("Could not put the rules back", error))
              .finally(() => setBusy(false));
          }}
        >
          Your week, every rule's settings and their order go back to how garnish starts. What you changed is lost.
        </ConfirmDialog>
      )}
    </SettingsColumn>
  );
}

/** How what is due comes back: the rhythm, favourites, new recipes, and rhythms by kind. */
function DueSettings({ params, auto, busy, onChange }: { params: OverdueParams; auto: number; busy: boolean; onChange: (params: OverdueParams) => void }) {
  const [layer, setLayer] = useState<FacetLayer>("mainIngredient");
  const [value, setValue] = useState<string>("");
  const [weeks, setWeeks] = useState("1");
  const every = [
    { value: AUTO, label: `As the library allows: about ${auto <= 1 ? "every week" : `every ${auto} weeks`}` },
    ...weekOptions(1, 52).map((o) => ({ ...o, label: `Every ${o.label}` })),
  ];

  return (
    <SettingsPanel
      title="Bring back what is due"
      lead="Each week takes the recipes most overdue: the longer since you had one, against how often you want it, the sooner it comes back."
    >
      <SettingRow label="How often" description="For a recipe nothing below gives a rhythm.">
        <Select
          aria-label="How often"
          options={every}
          value={params.weeks === null ? AUTO : String(params.weeks)}
          disabled={busy}
          onValueChange={(v) => onChange({ ...params, weeks: v === AUTO ? null : Number(v) })}
        />
      </SettingRow>
      <SettingRow label="Favourites twice as often">
        <Switch
          checked={params.favouritesTwice}
          aria-label="Favourites twice as often"
          disabled={busy}
          onCheckedChange={(favouritesTwice) => onChange({ ...params, favouritesTwice })}
        />
      </SettingRow>
      <SettingRow label="A new recipe is due" description="Counted from the day you added it.">
        <Select
          aria-label="A new recipe is due"
          options={weekOptions(1, 12).map((o) => ({ ...o, label: `${o.label} after adding` }))}
          value={String(params.newWeeks)}
          disabled={busy}
          onValueChange={(v) => onChange({ ...params, newWeeks: Number(v) })}
        />
      </SettingRow>
      {params.rhythms.map((rhythm, i) => (
        <SettingRow
          key={`${rhythm.layer}:${rhythm.value}`}
          label={valueLabel(rhythm.value)}
          description={`${ASKABLE_LAYERS.find((l) => l.value === rhythm.layer)?.label ?? rhythm.layer}, every ${rhythm.weeks === 1 ? "week" : `${rhythm.weeks} weeks`}`}
        >
          <Button
            type="button"
            variant="outline"
            intent="neutral"
            size="sm"
            aria-label={`Remove ${valueLabel(rhythm.value)}`}
            disabled={busy}
            onClick={() => onChange({ ...params, rhythms: params.rhythms.filter((_, j) => j !== i) })}
          >
            Remove
          </Button>
        </SettingRow>
      ))}
      <SettingRow label="A rhythm by kind" description="Fish every week, pasta every two.">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Kind"
            options={ASKABLE_LAYERS}
            value={layer}
            disabled={busy}
            onValueChange={(next) => {
              setLayer(next as FacetLayer);
              setValue("");
            }}
          />
          <Select aria-label="Which" placeholder="Which…" options={valueOptions(layer)} value={value} disabled={busy} onValueChange={setValue} />
          <Select aria-label="Every" options={weekOptions(1, 52)} value={weeks} disabled={busy} onValueChange={setWeeks} />
          <Button
            type="button"
            variant="outline"
            intent="neutral"
            size="sm"
            disabled={busy || value === ""}
            onClick={() => {
              const rest = params.rhythms.filter((r) => !(r.layer === layer && r.value === value));
              onChange({ ...params, rhythms: [...rest, { layer, value, weeks: Number(weeks) }] });
              setValue("");
            }}
          >
            Add
          </Button>
        </div>
      </SettingRow>
    </SettingsPanel>
  );
}
