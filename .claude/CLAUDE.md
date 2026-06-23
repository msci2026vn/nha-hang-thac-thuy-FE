# CLAUDE.md — Luật master cho FE template (React + Vite)

> FE mẫu tái dùng cho mọi dự án. Cắm thẳng vào BE template (Bun + Hono + Drizzle +
> Better Auth + Postgres + Dragonfly + BullMQ), mặc định ở `localhost:3000`.
> Đọc file này đầu mỗi phiên. Chi tiết theo path → xem `.claude/rules/`. Quy trình
> theo task → xem `.claude/skills/`.

---

## 0. CÁCH LÀM VIỆC (bắt buộc)
- **Phased, không làm tắt:** (1) scan read-only → (2) đề xuất kế hoạch → **DỪNG chờ duyệt**
  → (3) implement khi được "đồng ý/làm đi" → (4) QA gate.
- **KHÔNG tự commit, KHÔNG push, KHÔNG `git add .`.** Chỉ code, để người review. Xem
  `skills/commit-push`.
- Sau mỗi bước **phân tích nhanh**: đúng/sai, rủi ro; phân biệt **pass thật / skip / fail-env**
  (skip ≠ pass). Đừng chỉ báo "thành công".
- Khi thêm/đụng thư viện: **verify version + API qua context7 MCP** (hoặc web docs chính thức).
  Hệ sinh thái đổi nhanh — đừng code theo trí nhớ.

## 1. STACK (đã chốt — chi tiết phiên bản ở `CODE_BASE_MAP.md`)
React 19 · Vite 8 · TS 6 (strict, `verbatimModuleSyntax`) · pnpm 9 · TanStack Router
(file-based) · TanStack Query v5 · Zustand v5 · Tailwind v4 (CSS-first OKLCH) + shadcn/ui
(new-york) · React Hook Form + Zod v4 · Better Auth client · `@microsoft/fetch-event-source`
· Hono RPC (optional) · Biome 2 · Vitest 4 + RTL + Playwright.

> ⚠️ pnpm 10+ cần Node ≥ 22.13. Template pin **pnpm 9** (chạy Node ≥ 20.19). Vite 8 cần
> Node ≥ 20.19.

## 2. KIẾN TRÚC (feature-based / Bulletproof React) — xem `rules/module-boundary.md`
```
src/
  app/         providers, router, routes/ (file-based), layout — TẦNG COMPOSE
  features/    mỗi feature TỰ CHỨA: api/ components/ hooks/ stores/ schemas/ types/
  components/  ui/ (shadcn) + design system dùng chung
  lib/         api-client, auth-client, query-client, rpc, sse, env, utils
  stores/      global UI state (zustand)
  config/      hằng số app
```
- **CẤM cross-feature import** (feature A ⇏ feature B). Compose ở `app/`. Enforce bằng
  `scripts/check-boundaries.ts` (chạy trong `pnpm validate`).
- **KHÔNG barrel file lớn** (phá tree-shaking). Import trực tiếp.
- Alias `@/*` → `src/*`.

## 3. KHỚP CONTRACT BE — xem `rules/auth.md`, `rules/data-fetching.md`
- **Auth = Better Auth client SDK** (`@/lib/auth-client`), session **cookie**, mọi request
  `credentials:'include'`. Lưu ý **cookie-cache revocation window** → route nhạy phải re-check
  session (`getSession`).
- **Lỗi chuẩn:** chưa auth → **401** (interceptor đá `/login`); quá tải → **503 + `Retry-After`**
  → backoff (`@/lib/api-client`). Không spam retry.
- **SSE:** `GET /api/events`, kênh `sse:user:{id}`, **at-most-once** (event có thể mất). Dùng
  `@/lib/sse` `useServerEvents` → reconnect + **refetch bù** (invalidate query). Heartbeat ~20s.
- **Health:** `GET /health` kỳ vọng `{"ok":true}` (`features/health`).
- **Type-sync:** ưu tiên Hono RPC (`@/lib/rpc`, hiện là scaffold — gắn `AppType` khi có BE);
  fallback Orval/OpenAPI. Mọi env qua `@/lib/env` (`VITE_API_URL`...).
- **Nhắc:** BE phải bật **CORS allow-credentials + origin = URL FE** (vd `http://localhost:5173`).

## 4. LUẬT CODE (§8 — enforce được)
- File **≤ 300 dòng** (component **≤ 200**). Vượt → tách.
- **NO `any`, NO `@ts-ignore`.** Mọi input/form/search-param validate bằng **Zod**.
- Env qua **`@/lib/env`** (Zod), prefix `VITE_`. **KHÔNG hardcode URL, KHÔNG commit `.env`.**
- **NO cross-feature import** · **NO barrel file lớn**.
- Component logic phức tạp → có test (Vitest/RTL).
- **`pnpm validate` = typecheck + biome + boundaries, phải EXIT 0** trước khi coi là xong.

## 5. LỆNH
`pnpm dev` · `pnpm build` · `pnpm validate` · `pnpm test` · `pnpm lint` / `pnpm format` ·
`pnpm generate:routes` (sinh `routeTree.gen.ts`).

## 6. TỰ ĐỘNG HÓA (`.claude/hooks/`, cấu hình ở `settings.json`)
- **post-edit** → Biome format file vừa sửa.
- **pre-commit-validate** → chặn `git commit` nếu `pnpm validate` fail.
- **session-start** → nạp `CODE_BASE_MAP.md` vào context.

## 7. KHI THÊM TÍNH NĂNG
Dùng `skills/` (new-feature, new-route, protect-route, connect-api, consume-sse, new-form,
new-component, add-store, add-i18n, commit-push). **Cập nhật `CODE_BASE_MAP.md`** sau mỗi
feature; log bug/nợ vào `ERRORS.md`.
