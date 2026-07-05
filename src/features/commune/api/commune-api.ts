import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type {
  CommuneOverview,
  MapFeatureCollection,
  PendingApproval,
  PoolRound,
  RoundWithShare,
} from "@/lib/carbon-types";

export const communeKeys = {
  overview: (id: string) => ["commune", id, "overview"] as const,
  map: (id: string) => ["commune", id, "map"] as const,
  rounds: (id: string) => ["commune", id, "rounds"] as const,
  pending: (communeId: string) => ["approvals", "pending", communeId] as const,
};

export function communeOverviewOptions(id: string) {
  return queryOptions({
    queryKey: communeKeys.overview(id),
    queryFn: () =>
      apiClient.get<{ data: CommuneOverview }>(`/api/communes/${id}`).then((r) => r.data),
  });
}

export function communeMapOptions(id: string) {
  return queryOptions({
    queryKey: communeKeys.map(id),
    queryFn: () =>
      apiClient.get<{ data: MapFeatureCollection }>(`/api/communes/${id}/map`).then((r) => r.data),
  });
}

export function communeRoundsOptions(id: string) {
  return queryOptions({
    queryKey: communeKeys.rounds(id),
    queryFn: () =>
      apiClient.get<{ data: RoundWithShare[] }>(`/api/communes/${id}/rounds`).then((r) => r.data),
  });
}

export function approvalsPendingOptions(communeId: string) {
  return queryOptions({
    queryKey: communeKeys.pending(communeId),
    queryFn: () =>
      apiClient
        .get<{ data: PendingApproval[] }>(`/api/approvals/pending?communeId=${communeId}`)
        .then((r) => r.data),
  });
}

export type Decision = "approved" | "rejected" | "returned";

export function decideApprovalReq(plotId: string, body: { decision: Decision; note?: string }) {
  return apiClient.post<{ data: unknown }>(`/api/approvals/${plotId}`, body).then((r) => r.data);
}

export function distributeRoundReq(roundId: string) {
  return apiClient
    .post<{ data: { totalAmount: number; totalTons: number } }>(
      `/api/pool/rounds/${roundId}/distribute`,
    )
    .then((r) => r.data);
}

export function transitionRoundReq(
  communeId: string,
  roundId: string,
  status: "verifying" | "selling",
) {
  return apiClient
    .post<{ data: PoolRound }>(`/api/pool/${communeId}/rounds`, {
      action: "transition",
      roundId,
      status,
    })
    .then((r) => r.data);
}
