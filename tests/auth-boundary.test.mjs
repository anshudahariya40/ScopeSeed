import test from "node:test";
import assert from "node:assert/strict";
import { authenticate, authAvailable, getAuthSession, normalizePhoneNumber, onboardingRole, requestPasswordReset } from "../src/utils/auth.ts";

test("unconfigured auth never grants a session or creates local accounts", async () => {
  assert.equal(authAvailable, false);
  assert.equal(await getAuthSession(), null);
  await assert.rejects(authenticate("register", { email: "test@example.com", password: "not-stored", role: "general" }), /not connected/);
  await assert.rejects(requestPasswordReset("test@example.com"), /not connected/);
});
test("onboarding accepts supported roles and defaults direct registration to Individual", () => {
  for (const role of ["freelancer", "client", "developer", "general"]) assert.equal(onboardingRole(role), role);
  for (const role of [null, undefined, "admin", "individual", "agency"]) assert.equal(onboardingRole(role), "general");
});
test("phone normalization defaults local Indian numbers to +91", () => {
  assert.equal(normalizePhoneNumber("9876543210"), "+919876543210");
  assert.equal(normalizePhoneNumber("919876543210"), "+919876543210");
  assert.equal(normalizePhoneNumber("09876543210"), "+919876543210");
  assert.equal(normalizePhoneNumber("+919876543210"), "+919876543210");
  assert.equal(normalizePhoneNumber("+14155552671"), "+14155552671");
  assert.equal(normalizePhoneNumber("12345"), null);
});
