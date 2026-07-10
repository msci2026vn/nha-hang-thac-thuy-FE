import { z } from "zod";

/** Narrow translators for the OTP flows. Pass `t` from useTranslation("auth"). */
type VerifyMessages = (key: "verify.errors.otp") => string;
type ForgotMessages = (key: "forgot.errors.email") => string;
type ResetMessages = (key: "reset.errors.otp" | "reset.errors.password") => string;

const otpField = (msg: string) => z.string().regex(/^\d{6}$/, { error: msg });

/** Verify-email: just the 6-digit OTP (email comes from the route search param). */
export function makeVerifyOtpSchema(t: VerifyMessages) {
  return z.object({ otp: otpField(t("verify.errors.otp")) });
}

/** Forgot-password: the email to send the reset OTP to. */
export function makeForgotSchema(t: ForgotMessages) {
  return z.object({ email: z.email({ error: t("forgot.errors.email") }) });
}

/** Reset-password: OTP + new password (min 12, matches BE). */
export function makeResetSchema(t: ResetMessages) {
  return z.object({
    otp: otpField(t("reset.errors.otp")),
    password: z.string().min(12, { error: t("reset.errors.password") }),
  });
}

export type VerifyOtpInput = z.infer<ReturnType<typeof makeVerifyOtpSchema>>;
export type ForgotInput = z.infer<ReturnType<typeof makeForgotSchema>>;
export type ResetInput = z.infer<ReturnType<typeof makeResetSchema>>;
