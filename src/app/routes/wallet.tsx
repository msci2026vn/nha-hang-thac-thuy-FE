import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { StatusBlock } from "@/components/status-block";
import { walletKeys, walletOptions, withdrawReq } from "@/features/wallet/api/wallet-api";
import { WalletView } from "@/features/wallet/components/wallet-view";

export const Route = createFileRoute("/wallet")({ component: WalletPage });

function WalletPage() {
  const q = useQuery(walletOptions());
  const queryClient = useQueryClient();
  const withdraw = useMutation({
    // Gửi kèm client-request-id (chống double-submit khi retry mạng — review MINOR-5).
    mutationFn: (amount: number) => withdrawReq({ amount, idempotencyKey: crypto.randomUUID() }),
    onSuccess: (r) => {
      if (r.deduplicated) toast.info("Yêu cầu rút này đã được ghi nhận trước đó.");
      else toast.success("Đã gửi yêu cầu rút tiền ✓");
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
    },
    onError: () => toast.error("Rút tiền thất bại. Kiểm tra số dư."),
  });

  if (q.isPending) return <StatusBlock>Đang tải ví…</StatusBlock>;
  if (q.isError || !q.data) return <StatusBlock>Không tải được ví.</StatusBlock>;
  return (
    <WalletView
      wallet={q.data}
      onWithdraw={(amount) => withdraw.mutate(amount)}
      withdrawing={withdraw.isPending}
    />
  );
}
