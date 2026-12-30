import type { Category } from '../types';
import { getIcon } from '../lib/icons';
import { blueShades, ICON_ACCENT } from '../lib/colors';

interface CategoryBreakdownProps {
  categories: Category[];
}

function fmt(n: number) {
  return Math.round(Math.abs(n)).toLocaleString('en-IN');
}

// Builds an SVG arc path for a ring segment between two angles (degrees, 0 = top).
function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const toRad = (d: number) => ((d - 90) * Math.PI) / 180;
  const start = { x: cx + r * Math.cos(toRad(startDeg)), y: cy + r * Math.sin(toRad(startDeg)) };
  const end = { x: cx + r * Math.cos(toRad(endDeg)), y: cy + r * Math.sin(toRad(endDeg)) };
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function CategoryBreakdown({ categories }: CategoryBreakdownProps) {
  const withBudget = categories.filter((c) => c.allocated > 0);
  const total = withBudget.reduce((sum, c) => sum + c.allocated, 0);

  if (total === 0) {
    return (
      <div className="sheet rounded-2xl p-6 mb-6 flex items-center gap-5">
        <div className="w-24 h-24 rounded-full border-[10px] border-cream-dim shrink-0" />
        <div>
          <h3 className="font-display font-semibold text-xl text-ink mb-1">How your budget is split</h3>
          <p className="text-sm text-ink-soft">
            Add an envelope with a budget and this fills in with how your income is divided.
          </p>
        </div>
      </div>
    );
  }

  const sorted = [...withBudget].sort((a, b) => b.allocated - a.allocated);
  const top = sorted[0];
  const topPct = Math.round((top.allocated / total) * 100);
  const TopIcon = getIcon(top.icon);

  // Rank-based blue shade: biggest share gets the darkest navy, smallest the lightest.
  const shades = blueShades(sorted.length);
  const shadeById = new Map(sorted.map((c, i) => [c.id, shades[i]]));

  const gapDeg = withBudget.length > 1 ? 3 : 0;
  let cursor = 0;
  const segments = withBudget.map((c) => {
    const sweep = (c.allocated / total) * (360 - gapDeg * withBudget.length);
    const start = cursor;
    const end = cursor + sweep;
    cursor = end + gapDeg;
    const mid = (start + end) / 2;
    const pct = Math.round((c.allocated / total) * 100);
    const isTop = c.id === top.id;
    return { ...c, start, end, mid, pct, isTop, shade: shadeById.get(c.id)! };
  });

  const R = 62;
  const STROKE = 30;
  const CX = 100;
  const CY = 100;
  const toRad = (d: number) => ((d - 90) * Math.PI) / 180;
  const dirOf = (deg: number) => ({ x: Math.cos(toRad(deg)), y: Math.sin(toRad(deg)) });

  return (
    <div className="sheet rounded-2xl p-6 mb-6">
      <h3 className="font-display font-semibold text-xl text-ink mb-4">How your budget is split</h3>
      <div className="flex flex-col sm:flex-row items-center gap-8">
        <svg viewBox="0 0 200 200" className="w-52 h-52 shrink-0 overflow-visible">
          {segments.map((s) => {
            const dir = dirOf(s.mid);
            const labelR = R + STROKE / 2 + 24;
            const lx = CX + dir.x * labelR;
            const ly = CY + dir.y * labelR;
            const labelText = `${s.pct}%`;
            const labelW = 18 + labelText.length * 8;
            return (
              <g key={s.id}>
                <path
                  d={arcPath(CX, CY, R, s.start, s.end)}
                  stroke={s.shade}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  fill="none"
                />
                <g transform={`translate(${lx - labelW / 2} ${ly - 11})`}>
                  <rect
                    width={labelW}
                    height={22}
                    rx={11}
                    fill={s.isTop ? '#192853' : 'white'}
                    stroke={s.isTop ? 'none' : s.shade}
                    strokeWidth={1.5}
                    opacity={s.isTop ? 1 : 0.95}
                  />
                  <text
                    x={labelW / 2}
                    y={15}
                    textAnchor="middle"
                    style={{ fontSize: 12, fontFamily: 'DM Mono, monospace', fontWeight: 500 }}
                    fill={s.isTop ? '#EFF8FF' : '#192853'}
                  >
                    {labelText}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        <div className="flex-1 w-full space-y-2">
          <p className="text-sm text-ink-soft mb-3">
            <span className="text-ink font-medium">
              <TopIcon size={14} color={ICON_ACCENT} className="inline-block align-middle mb-0.5 mr-1" />
              {top.name}
            </span>{' '}
            takes the biggest share of your budget,{' '}
            <span className="font-mono text-ink">{topPct}%</span> of your total allocation.
          </p>
          <div className="space-y-1.5">
            {sorted.map((c) => {
              const RowIcon = getIcon(c.icon);
              return (
                <div key={c.id} className="flex items-center gap-2.5 text-sm">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: shadeById.get(c.id) }}
                  />
                  <RowIcon size={14} color={ICON_ACCENT} className="shrink-0" />
                  <span className="text-ink-soft flex-1 truncate">{c.name}</span>
                  <span className="font-mono text-ink text-xs">₹{fmt(c.allocated)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
