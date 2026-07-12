import path from "path";
import { loadEnvConfig } from "@next/env";

let loaded = false;

/** Load repo-root `.env` into process.env (safe to call multiple times). */
export function ensureEnvLoaded(): void {
  if (loaded) return;
  // next runs with cwd=web/; secrets live in the repo-root `.env`.
  loadEnvConfig(path.join(process.cwd(), ".."));
  // If a script is started from the repo root, cwd is already the root.
  loadEnvConfig(process.cwd());
  loaded = true;
}

ensureEnvLoaded();
