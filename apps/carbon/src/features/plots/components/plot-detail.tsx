import type { CarbonRecord, Plot } from "@/lib/carbon-types";
import { formatVnd } from "@/lib/format";
import { CarbonChart } from "./carbon-chart";

// Giá tham chiếu ước tính thu nhập/tấn (chỉ minh hoạ; giá thật do đợt bán quyết định).
const REF_PRICE_PER_TON = 300_000;

/** Chi tiết nương: ảnh vệ tinh + carbon (estimate) + AI đọc ảnh + EVI + bằng chứng. */
export function PlotDetail({ plot, carbon }: { plot: Plot; carbon: CarbonRecord | null }) {
  return (
    <div>
      <div className="relative mb-3.5 h-[150px] overflow-hidden rounded-[15px] border border-[#e5eae4] bg-[#24462a]">
        <span className="absolute top-2 left-2 rounded-md bg-black/55 px-2 py-1 font-mono text-[#cdeed8] text-[10px]">
          🛰 ảnh vệ tinh
        </span>
      </div>
      <h2 className="font-extrabold text-[18px]">{plot.name}</h2>
      <p className="mb-3 text-[#63736a] text-[13.5px]">
        {plot.areaHa} ha
        {plot.lat && plot.lng ? ` · ${plot.lat}°N, ${plot.lng}°E` : ""}
      </p>

      {plot.hasOverlap ? (
        <div className="mb-3 rounded-[13px] border border-[#f2cfcb] bg-[#fbeceb] p-3.5 text-[#a3352b] text-[14px]">
          ⚠ Nương này <b>chồng lấn</b> lô khác — cán bộ xã chưa duyệt được đến khi sửa ranh giới.
        </div>
      ) : null}

      {carbon ? (
        <>
          <div className="py-1.5 text-center">
            <div className="font-extrabold text-[#0f7d6a] text-[38px] leading-none">
              {carbon.tonsCo2} <span className="font-bold text-[18px]">tấn CO₂ / năm</span>
            </div>
            <div className="mt-1 font-bold text-[#b7791f] text-[15px]">
              💰 ≈ {formatVnd(carbon.tonsCo2 * REF_PRICE_PER_TON)} / năm (ước tính)
            </div>
          </div>

          {carbon.explanation ? (
            <div className="my-3.5 rounded-[14px] rounded-tl-[4px] border border-[#cfe6d8] bg-[#eef6f1] p-3.5">
              <div className="mb-1.5 font-bold font-mono text-[#0f7d6a] text-[11px]">
                🤖 AI ĐỌC ẢNH NƯƠNG
              </div>
              <p className="m-0 text-[14.5px] leading-relaxed">{carbon.explanation.summary}</p>
            </div>
          ) : null}

          <div className="mt-4 mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
            Độ xanh vệ tinh (EVI) theo tháng
          </div>
          <CarbonChart series={carbon.eviSeries} />

          {carbon.explanation ? (
            <div className="mt-3 rounded-xl border border-[#f0dbb0] bg-[#fdf4e3] p-3 text-[#7a4f14] text-[14px]">
              💡 <b>Tăng carbon:</b> {carbon.explanation.tips.join(" · ")}
            </div>
          ) : null}

          <div className="mt-4 mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
            Bằng chứng
          </div>
          <div className="rounded-[15px] border border-[#e5eae4] bg-white p-4">
            <div className="flex items-center justify-between text-[14px]">
              <span>🛰 Vệ tinh đo ({carbon.source === "mock" ? "mô phỏng" : "Sentinel"})</span>
              <span className="font-mono text-[#2e7d32]">✓ đã ghi</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[14px]">
              <span>🔗 Neo blockchain</span>
              <span className="font-mono text-[#2e7d32]">
                {carbon.chainTx ? "✓ đã neo" : carbon.recordHash ? "✓ hash sẵn sàng" : "—"}
              </span>
            </div>
          </div>
          <p className="mt-3 text-center font-mono text-[#9aa89f] text-[10.5px]">
            {carbon.explanation?.disclaimer ?? "Số liệu ước lượng, chưa phải tín chỉ chứng nhận."}
            <br />
            model: {carbon.modelVersion}
          </p>
        </>
      ) : (
        <div className="rounded-[15px] border border-[#e5eae4] bg-white p-5 text-center text-[#63736a] text-[14px]">
          {plot.status === "approved"
            ? "Vệ tinh đang đo carbon cho nương này…"
            : "Nương sẽ được vệ tinh đo carbon sau khi cán bộ xã duyệt."}
        </div>
      )}
    </div>
  );
}
