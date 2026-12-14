import { Button } from "@sixthshift/design-system/button";
import { toast } from "@sixthshift/design-system/overlay";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { planNextWeekNow, updateAutoPlan } from "../../../../../api/rpc/planner";
import { todayIso } from "../../../../../domain/plan/plan";
import { type AutoPlan, WEEKDAY_NAMES } from "../../../../../domain/plan/planner";
import { deviceTimeZone } from "../../../../../lib/dates";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { useSaved } from "../Saved";
import { SettingRow, SettingsPanel } from "../SettingsPanel";

const DAYS = WEEKDAY_NAMES.map((name, i) => ({ value: String(i + 1), label: name }));

/** An hour as a clock says it: "Midnight", "9am", "Midday", "6pm". Pure. */
export function hourLabel(hour: number): string {
  if (hour === 0) return "Midnight";
  if (hour === 12) return "Midday";
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => ({ value: String(hour), label: hourLabel(hour) }));

/**
 * Planning on its own (decisions.md row 272): on or off, the day and the hour
 * it plans next week, and a button to plan it now. Saving sends this
 * browser's time zone, so the hour is the kitchen's. What it plans is a
 * suggestion, added in Plan the week.
 */
export function AutoPlanPanel({ auto }: { auto: AutoPlan }) {
  const mutate = useMutate();
  const saved = useSaved();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const save = async (patch: Partial<AutoPlan>) => {
    setBusy(true);
    try {
      await mutate(() => updateAutoPlan({ data: { enabled: auto.enabled, weekday: auto.weekday, hour: auto.hour, ...patch, timeZone: deviceTimeZone() } }));
      saved();
    } catch (error) {
      toastError("Could not save when to plan", error);
    } finally {
      setBusy(false);
    }
  };

  const planNow = async () => {
    setBusy(true);
    try {
      const result = await mutate(() => planNextWeekNow({ data: { today: todayIso() } }));
      if (result.dinners === 0) toast({ title: "Next week has no empty nights to plan" });
      else
        toast({
          title: `Next week planned: ${result.dinners === 1 ? "1 dinner" : `${result.dinners} dinners`} suggested`,
          action: "Review",
          onAction: () => void router.navigate({ to: "/plan/fill", search: { week: result.monday } }),
        });
    } catch (error) {
      toastError("Could not plan next week", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsPanel
      title="Plan automatically"
      lead="Once a week, garnish plans next week's empty nights by these rules and lets you know. Nothing goes on the plan until you add it in Plan the week."
    >
      <SettingRow label="Plan next week on its own" description="A notification goes to every device with alerts on.">
        <Switch checked={auto.enabled} aria-label="Plan next week on its own" disabled={busy} onCheckedChange={(enabled) => void save({ enabled })} />
      </SettingRow>
      <SettingRow label="Day" description="Before you shop: the week it plans is the Monday to Sunday after.">
        <Select
          aria-label="Day"
          options={DAYS}
          value={String(auto.weekday)}
          disabled={busy || !auto.enabled}
          onValueChange={(v) => void save({ weekday: Number(v) })}
        />
      </SettingRow>
      <SettingRow label="Time" description="In this device's time zone.">
        <Select
          aria-label="Time"
          options={HOURS}
          value={String(auto.hour)}
          disabled={busy || !auto.enabled}
          onValueChange={(v) => void save({ hour: Number(v) })}
        />
      </SettingRow>
      <SettingRow label="Plan next week now" description="As it would on the day, replacing a week it already suggested.">
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={() => void planNow()}>
          Plan now
        </Button>
      </SettingRow>
    </SettingsPanel>
  );
}
