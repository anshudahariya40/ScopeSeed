import { createServer } from "node:http";
import { serveStatic } from "./static.mjs";
import {
  AnalysisError,
  analyzePromptWithGemini,
  GEMINI_MODEL,
} from "./analysis.mjs";

const port = Number(process.env.PORT ?? 3001);
const maxBodyBytes = 200_000;
const maxPromptLength = 50_000;
const allowedOrigin =
  process.env.ALLOWED_ORIGIN || process.env.RENDER_EXTERNAL_URL || "http://127.0.0.1:5173";
const host = process.env.HOST ?? "127.0.0.1";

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
