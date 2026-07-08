import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { WalletView } from "@/lib/carbon-types";

export const walletKeys = { all: ["wallet"] as const };

export function walletOptions() {
  return queryOptions({
    queryKey: walletKeys.all,
    queryFn: () => apiClient.get<{ data: WalletView }>("/api/wallet").then((r) => r.data),
  });
}

export interface WithdrawBody {
  amount: number;
  idempotencyKey?: string;
}

export function withdrawReq(body: WithdrawBody): Promise<{ deduplicated: boolean }> {
  return apiClient
    .post<{ data: { deduplicated: boolean } }>("/api/wallet/withdraw", body)
    .then((r) => r.data);
}
