import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StatusBlock } from "@/components/status-block";
import { AdminConsole } from "@/features/admin/components/admin-console";
import { meOptions } from "@/features/home/api/home-api";

export const Route = createFileRoute("/admin")({ component: AdminPage });

function AdminPage() {
  const me = useQuery(meOptions());
  if (me.isPending) return <StatusBlock>Đang tải…</StatusBlock>;
  // Không phải admin → hướng dẫn đổi vai (dev). CDHC thật: role admin từ session.
  if (!me.data?.isAdmin) {
    return (
      <StatusBlock>
        Cần quyền <b>Quản trị</b>. Bấm nút vai góc trên phải đến khi thành <b>⚙️ Quản trị</b>.
      </StatusBlock>
    );
  }
  return <AdminConsole />;
}
