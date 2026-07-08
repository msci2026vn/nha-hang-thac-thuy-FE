import { useSession } from "@/lib/auth-client";

/**
 * Reactive current-user/session. Wraps Better Auth's `useSession` so feature
 * code never imports the auth client directly. Session is cookie-backed; due to
 * the cookie-cache revocation window, treat this as eventually-consistent and
 * re-check on sensitive actions (see .claude/rules/auth.md).
 */
export function useCurrentUser() {
  const { data, isPending, error, refetch } = useSession();
  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    isAuthenticated: Boolean(data?.user),
    isPending,
    error,
    refetch,
  };
}
