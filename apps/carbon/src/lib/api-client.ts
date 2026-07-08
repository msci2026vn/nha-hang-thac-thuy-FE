// App-configured client from @repo/core. Feature code keeps importing
// "@/lib/api-client" — this wrapper is the ONLY place that knows the base URL.
import { createApiClient } from "@repo/core";
import { env } from "./env";

export type { RequestOptions } from "@repo/core";
export { ApiError, notifyUnauthorized, setUnauthorizedHandler } from "@repo/core";

const client = createApiClient({ baseUrl: env.VITE_API_URL });

export const apiClient = client;

/**
 * Carbon app: dev-token identity. Real CDHC uses the Better Auth cookie (sent
 * via credentials:'include'); in dev we attach `Authorization: dev:<userId>[:role]`
 * so the same UI works without a full SSO login. Set from the identity store.
 */
export const setAuthHeader = client.setAuthHeader;
