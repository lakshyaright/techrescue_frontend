import React from 'react';
import { TicketStatus, TicketPriority } from '../../types';

interface StatusBadgeProps {
  status: TicketStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  // Disciplined monochrome emerald + charcoal-slate palette (zero rainbow clutter)
  const config: Record<TicketStatus, { label: string; textClass: string; markerClass: string }> = {
    OPEN: {
      label: 'Open',
      textClass: 'text-[#111C17]',
      markerClass: 'bg-[#111C17]'
    },
    ASSIGNED: {
      label: 'Assigned',
      textClass: 'text-[#047857]',
      markerClass: 'bg-[#10B981]'
    },
    IN_PROGRESS: {
      label: 'WIP',
      textClass: 'text-[#059669]',
      markerClass: 'bg-[#059669]'
    },
    ON_HOLD: {
      label: 'On Hold',
      textClass: 'text-[#B45309]',
      markerClass: 'bg-[#D97706]'
    },
    UNDER_OBSERVATION: {
      label: 'Under Observation',
      textClass: 'text-[#047857]',
      markerClass: 'bg-[#10B981]'
    },
    TRAVELING: {
      label: 'En Route',
      textClass: 'text-[#047857]',
      markerClass: 'bg-[#34D399]'
    },
    ON_SITE: {
      label: 'On-Site',
      textClass: 'text-[#065F46]',
      markerClass: 'bg-[#047857]'
    },
    WAITING_FOR_CLIENT: {
      label: 'Pending Client',
      textClass: 'text-[#B45309]',
      markerClass: 'bg-[#F59E0B]'
    },
    RESOLVED: {
      label: 'Resolved',
      textClass: 'text-[#047857]',
      markerClass: 'bg-[#059669]'
    },
    CLIENT_CONFIRMED: {
      label: 'Confirmed',
      textClass: 'text-[#065F46]',
      markerClass: 'bg-[#047857]'
    },
    CLOSED: {
      label: 'Closed',
      textClass: 'text-[#64756D]',
      markerClass: 'bg-[#94A59C]'
    },
    CANCELLED: {
      label: 'Cancelled',
      textClass: 'text-[#DC2626]',
      markerClass: 'bg-[#DC2626]'
    }
  };

  const current = config[status] || {
    label: status,
    textClass: 'text-[#52645B]',
    markerClass: 'bg-[#94A59C]'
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
  const config: Record<PriorityBadgeProps['priority'], { label: string; code: string; textClass: string }> = {
    CRITICAL: {
      label: 'Critical',
      code: 'P1',
      textClass: 'text-[#111C17] font-bold'
    },
    HIGH: {
      label: 'High',
      code: 'P2',
      textClass: 'text-[#047857] font-semibold'
    },
    MEDIUM: {
      label: 'Medium',
      code: 'P3',
      textClass: 'text-[#52645B] font-medium'
    },
    LOW: {
      label: 'Low',
      code: 'P4',
      textClass: 'text-[#7A8F84] font-normal'
    }
  };

  const item = config[priority] || config.MEDIUM;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
        size === 'sm' ? 'text-xs' : 'text-xs md:text-[13px]'
      } ${item.textClass}`}
    >
      <span className="font-mono text-[10px] tracking-tight px-1 py-0.5 rounded-xs bg-[#EDF3EF] text-[#047857] font-semibold">
        {item.code}
      </span>
      <span>{item.label}</span>
    </span>
  );
};
