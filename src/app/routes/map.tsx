import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { communeMapOptions } from "@/features/commune/api/commune-api";
import { PlotMap } from "@/features/commune/components/plot-map";
import { meOptions } from "@/features/home/api/home-api";

export const Route = createFileRoute("/map")({ component: MapPage });

function MapPage() {
  const me = useQuery(meOptions());
  const cid = me.data?.communeId ?? null;
  const q = useQuery({ ...communeMapOptions(cid ?? ""), enabled: Boolean(cid) });

  if (me.isPending || (cid && q.isPending)) return <StatusBlock>Đang tải bản đồ…</StatusBlock>;
  if (!cid || !q.data) return <StatusBlock>Chưa có dữ liệu bản đồ.</StatusBlock>;
  return <PlotMap fc={q.data} />;
}
