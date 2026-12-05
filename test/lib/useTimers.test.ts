// A timer's alarm on the server: set for a running timer, and a failure told
// once as a toast rather than swallowed. The server functions and the toast
// are faked; the timers live in an in-memory sessionStorage.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { startTimer } from "../../src/lib/timers";
import { clearTimersNow, resetAlarmFailure, syncAlarm } from "../../src/lib/useTimers";
import { memoryStorage } from "../helpers/storage";

const fake = vi.hoisted(() => ({
  setTimerAlarm: vi.fn(),
  clearTimerAlarm: vi.fn(),
  toastError: vi.fn(),
}));
vi.mock("../../src/api/rpc/push", () => ({ setTimerAlarm: fake.setTimerAlarm, clearTimerAlarm: fake.clearTimerAlarm }));
vi.mock("../../src/lib/toast", () => ({ toastError: fake.toastError }));

const RECIPE = "11111111-1111-4111-8111-111111111111";
const ENDPOINT = "https://push.example/a";
const subscribed = { serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription: async () => ({ endpoint: ENDPOINT }) } }) } } as never;

let storage: ReturnType<typeof memoryStorage>;
beforeEach(() => {
  storage = memoryStorage();
  (globalThis as { window?: unknown }).window = { sessionStorage: storage };
  resetAlarmFailure();
  for (const mock of Object.values(fake)) mock.mockReset();
});
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

test("a running timer sets its alarm, long label and all", async () => {
  fake.setTimerAlarm.mockResolvedValue({ set: true });
  const label = "Stir ".repeat(200).trim();
  startTimer(storage, RECIPE, { id: "t", label, seconds: 60 }, Date.now());
  await syncAlarm(RECIPE, "t", subscribed, "/r");
  expect(fake.setTimerAlarm).toHaveBeenCalledWith({ data: expect.objectContaining({ endpoint: ENDPOINT, timerId: "t", label }) });
  expect(fake.toastError).not.toHaveBeenCalled();
});

test("a failed alarm is told once a page load, not swallowed and not on every tap", async () => {
  fake.setTimerAlarm.mockRejectedValue(new Error("server down"));
  startTimer(storage, RECIPE, { id: "t", label: "Boil", seconds: 60 }, Date.now());
  await syncAlarm(RECIPE, "t", subscribed, "/r");
  await syncAlarm(RECIPE, "t", subscribed, "/r");
  expect(fake.toastError).toHaveBeenCalledTimes(1);
  expect(fake.toastError).toHaveBeenCalledWith("Timer alert not set", expect.any(Error));
});

test("a server that no longer knows the device is told too", async () => {
  fake.setTimerAlarm.mockResolvedValue({ set: false });
  startTimer(storage, RECIPE, { id: "t", label: "Boil", seconds: 60 }, Date.now());
  await syncAlarm(RECIPE, "t", subscribed, "/r");
  expect(fake.toastError).toHaveBeenCalledTimes(1);
});

test("clearTimersNow empties the recipe's timers and drops each alarm", async () => {
  fake.clearTimerAlarm.mockResolvedValue({ cleared: true });
  startTimer(storage, RECIPE, { id: "a", label: "Boil", seconds: 60 }, Date.now());
  startTimer(storage, RECIPE, { id: "b", label: "Rest", seconds: 60 }, Date.now());
  clearTimersNow(RECIPE, subscribed);
  await vi.waitFor(() => expect(fake.clearTimerAlarm).toHaveBeenCalledTimes(2));
  expect(fake.clearTimerAlarm).toHaveBeenCalledWith({ data: { endpoint: ENDPOINT, timerId: "a" } });
  expect(fake.setTimerAlarm).not.toHaveBeenCalled();
});
