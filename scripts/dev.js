const { spawn } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

function startProcess(label, dir, args) {
  const child = spawn(npmCmd, args, {
    cwd: path.join(root, dir),
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return child;
}

console.log("Starting Global Marquee website...");
const server = startProcess("server", "server", ["run", "dev"]);
const client = startProcess("client", "client", ["run", "dev"]);

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
