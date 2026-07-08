import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { plotsListOptions } from "@/features/plots/api/plots-api";
import { PlotsList } from "@/features/plots/components/plots-list";

export const Route = createFileRoute("/plots")({ component: PlotsPage });

function PlotsPage() {
  const q = useQuery(plotsListOptions());
  if (q.isPending) return <StatusBlock>Đang tải nương…</StatusBlock>;
  if (q.isError || !q.data) return <StatusBlock>Không tải được danh sách nương.</StatusBlock>;
  return <PlotsList plots={q.data} />;
}
