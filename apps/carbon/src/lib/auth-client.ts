// App-configured Better Auth client from @repo/auth (session cookie,
// credentials:'include'). The carbon demo mostly runs on dev tokens
// (CARBON_AUTH_MODE=dev), but /login keeps working against the better-auth mode.
import { createAppAuthClient } from "@repo/auth";
import { env } from "./env";

export const authClient = createAppAuthClient(env.VITE_API_URL);

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
