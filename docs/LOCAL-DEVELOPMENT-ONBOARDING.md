# Local development onboarding

## Lỗi cũ và nguyên nhân gốc

- README copy `.env.example` ở root, nhưng Vite lấy env theo app và root không có file đó.
- Fresh clone thiếu env làm `VITE_API_URL` fail validation trước khi React mount, biểu hiện như trang trắng.
- Chưa có setup một lệnh và chưa có `dev:host`; truyền `--host` sai vị trí khiến Turbo báo
  `unexpected argument --host`.
- Turbo gọi package manager từ `PATH`; pnpm global khác bản pin có thể kiểm tra/cài lại
  `node_modules` bằng version khác. Runner mới đặt Corepack shim dùng đúng pnpm 9.15.9 trước `PATH`.
- Lockfile cũ chứa dependency có advisory mức high.

## Thiết kế mới

- `scripts/setup-local.sh` kiểm tra Node/Corepack, không cài pnpm global, không ghi đè env, tạo
  `apps/web/.env.local` và `apps/carbon/.env.local`, rồi frozen install.
- `scripts/run-turbo.mjs` tạo Corepack shim tạm, chạy Turbo với package manager đã pin và dọn shim
  sau khi lệnh kết thúc.
- `dev:host` bỏ qua tầng parse argument của Turbo và truyền `--host 0.0.0.0` thẳng cho Vite web.
- `scripts/dev-local.sh` hỗ trợ `VITE_HOST`/`VITE_PORT` và dùng `--strictPort` để không âm thầm nhảy cổng.
- Hai trang HTML có nội dung khởi động hữu ích nếu env validation ngăn React mount.

## Fresh clone

```bash
git clone https://github.com/msci2026vn/mau-demo-fe-vite.git
cd mau-demo-fe-vite
./scripts/setup-local.sh
corepack pnpm dev:web
```

Mặc định: FE `http://localhost:5173`, API `http://localhost:3000`. Để nối API ở cổng khác, sửa
`VITE_API_URL` trong `apps/web/.env.local`. Không commit `.env` hoặc `.env.local`.

## Kiểm tra

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm validate
corepack pnpm --filter @repo/web run typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm audit --audit-level high
bash -n scripts/setup-local.sh scripts/dev-local.sh
```

Smoke test cần kiểm tra FE và API trả HTTP 200, HTML có app name, bundle JavaScript có đúng
`Content-Type`, không còn `%VITE_...%`, CORS cho phép origin FE, và URL asset không tồn tại trả 404
thay vì HTML. Service worker của app web được giữ nguyên ở chế độ prompt-update.

## Kết quả lần chuẩn hóa

- Frozen install dùng Corepack pnpm 9.15.9: pass, kể cả khi máy có pnpm 11 global.
- Validate 14/14 Turbo task, typecheck web trực tiếp, 34 unit test và honest production build: pass.
- Playwright: 60/60 test web và 15/15 test carbon pass trên Chromium, Firefox và WebKit.
- Dependency audit mức high: không còn vulnerability đã biết.
- Dev smoke: FE 200, React mount, title đúng, không còn placeholder/fallback, không có console error;
  health badge hiển thị `BE: OK` từ API thật.
- Integration: API health 200; CORS preflight 204 với đúng origin và credentials; MailHog 200;
  API dùng DB role `app_rt`; worker `running` và không có healthcheck HTTP giả.
- Production nginx smoke: index/bundle/service worker 200; JavaScript có đúng content type; asset thiếu
  trả 404 và không bị rewrite thành `index.html`; `nginx -t` pass.

## Xử lý lỗi phổ biến

- Corepack không ghi được thư mục Node hệ thống: dùng `corepack pnpm ...`; setup vẫn tiếp tục an toàn.
- `unexpected argument --host`: dùng `corepack pnpm dev:host` hoặc `scripts/dev-local.sh`.
- Trang giữ thông báo “Đang khởi động”: mở F12 Console và kiểm tra `apps/web/.env.local`.
- Port bận: đặt `VITE_PORT=5175`; helper dùng strict port nên báo rõ thay vì tự đổi cổng.
- Vite in `dependencies optimized`: đây là trạng thái bình thường; không nhấn `Ctrl+C` nếu muốn giữ server.
- API/network/CORS lỗi: xác nhận `curl http://localhost:3000/health`, `VITE_API_URL` và `TRUSTED_ORIGINS`
  của BE.
