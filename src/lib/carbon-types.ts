// WHY: Kiểu response BE carbon (khớp shape đã curl-verify). Ở lib nên mọi feature
// import được (KHÔNG cross-feature import). BE bọc `{ data: ... }`; các api hook
// unwrap `.data`.

export interface GeoJsonPolygon {
  type: "Polygon";
  coordinates: number[][][];
}

export type PlotStatus = "pending" | "approved" | "rejected" | "returned";

export interface Plot {
  id: string;
  userId: string;
  communeId: string;
  name: string;
  cultivar: string | null;
  areaHa: number;
  boundary: GeoJsonPolygon;
  lat: number | null;
  lng: number | null;
  status: PlotStatus;
  hasOverlap: boolean;
  overlapWith: { id: string; name: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface EviPoint {
  month: string;
  evi: number | null;
}

export interface CarbonRecord {
  id: string;
  plotId: string;
  period: number;
  tonsCo2: number;
  ratePerHa: number;
  evi: number | null;
  eviSeries: EviPoint[];
  source: "sentinel" | "mock";
  isEstimate: boolean;
  modelVersion: string;
  explanation: { summary: string; tips: string[]; disclaimer: string } | null;
  chainTx: string | null;
  chainNetwork: string | null;
  recordHash: string | null;
  createdAt: string;
}

export interface MeSummary {
  carbonTons: number;
  walletBalance: number;
  plotsCount: number;
  communeId: string | null;
  // Xã cán bộ quản (FIX MAJOR-4). null nếu không phải officer. Trang duyệt dùng
  // field này để gọi /approvals/pending + /pool đúng scope (officer thường không
  // có nương nên communeId từ plot = null).
  officerCommuneId?: string | null;
  // Cờ vai do BE tính (role claim / bảng officer_communes / admin allowlist) — FE
  // route đúng màn theo vai mà không phải thử-lỗi endpoint.
  isOfficer?: boolean;
  isAdmin?: boolean;
}

// Xã để nông dân chọn khi đăng ký (GET /api/communes).
export interface CommuneListItem {
  id: string;
  name: string;
  province: string;
  targetTons: number;
}

// Xã trong bảng quản trị (GET /api/admin/communes) — kèm số cán bộ + nương.
export interface AdminCommune extends CommuneListItem {
  createdAt: string;
  officerCount: number;
  plotCount: number;
}

// Cán bộ gán vào 1 xã (GET /api/admin/communes/:id/officers).
export interface OfficerAssignment {
  userId: string;
  createdAt: string;
}

export interface PoolRound {
  id: string;
  communeId: string;
  name: string;
  status: "gathering" | "verifying" | "selling" | "distributed";
  totalTons: number;
  pricePerTon: number;
  totalAmount: number;
  chainTx: string | null;
  distributedAt: string | null;
  createdAt: string;
}

export interface CommuneOverview {
  commune: { id: string; name: string; province: string; targetTons: number };
  totalTons: number;
  households: number;
  plotsCount: number;
  currentRound: PoolRound | null;
}

export interface MapFeature {
  type: "Feature";
  geometry: GeoJsonPolygon;
  properties: { id: string; name: string; status: PlotStatus; hasOverlap: boolean };
}

export interface MapFeatureCollection {
  type: "FeatureCollection";
  features: MapFeature[];
}

export interface RoundWithShare extends PoolRound {
  myShare: { amount: number; tons: number } | null;
}

export interface ApprovalChecks {
  landCert: boolean;
  landCover: boolean;
  overlap: boolean;
}

export interface PendingApproval {
  plot: Plot;
  checks: ApprovalChecks;
}

export type WalletTxnType = "carbon_payout" | "withdraw";

export interface WalletTxn {
  id: string;
  userId: string;
  type: WalletTxnType;
  amount: number;
  roundId: string | null;
  status: string;
  chainTx: string | null;
  note: string | null;
  createdAt: string;
}

export interface WalletView {
  balance: number;
  txns: WalletTxn[];
}
