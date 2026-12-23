import React, { useState } from 'react';
import { formatINR, formatINRCompact } from '../../core/utils/formatters';

interface SalesDatum {
  month: string;
  sales: number;
  collected: number;
  leads: number;
  converted: number;
}

export const SalesPerformanceChart: React.FC<{ data: SalesDatum[] }> = ({ data }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => Math.max(d.sales, d.collected)), 100000) * 1.12;
  const chartHeight = 190;
  const chartWidth = 520;
  const padLeft = 48;
  const padBottom = 28;
  const padTop = 14;
  const innerW = chartWidth - padLeft - 12;
  const innerH = chartHeight - padBottom - padTop;
  const groupW = innerW / data.length;
  const barW = Math.min(20, groupW * 0.28);

  const ticks = [0, 0.5, 1];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-brand-800 inline-block" />
            Invoiced Sales
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
            Collected
          </span>
        </div>
        {hovered !== null ? (
          <span className="font-mono tabular-nums text-slate-700">
            {data[hovered].month}: {formatINR(data[hovered].sales)} / {formatINR(data[hovered].collected)}
          </span>
        ) : (
          <span>Last 6 months</span>
        )}
      </div>

      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-48 overflow-visible">
        {ticks.map((t) => {
          const y = padTop + innerH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={chartWidth - 8}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={t === 0 ? undefined : '3 3'}
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {formatINRCompact(maxVal * t)}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const cx = padLeft + idx * groupW + groupW / 2;
          const salesH = (d.sales / maxVal) * innerH;
          const colH = (d.collected / maxVal) * innerH;
          const isHov = hovered === idx;

          return (
            <g
              key={d.month}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={cx - groupW / 2 + 2}
                y={padTop}
                width={groupW - 4}
                height={innerH}
                fill={isHov ? '#F1F5F9' : 'transparent'}
                rx={6}
              />
              <rect
                x={cx - barW - 2}
                y={padTop + innerH - salesH}
                width={barW}
                height={salesH}
                rx={4}
                fill="#1E3A8A"
                opacity={hovered === null || isHov ? 1 : 0.45}
              />
              <rect
                x={cx + 2}
                y={padTop + innerH - colH}
                width={barW}
                height={colH}
                rx={4}
                fill="#15803D"
                opacity={hovered === null || isHov ? 1 : 0.45}
              />
              <text
                x={cx}
                y={chartHeight - 8}
                textAnchor="middle"
                className="fill-slate-500 text-[11px] font-medium"
              >
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ConversionTrendChart: React.FC<{ data: SalesDatum[] }> = ({ data }) => {
  const maxRate = 45;
  const w = 440;
  const h = 156;
  const padL = 34;
  const padB = 26;
  const padT = 14;
  const innerW = w - padL - 12;
  const innerH = h - padB - padT;

  const points = data.map((d, idx) => {
    const rate = d.leads > 0 ? Math.round((d.converted / d.leads) * 100) : 0;
    const x = padL + (idx / Math.max(data.length - 1, 1)) * innerW;
    const y = padT + innerH - (Math.min(rate, maxRate) / maxRate) * innerH;
    return { x, y, rate, month: d.month, leads: d.leads, converted: d.converted };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padT + innerH} L ${points[0].x} ${padT + innerH} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40">
      {[0, 20, 40].map((val) => {
        const y = padT + innerH - (val / maxRate) * innerH;
        return (
          <g key={val}>
            <line x1={padL} x2={w - 8} y1={y} y2={y} stroke="#E2E8F0" strokeDasharray={val === 0 ? undefined : '3 3'} />
            <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono tabular-nums">
              {val}%
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="#1E3A8A" fillOpacity="0.08" />
      <path d={linePath} fill="none" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r="3.5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
          <text x={p.x} y={p.y - 8} textAnchor="middle" className="fill-slate-700 text-[9px] font-mono tabular-nums font-medium">
            {p.rate}%
          </text>
          <text x={p.x} y={h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
            {p.month}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const HorizontalBarChart: React.FC<{
  items: { label: string; value: number; displayValue: string; sublabel?: string; color?: string }[];
}> = ({ items }) => {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <div className="min-w-0">
                <span className="font-medium text-slate-800 truncate">{item.label}</span>
                {item.sublabel && <span className="text-slate-400 ml-1.5">{item.sublabel}</span>}
              </div>
              <span className="font-mono tabular-nums font-medium text-slate-900 shrink-0">
                {item.displayValue}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${item.color ?? 'bg-brand-800'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
