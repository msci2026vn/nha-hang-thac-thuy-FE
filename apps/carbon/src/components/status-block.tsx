import type { ReactNode } from "react";

/** Ô trạng thái (đang tải / lỗi / rỗng) dùng chung cho các route. */
export function StatusBlock({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[15px] border border-[#e5eae4] bg-white p-6 text-center text-[#63736a] text-[14px]">
      {children}
    </div>
  );
}
