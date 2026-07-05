import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { communeOverviewOptions } from "@/features/commune/api/commune-api";
import { meOptions } from "@/features/home/api/home-api";
import { HomeView } from "@/features/home/components/home-view";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  const me = useQuery(meOptions());
  const communeId = me.data?.communeId ?? null;
  const overview = useQuery({
    ...communeOverviewOptions(communeId ?? ""),
    enabled: Boolean(communeId),
  });

  if (me.isPending) return <StatusBlock>Đang tải…</StatusBlock>;
  if (me.isError || !me.data) {
    return <StatusBlock>Không tải được dữ liệu. Kiểm tra kết nối tới máy chủ (BE).</StatusBlock>;
  }
  return <HomeView me={me.data} overview={overview.data ?? null} />;
}
