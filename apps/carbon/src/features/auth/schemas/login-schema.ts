import { z } from "zod";

/** Narrow translator: just the two login error keys → message string. */
type LoginMessages = (key: "login.errors.email" | "login.errors.password") => string;

/**
 * Build the login schema with translated messages. Pass `t` from
 * `useTranslation("auth")` (the i18next TFunction is assignable to LoginMessages);
 * in tests pass a plain `(k) => k`.
 */
export function makeLoginSchema(t: LoginMessages) {
  return z.object({
    email: z.email({ error: t("login.errors.email") }),
    password: z.string().min(8, { error: t("login.errors.password") }),
  });
}

export type LoginInput = z.infer<ReturnType<typeof makeLoginSchema>>;
