import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  QueryTicket,
  ChatMessage,
  ActivityLog,
  PaymentTransaction,
  TicketStatus,
  TicketPriority,
  TicketAttachment
} from '../types';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

interface DataContextType {
  tickets: QueryTicket[];
  messages: ChatMessage[];
  activityLogs: ActivityLog[];
  payments: PaymentTransaction[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
  fetchTicketById: (ticketId: string) => Promise<QueryTicket | null>;

  createTicket: (data: {
    title: string;
    category: QueryTicket['category'];
    subcategory: string;
    impact: QueryTicket['impact'];
    urgency: QueryTicket['urgency'];
    shortDescription: string;
    detailedDescription: string;
    location?: string;
    environment: QueryTicket['environment'];
    assignmentGroup: QueryTicket['assignmentGroup'];
    ticketType?: 'INC' | 'SER';
    attachments?: TicketAttachment[];
  }) => Promise<{ success: boolean; ticket?: QueryTicket; error?: string }>;

  editTicket: (
    ticketId: string,
    updates: {
      title?: string;
      shortDescription?: string;
      detailedDescription?: string;
      location?: string;
      category?: QueryTicket['category'];
      subcategory?: string;
      priority?: TicketPriority;
    }
  ) => Promise<{ success: boolean; error?: string }>;

  cancelTicket: (ticketId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  reopenTicket: (ticketId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  closeTicket: (ticketId: string) => Promise<{ success: boolean; error?: string }>;
  uploadTicketAttachment: (
    ticketId: string,
    attachment: { name: string; size: string; type: string; url?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  reportTicketIssue: (
    ticketId: string,
    reason: string,
    details: string
  ) => Promise<{ success: boolean; error?: string }>;

  fetchMessagesForTicket: (ticketId: string) => Promise<ChatMessage[]>;
  markMessagesRead: (ticketId: string) => Promise<void>;

  acceptJobAsExpert: (ticketId: string, expertId: string) => Promise<{ success: boolean; error?: string }>;
  assignEngineerToTicket: (ticketId: string, engineerId: string) => Promise<{ success: boolean; error?: string }>;
  updateTicketStatus: (ticketId: string, newStatus: TicketStatus, notes?: string) => Promise<{ success: boolean; error?: string }>;
  addWorkLog: (ticketId: string, hours: number, notes: string, isDiagnostic?: boolean) => Promise<{ success: boolean; error?: string }>;
  sendChatMessage: (
    ticketId: string,
    text: string,
    attachmentName?: string,
    attachmentUrl?: string,
    isInternalNote?: boolean
  ) => Promise<{ success: boolean; error?: string }>;
  resolveTicket: (ticketId: string, resolutionSummary: string, preventiveMeasures: string) => Promise<{ success: boolean; error?: string }>;
  confirmAndReleasePayment: (ticketId: string, rating: number, feedback: string) => Promise<{ success: boolean; error?: string }>;
  adminOverrideTicket: (ticketId: string, updates: Partial<QueryTicket>) => Promise<{ success: boolean; error?: string }>;
  getTicketById: (ticketId: string) => QueryTicket | undefined;
  getMessagesForTicket: (ticketId: string) => ChatMessage[];
  resetToDefaultData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const mapRawTicket = (q: any): QueryTicket => ({
  id: q.id,
  ticketNumber: q.ticket_number,
  ticketType: q.ticket_number?.startsWith('SER') ? 'SER' : 'INC',
  title: q.title,
  category: q.category,
  subcategory: q.subcategory || '',
  impact: q.impact,
  urgency: q.urgency,
  priority: q.priority,
  status: q.status,
  clientId: q.client_id,
  clientName: q.client_name || 'Client',
  clientCompany: q.company || 'Enterprise Client',
  clientEmail: q.client_email || '',
  clientPhone: q.client_phone || '',
  shortDescription: q.short_description,
  detailedDescription: q.detailed_description,
  location: q.location || '',
  environment: q.environment,
  assignmentGroup: q.assignment_group,
  estimatedCost: parseFloat(q.estimated_cost || '3500'),
  actualCost: q.actual_cost ? parseFloat(q.actual_cost) : undefined,
  isEscrowFunded: Boolean(q.is_escrow_funded),
  isPaymentReleased: Boolean(q.is_payment_released),
  createdAt: q.created_at,
  updatedAt: q.updated_at,
  resolvedAt: q.resolved_at || undefined,
  resolvedById: q.resolved_by || undefined,
  resolvedByName: q.resolved_by_name || undefined,
  closedAt: q.closed_at || undefined,
  slaDeadline: q.sla_deadline,
  slaBreached: Boolean(q.sla_breached),
  assignedExpertId: q.assigned_expert_id || undefined,
  assignedExpertName: q.assigned_expert_name || undefined,
  assignedExpertRate: q.assigned_expert_rate ? parseFloat(q.assigned_expert_rate) : undefined,
  assignedEngineerId: q.assigned_engineer_id || undefined,
  assignedEngineerName: q.assigned_engineer_name || undefined,
  engineerLocation: q.assigned_engineer_location || q.engineer_location || undefined,
  resolutionSummary: q.resolution_summary || undefined,
  preventiveMeasures: q.preventive_measures || undefined,
  clientRating: q.client_rating || undefined,
  clientFeedback: q.client_feedback || undefined,
  attachments: (q.attachments || []).map((a: any) => ({
    id: a.id,
    name: a.file_name || a.name,
    size: a.file_size || a.size || 'File',
    type: a.file_type || a.type || 'application/octet-stream',
    uploadedBy: a.uploaded_by_name || a.uploadedBy || 'User',
    uploadedAt: a.created_at || a.uploadedAt || q.created_at,
    url: a.file_url || a.url || undefined
  })),
  workLogs: (q.workLogs || []).map((wl: any) => ({
    id: wl.id,
    queryId: wl.query_id,
    authorId: wl.author_id,
    authorName: wl.author_name || 'Technical Specialist',
    authorRole: wl.author_role || 'EXPERT',
    hoursSpent: parseFloat(wl.hours_spent || '1.0'),
    notes: wl.notes,
    timestamp: wl.created_at,
    isDiagnostic: Boolean(wl.is_diagnostic)
  }))
});

const mapRawMessage = (m: any): ChatMessage => ({
  id: m.id,
  queryId: m.query_id,
  senderId: m.sender_id,
  senderName: m.sender_name || 'User',
  senderRole: m.sender_role || 'CLIENT',
  message: m.message,
  timestamp: m.created_at,
  isInternalNote: Boolean(m.is_internal_note),
  isSystem: Boolean(m.is_system),
  isRead: Boolean(m.is_read),
  readAt: m.read_at || undefined,
  attachmentName: m.attachment_name || undefined,
  attachmentUrl: m.attachment_url || undefined
});

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAuthenticated } = useAuth();

  const [tickets, setTickets] = useState<QueryTicket[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const inFlightRefreshRef = useRef<Promise<void> | null>(null);

  const refreshData = useCallback(async () => {
    if (!isAuthenticated || !currentUser) {
      setTickets([]);
      setMessages([]);
      setActivityLogs([]);
      setPayments([]);
      setIsLoading(false);
      return;
    }

    // Deduplicate concurrent refresh calls so rapid UI triggers don't pile up
    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    const job = (async () => {
      try {
        // Fetch queries, payments, and audit logs concurrently (~3x faster than sequential)
        const [qRes, pRes, aRes] = await Promise.all([
          api.get('/queries'),
          api.get('/payments'),
          api.get('/audit-logs')
        ]);

        let allowedTicketIds: Set<string> | null = null;
        if (qRes.success && Array.isArray(qRes.data)) {
          let liveTickets: QueryTicket[] = qRes.data.map(mapRawTicket);

          if (currentUser.role === 'CLIENT') {
            liveTickets = liveTickets.filter((t) => t.clientId === currentUser.id);
            allowedTicketIds = new Set(liveTickets.map((t) => t.id));
          }

          // Preserve already-fetched attachment data URLs if list payload omitted heavy blobs
          setTickets((prev) => {
            const prevUrlMap = new Map<string, string>();
            for (const oldT of prev) {
              for (const att of oldT.attachments || []) {
                if (att.url) prevUrlMap.set(att.id, att.url);
              }
            }
            return liveTickets.map((t) => ({
              ...t,
              attachments: (t.attachments || []).map((att) => ({
                ...att,
                url: att.url || prevUrlMap.get(att.id)
              }))
            }));
          });
        }

        if (pRes.success && Array.isArray(pRes.data)) {
          let livePayments: PaymentTransaction[] = pRes.data.map((p: any) => ({
            id: p.id,
            ticketId: p.ticket_id,
            ticketNumber: p.ticket_number || 'TICKET',
            clientId: p.client_id,
            clientName: p.client_name || 'Client',
            payeeId: p.payee_id || '',
            payeeName: p.payee_name || 'Specialist',
            payeeRole: p.payee_role || 'EXPERT',
            amount: parseFloat(p.amount || '0'),
            platformFee: parseFloat(p.platform_fee || '0'),
            netPayout: parseFloat(p.net_payout || '0'),
            status: p.status || 'ESCROW_HELD',
            date: p.created_at,
            invoiceNumber: p.invoice_number || `INV-${p.id}`
          }));
          if (currentUser.role === 'CLIENT') {
            livePayments = livePayments.filter((p) => p.clientId === currentUser.id);
          }
          setPayments(livePayments);
        }

        if (aRes.success && Array.isArray(aRes.data)) {
          let liveLogs: ActivityLog[] = aRes.data.map((a: any) => ({
            id: a.id,
            queryId: a.query_id || '',
            ticketNumber: a.ticket_number || '',
            userId: a.user_id,
            userName: a.user_name,
            userRole: a.user_role,
            action: a.action,
            details: a.details,
            timestamp: a.created_at,
            type: a.activity_type || 'comment'
          }));
          if (currentUser.role === 'CLIENT' && allowedTicketIds) {
            liveLogs = liveLogs.filter((l) => l.queryId && allowedTicketIds!.has(l.queryId));
          }
          setActivityLogs(liveLogs);
        }
      } catch (err) {
        console.warn('Failed to load database records:', err);
      } finally {
        setIsLoading(false);
        inFlightRefreshRef.current = null;
      }
    })();

    inFlightRefreshRef.current = job;
    return job;
  }, [isAuthenticated, currentUser]);

  // Direct single-ticket fetch (includes full attachment previews/downloads)
  const fetchTicketById = useCallback(async (ticketId: string): Promise<QueryTicket | null> => {
    try {
      const res = await api.get(`/queries/${ticketId}`);
      if (res.success && res.data) {
        const mapped = mapRawTicket(res.data);
        setTickets((prev) => {
          const exists = prev.some((t) => t.id === mapped.id);
          return exists ? prev.map((t) => (t.id === mapped.id ? mapped : t)) : [mapped, ...prev];
        });
        return mapped;
      }
    } catch (err) {
      console.warn('Failed to fetch single ticket:', err);
    }
    return null;
  }, []);

  // Fast visibility-aware live sync (3s active polling + instant resync on window focus)
  useEffect(() => {
    setTickets([]);
    setMessages([]);
    setActivityLogs([]);
    setPayments([]);
    refreshData();

    if (!isAuthenticated || !currentUser) return;

    const interval = setInterval(() => {
      if (!document.hidden) {
        refreshData();
      }
    }, 3000);

    const handleVisibility = () => {
      if (!document.hidden) {
        refreshData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthenticated, currentUser?.id, refreshData]);

  const computePriority = (impact: QueryTicket['impact'], urgency: QueryTicket['urgency']): TicketPriority => {
    if (impact === 'ENTERPRISE' || urgency === 'EMERGENCY') return 'CRITICAL';
    if (impact === 'HIGH' || urgency === 'HIGH') return 'HIGH';
    if (impact === 'MEDIUM' || urgency === 'MEDIUM') return 'MEDIUM';
    return 'LOW';
  };

  const createTicket: DataContextType['createTicket'] = async (data) => {
    if (!isAuthenticated || !currentUser) {
      return { success: false, error: 'Authentication required. Please sign in to submit a ticket.' };
    }

    const priority = computePriority(data.impact, data.urgency);
    let estimatedCost = 3500;
    if (priority === 'CRITICAL') estimatedCost = 6500;
    else if (priority === 'HIGH') estimatedCost = 4500;
    else if (priority === 'LOW') estimatedCost = 2000;
    if (data.ticketType === 'SER') estimatedCost = Math.round(estimatedCost * 0.7);

    try {
      const res = await api.post('/queries', {
        title: data.title,
        category: data.category,
        subcategory: data.subcategory,
        impact: data.impact,
        urgency: data.urgency,
        shortDescription: data.shortDescription,
        detailedDescription: data.detailedDescription,
        location: data.location || '',
        environment: data.environment,
        assignmentGroup: data.assignmentGroup,
        ticketType: data.ticketType || 'INC',
        estimatedCost,
        attachments: data.attachments || []
      });

      if (res.success && res.data) {
        const mapped = mapRawTicket({
          ...res.data,
          client_name: currentUser.name,
          company: currentUser.company || 'Enterprise Client',
          client_email: currentUser.email,
          client_phone: currentUser.phone
        });

        setTickets((prev) => [mapped, ...prev]);
        refreshData();

        return { success: true, ticket: mapped };
      }

      return { success: false, error: res.error || 'Failed to submit ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error communicating with database.' };
    }
  };

  const editTicket: DataContextType['editTicket'] = async (ticketId, updates) => {
    try {
      const res = await api.patch(`/queries/${ticketId}`, updates);
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to update ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error updating ticket.' };
    }
  };

  const cancelTicket: DataContextType['cancelTicket'] = async (ticketId, reason) => {
    try {
      const res = await api.post(`/queries/${ticketId}/cancel`, { reason });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to cancel ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error cancelling ticket.' };
    }
  };

  const reopenTicket: DataContextType['reopenTicket'] = async (ticketId, reason) => {
    try {
      const res = await api.post(`/queries/${ticketId}/reopen`, { reason });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to reopen ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error reopening ticket.' };
    }
  };

  const closeTicket: DataContextType['closeTicket'] = async (ticketId) => {
    try {
      const res = await api.post(`/queries/${ticketId}/close`, {});
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to close ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error closing ticket.' };
    }
  };

  const uploadTicketAttachment: DataContextType['uploadTicketAttachment'] = async (ticketId, attachment) => {
    try {
      const res = await api.post(`/queries/${ticketId}/attachments`, attachment);
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to upload attachment.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error uploading attachment.' };
    }
  };

  const reportTicketIssue: DataContextType['reportTicketIssue'] = async (ticketId, reason, details) => {
    try {
      const res = await api.post(`/queries/${ticketId}/report`, { reason, details });
      if (res.success) {
        refreshData();
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to submit report.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error submitting report.' };
    }
  };

  const fetchMessagesForTicket = useCallback(async (ticketId: string): Promise<ChatMessage[]> => {
    try {
      const res = await api.get(`/messages/${ticketId}`);
      if (res.success && Array.isArray(res.data)) {
        const fetched = res.data.map(mapRawMessage);
        setMessages((prev) => {
          const others = prev.filter((m) => m.queryId !== ticketId);
          return [...others, ...fetched];
        });
        return fetched;
      }
    } catch (err) {
      console.warn('Failed to fetch ticket messages:', err);
    }
    return [];
  }, []);

  const markMessagesRead = useCallback(async (ticketId: string): Promise<void> => {
    try {
      await api.patch(`/messages/${ticketId}/read`, {});
    } catch (_) {}
  }, []);

  const acceptJobAsExpert: DataContextType['acceptJobAsExpert'] = async (ticketId, expertId) => {
    try {
      const res = await api.post(`/queries/${ticketId}/accept`, { expertId });
      if (res.success) {
        await refreshData();
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to claim ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error locking ticket.' };
    }
  };

  const assignEngineerToTicket: DataContextType['assignEngineerToTicket'] = async (ticketId, engineerId) => {
    try {
      const res = await api.patch(`/queries/${ticketId}/status`, {
        status: 'ASSIGNED',
        engineerId,
        notes: 'Field Engineer dispatched to site.'
      });
      if (res.success) {
        await refreshData();
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to assign field engineer.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Database error during dispatch.' };
    }
  };

  const updateTicketStatus: DataContextType['updateTicketStatus'] = async (ticketId, newStatus, notes) => {
    try {
      const res = await api.patch(`/queries/${ticketId}/status`, { status: newStatus, notes });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to update status.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error updating status.' };
    }
  };

  const addWorkLog: DataContextType['addWorkLog'] = async (ticketId, hours, notes, isDiagnostic = false) => {
    try {
      const res = await api.post(`/queries/${ticketId}/work-logs`, {
        hoursSpent: hours,
        notes,
        isDiagnostic
      });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to add work log.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error adding work log.' };
    }
  };

  const sendChatMessage: DataContextType['sendChatMessage'] = async (
    ticketId,
    text,
    attachmentName,
    attachmentUrl,
    isInternalNote = false
  ) => {
    // Optimistic message for instant UI feedback
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      queryId: ticketId,
      senderId: currentUser?.id || '',
      senderName: currentUser?.name || 'User',
      senderRole: currentUser?.role || 'CLIENT',
      message: text || (attachmentName ? `Attached file: ${attachmentName}` : ''),
      timestamp: new Date().toISOString(),
      isInternalNote: currentUser?.role !== 'CLIENT' && Boolean(isInternalNote),
      isSystem: false,
      isRead: false,
      attachmentName,
      attachmentUrl
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const res = await api.post(`/messages/${ticketId}`, {
        message: text,
        attachmentName,
        attachmentUrl,
        isInternalNote
      });
      if (res.success && res.data) {
        const savedMsg = mapRawMessage(res.data);
        setMessages((prev) => prev.map((m) => (m.id === tempId ? savedMsg : m)));
        return { success: true };
      }
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      return { success: false, error: res.error || 'Failed to send message.' };
    } catch (err: any) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      return { success: false, error: err.message || 'Error sending message.' };
    }
  };

  const resolveTicket: DataContextType['resolveTicket'] = async (ticketId, resolutionSummary, preventiveMeasures) => {
    try {
      const res = await api.post(`/queries/${ticketId}/resolve`, {
        resolutionSummary,
        preventiveMeasures
      });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to resolve ticket.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error resolving ticket.' };
    }
  };

  const confirmAndReleasePayment: DataContextType['confirmAndReleasePayment'] = async (ticketId, rating, feedback) => {
    try {
      const res = await api.post(`/queries/${ticketId}/confirm`, {
        clientRating: rating,
        clientFeedback: feedback
      });
      if (res.success) {
        await Promise.all([fetchTicketById(ticketId), refreshData()]);
        return { success: true };
      }
      return { success: false, error: res.error || 'Failed to confirm resolution.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error confirming resolution.' };
    }
  };

  const adminOverrideTicket: DataContextType['adminOverrideTicket'] = async (ticketId, updates) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      )
    );
    return { success: true };
  };

  const getTicketById = (ticketId: string) => tickets.find((t) => t.id === ticketId);
  const getMessagesForTicket = (ticketId: string) => messages.filter((m) => m.queryId === ticketId);
  const resetToDefaultData = () => {
    refreshData();
  };

  return (
    <DataContext.Provider
      value={{
        tickets,
        messages,
        activityLogs,
        payments,
        isLoading,
        refreshData,
        fetchTicketById,
        createTicket,
        editTicket,
        cancelTicket,
        reopenTicket,
        closeTicket,
        uploadTicketAttachment,
        reportTicketIssue,
        fetchMessagesForTicket,
        markMessagesRead,
        acceptJobAsExpert,
        assignEngineerToTicket,
        updateTicketStatus,
        addWorkLog,
        sendChatMessage,
        resolveTicket,
        confirmAndReleasePayment,
        adminOverrideTicket,
        getTicketById,
        getMessagesForTicket,
        resetToDefaultData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
