import { useCallback, useEffect, useState } from "react";
import { getPushPublicKey, hasPushSubscription, subscribePush, unsubscribePush } from "../api/rpc/push";
import { messageFrom } from "./errors";
import { disablePush, enablePush, type PushPorts, type PushState, pushSupported, readPushState } from "./push";

/** The real browser and server behind the toggle. Client only. */
function browserPorts(): PushPorts {
  return {
    requestPermission: () => Notification.requestPermission(),
    pushManager: async () => (await navigator.serviceWorker.ready).pushManager,
    publicKey: async () => (await getPushPublicKey()).publicKey,
    subscribe: (subscription) => subscribePush({ data: subscription }),
    unsubscribe: (endpoint) => unsubscribePush({ data: { endpoint } }),
    known: async (endpoint) => (await hasPushSubscription({ data: { endpoint } })).known,
  };
}

export type PushAlerts = {
  state: PushState;
  /** A change is in flight, or the state is still being read. */
  pending: boolean;
  /** Why the last change failed, or null. */
  error: string | null;
  /** Turn alerts on or off; true once the device has done it, false when it failed (`error` says why). */
  setEnabled: (enabled: boolean) => Promise<boolean>;
};

/**
 * Timer alerts on this device. Reads the browser's current answer on mount,
 * checked against the server's (unsupported until then, and on the server),
 * and turns them on or off through the ports above.
 */
export function usePushAlerts(): PushAlerts {
  const [state, setState] = useState<PushState>("unsupported");
  const [pending, setPending] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pushSupported(typeof window === "undefined" ? undefined : window)) {
      setPending(false);
      return;
    }
    let cancelled = false;
    readPushState(browserPorts(), Notification.permission)
      .then((read) => {
        if (!cancelled) setState(read);
      })
      // A worker that never becomes ready (dev, a failed registration): alerts stay unsupported.
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setPending(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    setPending(true);
    setError(null);
    const ports = browserPorts();
    return (enabled ? enablePush(ports) : disablePush(ports))
      .then((next) => {
        setState(next);
        return true;
      })
      .catch((failure: unknown) => {
        setError(messageFrom(failure));
        return false;
      })
      .finally(() => setPending(false));
  }, []);

  return { state, pending, error, setEnabled };
}
