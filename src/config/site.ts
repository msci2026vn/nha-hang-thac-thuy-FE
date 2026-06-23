import { env } from "@/lib/env";

/**
 * App-level constants (display name, nav). Keep config here, not scattered.
 * `labelKey` points at a `common` i18n key — labels are translated at render time.
 */
export const site = {
  name: env.VITE_APP_NAME,
  nav: [
    { labelKey: "nav.home", to: "/" },
    { labelKey: "nav.dashboard", to: "/dashboard" },
  ],
} as const;
