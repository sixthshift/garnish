// The app's history as a short pile of cards (decisions.md row 273). The
// router numbers every entry it writes (`__TSR_index`, 0 for the first entry
// of the visit), which is a card's depth. Two things are added here, beneath
// the router and without its knowing:
//
// - A trail: what href each depth last held, so "return to X" can tell
//   whether the card below already is X (then it steps back) or not (then it
//   replaces the current card with X). Kept in session storage, so a reload
//   keeps it.
// - Overlay cards: an open sheet or dialog pushes an entry of its own, the
//   same address and the same router state plus a marker, so the system Back
//   closes it. The router never sees these entries: their pops are caught
//   before it (a listener on `window` registered before the router's, by
//   `guardPops` from `getRouter`, since listeners on `window` run in the order
//   they were added, capturing or not), and a
//   router push made while one is on top takes its place instead of piling
//   above it, so the destination replaces the closed sheet.
//
// Nothing here renders; the hooks over it are `useBackStack.ts`.

import { browserStorage, readItem, writeItem } from "./storage";

/** The router's own key for an entry's position in the visit. */
export const INDEX_KEY = "__TSR_index";
/** The marker an overlay's entry carries: the overlay's id. */
export const OVERLAY_KEY = "garnishOverlay";

/** How the router moved: its history's action types. */
export type EntryAction = "PUSH" | "REPLACE" | "BACK" | "FORWARD" | "GO";

/** The href each depth last held, by depth; null where nothing was seen. */
export type Trail = readonly (string | null)[];

/** An entry's depth from its history state: 0 when it has none. Pure. */
export function depthOf(state: unknown): number {
  const value = typeof state === "object" && state !== null ? (state as Record<string, unknown>)[INDEX_KEY] : undefined;
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
}

/** The overlay an entry belongs to, if it is an overlay's. Pure. */
export function overlayOf(state: unknown): string | undefined {
  const value = typeof state === "object" && state !== null ? (state as Record<string, unknown>)[OVERLAY_KEY] : undefined;
  return typeof value === "string" ? value : undefined;
}

/** An href's path, without its search or hash. Pure. */
export function pathOf(href: string): string {
  const end = href.search(/[?#]/);
  return end === -1 ? href : href.slice(0, end);
}

/**
 * The trail after the router lands on `href` at `depth`. A push forgets every
 * card above the new one, since the browser does; any other move only
 * records where it landed. Pure.
 */
export function recordEntry(trail: Trail, depth: number, href: string, action: EntryAction): Trail {
  const next: (string | null)[] = action === "PUSH" ? trail.slice(0, depth) : [...trail];
  while (next.length < depth) next.push(null);
  next[depth] = href;
  return next;
}

/**
 * How to return to `target` from `depth`: `back` when the card below is that
 * page, and `replace` when it is something else or nothing is known of it.
 * The card below keeps its own search (a list's filters, as they were left)
 * unless `exact`, when a different search is set after the step
 * (`back-then-replace`). Pure.
 */
export function returnMove(trail: Trail, depth: number, target: string, exact = false): "back" | "back-then-replace" | "replace" {
  const below = depth > 0 ? trail[depth - 1] : undefined;
  if (below == null || pathOf(below) !== pathOf(target)) return "replace";
  return exact && below !== target ? "back-then-replace" : "back";
}

/** True for an unmodified primary click: the one a link may take over. A middle or modified click keeps opening a new tab. */
export function isPlainClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

// ——— The trail, kept for the visit ———

const TRAIL_KEY = "garnish:trail";
const isTrail = (value: unknown): value is (string | null)[] => Array.isArray(value) && value.every((each) => each === null || typeof each === "string");

let trail: Trail = [];

/** The trail as it stands. */
export function currentTrail(): Trail {
  return trail;
}

/** Record a move of the router's, and keep the trail for a reload. */
export function noteEntry(depth: number, href: string, action: EntryAction): void {
  trail = recordEntry(trail, depth, href, action);
  const storage = browserStorage("session");
  if (storage) writeItem(storage, TRAIL_KEY, trail);
}

// ——— Overlay cards ———

type Overlay = {
  id: string;
  /** Its entry is still in the history, on top of the page it opened over. */
  pushed: boolean;
  /** Closed by its own controls; its entry goes in a microtask. */
  closing: boolean;
  dismissable: () => boolean;
  close: () => void;
};

/** What the router holds as the current entry, so a closed overlay can leave the page's entry matching it. */
export type CurrentEntry = () => { href: string; state: unknown };

const overlays: Overlay[] = [];
/** Pops still to come that only remove overlay entries: the router is not told. */
let silent = 0;
/** While a reset walks the history, every pop goes straight to the router. */
let passing = false;
/** Resolved by the next pop this module swallows. */
let popWaiters: (() => void)[] = [];
/** A silent pop under way: writes wait for it, since a push before it lands would be stepped back from. */
let pendingPop: Promise<void> | null = null;
let installed: (() => void) | null = null;

const proto = typeof History === "undefined" ? undefined : History.prototype;
const rawPush = (state: unknown, url?: string | URL | null) => proto?.pushState.call(window.history, state, "", url);
const rawReplace = (state: unknown, url?: string | URL | null) => proto?.replaceState.call(window.history, state, "", url);

function withoutMarker(state: unknown): unknown {
  if (typeof state !== "object" || state === null || !(OVERLAY_KEY in state)) return state;
  const { [OVERLAY_KEY]: _, ...rest } = state as Record<string, unknown>;
  return rest;
}

/** The open overlay whose entry is the current one, if any. */
function overlayOnTop(): Overlay | undefined {
  const marker = overlayOf(window.history.state);
  return marker === undefined ? undefined : overlays.find((each) => each.id === marker && each.pushed);
}

/** Step back over one entry without the router hearing of it. */
function silentBack(): Promise<void> {
  silent++;
  const done = new Promise<void>((resolve) => {
    popWaiters.push(resolve);
    // A back with nowhere to go never pops; nothing should wait on it forever.
    setTimeout(resolve, 1000);
  });
  const settled = done.then(() => {
    if (pendingPop === settled) pendingPop = null;
  });
  pendingPop = settled;
  window.history.back();
  return settled;
}

/** After a pop: write the router's current entry over the one landed on, when they differ (a search changed while the sheet was open). */
function matchRouter(current: CurrentEntry) {
  const entry = current();
  const here = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (entry.href !== here) rawReplace(withoutMarker(entry.state), entry.href);
}

function onPop(event: PopStateEvent, current: CurrentEntry) {
  // Runs before the router's own listener (`guardPops`), so stopping the event keeps a pop from it.
  if (passing) return;
  if (silent > 0) {
    silent--;
    event.stopImmediatePropagation();
    const waiters = popWaiters;
    popWaiters = [];
    for (const resolve of waiters) resolve();
    return;
  }
  const marker = overlayOf(event.state);
  const open = overlays.filter((each) => each.pushed);
  const top = open.at(-1);

  if (top !== undefined && marker !== top.id) {
    // Back from an open overlay: close it, and any above the entry landed on.
    event.stopImmediatePropagation();
    if (!top.closing && !top.dismissable()) {
      // It cannot be dismissed (it is busy): put its entry back.
      rawPush({ ...(withoutMarker(window.history.state) as object), [OVERLAY_KEY]: top.id });
      return;
    }
    const landed = open.findIndex((each) => each.id === marker);
    for (const each of open.slice(landed + 1).reverse()) {
      each.pushed = false;
      overlays.splice(overlays.indexOf(each), 1);
      if (!each.closing) each.close();
    }
    if (marker === undefined) matchRouter(current);
    else if (landed === -1) void silentBack(); // An overlay's leftover entry: step past it too.
    return;
  }

  if (marker !== undefined && !open.some((each) => each.id === marker)) {
    // A leftover entry of an overlay long closed: step past it, the way the move was going.
    event.stopImmediatePropagation();
    if (depthOf(current().state) > depthOf(event.state)) window.history.back();
    else window.history.forward();
  }
}

/** Until the router is there to ask, its current entry is the browser's. */
let current: CurrentEntry = () => ({ href: `${window.location.pathname}${window.location.search}${window.location.hash}`, state: window.history.state });
let guarded = false;

/**
 * Put the pop listener on `window` ahead of the router's: call it before
 * `createRouter` makes its browser history. Once per page; it stays.
 */
export function guardPops(): void {
  if (guarded || typeof window === "undefined") return;
  guarded = true;
  window.addEventListener("popstate", (event) => onPop(event, current), { capture: true });
}

/**
 * Hook the history: the router's writes made while an overlay's entry is on
 * top (a push takes the entry's place; a replace keeps its marker), and the
 * pop listener if `getRouter` has not put it there already. `routerEntry`
 * reads the router's current entry. Once per page; returns the undo.
 */
export function installBackStack(routerEntry: CurrentEntry): () => void {
  if (installed) return installed;
  current = routerEntry;
  guardPops();
  const storage = browserStorage("session");
  trail = storage ? readItem(storage, TRAIL_KEY, [], isTrail) : [];

  const history = window.history;
  const routerPush = history.pushState;
  const routerReplace = history.replaceState;
  // A write made while a silent pop is under way waits for it to land. Made
  // then, it goes to the browser's own method: the router already holds the
  // location it wrote, and its own wrapper would tell it again.
  const write = (kind: "push" | "replace", state: unknown, unused: string, url?: string | URL | null) => {
    const run = (deferred: boolean) => {
      const top = overlayOnTop();
      // Leaving from a sheet: the destination takes the sheet's card.
      if (kind === "push" && top !== undefined) top.pushed = false;
      const replacing = kind === "replace" || top !== undefined;
      const kept = kind === "replace" && top !== undefined && typeof state === "object" && state !== null ? { ...state, [OVERLAY_KEY]: top.id } : state;
      if (deferred) return replacing ? rawReplace(kept, url) : rawPush(kept, url);
      return (replacing ? routerReplace : routerPush).call(history, kept, unused, url);
    };
    if (pendingPop) void pendingPop.then(() => run(true));
    else run(false);
  };
  history.pushState = function pushState(state: unknown, unused: string, url?: string | URL | null) {
    write("push", state, unused, url);
  };
  history.replaceState = function replaceState(state: unknown, unused: string, url?: string | URL | null) {
    write("replace", state, unused, url);
  };

  // A reload while a sheet was open lands on its entry, with no sheet: step off it, keeping the address it held.
  if (overlayOf(history.state) !== undefined) void silentBack().then(() => matchRouter(current));

  installed = () => {
    history.pushState = routerPush;
    history.replaceState = routerReplace;
    installed = null;
  };
  return installed;
}

/** A handle on an open overlay's card. */
export type OverlayCard = {
  /** Its own controls closed it: its entry goes in a microtask, unless something has already replaced it. */
  release: () => void;
};

let nextId = 0;

/** Push an entry for an overlay that has just opened, so Back closes it. */
export function openOverlayCard(close: () => void, dismissable: () => boolean): OverlayCard {
  const overlay: Overlay = { id: `o${Date.now().toString(36)}${nextId++}`, pushed: false, closing: false, close, dismissable };
  overlays.push(overlay);
  const push = () => {
    if (overlay.closing || !overlays.includes(overlay)) return;
    const state = { ...(withoutMarker(window.history.state) as object), [OVERLAY_KEY]: overlay.id };
    // One overlay closing as this one opens (a sheet giving way to its confirm): take its card rather
    // than pile above it, where its own step back could no longer reach it and would leave a stray entry.
    const top = overlayOnTop();
    if (top?.closing) {
      top.pushed = false;
      rawReplace(state);
    } else rawPush(state);
    overlay.pushed = true;
  };
  if (pendingPop) void pendingPop.then(push);
  else push();
  return {
    release: () => {
      if (!overlays.includes(overlay)) return;
      overlay.closing = true;
      // After the router's own write, not now: a navigation made with the
      // closing (a command run from the sheet) takes the entry's place itself,
      // and one written later waits for this step back (`pendingPop`). A
      // microtask rather than the next turn, so a page left at once (a reload)
      // is not stepped back from as it goes.
      queueMicrotask(() => {
        const index = overlays.indexOf(overlay);
        if (index === -1) return;
        overlays.splice(index, 1);
        // Landed on the page's entry, which may hold the address the sheet opened at: a search changed
        // while it was open (a filter) is written there too, as the system Back does.
        if (overlay.pushed && overlayOf(window.history.state) === overlay.id) void silentBack().then(() => matchRouter(current));
        overlay.pushed = false;
      });
    },
  };
}

/** Take every open overlay's entry off the history, without the router hearing, before a move of the app's own. */
export async function dropOverlayCards(): Promise<void> {
  for (const each of overlays) each.pushed = false;
  overlays.length = 0;
  if (pendingPop) await pendingPop;
  for (let guard = 0; guard < 8 && overlayOf(window.history.state) !== undefined; guard++) await silentBack();
}

/** Run `walk` with every pop going straight to the router, leftover overlay entries and all. */
export async function passThrough(walk: () => Promise<void>): Promise<void> {
  passing = true;
  try {
    await walk();
  } finally {
    passing = false;
  }
}
