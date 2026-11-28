import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
import { DailyTrendChart, CategoryBreakdownChart, ResolutionSlaMetrics } from '../../components/charts/AnalyticsCharts';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { tickets, payments, refreshData } = useData();
  const { users, refreshUsers } = useAuth();
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    handleRefresh();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshUsers(), refreshData()]);
    setIsRefreshing(false);
  };

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E5EB]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#047857] font-medium block mb-1">
            PostgreSQL Live Governance
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
            Operations Control Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Platform-wide monitoring across client SLAs, specialist claims, and escrow volume
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D4D9E2] text-slate-700 bg-white hover:border-[#0F172A] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            title="Fetch latest data from PostgreSQL"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#1E40AF]' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>

          <button
            onClick={() => navigate('/admin/queries')}
            className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold cursor-pointer"
          >
            Incident Queue ({tickets.length})
          </button>
        </div>
      </div>

      {/* Unified 6-Column Executive KPI Strip */}
      <div className="bg-white rounded-lg border border-[#E2E5EB] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y lg:divide-y-0 divide-x divide-[#E2E5EB]">
        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">Users</span>
          <span className="font-mono text-2xl font-semibold text-[#0F172A] block mt-1.5 tabular-nums">
            {users.length}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Total accounts</span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">Experts</span>
          <span className="font-mono text-2xl font-semibold text-[#1E40AF] block mt-1.5 tabular-nums">
            {users.filter(u => u.role === 'EXPERT').length}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Remote L3</span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">Engineers</span>
          <span className="font-mono text-2xl font-semibold text-[#0F172A] block mt-1.5 tabular-nums">
            {users.filter(u => u.role === 'ENGINEER').length}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Field dispatch</span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">Open</span>
          <span className="font-mono text-2xl font-semibold text-[#B45309] block mt-1.5 tabular-nums">
            {tickets.filter(t => t.status === 'OPEN').length}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Unclaimed</span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">In Flight</span>
          <span className="font-mono text-2xl font-semibold text-[#0369A1] block mt-1.5 tabular-nums">
            {tickets.filter(t => ['IN_PROGRESS', 'ON_SITE', 'TRAVELING', 'ASSIGNED'].includes(t.status)).length}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Active locks</span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">Escrow GMV</span>
          <span className="font-mono text-2xl font-semibold text-[#047857] block mt-1.5 tabular-nums">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Total volume</span>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">Platform Influx & Resolution Trend</h2>
              <p className="text-xs text-slate-500">Live operational volume across all database tickets</p>
            </div>
            <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">7-Day Live</span>
          </div>
          <DailyTrendChart tickets={tickets} />
        </div>

        <div className="lg:col-span-4 p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">Incident Distribution</h2>
            <p className="text-xs text-slate-500">Breakdown by infrastructure category</p>
          </div>
          <CategoryBreakdownChart tickets={tickets} />
        </div>
      </div>

      {/* SLA Performance & Live Oversight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">SLA Resolution Performance</h2>
            <p className="text-xs text-slate-500">Live Mean Time To Resolution (MTTR) by severity tier</p>
          </div>
          <ResolutionSlaMetrics tickets={tickets} />
        </div>

        <div className="lg:col-span-6 rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">Live Incident Oversight</h2>
              <p className="text-xs text-slate-500">Recent tickets across all organizations</p>
            </div>
            <button
              onClick={() => navigate('/admin/queries')}
              className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer"
            >
              Manage All ({tickets.length})
            </button>
          </div>

          <div className="divide-y divide-[#E2E5EB] text-xs">
            {tickets.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <CheckCircle2 className="w-6 h-6 text-[#047857] mx-auto mb-2 opacity-80" />
                <p className="font-semibold text-slate-700 mb-0.5">Incident queue is clear</p>
                <p className="text-[11px]">New client tickets appear here automatically.</p>
              </div>
            ) : (
              tickets.slice(0, 5).map((t) => (
                <div key={t.id} className="px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors flex items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#1E40AF]">{t.ticketNumber}</span>
                      <PriorityBadge priority={t.priority} size="sm" />
                      <StatusBadge status={t.status} size="sm" />
                    </div>
                    <p className="text-[#0F172A] font-medium truncate">{t.title}</p>
                  </div>
                  <button
                    onClick={() => navigate(`/client/query/${t.id}`)}
                    className="px-3 py-1.5 rounded-md border border-[#E2E5EB] hover:border-[#0F172A] text-[#0F172A] font-semibold text-[11px] shrink-0 cursor-pointer"
                  >
                    Supervise
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
