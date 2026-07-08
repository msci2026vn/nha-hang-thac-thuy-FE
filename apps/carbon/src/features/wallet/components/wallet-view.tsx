import type { WalletView as WalletData } from "@/lib/carbon-types";
import { formatVnd } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Tab Ví: số dư + rút tiền + lịch sử + ghi chú on-chain. */
export function WalletView({
  wallet,
  onWithdraw,
  withdrawing,
}: {
  wallet: WalletData;
  onWithdraw: (amount: number) => void;
  withdrawing: boolean;
}) {
  return (
    <div>
      <div className="mb-3.5 rounded-3xl bg-gradient-to-br from-[#b7791f] to-[#9a6414] p-5 text-center text-[#fff5e4]">
        <div className="text-[13.5px] opacity-90">Số dư trong ví</div>
        <div className="my-3 font-extrabold text-[40px] leading-none">
          {formatVnd(wallet.balance)}
        </div>
        <button
          type="button"
          disabled={withdrawing || wallet.balance <= 0}
          onClick={() => onWithdraw(wallet.balance)}
          className="w-full rounded-xl bg-white/20 py-3.5 font-bold text-white disabled:opacity-50"
        >
          {withdrawing ? "Đang gửi yêu cầu…" : "Rút tiền"}
        </button>
      </div>

      <div className="mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
        Lịch sử giao dịch
      </div>
      {wallet.txns.length === 0 ? (
        <div className="rounded-[13px] border border-[#e5eae4] bg-white p-4 text-center text-[#63736a] text-[13.5px]">
          Chưa có giao dịch nào.
        </div>
      ) : (
        wallet.txns.map((t) => (
          <div
            key={t.id}
            className="mb-2.5 flex items-center gap-3 rounded-[13px] border border-[#e5eae4] bg-white p-3"
          >
            <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] bg-[#e6f4ec] text-lg">
              {t.type === "carbon_payout" ? "🌱" : "💸"}
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-[14.5px]">
                {t.note ?? (t.type === "carbon_payout" ? "Chia carbon" : "Rút tiền")}
              </div>
              <div className="font-mono text-[#63736a] text-[12px]">
                {new Date(t.createdAt).toLocaleDateString("vi-VN")} · {t.status}
              </div>
            </div>
            <div
              className={cn(
                "ml-auto font-extrabold text-[15px]",
                t.amount >= 0 ? "text-[#2e7d32]" : "text-[#63736a]",
              )}
            >
              {t.amount >= 0 ? "+" : ""}
              {formatVnd(t.amount)}
            </div>
          </div>
        ))
      )}
      <div className="mt-3 text-center text-[#63736a] text-[12px]">
        Mọi khoản chia ghi công khai trên blockchain (Avalanche) — nông dân tin không bị ăn chặn.
      </div>
    </div>
  );
}
