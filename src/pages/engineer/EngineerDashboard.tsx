import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { MapPin, CheckCircle2, Navigation, ArrowRight } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { useNavigate } from 'react-router-dom';

export const EngineerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { tickets, updateTicketStatus } = useData();
  const navigate = useNavigate();

  const myFieldJobs = tickets.filter(
    t => t.assignedEngineerId === currentUser.id
  );

  const activeFieldJob = myFieldJobs.find(
    t => ['ASSIGNED', 'TRAVELING', 'ON_SITE', 'IN_PROGRESS'].includes(t.status)
  );

  const handleUpdateStatus = async (ticketId: string, status: any, note: string) => {
    await updateTicketStatus(ticketId, status, note);
  };

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E5EB]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 block mb-1">
            Field Engineering Operations
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
            Dispatch Console: {currentUser.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Base Station: {currentUser.location || 'Regional Hub'} · On-site hardware & fiber execution
          </p>
        </div>

        <button
          onClick={() => navigate('/engineer/map')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0C1017] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-[#60A5FA]" />
          <span>Site Proximity Map</span>
        </button>
      </div>

      {/* Unified 3-Column KPI Strip */}
      <div className="bg-white rounded-lg border border-[#E2E5EB] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5EB]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Field Earnings
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            ₹{(currentUser.totalEarnings || 68500).toLocaleString('en-IN')}.00
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            ₹850/hr base rate + hardware allowance
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Completed Dispatches
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1E40AF] tabular-nums mt-2">
            {currentUser.completedJobsCount || 127}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            100% on-site arrival SLA adherence
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Facility Sign-Off Rating
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {currentUser.rating || 4.8} <span className="text-amber-500 text-xl">★</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Verified by datacenter site managers
          </span>
        </div>
      </div>

      {/* Active Field Mission Panel (Architectural Obsidian Frame, Zero Ping Dots) */}
      {activeFieldJob && (
        <div className="p-6 rounded-lg border border-[#1C2433] bg-[#0C1017] text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#1C2433]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                <span className="uppercase tracking-[0.14em] text-[#93C5FD]">Active Field Dispatch</span>
                <span className="text-slate-600">/</span>
                <span className="text-white font-semibold">{activeFieldJob.ticketNumber}</span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {activeFieldJob.title}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span>Target Facility: {activeFieldJob.engineerLocation || activeFieldJob.environment}</span>
              </div>
            </div>

            <div className="shrink-0 bg-white/10 px-3 py-1.5 rounded-md">
              <StatusBadge status={activeFieldJob.status} size="sm" />
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-[#131924] p-4 rounded-md border border-[#1C2433] leading-relaxed font-mono">
            {activeFieldJob.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {activeFieldJob.status === 'ASSIGNED' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'TRAVELING', 'Field engineer has departed and is en route to facility.')}
                className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Mark En Route to Facility</span>
              </button>
            )}

            {activeFieldJob.status === 'TRAVELING' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'ON_SITE', 'Field engineer arrived at site and completed badge security check-in.')}
                className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Check In On-Site</span>
              </button>
            )}

            {activeFieldJob.status === 'ON_SITE' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'IN_PROGRESS', 'Physical diagnostics and replacement cable/optics install started in rack.')}
                className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold cursor-pointer"
              >
                Start Physical Rack Work
              </button>
            )}

            {activeFieldJob.status === 'IN_PROGRESS' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'RESOLVED', 'Physical replacement completed, link certified with Fluke tester, port errors cleared.')}
                className="px-4 py-2 bg-[#047857] hover:bg-[#065F46] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Complete Repair & Resolve</span>
              </button>
            )}

            <button
              onClick={() => navigate(`/client/query/${activeFieldJob.id}`)}
              className="px-4 py-2 border border-white/20 hover:bg-white/10 text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Open Incident Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Assigned Field Dispatches Table */}
      <div className="bg-white rounded-lg border border-[#E2E5EB] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#0F172A]">Assigned Field Dispatches</h3>
          <span className="font-mono text-xs text-slate-400 tabular-nums">{myFieldJobs.length} assigned</span>
        </div>

        <div className="divide-y divide-[#E2E5EB]">
          {myFieldJobs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No field dispatches currently assigned.
            </div>
          ) : (
            myFieldJobs.map((t) => (
              <div key={t.id} className="p-4 sm:px-5 hover:bg-[#F9FAFB] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-semibold text-[#1E40AF]">{t.ticketNumber}</span>
                    <StatusBadge status={t.status} size="sm" />
                    <PriorityBadge priority={t.priority} size="sm" />
                  </div>
                  <h4 className="font-semibold text-[#0F172A] text-sm">{t.title}</h4>
                  <p className="text-slate-500">{t.environment} · Client: {t.clientCompany}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    ₹{t.estimatedCost.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => navigate(`/client/query/${t.id}`)}
                    className="px-3 py-1.5 border border-[#E2E5EB] hover:border-[#0F172A] text-[#0F172A] rounded-md font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
