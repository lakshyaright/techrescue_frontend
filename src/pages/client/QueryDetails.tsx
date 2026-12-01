import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Send,
  Clock,
  CheckCircle2,
  FileText,
  Star,
  Download,
  Copy,
  Check,
  CheckCheck,
  Paperclip,
  MapPin,
  User as UserIcon,
  Calendar,
  MoreVertical,
  Pencil,
  MessageSquare,
  Upload,
  SlidersHorizontal,
  XCircle,
  RotateCcw,
  Flag,
  Lock,
  X,
  AlertCircle,
  History
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/common/Badge';
import { TicketPriority } from '../../types';

const formatShortDate = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDateTime = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

const formatTimelineStamp = (iso?: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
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

export const QueryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, role } = useAuth();
  const {
    tickets,
    messages,
    activityLogs,
    fetchTicketById,
    fetchMessagesForTicket,
    markMessagesRead,
    sendChatMessage,
    editTicket,
    cancelTicket,
    reopenTicket,
    closeTicket,
    uploadTicketAttachment,
    reportTicketIssue,
    confirmAndReleasePayment,
    resolveTicket
  } = useData();

  const isStaff = role === 'EXPERT' || role === 'ENGINEER' || role === 'ADMIN';

  const chatInputRef = useRef<HTMLInputElement>(null);
  const chatAttachmentInputRef = useRef<HTMLInputElement>(null);
  const ticketAttachmentInputRef = useRef<HTMLInputElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Action menu & banner feedback
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Conversation composer state
  const [chatInput, setChatInput] = useState('');
  const [chatAttachment, setChatAttachment] = useState<{ name: string; url?: string } | null>(null);
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  // Resolution & feedback state
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [isSubmittingConfirm, setIsSubmittingConfirm] = useState(false);

  // Staff resolution form state
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [preventiveMeasures, setPreventiveMeasures] = useState('');
  const [isSubmittingResolution, setIsSubmittingResolution] = useState(false);

  // Modals
  const [activeModal, setActiveModal] = useState<
    null | 'edit' | 'priority' | 'cancel' | 'reopen' | 'report'
  >(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<TicketPriority>('MEDIUM');
  const [actionReason, setActionReason] = useState('');
  const [reportReason, setReportReason] = useState('Unresponsive or Delayed Support');
  const [reportDetails, setReportDetails] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 4000);
  };

  useEffect(() => {
    const closeMenu = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  useEffect(() => {
    if (!id) return;
    const syncTicketNow = () => {
      if (document.hidden) return;
      Promise.all([
        fetchTicketById(id),
        fetchMessagesForTicket(id).then(() => markMessagesRead(id))
      ]);
    };

    syncTicketNow();

    const msgInterval = setInterval(() => {
      if (!document.hidden) {
        fetchMessagesForTicket(id).then(() => markMessagesRead(id));
      }
    }, 2500);

    return () => clearInterval(msgInterval);
  }, [id, fetchTicketById, fetchMessagesForTicket, markMessagesRead]);

  const ticket = tickets.find((t) => t.id === id);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length]);

  if (!ticket) {
    return (
      <div className="max-w-3xl mx-auto p-10 text-center bg-white border border-[#D7E3DC] rounded-xl">
        <h2 className="text-lg font-bold text-[#111C17]">Ticket Not Found</h2>
        <p className="text-sm text-[#52645B] mt-1.5">
          This ticket does not exist or you do not have permission to view it.
        </p>
        <button
          onClick={() => navigate('/client/dashboard')}
          className="mt-5 px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-sm font-semibold cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Visible messages: Clients never see internal notes (enforced on backend AND frontend)
  const ticketMessages = messages
    .filter((m) => m.queryId === ticket.id && (isStaff || !m.isInternalNote))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const ticketActivities = activityLogs
    .filter((a) => a.queryId === ticket.id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const assignedSpecialist =
    ticket.assignedEngineerName || ticket.assignedExpertName || 'Awaiting Assignment';
  const canEditCoreDetails = ticket.status === 'OPEN';
  const canCancel = !['CLOSED', 'CANCELLED'].includes(ticket.status);
  const canReopen = ['RESOLVED', 'CLIENT_CONFIRMED', 'CLOSED', 'CANCELLED'].includes(ticket.status);
  const isClosedOrCancelled = ['CLOSED', 'CANCELLED'].includes(ticket.status);

  const handleCopyTicketId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticketNumber);
      setCopiedId(true);
      showToast('success', `Copied ${ticket.ticketNumber} to clipboard.`);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      showToast('error', 'Unable to copy ticket ID.');
    }
    setMenuOpen(false);
  };

  const openEditModal = () => {
    setEditTitle(ticket.title);
    setEditDescription(ticket.detailedDescription);
    setEditLocation(ticket.location || '');
    setActiveModal('edit');
    setMenuOpen(false);
  };

  const openPriorityModal = () => {
    setSelectedPriority(ticket.priority);
    setActiveModal('priority');
    setMenuOpen(false);
  };

  const handleFocusComment = () => {
    setMenuOpen(false);
    chatInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => chatInputRef.current?.focus(), 250);
  };

  const handleTicketFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const url = await readFileDataUrl(file);
      const res = await uploadTicketAttachment(ticket.id, {
        name: file.name,
        size: formatFileSize(file.size),
        type: file.type || 'application/octet-stream',
        url
      });
      if (res.success) {
        showToast('success', `Uploaded ${file.name}.`);
      } else {
        showToast('error', res.error || `Failed to upload ${file.name}.`);
      }
    }
    if (ticketAttachmentInputRef.current) ticketAttachmentInputRef.current.value = '';
  };

  const handleChatFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileDataUrl(file);
    setChatAttachment({ name: file.name, url });
    if (chatAttachmentInputRef.current) chatAttachmentInputRef.current.value = '';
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
      isStaff ? isInternalNote : false
    );
    setIsSendingMsg(false);

    if (res.success) {
      setChatInput('');
      setChatAttachment(null);
      setIsInternalNote(false);
    } else {
      showToast('error', res.error || 'Could not send message.');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDescription.trim()) return;
    setModalBusy(true);
    const res = await editTicket(ticket.id, {
      title: editTitle.trim(),
      shortDescription: editTitle.trim(),
      detailedDescription: editDescription.trim(),
      location: editLocation.trim()
    });
    setModalBusy(false);
    if (res.success) {
      setActiveModal(null);
      showToast('success', 'Ticket details updated.');
    } else {
      showToast('error', res.error || 'Could not update ticket.');
    }
  };

  const handleSavePriority = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalBusy(true);
    const res = await editTicket(ticket.id, { priority: selectedPriority });
    setModalBusy(false);
    if (res.success) {
      setActiveModal(null);
      showToast('success', `Priority updated to ${selectedPriority}.`);
    } else {
      showToast('error', res.error || 'Could not change priority.');
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalBusy(true);
    const res = await cancelTicket(ticket.id, actionReason.trim() || undefined);
    setModalBusy(false);
    if (res.success) {
      setActiveModal(null);
      setActionReason('');
      showToast('success', 'Ticket has been cancelled.');
    } else {
      showToast('error', res.error || 'Could not cancel ticket.');
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalBusy(true);
    const res = await reopenTicket(ticket.id, actionReason.trim() || undefined);
    setModalBusy(false);
    if (res.success) {
      setActiveModal(null);
      setActionReason('');
      showToast('success', 'Ticket has been reopened.');
    } else {
      showToast('error', res.error || 'Could not reopen ticket.');
    }
  };

  const handleCloseTicket = async () => {
    const res = await closeTicket(ticket.id);
    if (res.success) {
      showToast('success', 'Ticket closed.');
    } else {
      showToast('error', res.error || 'Could not close ticket.');
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalBusy(true);
    const res = await reportTicketIssue(ticket.id, reportReason, reportDetails.trim());
    setModalBusy(false);
    if (res.success) {
      setActiveModal(null);
      setReportDetails('');
      showToast('success', 'Issue report submitted to TechRescue Trust & Safety.');
    } else {
      showToast('error', res.error || 'Could not submit report.');
    }
  };

  const handleApproveResolution = async () => {
    setIsSubmittingConfirm(true);
    const res = await confirmAndReleasePayment(ticket.id, rating, feedback.trim());
    setIsSubmittingConfirm(false);
    if (res.success) {
      showToast('success', 'Resolution confirmed and feedback recorded.');
    } else {
      showToast('error', res.error || 'Failed to confirm resolution.');
    }
  };

  const handleSubmitResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionSummary.trim()) return;
    setIsSubmittingResolution(true);
    const res = await resolveTicket(ticket.id, resolutionSummary.trim(), preventiveMeasures.trim());
    setIsSubmittingResolution(false);
    if (res.success) {
      setResolutionSummary('');
      setPreventiveMeasures('');
      showToast('success', 'Ticket marked as Resolved.');
    } else {
      showToast('error', res.error || 'Failed to resolve ticket.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-14 space-y-6">
      {/* Hidden input for uploading additional ticket attachments */}
      <input
        ref={ticketAttachmentInputRef}
        type="file"
        multiple
        onChange={handleTicketFileUpload}
        className="hidden"
      />

      {/* Top Navigation & Toast */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-semibold text-[#52645B] hover:text-[#047857] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tickets</span>
        </button>

        {toastMsg && (
          <div
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border flex items-center gap-2 ${
              toastMsg.type === 'success'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {toastMsg.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{toastMsg.text}</span>
          </div>
        )}
      </div>

      {/* 1. TICKET OVERVIEW HEADER CARD */}
      <div className="bg-white border border-[#D7E3DC] rounded-xl">
        {/* Top Row: Ticket #, Status, Title, Tags, and Action Menu */}
        <div className="p-5 sm:p-6 border-b border-[#E4ECE7]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-[#047857] tracking-wide">
                  Ticket # {ticket.ticketNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTicketId}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52645B] hover:text-[#047857] bg-[#F4F7F5] border border-[#DCE5DF] rounded px-2 py-0.5 cursor-pointer"
                  title="Copy Ticket ID"
                >
                  {copiedId ? <Check className="w-3 h-3 text-[#059669]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
                </button>
                <span className="text-[#C7D6CE]">|</span>
                <StatusBadge status={ticket.status} size="md" />
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-[#111C17] tracking-tight">
                {ticket.title}
              </h1>

              {/* Classification Row: Priority, Category, Subcategory */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F4F7F5] border border-[#DCE5DF]">
                  <PriorityBadge priority={ticket.priority} size="sm" />
                  <span className="ml-1 text-[#52645B]">Priority</span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#F8FBF9] border border-[#DCE5DF] font-medium text-[#111C17]">
                  {ticket.category}
                </span>
                {ticket.subcategory && (
                  <span className="px-2.5 py-1 rounded-md bg-[#F8FBF9] border border-[#DCE5DF] text-[#52645B]">
                    {ticket.subcategory}
                  </span>
                )}
              </div>
            </div>

            {/* Top-Right Quick Actions & Menu */}
            <div className="flex items-center gap-2 shrink-0 self-start">
              <button
                type="button"
                onClick={handleFocusComment}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111C17] bg-white border border-[#D7E3DC] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#059669]" />
                <span>Add Comment</span>
              </button>

              <button
                type="button"
                onClick={() => ticketAttachmentInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111C17] bg-white border border-[#D7E3DC] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#059669]" />
                <span className="hidden sm:inline">Upload</span>
              </button>

              {/* Additional Ticket Actions Dropdown */}
              <div ref={actionMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors cursor-pointer"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span>Actions</span>
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white border border-[#D7E3DC] rounded-xl shadow-lg py-1.5 z-30 text-xs"
                  >
                    <button
                      type="button"
                      onClick={openEditModal}
                      disabled={!canEditCoreDetails && role === 'CLIENT'}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#111C17] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#059669]" />
                      <div>
                        <p className="font-semibold">Edit Ticket</p>
                        <p className="text-[10px] text-[#6B7E74]">
                          {canEditCoreDetails ? 'Update issue details' : 'Locked after work starts'}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={handleFocusComment}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#111C17] cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Add Comment</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        ticketAttachmentInputRef.current?.click();
                      }}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#111C17] cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Upload Attachment</span>
                    </button>

                    {!isClosedOrCancelled && (
                      <button
                        type="button"
                        onClick={openPriorityModal}
                        className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#111C17] cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#059669]" />
                        <span>Change Priority</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleCopyTicketId}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#111C17] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#059669]" />
                      <span>Copy Ticket ID</span>
                    </button>

                    <div className="my-1 border-t border-[#E4ECE7]" />

                    {canReopen && (
                      <button
                        type="button"
                        onClick={() => {
                          setActionReason('');
                          setActiveModal('reopen');
                          setMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#ECFDF5] text-[#047857] font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reopen Ticket</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => {
                          setActionReason('');
                          setActiveModal('cancel');
                          setMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Ticket</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal('report');
                        setMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F4F7F5] text-[#52645B] cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Report Issue</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Strip: Created On, Last Updated, Assigned Engineer, Location */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E4ECE7] bg-[#F8FBF9] border-b border-[#E4ECE7] text-xs">
          <div className="p-4 sm:px-6">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7E74]">
              <Calendar className="w-3.5 h-3.5 text-[#059669]" />
              <span>Created On</span>
            </div>
            <p className="font-semibold text-[#111C17] mt-1">{formatShortDate(ticket.createdAt)}</p>
          </div>

          <div className="p-4 sm:px-6">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7E74]">
              <Clock className="w-3.5 h-3.5 text-[#059669]" />
              <span>Last Updated</span>
            </div>
            <p className="font-semibold text-[#111C17] mt-1">{formatShortDate(ticket.updatedAt)}</p>
          </div>

          <div className="p-4 sm:px-6">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7E74]">
              <UserIcon className="w-3.5 h-3.5 text-[#059669]" />
              <span>Assigned Engineer</span>
            </div>
            <p className="font-semibold text-[#111C17] mt-1 truncate">{assignedSpecialist}</p>
          </div>

          <div className="p-4 sm:px-6">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7E74]">
              <MapPin className="w-3.5 h-3.5 text-[#059669]" />
              <span>Location</span>
            </div>
            <p className="font-semibold text-[#111C17] mt-1 truncate">
              {ticket.location || 'Not specified'}
            </p>
          </div>
        </div>

        {/* Description & Attachments */}
        <div className="p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7E74] mb-2">
              Description
            </h2>
            <p className="text-sm text-[#111C17] leading-relaxed whitespace-pre-wrap bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg p-4">
              {ticket.detailedDescription}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7E74]">
                Attachments ({ticket.attachments?.length || 0})
              </h2>
              <button
                type="button"
                onClick={() => ticketAttachmentInputRef.current?.click()}
                className="text-xs font-semibold text-[#059669] hover:text-[#047857] inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Add Attachment</span>
              </button>
            </div>

            {!ticket.attachments || ticket.attachments.length === 0 ? (
              <p className="text-xs text-[#6B7E74] bg-[#F8FBF9] border border-dashed border-[#D7E3DC] rounded-lg px-4 py-3">
                No files attached yet. Use "Add Attachment" to share screenshots or logs.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {ticket.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2.5 px-3 py-2 bg-[#F4F7F5] border border-[#D7E3DC] rounded-lg text-xs"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#111C17] truncate max-w-[200px]">
                        {att.name}
                      </p>
                      <p className="text-[10px] text-[#6B7E74]">
                        {att.size} · {att.uploadedBy}
                      </p>
                    </div>
                    {att.url && (
                      <a
                        href={att.url}
                        download={att.name}
                        className="p-1 text-[#059669] hover:text-[#047857]"
                        title={`Download ${att.name}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE: CONVERSATION (LEFT 7 COLS) + ACTIVITY TIMELINE (RIGHT 5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 2. TICKET COMMUNICATION – CONVERSATION */}
        <section className="lg:col-span-7 bg-white border border-[#D7E3DC] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 bg-[#F8FBF9] border-b border-[#E4ECE7] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#059669]" />
              <div>
                <h2 className="text-sm font-bold text-[#111C17]">Conversation</h2>
                <p className="text-[11px] text-[#52645B]">
                  All messages and attachments are saved with this ticket
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#52645B] bg-white border border-[#DCE5DF] rounded px-2 py-0.5">
              {ticketMessages.length} {ticketMessages.length === 1 ? 'message' : 'messages'}
            </span>
          </div>

          {/* Messages Thread */}
          <div className="p-5 space-y-4 max-h-[520px] min-h-[340px] overflow-y-auto bg-white">
            {ticketMessages.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center px-6">
                <MessageSquare className="w-7 h-7 text-[#9BB0A5] mb-2" />
                <p className="text-sm font-semibold text-[#111C17]">No messages yet</p>
                <p className="text-xs text-[#6B7E74] mt-1">
                  Send a message or attach a screenshot below to communicate directly with your engineer.
                </p>
              </div>
            ) : (
              ticketMessages.map((msg) => {
                if (msg.isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="px-3.5 py-1.5 rounded-lg bg-[#F4F7F5] border border-[#E4ECE7] text-[11px] text-[#52645B] text-center max-w-md">
                        <span>{msg.message}</span>
                        <span className="ml-2 text-[10px] text-[#7A8F84]">
                          {formatTimelineStamp(msg.timestamp)}
                        </span>
                      </div>
                    </div>
                  );
                }

                const isMe = msg.senderId === currentUser?.id;
                const roleLabel =
                  msg.senderRole === 'CLIENT'
                    ? 'User'
                    : msg.senderRole === 'ENGINEER'
                    ? 'Engineer'
                    : msg.senderRole === 'EXPERT'
                    ? 'Specialist'
                    : 'Admin';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-[#6B7E74]">
                      <span className="font-semibold text-[#111C17]">
                        {msg.senderName} ({roleLabel})
                      </span>
                      {msg.isInternalNote && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#111C17] text-white text-[10px] font-semibold">
                          <Lock className="w-2.5 h-2.5" />
                          Internal Note
                        </span>
                      )}
                      <span className="font-mono text-[10px]">
                        {formatTimelineStamp(msg.timestamp)}
                      </span>
                    </div>

                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        msg.isInternalNote
                          ? 'bg-[#F4F7F5] border border-[#111C17]/30 text-[#111C17]'
                          : isMe
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#F4F7F5] border border-[#DCE5DF] text-[#111C17]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.message}</p>

                      {msg.attachmentName && (
                        <div
                          className={`mt-2.5 pt-2.5 border-t space-y-2 ${
                            isMe && !msg.isInternalNote
                              ? 'border-white/20'
                              : 'border-[#DCE5DF]'
                          }`}
                        >
                          {msg.attachmentUrl && msg.attachmentUrl.startsWith('data:image/') && (
                            <img
                              src={msg.attachmentUrl}
                              alt={msg.attachmentName}
                              className="max-h-48 rounded-lg border border-black/10 object-contain bg-white"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-mono truncate">
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{msg.attachmentName}</span>
                            </span>
                            {msg.attachmentUrl && (
                              <a
                                href={msg.attachmentUrl}
                                download={msg.attachmentName}
                                className={`inline-flex items-center gap-1 underline shrink-0 ${
                                  isMe && !msg.isInternalNote ? 'text-white' : 'text-[#047857]'
                                }`}
                              >
                                <Download className="w-3 h-3" />
                                <span>Save</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {isMe && !msg.isInternalNote && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-[#6B7E74]">
                        {msg.isRead ? (
                          <>
                            <CheckCheck className="w-3 h-3 text-[#059669]" />
                            <span className="text-[#047857]">Read</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Sent</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-[#F8FBF9] border-t border-[#E4ECE7] space-y-2.5"
          >
            {isStaff && (
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#111C17] font-medium">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="accent-[#059669] rounded"
                  />
                  <Lock className="w-3.5 h-3.5 text-[#52645B]" />
                  <span>Internal Note (visible only to engineers)</span>
                </label>
              </div>
            )}

            {chatAttachment && (
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white border border-[#D7E3DC] rounded-lg text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#111C17] truncate">
                  <Paperclip className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span className="truncate font-medium">{chatAttachment.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setChatAttachment(null)}
                  className="text-[#6B7E74] hover:text-[#DC2626] cursor-pointer"
                  aria-label="Remove attached file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                ref={chatAttachmentInputRef}
                type="file"
                onChange={handleChatFilePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => chatAttachmentInputRef.current?.click()}
                className="p-2.5 bg-white border border-[#D7E3DC] rounded-lg text-[#52645B] hover:text-[#059669] hover:border-[#059669] transition-colors cursor-pointer shrink-0"
                title="Attach screenshot or file"
                aria-label="Attach screenshot or file"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                ref={chatInputRef}
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  isInternalNote
                    ? 'Write an internal note for engineers only...'
                    : 'Write a message...'
                }
                className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#D7E3DC] rounded-lg text-[#111C17] placeholder:text-[#8A9C92] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
              />

              <button
                type="submit"
                disabled={isSendingMsg || (!chatInput.trim() && !chatAttachment)}
                className="px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <span>{isSendingMsg ? 'Sending...' : 'Send'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </section>

        {/* 3. TICKET ACTIVITY / HISTORY TIMELINE */}
        <section className="lg:col-span-5 bg-white border border-[#D7E3DC] rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F8FBF9] border-b border-[#E4ECE7] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#059669]" />
              <div>
                <h2 className="text-sm font-bold text-[#111C17]">Activity Timeline</h2>
                <p className="text-[11px] text-[#52645B]">Complete history of ticket updates</p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#52645B] bg-white border border-[#DCE5DF] rounded px-2 py-0.5">
              {ticketActivities.length}
            </span>
          </div>

          <div className="p-5 max-h-[600px] overflow-y-auto">
            {ticketActivities.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#6B7E74]">
                No activity recorded yet.
              </div>
            ) : (
              <ol className="relative border-l border-[#D7E3DC] ml-2 space-y-5">
                {ticketActivities.map((act) => (
                  <li key={act.id} className="pl-5 relative">
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-[#059669] border-2 border-white ring-1 ring-[#A7F3D0] absolute -left-[5.5px] top-1"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <p className="text-xs font-bold text-[#111C17]">{act.action}</p>
                      <time className="font-mono text-[10px] text-[#6B7E74]">
                        {formatTimelineStamp(act.timestamp)}
                      </time>
                    </div>
                    <p className="text-xs text-[#52645B] mt-0.5 leading-relaxed">{act.details}</p>
                    <p className="text-[10px] text-[#7A8F84] mt-1">
                      By {act.userName} ({act.userRole})
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </div>

      {/* 4. RESOLUTION DETAILS & FEEDBACK (Always visible after Inspect Ticket window) */}
      <section className="bg-white border border-[#D7E3DC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#ECFDF5] border-b border-[#C6EBD9] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
            <h2 className="text-sm font-bold text-[#111C17]">Resolution Details</h2>
          </div>
          <StatusBadge status={ticket.status} size="sm" />
        </div>

        <div className="p-6 space-y-5">
          {ticket.resolutionSummary ? (
            <>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7E74]">
                    Resolution Summary
                  </p>
                  <p className="mt-1 text-sm text-[#111C17] bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg p-3.5 leading-relaxed">
                    {ticket.resolutionSummary}
                  </p>
                </div>

                {ticket.preventiveMeasures && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7E74]">
                      Resolution Description / Preventive Notes
                    </p>
                    <p className="mt-1 text-sm text-[#52645B] bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg p-3.5 leading-relaxed">
                      {ticket.preventiveMeasures}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg">
                    <p className="text-[11px] font-medium text-[#6B7E74]">Resolved By</p>
                    <p className="text-sm font-semibold text-[#111C17] mt-0.5">
                      {ticket.resolvedByName || assignedSpecialist}
                    </p>
                  </div>
                  <div className="p-3.5 bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg">
                    <p className="text-[11px] font-medium text-[#6B7E74]">Resolved On</p>
                    <p className="text-sm font-semibold text-[#111C17] mt-0.5">
                      {formatDateTime(ticket.resolvedAt || ticket.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>

              {ticket.status === 'RESOLVED' && (
                <div className="pt-5 border-t border-[#E4ECE7] space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#111C17]">Is your issue resolved?</h3>
                    <p className="text-xs text-[#52645B] mt-0.5">
                      Confirm resolution and rate your experience, or reopen the ticket if the problem persists.
                    </p>
                  </div>

                  <div className="space-y-3 bg-[#F8FBF9] border border-[#D7E3DC] rounded-lg p-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111C17] mb-1.5">
                        Rate your experience
                      </label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-1 cursor-pointer"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= rating
                                  ? 'text-[#059669] fill-[#059669]'
                                  : 'text-[#C7D6CE]'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs font-semibold text-[#52645B]">
                          {rating} / 5
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="resolution-feedback"
                        className="block text-xs font-semibold text-[#111C17] mb-1"
                      >
                        Feedback (Optional)
                      </label>
                      <input
                        id="resolution-feedback"
                        type="text"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Share brief feedback on the support experience..."
                        className="w-full px-3.5 py-2 text-xs bg-white border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleApproveResolution}
                        disabled={isSubmittingConfirm}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isSubmittingConfirm ? 'Confirming...' : 'Confirm Resolution'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActionReason('');
                          setActiveModal('reopen');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111C17] bg-white border border-[#D7E3DC] hover:bg-[#F4F7F5] rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#059669]" />
                        <span>Reopen Ticket</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCloseTicket}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] hover:text-[#111C17] rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Close Ticket</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {(ticket.status === 'CLIENT_CONFIRMED' || ticket.status === 'CLOSED') && (
                <div className="pt-4 border-t border-[#E4ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#111C17]">Your Rating:</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= (ticket.clientRating || 5)
                                ? 'text-[#059669] fill-[#059669]'
                                : 'text-[#C7D6CE]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {ticket.clientFeedback && (
                      <p className="text-xs text-[#52645B] italic">"{ticket.clientFeedback}"</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {ticket.status === 'CLIENT_CONFIRMED' && (
                      <button
                        type="button"
                        onClick={handleCloseTicket}
                        className="px-3.5 py-2 text-xs font-semibold text-[#111C17] bg-white border border-[#D7E3DC] hover:bg-[#F4F7F5] rounded-lg cursor-pointer"
                      >
                        Close Ticket
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActionReason('');
                        setActiveModal('reopen');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen Ticket</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3.5 bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg">
                  <p className="text-[11px] font-medium text-[#6B7E74]">Resolution Status</p>
                  <p className="text-sm font-semibold text-[#111C17] mt-0.5">
                    {ticket.status === 'CANCELLED' ? 'Ticket Cancelled' : 'Pending Engineer Resolution'}
                  </p>
                </div>
                <div className="p-3.5 bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg">
                  <p className="text-[11px] font-medium text-[#6B7E74]">Assigned Engineer</p>
                  <p className="text-sm font-semibold text-[#111C17] mt-0.5">{assignedSpecialist}</p>
                </div>
                <div className="p-3.5 bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg">
                  <p className="text-[11px] font-medium text-[#6B7E74]">SLA Target</p>
                  <p className="text-sm font-semibold text-[#047857] mt-0.5">
                    {formatDateTime(ticket.slaDeadline)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#52645B] leading-relaxed bg-[#F8FBF9] border border-[#E4ECE7] rounded-lg p-4">
                {ticket.status === 'CANCELLED'
                  ? 'This ticket was cancelled before resolution. You can reopen it anytime from the Actions menu if support is still required.'
                  : 'Once your assigned engineer resolves this ticket, the full Resolution Summary, Resolved By details, Resolved On timestamp, and your Confirm / Reopen / Rating controls will appear right here.'}
              </p>

              {isStaff && !isClosedOrCancelled && (
                <form
                  onSubmit={handleSubmitResolution}
                  className="pt-4 border-t border-[#E4ECE7] space-y-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                    Engineer Resolution Submission
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-[#111C17] mb-1">
                      Resolution Summary <span className="text-[#059669]">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={resolutionSummary}
                      onChange={(e) => setResolutionSummary(e.target.value)}
                      placeholder="Summarize the fix implemented..."
                      className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111C17] mb-1">
                      Resolution Description / Preventive Notes
                    </label>
                    <input
                      type="text"
                      value={preventiveMeasures}
                      onChange={(e) => setPreventiveMeasures(e.target.value)}
                      placeholder="Optional root cause or preventive recommendations..."
                      className="w-full px-3.5 py-2 text-xs bg-white border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmittingResolution || !resolutionSummary.trim()}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmittingResolution ? 'Submitting...' : 'Mark Ticket Resolved'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* MODALS FOR TICKET ACTIONS */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-[#111C17]/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D7E3DC] rounded-xl w-full max-w-md overflow-hidden shadow-xl">
            {/* Edit Ticket Modal */}
            {activeModal === 'edit' && (
              <form onSubmit={handleSaveEdit}>
                <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111C17]">Edit Ticket Details</h3>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">
                      Subject / Short Description
                    </label>
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">Description</label>
                    <textarea
                      rows={4}
                      required
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">
                      Location / Office (Optional)
                    </label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="e.g. Delhi, India"
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalBusy}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {modalBusy ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* Change Priority Modal */}
            {activeModal === 'priority' && (
              <form onSubmit={handleSavePriority}>
                <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111C17]">Change Ticket Priority</h3>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 space-y-2.5 text-xs">
                  {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as TicketPriority[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSelectedPriority(level)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between cursor-pointer ${
                        selectedPriority === level
                          ? 'bg-[#ECFDF5] border-[#059669] font-semibold text-[#047857]'
                          : 'bg-white border-[#D7E3DC] text-[#111C17] hover:bg-[#F4F7F5]'
                      }`}
                    >
                      <span>{level} Priority</span>
                      {selectedPriority === level && <Check className="w-4 h-4 text-[#059669]" />}
                    </button>
                  ))}
                </div>
                <div className="px-5 py-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalBusy}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {modalBusy ? 'Updating...' : 'Update Priority'}
                  </button>
                </div>
              </form>
            )}

            {/* Cancel Ticket Modal */}
            {activeModal === 'cancel' && (
              <form onSubmit={handleCancelSubmit}>
                <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111C17]">Cancel Ticket</h3>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 space-y-3 text-xs">
                  <p className="text-[#52645B]">
                    Are you sure you want to cancel <strong>{ticket.ticketNumber}</strong>? You can reopen it later if needed.
                  </p>
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">
                      Reason (Optional)
                    </label>
                    <input
                      type="text"
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="e.g. Issue resolved internally or raised by mistake"
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg cursor-pointer"
                  >
                    Keep Open
                  </button>
                  <button
                    type="submit"
                    disabled={modalBusy}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {modalBusy ? 'Cancelling...' : 'Confirm Cancel'}
                  </button>
                </div>
              </form>
            )}

            {/* Reopen Ticket Modal */}
            {activeModal === 'reopen' && (
              <form onSubmit={handleReopenSubmit}>
                <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111C17]">Reopen Ticket</h3>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 space-y-3 text-xs">
                  <p className="text-[#52645B]">
                    Reopen <strong>{ticket.ticketNumber}</strong> if the issue has returned or needs further investigation.
                  </p>
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">
                      What happened? (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={actionReason}
                      onChange={(e) => setActionReason(e.target.value)}
                      placeholder="Describe why this ticket needs to be reopened..."
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalBusy}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {modalBusy ? 'Reopening...' : 'Reopen Ticket'}
                  </button>
                </div>
              </form>
            )}

            {/* Report Issue Modal */}
            {activeModal === 'report' && (
              <form onSubmit={handleReportSubmit}>
                <div className="px-5 py-4 border-b border-[#E4ECE7] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#111C17]">Report Issue / Misuse</h3>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">Reason</label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] bg-white focus:outline-none focus:border-[#059669]"
                    >
                      <option value="Unresponsive or Delayed Support">Unresponsive or Delayed Support</option>
                      <option value="Inappropriate Conduct or Language">Inappropriate Conduct or Language</option>
                      <option value="Unauthorized Access / Security Concern">Unauthorized Access / Security Concern</option>
                      <option value="Billing or Policy Misuse">Billing or Policy Misuse</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#111C17] mb-1">Details</label>
                    <textarea
                      rows={3}
                      required
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Provide details so our team can investigate promptly..."
                      className="w-full px-3 py-2 border border-[#D7E3DC] rounded-lg text-[#111C17] focus:outline-none focus:border-[#059669]"
                    />
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalBusy || !reportDetails.trim()}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {modalBusy ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
