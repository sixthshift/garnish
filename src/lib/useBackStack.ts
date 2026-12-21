import { type NavigateOptions, type RegisteredRouter, type RouterHistory, useRouter } from "@tanstack/react-router";
import { type MouseEvent, useEffect, useMemo, useRef } from "react";
import {
  currentTrail,
  depthOf,
  dropOverlayCards,
  type EntryAction,
  installBackStack,
  isPlainClick,
  noteEntry,
  openOverlayCard,
  passThrough,
  pathOf,
  returnMove,
} from "./backStack";

type AppRouter = ReturnType<typeof useRouter>;
type Navigate = AppRouter["navigate"];
/** `returnTo`, typed as the router's own `navigate` is, so a route's params and search are checked. */
type ReturnTo = <TTo extends string | undefined = ".", TFrom extends string = string>(
  options: NavigateOptions<RegisteredRouter, TFrom, TTo>,
  how?: ReturnHow
) => Promise<void>;

type ReturnHow = {
  /** Set the target's own search even when the card below is that page with another. */
  exact?: boolean;
  /** The page to look for below, when it is not the target itself: a renamed recipe's old address, which the target replaces. */
  below?: string;
};

/** Resolves on the router's next move, or with false after `timeout` ms (none: wait as long as it takes, a blocker's question and all). */
function nextMove(history: RouterHistory, timeout?: number): Promise<boolean> {
  return new Promise((resolve) => {
    const stop = history.subscribe(() => {
      stop();
      resolve(true);
    });
    if (timeout !== undefined)
      setTimeout(() => {
        stop();
        resolve(false);
      }, timeout);
  });
}

/** True when a page's blocker (unsaved changes) keeps the app from leaving for `to`; asks its question first. */
async function blocked(router: AppRouter, to: string): Promise<boolean> {
  const blockers = router.history._getBlockers();
  if (blockers.length === 0) return false;
  const built = router.buildLocation({ to } as Parameters<AppRouter["buildLocation"]>[0]);
  const next = { href: built.href, pathname: built.pathname, search: built.searchStr, hash: "", state: { ...router.history.location.state } };
  for (const blocker of blockers) {
    if (await blocker.blockerFn({ currentLocation: router.history.location, nextLocation: next, action: "PUSH" })) return true;
  }
  return false;
}

/**
 * Go to one of the app's places (a pillar: the tab bar's or the top bar's)
 * as the bottom of the pile, with nothing under it (decisions.md row 274):
 * every place's root is a starting point, so Back from it leaves the app.
 * A web page cannot delete history, so it steps back to the first entry of
 * the visit and replaces it with the place. Tapping the place you are on
 * brings it back to its root.
 */
async function toPlace(router: AppRouter, to: string): Promise<void> {
  if (await blocked(router, to)) return;
  await dropOverlayCards();
  const history = router.history;
  await passThrough(async () => {
    for (let guard = 0; guard < 8 && depthOf(history.location.state) > 0; guard++) {
      const moved = nextMove(history, 1000);
      history.go(-depthOf(history.location.state), { ignoreBlocker: true });
      if (!(await moved)) break;
    }
  });
  const navigate = router.navigate as (options: { to: string; replace?: boolean; ignoreBlocker?: boolean }) => Promise<void>;
  if (history.location.href !== to) await navigate({ to, replace: true, ignoreBlocker: true });
}

/**
 * Go to `options` as the end of a task or as "up": step back when the card
 * below is that page (with its own search, unless `exact`), else replace the
 * current card with it. Back from the result then goes where you were before
 * the task, never into it again.
 */
async function returnTo(router: AppRouter, options: Parameters<Navigate>[0], { exact = false, below }: ReturnHow): Promise<void> {
  const target = router.buildLocation(options as Parameters<AppRouter["buildLocation"]>[0]);
  const sought = below ?? target.href;
  await dropOverlayCards();
  const history = router.history;
  const move = returnMove(currentTrail(), depthOf(history.location.state), sought, exact);
  if (move !== "replace") {
    const moved = nextMove(history);
    history.back();
    await moved;
    // A blocker kept the page, or the step landed elsewhere: leave it there.
    if (history.location.pathname !== pathOf(sought)) return;
    if (move === "back" && pathOf(sought) === target.pathname) return;
    // The location built before the step, not `options` again: a search written as a function of the
    // current one would now read the card below's, undoing what changed above it (a list's sort under a panel).
    await router.navigate({ to: target.pathname, search: target.search, hash: target.hash, replace: true } as Parameters<Navigate>[0]);
    return;
  }
  await router.navigate({ ...options, replace: true } as Parameters<Navigate>[0]);
}

/** Hook the history once, from the root: the overlay cards' listener, and the trail that follows every move of the router's. */
export function useInstallBackStack(): void {
  const router = useRouter();
  useEffect(() => {
    const history = router.history;
    const undo = installBackStack(() => history.location);
    noteEntry(depthOf(history.location.state), history.location.href, "REPLACE");
    const stop = history.subscribe(({ location, action }) => noteEntry(depthOf(location.state), location.href, action.type as EntryAction));
    return () => {
      stop();
      undo();
    };
  }, [router]);
}

/** The app's moves that shape the pile: `toPlace` for a pillar, `returnTo` for the end of a task and for "up". */
export function useBackStack() {
  const router = useRouter();
  return useMemo(
    () => ({
      toPlace: (to: string) => toPlace(router, to),
      returnTo: ((options: Parameters<Navigate>[0], how: ReturnHow = {}) => returnTo(router, options, how)) as ReturnTo,
    }),
    [router]
  );
}

/**
 * A link's click handler that runs `move` instead of the link's own push, on
 * an unmodified click only: a middle or modified click still opens a tab, and
 * the link keeps its href for that.
 */
export function onPlainClick(move: () => void) {
  return (event: MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    move();
  };
}

/**
 * While `open`, the overlay has a card of its own on the pile, so the system
 * Back closes it (calling `close`) instead of leaving the page. Closed by its
 * own controls, its card goes. `dismissable` false (busy) keeps it open on
 * Back.
 */
export function useBackCloses(open: boolean, close: () => void, dismissable = true): void {
  const closeRef = useRef(close);
  closeRef.current = close;
  const dismissableRef = useRef(dismissable);
  dismissableRef.current = dismissable;
  useEffect(() => {
    if (!open) return;
    const card = openOverlayCard(
      () => closeRef.current(),
      () => dismissableRef.current
    );
    return card.release;
  }, [open]);
}
