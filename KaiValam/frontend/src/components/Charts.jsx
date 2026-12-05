import React, { useState } from 'react';
import { formatINR } from '../utils/format';

export function MonthlySalesChart({ data, showForecast = false }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 560;
  const height = 220;
  const padL = 56;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(...data.map((d) => Math.max(d.sales || 0, d.forecast || 0)), 300000);

  const getX = (i) => padL + (i / Math.max(1, data.length - 1)) * plotW;
  const getY = (val) => padT + plotH - (val / maxVal) * plotH;

  const actualPoints = data
    .map((d, i) => (d.sales != null ? { x: getX(i), y: getY(d.sales), d, i } : null))
    .filter(Boolean);

  const forecastPoints = data
    .map((d, i) => (d.forecast != null ? { x: getX(i), y: getY(d.forecast), d, i } : null))
    .filter(Boolean);

  const actualPath = actualPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const actualArea =
    actualPoints.length > 1
      ? `${actualPath} L${actualPoints[actualPoints.length - 1].x},${padT + plotH} L${actualPoints[0].x},${padT + plotH} Z`
      : '';

  const forecastPath =
    showForecast && forecastPoints.length > 0
      ? forecastPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
      : '';

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t));

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block overflow-visible">
        <defs>
          <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#245B45" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#245B45" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#245B45" strokeOpacity="0.09" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-[#252525]/55 text-[10px]">
                ₹{Math.round(tick / 1000)}k
              </text>
            </g>
          );
        })}

        {actualArea && <path d={actualArea} fill="url(#salesAreaGrad)" />}
        {actualPath && (
          <path d={actualPath} fill="none" stroke="#245B45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {forecastPath && (
          <path
            d={forecastPath}
            fill="none"
            stroke="#E7AE43"
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
        )}

        {data.map((d, i) => {
          const x = getX(i);
          const val = d.sales ?? d.forecast;
          if (val == null) return null;
          const y = getY(val);
          const isForecast = d.sales == null;
          return (
            <g
              key={d.month}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <text x={x} y={height - 10} textAnchor="middle" className="fill-[#252525]/65 text-[10px] font-medium">
                {d.month}
              </text>
              <circle
                cx={x}
                cy={y}
                r={hoveredIdx === i ? 6 : 4.2}
                fill={isForecast ? '#E7AE43' : '#245B45'}
                stroke="#FFF8EB"
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>

      {hoveredIdx != null && data[hoveredIdx] && (
        <div className="mt-1 flex items-center justify-between text-xs bg-[#FFF8EB] border border-[#245B45]/15 rounded-lg px-3 py-1.5 text-[#252525]">
          <span className="font-semibold">{data[hoveredIdx].month}</span>
          <span>
            {data[hoveredIdx].sales != null ? 'Revenue: ' : 'AI Predicted Revenue: '}
            <strong className="text-[#245B45]">
              {formatINR(data[hoveredIdx].sales ?? data[hoveredIdx].forecast)}
            </strong>{' '}
            ({data[hoveredIdx].orders} orders)
          </span>
        </div>
      )}
    </div>
  );
}

export function OrderStatusDonut({ segments }) {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#F0ECE1" strokeWidth="18" />
          {segments.map((seg) => {
            const dash = (seg.value / total) * circumference;
            const el = (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-extrabold text-[#252525]">{total}</span>
          <span className="text-[10px] uppercase tracking-wider text-[#252525]/60">Orders</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 w-full">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="truncate text-[#252525]/80">{seg.label}</span>
            </div>
            <span className="font-bold text-[#252525]">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClusterBarChart({ data }) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.target, d.completed)), 100);
  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.min(100, Math.round((item.completed / item.target) * 100));
        return (
          <div key={item.cluster} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#252525]">{item.cluster}</span>
              <span className="text-[#252525]/70">
                <strong className="text-[#245B45]">{item.completed}</strong> / {item.target} pcs ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#245B45]/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#245B45] to-[#E7AE43] transition-all duration-500"
                style={{ width: `${Math.max(6, (item.completed / maxVal) * 100)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
