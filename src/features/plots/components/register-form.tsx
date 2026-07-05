import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CommuneListItem, GeoJsonPolygon } from "@/lib/carbon-types";
import { cn } from "@/lib/utils";
import { addDocumentReq, createPlotReq, plotsKeys } from "../api/plots-api";
import { type RegisterInput, registerSchema } from "../schemas/register-schema";

// Ô vuông ~0.4 ha quanh (lat,lng) — FE tạo boundary; BE tính lại diện tích chuẩn.
function squareAround(lat: number, lng: number): GeoJsonPolygon {
  const d = 0.0006;
  return {
    type: "Polygon",
    coordinates: [
      [
        [lng, lat],
        [lng + d, lat],
        [lng + d, lat + d],
        [lng, lat + d],
        [lng, lat],
      ],
    ],
  };
}
const DEMO = { lat: 21.5503, lng: 105.7303 };

/** Đăng ký nương: RHF + Zod, BẮT BUỘC chọn xã + upload bìa đỏ + ảnh nương, khoanh GPS. */
export function RegisterForm({
  communes,
  defaultCommuneId,
}: {
  communes: CommuneListItem[];
  defaultCommuneId: string | null;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [boundary, setBoundary] = useState<GeoJsonPolygon | null>(null);
  // Xã đăng ký: người dùng chọn > xã của tôi > xã đầu danh sách. Derived (không
  // dùng state khởi tạo 1 lần) để đúng cả khi danh sách xã load bất đồng bộ.
  const [picked, setPicked] = useState<string>("");
  const communeId = picked || defaultCommuneId || communes[0]?.id || "";

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "Nương sau nhà",
      cultivar: "Chè trung du lá nhỏ",
      landCertKey: "",
      plotPhotoKey: "",
    },
  });
  const landCertKey = form.watch("landCertKey");
  const plotPhotoKey = form.watch("plotPhotoKey");

  const mutation = useMutation({
    mutationFn: async (values: RegisterInput) => {
      if (!communeId || !boundary) throw new Error("MISSING");
      const created = await createPlotReq({
        communeId,
        name: values.name,
        cultivar: values.cultivar,
        boundary,
      });
      await addDocumentReq(created.id, { type: "land_cert", fileKey: values.landCertKey });
      await addDocumentReq(created.id, { type: "plot_photo", fileKey: values.plotPhotoKey });
      return created;
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: plotsKeys.all });
      if (created.hasOverlap) {
        toast.warning(
          "Đã gửi, nhưng nương CHỒNG LẤN lô khác — cán bộ xã sẽ yêu cầu sửa ranh giới.",
        );
      } else {
        toast.success("✅ Đã gửi hồ sơ! Chờ cán bộ xã duyệt.");
      }
      void navigate({ to: "/plots" });
    },
    onError: () => toast.error("Gửi hồ sơ thất bại. Vui lòng thử lại."),
  });

  function useGps() {
    const done = (lat: number, lng: number) => {
      setBoundary(squareAround(lat, lng));
      toast.success("📍 Đã lấy vị trí nương!");
    };
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => done(pos.coords.latitude, pos.coords.longitude),
        () => done(DEMO.lat, DEMO.lng),
      );
    } else {
      done(DEMO.lat, DEMO.lng);
    }
  }

  function onSubmit(values: RegisterInput) {
    if (!boundary) {
      toast.error("⚠ Hãy khoanh vùng nương (bấm Dùng vị trí GPS)");
      return;
    }
    mutation.mutate(values);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <p className="mb-3 text-[#63736a] text-[13.5px]">
        Đứng giữa nương bấm GPS, hoặc khoanh vùng trên bản đồ.
      </p>

      <label className="mb-3 block">
        <span className="mb-1.5 block font-semibold text-[#63736a] text-[13px]">Xã của nương</span>
        <select
          value={communeId}
          onChange={(e) => setPicked(e.target.value)}
          disabled={communes.length === 0}
          className="h-11 w-full rounded-[10px] border border-[#d9e2db] bg-white px-3 text-[15px]"
        >
          {communes.length === 0 ? (
            <option value="">Đang tải danh sách xã…</option>
          ) : (
            communes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.province}
              </option>
            ))
          )}
        </select>
      </label>
      <button
        type="button"
        onClick={useGps}
        className="mb-3 w-full rounded-xl border-[#cfe6d8] border-[1.5px] bg-[#eef6f1] py-3.5 font-bold text-[#0f7d6a]"
      >
        📍 Dùng vị trí đang đứng (GPS)
      </button>
      <div className="relative mb-3.5 grid h-[120px] place-items-center rounded-[15px] border border-[#e5eae4] bg-[#24462a] text-[#cdeed8] text-[13px]">
        {boundary ? "✓ Đã khoanh vùng nương (~0,4 ha)" : "Chưa khoanh vùng nương"}
      </div>

      <Field label="Tên nương" error={form.formState.errors.name?.message}>
        <Input {...form.register("name")} />
      </Field>
      <Field label="Giống chè" error={form.formState.errors.cultivar?.message}>
        <Input {...form.register("cultivar")} />
      </Field>

      <div className="mt-4 mb-2 font-mono text-[#63736a] text-[11px] uppercase tracking-wide">
        Hồ sơ giấy tờ (để xã duyệt)
      </div>
      <UploadRow
        icon="📕"
        label="Bìa đỏ / sổ đỏ đất"
        hint="Ảnh giấy chứng nhận quyền sử dụng đất"
        required
        done={landCertKey.length > 0}
        onTap={() =>
          form.setValue("landCertKey", landCertKey ? "" : "dev/land_cert.jpg", {
            shouldValidate: true,
          })
        }
      />
      {form.formState.errors.landCertKey ? (
        <p className="mb-2 text-[#c0392b] text-[12px]">
          {form.formState.errors.landCertKey.message}
        </p>
      ) : null}
      <UploadRow
        icon="🌿"
        label="Ảnh nương thực tế"
        hint="Chụp tại nương, thấy rõ chè & ranh giới"
        required
        done={plotPhotoKey.length > 0}
        onTap={() =>
          form.setValue("plotPhotoKey", plotPhotoKey ? "" : "dev/plot_photo.jpg", {
            shouldValidate: true,
          })
        }
      />
      {form.formState.errors.plotPhotoKey ? (
        <p className="mb-2 text-[#c0392b] text-[12px]">
          {form.formState.errors.plotPhotoKey.message}
        </p>
      ) : null}

      <p className="mt-2 text-[#63736a] text-[12.5px]">
        Cán bộ xã đối chiếu bìa đỏ + ảnh nương với bản đồ vệ tinh khi duyệt.
      </p>
      <Button
        type="submit"
        disabled={mutation.isPending}
        className="mt-3 h-auto w-full rounded-xl bg-[#14503a] py-4 font-bold text-[16px] text-white"
      >
        {mutation.isPending ? "Đang gửi…" : "Gửi hồ sơ →"}
      </Button>
      {communeId ? null : (
        <p className="mt-2 text-center text-[#c0392b] text-[12px]">
          Chưa có xã nào — nhờ quản trị viên tạo xã trước.
        </p>
      )}
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: control (Input) được truyền qua children, nằm trong label.
    <label className="mb-3 block">
      <span className="mb-1.5 block font-semibold text-[#63736a] text-[13px]">{label}</span>
      {children}
      {error ? <p className="mt-1 text-[#c0392b] text-[12px]">{error}</p> : null}
    </label>
  );
}

function UploadRow({
  icon,
  label,
  hint,
  required,
  done,
  onTap,
}: {
  icon: string;
  label: string;
  hint: string;
  required?: boolean;
  done: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onTap}
      className={cn(
        "mb-2 flex w-full items-center gap-3 rounded-[13px] border-[1.5px] p-3.5 text-left",
        done
          ? "border-[#c4e3cf] border-solid bg-[#f4faf6]"
          : "border-[#bcd0c3] border-dashed bg-[#fafcf9]",
      )}
    >
      <div
        className={cn(
          "grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-xl",
          done ? "bg-[#e4f3ea]" : "bg-[#eef6f1]",
        )}
      >
        {done ? "✓" : icon}
      </div>
      <div className="min-w-0">
        <div className="font-semibold text-[14.5px]">
          {label}
          {required ? <span className="font-extrabold text-[#c0392b]"> *</span> : null}
        </div>
        <div className="text-[#63736a] text-[12px]">{hint}</div>
      </div>
      <div
        className={cn("ml-auto font-bold text-[13px]", done ? "text-[#2e7d32]" : "text-[#1c6b4d]")}
      >
        {done ? "✓ Đã tải" : "Chụp ›"}
      </div>
    </button>
  );
}
