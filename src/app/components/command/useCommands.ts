import { toast } from "@sixthshift/design-system/overlay";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useState } from "react";
import { addPlanEntry, listPlanWeek } from "../../../api/rpc/plan";
import { listRecipes } from "../../../api/rpc/recipes";
import { addShoppingItems } from "../../../api/rpc/shopping";
import { newNote, notebookQueue, notebookRestoredToast, sendNotebookChange } from "../../../domain/notebook/components/notebookQueue";
import { dayName, nextMonday, type PlanDay, todayIso, weekMonday } from "../../../domain/plan/plan";
import { useMutate } from "../../../lib/mutate";
import { clampSelection, nextSearchIndex } from "../../../lib/search";
import { toastError } from "../../../lib/toast";
import { useBackStack } from "../../../lib/useBackStack";
import { navItems } from "../layout/Nav";
import { buildOptions, type CommandOption, type CommandRecipe, parseQuery, searchTermOf, suggestions } from "./commands";

/** How long typing pauses before the recipe search runs. */
const SEARCH_DEBOUNCE_MS = 150;

/**
 * What the empty bar offers from the plan: tonight's recipes and next week's
 * empty nights; and the recipes planned across both weeks, which a phone's
 * example chips are made from.
 */
type PlanGlance = { tonight: CommandRecipe[]; nextWeek: { monday: string; emptyNights: number }; planned: CommandRecipe[] };

const recipesOf = (days: PlanDay[]): CommandRecipe[] => days.flatMap((day) => day.entries.flatMap((entry) => (entry.recipe ? [entry.recipe] : [])));

/** Read the plan once, for the empty bar. A failure leaves it out rather than failing the bar. */
async function readPlan(today: string): Promise<PlanGlance> {
  const monday = weekMonday(undefined, today);
  const next = nextMonday(monday);
  const [days, nextDays] = (await Promise.all([listPlanWeek({ data: { monday } }), listPlanWeek({ data: { monday: next } })])) as [PlanDay[], PlanDay[]];
  const tonight = recipesOf(days.filter((day) => day.date === today));
  const planned = [...new Map(recipesOf([...days, ...nextDays]).map((recipe) => [recipe.id, recipe])).values()];
  return { tonight, nextWeek: { monday: next, emptyNights: nextDays.filter((day) => day.entries.length === 0).length }, planned };
}

/**
 * The command bar's state and its doing (decisions.md rows 207 and 208),
 * shared by a desktop's palette and a phone's + sheet: what was typed, the
 * options it makes (`commands.ts`), the one highlighted, and `run`, which
 * closes the bar and opens a recipe, puts one on a day, adds a line to the
 * shopping list, jots a note in the notebook or goes to a page. Each draws it in its own way.
 */
export function useCommands({ onClose, today: fixedToday }: { onClose: () => void; today?: string }) {
  const today = fixedToday ?? todayIso();
  const navigate = useNavigate();
  const { toPlace } = useBackStack();
  const router = useRouter();
  const mutate = useMutate();
  const [query, setQueryState] = useState("");
  const [selected, setSelected] = useState(0);
  const [recipes, setRecipes] = useState<CommandRecipe[]>([]);
  const [plan, setPlan] = useState<PlanGlance | null>(null);

  useEffect(() => {
    let live = true;
    readPlan(today).then(
      (glance) => live && setPlan(glance),
      () => {}
    );
    return () => {
      live = false;
    };
  }, [today]);

  // Ask for the longest term; `buildOptions` keeps what holds every term, so
  // results that arrive a keystroke late still only show what fits.
  const term = searchTermOf(parseQuery(query, today).terms);
  useEffect(() => {
    if (term === null) return;
    let live = true;
    const timer = setTimeout(() => {
      listRecipes({ data: { q: term, sort: "name", dir: "asc" } }).then(
        (found) => live && setRecipes(found),
        () => live && setRecipes([])
      );
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [term]);

  const options = useMemo(
    () => buildOptions({ query, today, recipes, tonight: plan?.tonight, nextWeek: plan?.nextWeek ?? null }),
    [query, today, recipes, plan]
  );
  const examples = useMemo(() => suggestions(plan?.planned ?? [], today), [plan, today]);
  const active = clampSelection(selected, options.length);

  /** Type into the box: the highlight goes back to the first option. */
  const setQuery = (next: string) => {
    setQueryState(next);
    setSelected(0);
  };

  const run = async (option: CommandOption | undefined) => {
    if (option === undefined) return;
    onClose();
    switch (option.kind) {
      case "open":
        await navigate({ to: "/recipes/$slug", params: { slug: option.recipe.slug } });
        return;
      case "go":
        // A place goes as the tab bar's does, the bottom of the pile (rows 273, 274); anything else is a step deeper.
        if (option.target.search === undefined && navItems.some((item) => item.to === option.target.to)) await toPlace(option.target.to);
        else await navigate({ to: option.target.to, search: option.target.search });
        return;
      case "plan":
        try {
          // The name travels with the id, as the plan page's own add does.
          await mutate(() => addPlanEntry({ data: { date: option.date, recipeId: option.recipe.id, text: option.recipe.name } }));
          toast({ intent: "success", title: `${option.recipe.name} is on ${dayName(option.date)}` });
        } catch (error) {
          toastError("Couldn't plan the recipe", error);
        }
        return;
      case "shop":
        try {
          await mutate(() => addShoppingItems({ data: { items: [{ text: option.text }] } }));
          toast({ intent: "success", title: `Added “${option.text}” to the shopping list` });
        } catch (error) {
          toastError("Couldn't add to the shopping list", error);
        }
        return;
      case "jot": {
        // Through the notebook's queue, as the page writes (row 262): kept on this device and sent when it can be.
        const queue = notebookQueue();
        // Changes waiting from before a restore go first, so the note just typed is not dropped with them; offline, it is queued as ever.
        if (await queue.catchUp()) notebookRestoredToast();
        queue.push(newNote(option.text));
        toast({ intent: "success", title: `Added “${option.text}” to the notebook` });
        await queue.flush(sendNotebookChange, () => router.invalidate());
        return;
      }
    }
  };

  const listId = useId();
  const inputProps = {
    role: "combobox",
    "aria-expanded": true,
    "aria-controls": listId,
    "aria-activedescendant": options.length > 0 ? `${listId}-${active}` : undefined,
    "aria-label": "Search, plan or add",
    autoComplete: "off",
    spellCheck: false,
    value: query,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      const next = nextSearchIndex(active, options.length, event.key);
      if (next !== null) {
        event.preventDefault();
        setSelected(next);
      } else if (event.key === "Enter") {
        event.preventDefault();
        void run(options[active]);
      }
    },
  };
  const listProps = { id: listId, options, active, query, today, onHover: setSelected, onChoose: (option: CommandOption) => void run(option) };
  return { inputProps, listProps, setQuery, examples };
}
