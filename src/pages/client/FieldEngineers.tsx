import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { User } from '../../types';
import { Search, Star, MapPin, Wrench, ShieldCheck, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const FieldEngineers: React.FC = () => {
  const { users, refreshUsers } = useAuth();
  const { tickets, assignEngineerToTicket } = useData();

  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [selectedEngineer, setSelectedEngineer] = useState<User | null>(null);
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [targetTicketId, setTargetTicketId] = useState<string>('');
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    handleRefresh();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshUsers();
    setIsRefreshing(false);
  };

  const engineers = users.filter(u => u.role === 'ENGINEER');

  const uniqueLocations = Array.from(
    new Set(engineers.map(e => e.location?.trim()).filter(Boolean) as string[])
  );

  const filteredEngineers = engineers.filter(eng => {
    const matchesSearch =
      eng.name.toLowerCase().includes(search.toLowerCase()) ||
      (eng.skills && eng.skills.some(s => s.toLowerCase().includes(search.toLowerCase()))) ||
      (eng.location && eng.location.toLowerCase().includes(search.toLowerCase())) ||
      (eng.title && eng.title.toLowerCase().includes(search.toLowerCase()));

    const matchesCity = selectedCity === 'ALL' || (eng.location && eng.location.includes(selectedCity));

    return matchesSearch && matchesCity;
  });

  const activeTickets = tickets.filter(t => t.status !== 'CLOSED' && t.status !== 'RESOLVED');

  const handleDispatchSubmit = async () => {
    if (!selectedEngineer || !targetTicketId) return;
    const res = await assignEngineerToTicket(targetTicketId, selectedEngineer.id);
    if (res.success) {
      setDispatchSuccess(`Field Engineer ${selectedEngineer.name} has been dispatched!`);
      setTimeout(() => {
        setDispatchModalOpen(false);
        setDispatchSuccess(null);
      }, 1500);
    } else {
      alert(res.error || 'Failed to dispatch engineer');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            On-Demand Field Engineers
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live registered field engineers fetched directly from PostgreSQL ({engineers.length} registered)
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
          <span>{isRefreshing ? 'Syncing...' : 'Sync DB'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search engineers by name, location, title, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Dynamic Location Filter Tabs from Database */}
        {uniqueLocations.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              onClick={() => setSelectedCity('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                selectedCity === 'ALL'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Locations ({engineers.length})
            </button>
            {uniqueLocations.map((loc) => (
              <button
                key={loc}
                onClick={() => setSelectedCity(loc)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedCity === loc
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Engineers Grid or Empty State */}
      {filteredEngineers.length === 0 ? (
        <div className="p-12 rounded-xl card-3d-static text-center space-y-2">
          <Wrench className="w-7 h-7 text-emerald-600 mx-auto opacity-75" />
          <h3 className="text-sm font-bold text-slate-900">
            {engineers.length === 0 ? 'No Field Engineers Registered Yet' : 'No Matching Engineers Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {engineers.length === 0
              ? 'Only real field engineers stored in the PostgreSQL database are shown here. Add or register an Engineer account to see them listed.'
              : 'Try adjusting your search keywords or location filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEngineers.map((eng) => (
            <div
              key={eng.id}
              className="p-6 rounded-xl card-3d-static flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-700 text-white font-bold text-base flex items-center justify-center shrink-0">
                      {eng.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{eng.name}</span>
                        {eng.verified && (
                          <span title="Verified Engineer">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-500">{eng.title || 'Field Engineer'}</p>
                      <div className="flex items-center gap-2.5 text-[11px] text-slate-500 mt-1">
                        {(eng.reviewsCount ?? 0) > 0 && (
                          <>
                            <span className="flex items-center gap-0.5 text-emerald-600 font-semibold">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>{eng.rating}</span>
                            </span>
                            <span>·</span>
                          </>
                        )}
                        <span>{eng.experienceYears || 0} yrs exp</span>
                        <span>·</span>
                        <span>{eng.completedJobsCount || 0} Jobs</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      {eng.hourlyRate ? `₹${eng.hourlyRate}/hr` : 'On Request'}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-medium block">
                      {eng.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Base: {eng.location || 'Location not set'}</span>
                </div>

                {eng.bio && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {eng.bio}
                  </p>
                )}

                {eng.skills && eng.skills.length > 0 && (
                  <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-100 flex flex-wrap gap-x-2 gap-y-1">
                    <span className="font-semibold text-slate-400">Skills:</span>
                    {eng.skills.map((sk, idx) => (
                      <span key={idx} className="font-medium text-slate-700">
                        {sk}{idx < (eng.skills?.length || 0) - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedEngineer(eng)}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  View Profile
                </button>

                <button
                  onClick={() => {
                    setSelectedEngineer(eng);
                    setTargetTicketId(activeTickets[0]?.id || '');
                    setDispatchModalOpen(true);
                  }}
                  className="px-4 py-2 btn-3d-green rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Dispatch to Site</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Engineer Detail Modal */}
      {selectedEngineer && !dispatchModalOpen && (
        <Modal
          isOpen={!!selectedEngineer}
          onClose={() => setSelectedEngineer(null)}
          title={selectedEngineer.name}
          subtitle={selectedEngineer.title}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-500">Service Base</span>
                <span className="font-bold text-slate-900 block mt-0.5">{selectedEngineer.location}</span>
              </div>
              <div>
                <span className="text-slate-500">Experience</span>
                <span className="font-bold text-slate-900 block mt-0.5">{selectedEngineer.experienceYears} Years</span>
              </div>
              <div>
                <span className="text-slate-500">Field Track Record</span>
                <span className="font-bold text-slate-900 block mt-0.5">{selectedEngineer.completedJobsCount} Site Jobs</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-900 block mb-1">Equipment & Capabilities</span>
              <p className="text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                {selectedEngineer.bio}
              </p>
            </div>

            <div>
              <span className="font-bold text-slate-900 block mb-1">Field Certifications</span>
              <ul className="space-y-1 text-slate-700">
                {selectedEngineer.certifications?.map((c, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setDispatchModalOpen(true)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold"
              >
                Proceed with Dispatch
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Dispatch to Site Modal */}
      {dispatchModalOpen && selectedEngineer && (
        <Modal
          isOpen={dispatchModalOpen}
          onClose={() => setDispatchModalOpen(false)}
          title={`Dispatch ${selectedEngineer.name} to Incident`}
          subtitle="Direct on-site field assignment"
        >
          <div className="space-y-4 text-xs">
            {dispatchSuccess ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900">{dispatchSuccess}</h4>
              </div>
            ) : activeTickets.length === 0 ? (
              <div className="p-6 text-center text-slate-500">
                No active tickets available for on-site dispatch.
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Target Incident Ticket *
                  </label>
                  <select
                    value={targetTicketId}
                    onChange={(e) => setTargetTicketId(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white"
                  >
                    {activeTickets.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.ticketNumber} - {t.title} ({t.environment})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">Dispatch ETA Estimate:</span>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    45 - 60 minutes to location in {selectedEngineer.location}
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setDispatchModalOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDispatchSubmit}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold"
                  >
                    Dispatch Engineer
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
