import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';

const ACTIVE_STATUSES = [
  'IN_PROGRESS',
  'ON_HOLD',
  'UNDER_OBSERVATION',
  'WAITING_FOR_CLIENT',
  'ASSIGNED'
];

const formatShortDateTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
};

export const ExpertDashboard: React.FC = () => {
  const { currentUser, refreshUsers } = useAuth();
  const { tickets, payments, refreshData } = useData();
  const navigate = useNavigate();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshUsers(), refreshData()]);
    setIsRefreshing(false);
  };

  const myActiveJobs = tickets.filter(
    (t) => t.assignedExpertId === currentUser.id && ACTIVE_STATUSES.includes(t.status)
  );

  const completedJobs = tickets.filter(
    (t) =>
      t.assignedExpertId === currentUser.id &&
      ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status)
  );

  const myReleasedEarnings = payments
    .filter(
      (p) =>
        (p.payeeId === currentUser.id || p.payeeName === currentUser.name) &&
        p.status === 'RELEASED'
    )
    .reduce((sum, p) => sum + p.netPayout, 0);

  const displayEarnings = currentUser.totalEarnings || myReleasedEarnings || 0;
  const displayCompleted = currentUser.completedJobsCount || completedJobs.length || 0;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            Expert Dashboard
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            {currentUser.name} · {currentUser.title || 'Remote IT Specialist'} · Active incident tracking &amp; resolution summary
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE5DF] bg-white text-[#111C17] hover:bg-[#F4F7F5] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            title="Sync latest data"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : 'text-[#52645B]'}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Data'}</span>
          </button>
        </div>
      </div>

      {/* Unified 3-Column KPI Strip */}
      <div className="bg-white border border-[#DCE5DF] rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4ECE7]">
        <div className="p-5">
          <span className="text-xs font-medium text-[#52645B] block">
            Lifetime Earnings
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#047857] tabular-nums mt-2">
            ₹{displayEarnings.toLocaleString('en-IN')}.00
          </div>
          <span className="text-[11px] text-[#7A8F84] mt-1 block">
            Disbursed via verified escrow ledger
          </span>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-[#52645B] block">
            Resolutions Completed
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {displayCompleted}
          </div>
          <span className="text-[11px] text-[#7A8F84] mt-1 block">
            {myActiveJobs.length} active assignment{myActiveJobs.length === 1 ? '' : 's'} currently open
          </span>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-[#52645B] block">
            Client Rating
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {(currentUser.reviewsCount ?? 0) > 0 ? (
              <>
                {(currentUser.rating ?? 0).toFixed(1)}{' '}
                <span className="text-[#059669] text-xl">★</span>
              </>
            ) : (
              '—'
            )}
          </div>
          <span className="text-[11px] text-[#7A8F84] mt-1 block">
            Across {currentUser.reviewsCount || 0} verified sign-offs
          </span>
        </div>
      </div>

      {/* Full-Width Active Assigned Cases Table (Open Queue removed per request) */}
      <div className="bg-white border border-[#DCE5DF] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#111C17]">
              My Active Assignments
            </h2>
            <p className="text-xs text-[#52645B] mt-0.5">
              Click any ticket to open the dedicated diagnostic workspace, add work logs, update status, or resolve
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-[#047857] font-semibold tabular-nums">
              {myActiveJobs.length} active
            </span>
            <button
              onClick={() => navigate('/expert/jobs')}
              className="text-xs font-semibold text-[#059669] hover:text-[#047857] hover:underline cursor-pointer whitespace-nowrap"
            >
              Go to Incident Queue
            </button>
          </div>
        </div>

        {myActiveJobs.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#111C17]">No active tickets assigned right now</p>
            <p className="text-xs text-[#52645B] max-w-md mx-auto">
              Open the Incident Queue from the sidebar to review and claim incoming client tickets.
            </p>
            <button
              onClick={() => navigate('/expert/jobs')}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              <span>View Incident Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#F8FAF9] border-b border-[#E4ECE7] text-[#52645B] font-semibold">
                <tr>
                  <th className="py-3 px-4 whitespace-nowrap">Ticket ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Subject</th>
                  <th className="py-3 px-4 whitespace-nowrap">Client</th>
                  <th className="py-3 px-4 whitespace-nowrap">Severity</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">SLA Target</th>
                  <th className="py-3 px-4 whitespace-nowrap">Last Updated</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EF]">
                {myActiveJobs.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => navigate(`/expert/query/${t.id}`)}
                    className="hover:bg-[#F4F9F6] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#047857] whitespace-nowrap">
                      {t.ticketNumber}
                    </td>
                    <td className="py-3.5 px-4 max-w-[260px]">
                      <div className="font-semibold text-[#111C17] truncate">{t.title}</div>
                      <div className="text-[11px] text-[#7A8F84] truncate">
                        {t.category}
                        {t.subcategory ? ` / ${t.subcategory}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#111C17]">{t.clientName}</div>
                      <div className="text-[11px] text-[#7A8F84]">{t.clientCompany}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={t.priority} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] tabular-nums whitespace-nowrap">
                      {formatShortDateTime(t.slaDeadline)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] tabular-nums whitespace-nowrap">
                      {formatShortDateTime(t.updatedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/expert/query/${t.id}`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#059669] hover:bg-[#047857] text-white rounded-md text-xs font-semibold cursor-pointer"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
