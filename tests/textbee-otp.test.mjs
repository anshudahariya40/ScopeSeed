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
  if (!address || typeof address === "string")
    throw new Error("Could not allocate a test port.");
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

async function waitForApi(child, url) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null)
      throw new Error("OTP API test server exited before becoming ready.");
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("OTP API test server did not become ready.");
}

const providers = [
  {
    name: "TextBee",
    selection: "",
    prefix: "TEXTBEE",
    deviceId: "test-device",
    path: "/api/v1/gateway/test-device/send-sms",
    result: { data: { success: true, smsBatchId: "mock-batch" } },
  },
  {
    name: "httpSMS",
    selection: "httpsms",
    prefix: "HTTPSMS",
    path: "/api/v1/messages/send",
    result: {
      status: "success",
      data: { id: "mock-message", status: "pending" },
    },
  },
];

for (const provider of providers) {
  test(`OTP requests through ${provider.name} create a session without contacting the real provider`, async () => {
    await verifyOtpFlow(provider);
  });
}

test("TextBee OTP requests require a configured gateway device ID", async () => {
  await verifyOtpFlow(providers[0], { missingTextbeeDeviceId: true });
});

async function verifyOtpFlow(
  provider,
  { missingTextbeeDeviceId = false } = {},
) {
  const phone = "+919876543210";
  const sender = "+919876543212";
  let smsRequest;
  let smsStatus = 200;
  const gateway = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    smsRequest = {
      method: request.method,
      url: request.url,
      apiKey: request.headers["x-api-key"],
      body: JSON.parse(Buffer.concat(chunks).toString("utf8")),
    };
    if (smsStatus !== 200) {
      response.writeHead(smsStatus, { "content-type": "application/json" });
      response.end(JSON.stringify({ message: "Unauthorized" }));
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(provider.result));
  });
  gateway.listen(0, "127.0.0.1");
  await once(gateway, "listening");
  const address = gateway.address();
  if (!address || typeof address === "string")
    throw new Error("Could not start the SMS gateway mock.");

  const port = await availablePort();
  const child = spawn(process.execPath, ["server/index.mjs"], {
    cwd: root,
    stdio: "ignore",
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      PORT: String(port),
      OTP_SMS_PROVIDER: provider.selection,
      HTTPSMS_FROM_NUMBER: sender,
      [`${provider.prefix}_API_KEY`]: "test-api-key",
      ...(provider.deviceId && !missingTextbeeDeviceId
        ? { TEXTBEE_DEVICE_ID: provider.deviceId }
        : {}),
      [`${provider.prefix}_BASE_URL`]: `http://127.0.0.1:${address.port}/api/v1`,
    },
  });

  try {
    const base = `http://127.0.0.1:${port}`;
    await waitForApi(child, `${base}/health`);
    const requestResponse = await fetch(`${base}/api/auth/otp/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone }),
    });

    if (missingTextbeeDeviceId) {
      assert.equal(requestResponse.status, 503);
      assert.equal(smsRequest, undefined);
      return;
    }

    assert.equal(requestResponse.status, 200);
    assert.equal(smsRequest.method, "POST");
    assert.equal(smsRequest.url, provider.path);
    assert.equal(smsRequest.apiKey, "test-api-key");
    const message = provider.selection
      ? smsRequest.body.content
      : smsRequest.body.message;
    assert.deepEqual(
      smsRequest.body,
      provider.selection
        ? { from: sender, to: phone, content: message }
        : { recipients: [phone], message },
    );

    const code = message.match(/verification code is (\d{6})/)?.[1];
    assert.ok(code);
    const nullBodyResponse = await fetch(`${base}/api/auth/otp/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "null",
    });
    assert.equal(nullBodyResponse.status, 400);

    const invalidModeResponse = await fetch(`${base}/api/auth/otp/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone, code, mode: "invalid" }),
    });
    assert.equal(invalidModeResponse.status, 400);

    const verifyResponse = await fetch(`${base}/api/auth/otp/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        phone,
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

    smsStatus = 401;
    const rejectedResponse = await fetch(`${base}/api/auth/otp/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone: "+919876543211" }),
    });
    assert.equal(rejectedResponse.status, 502);
    assert.ok(
      (await rejectedResponse.json()).error.includes(
        `${provider.name} rejected the API key`,
      ),
    );
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await new Promise((resolve) => child.once("exit", resolve));
    }
    await new Promise((resolve, reject) =>
      gateway.close((error) => (error ? reject(error) : resolve())),
    );
  }
}
