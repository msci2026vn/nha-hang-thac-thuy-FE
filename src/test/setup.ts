import "@testing-library/jest-dom/vitest";
import { beforeAll } from "vitest";
import i18n from "@/lib/i18n";

// jsdom's navigator.language is en-US; pin tests to vi so text assertions are stable.
beforeAll(async () => {
  await i18n.changeLanguage("vi");
});
