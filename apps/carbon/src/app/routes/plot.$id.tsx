import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { plotDetailOptions } from "@/features/plots/api/plots-api";
import { PlotDetail } from "@/features/plots/components/plot-detail";

export const Route = createFileRoute("/plot/$id")({ component: PlotDetailPage });

function PlotDetailPage() {
  const { id } = Route.useParams();
  const q = useQuery(plotDetailOptions(id));
  if (q.isPending) return <StatusBlock>Đang tải chi tiết nương…</StatusBlock>;
  if (q.isError || !q.data) return <StatusBlock>Không tìm thấy nương này.</StatusBlock>;
  return <PlotDetail plot={q.data.plot} carbon={q.data.latestCarbon} />;
}
