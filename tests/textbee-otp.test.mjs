import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

async function availablePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not allocate a test port.");
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return address.port;
}

async function waitForApi(child, url) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error("OTP API test server exited before becoming ready.");
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("OTP API test server did not become ready.");
}

test("OTP requests use TextBee and accept an OTP without contacting the real provider", async () => {
  let textbeeRequest;
  let textbeeStatus = 200;
  const textbee = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    textbeeRequest = {
      url: request.url,
      apiKey: request.headers["x-api-key"],
      body: JSON.parse(Buffer.concat(chunks).toString("utf8")),
    };
    if (textbeeStatus !== 200) {
      response.writeHead(textbeeStatus, { "content-type": "application/json" });
      response.end(JSON.stringify({ message: "Unauthorized" }));
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({
      data: { success: true, message: "SMS added to queue", smsBatchId: "mock-batch", recipientCount: 1 },
    }));
  });
  textbee.listen(0, "127.0.0.1");
  await once(textbee, "listening");
  const textbeeAddress = textbee.address();
  if (!textbeeAddress || typeof textbeeAddress === "string") throw new Error("Could not start the TextBee mock.");

  const port = await availablePort();
  const child = spawn(process.execPath, ["server/index.mjs"], {
    cwd: root,
    stdio: "ignore",
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      PORT: String(port),
      TEXTBEE_API_KEY: "test-api-key",
      TEXTBEE_BASE_URL: `http://127.0.0.1:${textbeeAddress.port}/api/v1`,
    },
  });

  try {
    const base = `http://127.0.0.1:${port}`;
    await waitForApi(child, `${base}/health`);
    const requestResponse = await fetch(`${base}/api/auth/otp/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone: "+919876543210" }),
    });

    assert.equal(requestResponse.status, 200);
    assert.equal(textbeeRequest.url, "/api/v1/gateway/send-sms");
    assert.equal(textbeeRequest.apiKey, "test-api-key");
    assert.deepEqual(textbeeRequest.body.recipients, ["+919876543210"]);
    assert.match(textbeeRequest.body.message, /verification code is \d{6}/);

    const code = textbeeRequest.body.message.match(/verification code is (\d{6})/)?.[1];
    assert.ok(code);
    const verifyResponse = await fetch(`${base}/api/auth/otp/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        phone: "+919876543210",
        code,
        mode: "register",
        name: "Test User",
        role: "client",
      }),
    });
    assert.equal(verifyResponse.status, 200);
    assert.equal((await verifyResponse.json()).user.role, "client");
    const cookie = verifyResponse.headers.get("set-cookie")?.split(";")[0];
    assert.match(cookie ?? "", /^scopeseed_session=/);
    const sessionResponse = await fetch(`${base}/api/auth/session`, {
      headers: { cookie },
    });
    assert.equal(sessionResponse.status, 200);
    assert.equal((await sessionResponse.json()).user.role, "client");

    textbeeStatus = 401;
    const rejectedResponse = await fetch(`${base}/api/auth/otp/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone: "+919876543211" }),
    });
    assert.equal(rejectedResponse.status, 502);
    assert.match((await rejectedResponse.json()).error, /TextBee rejected the API key/);
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await new Promise((resolve) => child.once("exit", resolve));
    }
    await new Promise((resolve, reject) => textbee.close((error) => error ? reject(error) : resolve()));
  }
});
