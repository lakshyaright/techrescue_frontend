import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Send,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Star,
  Download
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';

export const QueryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, role } = useAuth();
  const {
    tickets,
    messages,
    activityLogs,
    payments,
    refreshData,
    sendChatMessage,
    addWorkLog,
    confirmAndReleasePayment,
    resolveTicket
  } = useData();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'activity' | 'messages' | 'worklogs' | 'attachments' | 'resolution' | 'payment'
  >('overview');

  const [chatInput, setChatInput] = useState('');
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('Outstanding rapid diagnosis and solution.');
  const [isReleasing, setIsReleasing] = useState(false);

  const [resolutionSummary, setResolutionSummary] = useState('');
  const [preventiveMeasures, setPreventiveMeasures] = useState('');
  const [isSubmittingResolution, setIsSubmittingResolution] = useState(false);

  const [logType, setLogType] = useState<'technical' | 'client_note'>(
    role === 'CLIENT' ? 'client_note' : 'technical'
  );
  const [logHours, setLogHours] = useState(role === 'CLIENT' ? '0' : '1.0');
  const [logNotes, setLogNotes] = useState('');
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);

  useEffect(() => {
    refreshData();
  }, [id, refreshData]);

  const ticket = tickets.find(t => t.id === id);

  if (!ticket) {
    return (
      <div className="p-12 text-center bg-white rounded-lg border border-[#E2E5EB]">
        <h2 className="font-display text-base font-bold text-[#0F172A]">Incident Ticket Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested ticket may have been removed or does not exist.</p>
        <button
          onClick={() => navigate('/client/history')}
          className="mt-4 px-4 py-2 bg-[#1E40AF] text-white rounded-md text-xs font-semibold cursor-pointer"
        >
          Return to Ticket Queue
        </button>
      </div>
    );
  }

  const ticketMessages = messages.filter(m => m.queryId === ticket.id);
  const ticketActivities = activityLogs.filter(a => a.queryId === ticket.id);
  const ticketPayment = payments.find(p => p.ticketId === ticket.id);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    await sendChatMessage(ticket.id, chatInput.trim());
    setChatInput('');
  };

  const handleApproveResolution = async () => {
    setIsReleasing(true);
    await confirmAndReleasePayment(ticket.id, rating, feedback);
    setIsReleasing(false);
  };

  const handleSubmitResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionSummary.trim()) return;
    setIsSubmittingResolution(true);
    await resolveTicket(ticket.id, resolutionSummary, preventiveMeasures);
    setIsSubmittingResolution(false);
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logNotes.trim()) return;
    setIsSubmittingLog(true);
    const hours = logType === 'client_note' ? 0 : (parseFloat(logHours) || 0.5);
    const prefix = logType === 'client_note' && role === 'CLIENT' ? '[Client Observation] ' : '';
    await addWorkLog(ticket.id, hours, `${prefix}${logNotes.trim()}`);
    setLogNotes('');
    setIsSubmittingLog(false);
  };

  return (
    <div className="space-y-6">
      {/* Back link & Incident Header Frame */}
      <div className="space-y-4">
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Queue</span>
        </button>

        <div className="rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E5EB]">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-semibold text-[#1E40AF] tracking-wide">
                  {ticket.ticketNumber}
                </span>
                <span className="text-slate-300">/</span>
                <StatusBadge status={ticket.status} size="md" />
                <span className="text-slate-300">/</span>
                <PriorityBadge priority={ticket.priority} size="md" />
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                {ticket.title}
              </h1>
            </div>

            <div className="shrink-0 sm:text-right">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                SLA Deadline
              </span>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                {new Date(ticket.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Hairline 3-Column Assignees Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5EB] text-xs bg-[#F9FAFB]/60">
            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                Client Organization
              </span>
              <span className="font-semibold text-[#0F172A] block mt-1">{ticket.clientName}</span>
              <span className="text-[11px] text-slate-500 block">{ticket.clientCompany}</span>
            </div>

            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                Assigned Remote Expert
              </span>
              <span className="font-semibold text-[#0F172A] block mt-1">
                {ticket.assignedExpertName || 'Pending Specialist Match'}
              </span>
              <span className="text-[11px] text-slate-500 font-mono block">
                {ticket.assignedExpertRate ? `₹${ticket.assignedExpertRate}/hr` : 'Open queue'}
              </span>
            </div>

            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                On-Site Field Engineer
              </span>
              <span className="font-semibold text-[#0F172A] block mt-1">
                {ticket.assignedEngineerName || 'Remote Only'}
              </span>
              <span className="text-[11px] text-slate-500 block">
                {ticket.engineerLocation || 'Remote investigation'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Tabs Menu */}
      <div className="border-b border-[#E2E5EB]">
        <nav className="flex space-x-1 sm:space-x-5 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'activity', label: `Activity (${ticketActivities.length})` },
            { id: 'messages', label: `Messages (${ticketMessages.length})` },
            { id: 'worklogs', label: `Work Logs (${ticket.workLogs?.length || 0})` },
            { id: 'attachments', label: `Attachments (${ticket.attachments?.length || 0})` },
            { id: 'resolution', label: 'Resolution & Sign-Off' },
            { id: 'payment', label: 'Escrow Ledger' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#1E40AF] text-[#1E40AF]'
                  : 'border-transparent text-slate-500 hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 rounded-lg border border-[#E2E5EB] bg-white space-y-5">
              <h2 className="font-display text-base font-bold text-[#0F172A]">Incident Diagnostics & Scope</h2>
              <div className="space-y-4 text-xs leading-relaxed text-slate-700">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
                    Short Description
                  </span>
                  <p className="bg-[#F9FAFB] p-3.5 rounded-md border border-[#E2E5EB] text-[#0F172A]">
                    {ticket.shortDescription}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
                    Detailed Diagnostic Trace
                  </span>
                  <p className="bg-[#F9FAFB] p-4 rounded-md border border-[#E2E5EB] font-mono text-[11px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {ticket.detailedDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E5EB] bg-white overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E5EB]">
                <h2 className="font-display text-sm font-bold text-[#0F172A]">Environment Metadata</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#E2E5EB] text-xs">
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-slate-400 block">Environment</span>
                  <span className="font-semibold text-[#0F172A] block mt-1">{ticket.environment}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-slate-400 block">Group</span>
                  <span className="font-semibold text-[#0F172A] block mt-1">{ticket.assignmentGroup}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-slate-400 block">Impact</span>
                  <span className="font-semibold text-[#0F172A] block mt-1">{ticket.impact}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-slate-400 block">Urgency</span>
                  <span className="font-semibold text-[#0F172A] block mt-1">{ticket.urgency}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-5 rounded-lg border border-[#E2E5EB] bg-white space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EB]">
                <span className="font-display text-sm font-bold text-[#0F172A]">SLA Target Monitor</span>
                <Clock className="w-4 h-4 text-[#1E40AF]" />
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Logged At</span>
                  <span className="font-mono text-[#0F172A] tabular-nums">{new Date(ticket.createdAt).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Deadline</span>
                  <span className="font-mono text-[#0F172A] tabular-nums">{new Date(ticket.slaDeadline).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2.5 border-t border-[#E2E5EB]">
                  <span className="text-slate-600">Compliance</span>
                  <span className="text-[#047857]">Nominal</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-[#0C1017] text-white space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold">Escrow Vault</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
                ₹{ticket.estimatedCost.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Protected in escrow. Payout remains locked until the client approves final resolution.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Activity Timeline */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-lg border border-[#E2E5EB] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E5EB]">
            <h2 className="font-display text-sm font-bold text-[#0F172A]">Incident Audit Trail</h2>
          </div>
          <div className="divide-y divide-[#E2E5EB]">
            {ticketActivities.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400">No activity recorded yet.</div>
            ) : (
              ticketActivities.map((act) => (
                <div key={act.id} className="p-5 sm:px-6 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#0F172A]">{act.userName}</span>
                      <span className="font-mono text-[10px] uppercase text-slate-400">{act.userRole}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="font-semibold text-[#1E40AF]">{act.action}</p>
                  <p className="text-slate-600 leading-relaxed">{act.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Live Messages */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-lg border border-[#E2E5EB] overflow-hidden flex flex-col h-[560px]">
          <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E2E5EB] flex items-center justify-between text-xs">
            <span className="font-display font-bold text-[#0F172A]">Incident Direct Channel</span>
            <span className="text-slate-500 font-mono tabular-nums">{ticketMessages.length} messages</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {ticketMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No messages yet. Start a direct thread below.
              </div>
            ) : (
              ticketMessages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-700">{msg.senderName}</span>
                      <span className="font-mono text-[10px] uppercase">{msg.senderRole}</span>
                      <span className="font-mono text-[10px] tabular-nums">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`max-w-lg px-4 py-2.5 rounded-lg text-xs leading-relaxed ${
                        isMe
                          ? 'bg-[#1E40AF] text-white'
                          : 'bg-[#F5F6F8] border border-[#E2E5EB] text-[#0F172A]'
                      }`}
                    >
                      <p>{msg.message}</p>
                      {msg.attachmentName && (
                        <div className="mt-2 pt-2 border-t border-white/20 flex items-center gap-1.5 text-[11px] font-mono">
                          <FileText className="w-3.5 h-3.5" />
                          <span>{msg.attachmentName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSendMessage} className="p-3.5 bg-white border-t border-[#E2E5EB] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Write update to client or specialist..."
              className="flex-1 text-xs px-3.5 py-2.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF]"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: Work Logs */}
      {activeTab === 'worklogs' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-lg border border-[#E2E5EB] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E5EB]">
              <div>
                <h2 className="font-display text-sm font-bold text-[#0F172A]">Append Work Log / Observation</h2>
                <p className="text-xs text-slate-500">
                  Both clients and assigned specialists can log verified diagnostics, commands, and status notes.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EBEEF3] rounded-md text-xs shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => {
                    setLogType('technical');
                    setLogHours('1.0');
                  }}
                  className={`px-3 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                    logType === 'technical' ? 'bg-white text-[#0F172A]' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Technical Log
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLogType('client_note');
                    setLogHours('0');
                  }}
                  className={`px-3 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                    logType === 'client_note' ? 'bg-white text-[#0F172A]' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Client Note
                </button>
              </div>
            </div>

            <form onSubmit={handleAddLog} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                    {logType === 'technical' ? 'Hours Logged' : 'Allocation'}
                  </label>
                  {logType === 'technical' ? (
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={logHours}
                      onChange={(e) => setLogHours(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] font-mono"
                    />
                  ) : (
                    <div className="w-full text-xs px-3 py-2 rounded-md border border-[#E2E5EB] bg-[#F9FAFB] text-slate-500 font-mono">
                      0.0 hrs
                    </div>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                    {logType === 'technical'
                      ? 'Technical Diagnostics & Configuration Actions'
                      : 'Client Observations or Updates'}
                  </label>
                  <input
                    type="text"
                    required
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    placeholder={
                      logType === 'technical'
                        ? 'e.g. Reseated fiber SFP; ran tcpdump -i eth0 port 443; latency stabilized at 4ms'
                        : 'e.g. Issue recurred when nightly backup triggered at 14:00'
                    }
                    className="w-full text-xs px-3 py-2 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-[11px] text-slate-500">
                  Author: <strong className="text-[#0F172A]">{currentUser.name}</strong> ({role})
                </span>
                <button
                  type="submit"
                  disabled={!logNotes.trim() || isSubmittingLog}
                  className="px-4 py-2 bg-[#0C1017] hover:bg-slate-800 text-white rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingLog ? 'Recording...' : 'Record Work Entry'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-lg border border-[#E2E5EB] overflow-hidden divide-y divide-[#E2E5EB]">
            {(!ticket.workLogs || ticket.workLogs.length === 0) ? (
              <div className="p-10 text-center text-xs text-slate-400">
                No work logs recorded yet.
              </div>
            ) : (
              ticket.workLogs.map((wl) => (
                <div key={wl.id} className="p-5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F172A]">
                      {wl.authorName}{' '}
                      <span className="font-mono text-[10px] uppercase text-slate-400">({wl.authorRole})</span> ·{' '}
                      <span className="font-mono text-[#1E40AF] tabular-nums">{wl.hoursSpent} hrs</span>
                    </span>
                    <span className="font-mono text-slate-400 text-[11px] tabular-nums">
                      {new Date(wl.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed bg-[#F9FAFB] p-3.5 rounded-md border border-[#E2E5EB] font-mono text-[11px]">
                    {wl.notes}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: Attachments */}
      {activeTab === 'attachments' && (
        <div className="bg-white rounded-lg border border-[#E2E5EB] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E5EB]">
            <h2 className="font-display text-sm font-bold text-[#0F172A]">Diagnostic Evidence & Artifacts</h2>
          </div>
          {(!ticket.attachments || ticket.attachments.length === 0) ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No diagnostic files attached to this ticket.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E5EB]">
              {ticket.attachments.map((att) => (
                <div key={att.id} className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-[#F9FAFB]">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#1E40AF] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[#0F172A] truncate block font-mono">
                        {att.name}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {att.size} · Uploaded by {att.uploadedBy}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => alert(`Downloading diagnostic file ${att.name}`)}
                    className="p-2 text-slate-500 hover:text-[#1E40AF] cursor-pointer"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: Resolution & Sign-Off */}
      {activeTab === 'resolution' && (
        <div className="bg-white p-6 sm:p-7 rounded-lg border border-[#E2E5EB] space-y-6">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">Resolution & Verification Workflow</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Client sign-off verifies production stability before escrow disbursement is finalized.
            </p>
          </div>

          {ticket.status === 'CLIENT_CONFIRMED' || ticket.status === 'CLOSED' ? (
            <div className="p-6 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-4">
              <div className="flex items-center gap-2 text-[#047857] font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Resolution Verified & Confirmed by Client</span>
              </div>
              <div className="space-y-2 text-xs text-slate-800">
                <p><strong>Root Cause:</strong> {ticket.resolutionSummary || 'Resolution verified by operations lead.'}</p>
                {ticket.preventiveMeasures && (
                  <p><strong>Preventive Measures:</strong> {ticket.preventiveMeasures}</p>
                )}
                <div className="pt-2 flex items-center gap-1 text-amber-500">
                  <span className="text-slate-700 mr-2 font-semibold">Client Rating:</span>
                  {Array.from({ length: ticket.clientRating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                {ticket.clientFeedback && (
                  <p className="italic text-slate-600">"{ticket.clientFeedback}"</p>
                )}
              </div>
            </div>
          ) : ticket.status === 'RESOLVED' ? (
            <div className="space-y-6">
              <div className="p-5 rounded-lg bg-[#EFF6FF]/60 border border-[#BFDBFE] text-xs space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#1E40AF] block">
                  Specialist Resolution Report
                </span>
                <p className="text-[#0F172A] bg-white p-3.5 rounded-md border border-[#E2E5EB] leading-relaxed">
                  {ticket.resolutionSummary || 'Specialist has implemented the required fix. Systems back online.'}
                </p>
                {ticket.preventiveMeasures && (
                  <p className="text-[#0F172A] bg-white p-3.5 rounded-md border border-[#E2E5EB] leading-relaxed">
                    <strong>Preventive Actions:</strong> {ticket.preventiveMeasures}
                  </p>
                )}
              </div>

              <div className="p-5 rounded-lg border border-[#E2E5EB] bg-[#F9FAFB] space-y-4">
                <h3 className="font-display text-sm font-bold text-[#0F172A]">
                  Client Approval & Escrow Release
                </h3>
                <p className="text-xs text-slate-600">
                  Verify connectivity and production health. Approving releases ₹{ticket.estimatedCost.toLocaleString('en-IN')} from escrow to the assigned specialist.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Specialist Rating
                    </label>
                    <div className="flex gap-1.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${s <= rating ? 'fill-current' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Verification Notes
                    </label>
                    <input
                      type="text"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-md border border-[#D4D9E2] bg-white focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>

                  <button
                    onClick={handleApproveResolution}
                    disabled={isReleasing}
                    className="px-5 py-2.5 bg-[#047857] hover:bg-[#065F46] text-white rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isReleasing ? 'Releasing Escrow...' : 'Confirm Fix & Release Escrow'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 rounded-lg border border-amber-200 bg-amber-50/70 text-xs text-amber-950 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-[#B45309]" />
                  <span>Remediation In Progress</span>
                </div>
                <p className="leading-relaxed text-amber-900">
                  Once the fix is implemented and verified, resolution documentation will appear here for client approval.
                </p>
              </div>

              {(role === 'EXPERT' || role === 'ENGINEER' || role === 'ADMIN') && (
                <form onSubmit={handleSubmitResolution} className="p-5 rounded-lg border border-[#E2E5EB] bg-[#F9FAFB] space-y-4">
                  <h3 className="font-display text-sm font-bold text-[#0F172A]">
                    Submit Resolution Report
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Root Cause & Resolution Summary <span className="text-[#BE123C]">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={resolutionSummary}
                        onChange={(e) => setResolutionSummary(e.target.value)}
                        placeholder="Detail how the incident was resolved..."
                        className="w-full text-xs p-3 rounded-md border border-[#D4D9E2] bg-white focus:outline-none focus:border-[#1E40AF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Preventive Recommendations
                      </label>
                      <input
                        type="text"
                        value={preventiveMeasures}
                        onChange={(e) => setPreventiveMeasures(e.target.value)}
                        placeholder="e.g. Configure alert threshold for interface CRC counters..."
                        className="w-full text-xs p-3 rounded-md border border-[#D4D9E2] bg-white focus:outline-none focus:border-[#1E40AF]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingResolution || !resolutionSummary.trim()}
                      className="px-4 py-2.5 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Submit for Client Sign-Off
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: Escrow Ledger */}
      {activeTab === 'payment' && (
        <div className="bg-white p-6 sm:p-7 rounded-lg border border-[#E2E5EB] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">Escrow Transaction Ledger</h2>
              <p className="text-xs text-slate-500">Verifiable settlement breakdown</p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600">
              {ticketPayment?.invoiceNumber || 'INV-TR-2026-0940'}
            </span>
          </div>

          <div className="border border-[#E2E5EB] rounded-lg overflow-hidden divide-y divide-[#E2E5EB] text-xs">
            <div className="p-4 flex justify-between bg-[#F9FAFB]">
              <span className="text-slate-600">Total Escrow Principal</span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                ₹{ticket.estimatedCost.toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between">
              <span className="text-slate-600">Platform Governance Fee (10%)</span>
              <span className="font-mono text-slate-600 tabular-nums">
                ₹{(ticket.estimatedCost * 0.1).toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between">
              <span className="text-slate-600">Specialist Net Disbursement</span>
              <span className="font-mono text-[#047857] font-semibold tabular-nums">
                ₹{(ticket.estimatedCost * 0.9).toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between bg-[#F9FAFB]">
              <span className="text-slate-600">Escrow Status</span>
              <span className="font-semibold">
                {ticket.isPaymentReleased ? (
                  <span className="text-[#047857] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Disbursed to Specialist</span>
                  </span>
                ) : (
                  <span className="text-[#B45309] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Held in Escrow Vault</span>
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => alert(`Downloading GST Tax Invoice for ${ticket.ticketNumber}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D4D9E2] hover:border-[#0F172A] rounded-md text-xs font-semibold text-[#0F172A] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Tax Invoice (PDF)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
