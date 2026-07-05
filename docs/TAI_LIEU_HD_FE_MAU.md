# TÀI LIỆU FE MẪU — `mau-demo-fe-vite` (React 19 + Vite)

> **Tài liệu này dành cho Claude đọc** trước khi làm việc trên bất kỳ dự án nào sinh ra từ template này. Mục đích: hiểu kiến trúc + các quyết định đã chốt + luật code, để áp dụng/mở rộng **đúng ngay từ đầu**, không phá vỡ thiết kế.
> Repo gốc: `github.com/msci2026vn/mau-demo-fe-vite` (nhánh `main`). Đi kèm **BE template** (Bun + Hono + Better Auth + Drizzle + Postgres + Dragonfly + BullMQ).

---

## 1. TÓM TẮT — đây là gì
Template FE **production-ready, "copy-là-chạy"**, kiến trúc **feature-based (Bulletproof React)**, type chặt, có test + CI + bảo mật + i18n + nginx/CSP. Mọi dự án mới (web app/SaaS/dashboard/internal tool) **degit về → đổi danh tính → nối BE → chạy**.

Đã qua **2 vòng audit nghiêm** (security, bug, type, boundaries, portability). Trạng thái: khung hoàn chỉnh & sạch; chỉ còn 1 việc treo là **xác nhận CI xanh thật trên GitHub Actions** (E2E firefox/webkit — xem §15).

---

## 2. STACK & VERSION

| Layer | Lựa chọn | Ghi chú |
|---|---|---|
| Core | React 19 + Vite + TypeScript strict | SPA, không SSR |
| Package manager | **pnpm 9.15.9** (pin qua `packageManager`) | chạy Node **20 & 22** |
| Routing | **TanStack Router** (file-based, type-safe) | search param validate Zod |
| Server state | **TanStack Query v5** | query key factory / `queryOptions` |
| Client state | **Zustand** | chỉ global UI (theme…) |
| Styling | **Tailwind v4** + **shadcn/ui** | sở hữu code component |
| Form | **React Hook Form + Zod** | Zod messages qua factory `makeLoginSchema(t)` |
| Auth (client) | **Better Auth client SDK** (`better-auth/react`) | **session cookie, KHÔNG JWT tự chế** |
| API type-sync | **Hono RPC** (`hc<AppType>`) — scaffold sẵn ở `lib/rpc.ts` | gắn `AppType` khi nối BE thật |
| HTTP ngoài auth | fetch wrapper `lib/api-client.ts` | `credentials:'include'` + interceptor |
| SSE | `@microsoft/fetch-event-source` | gửi cookie + Last-Event-ID |
| i18n | **i18next + react-i18next** + `i18next-resources-to-backend` | lazy namespace, `t()` type-safe |
| Test | **Vitest + RTL** (unit) · **Playwright** (e2e) | |
| Lint/format | **Biome** (khớp BE) + `scripts/check-boundaries.ts` | |
| Deploy | **nginx** (`deploy/nginx.conf`) + security headers + CSP | |
| CI | **GitHub Actions** matrix Node 20/22 + e2e 3 browser | |

---

## 3. CẤU TRÚC THƯ MỤC
```
mau-demo-fe-vite/
├── .claude/                 # "bộ não" cho Claude Code (§9)
├── .github/workflows/ci.yml # CI: validate+test+build (matrix 20/22) + e2e 3 browser
├── deploy/nginx.conf        # SPA serve + security headers + CSP (hash cho inline script)
├── e2e/                     # Playwright: smoke.spec.ts (6) + auth.spec.ts (3, mock auth)
├── scripts/check-boundaries.ts  # chặn cross-feature import (resolve path tuyệt đối)
├── public/
├── index.html               # <title>%VITE_APP_NAME%</title> + inline FOUC script (CSP-hashed)
├── playwright.config.ts     # 3 project: chromium/firefox/webkit; webServer = build+preview
├── biome.json · vite.config.ts · tsconfig*.json · package.json · .env.example
└── src/
    ├── app/
    │   ├── routes/          # TanStack Router file routes (__root, index, login, dashboard)
    │   ├── provider.tsx     # QueryClientProvider + theme + i18n init
    │   └── router.tsx
    ├── features/
    │   ├── auth/            # ⭐ THẬT — giữ lại (login-form, user-menu, schemas)
    │   ├── health/          # 🧪 DEMO — xóa được (health-badge)
    │   └── dashboard/       # 🧪 DEMO — xóa được (events-feed, summary-card)
    ├── components/
    │   ├── ui/              # shadcn/ui (7 component)
    │   ├── language-switcher.tsx
    │   └── theme-toggle.tsx
    ├── lib/
    │   ├── env.ts           # validate import.meta.env bằng Zod (nguồn env duy nhất)
    │   ├── api-client.ts     # fetch + credentials:'include' + 401→login / 503→backoff; export notifyUnauthorized()
    │   ├── auth-client.ts    # Better Auth createAuthClient
    │   ├── query-client.ts
    │   ├── sse.ts           # useServerEvents + nextBackoff() + isFatalStatus()
    │   ├── rpc.ts           # Hono RPC scaffold (gắn AppType khi có BE)
    │   ├── i18n.ts          # init + lazy namespace (eager `common`)
    │   └── utils.ts
    ├── stores/theme-store.ts   # THEME_KEY="ui-theme" (generic, copy khỏi đổi)
    ├── config/site.ts          # APP_NAME (từ env) · description · defaultLocale
    ├── types/i18next.d.ts      # augment t() type-safe từ I18nResources
    ├── locales/{vi,en}/{common,auth,dashboard,errors}.json
    └── test/setup.ts           # preload i18n cho test tất định
```

---

## 4. QUYẾT ĐỊNH KIẾN TRÚC ĐÃ CHỐT — Claude KHÔNG được phá

1. **Auth = Better Auth client + session cookie.** KHÔNG tự code JWT Bearer/refresh token. Mọi request gửi `credentials:'include'`. "Hết phiên → /login" đi qua **một nguồn duy nhất** `notifyUnauthorized()` (interceptor + SSE dùng chung).
2. **Tách server state vs client state.** Server state → TanStack Query. Client UI state → Zustand. **KHÔNG copy data từ Query sang useState/Zustand/Context** (2 nguồn sự thật → render thừa, cache lệch).
3. **Biên giới feature cứng.** Feature KHÔNG import chéo feature khác (kể cả import tương đối `../../other-feature`). Compose ở tầng `app/`. `scripts/check-boundaries.ts` enforce (resolve path tuyệt đối, không chỉ bắt alias) — chạy trong `pnpm validate`.
4. **KHÔNG barrel file lớn** (`index.ts` re-export hàng loạt) → hại tree-shaking + chậm HMR. Import trực tiếp.
5. **SSE bền:** `fetchEventSource` + reconnect backoff (`nextBackoff`: expo + jitter, cap 30s, reset khi `onopen`); **401/403 = fatal** → abort + `notifyUnauthorized()` + dừng retry; 5xx/network = retriable. AbortController cleanup trong `useEffect` (StrictMode-safe). SSE là **at-most-once** → reconnect phải **refetch bù** (invalidate Query).
6. **i18n lazy + eager `common`.** Namespace `common` (nav/layout/error) eager để không nháy UI chung; `auth`/`dashboard`/`errors` lazy theo route. `t()` **type-safe** (augment từ `I18nResources`). Zod message qua factory nhận `t`.
7. **Type chặt:** `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` đều BẬT. **Cấm `any`/`@ts-ignore`/`as any`/non-null `!` bừa.** Code mới phải pass, không nới để né.
8. **CSP hash cho inline script.** Inline FOUC script (chống nháy theme) trong `index.html` được CSP `script-src` cho phép qua **hash sha256** (KHÔNG `'unsafe-inline'`). **Đổi nội dung inline script ⇒ phải regenerate hash** trong `deploy/nginx.conf`.

---

## 5. KẾT NỐI BACKEND (contract) — để "chạy thật"

| BE | FE |
|---|---|
| `/api/auth/*` (Better Auth) | `lib/auth-client.ts` → `useSession`/`signIn`/`signOut` |
| Session **cookie** | mọi request `credentials:'include'` |
| `GET /api/events` SSE, kênh `sse:user:{id}`, **at-most-once** | `lib/sse.ts` reconnect + **refetch bù** |
| Chưa auth → **401** (không 404) | interceptor → `/login` |
| Quá tải → **503 + `Retry-After`** | interceptor backoff theo `Retry-After` |
| `GET /health` → `{ok:true}` | health badge (demo) |
| Input validate **Zod** | share schema / Hono RPC type |

**BE BẮT BUỘC cấu hình để FE chạy cross-origin:** bật **CORS `allow-credentials` + `trustedOrigins` = origin FE** (vd `http://localhost:5173`); SSE set cookie + `Last-Event-ID`.
**Type-sync:** gắn `AppType` của BE (Hono) vào `lib/rpc.ts` → có `hc<AppType>` type end-to-end. Trước khi gắn, `api-client.ts` (fetch) vẫn chạy độc lập.

---

## 6. DANH TÍNH DỰ ÁN — đổi khi copy (gom 1 nguồn)
- **`VITE_APP_NAME`** (trong `.env`) drive **cả UI lẫn `<title>`** (qua `%VITE_APP_NAME%` Vite thay lúc build). Đổi 1 biến = đổi tên cả app.
- **`src/config/site.ts`**: description, `defaultLocale` (→ i18n `fallbackLng`).
- **Theme key = `ui-theme`** (generic) → copy **KHÔNG cần đổi**.
- Cần đổi tay khi copy: `package.json` `name`, **CI badge repo** trong README, `.env` (`VITE_APP_NAME` + `VITE_API_URL`).

---

## 7. LUẬT CODE (conventions — áp dụng mọi lúc)
- File **≤ 300 dòng** (component **≤ 200**). Vượt → tách.
- **Không `any`/`@ts-ignore`/`as any`/non-null `!` bừa.** Input/search-param/form/locale-key đều typed/validate Zod.
- Mọi env đọc qua **`lib/env.ts`** (Zod), prefix `VITE_`. **Không hardcode, không commit `.env`.** **Secret KHÔNG được mang prefix `VITE_`** (sẽ lọt vào bundle client).
- **Không cross-feature import. Không barrel lớn.**
- Logic phức tạp → có test. Format/lint bằng **Biome**.
- `pnpm validate` = `tsr generate` (routeTree) → typecheck → biome → boundaries; phải **EXIT 0**.

---

## 8. QUY TRÌNH THÊM TÍNH NĂNG MỚI (Claude làm theo)
**Phased workflow — KHÔNG làm tắt, KHÔNG auto-commit:**
1. **Scan** read-only hiểu hiện trạng.
2. **Propose** kế hoạch + file sẽ tạo → **DỪNG chờ duyệt**.
3. **Implement** sau khi được "đồng ý".
4. **QA gate**: `pnpm validate` + test + build xanh; phân biệt **pass thật / skip / fail-env** (skip ≠ pass).
5. Chờ lệnh "commit" mới commit (stage có kiểm soát, message conventional, không kèm secret).

**Pattern feature mới** (`src/features/<tên>/`): `api/` (query options / rpc call) · `components/` · `hooks/` · `stores/` (zustand cục bộ nếu cần) · `types/`. Tự chứa, không import feature khác. Route đặt ở `src/app/routes/`, compose feature ở tầng app.

Trỏ các skill trong `.claude/skills/`: `new-feature`, `new-route`, `protect-route`, `connect-api`, `consume-sse`, `new-form`, `new-component`, `add-i18n`, `add-store`, `commit-push`.

---

## 9. BỘ `.claude/` (đồng bộ cách làm việc, mirror BE)
- **`CLAUDE.md`** — luật master (tóm §4, §5, §7, §8). Phased + không auto-commit.
- **`CODE_BASE_MAP.md`** — bản đồ file, cập nhật sau mỗi feature.
- **`ERRORS.md`** — bug log + known-issue đang mở.
- **`settings.json`** (+ `settings.local.json` sạch, không path tuyệt đối).
- **`hooks/`**: `post-edit` (Biome format) · `pre-commit-validate` (chặn commit nếu validate fail) · `session-start` (inject CODE_BASE_MAP).
- **`rules/`** (auto-load theo path): `auth` · `data-fetching` · `routing` · `module-boundary` · `styling` · `forms`.
- **`skills/`**: 10 skill quy trình (xem §8).

---

## 10. TESTING
- **Unit (Vitest + RTL): 20 test / 5 file** — `cn` util, login schema, HealthBadge render, **`api-client`** (401→handler, 503→backoff `Retry-After`, 4xx→no retry, network error), **`sse`** (`nextBackoff` band+cap, `isFatalStatus`, 1 live-connection StrictMode + abort).
- **E2E (Playwright): 9 test × 3 browser** (chromium/firefox/webkit) — smoke (load, navigate, protected→login, theme+FOUC reload, health "mất kết nối", đổi vi⇄en) + auth (**mock Better Auth qua `page.route`**: login redirect, **chống open-redirect** `?redirect=//evil`). **Chạy được KHÔNG cần BE.** `webServer` tự `build && preview`.
- Lệnh: `pnpm test` (unit) · `pnpm test:e2e` (cần browser cài: `playwright install --with-deps`).

---

## 11. CI/CD (`.github/workflows/ci.yml`)
- Trigger push/PR lên `main`. `concurrency` cancel-in-progress.
- Job **validate-test-build** — **matrix Node [20, 22]**: `pnpm/action-setup` (pnpm khớp `packageManager`) → `install --frozen-lockfile` → `cp .env.example .env` → validate → test → build.
- Job **e2e** — `playwright install --with-deps chromium firefox webkit` → `playwright test`; upload report khi fail.
- ⚠️ `routeTree.gen.ts` bị gitignore (auto-gen) → `validate`/CI **tự `tsr generate` trước typecheck** (nếu thiếu bước này clone sạch sẽ đỏ).

---

## 12. DEPLOY (`deploy/nginx.conf`)
- SPA: `try_files … /index.html`; gzip; cache asset hash 1y; `/healthz`; chặn dotfiles.
- Security headers: `X-Content-Type-Options: nosniff` · `Referrer-Policy` · `X-Frame-Options: DENY` (+ CSP `frame-ancestors 'none'`) · `Permissions-Policy` · HSTS (chỉ bật khi có HTTPS).
- **CSP:** `connect-src 'self' <VITE_API_URL>` (**phải đổi → origin BE thật**, cần cho fetch + SSE); `script-src 'self' 'sha256-…'` (hash của inline FOUC script — **đổi script ⇒ regenerate**); `style-src 'unsafe-inline'` (do React inline style + sonner; tradeoff đã biết).
- Mẹo nginx đã áp: dùng `expires` (không `add_header`) cho cache để **không reset** kế thừa security headers khai ở server-level.

---

## 13. CÁCH DÙNG LÀM TEMPLATE ("copy là chạy")
```bash
npx degit msci2026vn/mau-demo-fe-vite my-app   # lấy code, KHÔNG kèm git history
cd my-app
pnpm install
cp .env.example .env          # sửa VITE_APP_NAME + VITE_API_URL
# đổi: package.json name, CI badge repo trong README (checklist trong README)
pnpm dev
```
- **Xóa demo** (nếu không cần): theo mục "Gỡ demo" trong README — xóa `features/health`, `features/dashboard`, route `dashboard`, badge/CTA trên home. Đã verify build/validate/boundaries vẫn xanh sau khi gỡ.
- **Giữ lại**: `features/auth`, toàn bộ `lib/`, `app/` setup, `components/ui`, i18n, `.claude`.
- **Nối BE thật**: set `VITE_API_URL`; BE bật CORS allow-credentials + trustedOrigins; gắn `AppType` vào `lib/rpc.ts`.

---

## 14. PITFALL ĐÃ XỬ LÝ (đừng tái phạm — hiểu vì sao code như vậy)
- **Boundary giả:** checker cũ chỉ bắt import alias → đã sửa bắt cả import tương đối (resolve path tuyệt đối).
- **Open-redirect:** `?redirect=` được sanitize trong `validateSearch` (chỉ nhận internal path, chặn `//`, `https://`).
- **SSE updater impure:** không tăng `seq` trong updater của `setState` (StrictMode double-invoke) → tăng trong handler.
- **SSE clean-close:** server đóng sạch cũng phải reconnect (throw trong `onclose`), trừ khi fatal.
- **FOUC dark-mode:** set class `dark` bằng inline script trước paint (không phải trong `useEffect`).
- **CSP `add_header` inheritance:** `add_header` trong `location` xóa header từ `server` → dùng `expires` cho cache.
- **Barrel files** phá tree-shaking → cấm barrel lớn.
- **Env leak:** secret không bao giờ mang prefix `VITE_`.
- **i18n flaky khi lazy:** eager `common` + preload trong test; E2E chờ text (không match key thô).

---

## 15. KNOWN ISSUES / việc còn lại
- **E2E firefox/webkit CHƯA xác minh thật** (sandbox local thiếu lib trình duyệt + không sudo; `gh` chưa auth) → **phải mở GitHub Actions xác nhận run xanh** (đặc biệt job e2e). Đây là việc duy nhất chặn tuyên bố "hoàn chỉnh". Ghi ở `ERRORS.md` KI-1/KI-2.
- **Lazy i18n** hiện chỉ giảm bundle không đáng kể (ít key) — giá trị thật khi scale nhiều ngôn ngữ. Cơ chế đã đúng.
- **CI badge** đổi repo khi copy sang dự án mới.

---

## 16. CHEAT SHEET
```bash
pnpm install         # cài (frozen-lockfile trong CI)
pnpm dev             # dev server (Vite)
pnpm validate        # tsr generate → typecheck → biome → boundaries (phải exit 0)
pnpm test            # unit (Vitest)
pnpm test:e2e        # E2E (Playwright, cần browser)
pnpm build           # production build (sourcemap off)
```
**Quy tắc vàng cho Claude:** phased (scan→propose→approve→implement→QA), không auto-commit, không phá §4, giữ §7. Khi nghi ngờ API/version → verify qua context7 hoặc đọc source lib đã cài, **không phán theo trí nhớ**.
