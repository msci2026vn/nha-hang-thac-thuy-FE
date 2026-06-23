import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";
import { site } from "@/config/site";
// EAGER: `common` (nav / layout / errors / back-home) ships in the entry so the
// shared chrome never flashes raw keys before first paint.
import common_en from "../locales/en/common.json";
// TYPE-ONLY (erased at build — NOT bundled): used solely for type-safe t().
import type auth_vi from "../locales/vi/auth.json";
import common_vi from "../locales/vi/common.json";
import type dashboard_vi from "../locales/vi/dashboard.json";
import type errors_vi from "../locales/vi/errors.json";

/**
 * i18next (i18next + react-i18next + detector + resources-to-backend).
 *
 * - `fallbackLng: "vi"` (source language); `en` is a full parallel.
 * - **Lazy namespaces:** only `common` is bundled eagerly (`resources` below +
 *   `partialBundledLanguages`). `auth` / `dashboard` / `errors` are loaded on
 *   demand by the dynamic-import backend — Vite code-splits each
 *   `src/locales/<lng>/<ns>.json` into its own chunk, so they stay OUT of the
 *   initial bundle. react-i18next requests a namespace the first time
 *   `useTranslation(ns)` runs for a route.
 * - Detection: localStorage → navigator; cached to localStorage (switcher persists).
 */
export const defaultNS = "common";

/** Compile-time shape of ALL namespaces for type-safe t() (erased at runtime). */
export interface I18nResources {
  common: typeof common_vi;
  auth: typeof auth_vi;
  dashboard: typeof dashboard_vi;
  errors: typeof errors_vi;
}

// Runtime: ONLY `common` is bundled; the rest arrive via the backend.
const eagerResources = {
  vi: { common: common_vi },
  en: { common: common_en },
};

void i18n
  .use(resourcesToBackend((lng: string, ns: string) => import(`../locales/${lng}/${ns}.json`)))
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: eagerResources,
    partialBundledLanguages: true, // bundled `common` + backend for the rest
    defaultNS,
    ns: ["common"], // load only `common` at startup; others on demand
    fallbackLng: site.defaultLocale, // app default language (see @/config/site)
    supportedLngs: ["vi", "en"],
    load: "languageOnly",
    interpolation: { escapeValue: false }, // React already escapes
    detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
    react: { useSuspense: false },
  });

export default i18n;
