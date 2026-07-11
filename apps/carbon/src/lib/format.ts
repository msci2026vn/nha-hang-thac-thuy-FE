// WHY: Định dạng tiền VND + carbon (tấn) cho nông dân đọc — 1 nơi duy nhất.
// Nghiệp vụ riêng của app carbon → sống ở đây, KHÔNG nằm trong @repo/core
// (packages/ chỉ chứa code generic mọi app dùng được).

/** 900000 → "900.000đ" */
export function formatVnd(n: number): string {
  return `${Math.round(n).toLocaleString("vi-VN")}đ`;
}

/** 900000 → "900k" · 1800000 → "1,8tr" (gọn cho hero/stat). */
export function formatVndShort(n: number): string {
  if (Math.abs(n) >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}tr`;
  }
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

/** 3 → "3 tấn" · 5.5 → "5,5 tấn" */
export function formatTons(n: number): string {
  return `${n.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tấn`;
}
