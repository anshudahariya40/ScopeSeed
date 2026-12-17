import { createServer } from "node:http";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { serveStatic } from "./static.mjs";
import {
  AnalysisError,
  analyzePromptWithGemini,
  GEMINI_MODEL,
} from "./analysis.mjs";

const port = Number(process.env.PORT ?? 3001);
const maxBodyBytes = 200_000;
const maxPromptLength = 50_000;
const otpLifetimeMs = 10 * 60 * 1000;
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const allowedOrigin =
  process.env.ALLOWED_ORIGIN || process.env.RENDER_EXTERNAL_URL || "http://127.0.0.1:5173";
const host = process.env.HOST ?? "127.0.0.1";
const otpChallenges = new Map();
const authUsers = new Map();
const authSessions = new Map();

function parseCookies(request) {
  const cookies = {};
  for (const pair of String(request.headers.cookie ?? "").split(";")) {
    const separator = pair.indexOf("=");
    if (separator < 0) continue;
    cookies[pair.slice(0, separator).trim()] = pair.slice(separator + 1).trim();
  }
  return cookies;
}

function setSessionCookie(response, sessionId) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "set-cookie",
    `scopeseed_session=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`,
  );
}

function normalizePhone(value) {
  if (typeof value !== "string") return null;
  const phone = value.trim();
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

function otpHash(phone, code) {
  return createHash("sha256").update(`${phone}:${code}`).digest();
}

function verifyOtpCode(phone, code) {
  const challenge = otpChallenges.get(phone);
  if (!challenge) return "No active verification code. Request a new code.";
  if (Date.now() > challenge.expiresAt) {
    otpChallenges.delete(phone);
    return "The verification code has expired. Request a new code.";
  }
  if (challenge.attempts >= 5) {
    otpChallenges.delete(phone);
    return "Too many incorrect attempts. Request a new code.";
  }
  challenge.attempts += 1;
  const actual = otpHash(phone, code);
  if (actual.length !== challenge.hash.length || !timingSafeEqual(actual, challenge.hash)) {
    return "The verification code is incorrect.";
  }
  otpChallenges.delete(phone);
  return null;
}

async function sendOtpSms(phone, code) {
  const apiKey = process.env.TEXTBEE_API_KEY?.trim();
  if (!apiKey) throw new RequestError("SMS verification is not configured on the server.", 503);

  const base = (process.env.TEXTBEE_BASE_URL || "https://api.textbee.dev/api/v1").replace(/\/$/, "");
  const response = await fetch(`${base}/gateway/send-sms`, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      recipients: [phone],
      message: `Your ScopeSeed verification code is ${code}. It expires in 10 minutes.`,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    console.error("TextBee rejected an OTP send.", response.status);
    if (response.status === 401) {
      throw new RequestError("TextBee rejected the API key. Verify TEXTBEE_API_KEY on the server.", 502);
    }
    if (response.status === 429) {
      throw new RequestError("TextBee message limits have been reached. Check the account plan.", 429);
    }
    throw new RequestError("The verification SMS could not be sent. Try again later.", 502);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new RequestError("TextBee returned an invalid send response.", 502);
  }
  if (result?.data?.success !== true) {
    throw new RequestError("TextBee did not accept the verification SMS.", 502);
  }
}

class RequestError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > maxBodyBytes) {
      throw new RequestError("Request body is too large.", 413);
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new RequestError("Request body must be valid JSON.", 400);
  }
}

const server = createServer(async (request, response) => {
  if (request.url === "/health" && request.method === "GET") {
    sendJson(response, 200, { status: "ok" });
    return;
  }

  if (request.url?.startsWith("/api/auth/")) {
    const origin = request.headers.origin;
    if (origin && origin !== allowedOrigin) {
      sendJson(response, 403, { error: "Origin not allowed." });
      return;
    }
  }

  if (request.url === "/api/auth/session" && request.method === "GET") {
    const sessionId = parseCookies(request).scopeseed_session;
    const session = sessionId ? authSessions.get(sessionId) : null;
    if (!session || session.expiresAt <= Date.now()) {
      if (sessionId) authSessions.delete(sessionId);
      sendJson(response, 401, { error: "Not authenticated." });
      return;
    }
    sendJson(response, 200, { user: session.user });
    return;
  }

  if (request.url === "/api/auth/otp/request" && request.method === "POST") {
    try {
      if (!request.headers["content-type"]?.startsWith("application/json")) {
        throw new RequestError("Content-Type must be application/json.", 415);
      }
      const body = await readJsonBody(request);
      const phone = normalizePhone(body?.phone);
      if (!phone) throw new RequestError("Enter a valid international phone number.", 400);
      const code = String(randomInt(100000, 1000000));
      otpChallenges.set(phone, {
        hash: otpHash(phone, code),
        expiresAt: Date.now() + otpLifetimeMs,
        attempts: 0,
      });
      try {
        await sendOtpSms(phone, code);
      } catch (error) {
        if (error instanceof RequestError) otpChallenges.delete(phone);
        throw error;
      }
      sendJson(response, 200, { sent: true });
    } catch (error) {
      if (error instanceof RequestError) {
        sendJson(response, error.statusCode, { error: error.message });
        return;
      }
      console.error("Unexpected OTP request server error.", error);
      sendJson(response, 500, { error: "The verification code could not be sent." });
    }
    return;
  }

  if (request.url === "/api/auth/otp/verify" && request.method === "POST") {
    try {
      if (!request.headers["content-type"]?.startsWith("application/json")) {
        throw new RequestError("Content-Type must be application/json.", 415);
      }
      const body = await readJsonBody(request);
      const phone = normalizePhone(body?.phone);
      if (!phone) throw new RequestError("Enter a valid international phone number.", 400);
      if (!/^\d{6}$/.test(String(body?.code ?? ""))) {
        throw new RequestError("Enter the 6-digit verification code.", 400);
      }
      const verificationError = verifyOtpCode(phone, String(body.code));
      if (verificationError) throw new RequestError(verificationError, 400);

      if (body.mode === "register") {
        if (authUsers.has(phone)) throw new RequestError("An account already exists for this phone number.", 409);
        const name = typeof body.name === "string" ? body.name.trim() : "";
        if (!name) throw new RequestError("Enter your name.", 400);
        const role = ["freelancer", "client", "developer", "general"].includes(body.role) ? body.role : "general";
        const user = { id: randomBytes(16).toString("hex"), name, phone, role };
        authUsers.set(phone, user);
      } else if (body.mode === "login") {
        if (!authUsers.has(phone)) throw new RequestError("No account matches this phone number.", 404);
      } else {
        throw new RequestError("Invalid authentication mode.", 400);
      }

      const account = authUsers.get(phone);
      const sessionId = randomBytes(32).toString("base64url");
      const session = { id: account.id, role: account.role };
      authSessions.set(sessionId, {
        user: session,
        expiresAt: Date.now() + sessionLifetimeMs,
      });
      setSessionCookie(response, sessionId);
      sendJson(response, 200, { user: session });
    } catch (error) {
      if (error instanceof RequestError) {
        sendJson(response, error.statusCode, { error: error.message });
        return;
      }
      console.error("Unexpected OTP verification server error.", error);
      sendJson(response, 500, { error: "The verification could not be completed." });
    }
    return;
  }

  if (request.url !== "/api/analyze") {
    if (process.env.SERVE_STATIC === "true" && await serveStatic(request, response)) {
      return;
    }
    sendJson(response, 404, { error: "Not found." });
    return;
  }

  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Method not allowed." });
    return;
  }

  const origin = request.headers.origin;
  if (origin && origin !== allowedOrigin) {
    sendJson(response, 403, { error: "Origin not allowed." });
    return;
  }

  if (!request.headers["content-type"]?.startsWith("application/json")) {
    sendJson(response, 415, { error: "Content-Type must be application/json." });
    return;
  }

  try {
    const body = await readJsonBody(request);
    if (
      typeof body !== "object" ||
      body === null ||
      typeof body.text !== "string"
    ) {
      throw new RequestError("Request must include prompt text.", 400);
    }
    if (body.text.length > maxPromptLength) {
      throw new RequestError(
        `Prompt text must be ${maxPromptLength.toLocaleString()} characters or fewer.`,
        413,
      );
    }
    if (!body.text.trim()) {
      throw new RequestError("Enter prompt text to analyze.", 400);
    }

    const analysis = await analyzePromptWithGemini(body.text, {
      clarificationAnswers: body.clarificationAnswers ?? [],
    });
    sendJson(response, 200, { model: GEMINI_MODEL, analysis });
  } catch (error) {
    if (error instanceof RequestError || error instanceof AnalysisError) {
      sendJson(response, error.statusCode, { error: error.message });
      return;
    }

    console.error("Unexpected prompt analysis server error.", error);
    sendJson(response, 500, {
      error: "An unexpected analysis server error occurred.",
    });
  }
});

server.on("error", (error) => {
  console.error("Could not start the local analysis server.", error);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.info(`Gemini analysis API listening on ${host}:${server.address().port}`);
});
