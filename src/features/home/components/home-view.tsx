import { Link } from "@tanstack/react-router";
import type { CommuneOverview, MeSummary } from "@/lib/carbon-types";
import { formatVnd, formatVndShort } from "@/lib/format";
import { cn } from "@/lib/utils";

function Stat({ n, k, money }: { n: string; k: string; money?: boolean }) {
  return (
    <div className="flex-1 rounded-[13px] border border-[#e5eae4] bg-white p-3 text-center">
      <div className={cn("font-extrabold text-[19px]", money && "text-[#b7791f]")}>{n}</div>
      <div className="mt-0.5 text-[#63736a] text-[11.5px]">{k}</div>
    </div>
  );
}

/** Tab Tổng quan: carbon, ví, quỹ xã, gợi ý AI (khớp mockup home). */
export function HomeView({ me, overview }: { me: MeSummary; overview: CommuneOverview | null }) {
  const target = overview?.commune.targetTons ?? 0;
  const progress =
    overview && target > 0 ? Math.min(100, Math.round((overview.totalTons / target) * 100)) : 0;

  return (
    <div>
      {me.isAdmin ? (
        <Link
          to="/admin"
          className="mb-3 flex items-center gap-2.5 rounded-2xl border border-[#f0dbb0] bg-[#fdf7ea] p-3.5"
        >
          <span className="text-2xl">⚙️</span>
          <div>
            <div className="font-semibold text-[#7a4f14] text-sm">Quản trị xã & cán bộ</div>
            <div className="text-[#96560a] text-xs">Tạo xã, gán cán bộ xã — bấm mở</div>
          </div>
          <span className="ml-auto font-bold text-[#b7791f] text-[14px]">›</span>
        </Link>
      ) : null}

      {me.walletBalance > 0 ? (
        <Link
          to="/wallet"
          className="mb-3 flex items-center gap-2.5 rounded-2xl border border-[#f0dbb0] bg-[#fdf4e3] p-3.5"
        >
          <span className="text-2xl">🎉</span>
          <div>
            <div className="font-semibold text-[#7a4f14] text-sm">Xã đã chia carbon về ví!</div>
            <div className="text-[#96560a] text-xs">
              Anh nhận {formatVnd(me.walletBalance)} — bấm xem
            </div>
          </div>
        </Link>
      ) : null}

      <div className="mb-3 rounded-3xl bg-gradient-to-br from-[#0f7d6a] to-[#0c5f52] p-5 text-[#eafff9]">
        <div className="text-[13.5px] opacity-90">Carbon nương của anh · năm nay</div>
        <div className="font-extrabold text-[42px] leading-none">
          ≈ {me.carbonTons} <span className="font-bold text-[19px]">tấn CO₂</span>
        </div>
        <div className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 font-bold text-[15px]">
          💰 ≈ {formatVnd(me.walletBalance)} trong ví
        </div>
      </div>

      <div className="mb-3 flex gap-2.5">
        <Stat n={formatVndShort(me.walletBalance)} k="trong ví" money />
        <Stat n={String(me.plotsCount)} k="nương" />
        <Stat n={`${me.carbonTons} tấn`} k="carbon" />
      </div>

      {overview ? (
        <Link
          to="/commune"
          className="mb-3 block rounded-[15px] border border-[#e5eae4] bg-white p-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[15px]">Quỹ carbon {overview.commune.name}</span>
            <span className="font-mono text-[#63736a] text-[13px]">
              {overview.totalTons} / {target} tấn
            </span>
          </div>
          <div className="my-2 h-2.5 overflow-hidden rounded-full bg-[#e7ece6]">
            <div className="h-full rounded-full bg-[#0f7d6a]" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[#63736a] text-[13px]">
              {overview.households} hộ tham gia
            </span>
            <span className="font-semibold text-[#1c6b4d] text-[14px]">Xem ›</span>
          </div>
        </Link>
      ) : null}

      <div className="mb-3 rounded-[14px] border border-[#cfe6d8] bg-[#eef6f1] p-3.5">
        <div className="mb-1 font-bold font-mono text-[#0f7d6a] text-[11px]">🤖 AI GỢI Ý</div>
        <p className="m-0 text-[14px] leading-snug">
          Nương nhà anh đất khỏe. Trồng thêm <b className="text-[#b7791f]">5–10 cây bóng mát</b> +
          bón men vi sinh → sang năm thêm carbon → thêm thu nhập.
        </p>
      </div>

      <Link
        to="/plots"
        className="block w-full rounded-xl border-[#14503a] border-[1.5px] bg-white py-3.5 text-center font-bold text-[#14503a] text-[15px]"
      >
        🌿 Xem nương của tôi
      </Link>
      <p className="mt-4 text-center font-mono text-[#9aa89f] text-[10.5px]">
        Số carbon là ƯỚC LƯỢNG từ vệ tinh — chưa phải tín chỉ đã chứng nhận
      </p>
    </div>
  );
}
