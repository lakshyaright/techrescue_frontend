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

  useEffect(() => {
    handleRefresh();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setIsRefreshing(false);
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch =
      t.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.shortDescription.toLowerCase().includes(search.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    const matchesType =
      ticketTypeFilter === 'ALL' ? true :
      ticketTypeFilter === 'INC' ? t.ticketNumber.startsWith('INC') :
      t.ticketNumber.startsWith('SER');

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesType;
  });

  const incCount = tickets.filter(t => t.ticketNumber.startsWith('INC')).length;
  const serCount = tickets.filter(t => t.ticketNumber.startsWith('SER')).length;

  const exportCSV = () => {
    const headers = ['Ticket Number', 'Title', 'Category', 'Priority', 'Status', 'Cost', 'Created At'];
    const rows = filteredTickets.map(t => [
      t.ticketNumber,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.priority,
      t.status,
      t.estimatedCost,
      t.createdAt
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `techrescue_query_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            Live Registry · {tickets.length} Records
          </span>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
            Query & Incident History
          </h1>
          <p className="text-xs text-[#52645B] mt-1">
            Complete audit ledger of technical incidents (INC) and service requests (SER)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            title="Reload from PostgreSQL"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Sync History'}</span>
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
              Class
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
                placeholder="Search ticket #, title, category..."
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
              <option value="OPEN">Open (Awaiting Claim)</option>
              <option value="ASSIGNED">Assigned to Specialist</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="TRAVELING">Field Tech En Route</option>
              <option value="ON_SITE">Field Tech On Site</option>
              <option value="WAITING_FOR_CLIENT">Awaiting Client</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLIENT_CONFIRMED">Confirmed & Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg input-3d cursor-pointer"
            >
              <option value="ALL">All Priorities</option>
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
                <th className="py-3 px-4 font-medium">Ticket ID</th>
                <th className="py-3 px-4 font-medium">Issue Summary</th>
                <th className="py-3 px-4 font-medium">Stack</th>
                <th className="py-3 px-4 font-medium">Severity</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">SLA Target</th>
                <th className="py-3 px-4 font-medium text-right">Escrow</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EFEA]">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-[#7A8F84]">
                    <FileText className="w-7 h-7 text-[#C7D6CE] mx-auto mb-2" />
                    <p className="font-semibold text-[#111C17] text-sm">No tickets match the current filters</p>
                    <p className="text-xs text-[#52645B] mt-0.5">
                      Clear your filters or click "Raise Query" to submit a new INC or SER request.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F4F7F5]/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold whitespace-nowrap">
                      <span className={t.ticketNumber.startsWith('INC') ? 'text-[#111C17]' : 'text-[#047857]'}>
                        {t.ticketNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-semibold text-[#111C17] block truncate">{t.title}</span>
                      <span className="text-[11px] text-[#52645B] truncate block mt-0.5">
                        {t.shortDescription}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#52645B] whitespace-nowrap">
                      <span className="block font-medium text-[#111C17]">{t.category}</span>
                      <span className="text-[10px] text-[#7A8F84]">{t.environment}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={t.priority} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-[#52645B] font-mono text-[11px] whitespace-nowrap tabular-nums">
                      {new Date(t.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#047857] text-right whitespace-nowrap tabular-nums">
                      ₹{t.estimatedCost.toLocaleString('en-IN')}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
