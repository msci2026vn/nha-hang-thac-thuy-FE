import { expect, type Page, test } from "@playwright/test";

// E2E chạy trên bản build production + vite preview, KHÔNG cần BE — mock mọi
// /api/* qua page.route. Kiểm 4 luồng bắt buộc (PROMPT §FE): điều hướng 4 tab,
// đăng ký chặn khi thiếu upload, bản đồ hiện cờ chồng lấn, khoá nút Duyệt khi overlap.

const COMMUNE = "C1";
const OVERLAP_PLOT = "01PLOTOVERLAP0000000000000";

function json(body: unknown) {
  return { status: 200, contentType: "application/json", body: JSON.stringify({ data: body }) };
}

async function mockApi(page: Page) {
  await page.route("**/api/me", (r) =>
    r.fulfill(
      json({
        carbonTons: 3,
        walletBalance: 900000,
        plotsCount: 1,
        communeId: COMMUNE,
        isOfficer: false,
        isAdmin: false,
      }),
    ),
  );
  // List xã cho dropdown đăng ký (KHÔNG khớp `/api/communes/:id` — glob kết thúc ở /communes).
  await page.route("**/api/communes", (r) =>
    r.fulfill(
      json([{ id: COMMUNE, name: "Xã Tân Cương", province: "Thái Nguyên", targetTons: 500 }]),
    ),
  );
  await page.route(`**/api/communes/${COMMUNE}`, (r) =>
    r.fulfill(
      json({
        commune: { id: COMMUNE, name: "Xã Tân Cương", province: "Thái Nguyên", targetTons: 500 },
        totalTons: 450,
        households: 148,
        plotsCount: 150,
        currentRound: null,
      }),
    ),
  );
  await page.route(`**/api/communes/${COMMUNE}/map`, (r) =>
    r.fulfill(
      json({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 1],
                  [0, 0],
                ],
              ],
            },
            properties: { id: "p1", name: "Ông B", status: "approved", hasOverlap: false },
          },
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [0.5, 0.5],
                  [2, 0.5],
                  [2, 2],
                  [0.5, 2],
                  [0.5, 0.5],
                ],
              ],
            },
            properties: { id: "p2", name: "Ông A", status: "pending", hasOverlap: true },
          },
        ],
      }),
    ),
  );
  await page.route(`**/api/communes/${COMMUNE}/rounds`, (r) => r.fulfill(json([])));
  await page.route("**/api/plots", (r) =>
    r.fulfill(
      json([
        {
          id: "p1",
          userId: "u_tu",
          communeId: COMMUNE,
          name: "Nương Tân Cương",
          cultivar: "Chè trung du",
          areaHa: 0.4,
          boundary: {
            type: "Polygon",
            coordinates: [
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 0],
              ],
            ],
          },
          lat: 21.55,
          lng: 105.73,
          status: "approved",
          hasOverlap: false,
          overlapWith: [],
          createdAt: "2026-06-01T00:00:00Z",
          updatedAt: "2026-06-01T00:00:00Z",
        },
      ]),
    ),
  );
  await page.route("**/api/wallet", (r) =>
    r.fulfill(
      json({
        balance: 900000,
        txns: [
          {
            id: "t1",
            userId: "u_tu",
            type: "carbon_payout",
            amount: 900000,
            roundId: "r1",
            status: "completed",
            chainTx: null,
            note: "Chia carbon Đợt Q2/2026",
            createdAt: "2026-06-15T00:00:00Z",
          },
        ],
      }),
    ),
  );
  await page.route("**/api/approvals/pending**", (r) =>
    r.fulfill(
      json([
        {
          plot: {
            id: OVERLAP_PLOT,
            userId: "u_a",
            communeId: COMMUNE,
            name: "Lô mới ông A",
            cultivar: "Chè",
            areaHa: 0.3,
            boundary: {
              type: "Polygon",
              coordinates: [
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 0],
                ],
              ],
            },
            lat: null,
            lng: null,
            status: "pending",
            hasOverlap: true,
            overlapWith: [{ id: "p1", name: "Ông B" }],
            createdAt: "2026-07-01T00:00:00Z",
            updatedAt: "2026-07-01T00:00:00Z",
          },
          checks: { landCert: true, landCover: true, overlap: false },
        },
      ]),
    ),
  );
}

test("điều hướng 4 tab: Tổng quan → Nương → Xã → Ví", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.getByText("Carbon nương của anh · năm nay")).toBeVisible();

  const tabs = page.getByRole("navigation");
  await tabs.getByRole("link", { name: "Nương" }).click();
  await expect(page.getByText("+ Đăng ký nương mới")).toBeVisible();

  await tabs.getByRole("link", { name: "Xã" }).click();
  await expect(page.getByText("tổng carbon cả xã (ước lượng)")).toBeVisible();

  await tabs.getByRole("link", { name: "Ví" }).click();
  await expect(page.getByText("Số dư trong ví")).toBeVisible();

  await tabs.getByRole("link", { name: "Tổng quan" }).click();
  await expect(page.getByText("Carbon nương của anh · năm nay")).toBeVisible();
});

test("đăng ký nương CHẶN gửi khi thiếu upload bìa đỏ + ảnh nương", async ({ page }) => {
  await mockApi(page);
  await page.goto("/register");
  await page.getByRole("button", { name: /Gửi hồ sơ/ }).click();
  // Vẫn ở /register + hiện lỗi bắt buộc upload (RHF chặn submit).
  await expect(page).toHaveURL(/\/register/);
  await expect(page.getByText("Bắt buộc chụp bìa đỏ / sổ đỏ đất")).toBeVisible();
  await expect(page.getByText("Bắt buộc chụp ảnh nương thực tế")).toBeVisible();
});

test("bản đồ tổng hiện cờ CHỒNG LẤN (chặn duyệt)", async ({ page }) => {
  await mockApi(page);
  await page.goto("/map");
  await expect(page.getByText(/khoanh đè.*chặn duyệt/)).toBeVisible();
  await expect(page.locator("svg polygon")).toHaveCount(2);
});

test("duyệt: nút Duyệt bị KHOÁ khi lô chồng lấn", async ({ page }) => {
  await mockApi(page);
  await page.goto("/approve");
  const approveBtn = page.getByRole("button", { name: "Duyệt" });
  await expect(approveBtn).toBeVisible();
  await expect(approveBtn).toBeDisabled();
  await expect(page.getByText("Chồng lấn lô đã duyệt")).toBeVisible();
});

test("admin: tạo xã + gán/gỡ cán bộ (màn Quản trị)", async ({ page }) => {
  await mockApi(page);
  // Ghi đè /api/me → admin (đăng ký sau mockApi để thắng).
  await page.route("**/api/me", (r) =>
    r.fulfill(
      json({
        carbonTons: 0,
        walletBalance: 0,
        plotsCount: 0,
        communeId: null,
        isOfficer: false,
        isAdmin: true,
      }),
    ),
  );
  await page.route("**/api/admin/communes", (r) =>
    r.fulfill(
      json([
        {
          id: COMMUNE,
          name: "Xã Tân Cương",
          province: "Thái Nguyên",
          targetTons: 500,
          createdAt: "2026-06-01T00:00:00Z",
          officerCount: 1,
          plotCount: 3,
        },
      ]),
    ),
  );
  await page.route(`**/api/admin/communes/${COMMUNE}/officers`, (r) =>
    r.fulfill(json([{ userId: "u_officer", createdAt: "2026-06-01T00:00:00Z" }])),
  );

  await page.goto("/admin");
  // Bảng quản trị: form tạo xã + card xã + cán bộ hiện ra.
  await expect(page.getByText("➕ Tạo xã mới")).toBeVisible();
  await expect(page.getByText("Xã Tân Cương")).toBeVisible();
  await expect(page.getByText("u_officer")).toBeVisible();
  await expect(page.getByRole("button", { name: "Gán" })).toBeVisible();
});
