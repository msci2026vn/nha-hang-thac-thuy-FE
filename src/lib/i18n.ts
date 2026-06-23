import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import auth_en from "../../public/locales/en/auth.json";
import common_en from "../../public/locales/en/common.json";
import dashboard_en from "../../public/locales/en/dashboard.json";
import errors_en from "../../public/locales/en/errors.json";
import auth_vi from "../../public/locales/vi/auth.json";
import common_vi from "../../public/locales/vi/common.json";
import dashboard_vi from "../../public/locales/vi/dashboard.json";
import errors_vi from "../../public/locales/vi/errors.json";

/**
 * i18next (i18next + react-i18next + browser language detector).
 *
 * - `fallbackLng: "vi"` — Vietnamese is the source language; `en` is a full parallel.
 * - Resources are BUNDLED from `public/locales/**` (single source of truth, also
 *   static-served at `/locales/...` by Vite). With inline resources i18next loads
 *   them into its store synchronously, so t() is ready on first render, the
 *   language switch is instant, and it's deterministic for unit tests (jsdom, no
 *   fetch) and Playwright E2E (no loading flash). To load from the server instead,
 *   add `i18next-http-backend` and drop these imports.
 * - Detection: localStorage → navigator; the choice is cached to localStorage so
 *   the switcher persists across reloads.
 */
export const defaultNS = "common";

export const resources = {
  vi: { common: common_vi, auth: auth_vi, dashboard: dashboard_vi, errors: errors_vi },
  en: { common: common_en, auth: auth_en, dashboard: dashboard_en, errors: errors_en },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    ns: ["common", "auth", "dashboard", "errors"],
    fallbackLng: "vi",
    supportedLngs: ["vi", "en"],
    load: "languageOnly",
    interpolation: { escapeValue: false }, // React already escapes
    detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
    react: { useSuspense: false },
  });

export default i18n;
