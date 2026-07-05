import { Link } from "@tanstack/react-router";
import type { Plot, PlotStatus } from "@/lib/carbon-types";
import { cn } from "@/lib/utils";

function statusInfo(status: PlotStatus): { t: string; c: string } {
  switch (status) {
    case "approved":
      return { t: "✓ Đã duyệt", c: "text-[#2e7d32]" };
    case "rejected":
      return { t: "✕ Từ chối", c: "text-[#c0392b]" };
    case "returned":
      return { t: "↩ Trả lại", c: "text-[#b7791f]" };
    default:
      return { t: "⏳ Chờ duyệt", c: "text-[#b7791f]" };
  }
}

/** Tab Nương: danh sách nương của tôi + nút đăng ký. */
export function PlotsList({ plots }: { plots: Plot[] }) {
  return (
    <div>
      <Link
        to="/register"
        className="mb-3.5 block w-full rounded-[14px] border-[#bcd0c3] border-[1.5px] border-dashed bg-[#fafcf9] py-3.5 text-center font-bold text-[#1c6b4d] text-[15px]"
      >
        + Đăng ký nương mới
      </Link>
      {plots.length === 0 ? (
        <div className="rounded-[15px] border border-[#e5eae4] bg-white p-4 text-center text-[#63736a] text-[13.5px]">
          Chưa có nương nào. Đăng ký nương để vệ tinh đo carbon.
        </div>
      ) : (
        plots.map((p) => {
          const st = statusInfo(p.status);
          return (
            <Link
              key={p.id}
              to="/plot/$id"
              params={{ id: p.id }}
              className="mb-2.5 flex items-center gap-3 rounded-[14px] border border-[#e5eae4] bg-white p-3.5"
            >
              <div className="h-[52px] w-[52px] shrink-0 rounded-xl bg-[#24462a]" />
              <div className="min-w-0">
                <div className="font-bold text-[15.5px]">{p.name}</div>
                <div className="mt-0.5 text-[#63736a] text-[12.5px]">
                  {p.areaHa} ha · {p.cultivar ?? "chè"}
                </div>
              </div>
              <div className="ml-auto text-right">
                {p.hasOverlap ? (
                  <div className="font-bold text-[#c0392b] text-[13px]">⚠ Chồng lấn</div>
                ) : (
                  <div className={cn("font-mono text-[11px]", st.c)}>{st.t}</div>
                )}
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
}
