import { useQuery } from "@tanstack/react-query";
import { StatusBlock } from "@/components/status-block";
import { adminCommunesOptions } from "../api/admin-api";
import { CommuneAdminCard } from "./commune-admin-card";
import { CreateCommuneForm } from "./create-commune-form";

/** Bảng quản trị: tạo xã + danh sách xã với gán/gỡ cán bộ. Vận hành ĐỘC LẬP CDHC. */
export function AdminConsole() {
  const communes = useQuery(adminCommunesOptions());

  return (
    <div>
      <p className="mb-3 text-[#63736a] text-[13px]">
        Tạo xã và gán cán bộ xã ngay tại đây — carbon app tự quản, không cần CDHC.
      </p>
      <CreateCommuneForm />

      <div className="mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
        Các xã ({communes.data?.length ?? 0})
      </div>
      {communes.isPending ? (
        <StatusBlock>Đang tải danh sách xã…</StatusBlock>
      ) : communes.isError ? (
        <StatusBlock>Không tải được. Cần quyền Quản trị (bấm nút vai góc trên → ⚙️).</StatusBlock>
      ) : communes.data && communes.data.length > 0 ? (
        communes.data.map((c) => <CommuneAdminCard key={c.id} commune={c} />)
      ) : (
        <StatusBlock>Chưa có xã nào. Tạo xã đầu tiên ở trên ↑</StatusBlock>
      )}
    </div>
  );
}
