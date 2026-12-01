import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare,
  Send,
  ArrowRight,
  Paperclip,
  Check,
  CheckCheck,
  FileText,
  Download,
  Lock,
  X,
  RotateCcw,
  UserCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../components/common/Badge';

const formatMsgTime = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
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

export const ClientMessages: React.FC = () => {
  const {
    tickets,
    messages,
    fetchMessagesForTicket,
    markMessagesRead,
    sendChatMessage,
    refreshData
  } = useData();
  const { currentUser, role } = useAuth();
  const navigate = useNavigate();

  const isStaff = role === 'EXPERT' || role === 'ENGINEER' || role === 'ADMIN';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Assigned channels (or for staff, assigned to them / active tickets)
  const activeTickets = tickets.filter((t) => {
    const hasSpecialist = Boolean(t.assignedExpertId || t.assignedEngineerId);
    if (!hasSpecialist) return false;
    if (role === 'EXPERT') return t.assignedExpertId === currentUser.id || t.status !== 'CLOSED';
    if (role === 'ENGINEER') return t.assignedEngineerId === currentUser.id || t.status !== 'CLOSED';
    return true;
  });

  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<{ name: string; url?: string } | null>(null);
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Auto-select first assigned channel when tickets arrive
  useEffect(() => {
    if (!selectedTicketId && activeTickets.length > 0) {
      setSelectedTicketId(activeTickets[0].id);
    } else if (
      selectedTicketId &&
      activeTickets.length > 0 &&
      !activeTickets.some((t) => t.id === selectedTicketId)
    ) {
      setSelectedTicketId(activeTickets[0].id);
    }
  }, [activeTickets, selectedTicketId]);

  // Pre-fetch messages across all assigned channels so previews & live badges stay updated
  useEffect(() => {
    if (activeTickets.length === 0) return;
    const ids = activeTickets.slice(0, 8).map((t) => t.id);
    Promise.all(ids.map((tid) => fetchMessagesForTicket(tid)));
  }, [activeTickets.length, fetchMessagesForTicket]);

  // Real-time 2.5s live polling on the selected conversation channel
  useEffect(() => {
    if (!selectedTicketId) return;

    const syncSelected = async () => {
      if (document.hidden) return;
      await fetchMessagesForTicket(selectedTicketId);
      await markMessagesRead(selectedTicketId);
    };

    syncSelected();
    const interval = setInterval(syncSelected, 2500);
    return () => clearInterval(interval);
  }, [selectedTicketId, fetchMessagesForTicket, markMessagesRead]);

  const currentTicket = activeTickets.find((t) => t.id === selectedTicketId);
  const ticketMessages = messages
    .filter((m) => m.queryId === selectedTicketId && (isStaff || !m.isInternalNote))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [ticketMessages.length, selectedTicketId]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await Promise.all([
      refreshData(),
      selectedTicketId ? fetchMessagesForTicket(selectedTicketId) : Promise.resolve()
    ]);
    setIsSyncing(false);
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileDataUrl(file);
    setAttachment({ name: file.name, url });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachment) || !selectedTicketId) return;

    setIsSending(true);
    const res = await sendChatMessage(
      selectedTicketId,
      inputText.trim(),
      attachment?.name,
      attachment?.url,
      isStaff ? isInternalNote : false
    );
    setIsSending(false);

    if (res.success) {
      setInputText('');
      setAttachment(null);
      setIsInternalNote(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#DCE5DF]">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
            Live Messaging · {activeTickets.length} Assigned {activeTickets.length === 1 ? 'Channel' : 'Channels'}
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111C17]">
            Messages
          </h1>
          <p className="text-xs text-[#52645B] mt-0.5">
            Live direct conversation with your assigned remote specialist or field engineer
          </p>
        </div>

        <button
          type="button"
          onClick={handleManualSync}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg btn-3d-white text-xs font-semibold cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#059669]' : ''}`} />
          <span>{isSyncing ? 'Syncing...' : 'Sync Messages'}</span>
        </button>
      </div>

      <div className="rounded-xl bg-white border border-[#D7E3DC] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px] md:h-[640px]">
        {/* Left: Assigned Ticket Channels */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E4ECE7] flex flex-col bg-[#F8FBF9]">
          <div className="px-4 py-3.5 border-b border-[#E4ECE7] flex items-center justify-between text-xs">
            <span className="font-semibold text-[#111C17]">
              Assigned Specialist Channels ({activeTickets.length})
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E7EFEA]">
            {activeTickets.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <UserCheck className="w-7 h-7 text-[#9BB0A5] mx-auto" />
                <p className="text-xs font-semibold text-[#111C17]">No assigned tickets yet</p>
                <p className="text-[11px] text-[#52645B] leading-relaxed">
                  Once a remote specialist or field engineer is assigned to your ticket, live messaging opens here automatically.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/client/history')}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                >
                  View All Tickets
                </button>
              </div>
            ) : (
              activeTickets.map((t) => {
                const isSelected = t.id === selectedTicketId;
                const channelMsgs = messages.filter(
                  (m) => m.queryId === t.id && !m.isSystem && (isStaff || !m.isInternalNote)
                );
                const lastMsg = channelMsgs[channelMsgs.length - 1];
                const unreadCount = channelMsgs.filter(
                  (m) => m.senderId !== currentUser.id && !m.isRead
                ).length;
                const specialistName =
                  role === 'CLIENT'
                    ? t.assignedEngineerName || t.assignedExpertName || 'Assigned Specialist'
                    : t.clientName;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`w-full text-left p-3.5 text-xs transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#ECFDF5]' : 'hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono font-bold text-[#047857] text-[11px]">
                        {t.ticketNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-[#059669] text-white text-[10px] font-bold">
                            {unreadCount}
                          </span>
                        )}
                        <span className="text-[10px] text-[#6B7E74] font-mono">
                          {new Date(lastMsg?.timestamp || t.updatedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    <p className="font-semibold text-[#111C17] truncate">{t.title}</p>
                    <p className="text-[11px] text-[#047857] font-medium mt-0.5 truncate">
                      {role === 'CLIENT' ? `Engineer: ${specialistName}` : `Client: ${specialistName}`}
                    </p>
                    <p className="text-[11px] text-[#52645B] truncate mt-1">
                      {lastMsg ? `${lastMsg.senderName}: ${lastMsg.message}` : 'Start conversation...'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Live Conversation Window */}
        <div className="md:col-span-8 flex flex-col h-full bg-white">
          {currentTicket ? (
            <>
              {/* Channel Header */}
              <div className="px-5 py-3.5 border-b border-[#E4ECE7] flex flex-wrap items-center justify-between gap-3 bg-[#F8FBF9]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#047857]">
                      {currentTicket.ticketNumber}
                    </span>
                    <span className="text-[#C7D6CE]">·</span>
                    <span className="text-xs font-semibold text-[#111C17] truncate max-w-xs">
                      {currentTicket.title}
                    </span>
                    <StatusBadge status={currentTicket.status} size="sm" />
                  </div>
                  <p className="text-[11px] text-[#52645B] mt-0.5">
                    Assigned Specialist:{' '}
                    <strong className="text-[#111C17]">
                      {currentTicket.assignedEngineerName ||
                        currentTicket.assignedExpertName ||
                        'Assigned Specialist'}
                    </strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      role === 'EXPERT' || role === 'ENGINEER'
                        ? `/expert/query/${currentTicket.id}`
                        : `/client/query/${currentTicket.id}`
                    )
                  }
                  className="text-xs font-semibold text-[#059669] hover:text-[#047857] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Inspect Ticket</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Messages Thread */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {ticketMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-[#6B7E74]">
                    <MessageSquare className="w-7 h-7 text-[#9BB0A5] mb-2" />
                    <p className="text-sm font-semibold text-[#111C17]">No messages yet</p>
                    <p className="text-xs mt-1">
                      Send a message or attach a screenshot below to start chatting live.
                    </p>
                  </div>
                ) : (
                  ticketMessages.map((msg) => {
                    if (msg.isSystem) {
                      return (
                        <div key={msg.id} className="flex justify-center">
                          <div className="px-3 py-1 rounded-lg bg-[#F4F7F5] border border-[#E4ECE7] text-[11px] text-[#52645B] text-center">
                            {msg.message}
                            <span className="ml-2 text-[10px] text-[#7A8F84]">
                              {formatMsgTime(msg.timestamp)}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    const isMe = msg.senderId === currentUser.id;
                    const roleTag =
                      msg.senderRole === 'CLIENT'
                        ? 'User'
                        : msg.senderRole === 'ENGINEER'
                        ? 'Engineer'
                        : msg.senderRole === 'EXPERT'
                        ? 'Specialist'
                        : 'Admin';

                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1 text-[11px] text-[#6B7E74]">
                          <span className="font-semibold text-[#111C17]">
                            {msg.senderName} ({roleTag})
                          </span>
                          {msg.isInternalNote && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#111C17] text-white text-[10px] font-semibold">
                              <Lock className="w-2.5 h-2.5" />
                              Internal
                            </span>
                          )}
                          <span className="font-mono text-[10px]">{formatMsgTime(msg.timestamp)}</span>
                        </div>

                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-xl text-xs leading-relaxed ${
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
                              className={`mt-2 pt-2 border-t space-y-2 ${
                                isMe && !msg.isInternalNote ? 'border-white/20' : 'border-[#DCE5DF]'
                              }`}
                            >
                              {msg.attachmentUrl && msg.attachmentUrl.startsWith('data:image/') && (
                                <img
                                  src={msg.attachmentUrl}
                                  alt={msg.attachmentName}
                                  className="max-h-44 rounded-lg object-contain bg-white"
                                />
                              )}
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="inline-flex items-center gap-1 font-mono truncate">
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
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="p-3.5 bg-[#F8FBF9] border-t border-[#E4ECE7] space-y-2"
              >
                {isStaff && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#111C17] font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                      className="accent-[#059669]"
                    />
                    <Lock className="w-3 h-3 text-[#52645B]" />
                    <span>Internal note (visible only to engineers)</span>
                  </label>
                )}

                {attachment && (
                  <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white border border-[#D7E3DC] rounded-lg text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#111C17] truncate">
                      <Paperclip className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span className="truncate font-medium">{attachment.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-[#6B7E74] hover:text-[#DC2626] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 bg-white border border-[#D7E3DC] rounded-lg text-[#52645B] hover:text-[#059669] hover:border-[#059669] transition-colors cursor-pointer shrink-0"
                    title="Attach screenshot or file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      isInternalNote
                        ? 'Write internal note for engineers...'
                        : 'Write a live message to your specialist...'
                    }
                    className="flex-1 text-xs px-3.5 py-2.5 rounded-lg bg-white border border-[#D7E3DC] text-[#111C17] focus:outline-none focus:border-[#059669]"
                  />

                  <button
                    type="submit"
                    disabled={isSending || (!inputText.trim() && !attachment)}
                    className="px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    <span>{isSending ? 'Sending...' : 'Send'}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-[#6B7E74]">
              <MessageSquare className="w-8 h-8 text-[#9BB0A5] mb-2" />
              <p className="text-sm font-semibold text-[#111C17]">Select a conversation channel</p>
              <p className="text-xs mt-1 max-w-sm">
                Choose an assigned ticket on the left to exchange live messages and attachments with your assigned specialist.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
