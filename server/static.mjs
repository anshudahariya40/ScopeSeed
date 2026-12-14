import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

export async function serveStatic(request, response, directory = root) {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    return false;
  }
  if (pathname === "/api" || pathname.startsWith("/api/")) return false;
  if (pathname.includes("\\") || pathname.includes("\0")) return false;
  let file = resolve(directory, `.${pathname}`);
  if (file !== resolve(directory) && !file.startsWith(resolve(directory) + sep)) return false;
  if (pathname === "/") file = resolve(directory, "index.html");
  try {
    let body;
    try {
      body = await readFile(file);
    } catch (error) {
      if (!["ENOENT", "EISDIR"].includes(error.code) || extname(pathname)) return false;
      file = resolve(directory, "index.html");
      body = await readFile(file);
    }
    response.writeHead(200, {
      "content-type": types[extname(file)] ?? "application/octet-stream",
      "content-length": body.length,
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : body);
    return true;
  } catch {
    return false;
  }
}
