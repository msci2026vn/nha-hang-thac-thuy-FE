---
appliesTo: "src/features/**/components/*form*.tsx, src/features/**/schemas/**"
---

# Rule: Forms (React Hook Form + Zod v4 + shadcn Form)

## Cấu trúc
- **Schema Zod** ở `<feature>/schemas/<name>-schema.ts`, export cả type:
  ```ts
  export const loginSchema = z.object({
    email: z.email({ error: "Email không hợp lệ" }),
    password: z.string().min(8, { error: "Mật khẩu tối thiểu 8 ký tự" }),
  });
  export type LoginInput = z.infer<typeof loginSchema>;
  ```
- **Form** = RHF + `zodResolver` (từ `@hookform/resolvers/zod`) + shadcn `Form` components:
  ```ts
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: {...} });
  ```
  Bọc `<Form {...form}>` → `<FormField ... render={({ field }) => <FormItem><FormControl><Input {...field}/>…`.

## DO
- Validate MỌI input bằng Zod (Zod v4: dùng top-level `z.email()`, `z.url()`; tùy chỉnh lỗi `{ error }`).
- Submit qua handler async, hiển thị lỗi bằng `toast` (sonner). Disable nút khi đang gửi.
- Mẫu tham chiếu: `src/features/auth/components/login-form.tsx`.

## DON'T
- Đừng dùng `any` cho values — luôn `useForm<T>()` từ `z.infer`.
- Đừng validate thủ công rải rác — một schema là nguồn sự thật.

Liên quan: `skills/new-form`, `rules/data-fetching.md` (gửi form lên API).
