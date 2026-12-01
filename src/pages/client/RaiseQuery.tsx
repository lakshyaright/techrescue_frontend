import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Layers,
  Paperclip,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Check,
  Upload,
  X,
  AlertCircle,
  Send,
  ShieldCheck,
  Clock,
  Search,
  ChevronDown
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  QueryTicket,
  TicketCategory,
  TicketPriority,
  TicketAttachment
} from '../../types';

const SUBCATEGORIES_BY_CATEGORY: Record<TicketCategory, string[]> = {
  'Cloud Infrastructure': [
    'Virtual Machine / Compute Outage',
    'Cloud Storage & Backup',
    'Kubernetes / Container Orchestration',
    'IAM & Access Configuration',
    'Cloud Networking & Load Balancer'
  ],
  'Network & Firewall': [
    'VPN & Remote Access',
    'Office Wi-Fi / LAN Connectivity',
    'Firewall Rule & Port Configuration',
    'Router / Switch Hardware Issue',
    'ISP / WAN Link Degradation'
  ],
  'Security & Compliance': [
    'Endpoint Security & Antivirus',
    'Suspicious Activity / Phishing',
    'SSL / Certificate Management',
    'Compliance Audit & Policy Setup',
    'MFA / Identity Lockout'
  ],
  'Hardware & Servers': [
    'Workstation / Laptop Failure',
    'Physical Server Hardware Fault',
    'Printer / Peripheral Setup',
    'BIOS / Firmware & Driver Issue',
    'On-Site Hardware Replacement'
  ],
  'Software & DevOps': [
    'Enterprise Application Error',
    'Email / Productivity Suite Issue',
    'CI/CD Pipeline & Deployment',
    'Database Performance & Access',
    'OS Patching & Software Installation'
  ],
  'Datacenter & Storage': [
    'SAN / NAS Storage Array Alert',
    'Rack Power / UPS & Cooling',
    'Disaster Recovery & Failover',
    'Tape / Offsite Backup Restore',
    'Fiber Channel & Cabling'
  ]
};

const CATEGORIES = Object.keys(SUBCATEGORIES_BY_CATEGORY) as TicketCategory[];

const CATEGORY_TO_ASSIGNMENT_GROUP: Record<TicketCategory, QueryTicket['assignmentGroup']> = {
  'Cloud Infrastructure': 'Cloud Operations',
  'Software & DevOps': 'Cloud Operations',
  'Network & Firewall': 'Core Networking',
  'Security & Compliance': 'Information Security',
  'Hardware & Servers': 'Desktop & Hardware Engineering',
  'Datacenter & Storage': 'Desktop & Hardware Engineering'
};

const CATEGORY_TO_ENVIRONMENT: Record<TicketCategory, QueryTicket['environment']> = {
  'Cloud Infrastructure': 'Azure Cloud',
  'Software & DevOps': 'Hybrid Cloud',
  'Network & Firewall': 'Corporate Office LAN',
  'Security & Compliance': 'Hybrid Cloud',
  'Hardware & Servers': 'Corporate Office LAN',
  'Datacenter & Storage': 'On-Premises Datacenter'
};

const PRIORITY_OPTIONS: {
  value: TicketPriority;
  label: string;
  sla: string;
  description: string;
  impact: QueryTicket['impact'];
  urgency: QueryTicket['urgency'];
}[] = [
  {
    value: 'LOW',
    label: 'Low',
    sla: '24h target',
    description: 'Minor issue or general guidance with no business disruption.',
    impact: 'LOW',
    urgency: 'LOW'
  },
  {
    value: 'MEDIUM',
    label: 'Medium',
    sla: '12h target',
    description: 'Single user or non-critical workflow affected; workaround exists.',
    impact: 'MEDIUM',
    urgency: 'MEDIUM'
  },
  {
    value: 'HIGH',
    label: 'High',
    sla: '4h target',
    description: 'Team or core service degraded; prompt technical intervention needed.',
    impact: 'HIGH',
    urgency: 'HIGH'
  },
  {
    value: 'CRITICAL',
    label: 'Critical',
    sla: '2h target',
    description: 'Organization-wide outage or severe security/production incident.',
    impact: 'ENTERPRISE',
    urgency: 'EMERGENCY'
  }
];

const PHASES = [
  {
    number: 1 as const,
    title: 'Issue Details',
    subtitle: 'Understand what problem you are facing',
    icon: FileText
  },
  {
    number: 2 as const,
    title: 'Issue Classification',
    subtitle: 'Identify the issue type and its urgency',
    icon: Layers
  },
  {
    number: 3 as const,
    title: 'Additional Information',
    subtitle: 'Optional office location and attachments',
    icon: Paperclip
  }
];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const readFileAsDataUrl = (file: File): Promise<string | undefined> => {
  // Only embed data URLs for previewable files up to 2.5MB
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

interface SearchableDropdownProps {
  id: string;
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  error?: string;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  id,
  label,
  placeholder,
  searchPlaceholder,
  options,
  value,
  onChange,
  disabled = false,
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    } else if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="block text-sm font-semibold text-[#111C17] mb-1.5">
        {label} <span className="text-[#059669]">*</span>
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-left flex items-center justify-between gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] disabled:bg-[#F4F7F5] disabled:text-[#8A9C92] disabled:cursor-not-allowed cursor-pointer ${
          error ? 'border-[#DC2626]' : isOpen ? 'border-[#059669]' : 'border-[#D7E3DC]'
        }`}
      >
        <span className={`truncate ${value ? 'text-[#111C17] font-medium' : 'text-[#8A9C92]'}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#6B7E74] shrink-0 transition-transform ${
            isOpen ? 'rotate-180 text-[#059669]' : ''
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-30 mt-1.5 w-full bg-white border border-[#D7E3DC] rounded-lg shadow-lg overflow-hidden">
          <div className="p-2 border-b border-[#E4ECE7] bg-[#F8FBF9]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B7E74] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsOpen(false);
                  if (e.key === 'Enter' && filtered.length > 0) {
                    e.preventDefault();
                    onChange(filtered[0]);
                    setIsOpen(false);
                  }
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-[#D7E3DC] rounded-md text-[#111C17] placeholder:text-[#8A9C92] focus:outline-none focus:border-[#059669]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7E74] hover:text-[#111C17] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-[#6B7E74] text-center">
                No matching options for "{searchQuery}"
              </li>
            ) : (
              filtered.map((option) => {
                const isSelected = option === value;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(option);
                        setIsOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#ECFDF5] text-[#047857] font-semibold'
                          : 'text-[#111C17] hover:bg-[#F4F7F5]'
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#059669] shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && <p className="text-xs text-[#DC2626] mt-1.5">{error}</p>}
    </div>
  );
};

export const RaiseQuery: React.FC = () => {
  const navigate = useNavigate();
  const { createTicket } = useData();
  const { currentUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentPhase, setCurrentPhase] = useState<1 | 2 | 3>(1);
  const [ticketType, setTicketType] = useState<'INC' | 'SER'>('INC');

  // Phase 1 – Issue Details
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  // Phase 2 – Issue Classification
  const [category, setCategory] = useState<TicketCategory | ''>('');
  const [subcategory, setSubcategory] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');

  // Phase 3 – Additional Information
  const [locationOffice, setLocationOffice] = useState('');
  const [attachments, setAttachments] = useState<TicketAttachment[]>([]);

  // UI state
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validatePhase1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!subject.trim()) {
      errors.subject = 'Please enter a subject or short description of the issue.';
    } else if (subject.trim().length < 5) {
      errors.subject = 'Subject should be at least 5 characters.';
    }
    if (!description.trim()) {
      errors.description = 'Please describe the problem so our team can understand it clearly.';
    } else if (description.trim().length < 10) {
      errors.description = 'Please provide a bit more detail (at least 10 characters).';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePhase2 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!category) {
      errors.category = 'Please select an issue category.';
    }
    if (!subcategory) {
      errors.subcategory = 'Please select a subcategory.';
    }
    if (!priority) {
      errors.priority = 'Please choose a priority level.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextPhase = () => {
    setSubmitError(null);
    if (currentPhase === 1 && validatePhase1()) {
      setCurrentPhase(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentPhase === 2 && validatePhase2()) {
      setCurrentPhase(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevPhase = () => {
    setFieldErrors({});
    setSubmitError(null);
    if (currentPhase > 1) {
      setCurrentPhase((prev) => (prev - 1) as 1 | 2 | 3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePhaseJump = (targetPhase: 1 | 2 | 3) => {
    setSubmitError(null);
    if (targetPhase < currentPhase) {
      setFieldErrors({});
      setCurrentPhase(targetPhase);
      return;
    }
    if (targetPhase === 2 && validatePhase1()) {
      setCurrentPhase(2);
    } else if (targetPhase === 3 && validatePhase1() && validatePhase2()) {
      setCurrentPhase(3);
    }
  };

  const handleCategoryChange = (selected: string) => {
    const typed = selected as TicketCategory;
    setCategory(typed);
    setSubcategory(typed ? SUBCATEGORIES_BY_CATEGORY[typed][0] : '');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.category;
      delete next.subcategory;
      return next;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const now = new Date().toISOString();
    const uploader = currentUser?.name || 'Client';

    const fileList = Array.from(files);
    const newItems: TicketAttachment[] = await Promise.all(
      fileList.map(async (file, idx) => ({
        id: `att-${Date.now()}-${idx}`,
        name: file.name,
        size: formatFileSize(file.size),
        type: file.type || 'application/octet-stream',
        uploadedBy: uploader,
        uploadedAt: now,
        url: await readFileAsDataUrl(file)
      }))
    );

    setAttachments((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validatePhase1()) {
      setCurrentPhase(1);
      return;
    }
    if (!validatePhase2() || !category) {
      setCurrentPhase(2);
      return;
    }

    const selectedPriorityConfig =
      PRIORITY_OPTIONS.find((p) => p.value === priority) || PRIORITY_OPTIONS[1];

    setIsSubmitting(true);
    try {
      const res = await createTicket({
        title: subject.trim(),
        shortDescription: subject.trim(),
        detailedDescription: description.trim(),
        location: locationOffice.trim() || undefined,
        category,
        subcategory,
        impact: selectedPriorityConfig.impact,
        urgency: selectedPriorityConfig.urgency,
        environment: CATEGORY_TO_ENVIRONMENT[category],
        assignmentGroup: CATEGORY_TO_ASSIGNMENT_GROUP[category],
        ticketType,
        attachments
      });

      if (res.success && res.ticket) {
        navigate(`/client/query/${res.ticket.id}`);
      } else {
        setSubmitError(res.error || 'Could not create ticket. Please try again.');
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Unexpected error while submitting your ticket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPriorityMeta =
    PRIORITY_OPTIONS.find((p) => p.value === priority) || PRIORITY_OPTIONS[1];

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#059669] mb-1">
            Ticket Creation
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C17] tracking-tight">
            Raise a Support Query
          </h1>
          <p className="text-sm text-[#52645B] mt-1">
            Complete the 3 phases below to route your issue to the right IT specialist.
          </p>
        </div>

        {/* Ticket Type Switcher */}
        <div
          className="inline-flex bg-[#F4F7F5] border border-[#D7E3DC] rounded-lg p-1 self-start sm:self-auto"
          role="group"
          aria-label="Ticket Type"
        >
          <button
            type="button"
            onClick={() => setTicketType('INC')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              ticketType === 'INC'
                ? 'bg-[#059669] text-white'
                : 'text-[#52645B] hover:text-[#111C17]'
            }`}
          >
            Incident (INC)
          </button>
          <button
            type="button"
            onClick={() => setTicketType('SER')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              ticketType === 'SER'
                ? 'bg-[#059669] text-white'
                : 'text-[#52645B] hover:text-[#111C17]'
            }`}
          >
            Service Request (SER)
          </button>
        </div>
      </div>

      {/* 3-Phase Progress Stepper */}
      <div className="bg-white border border-[#D7E3DC] rounded-xl p-4 sm:p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PHASES.map((phase) => {
            const isActive = currentPhase === phase.number;
            const isCompleted = currentPhase > phase.number;
            const Icon = phase.icon;

            return (
              <button
                key={phase.number}
                type="button"
                onClick={() => handlePhaseJump(phase.number)}
                className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ECFDF5] border-[#059669]'
                    : isCompleted
                    ? 'bg-[#F4F7F5] border-[#B7D9C8] hover:border-[#059669]'
                    : 'bg-white border-[#E4ECE7] hover:border-[#C5D6CC]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isActive
                      ? 'bg-[#059669] text-white'
                      : isCompleted
                      ? 'bg-[#047857] text-white'
                      : 'bg-[#F4F7F5] text-[#52645B] border border-[#D7E3DC]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : phase.number}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive || isCompleted ? 'text-[#059669]' : 'text-[#6B7E74]'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        isActive ? 'text-[#047857]' : 'text-[#52645B]'
                      }`}
                    >
                      Phase {phase.number}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#111C17] mt-0.5 truncate">
                    {phase.title}
                  </p>
                  <p className="text-xs text-[#52645B] mt-0.5 line-clamp-1">
                    {phase.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Phase Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#D7E3DC] rounded-xl overflow-visible"
        noValidate
      >
        {/* Phase Banner Header */}
        <div className="px-6 py-5 border-b border-[#E4ECE7] bg-[#F8FBF9] rounded-t-xl flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
              Phase {currentPhase} of 3
            </p>
            <h2 className="text-lg font-bold text-[#111C17] mt-0.5">
              {currentPhase === 1 && 'Phase 1 – Issue Details'}
              {currentPhase === 2 && 'Phase 2 – Issue Classification'}
              {currentPhase === 3 && 'Phase 3 – Additional Information'}
            </h2>
            <p className="text-sm text-[#52645B] mt-0.5">
              {currentPhase === 1 && 'Purpose: Understand what problem the user is facing.'}
              {currentPhase === 2 && 'Purpose: Identify the issue type and its urgency.'}
              {currentPhase === 3 &&
                'Add optional office/site details or supporting attachments before submitting.'}
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center text-xs font-medium text-[#52645B] bg-white border border-[#D7E3DC] rounded-md px-2.5 py-1">
            {currentPhase === 3 ? 'Optional Details' : 'Required Fields'}
          </span>
        </div>

        {/* Error Alert */}
        {submitError && (
          <div className="mx-6 mt-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-sm text-[#991B1B]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Phase Body */}
        <div className="p-6 space-y-6">
          {/* PHASE 1: ISSUE DETAILS */}
          {currentPhase === 1 && (
            <>
              <div>
                <label
                  htmlFor="ticket-subject"
                  className="block text-sm font-semibold text-[#111C17] mb-1.5"
                >
                  Subject / Short Description <span className="text-[#059669]">*</span>
                </label>
                <input
                  id="ticket-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (fieldErrors.subject) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.subject;
                        return next;
                      });
                    }
                  }}
                  placeholder="e.g. Unable to connect to corporate VPN from Delhi office"
                  maxLength={160}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#111C17] placeholder:text-[#8A9C92] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] ${
                    fieldErrors.subject ? 'border-[#DC2626]' : 'border-[#D7E3DC]'
                  }`}
                  required
                />
                <div className="flex items-center justify-between mt-1.5">
                  {fieldErrors.subject ? (
                    <p className="text-xs text-[#DC2626]">{fieldErrors.subject}</p>
                  ) : (
                    <p className="text-xs text-[#6B7E74]">
                      Write a concise one-line summary of the issue.
                    </p>
                  )}
                  <span className="text-xs text-[#6B7E74]">{subject.length}/160</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ticket-description"
                  className="block text-sm font-semibold text-[#111C17] mb-1.5"
                >
                  Description <span className="text-[#059669]">*</span>
                </label>
                <textarea
                  id="ticket-description"
                  rows={6}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (fieldErrors.description) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.description;
                        return next;
                      });
                    }
                  }}
                  placeholder="Describe what happened, any error messages observed, when the problem started, and which users or systems are affected..."
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#111C17] placeholder:text-[#8A9C92] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] resize-y ${
                    fieldErrors.description ? 'border-[#DC2626]' : 'border-[#D7E3DC]'
                  }`}
                  required
                />
                {fieldErrors.description ? (
                  <p className="text-xs text-[#DC2626] mt-1.5">{fieldErrors.description}</p>
                ) : (
                  <p className="text-xs text-[#6B7E74] mt-1.5">
                    Include exact error messages or troubleshooting steps already attempted.
                  </p>
                )}
              </div>
            </>
          )}

          {/* PHASE 2: ISSUE CLASSIFICATION (with Searchable Category & Subcategory) */}
          {currentPhase === 2 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SearchableDropdown
                  id="ticket-category"
                  label="Category"
                  placeholder="Select or search category..."
                  searchPlaceholder="Search category (e.g. Network, Cloud, Security)..."
                  options={CATEGORIES}
                  value={category}
                  onChange={handleCategoryChange}
                  error={fieldErrors.category}
                />

                <SearchableDropdown
                  id="ticket-subcategory"
                  label="Subcategory"
                  placeholder={category ? 'Select or search subcategory...' : 'Select a category first'}
                  searchPlaceholder="Search subcategory (e.g. VPN, Wi-Fi, Backup)..."
                  options={category ? SUBCATEGORIES_BY_CATEGORY[category] : []}
                  value={subcategory}
                  disabled={!category}
                  onChange={(val) => {
                    setSubcategory(val);
                    if (fieldErrors.subcategory) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.subcategory;
                        return next;
                      });
                    }
                  }}
                  error={fieldErrors.subcategory}
                />
              </div>

              {/* Priority Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-[#111C17]">
                    Priority <span className="text-[#059669]">*</span>
                  </label>
                  <span className="text-xs text-[#52645B] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#059669]" />
                    Selected SLA: {ticketType === 'SER' ? '24h standard' : selectedPriorityMeta.sla}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const isSelected = priority === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPriority(opt.value)}
                        className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#ECFDF5] border-[#059669]'
                            : 'bg-white border-[#D7E3DC] hover:border-[#059669]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected
                                  ? 'border-[#059669] bg-[#059669]'
                                  : 'border-[#B7C9BF] bg-white'
                              }`}
                            >
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </span>
                            <span className="text-sm font-bold text-[#111C17]">{opt.label}</span>
                          </div>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                              isSelected
                                ? 'bg-white text-[#047857] border-[#A7F3D0]'
                                : 'bg-[#F4F7F5] text-[#52645B] border-[#E4ECE7]'
                            }`}
                          >
                            {opt.sla}
                          </span>
                        </div>
                        <p className="text-xs text-[#52645B] mt-2 leading-relaxed">
                          {opt.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.priority && (
                  <p className="text-xs text-[#DC2626] mt-1.5">{fieldErrors.priority}</p>
                )}
              </div>
            </>
          )}

          {/* PHASE 3: ADDITIONAL INFORMATION */}
          {currentPhase === 3 && (
            <>
              {/* Location / Office (Optional) */}
              <div>
                <label
                  htmlFor="ticket-location"
                  className="block text-sm font-semibold text-[#111C17] mb-1.5"
                >
                  Location / Office{' '}
                  <span className="text-xs font-normal text-[#6B7E74]">(Optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#6B7E74] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="ticket-location"
                    type="text"
                    value={locationOffice}
                    onChange={(e) => setLocationOffice(e.target.value)}
                    placeholder="e.g. Delhi, India — 4th Floor, or Remote"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-[#D7E3DC] rounded-lg text-[#111C17] placeholder:text-[#8A9C92] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                  />
                </div>
                <p className="text-xs text-[#6B7E74] mt-1.5">
                  Helpful if an on-site field engineer or branch-specific check is required.
                </p>
              </div>

              {/* Attachment (Optional) */}
              <div>
                <label className="block text-sm font-semibold text-[#111C17] mb-1.5">
                  Attachment{' '}
                  <span className="text-xs font-normal text-[#6B7E74]">(Optional)</span>
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  id="ticket-attachment-input"
                />

                <label
                  htmlFor="ticket-attachment-input"
                  className="flex flex-col items-center justify-center px-6 py-7 border border-dashed border-[#B7C9BF] rounded-lg bg-[#F8FBF9] hover:border-[#059669] hover:bg-[#ECFDF5]/40 cursor-pointer transition-colors text-center"
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-[#D7E3DC] flex items-center justify-center mb-2.5">
                    <Upload className="w-5 h-5 text-[#059669]" />
                  </div>
                  <p className="text-sm font-semibold text-[#111C17]">
                    Click to attach screenshots, logs, or documents
                  </p>
                  <p className="text-xs text-[#6B7E74] mt-1">
                    PNG, JPG, PDF, TXT, LOG, CSV or ZIP files supported
                  </p>
                </label>

                {attachments.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {attachments.map((file) => (
                      <li
                        key={file.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F4F7F5] border border-[#D7E3DC] rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Paperclip className="w-4 h-4 text-[#059669] shrink-0" />
                          <span className="text-sm font-medium text-[#111C17] truncate">
                            {file.name}
                          </span>
                          <span className="text-xs text-[#6B7E74] shrink-0">({file.size})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(file.id)}
                          className="p-1 text-[#52645B] hover:text-[#DC2626] transition-colors cursor-pointer"
                          aria-label={`Remove ${file.name}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Ticket Summary Review */}
              <div className="bg-[#F8FBF9] border border-[#D7E3DC] rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    <h3 className="text-sm font-semibold text-[#111C17]">Ticket Summary</h3>
                  </div>
                  <span className="text-xs font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 rounded">
                    {ticketType === 'SER' ? 'Service Request (SER)' : 'Incident (INC)'}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm pt-1 border-t border-[#E4ECE7]">
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#6B7E74]">Subject / Short Description</dt>
                    <dd className="font-medium text-[#111C17] mt-0.5">{subject}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7E74]">Category</dt>
                    <dd className="font-medium text-[#111C17] mt-0.5">{category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7E74]">Subcategory</dt>
                    <dd className="font-medium text-[#111C17] mt-0.5">{subcategory}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7E74]">Priority</dt>
                    <dd className="font-semibold text-[#047857] mt-0.5">
                      {selectedPriorityMeta.label} ({selectedPriorityMeta.sla})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7E74]">Location / Office</dt>
                    <dd className="font-medium text-[#111C17] mt-0.5">
                      {locationOffice.trim() || 'Not specified'}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="px-6 py-4 bg-[#F8FBF9] border-t border-[#E4ECE7] rounded-b-xl flex items-center justify-between gap-3">
          {currentPhase > 1 ? (
            <button
              type="button"
              onClick={handlePrevPhase}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#111C17] bg-white border border-[#D7E3DC] rounded-lg hover:bg-[#F4F7F5] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Phase
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/client/dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#52645B] bg-white border border-[#D7E3DC] rounded-lg hover:text-[#111C17] hover:bg-[#F4F7F5] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          {currentPhase < 3 ? (
            <button
              type="button"
              onClick={handleNextPhase}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors cursor-pointer"
            >
              Continue to Phase {currentPhase + 1}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting Ticket...' : 'Submit Ticket'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
