import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { communeOverviewOptions, communeRoundsOptions } from "@/features/commune/api/commune-api";
import { CommuneView } from "@/features/commune/components/commune-view";
import { meOptions } from "@/features/home/api/home-api";

export const Route = createFileRoute("/commune")({ component: CommunePage });

function CommunePage() {
  const me = useQuery(meOptions());
  const cid = me.data?.communeId ?? null;
  const overview = useQuery({ ...communeOverviewOptions(cid ?? ""), enabled: Boolean(cid) });
  const rounds = useQuery({ ...communeRoundsOptions(cid ?? ""), enabled: Boolean(cid) });

  if (me.isPending || (cid && overview.isPending)) return <StatusBlock>Đang tải…</StatusBlock>;
  if (!cid || !overview.data) {
    return <StatusBlock>Bạn chưa thuộc xã nào. Hãy đăng ký nương trước.</StatusBlock>;
  }
  return <CommuneView overview={overview.data} rounds={rounds.data ?? []} />;
}
