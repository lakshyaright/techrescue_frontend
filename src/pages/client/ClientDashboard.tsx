import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  PlusCircle,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  Search,
  RotateCcw,
  Users
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { DailyTrendChart, CategoryBreakdownChart } from '../../components/charts/AnalyticsCharts';

const formatCreatedDate = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDateTimeShort = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

export const ClientDashboard: React.FC = () => {
  const { currentUser, users, refreshUsers } = useAuth();
  const { tickets, payments, refreshData } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshUsers(), refreshData()]);
    setIsRefreshing(false);
  };

  const totalQueries = tickets.length;
  const openQueries = tickets.filter((t) => t.status === 'OPEN').length;
  const inProgressQueries = tickets.filter((t) =>
    ['IN_PROGRESS', 'ON_HOLD', 'UNDER_OBSERVATION', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'WAITING_FOR_CLIENT'].includes(t.status)
  ).length;
  const resolvedQueries = tickets.filter((t) =>
    ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status)
  ).length;

  const criticalOpen = tickets.filter(
    (t) =>
      (t.priority === 'CRITICAL' || t.priority === 'HIGH') &&
      !['CLOSED', 'RESOLVED', 'CLIENT_CONFIRMED', 'CANCELLED'].includes(t.status)
  );

  const filteredTickets = tickets.filter((t) => {
    const q = search.toLowerCase();
    const assignedName = (t.assignedEngineerName || t.assignedExpertName || '').toLowerCase();
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      assignedName.includes(q);

    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'OPEN'
        ? t.status === 'OPEN'
        : statusFilter === 'IN_PROGRESS'
        ? ['IN_PROGRESS', 'ON_HOLD', 'UNDER_OBSERVATION', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'WAITING_FOR_CLIENT'].includes(t.status)
        : ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status);

    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const availableExperts = users.filter((u) => u.role === 'EXPERT' && u.isAvailable).slice(0, 4);
  const activeEscrowTotal = payments
    .filter((p) => p.status === 'ESCROW_HELD')
    .reduce((sum, p) => sum + p.amount, 0);

  const activeSpotlightTicket = tickets.find((t) =>
    ['IN_PROGRESS', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'OPEN'].includes(t.status)
  );

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            {currentUser.company || 'Overview'}
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            Ticket overview, SLA status, and active engineering progress
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            title="Sync latest data"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
          </button>

          <button
            onClick={() => navigate('/client/raise-query')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg btn-3d-green text-xs font-semibold cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Raise Query</span>
          </button>
        </div>
      </div>

      {/* High-Severity Incident Alert Strip */}
      {criticalOpen.length > 0 && (
        <div className="p-4 sm:px-5 rounded-xl panel-3d-green text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-100 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-xs font-semibold text-white">
                {criticalOpen.length} Priority Ticket{criticalOpen.length > 1 ? 's' : ''} Active · Priority SLA Active
              </p>
              <p className="text-[11px] text-emerald-100 mt-0.5">
                {criticalOpen[0].ticketNumber} — {criticalOpen[0].title}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/client/query/${criticalOpen[0].id}`)}
            className="px-3.5 py-2 rounded-lg btn-3d-white text-[#047857] font-semibold text-xs shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Open Ticket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="card-3d-static rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E4ECE7]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Total Tickets
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {totalQueries}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">Submitted by your account</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Awaiting Claim
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#111C17] tabular-nums mt-2">
            {openQueries}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">Queued for specialist assignment</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Active Remediation
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#059669] tabular-nums mt-2">
            {inProgressQueries}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">In progress & field dispatch</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
            Escrow Protected
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#047857] tabular-nums mt-2">
            ₹{activeEscrowTotal.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-[#52645B] mt-1 block">Held until resolution sign-off</span>
        </div>
      </div>

      {/* Active Ticket Lifecycle Tracker */}
      {activeSpotlightTicket && (
        <div className="p-5 sm:p-6 rounded-xl card-3d-static space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4ECE7]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono font-semibold text-xs text-[#047857]">
                  {activeSpotlightTicket.ticketNumber}
                </span>
                <span className="text-[#C7D6CE]">/</span>
                <PriorityBadge priority={activeSpotlightTicket.priority} size="sm" />
                <span className="text-[#C7D6CE]">/</span>
                <StatusBadge status={activeSpotlightTicket.status} size="sm" />
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#111C17] mt-1 truncate">
                {activeSpotlightTicket.title}
              </h2>
              <p className="text-xs text-[#52645B] mt-0.5">
                {activeSpotlightTicket.category}
                {activeSpotlightTicket.subcategory ? ` · ${activeSpotlightTicket.subcategory}` : ''}
              </p>
            </div>
            <button
              onClick={() => navigate(`/client/query/${activeSpotlightTicket.id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg btn-3d-green text-xs font-semibold cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <span>Inspect Ticket</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="space-y-1.5">
              <div className="h-1.5 w-full bg-[#059669] rounded-full" />
              <span className="font-semibold text-[#111C17] block text-[11px]">01. Raised</span>
              <span className="text-[10px] text-[#7A8F84] font-mono">Logged</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1.5 w-full rounded-full ${activeSpotlightTicket.isEscrowFunded ? 'bg-[#059669]' : 'bg-[#E4ECE7]'}`} />
              <span className="font-semibold text-[#111C17] block text-[11px]">02. Escrow</span>
              <span className="text-[10px] text-[#7A8F84] font-mono">{activeSpotlightTicket.isEscrowFunded ? 'Secured' : 'Pending'}</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1.5 w-full rounded-full ${activeSpotlightTicket.status !== 'OPEN' ? 'bg-[#059669]' : 'bg-[#A7F3D0]'}`} />
              <span className="font-semibold text-[#111C17] block text-[11px]">03. Specialist</span>
              <span className="text-[10px] text-[#7A8F84] font-mono">
                {activeSpotlightTicket.assignedEngineerName || activeSpotlightTicket.assignedExpertName || 'In Queue'}
              </span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1.5 w-full rounded-full ${['IN_PROGRESS', 'ON_SITE', 'TRAVELING', 'RESOLVED', 'CLIENT_CONFIRMED'].includes(activeSpotlightTicket.status) ? 'bg-[#10B981]' : 'bg-[#E4ECE7]'}`} />
              <span className="font-semibold text-[#111C17] block text-[11px]">04. Remediation</span>
              <span className="text-[10px] text-[#7A8F84] font-mono">{activeSpotlightTicket.status}</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1.5 w-full rounded-full ${['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(activeSpotlightTicket.status) ? 'bg-[#047857]' : 'bg-[#E4ECE7]'}`} />
              <span className="font-semibold text-[#111C17] block text-[11px]">05. Sign-Off</span>
              <span className="text-[10px] text-[#7A8F84] font-mono">{activeSpotlightTicket.isPaymentReleased ? 'Confirmed' : 'Pending'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl card-3d-static">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#111C17]">Ticket Resolution Velocity</h3>
              <p className="text-xs text-[#52645B]">Live 7-day operational volume across your account</p>
            </div>
            <span className="text-[11px] font-mono text-[#7A8F84] uppercase tracking-wider">7-Day Live</span>
          </div>
          <DailyTrendChart tickets={tickets} />
        </div>

        <div className="lg:col-span-4 p-5 sm:p-6 rounded-xl card-3d-static space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#111C17]">Category Distribution</h3>
            <p className="text-xs text-[#52645B]">Tickets grouped by technical domain</p>
          </div>
          <CategoryBreakdownChart tickets={tickets} />
        </div>
      </div>

      {/* Tickets Table */}
      <div className="rounded-xl card-3d-static overflow-hidden">
        <div className="p-4 border-b border-[#DCE5DF] bg-[#F4F7F5]/80 flex flex-col md:flex-row gap-3 items-center justify-between text-xs">
          <div className="flex items-center gap-1 bg-[#E5EEE8] p-1 rounded-lg w-full md:w-auto overflow-x-auto">
            {([
              { key: 'ALL', label: `All (${tickets.length})` },
              { key: 'OPEN', label: `Open (${openQueries})` },
              { key: 'IN_PROGRESS', label: `Active (${inProgressQueries})` },
              { key: 'RESOLVED', label: `Resolved (${resolvedQueries})` }
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-white text-[#047857]'
                    : 'text-[#52645B] hover:text-[#111C17]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A8F84]" />
              <input
                type="text"
                placeholder="Filter ticket ID, subject, engineer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg input-3d"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg input-3d cursor-pointer"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">P1 - Critical</option>
              <option value="HIGH">P2 - High</option>
              <option value="MEDIUM">P3 - Medium</option>
              <option value="LOW">P4 - Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F7F5]/60 border-b border-[#DCE5DF] font-mono text-[10px] text-[#7A8F84] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Ticket ID</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Subject</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Category</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Severity</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Status</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">SLA Target</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Created Date</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Last Update Time</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Assigned Engineer</th>
                <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EFEA]">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#7A8F84]">
                    <p className="font-semibold text-[#111C17] mb-1">No matching tickets found</p>
                    <p className="text-[11px]">Adjust filters or raise a new ticket above.</p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => {
                  const assignedName = t.assignedEngineerName || t.assignedExpertName;
                  return (
                    <tr key={t.id} className="hover:bg-[#F4F7F5]/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#047857] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => navigate(`/client/query/${t.id}`)}
                          className="hover:underline cursor-pointer"
                        >
                          {t.ticketNumber}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <span className="font-semibold text-[#111C17] block truncate">{t.title}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="block font-medium text-[#111C17]">{t.category}</span>
                        {t.subcategory && (
                          <span className="text-[10px] text-[#7A8F84] block truncate max-w-[150px]">
                            {t.subcategory}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityBadge priority={t.priority} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] whitespace-nowrap tabular-nums">
                        {formatDateTimeShort(t.slaDeadline)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] whitespace-nowrap tabular-nums">
                        {formatCreatedDate(t.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52645B] whitespace-nowrap tabular-nums">
                        {formatDateTimeShort(t.updatedAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {assignedName ? (
                          <span className="font-semibold text-[#111C17]">{assignedName}</span>
                        ) : (
                          <span className="text-[#7A8F84]">Awaiting Assignment</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => navigate(`/client/query/${t.id}`)}
                          className="px-3 py-1.5 rounded-lg btn-3d-white font-semibold text-xs cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Available Remote Specialists */}
      <div className="rounded-xl card-3d-static overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#059669]" />
            <h3 className="font-display text-sm font-bold text-[#111C17]">Available Remote Specialists</h3>
          </div>
          <button
            onClick={() => navigate('/client/experts')}
            className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
          >
            View Directory ({users.filter((u) => u.role === 'EXPERT').length})
          </button>
        </div>

        <div className="divide-y divide-[#E7EFEA]">
          {availableExperts.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#7A8F84]">
              No specialists marked online right now.
            </div>
          ) : (
            availableExperts.map((exp) => (
              <div
                key={exp.id}
                className="px-5 py-3.5 hover:bg-[#F4F7F5]/70 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg btn-3d-green font-display font-semibold flex items-center justify-center text-xs shrink-0">
                    {exp.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#111C17] text-xs truncate">{exp.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                    </div>
                    <span className="text-[11px] text-[#52645B] block truncate">
                      {exp.title || 'Principal Cloud Architect'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="font-mono font-semibold text-xs text-[#111C17] block tabular-nums">
                      {exp.hourlyRate ? `₹${exp.hourlyRate}/hr` : 'On-Demand'}
                    </span>
                    <span className="text-[10px] text-[#059669] font-medium block">Available</span>
                  </div>
                  <button
                    onClick={() => navigate('/client/experts')}
                    className="px-2.5 py-1.5 rounded-lg btn-3d-white font-semibold text-[11px] cursor-pointer"
                  >
                    Align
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
