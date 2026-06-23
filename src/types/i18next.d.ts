import "i18next";
import type { defaultNS, resources } from "@/lib/i18n";

/**
 * Type-safe `t()`: keys + namespaces are derived from the actual `vi` resources,
 * so `useTranslation("dashboard").t("summary.title")` autocompletes and a typo is
 * a compile error. `en` is validated against the same shape at authoring time.
 */
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)["vi"];
  }
}
