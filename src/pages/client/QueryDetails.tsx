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
      <div className="p-12 text-center card-3d-static rounded-xl">
        <h2 className="font-display text-base font-bold text-[#111C17]">Incident Ticket Not Found</h2>
        <p className="text-xs text-[#52645B] mt-1">The requested ticket may have been removed or does not exist.</p>
        <button
          onClick={() => navigate('/client/history')}
          className="mt-4 px-4 py-2 btn-3d-green rounded-lg text-xs font-semibold cursor-pointer"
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
      <div className="space-y-4">
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-semibold text-[#52645B] hover:text-[#047857] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Queue</span>
        </button>

        <div className="rounded-xl card-3d-static overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E4ECE7]">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-semibold text-[#047857] tracking-wide">
                  {ticket.ticketNumber}
                </span>
                <span className="text-[#C7D6CE]">/</span>
                <StatusBadge status={ticket.status} size="md" />
                <span className="text-[#C7D6CE]">/</span>
                <PriorityBadge priority={ticket.priority} size="md" />
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111C17]">
                {ticket.title}
              </h1>
            </div>

            <div className="shrink-0 sm:text-right">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                SLA Deadline
              </span>
              <span className="font-mono text-xs font-semibold text-[#111C17] tabular-nums">
                {new Date(ticket.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4ECE7] text-xs bg-[#F4F7F5]/60">
            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                Client Organization
              </span>
              <span className="font-semibold text-[#111C17] block mt-1">{ticket.clientName}</span>
              <span className="text-[11px] text-[#52645B] block">{ticket.clientCompany}</span>
            </div>

            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                Assigned Remote Expert
              </span>
              <span className="font-semibold text-[#111C17] block mt-1">
                {ticket.assignedExpertName || 'Pending Specialist Match'}
              </span>
              <span className="text-[11px] text-[#52645B] font-mono block">
                {ticket.assignedExpertRate ? `₹${ticket.assignedExpertRate}/hr` : 'Open queue'}
              </span>
            </div>

            <div className="p-4 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                On-Site Field Engineer
              </span>
              <span className="font-semibold text-[#111C17] block mt-1">
                {ticket.assignedEngineerName || 'Remote Only'}
              </span>
              <span className="text-[11px] text-[#52645B] block">
                {ticket.engineerLocation || 'Remote investigation'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#DCE5DF]">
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
                  ? 'border-[#059669] text-[#047857]'
                  : 'border-transparent text-[#52645B] hover:text-[#111C17]'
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
            <div className="p-6 rounded-xl card-3d-static space-y-5">
              <h2 className="font-display text-base font-bold text-[#111C17]">Incident Diagnostics & Scope</h2>
              <div className="space-y-4 text-xs leading-relaxed text-[#52645B]">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block mb-1.5">
                    Short Description
                  </span>
                  <p className="bg-[#F4F7F5] p-3.5 rounded-lg border border-[#DCE5DF] text-[#111C17]">
                    {ticket.shortDescription}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block mb-1.5">
                    Detailed Diagnostic Trace
                  </span>
                  <p className="bg-[#F4F7F5] p-4 rounded-lg border border-[#DCE5DF] font-mono text-[11px] text-[#111C17] whitespace-pre-wrap leading-relaxed">
                    {ticket.detailedDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl card-3d-static overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E4ECE7]">
                <h2 className="font-display text-sm font-bold text-[#111C17]">Environment Metadata</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#E4ECE7] text-xs">
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">Environment</span>
                  <span className="font-semibold text-[#111C17] block mt-1">{ticket.environment}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">Group</span>
                  <span className="font-semibold text-[#111C17] block mt-1">{ticket.assignmentGroup}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">Impact</span>
                  <span className="font-semibold text-[#111C17] block mt-1">{ticket.impact}</span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">Urgency</span>
                  <span className="font-semibold text-[#111C17] block mt-1">{ticket.urgency}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-5 rounded-xl card-3d-static space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4ECE7]">
                <span className="font-display text-sm font-bold text-[#111C17]">SLA Target Monitor</span>
                <Clock className="w-4 h-4 text-[#059669]" />
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#52645B]">Logged At</span>
                  <span className="font-mono text-[#111C17] tabular-nums">{new Date(ticket.createdAt).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52645B]">Target Deadline</span>
                  <span className="font-mono text-[#111C17] tabular-nums">{new Date(ticket.slaDeadline).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2.5 border-t border-[#E4ECE7]">
                  <span className="text-[#52645B]">Compliance</span>
                  <span className="text-[#047857]">Nominal</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl panel-3d-green text-white space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold">Escrow Vault</span>
                <ShieldCheck className="w-4 h-4 text-emerald-100" />
              </div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                ₹{ticket.estimatedCost.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-50/90 leading-relaxed">
                Protected in escrow. Payout remains locked until the client approves final resolution.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Activity Timeline */}
      {activeTab === 'activity' && (
        <div className="card-3d-static rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4ECE7]">
            <h2 className="font-display text-sm font-bold text-[#111C17]">Incident Audit Trail</h2>
          </div>
          <div className="divide-y divide-[#E7EFEA]">
            {ticketActivities.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#7A8F84]">No activity recorded yet.</div>
            ) : (
              ticketActivities.map((act) => (
                <div key={act.id} className="p-5 sm:px-6 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111C17]">{act.userName}</span>
                      <span className="font-mono text-[10px] uppercase text-[#7A8F84]">{act.userRole}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#7A8F84] tabular-nums">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="font-semibold text-[#047857]">{act.action}</p>
                  <p className="text-[#52645B] leading-relaxed">{act.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Live Messages */}
      {activeTab === 'messages' && (
        <div className="card-3d-static rounded-xl overflow-hidden flex flex-col h-[560px]">
          <div className="px-5 py-3.5 bg-[#F4F7F5] border-b border-[#DCE5DF] flex items-center justify-between text-xs">
            <span className="font-display font-bold text-[#111C17]">Incident Direct Channel</span>
            <span className="text-[#52645B] font-mono tabular-nums">{ticketMessages.length} messages</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {ticketMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#7A8F84]">
                No messages yet. Start a direct thread below.
              </div>
            ) : (
              ticketMessages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-[#7A8F84]">
                      <span className="font-semibold text-[#111C17]">{msg.senderName}</span>
                      <span className="font-mono text-[10px] uppercase">{msg.senderRole}</span>
                      <span className="font-mono text-[10px] tabular-nums">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`max-w-lg px-4 py-2.5 rounded-xl text-xs leading-relaxed ${
                        isMe
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#F4F7F5] border border-[#DCE5DF] text-[#111C17]'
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

          <form onSubmit={handleSendMessage} className="p-3.5 bg-white border-t border-[#DCE5DF] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Write update to client or specialist..."
              className="flex-1 text-xs px-3.5 py-2.5 rounded-lg input-3d"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="px-4 py-2 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
          <div className="card-3d-static p-5 sm:p-6 rounded-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4ECE7]">
              <div>
                <h2 className="font-display text-sm font-bold text-[#111C17]">Append Work Log / Observation</h2>
                <p className="text-xs text-[#52645B]">
                  Both clients and assigned specialists can log verified diagnostics, commands, and status notes.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#E5EEE8] rounded-lg text-xs shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => {
                    setLogType('technical');
                    setLogHours('1.0');
                  }}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    logType === 'technical' ? 'bg-white text-[#047857]' : 'text-[#52645B] hover:text-[#111C17]'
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
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                    logType === 'client_note' ? 'bg-white text-[#047857]' : 'text-[#52645B] hover:text-[#111C17]'
                  }`}
                >
                  Client Note
                </button>
              </div>
            </div>

            <form onSubmit={handleAddLog} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-semibold text-[#111C17] mb-1">
                    {logType === 'technical' ? 'Hours Logged' : 'Allocation'}
                  </label>
                  {logType === 'technical' ? (
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={logHours}
                      onChange={(e) => setLogHours(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg input-3d font-mono"
                    />
                  ) : (
                    <div className="w-full text-xs px-3 py-2 rounded-lg border border-[#DCE5DF] bg-[#F4F7F5] text-[#52645B] font-mono">
                      0.0 hrs
                    </div>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-[#111C17] mb-1">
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
                    className="w-full text-xs px-3 py-2 rounded-lg input-3d"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-[11px] text-[#52645B]">
                  Author: <strong className="text-[#111C17]">{currentUser.name}</strong> ({role})
                </span>
                <button
                  type="submit"
                  disabled={!logNotes.trim() || isSubmittingLog}
                  className="px-4 py-2 btn-3d-green rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingLog ? 'Recording...' : 'Record Work Entry'}
                </button>
              </div>
            </form>
          </div>

          <div className="card-3d-static rounded-xl overflow-hidden divide-y divide-[#E7EFEA]">
            {(!ticket.workLogs || ticket.workLogs.length === 0) ? (
              <div className="p-10 text-center text-xs text-[#7A8F84]">
                No work logs recorded yet.
              </div>
            ) : (
              ticket.workLogs.map((wl) => (
                <div key={wl.id} className="p-5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#111C17]">
                      {wl.authorName}{' '}
                      <span className="font-mono text-[10px] uppercase text-[#7A8F84]">({wl.authorRole})</span> ·{' '}
                      <span className="font-mono text-[#047857] tabular-nums">{wl.hoursSpent} hrs</span>
                    </span>
                    <span className="font-mono text-[#7A8F84] text-[11px] tabular-nums">
                      {new Date(wl.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#111C17] leading-relaxed bg-[#F4F7F5] p-3.5 rounded-lg border border-[#DCE5DF] font-mono text-[11px]">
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
        <div className="card-3d-static rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4ECE7]">
            <h2 className="font-display text-sm font-bold text-[#111C17]">Diagnostic Evidence & Artifacts</h2>
          </div>
          {(!ticket.attachments || ticket.attachments.length === 0) ? (
            <div className="p-10 text-center text-xs text-[#7A8F84]">
              No diagnostic files attached to this ticket.
            </div>
          ) : (
            <div className="divide-y divide-[#E7EFEA]">
              {ticket.attachments.map((att) => (
                <div key={att.id} className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-[#F4F7F5]/70">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#059669] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[#111C17] truncate block font-mono">
                        {att.name}
                      </span>
                      <span className="text-[11px] text-[#52645B]">
                        {att.size} · Uploaded by {att.uploadedBy}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => alert(`Downloading diagnostic file ${att.name}`)}
                    className="p-2 text-[#52645B] hover:text-[#047857] cursor-pointer"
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
        <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-6">
          <div>
            <h2 className="font-display text-base font-bold text-[#111C17]">Resolution & Verification Workflow</h2>
            <p className="text-xs text-[#52645B] mt-0.5">
              Client sign-off verifies production stability before escrow disbursement is finalized.
            </p>
          </div>

          {ticket.status === 'CLIENT_CONFIRMED' || ticket.status === 'CLOSED' ? (
            <div className="p-6 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-4">
              <div className="flex items-center gap-2 text-[#047857] font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Resolution Verified & Confirmed by Client</span>
              </div>
              <div className="space-y-2 text-xs text-[#111C17]">
                <p><strong>Root Cause:</strong> {ticket.resolutionSummary || 'Resolution verified by operations lead.'}</p>
                {ticket.preventiveMeasures && (
                  <p><strong>Preventive Measures:</strong> {ticket.preventiveMeasures}</p>
                )}
                <div className="pt-2 flex items-center gap-1 text-[#059669]">
                  <span className="text-[#111C17] mr-2 font-semibold">Client Rating:</span>
                  {Array.from({ length: ticket.clientRating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                {ticket.clientFeedback && (
                  <p className="italic text-[#52645B]">"{ticket.clientFeedback}"</p>
                )}
              </div>
            </div>
          ) : ticket.status === 'RESOLVED' ? (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-[#ECFDF5] border border-[#C6EBD9] text-xs space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#047857] block">
                  Specialist Resolution Report
                </span>
                <p className="text-[#111C17] bg-white p-3.5 rounded-lg border border-[#DCE5DF] leading-relaxed">
                  {ticket.resolutionSummary || 'Specialist has implemented the required fix. Systems back online.'}
                </p>
                {ticket.preventiveMeasures && (
                  <p className="text-[#111C17] bg-white p-3.5 rounded-lg border border-[#DCE5DF] leading-relaxed">
                    <strong>Preventive Actions:</strong> {ticket.preventiveMeasures}
                  </p>
                )}
              </div>

              <div className="p-5 rounded-xl border border-[#DCE5DF] bg-[#F4F7F5] space-y-4">
                <h3 className="font-display text-sm font-bold text-[#111C17]">
                  Client Approval & Escrow Release
                </h3>
                <p className="text-xs text-[#52645B]">
                  Verify connectivity and production health. Approving releases ₹{ticket.estimatedCost.toLocaleString('en-IN')} from escrow to the assigned specialist.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111C17] mb-1">
                      Specialist Rating
                    </label>
                    <div className="flex gap-1.5 text-[#059669]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${s <= rating ? 'fill-current' : 'text-[#C7D6CE]'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111C17] mb-1">
                      Verification Notes
                    </label>
                    <input
                      type="text"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg input-3d"
                    />
                  </div>

                  <button
                    onClick={handleApproveResolution}
                    disabled={isReleasing}
                    className="px-5 py-2.5 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isReleasing ? 'Releasing Escrow...' : 'Confirm Fix & Release Escrow'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 rounded-xl border border-[#DCE5DF] bg-[#F4F7F5] text-xs text-[#111C17] space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-[#047857]">
                  <AlertTriangle className="w-4 h-4 text-[#059669]" />
                  <span>Remediation In Progress</span>
                </div>
                <p className="leading-relaxed text-[#52645B]">
                  Once the fix is implemented and verified, resolution documentation will appear here for client approval.
                </p>
              </div>

              {(role === 'EXPERT' || role === 'ENGINEER' || role === 'ADMIN') && (
                <form onSubmit={handleSubmitResolution} className="p-5 rounded-xl border border-[#DCE5DF] bg-[#F4F7F5] space-y-4">
                  <h3 className="font-display text-sm font-bold text-[#111C17]">
                    Submit Resolution Report
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C17] mb-1">
                        Root Cause & Resolution Summary <span className="text-[#059669]">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={resolutionSummary}
                        onChange={(e) => setResolutionSummary(e.target.value)}
                        placeholder="Detail how the incident was resolved..."
                        className="w-full text-xs p-3 rounded-lg input-3d"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111C17] mb-1">
                        Preventive Recommendations
                      </label>
                      <input
                        type="text"
                        value={preventiveMeasures}
                        onChange={(e) => setPreventiveMeasures(e.target.value)}
                        placeholder="e.g. Configure alert threshold for interface CRC counters..."
                        className="w-full text-xs p-3 rounded-lg input-3d"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingResolution || !resolutionSummary.trim()}
                      className="px-4 py-2.5 btn-3d-green rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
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
        <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#111C17]">Escrow Transaction Ledger</h2>
              <p className="text-xs text-[#52645B]">Verifiable settlement breakdown</p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#52645B]">
              {ticketPayment?.invoiceNumber || 'INV-TR-2026-0940'}
            </span>
          </div>

          <div className="border border-[#DCE5DF] rounded-xl overflow-hidden divide-y divide-[#E4ECE7] text-xs">
            <div className="p-4 flex justify-between bg-[#F4F7F5]">
              <span className="text-[#52645B]">Total Escrow Principal</span>
              <span className="font-mono font-semibold text-[#111C17] tabular-nums">
                ₹{ticket.estimatedCost.toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between">
              <span className="text-[#52645B]">Platform Governance Fee (10%)</span>
              <span className="font-mono text-[#52645B] tabular-nums">
                ₹{(ticket.estimatedCost * 0.1).toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between">
              <span className="text-[#52645B]">Specialist Net Disbursement</span>
              <span className="font-mono text-[#047857] font-semibold tabular-nums">
                ₹{(ticket.estimatedCost * 0.9).toLocaleString('en-IN')}.00
              </span>
            </div>
            <div className="p-4 flex justify-between bg-[#F4F7F5]">
              <span className="text-[#52645B]">Escrow Status</span>
              <span className="font-semibold text-[#047857] inline-flex items-center gap-1.5">
                {ticket.isPaymentReleased ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Disbursed to Specialist</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Held in Escrow Vault</span>
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => alert(`Downloading GST Tax Invoice for ${ticket.ticketNumber}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 btn-3d-white rounded-lg text-xs font-semibold cursor-pointer"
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
