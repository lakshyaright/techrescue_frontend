import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { MapPin, CheckCircle2, Navigation, ArrowRight } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { useNavigate } from 'react-router-dom';

export const EngineerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { tickets, payments, updateTicketStatus } = useData();
  const navigate = useNavigate();

  const myFieldJobs = tickets.filter(
    t => t.assignedEngineerId === currentUser.id
  );

  const completedFieldJobs = myFieldJobs.filter(
    t => ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status)
  );

  const myReleasedEarnings = payments
    .filter(p => (p.payeeId === currentUser.id || p.payeeName === currentUser.name) && p.status === 'RELEASED')
    .reduce((sum, p) => sum + p.netPayout, 0);

  const displayEarnings = currentUser.totalEarnings || myReleasedEarnings || 0;
  const displayCompleted = currentUser.completedJobsCount || completedFieldJobs.length || 0;

  const activeFieldJob = myFieldJobs.find(
    t => ['ASSIGNED', 'TRAVELING', 'ON_SITE', 'IN_PROGRESS'].includes(t.status)
  );

  const handleUpdateStatus = async (ticketId: string, status: any, note: string) => {
    await updateTicketStatus(ticketId, status, note);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            Field Engineering Operations
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            Dispatch Console: {currentUser.name}
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            Base Station: {currentUser.location || 'Not set in profile'} · On-site hardware &amp; fiber execution
          </p>
        </div>

        <button
          onClick={() => navigate('/engineer/map')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-3d-green text-xs font-semibold cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Site Proximity Map</span>
        </button>
      </div>

      {/* Unified 3-Column KPI Strip (Live DB only) */}
      <div className="card-3d-static rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4ECE7]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Field Earnings
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#047857] tabular-nums mt-2">
            ₹{displayEarnings.toLocaleString('en-IN')}.00
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">
            {currentUser.hourlyRate ? `₹${currentUser.hourlyRate.toLocaleString('en-IN')}/hr base rate` : 'Hourly rate not configured'}
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Completed Dispatches
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {displayCompleted}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">
            Across {myFieldJobs.length} assigned database dispatches
          </span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Facility Sign-Off Rating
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
            {currentUser.reviewsCount ? `${currentUser.reviewsCount} verified sign-offs` : 'No client ratings recorded yet'}
          </span>
        </div>
      </div>

      {/* Active Field Mission Panel (Tactile 3D Emerald Panel instead of black) */}
      {activeFieldJob && (
        <div className="p-6 rounded-xl panel-3d-green bg-arch-grid-green text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-white/15">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                <span className="uppercase tracking-[0.14em] text-emerald-100">Active Field Dispatch</span>
                <span className="text-emerald-200/60">/</span>
                <span className="text-white font-semibold">{activeFieldJob.ticketNumber}</span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {activeFieldJob.title}
              </h2>
              <div className="flex items-center gap-2 text-xs text-emerald-50">
                <MapPin className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                <span>Target Facility: {activeFieldJob.engineerLocation || activeFieldJob.environment}</span>
              </div>
            </div>

            <div className="shrink-0 bg-white px-3 py-1.5 rounded-lg">
              <StatusBadge status={activeFieldJob.status} size="sm" />
            </div>
          </div>

          <p className="text-xs text-emerald-50 bg-white/10 p-4 rounded-lg border border-white/15 leading-relaxed font-mono">
            {activeFieldJob.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {activeFieldJob.status === 'ASSIGNED' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'TRAVELING', 'Field engineer has departed and is en route to facility.')}
                className="px-4 py-2 btn-3d-white text-[#047857] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Mark En Route to Facility</span>
              </button>
            )}

            {activeFieldJob.status === 'TRAVELING' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'ON_SITE', 'Field engineer arrived at site and completed badge security check-in.')}
                className="px-4 py-2 btn-3d-white text-[#047857] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Check In On-Site</span>
              </button>
            )}

            {activeFieldJob.status === 'ON_SITE' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'IN_PROGRESS', 'Physical diagnostics and replacement cable/optics install started in rack.')}
                className="px-4 py-2 btn-3d-white text-[#047857] rounded-lg text-xs font-semibold cursor-pointer"
              >
                Start Physical Rack Work
              </button>
            )}

            {activeFieldJob.status === 'IN_PROGRESS' && (
              <button
                onClick={() => handleUpdateStatus(activeFieldJob.id, 'RESOLVED', 'Physical replacement completed, link certified with Fluke tester, port errors cleared.')}
                className="px-4 py-2 btn-3d-white text-[#047857] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Complete Repair & Resolve</span>
              </button>
            )}

            <button
              onClick={() => navigate(`/client/query/${activeFieldJob.id}`)}
              className="px-4 py-2 border border-white/25 hover:bg-white/15 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Open Incident Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Assigned Field Dispatches */}
      <div className="card-3d-static rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#111C17]">Assigned Field Dispatches</h3>
          <span className="font-mono text-xs text-[#7A8F84] tabular-nums">{myFieldJobs.length} assigned</span>
        </div>

        <div className="divide-y divide-[#E7EFEA]">
          {myFieldJobs.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#7A8F84]">
              No field dispatches currently assigned.
            </div>
          ) : (
            myFieldJobs.map((t) => (
              <div key={t.id} className="p-4 sm:px-5 hover:bg-[#F4F7F5]/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-semibold text-[#047857]">{t.ticketNumber}</span>
                    <StatusBadge status={t.status} size="sm" />
                    <PriorityBadge priority={t.priority} size="sm" />
                  </div>
                  <h4 className="font-semibold text-[#111C17] text-sm">{t.title}</h4>
                  <p className="text-[#52645B]">{t.environment} · Client: {t.clientCompany}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono font-semibold text-[#111C17] tabular-nums">
                    ₹{t.estimatedCost.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => navigate(`/client/query/${t.id}`)}
                    className="px-3 py-1.5 btn-3d-white rounded-lg font-semibold text-xs cursor-pointer"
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
