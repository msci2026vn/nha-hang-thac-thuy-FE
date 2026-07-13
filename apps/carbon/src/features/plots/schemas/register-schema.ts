import { z } from "zod";
import { FIELD_LIMITS } from "@/config/field-limits";

// WHY: Đăng ký nương BẮT BUỘC upload bìa đỏ + ảnh nương (chống gian lận, khớp
// mockup). fileKey rỗng → schema chặn submit. boundary quản riêng ở component
// (khoanh GPS/bản đồ) và kiểm khi submit.
// Ngưỡng độ dài ở @/config/field-limits (mirror BE plot/dto.ts — D-052).
export const registerSchema = z.object({
  name: z.string().min(1, { error: "Nhập tên nương" }).max(FIELD_LIMITS.plot.nameMax),
  cultivar: z.string().min(1, { error: "Chọn giống chè" }).max(FIELD_LIMITS.plot.cultivarMax),
  landCertKey: z.string().min(1, { error: "Bắt buộc chụp bìa đỏ / sổ đỏ đất" }),
  plotPhotoKey: z.string().min(1, { error: "Bắt buộc chụp ảnh nương thực tế" }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
