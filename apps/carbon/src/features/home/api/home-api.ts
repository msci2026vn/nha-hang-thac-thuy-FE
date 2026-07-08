import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { MeSummary } from "@/lib/carbon-types";

export const meKeys = { all: ["me"] as const };

/** Tổng quan của tôi: carbon, ví, số nương, xã (§10 GET /api/me). */
export function meOptions() {
  return queryOptions({
    queryKey: meKeys.all,
    queryFn: () => apiClient.get<{ data: MeSummary }>("/api/me").then((r) => r.data),
  });
}
