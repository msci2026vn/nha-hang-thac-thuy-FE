// ============================================================================
// Shared Vite preset for every app in the monorepo.
//
// ⚠️ HOST-LOADED FILE — Node imports this file DIRECTLY when Vite loads an
// app's vite.config.ts. It MUST stay .mjs (or .json): a .ts file here dies on
// hosts without type-stripping (Cloudflare CI, Node < 22.6, Node with
// --no-experimental-strip-types) with ERR_UNKNOWN_FILE_EXTENSION.
// scripts/check-host-loaded.mjs enforces this boundary in CI/pre-commit.
// ============================================================================
import { sentryVitePlugin } from "@sentry/vite-plugin";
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
 * @param {string} [options.sentryProject]  Sentry project slug của app — bật
 *                 upload source map khi CÓ kèm env SENTRY_AUTH_TOKEN (CI build).
 *                 Thiếu 1 trong 2 → không sinh map, không upload.
 */
export function defineAppConfig({ srcDir, port = 5173, test = {}, sentryProject }) {
  // Upload source map chỉ ở CI có token (deploy.yml). Local build thường: tắt.
  const sentryUpload = Boolean(process.env.SENTRY_AUTH_TOKEN && sentryProject);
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
      // Sentry plugin PHẢI đứng CUỐI mảng plugins (yêu cầu @sentry/vite-plugin).
      // Map upload xong bị XOÁ khỏi dist (filesToDeleteAfterUpload) → deploy
      // không bao giờ ship .map public.
      ...(sentryUpload
        ? [
            sentryVitePlugin({
              org: process.env.SENTRY_ORG,
              project: sentryProject,
              authToken: process.env.SENTRY_AUTH_TOKEN,
              sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] },
            }),
          ]
        : []),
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
      // "hidden": sinh map cho Sentry, KHÔNG ghi sourceMappingURL vào bundle.
      // Không upload → không sinh map (không ship map public khi thiếu token).
      sourcemap: sentryUpload ? "hidden" : false,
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
