// The source stage of /recipes/new: reading a recipe, then handing it to Review, or to Check with no model.

import { useEffect, useRef, useState } from "react";
import { listFoods } from "../../../../api/rpc/foods";
import { describeImport, importFromPage, importFromText, importFromUrl, type SettledImportLine, settleImport } from "../../../../api/rpc/import";
import { messageFrom } from "../../../../lib/errors";
import { emptyDraft, type IngredientReview } from "../../draft";
import {
  type AskedLine,
  type Description,
  type FileRecipe,
  type ImportedRecipe,
  looksLikeHtml,
  postImportFile,
  readWhole,
  type ScrapedRecipe,
  type SettledLine,
} from "../../import";
import type { FoodRow, Unit } from "../../reference";
import type { SentPage } from "./bookmarklet";
import { type DuplicateBy, PASTE_NOTE, STUB_NOTE } from "./importSummary";
import type { RecipeSourceProps } from "./RecipeSource";
import { checkFromRead, reviewOfUpload } from "./reviewFlows";
import { useSentPage } from "./useSentPage";

/** What the reader waits on: a page got and read, the model's reading of a page with no recipe data, its questions of what the dish and its foods are, and, with no model, the ingredients matched to the household's foods. */
export type ImportPhase = "get" | "read" | "describe" | "match";

/** What a read has found so far, shown while the rest of it runs: the recipe card fills in from its lines. */
export type ImportPreview = {
  name: string;
  image: string | null;
  host: string | null;
  ingredients: number;
  steps: number;
  /** Every part's ingredient lines and steps, in order, as the page wrote them. */
  ingredientLines: string[];
  stepLines: string[];
};

/** A read in flight: what it was made from, where it has got to, what it has found, and when it began. */
export type ImportProgress = {
  from: "page" | "text" | "file";
  phase: ImportPhase;
  found: ImportPreview | null;
  startedAt: number /** Whether the page had no recipe data, so the model reads its text. */;
  stub?: boolean;
};

/** The name, picture, site, counts and lines of a read, for the wait. Pure. */
export function previewOf(found: ImportedRecipe): ImportPreview {
  let host: string | null = null;
  try {
    host = found.url === "" ? null : new URL(found.url).hostname.replace(/^www\./, "");
  } catch {
    host = null;
  }
  const parts = found.recipe.parts;
  return {
    name: found.recipe.name,
    image: found.recipe.image,
    host,
    ingredients: parts.reduce((total, part) => total + part.ingredients.length, 0),
    steps: parts.reduce((total, part) => total + part.steps.length, 0),
    ingredientLines: parts.flatMap((part) => part.ingredients),
    stepLines: parts.flatMap((part) => part.steps),
  };
}

/** What one read hands on beside the recipe itself. */
type ReadExtras = {
  rows?: IngredientReview[];
  rowSteps?: number[] | null;
  subRecipes?: string[];
  by: DuplicateBy;
  /** What the read was made from, when it was not a page's readable text: the text pasted. */
  sourceText?: string;
};

export function useRecipeSource(props: RecipeSourceProps) {
  const { units, tags, source, onChoose, onDraft, findDuplicate, findDuplicateByName, loadFoods, load, loadPage, loadFile, linkSubRecipeFood } = props;
  const { aiAvailable = false, loadText, loadDescription, loadSettlement, initialUrl = null } = props;
  const [url, setUrl] = useState(initialUrl ?? "");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  // The page the Save to Garnish bookmark sent, kept so a failed read can be tried again.
  const [sent, setSent] = useState<SentPage | null>(null);
  // The address a failed read was of, when the reader went on to paste it instead: the paste's source.
  const [pasteFrom, setPasteFrom] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Whether a model's step is running that Skip may end.
  const [skippable, setSkippable] = useState(false);
  // Skip's way into that step: resolving it ends the wait without the step's answer.
  const skipWait = useRef<(() => void) | null>(null);
  // Which read is current: a read that is left (Back, a new address) must not land later.
  const readToken = useRef(0);
  // The current read's questions: aborted by whatever ends the wait for them, so the provider is free for the next.
  const questions = useRef(new AbortController());
  const gone = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(gone.current);
    // A moment later, since React's development mode leaves and comes straight back, with a shared address already being read.
    return () => {
      gone.current = setTimeout(() => questions.current.abort());
    };
  }, []);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ImportProgress | null>(null);

  // Read at call time rather than closed over: an address typed on the chooser
  // is read in the same press that sets it, before a render has caught up.
  const urlRef = useRef(url);
  urlRef.current = url;
  /** The recipe in a text, as the server reads it. */
  const reader = (body: string, sourceUrl: string) =>
    loadText ? loadText(body) : importFromText({ data: { text: body, sourceUrl }, signal: questions.current.signal });

  const fetchFoods = loadFoods ?? (() => listFoods({ data: {} }));

  /** What the model says the recipe is, or null when it could not say: nothing is then set, and a note says so. */
  const describe = (recipe: ScrapedRecipe): Promise<Description | null> =>
    (loadDescription ? loadDescription(recipe) : describeImport({ data: { recipe }, signal: questions.current.signal })).catch(() => null);

  /**
   * How the lines the rules read wrong should read, as the model says, or null
   * when it could not say: the rows then stay as the rules read them, and a
   * note says so. A line whose food or unit this page's lists lack (one added
   * since it loaded) is left out.
   */
  const settle = async (lines: AskedLine[], foods: readonly FoodRow[]): Promise<SettledLine<Unit, FoodRow>[] | null> => {
    try {
      const settled: SettledImportLine[] = await (loadSettlement ? loadSettlement(lines) : settleImport({ data: { lines }, signal: questions.current.signal }));
      const byId = new Map(foods.map((food) => [food.id, food]));
      const unitById = new Map(units.map((unit) => [unit.id, unit]));
      return settled.flatMap(({ food, unit, ...line }): SettledLine<Unit, FoodRow>[] => {
        const measured = unit === null ? null : unitById.get(unit);
        const row = food?.kind === "existing" ? byId.get(food.id) : null;
        if (measured === undefined || row === undefined) return [];
        return [{ ...line, unit: measured, food: food?.kind === "existing" ? { kind: "existing", row: row! } : food }];
      });
    } catch {
      return null;
    }
  };

  /** A model's step that Skip may end: its answer, or null when Skip ended it first. */
  const skippableStep = async <T>(step: Promise<T>): Promise<T | null> => {
    const skipped = new Promise<null>((resolve) => {
      skipWait.current = () => {
        resolve(null);
        questions.current.abort();
      };
    });
    setSkippable(true);
    try {
      return await Promise.race([step, skipped]);
    } finally {
      skipWait.current = null;
      setSkippable(false);
    }
  };

  /**
   * A read, taken as far as the model goes before the form (`readWhole`, the
   * connector's sequence too), then the draft and the duplicate, if any.
   * `current` is asked after every wait, so a read left by Back or replaced by
   * another never opens a stage, moves the wait or takes Skip from the read
   * that replaced it.
   */
  const toStage = async (fetched: ImportedRecipe, foods: readonly FoodRow[], extras: ReadExtras, current: () => boolean = () => true) => {
    const read = await readWhole(fetched, {
      aiAvailable,
      vocabulary: { units, foods },
      read: (body) => reader(body, fetched.url).catch(() => null),
      // A read already left asks nothing more of the model.
      describe: (recipe) => (current() ? describe(recipe) : Promise.resolve(null)),
      settle: (lines) => (current() ? settle(lines, foods) : Promise.resolve(null)),
      onStep: (phase, found) => {
        if (current()) setProgress((now) => now && { ...now, phase, stub: now.stub || phase === "read", found: previewOf(found) });
      },
      wait: (step) => (current() ? skippableStep(step) : Promise.resolve(null)),
    });
    if (!current()) return;
    const found = read.imported;
    const check = await checkFromRead({
      imported: found,
      rows: extras.rows ?? read.rows,
      settled: read.settled,
      foods,
      unasked: aiAvailable,
      rowSteps: extras.rowSteps ?? null,
      subRecipes: extras.subRecipes ?? [],
      tags,
      description: read.description,
      linkSubRecipeFood,
    });
    if (!current()) return;
    // A page with no recipe on it gave a title and a picture and nothing else.
    const notes = found.from === "stub" ? [STUB_NOTE] : read.notes;
    const lookup = extras.by === "url" ? findDuplicate?.(found.url) : findDuplicateByName?.(found.recipe.name);
    const duplicate = (await lookup) ?? null;
    if (!current()) return;
    const sourceText = extras.sourceText ?? found.pageText;
    onDraft({
      ...check,
      ...(sourceText.trim() !== "" && { sourceText }),
      imageUrl: found.recipe.image,
      note: notes.length > 0 ? notes.join(" ") : null,
      duplicate: duplicate === null ? null : { ...duplicate, by: extras.by },
    });
  };

  /** Read a page: the stage's own address, or one handed in by the chooser's field. */
  const read = (address: string = url) => readPageAt(address, () => (load ? load(address) : importFromUrl({ data: { url: address } })));

  /** Read the page the bookmark sent: the address's road from the fetch on. */
  const readSent = (page: SentPage | null = sent) => {
    if (page === null) return Promise.resolve();
    return readPageAt(page.url, () => (loadPage ? loadPage(page) : importFromPage({ data: { html: page.html, url: page.url } })));
  };

  const sentStatus = useSentPage(source === "page", (page) => {
    setSent(page);
    void readSent(page);
  });

  /**
   * One read at a time: busy while it runs, its failure shown. A newer read,
   * or Back, bumps the token, and this one's result, error and busy are then
   * no longer its to set; `current` says whether it still is.
   */
  const guarded = async (from: ImportProgress["from"], work: (current: () => boolean) => Promise<void>) => {
    const token = ++readToken.current;
    const current = () => token === readToken.current;
    questions.current.abort();
    questions.current = new AbortController();
    setBusy(true);
    setError(null);
    setProgress({ from, phase: "get", found: null, startedAt: Date.now() });
    try {
      await work(current);
    } catch (cause) {
      if (current()) setError(messageFrom(cause));
    } finally {
      if (current()) setBusy(false);
    }
  };

  /** A page read whole before Check opens: the rules' result, then `toStage`'s questions, which Skip may end. */
  const readPageAt = async (address: string, fetchPage: () => Promise<ImportedRecipe>) => {
    setUrl(address);
    urlRef.current = address;
    await guarded("page", async (current) => {
      const [fetched, foods] = await Promise.all([fetchPage(), fetchFoods()]);
      if (!current()) return;
      await toStage(fetched, foods, { by: "url" }, current);
    });
  };

  /** End the model's step in flight: what it had not answered is left to the household, with a note. */
  const skip = () => skipWait.current?.();

  // A shared address is read as soon as the stage mounts: the share already
  // said which page, so asking for "Read the page" again would be a second
  // tap for nothing. Once only, whatever the address later becomes.
  const readShared = useRef(initialUrl !== null && initialUrl !== "");
  useEffect(() => {
    if (!readShared.current) return;
    readShared.current = false;
    void read();
  });

  /**
   * Pasted text: a page's HTML is read by the rules, as a fetched page is,
   * and plain text by the model. A failed read is shown here and nothing
   * is written.
   */
  const readText = async () => {
    // Prose with no model to read it: Check opens on an empty recipe with the
    // text in the ingredient box, to be sorted by hand.
    if (!aiAvailable && !looksLikeHtml(text.trim())) {
      setError(null);
      onDraft({
        draft: { ...emptyDraft(), sourceUrl: pasteFrom },
        imageUrl: null,
        pending: {},
        facts: { knownFoods: new Set(), matched: {} },
        note: PASTE_NOTE,
        duplicate: null,
        pastedText: text.trim(),
        sourceText: text.trim(),
      });
      return;
    }
    await guarded("text", async (current) => {
      const [found, foods] = await Promise.all([reader(text, pasteFrom ?? ""), fetchFoods()]);
      if (!current()) return;
      // Prose pasted is itself what was read; a page's markup is shown as its readable text, as an address's is.
      await toStage(found, foods, { by: "name", sourceText: looksLikeHtml(text.trim()) ? found.pageText : text.trim() }, current);
    });
  };

  /** One recipe out of an upload, to Check as the export states it. */
  const chooseUploaded = async (recipe: FileRecipe, foods: readonly FoodRow[]) => {
    const reviewed = reviewOfUpload(recipe, units, foods);
    await toStage(reviewed.imported, foods, { rows: reviewed.rows, rowSteps: reviewed.rowSteps, subRecipes: reviewed.subRecipeNames, by: "name" });
  };

  const readFile = async () => {
    if (file === null) return;
    await guarded("file", async (current) => {
      const [found, foods] = await Promise.all([(loadFile ?? postImportFile)(file), fetchFoods()]);
      if (found.length === 0) throw new Error("No recipe in that file");
      // A whole export is moving house, not adding a recipe.
      if (found.length > 1) throw new Error(`That file holds ${found.length} recipes. Bring a whole export in from Settings › Backup.`);
      if (!current()) return;
      setProgress((now) => now && { ...now, phase: "match" });
      await chooseUploaded(found[0]!, foods);
    });
  };

  /** Back from any source stage to the chooser. A read still running is let go: it must not open Check after Back. */
  const leaveSource = () => {
    readToken.current += 1;
    questions.current.abort();
    skipWait.current = null;
    setSkippable(false);
    setBusy(false);
    setError(null);
    setPasteFrom(null);
    onChoose(null);
  };

  /** From a page that could not be read to the paste, carrying its address as the recipe's source. */
  const pasteInstead = () => {
    setError(null);
    setPasteFrom(url.trim() === "" ? null : url.trim());
    onChoose("paste");
  };

  const changeText = (next: string) => {
    setText(next);
    setError(null);
  };

  const changeFile = (next: File | null) => {
    setFile(next);
    setError(null);
  };

  return {
    url,
    text,
    file,
    sent,
    sentStatus,
    busy,
    error,
    progress,
    skippable,
    skip,
    setUrl,
    changeText,
    changeFile,
    read,
    readSent,
    readText,
    readFile,
    leaveSource,
    pasteInstead,
  };
}
