import { describe, expect, test } from "vitest";
import { routeMeta } from "./carbon-nav";

describe("routeMeta — 4 tab + màn drill", () => {
  test("map path → đúng tab", () => {
    expect(routeMeta("/").tab).toBe("home");
    expect(routeMeta("/plots").tab).toBe("plots");
    expect(routeMeta("/plot/abc").tab).toBe("plots");
    expect(routeMeta("/register").tab).toBe("plots");
    expect(routeMeta("/commune").tab).toBe("commune");
    expect(routeMeta("/map").tab).toBe("commune");
    expect(routeMeta("/approve").tab).toBe("commune");
    expect(routeMeta("/wallet").tab).toBe("wallet");
  });

  test("màn drill có nút back", () => {
    expect(routeMeta("/plot/abc").drill).toBe(true);
    expect(routeMeta("/register").drill).toBe(true);
    expect(routeMeta("/map").drill).toBe(true);
    expect(routeMeta("/approve").drill).toBe(true);
    expect(routeMeta("/plots").drill).toBe(false);
    expect(routeMeta("/").drill).toBe(false);
  });
});
