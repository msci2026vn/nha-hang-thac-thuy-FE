import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs against the PRODUCTION build served by `vite preview` (no backend
 * required — auth is mocked per-test via page.route). `webServer` builds + starts
 * preview automatically. locale is pinned to vi-VN so i18n text is deterministic.
 */
const PORT = 4173;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Serialize in CI for stable timing; omit (Playwright default) locally.
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    locale: "vi-VN",
    colorScheme: "light",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    // WSL /mnt build chậm (tsc + vite) → nới timeout. Local: chạy `pnpm preview`
    // sẵn ở 4173 thì Playwright reuse, bỏ qua build.
    timeout: 300_000,
  },
});
