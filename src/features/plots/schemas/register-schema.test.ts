// TEST: schema đăng ký CHẶN gửi khi thiếu upload bắt buộc (bìa đỏ + ảnh nương).
import { describe, expect, test } from "vitest";
import { registerSchema } from "./register-schema";

describe("registerSchema", () => {
  test("thiếu bìa đỏ + ảnh nương → invalid", () => {
    const r = registerSchema.safeParse({
      name: "Nương A",
      cultivar: "Chè trung du",
      landCertKey: "",
      plotPhotoKey: "",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = r.error.issues.map((i) => i.path[0]);
      expect(fields).toContain("landCertKey");
      expect(fields).toContain("plotPhotoKey");
    }
  });

  test("thiếu tên nương → invalid", () => {
    const r = registerSchema.safeParse({
      name: "",
      cultivar: "Chè",
      landCertKey: "k1",
      plotPhotoKey: "k2",
    });
    expect(r.success).toBe(false);
  });

  test("đủ tên + giống + 2 upload → valid", () => {
    const r = registerSchema.safeParse({
      name: "Nương Tân Cương",
      cultivar: "Chè trung du lá nhỏ",
      landCertKey: "dev/land.jpg",
      plotPhotoKey: "dev/photo.jpg",
    });
    expect(r.success).toBe(true);
  });
});
