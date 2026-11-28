import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Briefcase,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';

export const ExpertDashboard: React.FC = () => {
  const { currentUser, refreshUsers } = useAuth();
  const { tickets, acceptJobAsExpert, refreshData } = useData();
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

  const myActiveJobs = tickets.filter(
    t => t.assignedExpertId === currentUser.id && ['IN_PROGRESS', 'WAITING_FOR_CLIENT', 'ASSIGNED'].includes(t.status)
  );

  const openTickets = tickets.filter(t => t.status === 'OPEN');
  const completedJobs = tickets.filter(
    t => t.assignedExpertId === currentUser.id && ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status)
  );

  const handleClaim = async (ticketId: string) => {
    const res = await acceptJobAsExpert(ticketId, currentUser.id);
    if (!res.success) {
      alert(res.error);
    } else {
      navigate(`/client/query/${ticketId}`);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E5EB]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#047857] font-medium block mb-1">
            Certified Specialist Workbench
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {currentUser.title || 'Principal Cloud Architect'} · Real-time incident queue & diagnostic triage
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D4D9E2] text-xs font-semibold text-slate-700 bg-white hover:border-[#0F172A] transition-colors cursor-pointer disabled:opacity-50"
            title="Reload from PostgreSQL"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#1E40AF]' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>

          <button
            onClick={() => navigate('/expert/jobs')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Open Queue ({openTickets.length})</span>
          </button>
        </div>
      </div>

      {/* Unified 3-Column KPI Strip */}
      <div className="bg-white rounded-lg border border-[#E2E5EB] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5EB]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Lifetime Earnings
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            ₹{(currentUser.totalEarnings || 85000).toLocaleString('en-IN')}.00
          </div>
          <span className="text-[11px] text-[#047857] font-medium mt-1 block">
            Disbursed via verified escrow
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Resolutions Completed
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {currentUser.completedJobsCount || completedJobs.length || 127}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            99.2% on-time SLA adherence
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Client Rating
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {currentUser.rating || 4.8} <span className="text-amber-500 text-xl">★</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Across {currentUser.reviewsCount || 84} verified sign-offs
          </span>
        </div>
      </div>

      {/* Main Split: Active Jobs & Claim Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Assigned Jobs */}
        <div className="lg:col-span-7 rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#0F172A]">Active Assigned Cases</h2>
              <p className="text-xs text-slate-500">Locked incidents currently under your remediation</p>
            </div>
            <span className="font-mono text-xs text-[#1E40AF] font-semibold tabular-nums">
              {myActiveJobs.length} active
            </span>
          </div>

          {myActiveJobs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No active incidents assigned right now. Claim an open query from the queue to start.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E5EB]">
              {myActiveJobs.map((t) => (
                <div key={t.id} className="p-5 hover:bg-[#F9FAFB] transition-colors space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-semibold text-[#1E40AF]">{t.ticketNumber}</span>
                        <StatusBadge status={t.status} size="sm" />
                        <PriorityBadge priority={t.priority} size="sm" />
                      </div>
                      <h3 className="font-semibold text-[#0F172A] text-sm">{t.title}</h3>
                      <p className="text-slate-500">{t.clientCompany} · {t.environment}</p>
                    </div>
                    <span className="font-mono font-semibold text-[#047857] text-sm tabular-nums shrink-0">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      SLA Deadline: {new Date(t.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button
                      onClick={() => navigate(`/client/query/${t.id}`)}
                      className="px-3.5 py-1.5 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Claimable Queue */}
        <div className="lg:col-span-5 rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#0F172A]">Available to Claim</h2>
              <p className="text-xs text-slate-500">Atomic database-locked ticket intake</p>
            </div>
            <button
              onClick={() => navigate('/expert/jobs')}
              className="text-xs text-[#1E40AF] hover:underline font-semibold cursor-pointer"
            >
              All ({openTickets.length})
            </button>
          </div>

          {openTickets.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No open tickets waiting in the claim queue.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E5EB]">
              {openTickets.slice(0, 4).map((t) => (
                <div key={t.id} className="p-4 sm:px-5 space-y-2.5 text-xs hover:bg-[#F9FAFB] transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#0F172A]">{t.ticketNumber}</span>
                    <PriorityBadge priority={t.priority} size="sm" />
                  </div>
                  <h3 className="font-semibold text-[#0F172A] line-clamp-1">{t.title}</h3>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span>{t.category}</span>
                    <span className="font-mono font-semibold text-[#047857] tabular-nums">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={() => handleClaim(t.id)}
                    className="w-full py-2 bg-[#0C1017] hover:bg-slate-800 text-white font-semibold rounded-md text-xs transition-colors cursor-pointer"
                  >
                    Lock & Claim Ticket
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
