import { z } from "zod";
import { FIELD_LIMITS } from "@/config/field-limits";

// WHY: Input quản trị validate bằng Zod (rule forms). Ngưỡng ở @/config/
// field-limits (mirror DTO BE admin/dto.ts) — không hardcode số tại chỗ (D-052).
export const createCommuneSchema = z.object({
  name: z.string().min(1, { error: "Nhập tên xã" }).max(FIELD_LIMITS.commune.nameMax),
  province: z.string().min(1, { error: "Nhập tỉnh/thành" }).max(FIELD_LIMITS.commune.provinceMax),
  // valueAsNumber ở input → number (NaN khi rỗng); nonnegative loại NaN (NaN>=0 false).
  targetTons: z
    .number({ error: "Nhập số" })
    .nonnegative({ error: "≥ 0" })
    .max(FIELD_LIMITS.commune.targetTonsMax),
});
export type CreateCommuneInput = z.infer<typeof createCommuneSchema>;

export const assignOfficerSchema = z.object({
  userId: z
    .string()
    .min(1, { error: "Nhập mã cán bộ (userId)" })
    .max(FIELD_LIMITS.officer.userIdMax),
});
export type AssignOfficerInput = z.infer<typeof assignOfficerSchema>;
