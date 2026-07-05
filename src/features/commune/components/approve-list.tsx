import type { ApprovalChecks, PendingApproval } from "@/lib/carbon-types";
import { cn } from "@/lib/utils";
import type { Decision } from "../api/commune-api";

function badge(checks: ApprovalChecks): { t: string; c: string } {
  if (!checks.overlap) return { t: "Chồng lấn", c: "bg-[#fbeceb] text-[#c0392b]" };
  if (!checks.landCert) return { t: "Chờ giấy tờ", c: "bg-[#fdf1dd] text-[#b7791f]" };
  return { t: "Sẵn sàng", c: "bg-[#e6f4ec] text-[#2e7d32]" };
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div
      className={cn(
        "my-1.5 flex items-center gap-2.5 text-[13.5px]",
        ok ? "text-[#16231c]" : "font-semibold text-[#c0392b]",
      )}
    >
      <span
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-full font-extrabold text-[11px]",
          ok ? "bg-[#e4f3ea] text-[#2e7d32]" : "bg-[#fbeceb] text-[#c0392b]",
        )}
      >
        {ok ? "✓" : "✕"}
      </span>
      {label}
    </div>
  );
}

/** Màn duyệt hồ sơ (cán bộ xã): 3 lớp kiểm + KHOÁ nút Duyệt khi chồng lấn/thiếu giấy. */
export function ApproveList({
  items,
  onDecide,
  pendingId,
}: {
  items: PendingApproval[];
  onDecide: (plotId: string, decision: Decision) => void;
  pendingId: string | null;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-[#cfe0f0] bg-[#eef3f8] px-3 py-2.5 font-bold text-[#2563a8] text-[13.5px]">
        👮 Cán bộ xã · {items.length} hồ sơ chờ duyệt
      </div>
      {items.length === 0 ? (
        <div className="rounded-[15px] border border-[#e5eae4] bg-white p-5 text-center text-[#63736a] text-[14px]">
          Không có hồ sơ nào đang chờ duyệt.
        </div>
      ) : (
        items.map(({ plot, checks }) => {
          const b = badge(checks);
          const canApprove = checks.overlap && checks.landCert;
          const busy = pendingId === plot.id;
          return (
            <div
              key={plot.id}
              className="mb-3 rounded-[15px] border border-[#e5eae4] bg-white p-3.5"
            >
              <div className="mb-2.5 flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 rounded-[11px] bg-[#24462a]" />
                <div className="min-w-0">
                  <div className="font-bold text-[15.5px]">{plot.name}</div>
                  <div className="text-[#63736a] text-[12.5px]">
                    {plot.userId} · {plot.areaHa} ha
                  </div>
                </div>
                <span
                  className={cn(
                    "ml-auto whitespace-nowrap rounded-full px-2.5 py-1 font-bold text-[11px]",
                    b.c,
                  )}
                >
                  {b.t}
                </span>
              </div>
              <Check
                ok={checks.landCert}
                label={checks.landCert ? "Sổ đỏ / bìa đỏ đã nộp" : "Chưa nộp sổ đỏ / bìa đỏ"}
              />
              <Check ok={checks.landCover} label="Vệ tinh: đúng đất chè" />
              <Check
                ok={checks.overlap}
                label={checks.overlap ? "Không chồng lấn lô khác" : "Chồng lấn lô đã duyệt"}
              />
              <div className="mt-3 flex gap-2.5">
                <button
                  type="button"
                  disabled={!canApprove || busy}
                  onClick={() => onDecide(plot.id, "approved")}
                  className={cn(
                    "flex-1 rounded-xl py-2.5 font-bold text-[14px]",
                    canApprove
                      ? "bg-[#14503a] text-white"
                      : "cursor-not-allowed bg-[#e7ece6] text-[#9aa89f]",
                  )}
                >
                  {busy ? "…" : "Duyệt"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onDecide(plot.id, checks.overlap ? "rejected" : "returned")}
                  className="flex-1 rounded-xl border-[#e8b5ae] border-[1.5px] bg-white py-2.5 font-bold text-[#c0392b] text-[14px]"
                >
                  {checks.overlap ? "Từ chối" : "Trả lại"}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
