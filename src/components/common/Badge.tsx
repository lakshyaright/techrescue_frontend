import React from 'react';
import { TicketStatus, TicketPriority } from '../../types';

interface StatusBadgeProps {
  status: TicketStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  // Zero-pill discipline: crisp unboxed typographic indicators with static geometric markers (no pulsing dots)
  const config: Record<TicketStatus, { label: string; textClass: string; markerClass: string }> = {
    OPEN: {
      label: 'Open',
      textClass: 'text-[#B45309]',
      markerClass: 'bg-[#D97706]'
    },
    ASSIGNED: {
      label: 'Assigned',
      textClass: 'text-[#1E40AF]',
      markerClass: 'bg-[#1E40AF]'
    },
    IN_PROGRESS: {
      label: 'In Progress',
      textClass: 'text-[#0369A1]',
      markerClass: 'bg-[#0284C7]'
    },
    TRAVELING: {
      label: 'En Route',
      textClass: 'text-[#4338CA]',
      markerClass: 'bg-[#4F46E5]'
    },
    ON_SITE: {
      label: 'On-Site',
      textClass: 'text-[#6D28D9]',
      markerClass: 'bg-[#7C3AED]'
    },
    WAITING_FOR_CLIENT: {
      label: 'Awaiting Client',
      textClass: 'text-[#C2410C]',
      markerClass: 'bg-[#EA580C]'
    },
    RESOLVED: {
      label: 'Resolved',
      textClass: 'text-[#047857]',
      markerClass: 'bg-[#059669]'
    },
    CLIENT_CONFIRMED: {
      label: 'Confirmed',
      textClass: 'text-[#0F766E]',
      markerClass: 'bg-[#0D9488]'
    },
    CLOSED: {
      label: 'Closed',
      textClass: 'text-slate-600',
      markerClass: 'bg-slate-400'
    }
  };

  const current = config[status] || {
    label: status,
    textClass: 'text-slate-600',
    markerClass: 'bg-slate-400'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
        size === 'sm' ? 'text-xs' : 'text-xs md:text-[13px]'
      } ${current.textClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-[1px] shrink-0 ${current.markerClass}`} aria-hidden="true" />
      <span>{current.label}</span>
    </span>
  );
};

interface PriorityBadgeProps {
  priority: TicketPriority;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'md' }) => {
  const config: Record<TicketPriority, { label: string; code: string; textClass: string }> = {
    CRITICAL: {
      label: 'Critical',
      code: 'P1',
      textClass: 'text-[#BE123C] font-semibold'
    },
    HIGH: {
      label: 'High',
      code: 'P2',
      textClass: 'text-[#B45309] font-semibold'
    },
    MEDIUM: {
      label: 'Medium',
      code: 'P3',
      textClass: 'text-slate-700 font-medium'
    },
    LOW: {
      label: 'Low',
      code: 'P4',
      textClass: 'text-slate-500 font-normal'
    }
  };

  const item = config[priority] || config.MEDIUM;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
        size === 'sm' ? 'text-xs' : 'text-xs md:text-[13px]'
      } ${item.textClass}`}
    >
      <span className="font-mono text-[10px] tracking-tight opacity-85">{item.code}</span>
      <span>{item.label}</span>
    </span>
  );
};
