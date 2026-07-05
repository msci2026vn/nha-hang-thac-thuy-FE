import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBlock } from "@/components/status-block";
import {
  approvalsPendingOptions,
  type Decision,
  decideApprovalReq,
} from "@/features/commune/api/commune-api";
import { ApproveList } from "@/features/commune/components/approve-list";
import { meOptions } from "@/features/home/api/home-api";
import { ApiError } from "@/lib/api-client";

export const Route = createFileRoute("/approve")({ component: ApprovePage });

function ApprovePage() {
  const me = useQuery(meOptions());
  // Ưu tiên xã cán bộ quản (FIX MAJOR-4); fallback communeId (mock/farmer-officer).
  const cid = me.data?.officerCommuneId ?? me.data?.communeId ?? null;
  const queryClient = useQueryClient();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const q = useQuery({
    ...approvalsPendingOptions(cid ?? ""),
    enabled: Boolean(cid),
    retry: false,
  });

  const decide = useMutation({
    mutationFn: (v: { plotId: string; decision: Decision }) =>
      decideApprovalReq(v.plotId, { decision: v.decision }),
    onMutate: (v) => setPendingId(v.plotId),
    onSuccess: () => {
      toast.success("Đã xử lý hồ sơ ✓");
      void queryClient.invalidateQueries();
    },
    onError: (e) =>
      toast.error(
        e instanceof ApiError && e.status === 409
          ? "⛔ Không duyệt được — lô chồng lấn, yêu cầu sửa ranh giới."
          : "Thao tác thất bại.",
      ),
    onSettled: () => setPendingId(null),
  });

  if (me.isPending) return <StatusBlock>Đang tải…</StatusBlock>;
  if (q.isError && q.error instanceof ApiError && q.error.status === 403) {
    return (
      <StatusBlock>
        Cần quyền <b>Cán bộ xã</b>. Mở tab <b>Xã</b> rồi bấm nút 👤/👮 góc trên để chuyển chế độ.
      </StatusBlock>
    );
  }
  if (cid && q.isPending) return <StatusBlock>Đang tải hồ sơ chờ duyệt…</StatusBlock>;
  return (
    <ApproveList
      items={q.data ?? []}
      onDecide={(plotId, decision) => decide.mutate({ plotId, decision })}
      pendingId={pendingId}
    />
  );
}
