import type { EviPoint } from "@/lib/carbon-types";

/** Biểu đồ EVI (độ xanh vệ tinh) theo tháng — SVG, offline-safe, không cần lib. */
export function CarbonChart({ series }: { series: EviPoint[] }) {
  const pts = series.filter((p): p is EviPoint & { evi: number } => typeof p.evi === "number");
  if (pts.length === 0) {
    return <div className="text-[#63736a] text-[13px]">Chưa đủ ảnh vệ tinh sạch để vẽ.</div>;
  }
  const W = 340;
  const H = 110;
  const n = pts.length;
  const max = Math.max(...pts.map((p) => p.evi), 0.7);
  const bw = Math.min(26, (W - 12) / n - 5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="EVI theo tháng">
      {pts.map((p, i) => {
        const x = 6 + i * ((W - 12) / n);
        const h = (p.evi / max) * (H - 30);
        const y = H - 22 - h;
        return (
          <g key={p.month}>
            <rect
              x={x}
              y={y}
              width={bw}
              height={h}
              rx={5}
              fill={i === n - 1 ? "#0f7d6a" : "#7cc9b8"}
            />
            <text x={x + bw / 2} y={H - 6} textAnchor="middle" fontSize="9" fill="#8a978d">
              {p.month.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
