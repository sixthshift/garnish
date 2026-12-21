import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { resetPlanRules, updatePlanRule } from "../../../../../api/rpc/planner";
import { ConfirmDialog } from "../../../../../components/ui/ConfirmDialog";
import { slotPool } from "../../../../../domain/plan/plan";
import {
  type AutoPlan,
  type DayTemplate,
  DEFAULT_AUTO_PLAN,
  DEFAULT_DISLIKED,
  DEFAULT_LIKED,
  describeLimit,
  describeRule,
  type Limit,
  layerWord,
  MAX_POINTS,
  type OverdueParams,
  type PlanRuleSettings,
  readiness,
  type StoredPlanRule,
} from "../../../../../domain/plan/planner";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { AutoPlanPanel } from "../planner/AutoPlanPanel";
import { DaySheet } from "../planner/DaySheet";
import { LimitSheet } from "../planner/LimitSheet";
import { ASKABLE_LAYERS, mustRules, RULE_NAMES, valueLabel, WEEKDAY_NAMES, weekOptions } from "../planner/labels";
import { PointsField } from "../planner/PointsField";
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
  /** Planning on its own (decisions.md row 272); its default when left out. */
  autoPlan?: AutoPlan;
};

const AUTO = "auto";

/**
 * Settings › Planner: the rules Plan the week plans by (decisions.md rows 264
 * to 267). What each night is (the week, a tile a day); the rules, one list,
 * each with what it is worth: what a broken rule costs, what an extra adds;
 * how what is due is worked out; and what the planner can see of the library.
 * Every change saves at once.
 */
export function PlannerTab({ rules, recipes, autoPlan = DEFAULT_AUTO_PLAN }: PlannerTabProps) {
  const mutate = useMutate();
  const saved = useSaved();
  const [day, setDay] = useState<number | null>(null);
  // The rule being edited, by type: the sheet reads it as it stands now, not as it was when Edit was pressed (row 271).
  const [editingType, setEditingType] = useState<EditableRule["type"] | null>(null);
  const [addingRhythm, setAddingRhythm] = useState(false);
  // A limit being edited, by its place in the list; null for a new one.
  const [limitAt, setLimitAt] = useState<{ index: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);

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
    if (await write({ type: "template", params: { ...template.params, days } }, "Could not save the day")) setDay(null);
  };

  const saveOverdue = (params: OverdueParams) => write({ type: "overdue", params }, "Could not save how what is due comes back");

  const liked = rule("liked");
  const cap = rule("cap");
  const disliked = rule("disliked");
  const leftovers = rule("leftovers");
  const limits = cap.params.limits;
  // The limits are one rule, always on; each limit has its own switch (row 269).
  const saveLimits = (next: Limit[], failure = "Could not save the limit") => write({ type: "cap", params: { limits: next }, enabled: true }, failure);
  // Whether any night of Your week is a leftovers night, for the leftovers rule to say so when none is.
  const hasLeftoversNight = template.enabled && template.params.days.some((d) => !d.plan && d.leftovers);

  const settings = (
    <div className="flex min-w-0 flex-col gap-6">
      <section className="flex flex-col gap-2" aria-labelledby="planner-week">
        <SectionTitle as="h2" id="planner-week">
          Your week
        </SectionTitle>
        <Muted as="p" className="text-sm">
          What each night is. The planner fills a night only as its day asks; press a day to change it.
        </Muted>
        <WeekStrip days={template.params.days} busy={busy} onEdit={setDay} />
      </section>

      <AutoPlanPanel auto={autoPlan} />

      <SettingsPanel
        title="Rules"
        lead="Every rule is worth points. A rule broken costs its points, so it is broken only when nothing that keeps it scores higher; the extras add a little. The week with the most points wins."
      >
        {mustRules(rules).map((r) =>
          r.type === "cap" ? (
            <LimitRows
              key="cap"
              limits={limits}
              busy={busy}
              onEdit={(index) => setLimitAt({ index })}
              onAdd={() => setLimitAt({ index: null })}
              onChange={(next) => void saveLimits(next)}
            />
          ) : (
            <SettingRow
              key={r.type}
              label={RULE_NAMES[r.type]}
              description={
                r.type !== "template"
                  ? describeRule(r)
                  : r.enabled
                    ? "Each night as set in Your week above."
                    : "Off: every night is planned, and any recipe goes on any night."
              }
            >
              <RuleControls
                edit={
                  isEditable(r) && (
                    <Button
                      type="button"
                      variant="outline"
                      intent="neutral"
                      size="sm"
                      aria-label={`Edit ${RULE_NAMES[r.type]}`}
                      onClick={() => setEditingType(r.type)}
                    >
                      Edit
                    </Button>
                  )
                }
                points={
                  "points" in r.params && (
                    <PointsField
                      label={`${RULE_NAMES[r.type]}: points when broken`}
                      value={r.params.points}
                      min={-MAX_POINTS}
                      max={0}
                      disabled={busy || !r.enabled}
                      onChange={(points) =>
                        void write({ type: r.type, params: { ...r.params, points } } as Parameters<typeof write>[0], "Could not save the points")
                      }
                    />
                  )
                }
              >
                <RuleSwitch
                  label={RULE_NAMES[r.type]}
                  checked={r.enabled}
                  disabled={busy}
                  onChange={(enabled) => void write({ type: r.type, enabled }, "Could not change the rule")}
                />
              </RuleControls>
            </SettingRow>
          )
        )}
        <SettingRow
          label={RULE_NAMES.overdue}
          description={
            overdue.enabled
              ? "How overdue a dish is: 100 when it is due, more the longer it is missed. How it is worked out is below."
              : "Off: no dish scores for being due, so nothing comes round on its own."
          }
        >
          <RuleControls points={<span className="block text-right text-sm tabular-nums text-fg-subtle">0 to 500</span>}>
            <RuleSwitch
              label={RULE_NAMES.overdue}
              checked={overdue.enabled}
              disabled={busy}
              onChange={(enabled) => void write({ type: "overdue", enabled }, "Could not change the rule")}
            />
          </RuleControls>
        </SettingRow>
        {(
          [
            { key: "favourite", label: "A favourite", description: "On top of how due it is." },
            { key: "rated", label: "Rated four or more", description: "For a recipe that is not a favourite." },
          ] as const
        ).map(({ key, label, description }) => {
          // The two share one rule: each switch turns its own points off, or back on at the default.
          const on = liked.enabled && liked.params[key] > 0;
          const other = key === "favourite" ? "rated" : "favourite";
          const otherPoints = liked.enabled ? liked.params[other] : 0;
          const save = (points: number) =>
            void write(
              { type: "liked", params: { ...liked.params, [key]: points, [other]: otherPoints }, enabled: points > 0 || otherPoints > 0 },
              "Could not save the points"
            );
          return (
            <SettingRow key={key} label={label} description={description}>
              <RuleControls
                points={<PointsField label={label} value={on ? liked.params[key] : 0} min={0} max={MAX_POINTS} disabled={busy || !on} onChange={save} />}
              >
                <RuleSwitch label={label} checked={on} disabled={busy} onChange={(next) => save(next ? DEFAULT_LIKED[key] : 0)} />
              </RuleControls>
            </SettingRow>
          );
        })}
        <SettingRow label={RULE_NAMES.disliked} description="Points off, so a dish you didn't like comes back less often. It still comes back.">
          <RuleControls
            points={
              <PointsField
                label={`${RULE_NAMES.disliked}: points`}
                value={disliked.params.points}
                min={-MAX_POINTS}
                max={0}
                disabled={busy || !disliked.enabled}
                onChange={(points) => void write({ type: "disliked", params: { points }, enabled: true }, "Could not save the points")}
              />
            }
          >
            <RuleSwitch
              label={RULE_NAMES.disliked}
              checked={disliked.enabled}
              disabled={busy}
              onChange={(enabled) =>
                void write(
                  { type: "disliked", params: disliked.params.points === 0 ? DEFAULT_DISLIKED : disliked.params, enabled },
                  "Could not change the rule"
                )
              }
            />
          </RuleControls>
        </SettingRow>
        {(
          [
            { type: "season", label: RULE_NAMES.season, description: "A recipe said for the season the night falls in." },
            {
              type: "shared",
              label: RULE_NAMES.shared,
              description: "Uses a fresh food another night needs, so the other half of the bunch gets used. Once, however many nights.",
            },
          ] as const
        ).map(({ type, label, description }) => {
          const r = rule(type);
          return (
            <SettingRow key={type} label={label} description={description}>
              <RuleControls
                points={
                  <PointsField
                    label={label}
                    min={0}
                    max={MAX_POINTS}
                    value={r.params.points}
                    disabled={busy || !r.enabled}
                    onChange={(points) => void write({ type, params: { points }, enabled: true }, "Could not save the points")}
                  />
                }
              >
                <RuleSwitch
                  label={label}
                  checked={r.enabled}
                  disabled={busy}
                  onChange={(enabled) => void write({ type, enabled }, "Could not change the rule")}
                />
              </RuleControls>
            </SettingRow>
          );
        })}
        <SettingRow
          label={RULE_NAMES.leftovers}
          description={`The night before a leftovers night in Your week, a recipe that serves ${leftovers.params.servings} or more.${
            hasLeftoversNight ? "" : " No night is a leftovers night yet: switch one on in its day."
          }`}
        >
          <RuleControls
            edit={
              <Button
                type="button"
                variant="outline"
                intent="neutral"
                size="sm"
                aria-label={`Edit ${RULE_NAMES.leftovers}`}
                onClick={() => setEditingType("leftovers")}
              >
                Edit
              </Button>
            }
            points={
              <PointsField
                label={RULE_NAMES.leftovers}
                value={leftovers.params.points}
                min={0}
                max={MAX_POINTS}
                disabled={busy || !leftovers.enabled}
                onChange={(points) => void write({ type: "leftovers", params: { ...leftovers.params, points }, enabled: true }, "Could not save the points")}
              />
            }
          >
            <RuleSwitch
              label={RULE_NAMES.leftovers}
              checked={leftovers.enabled}
              disabled={busy}
              onChange={(enabled) => void write({ type: "leftovers", enabled }, "Could not change the rule")}
            />
          </RuleControls>
        </SettingRow>
      </SettingsPanel>

      <SettingsPanel
        title="How what is due is worked out"
        lead="The longer since you had a dish, against how often you want it, the more points it gets: 100 when it is due."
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
      {settings}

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
      {editingType !== null && (
        <RuleSheet
          open
          rule={rule(editingType)}
          busy={busy}
          onCancel={() => setEditingType(null)}
          // Its settings alone: the switch stays the row's, so a switch flipped behind the open sheet is not undone.
          onSave={(next) =>
            void write({ type: next.type, params: next.params } as Parameters<typeof write>[0], "Could not save the rule").then(
              (ok) => ok && setEditingType(null)
            )
          }
        />
      )}
      {limitAt !== null && (
        <LimitSheet
          open
          index={limitAt.index}
          limit={limitAt.index === null ? null : (limits[limitAt.index] ?? null)}
          busy={busy}
          onCancel={() => setLimitAt(null)}
          onRemove={
            limitAt.index === null
              ? undefined
              : () =>
                  void saveLimits(
                    limits.filter((_, i) => i !== limitAt.index),
                    "Could not remove the limit"
                  ).then((ok) => ok && setLimitAt(null))
          }
          onSave={(limit) => {
            // A limit's points and switch are its row's: kept as they stand now, not as the sheet first read them.
            const next =
              limitAt.index === null
                ? [...limits, limit]
                : limits.map((l, i) => (i === limitAt.index ? { ...limit, points: l.points, enabled: l.enabled } : l));
            void saveLimits(next).then((ok) => ok && setLimitAt(null));
          }}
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
          Your week and every rule's settings and points go back to how garnish starts. What you changed is lost.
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

/**
 * The limits (decisions.md row 269), a row each in the rules' list: what it
 * limits, its Edit, its points when broken and its switch; then a row to add
 * another. Each change writes the whole list.
 */
function LimitRows({
  limits,
  busy,
  onEdit,
  onAdd,
  onChange,
}: {
  limits: readonly Limit[];
  busy: boolean;
  onEdit: (index: number) => void;
  onAdd: () => void;
  onChange: (next: Limit[]) => void;
}) {
  const set = (index: number, patch: Partial<Limit>) => onChange(limits.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  return (
    <>
      {limits.map((limit, i) => {
        const line = describeLimit(limit, layerWord);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a limit has no id; its place in the list is what an edit writes to.
          <SettingRow key={i} label={line} description="A limit, counted Monday to Sunday.">
            <RuleControls
              edit={
                <Button type="button" variant="outline" intent="neutral" size="sm" aria-label={`Edit ${line}`} onClick={() => onEdit(i)}>
                  Edit
                </Button>
              }
              points={
                <PointsField
                  label={`${line}: points when broken`}
                  value={limit.points}
                  min={-MAX_POINTS}
                  max={0}
                  disabled={busy || !limit.enabled}
                  onChange={(points) => set(i, { points })}
                />
              }
            >
              <RuleSwitch label={line} checked={limit.enabled} disabled={busy} onChange={(enabled) => set(i, { enabled })} />
            </RuleControls>
          </SettingRow>
        );
      })}
      <SettingRow label="A limit of your own" description="No cuisine more than twice a week; beef or lamb at most twice; no barbecue at all.">
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy || limits.length >= 20} onClick={onAdd}>
          Add a limit
        </Button>
      </SettingRow>
    </>
  );
}

/**
 * A rule's controls in three fixed columns, so every row's points sit in one
 * line down the list: its Edit (or nothing), its points, its switch.
 */
function RuleControls({ edit, points, children }: { edit?: ReactNode; points?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[3.5rem_5rem_auto] items-center gap-2">
      <div className="justify-self-end">{edit}</div>
      <div>{points}</div>
      {children}
    </div>
  );
}

function RuleSwitch({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (on: boolean) => void }) {
  return <Switch checked={checked} aria-label={label} disabled={disabled} onCheckedChange={onChange} />;
}
