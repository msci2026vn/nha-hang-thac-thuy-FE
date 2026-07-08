// WHY: 1 nơi khai báo 4 tab + tiêu đề/quan hệ tab của từng route (khớp mockup:
// Tổng quan / Nương / Xã / Ví + các màn drill có nút back).

export type CarbonTab = "home" | "plots" | "commune" | "wallet";

export interface RouteMeta {
  title: string;
  tab: CarbonTab;
  drill: boolean; // true = màn con (hiện nút back, ẩn switcher)
}

export function routeMeta(pathname: string): RouteMeta {
  if (pathname.startsWith("/register"))
    return { title: "Đăng ký nương", tab: "plots", drill: true };
  if (pathname.startsWith("/plot/")) return { title: "Chi tiết nương", tab: "plots", drill: true };
  if (pathname.startsWith("/plots")) return { title: "Nương của tôi", tab: "plots", drill: false };
  if (pathname.startsWith("/map"))
    return { title: "Bản đồ tổng cả xã", tab: "commune", drill: true };
  if (pathname.startsWith("/approve")) return { title: "Duyệt hồ sơ", tab: "commune", drill: true };
  if (pathname.startsWith("/commune"))
    return { title: "Xã Tân Cương", tab: "commune", drill: false };
  if (pathname.startsWith("/wallet")) return { title: "Ví của tôi", tab: "wallet", drill: false };
  // Quản trị: màn drill từ Tổng quan (nút back), thuộc tab home.
  if (pathname.startsWith("/admin"))
    return { title: "Quản trị xã & cán bộ", tab: "home", drill: true };
  return { title: "CDHC Carbon", tab: "home", drill: false };
}

export const CARBON_TABS: { tab: CarbonTab; to: string; icon: string; label: string }[] = [
  { tab: "home", to: "/", icon: "🏠", label: "Tổng quan" },
  { tab: "plots", to: "/plots", icon: "🌿", label: "Nương" },
  { tab: "commune", to: "/commune", icon: "👥", label: "Xã" },
  { tab: "wallet", to: "/wallet", icon: "💰", label: "Ví" },
];
