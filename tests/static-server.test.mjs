import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serveStatic } from "../server/static.mjs";

test("production static serving preserves API errors and restricts files to dist", async () => {
  const directory = await mkdtemp(join(tmpdir(), "scopeseed-static-"));
  try {
    await writeFile(join(directory, "index.html"), "<html>ScopeSeed</html>");
    await writeFile(join(directory, "app.js"), "console.log('loaded')");
    await mkdir(join(directory, "assets"));
    await writeFile(
      join(directory, "assets", "app-Ab12cd34.js"),
      "console.log('loaded')",
    );
    async function request(url, method = "GET") {
      const result = {};
      result.handled = await serveStatic(
        { url, method },
        {
          writeHead(status, headers) {
            Object.assign(result, { status, headers });
          },
          end(body) {
            result.body = body?.toString();
          },
        },
        directory,
      );
      return result;
    }
    for (const url of [
      "/",
      "/workspace/analyzer",
      "/workspace/analyzer?tab=report",
    ]) {
      const response = await request(url);
      assert.equal(response.status, 200);
      assert.equal(response.body, "<html>ScopeSeed</html>");
      assert.equal(response.headers["cache-control"], "no-cache");
    }
    const asset = await request("/app.js?v=1");
    assert.equal(
      asset.headers["content-type"],
      "text/javascript; charset=utf-8",
    );
    assert.equal(asset.headers["cache-control"], "no-cache");
    assert.equal(asset.body, "console.log('loaded')");
    assert.equal(
      (await request("/assets/app-Ab12cd34.js")).headers["cache-control"],
      "public, max-age=31536000, immutable",
    );
    assert.equal((await request("/app.js", "HEAD")).body, undefined);
    for (const url of [
      "/api/analyze",
      "/api/missing",
      "/missing.js",
      "/%2e%2e%2fsecret",
      "/%5csecret",
      "/%00",
      "/%xx",
    ]) {
      assert.equal((await request(url)).handled, false, url);
    }
    assert.equal((await request("/", "POST")).handled, false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
