import { z } from "zod";

// WHY: Đăng ký nương BẮT BUỘC upload bìa đỏ + ảnh nương (chống gian lận, khớp
// mockup). fileKey rỗng → schema chặn submit. boundary quản riêng ở component
// (khoanh GPS/bản đồ) và kiểm khi submit.
export const registerSchema = z.object({
  name: z.string().min(1, { error: "Nhập tên nương" }).max(160),
  cultivar: z.string().min(1, { error: "Chọn giống chè" }).max(120),
  landCertKey: z.string().min(1, { error: "Bắt buộc chụp bìa đỏ / sổ đỏ đất" }),
  plotPhotoKey: z.string().min(1, { error: "Bắt buộc chụp ảnh nương thực tế" }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
