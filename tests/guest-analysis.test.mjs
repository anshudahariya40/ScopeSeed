import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeGuestRequest,
  GuestAllowanceUsed,
} from "../src/shared/utils/guestAnalysis.ts";
import { createEmptyPromptAnalysis } from "../src/shared/utils/promptReport.ts";

test("guest allowance charges validated success only and never stores request contents", async () => {
  const originals = Object.fromEntries(
    ["localStorage", "sessionStorage", "navigator", "fetch"].map((key) => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ]),
  );
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  for (const [key, value] of Object.entries({
    localStorage: storage,
    sessionStorage: storage,
    navigator: {},
  })) {
    Object.defineProperty(globalThis, key, {
      value,
      configurable: true,
      writable: true,
    });
  }
  try {
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({ error: "Try again" }),
    });
    await assert.rejects(analyzeGuestRequest("Private request"), /Try again/);
    assert.equal(values.size, 0);
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ analysis: {} }),
    });
    await assert.rejects(
      analyzeGuestRequest("Private request"),
      /invalid report/,
    );
    assert.equal(values.size, 0);
    let finish;
    globalThis.fetch = () =>
      new Promise((resolve) => {
        finish = resolve;
      });
    const pending = analyzeGuestRequest("Private request");
    await assert.rejects(analyzeGuestRequest("Duplicate"), /already running/);
    await new Promise((resolve) => setTimeout(resolve, 0));
    finish({
      ok: true,
      json: async () => ({
        analysis: createEmptyPromptAnalysis("Private request"),
      }),
    });
    await pending;
    assert.deepEqual([...values], [["scopeseed-guest-analysis-v1", "used"]]);
    await assert.rejects(
      analyzeGuestRequest("Second request"),
      GuestAllowanceUsed,
    );
    const refreshed =
      await import("../src/shared/utils/guestAnalysis.ts?refresh");
    await assert.rejects(
      refreshed.analyzeGuestRequest("After refresh"),
      refreshed.GuestAllowanceUsed,
    );
  } finally {
    for (const [key, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
