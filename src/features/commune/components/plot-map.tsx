import type { MapFeature, MapFeatureCollection } from "@/lib/carbon-types";

// SVG offline-safe (khớp mockup): vẽ mọi lô theo boundary, TÔ ĐỎ lô chồng lấn.
// Không dùng Leaflet (tile cần mạng, Playwright chặn) — vẽ polygon từ GeoJSON.
const W = 340;
const H = 290;
const PAD = 16;

interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function bbox(features: MapFeature[]): Box {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const f of features) {
    for (const pos of f.geometry.coordinates[0] ?? []) {
      const x = pos[0];
      const y = pos[1];
      if (typeof x !== "number" || typeof y !== "number") continue;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 1, maxY: 1 };
  return { minX, minY, maxX, maxY };
}

function styleFor(f: MapFeature): { fill: string; stroke: string; dash?: string } {
  if (f.properties.hasOverlap)
    return { fill: "rgba(192,57,43,.4)", stroke: "#ff5a4d", dash: "5 4" };
  if (f.properties.status === "approved") return { fill: "rgba(46,158,91,.28)", stroke: "#57c98a" };
  if (f.properties.status === "pending" || f.properties.status === "returned") {
    return { fill: "rgba(183,121,31,.28)", stroke: "#f0c060", dash: "5 4" };
  }
  return { fill: "rgba(150,150,150,.25)", stroke: "#9aa89f" };
}

export function PlotMap({ fc }: { fc: MapFeatureCollection }) {
  const box = bbox(fc.features);
  const spanX = box.maxX - box.minX || 1;
  const spanY = box.maxY - box.minY || 1;
  const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const project = (x: number, y: number): [number, number] => [
    PAD + (x - box.minX) * scale,
    H - (PAD + (y - box.minY) * scale), // lật trục Y (lat tăng lên trên)
  ];
  const anyOverlap = fc.features.some((f) => f.properties.hasOverlap);

  return (
    <div>
      <p className="mb-3 text-[#63736a] text-[13.5px]">
        Tất cả lô đã đăng ký. Máy tự phát hiện chồng lấn (PostGIS/ST_Overlaps → app).
      </p>
      <div className="relative overflow-hidden rounded-[15px] border border-[#e5eae4] bg-[#24462a]">
        <span className="absolute top-2 left-2 z-10 rounded-md bg-black/55 px-2 py-1 font-mono text-[#cdeed8] text-[10px]">
          🛰 bản đồ tổng cả xã
        </span>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full"
          role="img"
          aria-label="Bản đồ lô nương"
        >
          <title>Bản đồ lô nương của xã</title>
          {fc.features.map((f) => {
            const ring = f.geometry.coordinates[0] ?? [];
            const pts = ring
              .map((p) =>
                typeof p[0] === "number" && typeof p[1] === "number" ? project(p[0], p[1]) : null,
              )
              .filter((p): p is [number, number] => p !== null);
            if (pts.length < 3) return null;
            const s = styleFor(f);
            const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
            const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
            return (
              <g key={f.properties.id}>
                <polygon
                  points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")}
                  fill={s.fill}
                  stroke={s.stroke}
                  strokeWidth={2}
                  strokeDasharray={s.dash}
                />
                {f.properties.hasOverlap ? (
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill="#fff"
                  >
                    !
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="my-3 flex justify-center gap-4 text-[#63736a] text-[12.5px]">
        <span>🟢 Đã duyệt</span>
        <span>🟡 Chờ duyệt</span>
        <span>🔴 Chồng lấn</span>
      </div>
      {anyOverlap ? (
        <div className="rounded-[13px] border border-[#f2cfcb] bg-[#fbeceb] p-3.5 text-[#a3352b] text-[14px] leading-snug">
          ⚠ Có lô <b>khoanh đè</b> lên lô đã duyệt — hệ thống <b>chặn duyệt</b> đến khi sửa ranh
          giới.
        </div>
      ) : (
        <div className="rounded-[13px] border border-[#cfe6d8] bg-[#eef6f1] p-3.5 text-[#16231c] text-[14px]">
          ✓ Không phát hiện lô nào chồng lấn.
        </div>
      )}
    </div>
  );
}
