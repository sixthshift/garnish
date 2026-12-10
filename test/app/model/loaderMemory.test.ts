// A page already seen keeps what it last loaded when the network fails, and
// only then (decisions.md row 263).
import { expect, test, vi } from "vitest";
import { createLoaderMemory, loadKey, rememberLoads } from "../../../src/app/model/loaderMemory";

const offline = () => Promise.reject(new TypeError("Failed to fetch"));

test("a load is remembered and answers for its page when the network fails", async () => {
  const memory = createLoaderMemory();
  const fetchRecipe = vi.fn(async ({ params }: { params: { slug: string } }) => ({ name: params.slug }));
  const loader = memory.wrap("/recipes/$slug/", fetchRecipe);
  expect(await loader({ params: { slug: "ragu" } })).toEqual({ name: "ragu" });
  fetchRecipe.mockImplementation(offline);
  expect(await loader({ params: { slug: "ragu" } })).toEqual({ name: "ragu" });
  expect(memory.takeServedStale()).toBe(true);
  expect(memory.takeServedStale()).toBe(false);
});

test("a page not loaded before, another page's params or another search still fail", async () => {
  const memory = createLoaderMemory();
  const fetch = vi.fn(async (args: { params?: unknown; deps?: unknown }) => args);
  const loader = memory.wrap("/recipes/", fetch);
  await loader({ deps: { q: "lemon" } });
  fetch.mockImplementation(offline);
  await expect(loader({ deps: { q: "lime" } })).rejects.toThrow("Failed to fetch");
  await expect(memory.wrap("/plan/", fetch)({ deps: { q: "lemon" } })).rejects.toThrow("Failed to fetch");
  expect(memory.takeServedStale()).toBe(false);
});

test("a failure that is not the network is the page's to show, remembered or not", async () => {
  const memory = createLoaderMemory();
  const fetch = vi.fn(async () => "first");
  const loader = memory.wrap("/recipes/$slug/", fetch);
  await loader({ params: { slug: "ragu" } });
  fetch.mockRejectedValue(new Error("Recipe not found"));
  await expect(loader({ params: { slug: "ragu" } })).rejects.toThrow("Recipe not found");
});

test("a fresh load replaces the remembered one", async () => {
  const memory = createLoaderMemory();
  const fetch = vi.fn(async () => "Monday");
  const loader = memory.wrap("/plan/", fetch);
  await loader({});
  fetch.mockResolvedValue("Tuesday");
  await loader({});
  fetch.mockImplementation(offline);
  expect(await loader({})).toBe("Tuesday");
});

test("past the limit the page loaded longest ago is forgotten", async () => {
  const memory = createLoaderMemory(2);
  const fetch = vi.fn(async ({ params }: { params: { slug: string } }) => params.slug);
  const loader = memory.wrap("/recipes/$slug/", fetch);
  for (const slug of ["a", "b", "c"]) await loader({ params: { slug } });
  fetch.mockImplementation(offline);
  await expect(loader({ params: { slug: "a" } })).rejects.toThrow();
  expect(await loader({ params: { slug: "c" } })).toBe("c");
});

test("the key is the route, its params and its deps", () => {
  expect(loadKey("/recipes/$slug/", { params: { slug: "a" } })).not.toBe(loadKey("/recipes/$slug/", { params: { slug: "b" } }));
  expect(loadKey("/plan/", { deps: { week: "2026-12-07" } })).not.toBe(loadKey("/plan/", { deps: { week: "2026-12-14" } }));
});

test("rememberLoads wraps each function loader once, and leaves routes with none or an object", async () => {
  const memory = createLoaderMemory();
  const plain = vi.fn(async () => "list");
  const handler = { handler: async () => "x" };
  const routes = [
    { id: "/shopping", options: { loader: plain as unknown } },
    { id: "/", options: {} as { loader?: unknown } },
    { id: "/odd", options: { loader: handler as unknown } },
  ];
  rememberLoads(routes, memory);
  const first = routes[0]!.options.loader;
  rememberLoads(routes, memory);
  expect(routes[0]!.options.loader).toBe(first);
  expect(routes[1]!.options.loader).toBeUndefined();
  expect(routes[2]!.options.loader).toBe(handler);
  await (first as (args: object) => Promise<unknown>)({});
  plain.mockImplementation(offline);
  expect(await (first as (args: object) => Promise<unknown>)({})).toBe("list");
});
