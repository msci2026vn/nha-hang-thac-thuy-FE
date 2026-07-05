import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { AdminCommune, OfficerAssignment } from "@/lib/carbon-types";

export const adminKeys = {
  communes: ["admin", "communes"] as const,
  officers: (communeId: string) => ["admin", "communes", communeId, "officers"] as const,
};

/** Danh sách xã + số cán bộ/nương (GET /api/admin/communes). [admin] */
export function adminCommunesOptions() {
  return queryOptions({
    queryKey: adminKeys.communes,
    queryFn: () =>
      apiClient.get<{ data: AdminCommune[] }>("/api/admin/communes").then((r) => r.data),
  });
}

/** Cán bộ của 1 xã (GET /api/admin/communes/:id/officers). [admin] */
export function communeOfficersOptions(communeId: string) {
  return queryOptions({
    queryKey: adminKeys.officers(communeId),
    queryFn: () =>
      apiClient
        .get<{ data: OfficerAssignment[] }>(`/api/admin/communes/${communeId}/officers`)
        .then((r) => r.data),
  });
}

export interface CreateCommuneBody {
  name: string;
  province: string;
  targetTons: number;
}

export function createCommuneReq(body: CreateCommuneBody): Promise<AdminCommune> {
  return apiClient.post<{ data: AdminCommune }>("/api/admin/communes", body).then((r) => r.data);
}

export function assignOfficerReq(communeId: string, userId: string): Promise<unknown> {
  return apiClient
    .post<{ data: unknown }>(`/api/admin/communes/${communeId}/officers`, { userId })
    .then((r) => r.data);
}

export function unassignOfficerReq(communeId: string, userId: string): Promise<unknown> {
  return apiClient
    .delete<{ data: unknown }>(`/api/admin/communes/${communeId}/officers/${userId}`)
    .then((r) => r.data);
}
