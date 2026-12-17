import { getAuthSession } from "./auth.ts";
import type { ClarificationAnswer } from "./promptReport.ts";
import { analyzePrompt } from "./analyzePrompt.ts";

// Temporary frontend policy only; replace with server-side identity and quota checks.
const allowanceKey = "scopeseed-guest-analysis-v1";
let inFlight = false;
let consumedInMemory = false;
export class GuestAllowanceUsed extends Error {}

export async function analyzeGuestRequest(
  text: string,
  answers: ClarificationAnswer[] = [],
) {
  if (inFlight) throw new Error("An analysis is already running. Please wait.");
  inFlight = true;
  const run = async () => {
    if (await getAuthSession()) return analyzePrompt(text, answers);
    let consumed: boolean;
    try {
      consumed =
        consumedInMemory || localStorage.getItem(allowanceKey) === "used";
      // Verify storage before requesting analysis; this does not consume the allowance.
      localStorage.setItem(`${allowanceKey}-storage-check`, "1");
      localStorage.removeItem(`${allowanceKey}-storage-check`);
    } catch {
      throw new Error(
        "Browser storage is unavailable. Enable local storage to use your free analysis.",
      );
    }
    if (consumed)
      throw new GuestAllowanceUsed("Your free analysis has been used.");
    const result = await analyzePrompt(text, answers); // Includes response and source validation.
    consumedInMemory = true;
    try {
      localStorage.setItem(allowanceKey, "used");
    } catch {
      /* Do not discard a successful report if storage becomes unavailable. */
    }
    return result;
  };
  try {
    // Serializes tabs without persisting a pending charge; refresh releases the lock.
    if (navigator.locks) {
      return await navigator.locks.request(
        allowanceKey,
        { ifAvailable: true },
        (lock) => {
          if (!lock)
            throw new Error(
              "An analysis is running in another tab. Please wait and retry.",
            );
          return run();
        },
      );
    }
    return await run();
  } finally {
    inFlight = false;
  }
}
