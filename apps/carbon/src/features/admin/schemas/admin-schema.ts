import { z } from "zod";

// WHY: Input quản trị validate bằng Zod (rule forms). Khớp DTO BE (admin/dto.ts).
export const createCommuneSchema = z.object({
  name: z.string().min(1, { error: "Nhập tên xã" }).max(160),
  province: z.string().min(1, { error: "Nhập tỉnh/thành" }).max(120),
  // valueAsNumber ở input → number (NaN khi rỗng); nonnegative loại NaN (NaN>=0 false).
  targetTons: z.number({ error: "Nhập số" }).nonnegative({ error: "≥ 0" }).max(1_000_000),
});
export type CreateCommuneInput = z.infer<typeof createCommuneSchema>;

export const assignOfficerSchema = z.object({
  userId: z.string().min(1, { error: "Nhập mã cán bộ (userId)" }).max(64),
});
export type AssignOfficerInput = z.infer<typeof assignOfficerSchema>;
