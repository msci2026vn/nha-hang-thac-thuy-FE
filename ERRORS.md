# ERRORS.md — known issues / tradeoffs

> Nợ kỹ thuật & điểm cần biết. Không chặn push; ghi để minh bạch.

## Known issues

### KI-1 — CI chưa xác nhận xanh headless (cần soi trên GitHub Actions)
`gh` CLI có nhưng **chưa auth** trong môi trường dev (không có token) → không `gh run` được.
CI (matrix Node 20/22: validate+test+build; job e2e **3 browser** chromium/firefox/webkit) phải
**mở GitHub Actions xác nhận**. Local đã: `validate`+`test`+`build`+`dev` xanh; E2E xem KI-2.

### KI-2 — E2E firefox/webkit chỉ verify được trên CI (sandbox fail-env)
Máy dev/WSL thiếu system libs của browser (`libnspr4.so`…) và không có `sudo` cho
`playwright install --with-deps` → **không chạy E2E local**. webServer (build+preview) chạy OK;
fail chỉ ở launch browser. Specs dùng locator auto-wait (`toBeVisible`/`toHaveURL`), không
`waitForTimeout`. **Job e2e trên CI là lần xác minh thật firefox/webkit.**

### KI-3 — Build warning `[INEFFECTIVE_DYNAMIC_IMPORT]` cho `common.json` (kỳ vọng)
`common` cố ý **eager** (static import vào entry, chống nháy UI chung) trong khi backend
dynamic-import glob cũng khớp `common.json`. Vite giữ `common` ở entry → đúng ý đồ. Vô hại.

### KI-4 — E2E `auth.spec.ts` phụ thuộc route demo `/dashboard`
Test đăng nhập điều hướng tới `/dashboard` (demo, route bảo vệ duy nhất). Khi **gỡ demo** phải
xoá/trỏ lại `auth.spec.ts` (đã ghi trong README "Gỡ demo"). Khung auth thật thì độc lập demo.
