import { formatDayTime } from "../../../lib/dates";
import { randomUuid } from "../../../lib/id";
import type { RemovableStorage, StorageLike } from "../../../lib/storage";
import { type ParsedRecipeInput, recipeInputSchema } from "../recipe";

/** A draft as it comes back off the storage: the parsed document, when it was written, and whether an image had been picked. */
export type StoredDraft = {
  /** Exact storage value, so a later write from another tab survives cleanup. */
  raw: string;
  draft: ParsedRecipeInput;
  savedAt: string;
  hadImage: boolean;
};

const PREFIX = "garnish.draft.";

/**
 * The key one recipe's draft lives under. A new recipe's id is this tab's
 * `newDraftId` ("new.<tab>"); no id at all is the shared `new` key, which
 * older versions wrote for every tab. Pure.
 */
export function draftKey(recipeId?: string | null): string {
  return `${PREFIX}${recipeId == null || recipeId === "" ? "new" : recipeId}`;
}

/** Where a tab keeps the id its new-recipe draft is stored under. */
const TAB_KEY = "garnish.draft.tab";

/**
 * The id a new recipe's draft is stored under in this tab: "new.<tab id>",
 * the tab id kept in the tab's session storage so a reload finds its own
 * draft while another tab writing a new recipe keeps its own. "new" when
 * there is no session storage to keep it in.
 */
export function newDraftId(session: StorageLike | undefined, makeId: () => string = randomUuid): string {
  if (session === undefined) return "new";
  try {
    const existing = session.getItem(TAB_KEY);
    if (existing !== null && existing !== "") return `new.${existing}`;
    const id = makeId();
    session.setItem(TAB_KEY, id);
    return `new.${id}`;
  } catch {
    return "new";
  }
}

/** A storage that can list its keys, as `localStorage` can. */
type ListableStorage = RemovableStorage & { readonly length?: number; key?: (index: number) => string | null };

/** Every new-recipe draft id in `storage`: each tab's, and the shared one. */
function newDraftIds(storage: ListableStorage): string[] {
  const ids = new Set<string>(["new"]);
  try {
    if (typeof storage.key === "function" && typeof storage.length === "number") {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(`${PREFIX}new.`)) ids.add(key.slice(PREFIX.length));
      }
    }
  } catch {
    // a storage that cannot be listed offers only the shared key
  }
  return [...ids];
}

/**
 * The draft a new recipe in this tab offers to resume, and the id it is
 * stored under: the tab's own (`ownId`), else the newest a tab left behind —
 * one closed before it was saved, or the shared key older versions wrote — so
 * a draft stays recoverable from a new tab. Null when there is none.
 */
export function findNewDraft(storage: ListableStorage, ownId: string): { id: string; stored: StoredDraft } | null {
  const own = getDraft(storage, ownId);
  if (own !== null) return { id: ownId, stored: own };
  let newest: { id: string; stored: StoredDraft } | null = null;
  for (const id of newDraftIds(storage)) {
    if (id === ownId) continue;
    const stored = getDraft(storage, id);
    if (stored !== null && (newest === null || stored.savedAt > newest.stored.savedAt)) newest = { id, stored };
  }
  return newest;
}

/**
 * `parsed` without the lines and notes of a step's form left empty when it was
 * stored. A save refuses one, and here it would cost the whole draft. Pure.
 */
function withoutBlankLines(parsed: object): object {
  const written = (item: unknown, field: "say" | "text") => String((item as Record<string, unknown> | null)?.[field] ?? "").trim() !== "";
  const { parts } = parsed as { parts?: unknown };
  if (!Array.isArray(parts)) return parsed;
  const step = (each: { actions?: unknown }) =>
    Array.isArray(each?.actions)
      ? {
          ...each,
          actions: each.actions
            .filter((action) => written(action, "say"))
            .map((action) => (Array.isArray(action.notes) ? { ...action, notes: action.notes.filter((note: unknown) => written(note, "text")) } : action)),
        }
      : each;
  return { ...parsed, parts: parts.map((part) => (Array.isArray(part?.steps) ? { ...part, steps: part.steps.map(step) } : part)) };
}

/**
 * The draft stored for `recipeId`, or null when there is none, the storage
 * throws, the value is not JSON, or the document no longer parses.
 */
export function getDraft(storage: RemovableStorage, recipeId?: string | null): StoredDraft | null {
  let parsed: unknown;
  let raw: string | null;
  try {
    raw = storage.getItem(draftKey(recipeId));
    if (raw == null) return null;
    // A draft left from before a food was called a definition: read without this, each of its lines would lose what it is of.
    parsed = JSON.parse(raw.replaceAll('"food":', '"definition":'));
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const { savedAt, hadImage } = parsed as Record<string, unknown>;
  if (typeof savedAt !== "string") return null;
  // Unknown keys (savedAt, hadImage) are stripped by the schema, so the flat
  // stored object parses straight back into the document.
  const result = recipeInputSchema.safeParse(withoutBlankLines(parsed));
  if (!result.success) return null;
  return { raw, draft: result.data, savedAt, hadImage: hadImage === true };
}

/**
 * Write `draft` as the stored draft for `recipeId`. `savedAt` is injectable so
 * the write is a pure function of its arguments. A throwing storage (full,
 * disabled, private mode) returns null. The exact value identifies our write.
 */
export function putDraft(
  storage: RemovableStorage,
  recipeId: string | null | undefined,
  draft: unknown,
  hadImage: boolean,
  savedAt: string = new Date().toISOString()
): string | null {
  try {
    const value = JSON.stringify({ ...(draft as object), savedAt, hadImage });
    storage.setItem(draftKey(recipeId), value);
    return value;
  } catch {
    return null;
  }
}

/** Forget the stored draft for `recipeId`. Called on a save and on a confirmed discard. */
export function clearDraft(storage: RemovableStorage, recipeId?: string | null, expected?: string): void {
  try {
    if (expected !== undefined && storage.getItem(draftKey(recipeId)) !== expected) return;
    storage.removeItem(draftKey(recipeId));
  } catch {
    // ignored: a storage that cannot be written to has nothing in it either
  }
}

/** When the draft was written, the way en-AU writes it ("11 Sep, 3:04 pm"). Empty for an unparseable stamp. Pure. */
export function formatSavedAt(savedAt: string): string {
  return formatDayTime(savedAt);
}

/** What the resume notice says: when the draft was written, and that its picture was not kept. Pure. */
export function draftNoticeText(stored: { savedAt: string; hadImage: boolean }): string {
  const when = formatSavedAt(stored.savedAt);
  const line = when === "" ? "You have unsaved changes." : `You have unsaved changes from ${when}.`;
  return stored.hadImage ? `${line} The picture you chose was not kept; pick it again.` : line;
}
