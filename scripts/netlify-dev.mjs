import { mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localAppData = path.join(projectRoot, ".netlify-local", "AppData");
process.env.APPDATA = path.join(localAppData, "Roaming");
process.env.LOCALAPPDATA = path.join(localAppData, "Local");
mkdirSync(process.env.APPDATA, { recursive: true });
mkdirSync(process.env.LOCALAPPDATA, { recursive: true });

const cli = path.join(projectRoot, "node_modules", "netlify-cli", "bin", "run.js");
const child = spawn(process.execPath, [cli, "dev", ...process.argv.slice(2)], {
  cwd: projectRoot,
  env: process.env,
  stdio: "inherit",
});
child.once("error", (error) => {
  console.error("Unable to start Netlify Dev:", error.message);
  process.exitCode = 1;
});
child.once("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
