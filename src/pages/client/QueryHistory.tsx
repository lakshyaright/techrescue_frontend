import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import {
  Search,
  Download,
  PlusCircle,
  RotateCcw,
  FileText
} from 'lucide-react';

const formatCreatedDate = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatUpdateTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const formatSlaTarget = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

export const QueryHistory: React.FC = () => {
  const { tickets, refreshData } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const initialQuery = new URLSearchParams(location.search).get('q') || '';
  const [search, setSearch] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [ticketTypeFilter, setTicketTypeFilter] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('q');
    if (q !== null) setSearch(q);
  }, [location.search]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setIsRefreshing(false);
  };

  const filteredTickets = tickets.filter((t) => {
    const assignedName = (t.assignedEngineerName || t.assignedExpertName || '').toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.shortDescription.toLowerCase().includes(q) ||
      (t.category && t.category.toLowerCase().includes(q)) ||
      (t.subcategory && t.subcategory.toLowerCase().includes(q)) ||
      assignedName.includes(q);

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    const matchesType =
      ticketTypeFilter === 'ALL'
        ? true
        : ticketTypeFilter === 'INC'
        ? t.ticketNumber.startsWith('INC')
        : t.ticketNumber.startsWith('SER');

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesType;
  });

  const incCount = tickets.filter((t) => t.ticketNumber.startsWith('INC')).length;
  const serCount = tickets.filter((t) => t.ticketNumber.startsWith('SER')).length;

  const exportCSV = () => {
    const headers = [
      'Ticket ID',
      'Subject',
      'Category',
      'Subcategory',
      'Severity',
      'Status',
      'SLA Target',
      'Created Date',
      'Last Update Time',
      'Assigned Engineer'
    ];
    const rows = filteredTickets.map((t) => [
      t.ticketNumber,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.category}"`,
      `"${t.subcategory || ''}"`,
      t.priority,
      t.status,
      `"${formatSlaTarget(t.slaDeadline)}"`,
      `"${formatCreatedDate(t.createdAt)}"`,
      `"${formatUpdateTime(t.updatedAt)}"`,
      `"${t.assignedEngineerName || t.assignedExpertName || 'Unassigned'}"`
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `techrescue_all_tickets_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            Live Registry · {tickets.length} Tickets
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            All Tickets
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            Complete list of your submitted incidents (INC) and service requests (SER)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            title="Reload from database"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Tickets'}</span>
          </button>

          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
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

      <div className="card-3d-static rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#DCE5DF] bg-[#F4F7F5]/80 space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-medium text-[#7A8F84] uppercase tracking-wider mr-1">
              Type
            </span>
            <button
              type="button"
              onClick={() => setTicketTypeFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                ticketTypeFilter === 'ALL' ? 'btn-3d-green' : 'btn-3d-white'
              }`}
            >
              All ({tickets.length})
            </button>
            <button
              type="button"
              onClick={() => setTicketTypeFilter('INC')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                ticketTypeFilter === 'INC' ? 'btn-3d-green' : 'btn-3d-white'
              }`}
            >
              INC · Incidents ({incCount})
            </button>
            <button
              type="button"
              onClick={() => setTicketTypeFilter('SER')}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                ticketTypeFilter === 'SER' ? 'btn-3d-green' : 'btn-3d-white'
              }`}
            >
              SER · Service Requests ({serCount})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A8F84]" />
              <input
                type="text"
                placeholder="Search ticket ID, subject, category, engineer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg input-3d"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg input-3d cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">WIP (In Progress)</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="UNDER_OBSERVATION">Under Observation</option>
              <option value="TRAVELING">En Route</option>
              <option value="ON_SITE">On-Site</option>
              <option value="WAITING_FOR_CLIENT">Pending Client Confirmation</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLIENT_CONFIRMED">Confirmed</option>
              <option value="CLOSED">Closed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg input-3d cursor-pointer"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">P1 - Critical</option>
              <option value="HIGH">P2 - High</option>
              <option value="MEDIUM">P3 - Medium</option>
              <option value="LOW">P4 - Low</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg input-3d cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Cloud Infrastructure">Cloud Infrastructure</option>
              <option value="Network & Firewall">Network & Firewall</option>
              <option value="Security & Compliance">Security & Compliance</option>
              <option value="Hardware & Servers">Hardware & Servers</option>
              <option value="Software & DevOps">Software & DevOps</option>
              <option value="Datacenter & Storage">Datacenter & Storage</option>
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
                  <td colSpan={10} className="py-14 text-center text-[#7A8F84]">
                    <FileText className="w-7 h-7 text-[#C7D6CE] mx-auto mb-2" />
                    <p className="font-semibold text-[#111C17] text-sm">
                      No tickets match the current filters
                    </p>
                    <p className="text-xs text-[#52645B] mt-0.5">
                      Clear your filters or click "Raise Query" to submit a new ticket.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => {
                  const assignedName = t.assignedEngineerName || t.assignedExpertName;
                  return (
                    <tr key={t.id} className="hover:bg-[#F4F7F5]/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => navigate(`/client/query/${t.id}`)}
                          className="text-[#047857] hover:underline cursor-pointer"
                        >
                          {t.ticketNumber}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <span className="font-semibold text-[#111C17] block truncate">
                          {t.title}
                        </span>
                        {t.shortDescription && t.shortDescription !== t.title && (
                          <span className="text-[11px] text-[#52645B] truncate block mt-0.5">
                            {t.shortDescription}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="block font-medium text-[#111C17]">{t.category}</span>
                        {t.subcategory && (
                          <span className="text-[10px] text-[#7A8F84] block truncate max-w-[160px]">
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
                      <td className="py-3.5 px-4 text-[#52645B] font-mono text-[11px] whitespace-nowrap tabular-nums">
                        {formatSlaTarget(t.slaDeadline)}
                      </td>
                      <td className="py-3.5 px-4 text-[#52645B] font-mono text-[11px] whitespace-nowrap tabular-nums">
                        {formatCreatedDate(t.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-[#52645B] font-mono text-[11px] whitespace-nowrap tabular-nums">
                        {formatUpdateTime(t.updatedAt)}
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
    </div>
  );
};
