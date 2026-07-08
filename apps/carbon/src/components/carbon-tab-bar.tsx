import { Link } from "@tanstack/react-router";
import { CARBON_TABS, type CarbonTab } from "@/config/carbon-nav";
import { cn } from "@/lib/utils";

/** Thanh 4 tab dưới cùng (khớp mockup: Tổng quan / Nương / Xã / Ví). */
export function CarbonTabBar({ activeTab }: { activeTab: CarbonTab }) {
  return (
    <nav className="flex shrink-0 border-[#e5eae4] border-t bg-white px-1 pt-1.5 pb-2">
      {CARBON_TABS.map((t) => {
        const on = t.tab === activeTab;
        return (
          <Link
            key={t.tab}
            to={t.to}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-1.5 font-semibold text-[11px]",
              on ? "text-[#14503a]" : "text-[#9aa89f]",
            )}
          >
            <span className={cn("text-xl", !on && "opacity-60 grayscale")}>{t.icon}</span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
