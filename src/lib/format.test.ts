import { describe, expect, test } from "vitest";
import { formatTons, formatVnd, formatVndShort } from "./format";

describe("format tiền + carbon", () => {
  test("formatVnd — VND đầy đủ", () => {
    expect(formatVnd(900000)).toBe("900.000đ");
    expect(formatVnd(-100000)).toBe("-100.000đ");
  });
  test("formatVndShort — gọn k/tr", () => {
    expect(formatVndShort(900000)).toBe("900k");
    expect(formatVndShort(1800000)).toBe("1,8tr");
  });
  test("formatTons", () => {
    expect(formatTons(3)).toBe("3 tấn");
    expect(formatTons(5.5)).toBe("5,5 tấn");
  });
});
