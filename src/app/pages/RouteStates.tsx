import { Button } from "@sixthshift/design-system/button";
import type { ErrorFallbackProps } from "@sixthshift/design-system/error-boundary";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { type ErrorComponentProps, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { describeError } from "../../lib/errors";
import { useOnline } from "../../lib/useOnline";
import { buildLabel } from "../../lib/version";
import { LogoAnimated } from "../components/Logo";
import { reportError } from "../model/reportError";

/**
 * What fills the page while it loads: the shell the server sends on every cold
 * start, and a navigation whose loader outlasts `pendingMs`. In the middle of
 * the space above the tab bar the sprig grows, stem then leaves, and sways
 * until the page arrives. It starts only after a moment, so a quick load shows
 * nothing. Both are CSS (`.route-pending` in
 * styles.css), since in the shell they run before the app's JS has loaded.
 */
export function RoutePending() {
  return (
    <div className="route-pending flex min-h-[calc(100dvh-var(--app-bar,0px))] items-center justify-center p-6 text-fg-brand" role="status">
      <LogoAnimated size={56} />
      <span className="sr-only">Loading</span>
    </div>
  );
}

type ErrorViewProps = {
  error: unknown;
  /** Clears the boundary that caught the error. */
  reset: () => void;
  /** Which boundary caught it, for the report the server keeps. */
  where?: "route" | "shell";
};

/**
 * The one error view. A failed network fills the page as an empty state does
 * (`ConnectionLost`); anything else is a fault, said as one. Retry clears the
 * boundary and re-runs every active loader; without a router (a bare render
 * in a test) it only clears. The error is sent to the server's diagnostics as
 * it is shown (a network failure is not: the server cannot hear it), and the
 * build is named under the message, so a screenshot says what was running.
 */
export function ErrorView({ error, reset, where = "route" }: ErrorViewProps) {
  const router = useRouter({ warn: false });
  const online = useOnline();
  const { title, detail, network } = describeError(error, online);
  useEffect(() => reportError(error, where), [error, where]);
  const retry = () => {
    reset();
    void router?.invalidate();
  };
  // A page that failed for want of a network tries again by itself when the connection is back.
  const wasOnline = useRef(online);
  const retryRef = useRef(retry);
  retryRef.current = retry;
  useEffect(() => {
    const returned = online && !wasOnline.current;
    wasOnline.current = online;
    if (returned && network) retryRef.current();
  }, [online, network]);

  if (network) {
    const canGoBack = router?.history.canGoBack() ?? false;
    return <ConnectionLost title={title} detail={detail} onRetry={retry} onBack={canGoBack ? () => router?.history.back() : undefined} />;
  }
  return (
    <div className="flex flex-col gap-4 p-6" data-error-view>
      <Message intent="danger" title={title}>
        {detail}
      </Message>
      <div>
        <Button variant="outline" intent="neutral" onClick={retry}>
          Retry
        </Button>
      </div>
      <BuildLabel />
    </div>
  );
}

function BuildLabel() {
  return (
    <Muted as="p" className="text-xs" data-testid="error-build">
      {`Garnish ${buildLabel()}`}
    </Muted>
  );
}

/** A cloud struck through, the sprig leaning on it: no connection, drawn as the empty states are. Still, as they are. */
function CloudStruck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      <ellipse cx="60" cy="90" rx="40" ry="4" className="fill-fg-subtle opacity-15" />
      <path
        d="M34 72h50a17 17 0 0 0 3-33.7A25 25 0 0 0 39.5 35 18.5 18.5 0 0 0 34 72z"
        className="fill-bg-normal stroke-fg-subtle"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M26 20l68 62" className="stroke-bg-subtle" strokeWidth="9" strokeLinecap="round" />
      <path d="M26 20l68 62" className="stroke-fg-subtle" strokeWidth="4" strokeLinecap="round" />
      {/* The sprig, leaning on the cloud's free side, clear of the strike. */}
      <path d="M22 88c3-10 3-19-1-27" className="fill-none stroke-fg-brand" strokeWidth="3" strokeLinecap="round" />
      <path d="M21.5 74c7-2 10-7 9-13-7 1-10 6-9 13zM20.5 66c-3-7-9-10-15-9 1 7 8 10 15 9z" className="fill-fg-brand" />
    </svg>
  );
}

/**
 * A page that could not load for want of a network, filling the space a page
 * would: what happened, what still works, Retry and, when there is somewhere
 * to go back to, Back, since a page already seen still shows what it had
 * (decisions.md row 263).
 */
function ConnectionLost({ title, detail, onRetry, onBack }: { title: string; detail: string; onRetry: () => void; onBack?: () => void }) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--app-bar,0px)-var(--top-bar,0px))] flex-col items-center justify-center gap-5 p-6 text-center" data-error-view>
      <CloudStruck className="w-36" />
      <div className="flex max-w-[34ch] flex-col gap-2">
        <Heading as="h1" className="text-2xl">
          {title}
        </Heading>
        <Muted as="p">{detail}</Muted>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button intent="brand" onClick={onRetry}>
          Retry
        </Button>
        {onBack && (
          <Button variant="outline" intent="neutral" onClick={onBack}>
            Go back
          </Button>
        )}
      </div>
    </div>
  );
}

/** Route-level `errorComponent`: a loader or a route render threw. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  return <ErrorView error={error} reset={reset} />;
}

/** Fallback for the design system `ErrorBoundary` around the whole shell. */
export function AppErrorFallback({ error, reset }: ErrorFallbackProps) {
  return (
    <div className="min-h-dvh bg-bg-subtle text-fg-normal">
      <ErrorView error={error} reset={reset} where="shell" />
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <Heading as="h1">Not found</Heading>
      <Muted as="p">There is nothing at this address.</Muted>
      <div>
        <Button asChild variant="outline" intent="neutral">
          <Link to="/recipes">Back to recipes</Link>
        </Button>
      </div>
    </div>
  );
}
