import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const typecheck = spawnSync(
  process.execPath,
  ["node_modules/typescript/bin/tsc", "-b"],
  { cwd: root, stdio: "inherit", env: process.env },
);

if (typecheck.status !== 0) {
  process.exit(typecheck.status ?? 1);
}

const build = spawnSync(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "build"],
  { cwd: root, stdio: "inherit", env: process.env },
);

if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

const server = spawn(
  process.execPath,
  ["--env-file-if-exists=.env", "server/index.mjs"],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      PORT: "5173",
      ALLOWED_ORIGIN: "http://127.0.0.1:5173",
      SERVE_STATIC: "true",
    },
  },
);

function stop(exitCode) {
  if (server.exitCode === null && server.signalCode === null) server.kill();
  process.exitCode = exitCode;
}

server.on("error", (error) => {
  console.error("Could not start the combined server.", error);
  stop(1);
});

server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
