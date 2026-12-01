import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { ArrowRight, Clock, Search, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ACTIVE_STATUSES = [
  'IN_PROGRESS',
  'ON_HOLD',
  'UNDER_OBSERVATION',
  'WAITING_FOR_CLIENT',
  'ASSIGNED'
];

const COMPLETED_STATUSES = ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED', 'CANCELLED'];

const formatDate = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
};

export const ExpertJobs: React.FC = () => {
  const { currentUser } = useAuth();
  const { tickets, acceptJobAsExpert } = useData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'active' | 'available' | 'completed'>('active');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const availableJobs = tickets.filter((t) => t.status === 'OPEN');
  const myActiveJobs = tickets.filter(
    (t) => t.assignedExpertId === currentUser.id && ACTIVE_STATUSES.includes(t.status)
  );
  const myCompletedJobs = tickets.filter(
    (t) => t.assignedExpertId === currentUser.id && COMPLETED_STATUSES.includes(t.status)
  );

  const handleClaimJob = async (ticketId: string) => {
    setClaimError(null);
    setClaimingId(ticketId);
    const res = await acceptJobAsExpert(ticketId, currentUser.id);
    setClaimingId(null);
    if (!res.success) {
      setClaimError(res.error || 'Could not lock this incident ticket.');
    } else {
      navigate(`/expert/query/${ticketId}`);
    }
  };

  const baseList =
    activeTab === 'available'
      ? availableJobs
      : activeTab === 'active'
      ? myActiveJobs
      : myCompletedJobs;

  const filteredList = baseList.filter((t) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.clientName.toLowerCase().includes(q) ||
      t.clientCompany.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);

    const matchesStatus =
      activeTab !== 'active' || statusFilter === 'ALL' || t.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#DCE5DF] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#111C17]">
            Incident Queue
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            Manage your assigned tickets, claim incoming incidents, and open individual tickets to work, log updates, or resolve
          </p>
        </div>
      </div>

      {claimError && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{claimError}</span>
          </div>
          <button
            onClick={() => setClaimError(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs + Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DCE5DF] pb-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F5F3] rounded-lg w-fit">
          <button
            onClick={() => {
              setActiveTab('active');
              setStatusFilter('ALL');
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'active'
                ? 'bg-white text-[#047857] shadow-xs'
                : 'text-[#52645B] hover:text-[#111C17]'
            }`}
          >
            My Active Assignments ({myActiveJobs.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('available');
              setStatusFilter('ALL');
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'available'
                ? 'bg-white text-[#047857] shadow-xs'
                : 'text-[#52645B] hover:text-[#111C17]'
            }`}
          >
            Open Pool to Claim ({availableJobs.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('completed');
              setStatusFilter('ALL');
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'completed'
                ? 'bg-white text-[#047857] shadow-xs'
                : 'text-[#52645B] hover:text-[#111C17]'
            }`}
          >
            Completed &amp; Resolved ({myCompletedJobs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#7A8F84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket ID, subject, client..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#DCE5DF] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
            />
          </div>

          {activeTab === 'active' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-[#DCE5DF] bg-white text-[#111C17] focus:outline-none focus:border-[#059669] cursor-pointer"
            >
              <option value="ALL">All Active Statuses</option>
              <option value="IN_PROGRESS">WIP (In Progress)</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="UNDER_OBSERVATION">Under Observation</option>
              <option value="WAITING_FOR_CLIENT">Pending Client Confirmation</option>
              <option value="ASSIGNED">Assigned</option>
            </select>
          )}
        </div>
      </div>

      {/* Content Area */}
      {activeTab === 'available' ? (
        <div className="space-y-4">
          {filteredList.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-[#DCE5DF] text-[#7A8F84] text-xs">
              No open tickets waiting in the claim queue.
            </div>
          ) : (
            filteredList.map((t) => (
              <div
                key={t.id}
                className="p-5 sm:p-6 rounded-xl bg-white border border-[#DCE5DF] hover:border-[#B5CFC2] transition-colors space-y-4 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#047857]">{t.ticketNumber}</span>
                      <span className="text-[#CBD5E1]">·</span>
                      <StatusBadge status={t.status} size="sm" />
                      <span className="text-[#CBD5E1]">·</span>
                      <PriorityBadge priority={t.priority} size="sm" />
                    </div>
                    <h3 className="text-base font-bold text-[#111C17]">{t.title}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#52645B]">
                      <span>
                        Client: <strong className="text-[#111C17]">{t.clientCompany}</strong> ({t.clientName})
                      </span>
                      <span>·</span>
                      <span>
                        {t.category}
                        {t.subcategory ? ` / ${t.subcategory}` : ''}
                      </span>
                      {t.location && (
                        <>
                          <span>·</span>
                          <span>{t.location}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right sm:shrink-0">
                    <span className="font-mono text-base font-bold text-[#111C17] tabular-nums block">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}.00
                    </span>
                    <span className="text-[11px] text-[#059669] font-medium block">
                      Escrow Protected
                    </span>
                  </div>
                </div>

                <p className="text-[#3A4D43] bg-[#F8FAF9] p-3.5 rounded-lg border border-[#E7EFEA] leading-relaxed text-xs">
                  {t.detailedDescription || t.shortDescription}
                </p>

                <div className="pt-2 border-t border-[#EDF3EF] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 font-mono text-[11px] text-[#52645B] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#7A8F84]" />
                      SLA Target: {formatTime(t.slaDeadline)}
                    </span>
                    <span>·</span>
                    <span>Created: {formatDate(t.createdAt)}</span>
                  </div>

                  <button
                    onClick={() => handleClaimJob(t.id)}
                    disabled={claimingId === t.id}
                    className="px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white font-semibold rounded-lg text-xs cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {claimingId === t.id ? 'Locking Incident...' : 'Accept & Open Workspace'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Structured Ticket List Table for My Active Assignments & Completed/Resolved */
        <div className="bg-white border border-[#DCE5DF] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E4ECE7] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#111C17]">
              {activeTab === 'active'
                ? 'Active Assigned Tickets — Click any ticket to open workspace'
                : 'Completed & Resolved Tickets — Click any ticket to review'}
            </span>
            <span className="font-mono text-xs text-[#52645B] tabular-nums">
              {filteredList.length} ticket{filteredList.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredList.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-medium text-[#111C17]">No tickets match your current view</p>
              <p className="text-xs text-[#7A8F84]">
                {activeTab === 'active'
                  ? 'Claim an open ticket from the Open Pool tab to begin troubleshooting.'
                  : 'Resolved and closed tickets assigned to you will appear here.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F8FAF9] border-b border-[#E4ECE7] text-[#52645B] font-semibold">
                  <tr>
                    <th className="py-3 px-4 whitespace-nowrap">Ticket ID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Subject</th>
                    <th className="py-3 px-4 whitespace-nowrap">Client / Organization</th>
                    <th className="py-3 px-4 whitespace-nowrap">Category</th>
                    <th className="py-3 px-4 whitespace-nowrap">Severity</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 whitespace-nowrap">SLA Target</th>
                    <th className="py-3 px-4 whitespace-nowrap">Last Updated</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3EF]">
                  {filteredList.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => navigate(`/expert/query/${t.id}`)}
                      className="hover:bg-[#F4F9F6] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#047857] whitespace-nowrap">
                        {t.ticketNumber}
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <div className="font-semibold text-[#111C17] truncate">{t.title}</div>
                        {t.workLogs.length > 0 && (
                          <div className="text-[11px] text-[#7A8F84] font-mono tabular-nums mt-0.5">
                            {t.workLogs.length} work log{t.workLogs.length === 1 ? '' : 's'}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-[#111C17]">{t.clientName}</div>
                        <div className="text-[11px] text-[#7A8F84]">{t.clientCompany}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[#52645B]">
                        <div>{t.category}</div>
                        {t.subcategory && (
                          <div className="text-[11px] text-[#7A8F84]">{t.subcategory}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityBadge priority={t.priority} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] tabular-nums whitespace-nowrap">
                        {formatTime(t.slaDeadline)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] tabular-nums whitespace-nowrap">
                        {formatTime(t.updatedAt)}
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
                          <span>Open Ticket</span>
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
      )}
    </div>
  );
};
