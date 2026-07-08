import { Link } from "@tanstack/react-router";
import type { CommuneOverview, RoundWithShare } from "@/lib/carbon-types";
import { formatVnd } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEPS = [
  { k: "gathering", l: "Gom đủ" },
  { k: "verifying", l: "Xác minh" },
  { k: "selling", l: "Bán" },
  { k: "distributed", l: "Chia tiền" },
] as const;

function Stepper({ status }: { status: string }) {
  const idx = STEPS.findIndex((s) => s.k === status);
  return (
    <div className="flex">
      {STEPS.map((s, i) => {
        const done = i < idx || (status === "distributed" && i <= idx);
        const now = i === idx && status !== "distributed";
        return (
          <div key={s.k} className="relative flex-1 text-center">
            <div
              className={cn(
                "mx-auto mb-1 grid h-6 w-6 place-items-center rounded-full font-extrabold text-[12px]",
                done
                  ? "bg-[#2e7d32] text-white"
                  : now
                    ? "bg-[#0f7d6a] text-white ring-4 ring-[#d3efe8]"
                    : "bg-[#e7ece6] text-[#9aa89f]",
              )}
            >
              {done ? "✓" : i + 1}
            </div>
            <div
              className={cn(
                "text-[11.5px]",
                done || now ? "font-semibold text-[#16231c]" : "text-[#63736a]",
              )}
            >
              {s.l}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Tab Xã: quỹ carbon + bản đồ/duyệt + đợt gom-bán (stepper) + phần của tôi. */
export function CommuneView({
  overview,
  rounds,
}: {
  overview: CommuneOverview;
  rounds: RoundWithShare[];
}) {
  const target = overview.commune.targetTons || 1;
  const pct = Math.min(100, Math.round((overview.totalTons / target) * 100));
  const latest = rounds[0] ?? null;

  return (
    <div>
      <p className="mb-3 text-[#63736a] text-[13.5px]">
        {overview.households} hộ đã tham gia · {overview.plotsCount} lô
      </p>
      <div className="mb-3 rounded-[15px] border border-[#e5eae4] bg-white p-4 text-center">
        <div className="font-extrabold text-[#0f7d6a] text-[34px]">
          {overview.totalTons} tấn CO₂
        </div>
        <div className="text-[#63736a] text-[13px]">tổng carbon cả xã (ước lượng)</div>
        <div className="my-3 h-2.5 overflow-hidden rounded-full bg-[#e7ece6]">
          <div className="h-full rounded-full bg-[#0f7d6a]" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between font-mono text-[#63736a] text-[13px]">
          <span>Mục tiêu {overview.commune.targetTons} tấn để bán lô</span>
          <span>{pct}%</span>
        </div>
      </div>

      <div className="mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
        Quản lý & minh bạch
      </div>
      <Link
        to="/map"
        className="mb-2.5 block w-full rounded-xl border-[#14503a] border-[1.5px] bg-white py-3.5 text-center font-bold text-[#14503a]"
      >
        🗺 Bản đồ tổng cả xã
      </Link>
      <Link
        to="/approve"
        className="mb-3 block w-full rounded-xl border-[#14503a] border-[1.5px] bg-white py-3.5 text-center font-bold text-[#14503a]"
      >
        📋 Duyệt hồ sơ · cán bộ xã
      </Link>

      {latest ? (
        <>
          <div className="mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
            {latest.name}
          </div>
          <div className="rounded-[15px] border border-[#e5eae4] bg-white p-3.5">
            <Stepper status={latest.status} />
            {latest.myShare ? (
              <div className="mt-3.5 rounded-[14px] border-2 border-[#f0dbb0] bg-[#fdf4e3] p-4 text-center">
                <div className="text-[#7a4f14] text-[13.5px]">Phần của anh trong đợt này</div>
                <div className="mt-1 font-extrabold text-[#b7791f] text-[28px]">
                  {formatVnd(latest.myShare.amount)}
                </div>
                {latest.status === "distributed" ? (
                  <div className="mt-1 font-bold text-[#2e7d32] text-[12.5px]">
                    ✓ Đã chuyển vào ví của anh
                  </div>
                ) : (
                  <div className="mt-1 text-[#7a4f14] text-[12.5px]">≈ dự kiến khi bán xong</div>
                )}
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      <div className="mt-4 text-center font-mono text-[#9aa89f] text-[10.5px]">
        Sổ chia tiền công khai trên blockchain (Avalanche)
      </div>
    </div>
  );
}
