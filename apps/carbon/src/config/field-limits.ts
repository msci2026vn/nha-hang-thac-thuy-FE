// WHY (D-052): nơi DUY NHẤT bên carbon được chứa ngưỡng số cho field nghiệp vụ
// demo — mirror BE mau-demo-be/src/modules/{admin,plot}/dto.ts (cả hai lớp demo
// xoá cùng nhau khi degit nên không đi qua /api/config/validation của core).
// File này nằm trong ALLOWLIST của scripts/check-validation-parity.mjs; schema
// carbon import từ đây, KHÔNG hardcode số tại chỗ.
export const FIELD_LIMITS = {
  /** BE: modules/admin/dto.ts */
  commune: { nameMax: 160, provinceMax: 120, targetTonsMax: 1_000_000 },
  /** BE: modules/admin/dto.ts (userId) */
  officer: { userIdMax: 64 },
  /** BE: modules/plot/dto.ts */
  plot: { nameMax: 160, cultivarMax: 120 },
} as const;
