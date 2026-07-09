import * as Sentry from "@sentry/react";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import { CarbonHeader } from "@/components/carbon-header";
import { CarbonTabBar } from "@/components/carbon-tab-bar";
import { routeMeta } from "@/config/carbon-nav";
import type { RouterContext } from "../router";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundComponent,
});

// Khung điện thoại (mobile-first, chữ to cho nông dân) — header + tab dưới cùng.
function Shell({ pathname, children }: { pathname: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#f5f8f4] text-[#16231c] shadow-2xl">
      <CarbonHeader pathname={pathname} />
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-6">{children}</main>
      <CarbonTabBar activeTab={routeMeta(pathname).tab} />
    </div>
  );
}

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Shell pathname={pathname}>
      <Outlet />
    </Shell>
  );
}

function Centered({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[430px] space-y-3 px-6 py-16 text-center">
      <h1 className="font-bold text-2xl">{title}</h1>
      <div className="text-[#63736a] text-sm">{children}</div>
      <Link to="/" className="inline-block font-semibold text-[#1c6b4d] underline-offset-4">
        Về Tổng quan
      </Link>
    </div>
  );
}

function NotFoundComponent() {
  return <Centered title="Không tìm thấy trang">Đường dẫn không tồn tại.</Centered>;
}

function RootErrorComponent({ error }: ErrorComponentProps) {
  // React prod NUỐT lỗi routing/render sau khi boundary bắt — phải tự báo
  // Sentry ở đây, nếu không lỗi chỉ hiện fallback UI và biến mất không dấu vết.
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <Centered title="Có lỗi xảy ra">
      {import.meta.env.DEV ? error.message : "Vui lòng thử lại."}
    </Centered>
  );
}
