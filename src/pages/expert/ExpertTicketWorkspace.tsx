import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { TicketStatus } from '../../types';
import {
  ArrowLeft,
  Copy,
  Check,
  CheckCheck,
  Send,
  Paperclip,
  Lock,
  Upload,
  Download,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  History,
  MessageSquare,
  X,
  Star
} from 'lucide-react';

type ExpertSelectableStatus =
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'UNDER_OBSERVATION'
  | 'WAITING_FOR_CLIENT'
  | 'RESOLVED'
  | 'CANCELLED';

const EXPERT_STATUS_OPTIONS: { value: ExpertSelectableStatus; label: string; hint: string }[] = [
  {
    value: 'IN_PROGRESS',
    label: 'WIP (Work In Progress)',
    hint: 'Actively troubleshooting and working on the issue.'
  },
  {
    value: 'ON_HOLD',
    label: 'On Hold',
    hint: 'Work paused temporarily due to dependency, change window, or external blocker.'
  },
  {
    value: 'UNDER_OBSERVATION',
    label: 'Under Observation',
    hint: 'Fix applied; monitoring stability and system telemetry before final resolution.'
  },
  {
    value: 'WAITING_FOR_CLIENT',
    label: 'Pending for Client Confirmation',
    hint: 'Awaiting client verification, access, or confirmation to proceed.'
  },
  {
    value: 'RESOLVED',
    label: 'Resolved',
    hint: 'Issue fixed. Enter a clear resolution remark/message for the client below.'
  },
  {
    value: 'CANCELLED',
    label: 'Cancel Ticket',
    hint: 'Cancel this ticket if duplicate, invalid, or requested by client.'
  }
];

const formatDateTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const formatCompactTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short'
  })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const readFileDataUrl = (file: File): Promise<string | undefined> => {
  if (file.size > 2.5 * 1024 * 1024) return Promise.resolve(undefined);
  if (
    !file.type.startsWith('image/') &&
    file.type !== 'application/pdf' &&
    file.type !== 'text/plain'
  ) {
    return Promise.resolve(undefined);
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
};

const mapCurrentStatusToSelectable = (status?: TicketStatus): ExpertSelectableStatus => {
  if (
    status === 'IN_PROGRESS' ||
    status === 'ON_HOLD' ||
    status === 'UNDER_OBSERVATION' ||
    status === 'WAITING_FOR_CLIENT' ||
    status === 'RESOLVED' ||
    status === 'CANCELLED'
  ) {
    return status;
  }
  return 'IN_PROGRESS';
};

export const ExpertTicketWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    tickets,
    messages,
    activityLogs,
    fetchTicketById,
    fetchMessagesForTicket,
    markMessagesRead,
    updateTicketStatus,
    resolveTicket,
    cancelTicket,
    addWorkLog,
    sendChatMessage,
    uploadTicketAttachment
  } = useData();

  const chatAttachmentInputRef = useRef<HTMLInputElement>(null);
  const ticketAttachmentInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const ticket = tickets.find((t) => t.id === id);

  // Header & notification feedback
  const [copiedId, setCopiedId] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Status & resolution state
  const [selectedStatus, setSelectedStatus] = useState<ExpertSelectableStatus>(
    mapCurrentStatusToSelectable(ticket?.status)
  );
  const [statusRemark, setStatusRemark] = useState('');
  const [resolutionRemark, setResolutionRemark] = useState(ticket?.resolutionSummary || '');
  const [preventiveMeasures, setPreventiveMeasures] = useState(ticket?.preventiveMeasures || '');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Work log state
  const [rightTab, setRightTab] = useState<'worklogs' | 'activity'>('worklogs');
  const [workHours, setWorkHours] = useState('0.5');
  const [workNote, setWorkNote] = useState('');
  const [isDiagnostic, setIsDiagnostic] = useState(true);
  const [isSavingWorkLog, setIsSavingWorkLog] = useState(false);

  // Conversation state
  const [chatInput, setChatInput] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [chatAttachment, setChatAttachment] = useState<{ name: string; url?: string } | null>(null);
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // Keep status dropdown synced when ticket first loads or changes externally
  useEffect(() => {
    if (ticket) {
      setSelectedStatus(mapCurrentStatusToSelectable(ticket.status));
      if (ticket.resolutionSummary && !resolutionRemark) {
        setResolutionRemark(ticket.resolutionSummary);
      }
      if (ticket.preventiveMeasures && !preventiveMeasures) {
        setPreventiveMeasures(ticket.preventiveMeasures);
      }
    }
  }, [ticket?.id, ticket?.status]);

  // Fast live polling for single ticket + messages
  useEffect(() => {
    if (!id) return;
    const syncNow = () => {
      if (document.hidden) return;
      Promise.all([
        fetchTicketById(id),
        fetchMessagesForTicket(id).then(() => markMessagesRead(id))
      ]);
    };

    syncNow();
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchMessagesForTicket(id).then(() => markMessagesRead(id));
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [id, fetchTicketById, fetchMessagesForTicket, markMessagesRead]);

  const ticketMessages = messages
    .filter((m) => m.queryId === id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [ticketMessages.length]);

  if (!ticket) {
    return (
      <div className="max-w-3xl mx-auto p-10 text-center bg-white border border-[#DCE5DF] rounded-xl">
        <h2 className="text-lg font-bold text-[#111C17]">Ticket Not Found</h2>
        <p className="text-xs text-[#52645B] mt-1.5">
          This ticket could not be loaded or is not available in your workspace.
        </p>
        <button
          onClick={() => navigate('/expert/jobs')}
          className="mt-5 px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-xs font-semibold cursor-pointer"
        >
          Back to Incident Queue
        </button>
      </div>
    );
  }

  const ticketActivities = activityLogs
    .filter((a) => a.queryId === ticket.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const totalHoursLogged = ticket.workLogs.reduce((sum, w) => sum + (Number(w.hoursSpent) || 0), 0);
  const selectedStatusMeta = EXPERT_STATUS_OPTIONS.find((opt) => opt.value === selectedStatus);

  const handleCopyTicketId = () => {
    navigator.clipboard?.writeText(ticket.ticketNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleApplyStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingStatus(true);

    if (selectedStatus === 'RESOLVED') {
      if (!resolutionRemark.trim()) {
        setIsUpdatingStatus(false);
        showToast('error', 'Please enter a resolution remark / message before resolving this ticket.');
        return;
      }
      const res = await resolveTicket(
        ticket.id,
        resolutionRemark.trim(),
        preventiveMeasures.trim()
      );
      setIsUpdatingStatus(false);
      if (res.success) {
        showToast('success', 'Ticket marked as Resolved and resolution remark saved.');
        fetchMessagesForTicket(ticket.id);
      } else {
        showToast('error', res.error || 'Failed to resolve ticket.');
      }
      return;
    }

    if (selectedStatus === 'CANCELLED') {
      const reason = statusRemark.trim() || 'Cancelled by assigned specialist.';
      const res = await cancelTicket(ticket.id, reason);
      setIsUpdatingStatus(false);
      if (res.success) {
        setStatusRemark('');
        showToast('success', 'Ticket has been cancelled.');
        fetchMessagesForTicket(ticket.id);
      } else {
        showToast('error', res.error || 'Failed to cancel ticket.');
      }
      return;
    }

    const res = await updateTicketStatus(
      ticket.id,
      selectedStatus,
      statusRemark.trim() || undefined
    );
    setIsUpdatingStatus(false);
    if (res.success) {
      setStatusRemark('');
      showToast('success', `Ticket status updated to ${selectedStatusMeta?.label || selectedStatus}.`);
      fetchMessagesForTicket(ticket.id);
    } else {
      showToast('error', res.error || 'Failed to update ticket status.');
    }
  };

  const handleAddWorkLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workNote.trim()) {
      showToast('error', 'Please enter work log details before saving.');
      return;
    }
    const parsedHours = Math.max(0.1, parseFloat(workHours) || 0.5);
    setIsSavingWorkLog(true);
    const res = await addWorkLog(ticket.id, parsedHours, workNote.trim(), isDiagnostic);
    setIsSavingWorkLog(false);
    if (res.success) {
      setWorkNote('');
      setWorkHours('0.5');
      showToast('success', 'Work log entry recorded.');
    } else {
      showToast('error', res.error || 'Failed to save work log.');
    }
  };

  const handleChatFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileDataUrl(file);
    setChatAttachment({ name: file.name, url });
    e.target.value = '';
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() && !chatAttachment) return;
    setIsSendingMsg(true);
    const res = await sendChatMessage(
      ticket.id,
      chatInput.trim(),
      chatAttachment?.name,
      chatAttachment?.url,
      isInternalNote
    );
    setIsSendingMsg(false);
    if (res.success) {
      setChatInput('');
      setChatAttachment(null);
    } else {
      showToast('error', res.error || 'Could not send message.');
    }
  };

  const handleUploadTicketFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileDataUrl(file);
    const res = await uploadTicketAttachment(ticket.id, {
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type || 'application/octet-stream',
      url
    });
    e.target.value = '';
    if (res.success) {
      showToast('success', `Uploaded ${file.name} to ticket attachments.`);
    } else {
      showToast('error', res.error || 'Failed to upload attachment.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCE5DF]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate('/expert/jobs')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE5DF] bg-white hover:bg-[#F4F7F5] text-xs font-semibold text-[#111C17] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Incident Queue</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold text-[#047857] text-sm">{ticket.ticketNumber}</span>
            <button
              onClick={handleCopyTicketId}
              className="p-1 text-[#7A8F84] hover:text-[#111C17] cursor-pointer"
              title="Copy Ticket ID"
            >
              {copiedId ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <span className="text-[#CBD5E1]">·</span>
            <StatusBadge status={ticket.status} size="sm" />
            <span className="text-[#CBD5E1]">·</span>
            <PriorityBadge priority={ticket.priority} size="sm" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#52645B] tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#7A8F84]" />
          <span>SLA Target: {formatDateTime(ticket.slaDeadline)}</span>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-xs font-medium ${
            toast.type === 'success'
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button onClick={() => setToast(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Row: Ticket Details (7 cols) + Status & Resolution Control Panel (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ticket Summary & Issue Details */}
        <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111C17] leading-snug">
              {ticket.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52645B] mt-1.5">
              <span>{ticket.category}</span>
              {ticket.subcategory && (
                <>
                  <span>/</span>
                  <span>{ticket.subcategory}</span>
                </>
              )}
              <span>·</span>
              <span>{ticket.environment}</span>
              {ticket.location && (
                <>
                  <span>·</span>
                  <span>{ticket.location}</span>
                </>
              )}
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-[#EDF3EF] text-xs">
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Client</span>
              <span className="font-semibold text-[#111C17] mt-0.5 block">{ticket.clientName}</span>
              <span className="text-[11px] text-[#52645B] block">{ticket.clientCompany}</span>
            </div>
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Client Contact</span>
              <span className="font-medium text-[#111C17] mt-0.5 block truncate">{ticket.clientEmail || '—'}</span>
              {ticket.clientPhone && (
                <span className="text-[11px] text-[#52645B] font-mono tabular-nums block">{ticket.clientPhone}</span>
              )}
            </div>
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Created On</span>
              <span className="font-mono text-[#111C17] tabular-nums mt-0.5 block">
                {formatDateTime(ticket.createdAt)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Last Updated</span>
              <span className="font-mono text-[#111C17] tabular-nums mt-0.5 block">
                {formatDateTime(ticket.updatedAt)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Assignment Group</span>
              <span className="font-medium text-[#111C17] mt-0.5 block">{ticket.assignmentGroup}</span>
            </div>
            <div>
              <span className="text-[11px] text-[#7A8F84] block">Escrow Value</span>
              <span className="font-mono font-semibold text-[#047857] tabular-nums mt-0.5 block">
                ₹{ticket.estimatedCost.toLocaleString('en-IN')}.00
              </span>
            </div>
          </div>

          {/* Issue Description */}
          <div>
            <h2 className="text-xs font-semibold text-[#52645B] mb-2">Issue Description</h2>
            <p className="text-sm text-[#111C17] leading-relaxed whitespace-pre-wrap bg-[#F8FAF9] border border-[#E7EFEA] rounded-lg p-4">
              {ticket.detailedDescription || ticket.shortDescription}
            </p>
          </div>

          {/* Attachments */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#52645B]">
                Attachments ({ticket.attachments.length})
              </h2>
              <button
                type="button"
                onClick={() => ticketAttachmentInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
              <input
                ref={ticketAttachmentInputRef}
                type="file"
                className="hidden"
                onChange={handleUploadTicketFile}
              />
            </div>

            {ticket.attachments.length === 0 ? (
              <p className="text-xs text-[#7A8F84]">No files attached to this ticket yet.</p>
            ) : (
              <div className="divide-y divide-[#EDF3EF] border border-[#E4ECE7] rounded-lg">
                {ticket.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[#059669] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-[#111C17] truncate">{att.name}</div>
                        <div className="text-[11px] text-[#7A8F84]">
                          {att.size} · Uploaded by {att.uploadedBy}
                        </div>
                      </div>
                    </div>
                    {att.url ? (
                      <a
                        href={att.url}
                        download={att.name}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#7A8F84] shrink-0">Stored</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Control & Resolution Remark Panel */}
        <div className="lg:col-span-5 bg-white border border-[#DCE5DF] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-[#EDF3EF]">
            <h2 className="font-display text-sm font-bold text-[#111C17]">
              Status &amp; Resolution Control
            </h2>
            <p className="text-xs text-[#52645B] mt-0.5">
              Update live ticket state or submit resolution remark for the client
            </p>
          </div>

          <form onSubmit={handleApplyStatusChange} className="space-y-4 text-xs">
            <div>
              <label
                htmlFor="expert-status-select"
                className="block font-semibold text-[#111C17] mb-1.5"
              >
                Ticket Status
              </label>
              <select
                id="expert-status-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as ExpertSelectableStatus)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD8D0] bg-white text-[#111C17] text-xs font-semibold focus:outline-none focus:border-[#059669] cursor-pointer"
              >
                {EXPERT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {selectedStatusMeta && (
                <p className="text-[11px] text-[#52645B] mt-1.5 leading-relaxed">
                  {selectedStatusMeta.hint}
                </p>
              )}
            </div>

            {selectedStatus === 'RESOLVED' ? (
              <div className="space-y-3.5 pt-1">
                <div>
                  <label
                    htmlFor="resolution-remark"
                    className="block font-semibold text-[#111C17] mb-1.5"
                  >
                    Resolution Remark / Message for Client <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    id="resolution-remark"
                    rows={4}
                    required
                    value={resolutionRemark}
                    onChange={(e) => setResolutionRemark(e.target.value)}
                    placeholder="Write clear resolution details (e.g., VPN tunnel reconfigured, split-DNS route updated, connectivity verified with client)..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD8D0] bg-white text-[#111C17] text-xs leading-relaxed focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preventive-measures"
                    className="block font-semibold text-[#111C17] mb-1.5"
                  >
                    Root Cause / Preventive Recommendations (Optional)
                  </label>
                  <textarea
                    id="preventive-measures"
                    rows={2}
                    value={preventiveMeasures}
                    onChange={(e) => setPreventiveMeasures(e.target.value)}
                    placeholder="Optional steps to prevent recurrence..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD8D0] bg-white text-[#111C17] text-xs leading-relaxed focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className="w-full py-2.5 px-4 bg-[#059669] hover:bg-[#047857] text-white font-semibold rounded-lg text-xs cursor-pointer disabled:opacity-60"
                >
                  {isUpdatingStatus ? 'Saving Resolution...' : 'Mark as Resolved & Save Remark'}
                </button>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                <div>
                  <label
                    htmlFor="status-remark"
                    className="block font-semibold text-[#111C17] mb-1.5"
                  >
                    {selectedStatus === 'CANCELLED'
                      ? 'Cancellation Reason'
                      : 'Status Update Remark (Optional)'}
                  </label>
                  <textarea
                    id="status-remark"
                    rows={3}
                    value={statusRemark}
                    onChange={(e) => setStatusRemark(e.target.value)}
                    placeholder={
                      selectedStatus === 'ON_HOLD'
                        ? 'Explain why the ticket is being placed On Hold...'
                        : selectedStatus === 'UNDER_OBSERVATION'
                        ? 'Mention metrics or services being monitored under observation...'
                        : selectedStatus === 'WAITING_FOR_CLIENT'
                        ? 'Specify what confirmation or input is pending from the client...'
                        : selectedStatus === 'CANCELLED'
                        ? 'Provide reason for cancelling this ticket...'
                        : 'Optional note about current work in progress...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD8D0] bg-white text-[#111C17] text-xs leading-relaxed focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className={`w-full py-2.5 px-4 font-semibold rounded-lg text-xs cursor-pointer disabled:opacity-60 ${
                    selectedStatus === 'CANCELLED'
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                      : 'bg-[#059669] hover:bg-[#047857] text-white'
                  }`}
                >
                  {isUpdatingStatus
                    ? 'Updating Status...'
                    : selectedStatus === 'CANCELLED'
                    ? 'Confirm Cancel Ticket'
                    : `Update Status to ${selectedStatusMeta?.label || selectedStatus}`}
                </button>
              </div>
            )}
          </form>

          {/* Saved Resolution Record (visible once resolved) */}
          {ticket.resolutionSummary && (
            <div className="pt-4 border-t border-[#EDF3EF] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#047857]">Saved Resolution Remark</span>
                {ticket.resolvedAt && (
                  <span className="font-mono text-[11px] text-[#7A8F84] tabular-nums">
                    {formatCompactTime(ticket.resolvedAt)}
                  </span>
                )}
              </div>
              <p className="text-[#111C17] bg-[#F4FBF7] border border-[#C6EBD9] rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                {ticket.resolutionSummary}
              </p>
              {ticket.preventiveMeasures && (
                <p className="text-[#52645B] text-[11px] leading-relaxed">
                  <strong className="text-[#111C17]">Preventive Notes:</strong> {ticket.preventiveMeasures}
                </p>
              )}
              {ticket.clientRating && (
                <div className="flex items-center gap-2 pt-1 text-[#111C17]">
                  <span className="font-semibold">Client Rating:</span>
                  <span className="inline-flex items-center gap-0.5 text-[#059669] font-mono font-bold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#059669]" />
                    {ticket.clientRating}/5
                  </span>
                  {ticket.clientFeedback && (
                    <span className="text-[#52645B] truncate">— {ticket.clientFeedback}</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Live Conversation (7 cols) + Work Logs & Activity Timeline (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Conversation */}
        <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#059669]" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#111C17]">
                  Live Conversation
                </h2>
                <p className="text-[11px] text-[#52645B]">
                  Communicate directly with {ticket.clientName} or post internal engineering notes
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-[#7A8F84] tabular-nums">
              {ticketMessages.length} msg{ticketMessages.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Message List */}
          <div className="p-5 space-y-3.5 max-h-[460px] min-h-[300px] overflow-y-auto bg-[#FAFDFB]">
            {ticketMessages.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#7A8F84]">
                No messages yet. Start the troubleshooting conversation with {ticket.clientName}.
              </div>
            ) : (
              ticketMessages.map((m) => {
                if (m.isSystem) {
                  return (
                    <div key={m.id} className="text-center py-1">
                      <span className="text-[11px] text-[#52645B] font-mono">
                        {m.message} · {formatCompactTime(m.timestamp)}
                      </span>
                    </div>
                  );
                }

                const isMine = m.senderId === currentUser.id;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-[#7A8F84] mb-1">
                      <span className="font-semibold text-[#3A4D43]">
                        {m.senderName} ({m.senderRole === 'CLIENT' ? 'Client' : 'Specialist'})
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{formatCompactTime(m.timestamp)}</span>
                      {m.isInternalNote && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                            <Lock className="w-3 h-3" />
                            Internal Note
                          </span>
                        </>
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs leading-relaxed border ${
                        m.isInternalNote
                          ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]'
                          : isMine
                          ? 'bg-[#059669] border-[#047857] text-white'
                          : 'bg-white border-[#DCE5DF] text-[#111C17]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.message}</p>

                      {m.attachmentName && (
                        <div className="mt-2 pt-2 border-t border-current/15 space-y-1.5">
                          {m.attachmentUrl && m.attachmentUrl.startsWith('data:image/') && (
                            <img
                              src={m.attachmentUrl}
                              alt={m.attachmentName}
                              className="max-h-44 rounded-lg border border-black/10 object-contain"
                            />
                          )}
                          <div className="flex items-center gap-1.5 text-[11px] font-medium">
                            <Paperclip className="w-3 h-3 shrink-0" />
                            {m.attachmentUrl ? (
                              <a
                                href={m.attachmentUrl}
                                download={m.attachmentName}
                                className="underline truncate"
                              >
                                {m.attachmentName}
                              </a>
                            ) : (
                              <span className="truncate">{m.attachmentName}</span>
                            )}
                          </div>
                        </div>
                      )}

                      {isMine && !m.isInternalNote && (
                        <div className="mt-1 flex justify-end opacity-80">
                          {m.isRead ? (
                            <CheckCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-[#E4ECE7] bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1 p-0.5 bg-[#F1F5F3] rounded-md">
                <button
                  type="button"
                  onClick={() => setIsInternalNote(false)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                    !isInternalNote
                      ? 'bg-white text-[#047857] shadow-2xs'
                      : 'text-[#52645B] hover:text-[#111C17]'
                  }`}
                >
                  Reply to Client
                </button>
                <button
                  type="button"
                  onClick={() => setIsInternalNote(true)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                    isInternalNote
                      ? 'bg-[#FFFBEB] text-[#B45309] shadow-2xs'
                      : 'text-[#52645B] hover:text-[#111C17]'
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  <span>Internal Note</span>
                </button>
              </div>

              {chatAttachment && (
                <div className="inline-flex items-center gap-1.5 text-[11px] text-[#047857] bg-[#ECFDF5] px-2.5 py-1 rounded-md">
                  <Paperclip className="w-3 h-3" />
                  <span className="max-w-[160px] truncate">{chatAttachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setChatAttachment(null)}
                    className="text-[#52645B] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => chatAttachmentInputRef.current?.click()}
                className="p-2.5 rounded-lg border border-[#DCE5DF] text-[#52645B] hover:text-[#047857] hover:bg-[#F4F7F5] cursor-pointer shrink-0"
                title="Attach screenshot or log file"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                ref={chatAttachmentInputRef}
                type="file"
                className="hidden"
                onChange={handleChatFilePick}
              />
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  isInternalNote
                    ? 'Write an internal note (visible only to specialists & admins)...'
                    : `Write a message to ${ticket.clientName}...`
                }
                className="flex-1 px-3.5 py-2.5 text-xs rounded-lg border border-[#CBD8D0] text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
              <button
                type="submit"
                disabled={isSendingMsg || (!chatInput.trim() && !chatAttachment)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0 ${
                  isInternalNote
                    ? 'bg-[#B45309] hover:bg-[#92400E]'
                    : 'bg-[#059669] hover:bg-[#047857]'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isInternalNote ? 'Save Note' : 'Send'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Work Logs & Activity Timeline */}
        <div className="lg:col-span-5 bg-white border border-[#DCE5DF] rounded-xl overflow-hidden">
          <div className="px-4 pt-3 pb-2 border-b border-[#E4ECE7] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F3] rounded-lg">
              <button
                type="button"
                onClick={() => setRightTab('worklogs')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  rightTab === 'worklogs'
                    ? 'bg-white text-[#047857] shadow-2xs'
                    : 'text-[#52645B] hover:text-[#111C17]'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Work Logs ({ticket.workLogs.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('activity')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  rightTab === 'activity'
                    ? 'bg-white text-[#047857] shadow-2xs'
                    : 'text-[#52645B] hover:text-[#111C17]'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Activity ({ticketActivities.length})</span>
              </button>
            </div>

            {rightTab === 'worklogs' && (
              <span className="font-mono text-[11px] font-semibold text-[#047857] tabular-nums">
                {totalHoursLogged.toFixed(1)} hrs
              </span>
            )}
          </div>

          {rightTab === 'worklogs' ? (
            <div className="p-5 space-y-5">
              {/* Add Work Log Form */}
              <form onSubmit={handleAddWorkLog} className="space-y-3 pb-5 border-b border-[#EDF3EF] text-xs">
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label
                      htmlFor="worklog-hours"
                      className="block font-semibold text-[#111C17] mb-1"
                    >
                      Hours Spent
                    </label>
                    <input
                      id="worklog-hours"
                      type="number"
                      min="0.1"
                      max="24"
                      step="0.25"
                      value={workHours}
                      onChange={(e) => setWorkHours(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#CBD8D0] font-mono tabular-nums text-xs text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 py-2 text-xs text-[#3A4D43] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isDiagnostic}
                      onChange={(e) => setIsDiagnostic(e.target.checked)}
                      className="accent-[#059669] w-3.5 h-3.5"
                    />
                    <span>Diagnostic / Root Cause</span>
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="worklog-notes"
                    className="block font-semibold text-[#111C17] mb-1"
                  >
                    Work Log Notes
                  </label>
                  <textarea
                    id="worklog-notes"
                    rows={3}
                    value={workNote}
                    onChange={(e) => setWorkNote(e.target.value)}
                    placeholder="Record troubleshooting steps, checks performed, config changes, or next actions..."
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD8D0] text-xs text-[#111C17] leading-relaxed focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingWorkLog || !workNote.trim()}
                  className="w-full py-2 px-4 bg-[#111C17] hover:bg-[#1E2E26] text-white font-semibold rounded-lg text-xs cursor-pointer disabled:opacity-50"
                >
                  {isSavingWorkLog ? 'Saving Work Log...' : 'Add Work Log'}
                </button>
              </form>

              {/* Work Logs History */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {ticket.workLogs.length === 0 ? (
                  <p className="text-xs text-[#7A8F84] text-center py-6">
                    No work logs recorded yet. Log your first troubleshooting update above.
                  </p>
                ) : (
                  ticket.workLogs.map((wl) => (
                    <div
                      key={wl.id}
                      className="p-3.5 rounded-lg bg-[#F8FAF9] border border-[#E7EFEA] space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#111C17]">{wl.authorName}</span>
                        <span className="font-mono text-[11px] font-semibold text-[#047857] tabular-nums">
                          {wl.hoursSpent}h
                        </span>
                      </div>
                      <p className="text-[#3A4D43] leading-relaxed whitespace-pre-wrap">{wl.notes}</p>
                      <div className="flex items-center gap-2 text-[11px] text-[#7A8F84] font-mono tabular-nums">
                        <span>{formatCompactTime(wl.timestamp)}</span>
                        {wl.isDiagnostic && (
                          <>
                            <span>·</span>
                            <span className="text-[#059669]">Diagnostic</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 max-h-[500px] overflow-y-auto">
              {ticketActivities.length === 0 ? (
                <p className="text-xs text-[#7A8F84] text-center py-8">
                  No activity events recorded yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {ticketActivities.map((act) => (
                    <div
                      key={act.id}
                      className="pb-3.5 border-b border-[#EDF3EF] last:border-b-0 last:pb-0 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#111C17]">{act.action}</span>
                        <span className="font-mono text-[11px] text-[#7A8F84] tabular-nums shrink-0">
                          {formatCompactTime(act.timestamp)}
                        </span>
                      </div>
                      <p className="text-[#52645B] leading-relaxed">{act.details}</p>
                      <span className="text-[11px] text-[#7A8F84] block">By {act.userName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
