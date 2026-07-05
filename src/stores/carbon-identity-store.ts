import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setAuthHeader } from "@/lib/api-client";

/**
 * Global UI state (§3): danh tính CDHC app đang đóng vai. Ở dev dùng token
 * `dev:<userId>[:role]` (BE middlewares/carbon-auth). CDHC thật thì bỏ store này,
 * dựa vào cookie Better Auth. 3 vai để test đủ luồng:
 *   - farmer : nông dân (đăng ký nương, xem carbon, ví).
 *   - officer: cán bộ xã (duyệt hồ sơ, mở/chia đợt) — mở màn Duyệt (role guard BE).
 *   - admin  : quản trị (tạo xã, gán cán bộ↔xã) — mở màn Quản trị (/admin).
 */
export type CarbonRole = "farmer" | "officer" | "admin";

export interface CarbonIdentity {
  role: CarbonRole;
  userId: string;
  token: string;
  label: string;
  isOfficer: boolean;
  isAdmin: boolean;
}

export const CARBON_IDENTITIES: Record<CarbonRole, CarbonIdentity> = {
  farmer: {
    role: "farmer",
    userId: "u_tu",
    token: "dev:u_tu",
    label: "Anh Tú · nông dân",
    isOfficer: false,
    isAdmin: false,
  },
  officer: {
    role: "officer",
    userId: "u_officer",
    token: "dev:u_officer:commune_officer",
    label: "Cán bộ xã Tân Cương",
    isOfficer: true,
    isAdmin: false,
  },
  admin: {
    role: "admin",
    userId: "u_admin",
    token: "dev:u_admin:admin",
    label: "Quản trị viên",
    isOfficer: false,
    isAdmin: true,
  },
};

// Vòng chuyển vai khi bấm công tắc: farmer → officer → admin → farmer.
export const NEXT_ROLE: Record<CarbonRole, CarbonRole> = {
  farmer: "officer",
  officer: "admin",
  admin: "farmer",
};

interface IdentityState {
  role: CarbonRole;
  setRole: (role: CarbonRole) => void;
}

export const useIdentityStore = create<IdentityState>()(
  persist((set) => ({ role: "farmer", setRole: (role) => set({ role }) }), {
    name: "carbon-identity",
  }),
);

/** Reactive current identity (userId + token + cờ vai). */
export function useIdentity(): CarbonIdentity {
  const role = useIdentityStore((s) => s.role);
  return CARBON_IDENTITIES[role];
}

// Keep api-client's Authorization header in sync with the persisted identity —
// set immediately + on every switch, so every request carries the right token.
setAuthHeader(CARBON_IDENTITIES[useIdentityStore.getState().role].token);
useIdentityStore.subscribe((s) => setAuthHeader(CARBON_IDENTITIES[s.role].token));
