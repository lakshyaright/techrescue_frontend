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
  const { tickets, payments, acceptJobAsExpert, refreshData } = useData();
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

  const myReleasedEarnings = payments
    .filter(p => (p.payeeId === currentUser.id || p.payeeName === currentUser.name) && p.status === 'RELEASED')
    .reduce((sum, p) => sum + p.netPayout, 0);

  const displayEarnings = currentUser.totalEarnings || myReleasedEarnings || 0;
  const displayCompleted = currentUser.completedJobsCount || completedJobs.length || 0;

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            Certified Specialist Workbench
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            {currentUser.title || 'Remote IT Specialist'} · Real-time incident queue &amp; diagnostic triage
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            title="Reload from PostgreSQL"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>

          <button
            onClick={() => navigate('/expert/jobs')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg btn-3d-green text-xs font-semibold cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Open Queue ({openTickets.length})</span>
          </button>
        </div>
      </div>

      {/* Unified 3-Column KPI Strip (Live DB only) */}
      <div className="card-3d-static rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4ECE7]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Lifetime Earnings
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#047857] tabular-nums mt-2">
            ₹{displayEarnings.toLocaleString('en-IN')}.00
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">
            Disbursed via verified database ledger
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Resolutions Completed
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {displayCompleted}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">
            {myActiveJobs.length} active case{myActiveJobs.length === 1 ? '' : 's'} currently in progress
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Client Rating
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {(currentUser.reviewsCount ?? 0) > 0 ? (
              <>
                {(currentUser.rating ?? 0).toFixed(1)} <span className="text-[#059669] text-xl">★</span>
              </>
            ) : (
              '—'
            )}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">
            Across {currentUser.reviewsCount || 0} verified sign-offs
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl card-3d-static overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#111C17]">Active Assigned Cases</h2>
              <p className="text-xs text-[#52645B]">Locked incidents currently under your remediation</p>
            </div>
            <span className="font-mono text-xs text-[#059669] font-semibold tabular-nums">
              {myActiveJobs.length} active
            </span>
          </div>

          {myActiveJobs.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#7A8F84]">
              No active incidents assigned right now. Claim an open query from the queue to start.
            </div>
          ) : (
            <div className="divide-y divide-[#E7EFEA]">
              {myActiveJobs.map((t) => (
                <div key={t.id} className="p-5 hover:bg-[#F4F7F5]/70 transition-colors space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-semibold text-[#047857]">{t.ticketNumber}</span>
                        <StatusBadge status={t.status} size="sm" />
                        <PriorityBadge priority={t.priority} size="sm" />
                      </div>
                      <h3 className="font-semibold text-[#111C17] text-sm">{t.title}</h3>
                      <p className="text-[#52645B]">{t.clientCompany} · {t.environment}</p>
                    </div>
                    <span className="font-mono font-semibold text-[#047857] text-sm tabular-nums shrink-0">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-[#7A8F84] font-mono">
                      SLA Deadline: {new Date(t.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button
                      onClick={() => navigate(`/client/query/${t.id}`)}
                      className="px-3.5 py-1.5 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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

        <div className="lg:col-span-5 rounded-xl card-3d-static overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#111C17]">Available to Claim</h2>
              <p className="text-xs text-[#52645B]">Atomic database-locked ticket intake</p>
            </div>
            <button
              onClick={() => navigate('/expert/jobs')}
              className="text-xs text-[#059669] hover:underline font-semibold cursor-pointer"
            >
              All ({openTickets.length})
            </button>
          </div>

          {openTickets.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#7A8F84]">
              No open tickets waiting in the claim queue.
            </div>
          ) : (
            <div className="divide-y divide-[#E7EFEA]">
              {openTickets.slice(0, 4).map((t) => (
                <div key={t.id} className="p-4 sm:px-5 space-y-2.5 text-xs hover:bg-[#F4F7F5]/70 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#111C17]">{t.ticketNumber}</span>
                    <PriorityBadge priority={t.priority} size="sm" />
                  </div>
                  <h3 className="font-semibold text-[#111C17] line-clamp-1">{t.title}</h3>
                  <div className="flex items-center justify-between text-[#52645B] text-[11px]">
                    <span>{t.category}</span>
                    <span className="font-mono font-semibold text-[#047857] tabular-nums">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={() => handleClaim(t.id)}
                    className="w-full py-2 btn-3d-green font-semibold rounded-lg text-xs cursor-pointer"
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
