import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = resolve(projectRoot, "dist");
await mkdir(outputDirectory, { recursive: true });
await writeFile(
  resolve(outputDirectory, "_redirects"),
  "/admin /admin/index.html 200\n/admin/* /admin/index.html 200\n/* /index.html 200\n",
  "utf8",
);
