// Type companion for vite.preset.mjs (the runtime file stays .mjs — host-loaded).
import type { UserConfig } from "vite";

export interface DefineAppConfigOptions {
  /** Absolute path to the app's src/ (for the `@` alias). */
  srcDir: string;
  /** Dev-server port (each app gets its own). */
  port?: number;
  /** Extra Vitest config merged over the defaults (setupFiles, env, coverage, …). */
  test?: Record<string, unknown>;
}

export declare function defineAppConfig(options: DefineAppConfigOptions): UserConfig;
