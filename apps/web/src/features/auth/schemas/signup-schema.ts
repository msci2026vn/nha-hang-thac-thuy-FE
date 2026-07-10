import { z } from "zod";

/** Narrow translator for sign-up field errors. Pass `t` from useTranslation("auth"). */
type SignupMessages = (
  key: "signup.errors.name" | "signup.errors.email" | "signup.errors.password",
) => string;

/**
 * Public sign-up schema. `password` min 12 to match the BE
 * (emailAndPassword.minPasswordLength = 12). INVARIANT: NO `role` field — the
 * server owns role (see @repo/auth auth-client + .claude/rules/auth.md).
 */
export function makeSignupSchema(t: SignupMessages) {
  return z.object({
    name: z.string().min(1, { error: t("signup.errors.name") }),
    email: z.email({ error: t("signup.errors.email") }),
    password: z.string().min(12, { error: t("signup.errors.password") }),
  });
}

export type SignupInput = z.infer<ReturnType<typeof makeSignupSchema>>;
