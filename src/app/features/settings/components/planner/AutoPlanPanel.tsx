import { Button } from "@sixthshift/design-system/button";
import { type ISOTime, toISOTime } from "@sixthshift/design-system/date-time";
import { toast } from "@sixthshift/design-system/overlay";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { planNextWeekNow, updateAutoPlan } from "../../../../../api/rpc/planner";
import { todayIso } from "../../../../../domain/plan/plan";
import { type AutoPlan, WEEKDAY_NAMES } from "../../../../../domain/plan/planner";
import { deviceTimeZone } from "../../../../../lib/dates";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";
import { useSaved } from "../Saved";
import { SettingRow, SettingsPanel } from "../SettingsPanel";

const DAYS = WEEKDAY_NAMES.map((name, i) => ({ value: String(i + 1), label: name }));

/** How long after the last change a typed time is saved. */
const TYPING_MS = 600;

/** The set time as the picker holds it, `HH:MM:SS`. Pure. */
export function isoTime(hour: number, minute: number): ISOTime {
  return toISOTime(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`);
}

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
  // The setting as it stands now: a save a beat after typing must not write back a day changed in that beat.
  const latest = useRef(auto);
  latest.current = auto;
  // The time while it is typed: each segment typed reports a whole time, so it is saved a beat after the last.
  const [time, setTime] = useState<ISOTime | null>(null);
  // A typed time not yet saved, so leaving the tab inside the beat still saves it.
  const pending = useRef<ISOTime | null>(null);
  const saveTime = (typed: ISOTime) => {
    pending.current = null;
    if (typed === isoTime(latest.current.hour, latest.current.minute)) return;
    const [hour, minute] = typed.split(":").map(Number) as [number, number];
    void save({ hour, minute });
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: the typed time alone is the trigger; `saveTime` reads the rest as it stands.
  useEffect(() => {
    if (time === null) return;
    pending.current = time;
    const handle = setTimeout(() => {
      setTime(null);
      saveTime(time);
    }, TYPING_MS);
    return () => clearTimeout(handle);
  }, [time]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, on leaving.
  useEffect(() => () => void (pending.current !== null && saveTime(pending.current)), []);

  const save = async (patch: Partial<AutoPlan>) => {
    setBusy(true);
    try {
      const now = latest.current;
      await mutate(() =>
        updateAutoPlan({ data: { enabled: now.enabled, weekday: now.weekday, hour: now.hour, minute: now.minute, ...patch, timeZone: deviceTimeZone() } })
      );
      // Until the page reloads the setting, the next save builds on this one.
      latest.current = { ...now, ...patch };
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
      <SettingRow label="Time">
        <TimePicker
          aria-label="Time"
          clockFormat="12h"
          format="HH:mm"
          minuteStep={5}
          value={time ?? isoTime(auto.hour, auto.minute)}
          isDisabled={busy || !auto.enabled}
          // A time cleared or half typed is not reported; what is, is saved once typing stops.
          onValueChange={(next) => next !== undefined && setTime(next)}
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
