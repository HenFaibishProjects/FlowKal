import { expect, it } from "vitest";
import { duration, initial, simulate, snapshot, visibleLeads } from "../lib/simulation";

it("starts only on request and handles a pending item once", () => {
  expect(simulate(initial, { type: "tick", ms: 1000 })).toBe(initial);
  const started = simulate(initial, { type: "start" });
  const handled = simulate(started, { type: "handle", id: 1 });
  expect(simulate(handled, { type: "handle", id: 1 })).toBe(handled);
  expect(simulate(handled, { type: "handle", id: 2 })).toBe(handled);
  expect(snapshot(handled)).toEqual({ received: 1, handled: 1, missed: 0 });
});

it("pauses time and marks a lead missed at the deadline", () => {
  const manual = simulate(initial, { type: "start" });
  const paused = simulate(manual, { type: "pause" });
  expect(simulate(paused, { type: "handle", id: 1 })).toBe(paused);
  expect(simulate(paused, { type: "tick", ms: 5400 })).toBe(paused);
  const resumed = simulate(paused, { type: "pause" });
  const expired = simulate(resumed, { type: "tick", ms: 5400 });
  expect(visibleLeads(expired)[0].status).toBe("missed");
  expect(simulate(expired, { type: "handle", id: 1 })).toBe(expired);
});

it("preserves the manual snapshot across the same automated event sequence", () => {
  const started = simulate(initial, { type: "start" });
  const handled = simulate(started, { type: "handle", id: 1 });
  const manual = simulate(handled, { type: "tick", ms: duration });
  const automatic = simulate(manual, { type: "automate" });
  const complete = simulate(automatic, { type: "skip" });
  expect(manual.phase).toBe("ready");
  expect(complete.manual).toEqual({ received: 8, handled: 1, missed: 7 });
  expect(snapshot(complete)).toEqual({ received: 8, handled: 8, missed: 0 });
  expect(visibleLeads(complete).map(({ id }) => id)).toEqual(visibleLeads(manual).map(({ id }) => id));
  expect(simulate(complete, { type: "reset" })).toBe(initial);
});

it("supports switching mid-run or going directly to automation", () => {
  const mid = simulate(simulate(initial, { type: "start" }), { type: "automate" });
  expect(mid.manual).toEqual({ received: 8, handled: 0, missed: 8 });
  const demo = simulate(initial, { type: "automate" });
  expect(demo.manual).toBeNull();
  expect(visibleLeads(demo)[0].status).toBe("pending");
  expect(visibleLeads(simulate(demo, { type: "tick", ms: 450 }))[0].status).toBe("handled");
});
