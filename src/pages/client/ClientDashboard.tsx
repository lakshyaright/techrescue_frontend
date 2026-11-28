import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  PlusCircle,
  ArrowRight,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Search,
  RotateCcw,
  Users
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { DailyTrendChart, CategoryBreakdownChart } from '../../components/charts/AnalyticsCharts';

export const ClientDashboard: React.FC = () => {
  const { currentUser, users, refreshUsers } = useAuth();
  const { tickets, activityLogs, payments, refreshData } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    handleRefresh();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshUsers(), refreshData()]);
    setIsRefreshing(false);
  };

  const totalQueries = tickets.length;
  const openQueries = tickets.filter(t => t.status === 'OPEN').length;
  const inProgressQueries = tickets.filter(t => ['IN_PROGRESS', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'WAITING_FOR_CLIENT'].includes(t.status)).length;
  const resolvedQueries = tickets.filter(t => ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status)).length;

  const criticalOpen = tickets.filter(t => (t.priority === 'CRITICAL' || t.priority === 'HIGH') && t.status !== 'CLOSED' && t.status !== 'RESOLVED');

  const filteredTickets = tickets.filter(t => {
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ? true :
      statusFilter === 'OPEN' ? t.status === 'OPEN' :
      statusFilter === 'IN_PROGRESS' ? ['IN_PROGRESS', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'WAITING_FOR_CLIENT'].includes(t.status) :
      ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(t.status);

    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const availableExperts = users.filter(u => u.role === 'EXPERT' && u.isAvailable).slice(0, 3);
  const activeEscrowTotal = payments
    .filter(p => p.status === 'ESCROW_HELD')
    .reduce((sum, p) => sum + p.amount, 0);

  const activeSpotlightTicket = tickets.find(t => ['IN_PROGRESS', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'OPEN'].includes(t.status));

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E5EB]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 block mb-1">
            {currentUser.company || 'Enterprise Infrastructure Console'}
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Incident escalation overview, SLA governance, and specialist dispatch
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            onClick={() => navigate('/client/experts')}
            className="px-3.5 py-2 rounded-md border border-[#D4D9E2] text-xs font-semibold text-[#0F172A] bg-white hover:border-[#0F172A] transition-colors cursor-pointer"
          >
            Browse Specialists
          </button>

          <button
            onClick={() => navigate('/client/raise-query')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Raise Query</span>
          </button>
        </div>
      </div>

      {/* High-Severity Incident Alert Strip */}
      {criticalOpen.length > 0 && (
        <div className="p-4 sm:px-5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-[#BE123C] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-xs font-semibold text-[#881337]">
                {criticalOpen.length} High-Severity Incident{criticalOpen.length > 1 ? 's' : ''} Active · 15-Minute P1 SLA Window Enforced
              </p>
              <p className="text-[11px] text-[#9F1239] mt-0.5">
                {criticalOpen[0].ticketNumber} — {criticalOpen[0].title}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/client/query/${criticalOpen[0].id}`)}
            className="px-3.5 py-2 rounded-md bg-[#BE123C] hover:bg-[#9F1239] text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Open War Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unified Architectural 4-Column KPI Strip */}
      <div className="bg-white rounded-lg border border-[#E2E5EB] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E2E5EB]">
        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Total Queries
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {totalQueries}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Recorded in ledger</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Awaiting Claim
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#B45309] tabular-nums mt-2">
            {openQueries}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Queued for specialist lock</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Active Remediation
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1E40AF] tabular-nums mt-2">
            {inProgressQueries}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Diagnostics & dispatch</span>
        </div>

        <div className="p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
            Escrow Protected
          </span>
          <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#047857] tabular-nums mt-2">
            ₹{activeEscrowTotal.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Held until resolution sign-off</span>
        </div>
      </div>

      {/* Active Incident Lifecycle Tracker */}
      {activeSpotlightTicket && (
        <div className="p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E5EB]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono font-semibold text-xs text-[#1E40AF]">
                  {activeSpotlightTicket.ticketNumber}
                </span>
                <span className="text-slate-300">/</span>
                <PriorityBadge priority={activeSpotlightTicket.priority} size="sm" />
                <span className="text-slate-300">/</span>
                <StatusBadge status={activeSpotlightTicket.status} size="sm" />
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] mt-1 truncate">
                {activeSpotlightTicket.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeSpotlightTicket.category} · {activeSpotlightTicket.environment}
              </p>
            </div>
            <button
              onClick={() => navigate(`/client/query/${activeSpotlightTicket.id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0C1017] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <span>Manage Incident</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="space-y-1.5">
              <div className="h-1 w-full bg-[#047857] rounded-xs" />
              <span className="font-semibold text-[#0F172A] block text-[11px]">01. Raised</span>
              <span className="text-[10px] text-slate-400 font-mono">Logged</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1 w-full rounded-xs ${activeSpotlightTicket.isEscrowFunded ? 'bg-[#047857]' : 'bg-[#E2E5EB]'}`} />
              <span className="font-semibold text-[#0F172A] block text-[11px]">02. Escrow</span>
              <span className="text-[10px] text-slate-400 font-mono">{activeSpotlightTicket.isEscrowFunded ? 'Secured' : 'Pending'}</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1 w-full rounded-xs ${activeSpotlightTicket.status !== 'OPEN' ? 'bg-[#047857]' : 'bg-[#D97706]'}`} />
              <span className="font-semibold text-[#0F172A] block text-[11px]">03. Specialist</span>
              <span className="text-[10px] text-slate-400 font-mono">{activeSpotlightTicket.status !== 'OPEN' ? 'Locked' : 'In Queue'}</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1 w-full rounded-xs ${['IN_PROGRESS', 'ON_SITE', 'TRAVELING', 'RESOLVED', 'CLIENT_CONFIRMED'].includes(activeSpotlightTicket.status) ? 'bg-[#1E40AF]' : 'bg-[#E2E5EB]'}`} />
              <span className="font-semibold text-[#0F172A] block text-[11px]">04. Remediation</span>
              <span className="text-[10px] text-slate-400 font-mono">{activeSpotlightTicket.status}</span>
            </div>
            <div className="space-y-1.5">
              <div className={`h-1 w-full rounded-xs ${['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED'].includes(activeSpotlightTicket.status) ? 'bg-[#047857]' : 'bg-[#E2E5EB]'}`} />
              <span className="font-semibold text-[#0F172A] block text-[11px]">05. Sign-Off</span>
              <span className="text-[10px] text-slate-400 font-mono">{activeSpotlightTicket.isPaymentReleased ? 'Released' : 'Vault Held'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">Query Resolution Velocity</h3>
              <p className="text-xs text-slate-500">Live 7-day operational volume across your account</p>
            </div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">7-Day Live</span>
          </div>
          <DailyTrendChart tickets={tickets} />
        </div>

        <div className="lg:col-span-4 p-5 sm:p-6 rounded-lg border border-[#E2E5EB] bg-white space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F172A]">Stack Distribution</h3>
            <p className="text-xs text-slate-500">Incidents grouped by infrastructure domain</p>
          </div>
          <CategoryBreakdownChart tickets={tickets} />
        </div>
      </div>

      {/* Incident Ledger Table */}
      <div className="rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
        <div className="p-4 border-b border-[#E2E5EB] bg-[#F9FAFB] flex flex-col md:flex-row gap-3 items-center justify-between text-xs">
          {/* Segmented Status Tabs */}
          <div className="flex items-center gap-1 bg-[#EBEEF3] p-1 rounded-md w-full md:w-auto overflow-x-auto">
            {([
              { key: 'ALL', label: `All (${tickets.length})` },
              { key: 'OPEN', label: `Open (${openQueries})` },
              { key: 'IN_PROGRESS', label: `Active (${inProgressQueries})` },
              { key: 'RESOLVED', label: `Resolved (${resolvedQueries})` }
            ] as const).map(tab => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter ticket # or issue..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] bg-white"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] bg-white cursor-pointer"
            >
              <option value="ALL">All Priorities</option>
              <option value="CRITICAL">P1 - Critical</option>
              <option value="HIGH">P2 - High</option>
              <option value="MEDIUM">P3 - Medium</option>
              <option value="LOW">P4 - Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9FAFB] border-b border-[#E2E5EB] font-mono text-[10px] text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-medium">Ticket ID</th>
                <th className="py-3 px-4 font-medium">Issue Summary</th>
                <th className="py-3 px-4 font-medium">Stack</th>
                <th className="py-3 px-4 font-medium">Severity</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Escrow</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EB]">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-700 mb-1">No matching tickets found</p>
                    <p className="text-[11px]">Adjust filters or raise a new incident ticket above.</p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1E40AF] whitespace-nowrap">
                      {t.ticketNumber}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <span className="font-semibold text-[#0F172A] block truncate">{t.title}</span>
                      <span className="text-[11px] text-slate-500 truncate block mt-0.5">{t.shortDescription}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      <span className="block font-medium text-[#0F172A]">{t.category}</span>
                      <span className="text-[10px] text-slate-400">{t.environment}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={t.priority} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right whitespace-nowrap">
                      <div className="font-semibold text-[#0F172A]">₹{t.estimatedCost.toLocaleString('en-IN')}</div>
                      <span className={`text-[10px] font-sans ${t.isEscrowFunded ? 'text-[#047857]' : 'text-slate-400'}`}>
                        {t.isEscrowFunded ? 'Secured' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => navigate(`/client/query/${t.id}`)}
                        className="px-3 py-1.5 rounded-md border border-[#E2E5EB] hover:border-[#1E40AF] text-[#0F172A] hover:text-[#1E40AF] font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Available Specialists & Activity Stream (Single-Elevation Hairline Rows) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1E40AF]" />
              <h3 className="font-display text-sm font-bold text-[#0F172A]">Available Remote Specialists</h3>
            </div>
            <button
              onClick={() => navigate('/client/experts')}
              className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer"
            >
              View Directory ({users.filter(u => u.role === 'EXPERT').length})
            </button>
          </div>

          <div className="divide-y divide-[#E2E5EB]">
            {availableExperts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No specialists marked online right now.
              </div>
            ) : (
              availableExperts.map((exp) => (
                <div key={exp.id} className="px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-[#0C1017] text-white font-display font-semibold flex items-center justify-center text-xs shrink-0">
                      {exp.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#0F172A] text-xs truncate">{exp.name}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                      </div>
                      <span className="text-[11px] text-slate-500 block truncate">
                        {exp.title || 'Principal Cloud Architect'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono font-semibold text-xs text-[#0F172A] block tabular-nums">
                        {exp.hourlyRate ? `₹${exp.hourlyRate}/hr` : 'On-Demand'}
                      </span>
                      <span className="text-[10px] text-[#047857] font-medium block">Available</span>
                    </div>
                    <button
                      onClick={() => navigate('/client/experts')}
                      className="px-2.5 py-1.5 rounded-md border border-[#E2E5EB] hover:border-[#0F172A] text-[#0F172A] font-semibold text-[11px] cursor-pointer"
                    >
                      Align
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EB] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <h3 className="font-display text-sm font-bold text-[#0F172A]">Live Activity Stream</h3>
            </div>
            <button
              onClick={() => navigate('/client/activity')}
              className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer"
            >
              Full Log
            </button>
          </div>

          <div className="divide-y divide-[#E2E5EB]">
            {activityLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No recent activity recorded.
              </div>
            ) : (
              activityLogs.slice(0, 4).map((act) => (
                <div key={act.id} className="px-5 py-3.5 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F172A]">{act.userName}</span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-700 font-medium">{act.action}</p>
                  <p className="text-slate-500 text-[11px] line-clamp-1">{act.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
