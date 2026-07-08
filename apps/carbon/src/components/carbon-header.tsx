import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { routeMeta } from "@/config/carbon-nav";
import { cn } from "@/lib/utils";
import {
  type CarbonRole,
  NEXT_ROLE,
  useIdentity,
  useIdentityStore,
} from "@/stores/carbon-identity-store";

const ROLE_BADGE: Record<CarbonRole, { icon: string; label: string; cls: string }> = {
  farmer: { icon: "👤", label: "Nông dân", cls: "bg-white/15" },
  officer: { icon: "👮", label: "Cán bộ xã", cls: "bg-[#2563a8] text-white" },
  admin: { icon: "⚙️", label: "Quản trị", cls: "bg-[#b7791f] text-white" },
};

/** Header xanh: tiêu đề + nút back (màn drill) + công tắc vai (Nông dân→Cán bộ→Quản trị). */
export function CarbonHeader({ pathname }: { pathname: string }) {
  const meta = routeMeta(pathname);
  const router = useRouter();
  const identity = useIdentity();
  const setRole = useIdentityStore((s) => s.setRole);
  const queryClient = useQueryClient();
  const badge = ROLE_BADGE[identity.role];

  function cycleRole() {
    setRole(NEXT_ROLE[identity.role]);
    // Danh tính đổi → dữ liệu khác → refetch tất cả.
    void queryClient.invalidateQueries();
  }

  return (
    <header className="flex min-h-[50px] shrink-0 items-center gap-3 bg-[#14503a] px-4 py-3 text-[#eaf3ee]">
      {meta.drill ? (
        <button
          type="button"
          onClick={() => router.history.back()}
          aria-label="Quay lại"
          className="text-2xl leading-none"
        >
          ‹
        </button>
      ) : null}
      <span className="font-bold text-[17px]">{meta.title}</span>
      {meta.drill ? null : (
        <button
          type="button"
          onClick={cycleRole}
          aria-label="Đổi vai"
          className={cn("ml-auto rounded-full px-3 py-1 font-bold text-[11px]", badge.cls)}
        >
          {badge.icon} {badge.label}
        </button>
      )}
    </header>
  );
}
