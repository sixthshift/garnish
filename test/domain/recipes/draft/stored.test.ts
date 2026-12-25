// The draft store against an in-memory storage, including one that throws on
// every access. The store is the whole of M27.4's persistence: the form holds
// the draft in state and calls these three functions, so a save clearing the
// key is a `clearDraft` call and is asserted here.
import { describe, expect, test } from "vitest";
import {
  clearDraft,
  draftKey,
  draftNoticeText,
  findNewDraft,
  formatSavedAt,
  getDraft,
  newDraftId,
  putDraft,
} from "../../../../src/domain/recipes/draft/stored";
import { printStep } from "../../../../src/domain/recipes/form";
import type { RemovableStorage } from "../../../../src/lib/storage";
import { memoryStorage } from "../../../helpers/storage";
import { action } from "../form/fixtures";

/** A storage whose every method throws, for the "storage is unavailable" cases. */
function throwingStorage(): RemovableStorage {
  return {
    getItem: () => {
      throw new DOMException("blocked", "SecurityError");
    },
    setItem: () => {
      throw new DOMException("blocked", "SecurityError");
    },
    removeItem: () => {
      throw new DOMException("blocked", "SecurityError");
    },
  };
}

const recipeId = "11111111-1111-4111-8111-111111111111";

/** The least document that parses, as the form's draft shape. */
function draft(overrides: Record<string, unknown> = {}) {
  return { name: "Lemon tart", parts: [{ name: "", ingredients: [], steps: [] }], ...overrides };
}

describe("draftKey", () => {
  test("one key per recipe, and a shared one for a recipe with no id", () => {
    expect(draftKey(recipeId)).toBe(`garnish.draft.${recipeId}`);
    expect(draftKey()).toBe("garnish.draft.new");
    expect(draftKey(null)).toBe("garnish.draft.new");
    expect(draftKey("")).toBe("garnish.draft.new");
  });
});

describe("a new recipe's draft, one a tab", () => {
  test("each tab gets its own id, kept in its session storage so a reload finds it", () => {
    const tabA = memoryStorage();
    const tabB = memoryStorage();
    const a = newDraftId(tabA, () => "aaaa");
    expect(a).toBe("new.aaaa");
    expect(newDraftId(tabA, () => "other")).toBe("new.aaaa");
    expect(newDraftId(tabB, () => "bbbb")).toBe("new.bbbb");
    expect(draftKey(a)).toBe("garnish.draft.new.aaaa");
    // No session storage (the server, a locked-down frame): the shared key.
    expect(newDraftId(undefined)).toBe("new");
    expect(newDraftId(throwingStorage())).toBe("new");
  });

  test("two tabs writing new recipes keep a draft each", () => {
    const storage = memoryStorage();
    putDraft(storage, "new.aaaa", draft({ name: "Lemon tart" }), false, "2026-09-11T05:04:00.000Z");
    putDraft(storage, "new.bbbb", draft({ name: "Focaccia" }), false, "2026-09-11T05:05:00.000Z");
    expect(findNewDraft(storage, "new.aaaa")?.stored.draft.name).toBe("Lemon tart");
    expect(findNewDraft(storage, "new.bbbb")?.stored.draft.name).toBe("Focaccia");
  });

  test("a tab with none of its own is offered the newest another tab left, or the shared key's, so a closed tab's draft is recoverable", () => {
    const storage = memoryStorage();
    expect(findNewDraft(storage, "new.cccc")).toBeNull();
    putDraft(storage, undefined, draft({ name: "From before" }), false, "2026-09-10T05:04:00.000Z");
    expect(findNewDraft(storage, "new.cccc")).toMatchObject({ id: "new", stored: { draft: { name: "From before" } } });
    putDraft(storage, "new.aaaa", draft({ name: "Lemon tart" }), false, "2026-09-11T05:04:00.000Z");
    putDraft(storage, recipeId, draft({ name: "An edit" }), false, "2026-09-12T05:04:00.000Z");
    expect(findNewDraft(storage, "new.cccc")).toMatchObject({ id: "new.aaaa", stored: { draft: { name: "Lemon tart" } } });
  });
});

describe("putDraft / getDraft", () => {
  test("a step's form and the recipe's gear and keeping come back", () => {
    const storage = memoryStorage();
    const actions = [action({ say: "Bake", heat: "180°C" })];
    putDraft(storage, recipeId, draft({ equipment: ["a tart tin"], keeping: ["Three days"], parts: [{ steps: [{ actions, ...printStep(actions) }] }] }), false);
    expect(getDraft(storage, recipeId)?.draft).toMatchObject({ equipment: ["a tart tin"], keeping: ["Three days"], parts: [{ steps: [{ actions }] }] });
  });

  test("round-trips the document, when it was written and whether an image was picked", () => {
    const storage = memoryStorage();
    putDraft(storage, recipeId, draft({ description: "Sharp." }), true, "2026-09-11T05:04:00.000Z");
    const stored = getDraft(storage, recipeId);
    expect(stored?.savedAt).toBe("2026-09-11T05:04:00.000Z");
    expect(stored?.hadImage).toBe(true);
    expect(stored?.draft.name).toBe("Lemon tart");
    expect(stored?.draft.description).toBe("Sharp.");
    expect(stored?.draft.parts).toHaveLength(1);
  });

  test("a draft written when a definition was called a food keeps what each line is of, and the words of the page", () => {
    const storage = memoryStorage();
    const butter = { id: "22222222-2222-4222-8222-222222222222", name: "butter" };
    const old = { ...draft({ description: 'Says "food": here.' }), parts: [{ name: "", ingredients: [{ quantity: 2, food: butter }], steps: [] }] };
    putDraft(storage, recipeId, old, false);
    const stored = getDraft(storage, recipeId)?.draft;
    expect(stored?.parts[0]?.ingredients[0]?.definition).toMatchObject(butter);
    expect(stored?.description).toBe('Says "food": here.');
  });

  test("the stamps are not part of the document that comes back", () => {
    const storage = memoryStorage();
    putDraft(storage, null, draft(), false, "2026-09-11T05:04:00.000Z");
    const stored = getDraft(storage, null);
    expect(stored?.draft).not.toHaveProperty("savedAt");
    expect(stored?.draft).not.toHaveProperty("hadImage");
  });

  test("stamps itself when no time is given", () => {
    const storage = memoryStorage();
    const before = Date.now();
    putDraft(storage, recipeId, draft(), false);
    const at = new Date(getDraft(storage, recipeId)?.savedAt ?? "").getTime();
    expect(at).toBeGreaterThanOrEqual(before);
    expect(at).toBeLessThanOrEqual(Date.now());
  });

  test("a new recipe and an existing one do not share a key", () => {
    const storage = memoryStorage();
    putDraft(storage, undefined, draft({ name: "New one" }), false);
    putDraft(storage, recipeId, draft({ name: "The stored one" }), false);
    expect(getDraft(storage, undefined)?.draft.name).toBe("New one");
    expect(getDraft(storage, recipeId)?.draft.name).toBe("The stored one");
  });

  test("nothing stored is no draft", () => {
    expect(getDraft(memoryStorage(), recipeId)).toBeNull();
  });

  test("malformed content is no draft", () => {
    const storage = memoryStorage();
    storage.setItem(draftKey(recipeId), "not json{");
    expect(getDraft(storage, recipeId)).toBeNull();
    storage.setItem(draftKey(recipeId), JSON.stringify("a string"));
    expect(getDraft(storage, recipeId)).toBeNull();
  });

  test("a document that no longer parses is discarded", () => {
    const storage = memoryStorage();
    storage.setItem(draftKey(recipeId), JSON.stringify({ name: "", parts: [], savedAt: "2026-09-11T05:04:00.000Z", hadImage: false }));
    expect(getDraft(storage, recipeId)).toBeNull();
  });

  test("a draft without a stamp is discarded", () => {
    const storage = memoryStorage();
    storage.setItem(draftKey(recipeId), JSON.stringify(draft()));
    expect(getDraft(storage, recipeId)).toBeNull();
  });

  test("a throwing storage means no draft and no write", () => {
    const storage = throwingStorage();
    expect(() => putDraft(storage, recipeId, draft(), false)).not.toThrow();
    expect(getDraft(storage, recipeId)).toBeNull();
  });
});

describe("clearDraft", () => {
  test("forgets that recipe's draft and leaves the others alone", () => {
    const storage = memoryStorage();
    putDraft(storage, recipeId, draft(), false);
    putDraft(storage, undefined, draft({ name: "New one" }), false);
    clearDraft(storage, recipeId);
    expect(getDraft(storage, recipeId)).toBeNull();
    expect(storage.map.get(draftKey(recipeId)) ?? null).toBeNull();
    expect(getDraft(storage, undefined)?.draft.name).toBe("New one");
  });

  test("a save clears the key: what the form calls once the recipe is stored", () => {
    const storage = memoryStorage();
    putDraft(storage, undefined, draft(), true);
    expect(storage.size()).toBe(1);
    clearDraft(storage, undefined);
    expect(storage.size()).toBe(0);
    expect(getDraft(storage, undefined)).toBeNull();
  });

  test("clearing nothing, or clearing through a throwing storage, is quiet", () => {
    expect(() => clearDraft(memoryStorage(), recipeId)).not.toThrow();
    expect(() => clearDraft(throwingStorage(), recipeId)).not.toThrow();
  });
});

describe("formatSavedAt", () => {
  test("an en-AU day and time", () => {
    const text = formatSavedAt("2026-09-11T05:04:00.000Z");
    expect(text).toMatch(/\d{1,2} \w{3}/);
    expect(text).toMatch(/\d{1,2}:\d{2}/);
  });

  test("an unparseable stamp formats to nothing", () => {
    expect(formatSavedAt("not a date")).toBe("");
    expect(formatSavedAt("")).toBe("");
  });
});

describe("draftNoticeText", () => {
  test("says when the draft was written", () => {
    const text = draftNoticeText({ savedAt: "2026-09-11T05:04:00.000Z", hadImage: false });
    expect(text).toContain("You have unsaved changes from ");
    expect(text).not.toContain("picture");
  });

  test("says the picture was not kept when one had been chosen", () => {
    const text = draftNoticeText({ savedAt: "2026-09-11T05:04:00.000Z", hadImage: true });
    expect(text).toContain("The picture you chose was not kept; pick it again.");
  });

  test("drops the time when the stamp does not parse", () => {
    expect(draftNoticeText({ savedAt: "rubbish", hadImage: false })).toBe("You have unsaved changes.");
  });
});
