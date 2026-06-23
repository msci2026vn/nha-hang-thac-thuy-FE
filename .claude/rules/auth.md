---
appliesTo: "src/lib/auth-client.ts, src/features/auth/**, src/app/routes/** (guards)"
---

# Rule: Auth (Better Auth client)

**Mô hình:** session **cookie** qua Better Auth. FE KHÔNG tự quản token, KHÔNG JWT Bearer,
KHÔNG silent-refresh. Mọi request kèm `credentials:'include'`.

## DO
- Dùng `@/lib/auth-client`: `useSession()` (reactive), `signIn.email()`, `signUp.email()`,
  `signOut()`, `getSession()` (async, authoritative).
- Feature code dùng hook bọc `@/features/auth/hooks/use-current-user` thay vì gọi thẳng client.
- **Route bảo vệ:** check trong `beforeLoad` bằng `getSession()` (không phụ thuộc render React):
  ```ts
  beforeLoad: async ({ location }) => {
    const { data } = await authClient.getSession().catch(() => ({ data: null }));
    if (!data) throw redirect({ to: "/login", search: { redirect: location.href } });
  }
  ```
- `baseURL` = **gốc BE** (`env.VITE_API_URL`); Better Auth tự thêm `/api/auth`.

## DON'T
- Đừng lưu token vào localStorage / header thủ công.
- Đừng tin session là tức thời: **cookie-cache revocation window** — logout/đổi quyền có thể
  trễ tới TTL. Với hành động nhạy cảm (đổi quyền, xóa, thanh toán) → `getSession()` lại trước khi làm.

## Cạm bẫy
- Chưa auth, BE trả **401** (không phải 404) → `@/lib/api-client` tự đá `/login`.
- BE phải bật CORS allow-credentials + `trustedOrigins` = URL FE, nếu không cookie không gửi được.

Liên quan: `rules/routing.md`, `rules/data-fetching.md`, `skills/protect-route`.
