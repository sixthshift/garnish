import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { reorderPlanRules, resetPlanRules, updatePlanRule } from "../../../../../api/rpc/planner";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { Menu } from "../../../../../components/ui/Menu";
import { ReorderList } from "../../../../../components/ui/ReorderList";
import { slotPool } from "../../../../../domain/plan/plan";
import { type DayTemplate, describeRule, type OverdueParams, type PlanRuleSettings, readiness, type StoredPlanRule } from "../../../../../domain/plan/planner";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { useLayout } from "../../../../../lib/useLayout";
import { DaySheet } from "../planner/DaySheet";
import { PreviewPanel } from "../planner/desktop/PreviewPanel";
import { ASKABLE_LAYERS, mustRules, RULE_NAMES, valueLabel, WEEKDAY_NAMES, weekOptions } from "../planner/labels";
import { PreviewSheet } from "../planner/mobile/PreviewSheet";
import { PlanPreview } from "../planner/PlanPreview";
import { RhythmSheet } from "../planner/RhythmSheet";
import { type EditableRule, isEditable, RuleSheet } from "../planner/RuleSheet";
import { WeekStrip } from "../planner/WeekStrip";
import { useSaved } from "../Saved";
import { SettingRow, SettingsPanel } from "../SettingsPanel";

export type PlannerTabProps = {
  /** The planner's rules, each its own or its default, in order (decisions.md rows 264 and 265). */
  rules: readonly StoredPlanRule[];
  /** Every recipe: what the planner can see is counted from the dinners among them. */
  recipes: readonly RecipeSummary[];
};

const AUTO = "auto";

/** The must rules the Never list orders: all but the template, which is the week itself, shown above it, and always gives way last. */
function neverRules(all: readonly StoredPlanRule[]): StoredPlanRule[] {
  return mustRules(all).filter((r) => r.type !== "template");
}

/**
 * Settings › Planner: the rules Plan the week plans by (decisions.md rows 264
 * to 266), laid out as the questions a household asks of it: what is each
 * night (the week, a tile a day); what must a week never do (the rules, in the
 * order they give way); what scores (how due a dish is and the extras, in one
 * total); and what the planner can see of the library. Beside it on a desktop,
 * behind a button on a phone, next week as these rules plan it, planned again
 * at every change. Every change saves at once.
 */
export function PlannerTab({ rules, recipes }: PlannerTabProps) {
  const mutate = useMutate();
  const saved = useSaved();
  const desktop = useLayout() === "desktop";
  const [order, setOrder] = useState(() => neverRules(rules));
  const [day, setDay] = useState<number | null>(null);
  const [editing, setEditing] = useState<EditableRule | null>(null);
  const [addingRhythm, setAddingRhythm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  useEffect(() => setOrder(neverRules(rules)), [rules]);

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

  const saveOverdue = (params: OverdueParams) => write({ type: "overdue", params }, "Could not save how what is due comes back");

  const persistOrder = async (next: StoredPlanRule[]) => {
    setOrder(next);
    try {
      await mutate(() => reorderPlanRules({ data: { types: ["template", ...next.map((r) => r.type)] } }));
      saved();
    } catch (error) {
      setOrder(neverRules(rules));
      toastError("Could not reorder the rules", error);
    }
  };

  const liked = rule("liked");
  const preview = <PlanPreview version={JSON.stringify(rules)} recipes={recipes} />;

  const settings = (
    <div className="flex min-w-0 flex-col gap-6">
      {!desktop && <PreviewSheet>{preview}</PreviewSheet>}

      <section className="flex flex-col gap-2" aria-labelledby="planner-week">
        <SectionTitle as="h2" id="planner-week">
          Your week
        </SectionTitle>
        <Muted as="p" className="text-sm">
          What each night is. The planner fills a night only as its day asks; press a day to change it.
        </Muted>
        <WeekStrip days={template.params.days} busy={busy} onEdit={setDay} />
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="planner-never">
        <SectionTitle as="h2" id="planner-never">
          Never
        </SectionTitle>
        <Muted as="p" className="text-sm">
          What a week should never do. Kept whenever the library allows; when it can't, the lowest gives way first and Plan the week says which. Your week gives
          way last.
        </Muted>
        <Card variant="elevated" size="sm">
          <ReorderList
            items={order}
            keyOf={(r) => r.type}
            itemName="rule"
            narrow="row"
            onReorder={(next) => void persistOrder(next)}
            renderItem={(r, _index, row) => (
              <div className="flex items-start gap-3 rounded-md px-1 py-2">
                <span className="mt-0.5">{row?.handle}</span>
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
                    {describeRule(r)}
                  </Muted>
                </div>
                {isEditable(r) && (
                  <Button type="button" variant="outline" intent="neutral" size="sm" aria-label={`Edit ${RULE_NAMES[r.type]}`} onClick={() => setEditing(r)}>
                    Edit
                  </Button>
                )}
                {(row?.moveUp || row?.moveDown) && (
                  <span>
                    <Menu label={`Move ${RULE_NAMES[r.type]}`} iconOnly>
                      <Menu.Item disabled={!row.moveUp} onSelect={() => row.moveUp?.()}>
                        Move up
                      </Menu.Item>
                      <Menu.Item disabled={!row.moveDown} onSelect={() => row.moveDown?.()}>
                        Move down
                      </Menu.Item>
                    </Menu>
                  </span>
                )}
              </div>
            )}
          />
        </Card>
      </section>

      <SettingsPanel
        title="Points"
        lead="Each night's dish scores points, and the week with the most wins. Most come from how overdue a dish is: the longer since you had it, against how often you want it. The extras add a little, to tip the balance between dishes about as due."
      >
        <SettingRow label="How often" description="For a recipe no rhythm below covers.">
          <Select
            aria-label="How often"
            options={[
              { value: AUTO, label: `As the library allows: about ${auto <= 1 ? "every week" : `every ${auto} weeks`}` },
              ...weekOptions(1, 52).map((o) => ({ ...o, label: `Every ${o.label}` })),
            ]}
            value={overdue.params.weeks === null ? AUTO : String(overdue.params.weeks)}
            disabled={busy}
            onValueChange={(v) => void saveOverdue({ ...overdue.params, weeks: v === AUTO ? null : Number(v) })}
          />
        </SettingRow>
        {overdue.params.rhythms.map((rhythm, i) => (
          <SettingRow
            key={`${rhythm.layer}:${rhythm.value}`}
            label={`${valueLabel(rhythm.value)}: every ${rhythm.weeks === 1 ? "week" : `${rhythm.weeks} weeks`}`}
            description={`A rhythm by ${ASKABLE_LAYERS.find((l) => l.value === rhythm.layer)?.label.toLowerCase() ?? rhythm.layer}.`}
          >
            <Button
              type="button"
              variant="outline"
              intent="neutral"
              size="sm"
              aria-label={`Remove ${valueLabel(rhythm.value)}`}
              disabled={busy}
              onClick={() => void saveOverdue({ ...overdue.params, rhythms: overdue.params.rhythms.filter((_, j) => j !== i) })}
            >
              Remove
            </Button>
          </SettingRow>
        ))}
        <SettingRow label="A rhythm by kind" description="Fish every week, pasta every two.">
          <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={() => setAddingRhythm(true)}>
            Add a rhythm
          </Button>
        </SettingRow>
        <SettingRow label="A new recipe is due" description="Counted from the day you added it.">
          <Select
            aria-label="A new recipe is due"
            options={weekOptions(1, 12).map((o) => ({ ...o, label: `${o.label} after adding` }))}
            value={String(overdue.params.newWeeks)}
            disabled={busy}
            onValueChange={(v) => void saveOverdue({ ...overdue.params, newWeeks: Number(v) })}
          />
        </SettingRow>
        <SettingRow label="Favourites twice as often">
          <Switch
            checked={overdue.params.favouritesTwice}
            aria-label="Favourites twice as often"
            disabled={busy}
            onCheckedChange={(favouritesTwice) => void saveOverdue({ ...overdue.params, favouritesTwice })}
          />
        </SettingRow>
        <SettingRow label="A favourite" description="Extra points, on top of how due it is.">
          <PointsSelect
            label="A favourite"
            value={extraPoints(liked, liked.params.favourite)}
            disabled={busy}
            onChange={(favourite) =>
              void write({ type: "liked", params: { favourite, rated: extraPoints(liked, liked.params.rated) }, enabled: true }, "Could not save the points")
            }
          />
        </SettingRow>
        <SettingRow label="Rated four or more" description="For a recipe that is not a favourite.">
          <PointsSelect
            label="Rated four or more"
            value={extraPoints(liked, liked.params.rated)}
            disabled={busy}
            onChange={(rated) =>
              void write(
                { type: "liked", params: { favourite: extraPoints(liked, liked.params.favourite), rated }, enabled: true },
                "Could not save the points"
              )
            }
          />
        </SettingRow>
        <SettingRow label={RULE_NAMES.season} description="A recipe said for the season the night falls in.">
          <PointsSelect
            label="In season"
            value={extraPoints(rule("season"), rule("season").params.points)}
            disabled={busy}
            onChange={(points) => void write({ type: "season", params: { points }, enabled: true }, "Could not save the points")}
          />
        </SettingRow>
        <SettingRow
          label={RULE_NAMES.shared}
          description="Uses a fresh food another night needs, so the other half of the bunch gets used. Once, however many nights."
        >
          <PointsSelect
            label="Shared fresh food"
            value={extraPoints(rule("shared"), rule("shared").params.points)}
            disabled={busy}
            onChange={(points) => void write({ type: "shared", params: { points }, enabled: true }, "Could not save the points")}
          />
        </SettingRow>
      </SettingsPanel>

      <SettingsPanel
        title="What the planner can see"
        lead="Plan the week reads what you have said about your recipes. A gap makes it less sure, never wrong: a recipe that hasn't said something is let through."
      >
        <SettingRow label="Dinners" description="Mains, soups, salads, and anything whose course isn't said.">
          <Count n={seen.dinners} />
        </SettingRow>
        <SettingRow label="Marked weeknight" description="Only these go on a weeknight, with those marked neither.">
          <Count n={seen.weeknight} to={{ week: ["weeknight"] }} label="the recipes marked weeknight" />
        </SettingRow>
        <SettingRow label="Marked weekend" description="Only these go on a weekend night, with those marked neither.">
          <Count n={seen.weekend} to={{ week: ["weekend"] }} label="the recipes marked weekend" />
        </SettingRow>
        <SettingRow label="Marked neither" description="These go on any night.">
          <Count n={seen.unmarked} />
        </SettingRow>
        <SettingRow label="No main ingredient" description="Not two nights running can't see these.">
          <Count n={seen.noMainIngredient} />
        </SettingRow>
        <SettingRow label="No time" description="A night's time limit lets these through.">
          <Count n={seen.noTime} />
        </SettingRow>
        <SettingRow label="Never made" description="No Made this, and never planned on a day gone by: due two weeks after you added them.">
          <Count n={seen.neverMade} to={{ shelf: "try" }} label="the recipes never made" />
        </SettingRow>
      </SettingsPanel>

      <div>
        <Button type="button" variant="outline" intent="neutral" size="sm" onClick={() => setResetting(true)}>
          Put the rules back as they were
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {desktop ? (
        <div className="grid grid-cols-[minmax(0,42rem)_20rem] items-start gap-8">
          {settings}
          <PreviewPanel>{preview}</PreviewPanel>
        </div>
      ) : (
        settings
      )}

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
      {addingRhythm && (
        <RhythmSheet
          busy={busy}
          onCancel={() => setAddingRhythm(false)}
          onSave={(rhythm) => {
            const rest = overdue.params.rhythms.filter((r) => !(r.layer === rhythm.layer && r.value === rhythm.value));
            void saveOverdue({ ...overdue.params, rhythms: [...rest, rhythm] }).then((ok) => ok && setAddingRhythm(false));
          }}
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
    </>
  );
}

/** A count on the right of a row, a link to those recipes when the recipe list can show them. */
function Count({ n, to, label }: { n: number; to?: { week?: string[]; shelf?: "try" }; label?: string }) {
  if (!to || n === 0) return <span className="text-sm tabular-nums">{n}</span>;
  return (
    <Link
      to="/recipes"
      search={to}
      aria-label={`Show ${label ?? "them"} (${n})`}
      className="text-sm font-medium text-fg-brand tabular-nums underline underline-offset-2"
    >
      {`${n} ›`}
    </Link>
  );
}

/** The points an extra gives, as its Select shows them: none when the rule is off. */
function extraPoints(rule: { enabled: boolean }, points: number): number {
  return rule.enabled ? points : 0;
}

/** What an extra may be worth, in quarter steps. */
const POINTS = [0, 0.25, 0.5, 0.75, 1, 1.5, 2];

function PointsSelect({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (points: number) => void }) {
  const options = (POINTS.includes(value) ? POINTS : [...POINTS, value].sort((a, b) => a - b)).map((points) => ({
    value: String(points),
    label: points === 0 ? "Nothing" : `+${points}`,
  }));
  return <Select aria-label={label} options={options} value={String(value)} disabled={disabled} onValueChange={(next) => onChange(Number(next))} />;
}
