import type { WorkingIdentity } from "../types/preferences";

// Backend contract: cookie sessions; never persist credentials or trust browser auth flags.
const configuredBase = import.meta.env?.VITE_AUTH_API_BASE as string | undefined;
const base = configuredBase?.startsWith("/") && !configuredBase.startsWith("//")
  ? configuredBase.replace(/\/$/, "")
  : (import.meta.env?.PROD ? "/api/auth" : "");
export const authAvailable = Boolean(base);
export const passwordResetAvailable = authAvailable && import.meta.env?.VITE_AUTH_PASSWORD_RESET === "true";
export const onboardingRoles = ["freelancer", "client", "developer", "general"] as const;
export function onboardingRole(value: unknown): WorkingIdentity {
  return onboardingRoles.includes(value as typeof onboardingRoles[number]) ? value as WorkingIdentity : "general";
}
export type AuthUser = { id: string; role: WorkingIdentity };
async function request(path: string, body?: object): Promise<unknown> {
  if (!authAvailable) throw new Error("Account services are not connected yet. Your request remains available in this tab.");
  const response = await fetch(`${base}/${path}`, {
    method: body ? "POST" : "GET", credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 401 && path === "session") return null;
  if (!response.ok) {
    let message = "";
    try {
      const body = await response.json() as { error?: unknown };
      if (typeof body.error === "string") message = body.error;
    } catch {}
    throw new Error(response.status === 429
      ? "Too many attempts. Please try again later."
      : message || "The account service could not complete this request. Check your details and try again.");
  }
  if (response.status === 204) return null;
  return response.json();
}
export async function getAuthSession(): Promise<AuthUser | null> {
  if (!authAvailable) return null;
  const result = await request("session");
  if (result === null) return null;
  const user = (result as { user?: Partial<AuthUser> })?.user;
  if (!user || typeof user.id !== "string" || !user.id) throw new Error("The account service returned an invalid session.");
  return { id: user.id, role: onboardingRole(user.role) };
}
export async function authenticate(mode: "login" | "register", input: { email: string; password: string; name?: string; role?: WorkingIdentity }) {
  await request(mode, input);
  const user = await getAuthSession();
  if (!user) throw new Error("No authenticated session was established. Complete any required email verification, then sign in.");
  return user;
}
export async function requestPasswordReset(email: string) {
  if (!passwordResetAvailable) throw new Error("Password recovery is not connected yet.");
  await request("forgot-password", { email });
}

export function normalizePhoneNumber(input: string, countryCode = "+91"): string | null {
  const compact = input.trim().replace(/[\s().-]/g, "");
  if (compact.startsWith("+")) {
    return /^\+[1-9]\d{7,14}$/.test(compact) ? compact : null;
  }

  const digits = compact.replace(/\D/g, "");
  if (!/^\d{6,15}$/.test(digits)) return null;
  if (countryCode === "+91") {
    if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
    if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
    if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
    return null;
  }
  const nationalNumber = digits.startsWith("0") ? digits.slice(1) : digits;
  const normalized = `${countryCode}${nationalNumber}`;
  if (/^\+[1-9]\d{7,14}$/.test(normalized)) return normalized;
  return null;
}

export async function requestOtp(phone: string) {
  const normalizedPhone = normalizePhoneNumber(phone);
  if (!normalizedPhone) {
    throw new Error("Enter a valid 10-digit Indian mobile number starting with 6-9.");
  }
  await request("otp/request", { phone: normalizedPhone });
}

export async function verifyOtp(input: {
  phone: string;
  code: string;
  mode: "login" | "register";
  name?: string;
  role?: WorkingIdentity;
}) {
  await request("otp/verify", input);
  const user = await getAuthSession();
  if (!user) throw new Error("No authenticated session was established.");
  return user;
}
