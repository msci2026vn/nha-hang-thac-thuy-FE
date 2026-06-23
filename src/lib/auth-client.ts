import { createAuthClient } from "better-auth/react";
import { env } from "./env";

/**
 * Better Auth client (matches BE Better Auth ~1.6.x).
 *
 * - `baseURL` is the BE ROOT — Better Auth appends `/api/auth/*` itself.
 * - Session is a cookie; we never store tokens. Every call uses
 *   `credentials: "include"` so the cookie rides along cross-origin.
 *   (BE must allow CORS credentials + trustedOrigins = the FE URL.)
 * - Cookie-cache revocation window: logout / role changes may lag up to the
 *   session TTL, so re-check the session on sensitive routes — see
 *   features/auth/hooks/use-current-user.ts and .claude/rules/auth.md.
 */
export const authClient = createAuthClient({
  baseURL: env.VITE_API_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
