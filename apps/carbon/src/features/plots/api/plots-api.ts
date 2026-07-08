import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { CarbonRecord, CommuneListItem, GeoJsonPolygon, Plot } from "@/lib/carbon-types";

export const plotsKeys = {
  all: ["plots"] as const,
  detail: (id: string) => [...plotsKeys.all, id] as const,
  communes: ["communes", "list"] as const,
};

/** Danh sách xã để nông dân CHỌN khi đăng ký nương (GET /api/communes). */
export function communesListOptions() {
  return queryOptions({
    queryKey: plotsKeys.communes,
    queryFn: () => apiClient.get<{ data: CommuneListItem[] }>("/api/communes").then((r) => r.data),
  });
}

export function plotsListOptions() {
  return queryOptions({
    queryKey: plotsKeys.all,
    queryFn: () => apiClient.get<{ data: Plot[] }>("/api/plots").then((r) => r.data),
  });
}

export function plotDetailOptions(id: string) {
  return queryOptions({
    queryKey: plotsKeys.detail(id),
    queryFn: () =>
      apiClient
        .get<{ data: { plot: Plot; latestCarbon: CarbonRecord | null } }>(`/api/plots/${id}`)
        .then((r) => r.data),
  });
}

export interface CreatePlotBody {
  communeId: string;
  name: string;
  cultivar?: string;
  boundary: GeoJsonPolygon;
}

export interface CreatePlotResult {
  id: string;
  status: string;
  hasOverlap: boolean;
  overlapWith: { id: string; name: string }[];
}

export function createPlotReq(body: CreatePlotBody): Promise<CreatePlotResult> {
  return apiClient.post<{ data: CreatePlotResult }>("/api/plots", body).then((r) => r.data);
}

export interface AddDocumentBody {
  type: "land_cert" | "plot_photo" | "other";
  fileKey: string;
  capturedLat?: number;
  capturedLng?: number;
  capturedAt?: string;
}

export function addDocumentReq(plotId: string, body: AddDocumentBody): Promise<unknown> {
  return apiClient
    .post<{ data: unknown }>(`/api/plots/${plotId}/documents`, body)
    .then((r) => r.data);
}
