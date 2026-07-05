import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminCommune } from "@/lib/carbon-types";
import {
  adminKeys,
  assignOfficerReq,
  communeOfficersOptions,
  unassignOfficerReq,
} from "../api/admin-api";
import { type AssignOfficerInput, assignOfficerSchema } from "../schemas/admin-schema";

/** 1 xã trong bảng quản trị: thông tin + danh sách cán bộ + gán/gỡ cán bộ↔xã. */
export function CommuneAdminCard({ commune }: { commune: AdminCommune }) {
  const queryClient = useQueryClient();
  const officers = useQuery(communeOfficersOptions(commune.id));
  const form = useForm<AssignOfficerInput>({
    resolver: zodResolver(assignOfficerSchema),
    defaultValues: { userId: "" },
  });

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: adminKeys.officers(commune.id) });
    void queryClient.invalidateQueries({ queryKey: adminKeys.communes });
  }

  const assign = useMutation({
    mutationFn: (v: AssignOfficerInput) => assignOfficerReq(commune.id, v.userId),
    onSuccess: () => {
      refresh();
      toast.success("Đã gán cán bộ ✓");
      form.reset({ userId: "" });
    },
    onError: () => toast.error("Gán cán bộ thất bại."),
  });

  const unassign = useMutation({
    mutationFn: (userId: string) => unassignOfficerReq(commune.id, userId),
    onSuccess: () => {
      refresh();
      toast.success("Đã gỡ cán bộ ✓");
    },
    onError: () => toast.error("Gỡ cán bộ thất bại."),
  });

  return (
    <div className="mb-3 rounded-[15px] border border-[#e5eae4] bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[15.5px]">{commune.name}</span>
        <span className="font-mono text-[#63736a] text-[12px]">
          {commune.officerCount} cán bộ · {commune.plotCount} nương
        </span>
      </div>
      <div className="mt-0.5 text-[#63736a] text-[12.5px]">
        {commune.province} · mục tiêu {commune.targetTons} tấn
      </div>

      <div className="mt-3 mb-1.5 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
        Cán bộ xã
      </div>
      {officers.isPending ? (
        <p className="text-[#63736a] text-[13px]">Đang tải…</p>
      ) : officers.data && officers.data.length > 0 ? (
        <ul className="mb-2">
          {officers.data.map((o) => (
            <li
              key={o.userId}
              className="flex items-center justify-between border-[#eef2ee] border-b py-1.5 last:border-0"
            >
              <span className="font-mono text-[13px]">{o.userId}</span>
              <button
                type="button"
                onClick={() => unassign.mutate(o.userId)}
                disabled={unassign.isPending}
                className="font-semibold text-[#c0392b] text-[12.5px]"
              >
                Gỡ
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-2 text-[#96560a] text-[13px]">Chưa có cán bộ — gán để xã hoạt động.</p>
      )}

      <form onSubmit={form.handleSubmit((v) => assign.mutate(v))} className="flex gap-2">
        <Input
          placeholder="Mã cán bộ (vd u_officer)"
          className="flex-1"
          {...form.register("userId")}
        />
        <Button
          type="submit"
          disabled={assign.isPending}
          className="h-auto shrink-0 rounded-xl bg-[#0f7d6a] px-4 py-2.5 font-bold text-[13.5px] text-white"
        >
          Gán
        </Button>
      </form>
      {form.formState.errors.userId ? (
        <p className="mt-1 text-[#c0392b] text-[12px]">{form.formState.errors.userId.message}</p>
      ) : null}
    </div>
  );
}
