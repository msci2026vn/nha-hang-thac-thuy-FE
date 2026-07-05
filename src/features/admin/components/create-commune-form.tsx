import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminKeys, createCommuneReq } from "../api/admin-api";
import { type CreateCommuneInput, createCommuneSchema } from "../schemas/admin-schema";

/** Tạo xã mới (admin) — RHF + Zod, KHÔNG cần SQL tay. */
export function CreateCommuneForm() {
  const queryClient = useQueryClient();
  const form = useForm<CreateCommuneInput>({
    resolver: zodResolver(createCommuneSchema),
    defaultValues: { name: "", province: "Thái Nguyên", targetTons: 300 },
  });

  const mutation = useMutation({
    mutationFn: createCommuneReq,
    onSuccess: (c) => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.communes });
      toast.success(`✅ Đã tạo ${c.name}`);
      form.reset({ name: "", province: form.getValues("province"), targetTons: 300 });
    },
    onError: () => toast.error("Tạo xã thất bại."),
  });

  return (
    <form
      onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
      className="mb-4 rounded-[15px] border border-[#e5eae4] bg-white p-4"
    >
      <div className="mb-2.5 font-bold text-[15px]">➕ Tạo xã mới</div>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: control (Input) nằm trong label qua children. */}
      <label className="mb-2 block">
        <span className="mb-1 block font-semibold text-[#63736a] text-[12.5px]">Tên xã</span>
        <Input placeholder="Xã Tân Cương" {...form.register("name")} />
        {form.formState.errors.name ? (
          <p className="mt-1 text-[#c0392b] text-[12px]">{form.formState.errors.name.message}</p>
        ) : null}
      </label>
      <div className="flex gap-2.5">
        {/* biome-ignore lint/a11y/noLabelWithoutControl: control (Input) nằm trong label qua children. */}
        <label className="mb-2 block flex-1">
          <span className="mb-1 block font-semibold text-[#63736a] text-[12.5px]">Tỉnh</span>
          <Input {...form.register("province")} />
        </label>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: control (Input) nằm trong label qua children. */}
        <label className="mb-2 block w-[110px]">
          <span className="mb-1 block font-semibold text-[#63736a] text-[12.5px]">
            Mục tiêu tấn
          </span>
          <Input type="number" step="1" {...form.register("targetTons", { valueAsNumber: true })} />
        </label>
      </div>
      <Button
        type="submit"
        disabled={mutation.isPending}
        className="mt-1 h-auto w-full rounded-xl bg-[#14503a] py-3 font-bold text-[15px] text-white"
      >
        {mutation.isPending ? "Đang tạo…" : "Tạo xã →"}
      </Button>
    </form>
  );
}
