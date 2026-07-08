// ============================================================================
// Shared Vite preset for every app in the monorepo.
//
// ⚠️ HOST-LOADED FILE — Node imports this file DIRECTLY when Vite loads an
// app's vite.config.ts. It MUST stay .mjs (or .json): a .ts file here dies on
// hosts without type-stripping (Cloudflare CI, Node < 22.6, Node with
// --no-experimental-strip-types) with ERR_UNKNOWN_FILE_EXTENSION.
// scripts/check-host-loaded.mjs enforces this boundary in CI/pre-commit.
// ============================================================================
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";

/**
 * Build the standard app config: TanStack Router (file-based, code-split) +
 * React + Tailwind v4, `@` alias, vendor manualChunks, and Vitest defaults.
 *
 * @param {object} options
 * @param {string} options.srcDir  Absolute path to the app's src/ (for the `@` alias).
 * @param {number} [options.port]  Dev-server port (each app gets its own).
 * @param {object} [options.test]  Extra Vitest config merged over the defaults
 *                                 (setupFiles, env, coverage, …).
 */
export function defineAppConfig({ srcDir, port = 5173, test = {} }) {
  return defineConfig({
    plugins: [
      // tanstackRouter MUST come before @vitejs/plugin-react (codegen + code-split transforms).
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
        routesDirectory: "./src/app/routes",
        generatedRouteTree: "./src/app/routeTree.gen.ts",
      }),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        "@": srcDir,
      },
    },
    server: {
      port,
    },
    build: {
      rollupOptions: {
        output: {
          // Stable vendor chunks → CDN cache survives app-code deploys.
          // FUNCTION form: Vite 8 bundles with rolldown, which rejects the
          // object form ("manualChunks is not a function").
          manualChunks(id) {
            if (/[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/.test(id)) {
              return "vendor-react";
            }
            if (/[\\/]node_modules[\\/]@tanstack[\\/]/.test(id)) {
              return "vendor-tanstack";
            }
            return undefined;
          },
        },
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      // Playwright specs live in e2e/ — keep Vitest out of them.
      exclude: [...configDefaults.exclude, "e2e/**"],
      ...test,
    },
  });
}
