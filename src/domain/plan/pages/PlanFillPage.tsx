import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { toast } from "@sixthshift/design-system/overlay";
import { Steps } from "@sixthshift/design-system/steps";
import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { addPlanWeekToShopping } from "../../../api/rpc/plan";
import { applyPlanProposal, judgePlanWeek, listNightChoices, type PlanWeekView, swapPlanNight } from "../../../api/rpc/planner";
import { Page, PageHeader } from "../../../components/Page";
import { weekAddedMessage } from "../../../lib/shopping";
import { browserStorage } from "../../../lib/storage";
import { toastError } from "../../../lib/toast";
import { onPlainClick, useBackStack } from "../../../lib/useBackStack";
import { useLayout } from "../../../lib/useLayout";
import { NightPanel } from "../components/fill/desktop/NightPanel";
import { breakdown, costText, keptNights, type ReasonView, sessionEntries } from "../components/fill/fill";
import { NightSheet } from "../components/fill/mobile/NightSheet";
import { NextBest, NightCompare } from "../components/fill/NightChoices";
import { readServings, writeServings } from "../components/fill/plannerPrefs";
import { ReadyStep } from "../components/fill/ReadyStep";
import { WeekStep, WeekStepEmpty } from "../components/fill/WeekStep";
import { dayParts, weekLabel } from "../plan";
import type { NightChoice } from "../planner";

const route = getRouteApi("/plan/fill");

const STEPS = [{ label: "The week" }, { label: "Ready" }] as const;

/** A planned week as the page holds it: a recipe or none for each open date, and each date's reasons. */
function fromView(
  dates: readonly string[],
  week: PlanWeekView | undefined
): { chosen: (string | null)[]; reasons: Record<string, ReasonView[]>; weekBroken: string[] } {
  const byDate = new Map((week?.nights ?? []).map((night) => [night.date, night]));
  return {
    chosen: dates.map((date) => byDate.get(date)?.recipeId ?? null),
    reasons: Object.fromEntries(dates.map((date) => [date, byDate.get(date)?.reasons ?? []])),
    // A rule about the whole week is said once, above the nights.
    weekBroken: (week?.broken ?? []).filter((b) => b.date === null).map((b) => costText(b.reason, b.points)),
  };
}

/**
 * Planning a week (decisions.md rows 192 and 264): the household's rules plan
 * every open night, weeknights and weekend, and say why; the household swaps
 * what it doesn't fancy, takes a night off, or steps to the next best week;
 * then the lot is written to the plan and the week added to the shopping
 * list. Days that already have their dinner are left as they are. The rules
 * are set in Settings › Planner.
 */
export function PlanFillPage() {
  const { today, monday, days, recipes, planned } = route.useLoaderData();
  const router = useRouter();
  const { returnTo } = useBackStack();
  const byId = useMemo(() => new Map(recipes.map((recipe) => [recipe.id, recipe])), [recipes]);
  const { dates, nightsOff, weeks, proven, suggested } = planned;

  const [step, setStep] = useState(0);
  const [which, setWhich] = useState(0);
  const [week, setWeek] = useState(() => fromView(dates, weeks[0]));
  const [skips, setSkips] = useState<Record<string, string[]>>({});
  const [servings, setServings] = useState(() => readServings(browserStorage()));
  const [addToList, setAddToList] = useState(true);
  const [busy, setBusy] = useState(false);
  const desktop = useLayout() === "desktop";
  // The night whose breakdown is open: a phone's sheet, or the desktop's panel, which shows the first night until another is chosen.
  const [explaining, setExplaining] = useState<number | null>(null);

  const show = (view: PlanWeekView, chosen?: (string | null)[]) => {
    const next = fromView(dates, view);
    setWeek({ ...next, chosen: chosen ?? next.chosen });
  };

  // Nights the household took off stay off through Next best week, which is then judged again without them.
  const nextBest = async () => {
    const at = (which + 1) % weeks.length;
    const off = new Set(dates.filter((_, i) => week.chosen[i] === null));
    const next = fromView(dates, weeks[at]);
    const chosen = next.chosen.map((id, i) => (off.has(dates[i]!) ? null : id));
    setWhich(at);
    setSkips({});
    setWeek({ ...next, chosen });
    if (off.size === 0) return;
    setBusy(true);
    try {
      show(await judgePlanWeek({ data: { monday, today, nights: keptNights(dates, chosen) } }), chosen);
    } catch (error) {
      toastError("Couldn't judge the week again", error);
    } finally {
      setBusy(false);
    }
  };

  const swap = async (index: number) => {
    const date = dates[index]!;
    const current = week.chosen[index];
    setBusy(true);
    try {
      const skip = [...(skips[date] ?? []), ...(current ? [current] : [])];
      const view = await swapPlanNight({ data: { monday, today, nights: keptNights(dates, week.chosen), date, skip } });
      if (view === null) {
        toast({ title: "Nothing else fits that night" });
        return;
      }
      const offered = view.nights.find((n) => n.date === date)?.recipeId;
      // Back to one already offered: Swap has been round them all, and this is a fresh round.
      setSkips({ ...skips, [date]: offered && skip.includes(offered) ? [] : skip });
      const chosen = week.chosen.map((id, i) => (i === index ? (offered ?? id) : id));
      show(view, chosen);
    } catch (error) {
      toastError("Couldn't swap that night", error);
    } finally {
      setBusy(false);
    }
  };

  const nightOff = async (index: number, off: boolean) => {
    if (!off) return void swap(index);
    const before = week;
    const chosen = week.chosen.map((id, i) => (i === index ? null : id));
    setWeek({ ...week, chosen });
    setBusy(true);
    try {
      show(await judgePlanWeek({ data: { monday, today, nights: keptNights(dates, chosen) } }), chosen);
    } catch (error) {
      // Put back as it was: the night's breakdown is the old week's, and must not sit under the new choice.
      setWeek(before);
      toastError("Couldn't judge the week again", error);
    } finally {
      setBusy(false);
    }
  };

  const firstNight = week.chosen.findIndex((id) => id !== null);
  const shown = desktop ? (explaining !== null && week.chosen[explaining] ? explaining : firstNight < 0 ? null : firstNight) : explaining;
  const shownRecipe = shown === null ? undefined : byId.get(week.chosen[shown] ?? "");
  const shownNight =
    shown === null || shownRecipe === undefined
      ? null
      : { title: `${dayParts(dates[shown]!).weekday} · ${shownRecipe.name}`, breakdown: breakdown(week.reasons[dates[shown]!] ?? []) };

  // How the other recipes stack up on the night shown, asked for again whenever the night or the week changes.
  const choicesKey = shownNight === null || shown === null ? null : `${dates[shown]} ${week.chosen.join(",")}`;
  const [choices, setChoices] = useState<{ key: string; list: NightChoice[] } | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: choicesKey stands for everything the call reads, the night and the week
  useEffect(() => {
    if (choicesKey === null || shown === null) return;
    let live = true;
    listNightChoices({ data: { monday, today, nights: keptNights(dates, week.chosen), date: dates[shown]! } })
      .then((list) => live && setChoices({ key: choicesKey, list }))
      .catch((error) => {
        if (!live) return;
        // Said, not hidden: an empty list would read as "nothing else fits".
        toastError("Couldn't load the other choices for this night", error);
        setChoices({ key: choicesKey, list: [] });
      });
    return () => {
      live = false;
    };
  }, [choicesKey]);

  // Put a recipe from the list on the night shown, and judge the week again with it there.
  const pick = async (index: number, recipeId: string) => {
    setComparing(false);
    const before = { week, skips };
    const chosen = week.chosen.map((id, i) => (i === index ? recipeId : id));
    setWeek({ ...week, chosen });
    setSkips({ ...skips, [dates[index]!]: [] });
    setBusy(true);
    try {
      show(await judgePlanWeek({ data: { monday, today, nights: keptNights(dates, chosen) } }), chosen);
    } catch (error) {
      // Put back as it was: the night's breakdown is the old week's, and must not sit under the new choice.
      setWeek(before.week);
      setSkips(before.skips);
      toastError("Couldn't judge the week again", error);
    } finally {
      setBusy(false);
    }
  };
  // The full list of how they stack up, in its own modal.
  const [comparing, setComparing] = useState(false);
  const shownChoices = choices !== null && choices.key === choicesKey ? choices.list : null;
  const recipeName = (id: string) => byId.get(id)?.name ?? "A recipe no longer in the library";
  const stackUp = shown === null ? null : <NextBest choices={shownChoices} name={recipeName} onCompare={() => setComparing(true)} />;

  const { entries, lines } = sessionEntries(dates, week.chosen, nightsOff);
  const brokenNights = dates.filter((date, i) => week.chosen[i] !== null && (week.reasons[date] ?? []).some((r) => r.broken)).length;

  // Once the week is written a retry only adds it to the list: writing it again would put every dinner on twice.
  const written = useRef(false);
  const save = async () => {
    setBusy(true);
    try {
      if (!written.current && entries.length + lines.length > 0) await applyPlanProposal({ data: { entries, lines, servings } });
      written.current = true;
      if (addToList) {
        const result = await addPlanWeekToShopping({ data: { monday } });
        toast({ ...weekAddedMessage(result), action: "View list", onAction: () => void router.navigate({ to: "/shopping" }) });
      }
      await router.invalidate();
      // The task is done: back to the plan, on the week just planned, rather than a card above it (row 273).
      await returnTo({ to: "/plan", search: { week: monday } }, { exact: true });
    } catch (error) {
      toastError("Couldn't plan the week", error);
      setBusy(false);
    }
  };

  return (
    <Page width={desktop && step === 0 ? "page" : "focus"}>
      <PageHeader
        title="Plan the week"
        actions={
          <Button asChild variant="ghost" intent="neutral" size="sm">
            <Link to="/plan" search={{ week: monday }} onClick={onPlainClick(() => void returnTo({ to: "/plan", search: { week: monday } }, { exact: true }))}>
              Cancel
            </Link>
          </Button>
        }
      />
      <div className="-mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Muted as="p">
          {weekLabel(monday)}
          {/* A week planned on its own opens as it was suggested (decisions.md row 272). */}
          {suggested && which === 0 && " · Suggested by your rules: swap anything, then add it"}
        </Muted>
        <div className="w-[min(12rem,calc(100vw-2rem))]">
          <Steps steps={STEPS} current={step} onStepClick={setStep} aria-label="Planning steps" />
        </div>
      </div>

      {step === 0 && (
        <section aria-labelledby="the-week" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 id="the-week" className="text-lg font-semibold">
                The week
              </h2>
              {dates.length > 0 && weeks.length > 0 && (
                <Muted as="p">
                  {which === 0 ? "Planned by " : `The ${which === 1 ? "second" : which === 2 ? "third" : `${which + 1}th`} best week by `}
                  <Link to="/settings" search={{ section: "planner" }} className="font-medium text-fg-brand underline underline-offset-2">
                    your rules
                  </Link>
                  . Swap any you don't fancy.
                </Muted>
              )}
            </div>
            {weeks.length > 1 && (
              <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={() => void nextBest()}>
                Next best week
              </Button>
            )}
          </div>
          {dates.length === 0 && nightsOff.length === 0 ? (
            <WeekStepEmpty reason="full" />
          ) : weeks.length === 0 && dates.length > 0 ? (
            <WeekStepEmpty reason="library" />
          ) : (
            <div className={desktop ? "grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-6" : undefined}>
              <WeekStep
                dates={dates}
                chosen={week.chosen}
                reasons={week.reasons}
                nightsOff={nightsOff}
                byId={byId}
                busy={busy}
                selected={desktop ? shown : null}
                onSwap={(index) => void swap(index)}
                onNightOff={(index, off) => void nightOff(index, off)}
                onExplain={setExplaining}
              />
              {desktop && (
                <NightPanel night={shownNight} busy={busy} onSwap={() => shown !== null && void swap(shown)}>
                  {stackUp}
                </NightPanel>
              )}
            </div>
          )}
          {!desktop && shownNight !== null && shown !== null && (
            <NightSheet
              title={shownNight.title}
              breakdown={shownNight.breakdown}
              busy={busy}
              onSwap={() => void swap(shown)}
              onClose={() => setExplaining(null)}
            >
              {stackUp}
            </NightSheet>
          )}
          {comparing && shownNight !== null && shown !== null && (
            <NightCompare
              title={shownNight.title}
              choices={shownChoices}
              name={recipeName}
              busy={busy}
              onPick={(recipeId) => void pick(shown, recipeId)}
              onClose={() => setComparing(false)}
            />
          )}
          {(brokenNights > 0 || week.weekBroken.length > 0) && (
            <div className="flex flex-col gap-1 text-sm" role="status">
              {week.weekBroken.map((reason) => (
                <p key={reason} className="text-fg-warning">{`${reason}.`}</p>
              ))}
              <Muted as="p" className="text-sm">
                {proven || which > 0
                  ? "A rule is broken this week, at the cost shown: no week that keeps it scores higher. More recipes, or more said about them, give the planner more to choose from."
                  : "A rule is broken in the best week found, at the cost shown; there was too much to look through to be sure no better week keeps it. Swap may find one."}
              </Muted>
            </div>
          )}
        </section>
      )}
      {step === 1 && (
        <ReadyStep
          monday={monday}
          days={days}
          entries={entries}
          lines={lines}
          byId={byId}
          servings={servings}
          onServingsChange={(next) => {
            setServings(next);
            writeServings(browserStorage(), next);
          }}
          addToList={addToList}
          onAddToListChange={setAddToList}
        />
      )}

      <div className="flex items-center justify-between gap-2">
        {step > 0 ? (
          <Button type="button" variant="outline" intent="neutral" onClick={() => setStep(step - 1)} disabled={busy}>
            Back
          </Button>
        ) : (
          <span />
        )}
        {step < 1 ? (
          <Button type="button" intent="brand" onClick={() => setStep(step + 1)} disabled={busy}>
            Next
          </Button>
        ) : (
          <Button type="button" intent="brand" onClick={() => void save()} disabled={busy || (entries.length + lines.length === 0 && !addToList)}>
            {entries.length + lines.length === 0 ? "Done" : `Add ${entries.length + lines.length} to the plan`}
          </Button>
        )}
      </div>
    </Page>
  );
}
