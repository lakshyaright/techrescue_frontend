import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { MapPin, Radio, ArrowRight, RotateCcw, Users, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../components/common/Badge';

export const EngineerMap: React.FC = () => {
  const { users, refreshUsers } = useAuth();
  const { tickets, refreshData } = useData();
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

  // Strictly real field engineers from PostgreSQL database
  const dbEngineers = users.filter((u) => u.role === 'ENGINEER');

  const [selectedEngineerId, setSelectedEngineerId] = useState<string>('');

  useEffect(() => {
    if (dbEngineers.length > 0 && !dbEngineers.some((e) => e.id === selectedEngineerId)) {
      setSelectedEngineerId(dbEngineers[0].id);
    }
  }, [dbEngineers, selectedEngineerId]);

  const selectedEngineer = dbEngineers.find((e) => e.id === selectedEngineerId) || dbEngineers[0] || null;

  const engineerTickets = selectedEngineer
    ? tickets.filter((t) => t.assignedEngineerId === selectedEngineer.id)
    : [];

  const activeEngineerTicket = engineerTickets.find((t) =>
    ['ASSIGNED', 'TRAVELING', 'ON_SITE', 'IN_PROGRESS'].includes(t.status)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Field Engineer Dispatch Directory &amp; Coverage
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live registered field engineers and active on-site dispatches from PostgreSQL database
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#059669]' : ''}`} />
          <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
        </button>
      </div>

      {dbEngineers.length === 0 ? (
        <div className="card-3d-static rounded-xl p-12 text-center space-y-2">
          <Users className="w-8 h-8 text-emerald-600 mx-auto opacity-75" />
          <h2 className="font-display text-base font-bold text-[#111C17]">
            No Field Engineers in Database Yet
          </h2>
          <p className="text-xs text-[#52645B] max-w-md mx-auto">
            Only registered engineer accounts stored in PostgreSQL appear here. Register a field engineer account to view coverage and active dispatches.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Database Engineer Selector List */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Registered Engineers ({dbEngineers.length})
            </h3>
            <div className="space-y-3">
              {dbEngineers.map((eng) => {
                const isSelected = selectedEngineer?.id === eng.id;
                const assignedCount = tickets.filter((t) => t.assignedEngineerId === eng.id).length;
                return (
                  <div
                    key={eng.id}
                    onClick={() => setSelectedEngineerId(eng.id)}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span className="font-bold text-slate-900 truncate">{eng.name}</span>
                      <span className="text-[10px] font-mono text-emerald-700 shrink-0">
                        {eng.isAvailable ? 'Available' : 'Busy'}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] mb-2">
                      {eng.location || 'Location not specified'}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                      <span className="flex items-center gap-1 font-semibold text-emerald-700 truncate">
                        <Radio className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">{eng.title || 'Field Engineer'}</span>
                      </span>
                      <span className="text-slate-600 font-mono shrink-0">
                        {assignedCount} Assigned
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Engineer Live Database Details */}
          {selectedEngineer && (
            <div className="lg:col-span-7 rounded-xl card-3d-static p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{selectedEngineer.name}</h3>
                    <span className="text-xs text-slate-500">
                      {selectedEngineer.location || 'Base location not updated'} · {selectedEngineer.email}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-semibold">
                    {selectedEngineer.isAvailable ? 'Available for Dispatch' : 'Currently Unavailable'}
                  </span>
                </div>

                {/* Live Coverage Panel */}
                <div className="w-full h-52 panel-3d-green rounded-xl relative overflow-hidden flex items-center justify-center p-4">
                  <div className="absolute w-44 h-44 rounded-full border border-white/20" />
                  <div className="absolute w-32 h-32 rounded-full border border-white/30" />
                  <div className="absolute w-20 h-20 rounded-full border border-white/45" />
                  <div className="absolute inset-0 bg-arch-grid-green opacity-60" />

                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="w-9 h-9 rounded-full bg-white text-[#047857] flex items-center justify-center">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-white mt-2">
                      {selectedEngineer.name}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-100 mt-0.5">
                      {selectedEngineer.location || 'Base station pending'}
                    </span>
                  </div>
                </div>

                {/* Real DB Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-semibold">Hourly Rate</span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5 tabular-nums">
                      {selectedEngineer.hourlyRate ? `₹${selectedEngineer.hourlyRate}/hr` : 'Not set'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-semibold">Completed Jobs</span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5 tabular-nums">
                      {selectedEngineer.completedJobsCount || 0}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-semibold">Verification</span>
                    <span className="font-bold text-slate-800 block mt-0.5 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {selectedEngineer.verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              {activeEngineerTicket ? (
                <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-900">Active Assigned Incident:</span>
                      <StatusBadge status={activeEngineerTicket.status} size="sm" />
                    </div>
                    <span className="font-mono text-slate-700 block truncate">
                      {activeEngineerTicket.ticketNumber} · {activeEngineerTicket.title}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate(`/client/query/${activeEngineerTicket.id}`)}
                    className="px-3 py-1.5 btn-3d-green rounded-lg font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Inspect Ticket</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                  No active on-site incident currently assigned to {selectedEngineer.name}.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
