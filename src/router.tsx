import { createRouter } from "@tanstack/react-router";
import { rememberLoads } from "./app/model/loaderMemory";
import { RouteError, RouteNotFound, RoutePending } from "./app/pages/RouteStates";
import { routeTree } from "./routes/tree";

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPendingComponent: RoutePending,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: RouteNotFound,
  });
  // A page already seen keeps what it last loaded when the network fails (decisions.md row 263).
  rememberLoads(Object.values(router.routesById));
  return router;
}

// Type registration: gives Link, useNavigate and the hooks the tree's paths and search types.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

declare module "@tanstack/react-start" {
  interface Register {
    ssr: true;
    router: ReturnType<typeof getRouter>;
  }
}
