#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, sep } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error("Usage: node scripts/run-turbo.mjs <turbo arguments>");
  process.exit(2);
}

// Turbo launches workspace scripts through the package manager it finds on
// PATH. A global pnpm can therefore bypass packageManager and corrupt a pnpm 9
// install. Put writable Corepack shims first for this process tree only.
const shimDir = mkdtempSync(join(tmpdir(), "mau-demo-corepack-"));
let exitCode = 1;

try {
  const bundledCorepack = join(
    dirname(process.execPath),
    "node_modules",
    "corepack",
    "dist",
    "corepack.js",
  );
  const enable = existsSync(bundledCorepack)
    ? spawnSync(process.execPath, [bundledCorepack, "enable", "--install-directory", shimDir], {
        stdio: "inherit",
      })
    : spawnSync("corepack", ["enable", "--install-directory", shimDir], {
        stdio: "inherit",
        shell: process.platform === "win32",
      });
  if (enable.status !== 0) {
    console.error("Corepack could not create an isolated pnpm shim for Turbo.");
    exitCode = enable.status ?? 1;
  } else {
    const pathKey = Object.keys(process.env).find((key) => key.toLowerCase() === "path") ?? "PATH";
    const env = {
      ...process.env,
      [pathKey]: `${shimDir}${delimiter}${process.env[pathKey] ?? ""}`,
    };
    const turboBin = join(ROOT, "node_modules", "turbo", "bin", "turbo");
    const result = spawnSync(process.execPath, [turboBin, ...args], {
      cwd: ROOT,
      env,
      stdio: "inherit",
    });
    if (result.error) console.error("Failed to start Turbo:", result.error);
    exitCode = result.status ?? 1;
  }
} finally {
  const safePrefix = `${tmpdir()}${sep}mau-demo-corepack-`;
  if (shimDir.startsWith(safePrefix)) rmSync(shimDir, { recursive: true, force: true });
}

process.exitCode = exitCode;
