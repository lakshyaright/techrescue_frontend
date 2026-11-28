import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { QueryTicket } from '../../types';

interface DailyTrendProps {
  tickets?: QueryTicket[];
}

export const DailyTrendChart: React.FC<DailyTrendProps> = ({ tickets: propsTickets }) => {
  const { tickets: contextTickets } = useData();
  const tickets = propsTickets || contextTickets;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      isoPrefix: d.toISOString().slice(0, 10)
    };
  });

  const data = dates.map(day => {
    const queries = tickets.filter(t => t.createdAt && t.createdAt.startsWith(day.isoPrefix)).length;
    const resolved = tickets.filter(t =>
      ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status) &&
      (t.resolvedAt ? t.resolvedAt.startsWith(day.isoPrefix) : t.updatedAt?.startsWith(day.isoPrefix))
    ).length;

    return {
      date: day.label,
      queries,
      resolved
    };
  });

  const maxVal = Math.max(...data.map(d => Math.max(d.queries, d.resolved)), 4);

  const width = 520;
  const height = 190;
  const padX = 34;
  const padY = 24;
  const plotBottom = height - padY;

  const stepX = (width - padX * 2) / (data.length - 1);
  const scaleY = (val: number) => plotBottom - ((val / maxVal) * (plotBottom - padY));

  const qCoords = data.map((d, i) => ({ x: padX + i * stepX, y: scaleY(d.queries) }));
  const rCoords = data.map((d, i) => ({ x: padX + i * stepX, y: scaleY(d.resolved) }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, p, i, arr) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = arr[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    }, '');
  };

  const queriesPath = buildSmoothPath(qCoords);
  const resolvedPath = buildSmoothPath(rCoords);
  const queriesAreaPath = `${queriesPath} L ${qCoords[qCoords.length - 1].x} ${plotBottom} L ${qCoords[0].x} ${plotBottom} Z`;

  return (
    <div className="relative w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-[2px] bg-[#1E40AF] inline-block" />
            <span className="text-slate-600 font-medium">Raised Queries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-[2px] bg-[#047857] inline-block" />
            <span className="text-slate-600 font-medium">Resolved</span>
          </div>
        </div>
        {hoveredIdx !== null ? (
          <div className="font-mono text-xs text-[#0F172A] tabular-nums">
            {data[hoveredIdx].date}:{' '}
            <strong className="text-[#1E40AF]">{data[hoveredIdx].queries}</strong> raised ·{' '}
            <strong className="text-[#047857]">{data[hoveredIdx].resolved}</strong> resolved
          </div>
        ) : (
          <div className="font-mono text-[11px] text-slate-400 tabular-nums">
            {tickets.length} total records
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <defs>
          <linearGradient id="cobaltAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E40AF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal hairline grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
          const y = plotBottom - pct * (plotBottom - padY);
          const val = Math.round(pct * maxVal);
          return (
            <g key={idx}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E5EB" strokeWidth="1" />
              <text x={padX - 10} y={y + 3} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                {val}
              </text>
            </g>
          );
        })}

        {/* Hover crosshair */}
        {hoveredIdx !== null && (
          <line
            x1={qCoords[hoveredIdx].x}
            y1={padY}
            x2={qCoords[hoveredIdx].x}
            y2={plotBottom}
            stroke="#CBD5E1"
            strokeDasharray="3 3"
          />
        )}

        {/* Area & Smooth Curves */}
        <path d={queriesAreaPath} fill="url(#cobaltAreaFill)" />
        <path d={queriesPath} fill="none" stroke="#1E40AF" strokeWidth="2.2" strokeLinecap="round" />
        <path d={resolvedPath} fill="none" stroke="#047857" strokeWidth="1.8" strokeDasharray="4 3" strokeLinecap="round" />

        {/* Interactive Nodes */}
        {data.map((d, i) => {
          const x = qCoords[i].x;
          const yQ = qCoords[i].y;
          const yR = rCoords[i].y;
          const isHovered = hoveredIdx === i;

          return (
            <g
              key={i}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect x={x - stepX / 2} y={padY} width={stepX} height={plotBottom - padY} fill="transparent" />
              <circle cx={x} cy={yR} r={isHovered ? 3.5 : 2.5} fill="#047857" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx={x} cy={yQ} r={isHovered ? 4.5 : 3} fill="#1E40AF" stroke="#ffffff" strokeWidth="1.5" />
              <text
                x={x}
                y={height - 4}
                textAnchor="middle"
                className={`text-[10px] font-mono ${isHovered ? 'fill-[#1E40AF] font-semibold' : 'fill-slate-500'}`}
              >
                {d.date}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const CategoryBreakdownChart: React.FC<{ tickets?: QueryTicket[] }> = ({ tickets: propsTickets }) => {
  const { tickets: contextTickets } = useData();
  const tickets = propsTickets || contextTickets;

  if (tickets.length === 0) {
    return (
      <div className="py-10 text-center text-xs text-slate-400">
        <p className="font-medium text-slate-600 mb-1">No category telemetry yet</p>
        <p className="text-[11px]">Distribution renders automatically as tickets enter the ledger.</p>
      </div>
    );
  }

  const categoryCounts: Record<string, number> = {};
  tickets.forEach(t => {
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });

  const barColors = [
    'bg-[#1E40AF]',
    'bg-[#0F172A]',
    'bg-[#0369A1]',
    'bg-[#047857]',
    'bg-[#B45309]',
    'bg-[#BE123C]'
  ];

  const categories = Object.entries(categoryCounts)
    .map(([name, count], index) => ({
      name,
      count,
      percentage: Math.round((count / tickets.length) * 100),
      color: barColors[index % barColors.length]
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-4">
      {categories.map((cat, i) => (
        <div key={i} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#0F172A] truncate pr-3">{cat.name}</span>
            <span className="font-mono text-slate-500 tabular-nums shrink-0">
              {cat.count} <span className="text-slate-400">({cat.percentage}%)</span>
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#EBEEF3] rounded-xs overflow-hidden">
            <div
              className={`h-full ${cat.color} transition-all duration-500`}
              style={{ width: `${cat.percentage}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const ResolutionSlaMetrics: React.FC<{ tickets?: QueryTicket[] }> = ({ tickets: propsTickets }) => {
  const { tickets: contextTickets } = useData();
  const tickets = propsTickets || contextTickets;

  const tiers: { tier: string; code: string; priority: QueryTicket['priority']; target: string }[] = [
    { tier: 'Critical', code: 'P1', priority: 'CRITICAL', target: '2.0 hrs' },
    { tier: 'High', code: 'P2', priority: 'HIGH', target: '4.0 hrs' },
    { tier: 'Medium', code: 'P3', priority: 'MEDIUM', target: '12.0 hrs' },
    { tier: 'Low', code: 'P4', priority: 'LOW', target: '24.0 hrs' }
  ];

  const metrics = tiers.map(t => {
    const tierTickets = tickets.filter(ticket => ticket.priority === t.priority);
    const resolvedTierTickets = tierTickets.filter(ticket =>
      ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(ticket.status)
    );

    let adherence = 100;
    let mttrText = '—';

    if (tierTickets.length > 0) {
      const breachedCount = tierTickets.filter(ticket => ticket.slaBreached).length;
      adherence = Math.round(((tierTickets.length - breachedCount) / tierTickets.length) * 100);
    }

    if (resolvedTierTickets.length > 0) {
      let totalHours = 0;
      resolvedTierTickets.forEach(rt => {
        const start = new Date(rt.createdAt).getTime();
        const end = rt.resolvedAt ? new Date(rt.resolvedAt).getTime() : new Date(rt.updatedAt).getTime();
        totalHours += Math.max(0.1, (end - start) / 3600000);
      });
      mttrText = `${(totalHours / resolvedTierTickets.length).toFixed(1)} hrs`;
    } else if (tierTickets.length > 0) {
      mttrText = `Active (${tierTickets.length})`;
    }

    return {
      tier: t.tier,
      code: t.code,
      mttr: mttrText,
      target: t.target,
      adherence,
      status: adherence >= 95 ? 'text-[#047857]' : adherence >= 80 ? 'text-[#B45309]' : 'text-[#BE123C]',
      totalCount: tierTickets.length
    };
  });

  return (
    <div className="divide-y divide-[#E2E5EB] text-xs">
      <div className="grid grid-cols-4 py-2 font-mono text-slate-400 uppercase tracking-wider text-[10px]">
        <span>Severity</span>
        <span className="text-right">Live MTTR</span>
        <span className="text-right">SLA Target</span>
        <span className="text-right">Adherence</span>
      </div>
      {metrics.map((m, i) => (
        <div key={i} className="grid grid-cols-4 py-3 items-center">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold text-slate-500">{m.code}</span>
            <span className="font-medium text-[#0F172A]">{m.tier}</span>
          </div>
          <span className="font-mono text-slate-600 text-right tabular-nums">{m.mttr}</span>
          <span className="font-mono text-slate-400 text-right tabular-nums">{m.target}</span>
          <span className={`font-mono font-semibold text-right tabular-nums ${m.status}`}>
            {m.totalCount === 0 ? '100%' : `${m.adherence}%`}
          </span>
        </div>
      ))}
    </div>
  );
};
