import { installServiceWorker, type ServiceWorkerScopeLike } from "./worker";

installServiceWorker(self as unknown as ServiceWorkerScopeLike);
