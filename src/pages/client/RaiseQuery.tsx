import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { QueryTicket } from '../../types';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Trash2,
  AlertCircle,
  Zap,
  Loader2
} from 'lucide-react';
import { PriorityBadge } from '../../components/common/Badge';

export const RaiseQuery: React.FC = () => {
  const navigate = useNavigate();
  const { createTicket } = useData();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [ticketType, setTicketType] = useState<'INC' | 'SER'>('INC');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<QueryTicket['category']>('Cloud Infrastructure');
  const [subcategory, setSubcategory] = useState('Virtual Network & Peering');
  const [targetAsset, setTargetAsset] = useState('');
  const [impact, setImpact] = useState<QueryTicket['impact']>('HIGH');
  const [urgency, setUrgency] = useState<QueryTicket['urgency']>('HIGH');

  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [environment, setEnvironment] = useState<QueryTicket['environment']>('Azure Cloud');
  const [datacenterRegion, setDatacenterRegion] = useState('AWS ap-south-1 (Mumbai)');
  const [assignmentGroup, setAssignmentGroup] = useState<QueryTicket['assignmentGroup']>('Cloud Operations');
  const [attachments, setAttachments] = useState<{ id: string; name: string; size: string; type: string; uploadedBy: string; uploadedAt: string }[]>([]);

  const [simulatedFile, setSimulatedFile] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  const computePriority = (): QueryTicket['priority'] => {
    if (ticketType === 'SER') {
      if (impact === 'ENTERPRISE') return 'HIGH';
      return 'MEDIUM';
    }
    if (impact === 'ENTERPRISE' || urgency === 'EMERGENCY') return 'CRITICAL';
    if (impact === 'HIGH' && urgency === 'HIGH') return 'HIGH';
    if (impact === 'HIGH' || urgency === 'HIGH') return 'HIGH';
    if (impact === 'MEDIUM' && urgency === 'MEDIUM') return 'MEDIUM';
    if (impact === 'MEDIUM' || urgency === 'MEDIUM') return 'MEDIUM';
    return 'LOW';
  };

  const priority = computePriority();

  const getEstimatedCost = () => {
    if (ticketType === 'SER') return 2500;
    switch (priority) {
      case 'CRITICAL': return 6500;
      case 'HIGH': return 4500;
      case 'MEDIUM': return 3500;
      case 'LOW': return 2000;
    }
  };

  const estimatedCost = getEstimatedCost();

  const getSlaHours = () => {
    if (ticketType === 'SER') return '24 Hours SLA';
    if (priority === 'CRITICAL') return '2.0 Hours Emergency SLA';
    if (priority === 'HIGH') return '4.0 Hours High-Priority SLA';
    return '12.0 Hours Standard SLA';
  };

  const handleAddAttachment = () => {
    if (!simulatedFile.trim()) return;
    const newAtt = {
      id: `att-${Date.now()}`,
      name: simulatedFile.trim(),
      size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
      type: simulatedFile.endsWith('.pcap') ? 'application/vnd.tcpdump.pcap' : 'text/plain',
      uploadedBy: 'Client Operator',
      uploadedAt: new Date().toISOString()
    };
    setAttachments(prev => [...prev, newAtt]);
    setSimulatedFile('');
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleFinalSubmit = async () => {
    if (!termsAccepted) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const fullDetails = `${detailedDescription}\n\n[Affected Asset/Hostname]: ${targetAsset || 'N/A'}\n[Region/Datacenter]: ${datacenterRegion}`;

    const res = await createTicket({
      title,
      category,
      subcategory,
      impact,
      urgency,
      shortDescription,
      detailedDescription: fullDetails,
      environment,
      assignmentGroup,
      ticketType,
      attachments
    });

    setIsSubmitting(false);

    if (res.success && res.ticket) {
      navigate(`/client/query/${res.ticket.id}`);
    } else {
      setSubmitError(res.error || 'Failed to submit query to database.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-[#DCE5DF] pb-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
              ITIL Intake Protocol
            </span>
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111C17]">
              Raise IT Ticket & Incident Intake
            </h1>
            <p className="text-xs text-[#52645B] mt-1">
              Structured INC / SER classification with deterministic SLA computation and escrow vault protection
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#52645B] tabular-nums">
            STEP 0{step} / 03
          </span>
        </div>

        {/* 3-Segment Emerald Stepper */}
        <div className="grid grid-cols-3 card-3d-static rounded-xl divide-x divide-[#DCE5DF] overflow-hidden text-xs">
          {[
            { num: 1, title: 'Classification & Asset' },
            { num: 2, title: 'Diagnostic Scope' },
            { num: 3, title: 'SLA & Escrow Vault' }
          ].map((s) => (
            <div
              key={s.num}
              className={`px-3.5 py-3 flex items-center gap-2.5 ${
                step === s.num
                  ? 'bg-[#059669] text-white font-semibold'
                  : step > s.num
                  ? 'bg-[#ECFDF5] text-[#047857] font-semibold'
                  : 'text-[#7A8F84]'
              }`}
            >
              <span className="font-mono text-[11px]">0{s.num}</span>
              <span className="truncate">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      {submitError && (
        <div className="p-3.5 bg-[#F4F7F5] border border-[#111C17]/25 rounded-xl text-[#111C17] text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-6">
          <div>
            <label className="block font-mono text-[11px] font-semibold text-[#7A8F84] uppercase tracking-wider mb-2.5">
              Ticket Classification
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setTicketType('INC')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  ticketType === 'INC'
                    ? 'border-[#059669] bg-[#ECFDF5] shadow-[0_3px_0_#A7F3D0] text-[#111C17]'
                    : 'card-3d text-[#52645B]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-xs bg-[#047857] text-white font-mono text-[11px] font-semibold">
                      INC
                    </span>
                    <span className="font-display font-bold text-sm text-[#111C17]">Incident (Break / Fix)</span>
                  </div>
                  {ticketType === 'INC' && <CheckCircle2 className="w-4 h-4 text-[#059669]" />}
                </div>
                <p className="text-xs text-[#52645B] leading-relaxed">
                  Unplanned service disruption, production outage, latency spike, or network failure.
                </p>
                <div className="mt-2.5 font-mono text-[10px] text-[#047857] font-semibold">
                  Prefix: INC-2026-XXXX · Rapid 2–4h SLA
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTicketType('SER')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  ticketType === 'SER'
                    ? 'border-[#059669] bg-[#ECFDF5] shadow-[0_3px_0_#A7F3D0] text-[#111C17]'
                    : 'card-3d text-[#52645B]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-xs bg-[#059669] text-white font-mono text-[11px] font-semibold">
                      SER
                    </span>
                    <span className="font-display font-bold text-sm text-[#111C17]">Service Request</span>
                  </div>
                  {ticketType === 'SER' && <CheckCircle2 className="w-4 h-4 text-[#059669]" />}
                </div>
                <p className="text-xs text-[#52645B] leading-relaxed">
                  Planned provisioning, cloud VM rollout, access change, migration, or TLS setup.
                </p>
                <div className="mt-2.5 font-mono text-[10px] text-[#047857] font-semibold">
                  Prefix: SER-2026-XXXX · Standard 24h SLA
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111C17] mb-1.5">
              Ticket Summary / Title <span className="text-[#059669]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                ticketType === 'INC'
                  ? 'e.g. Production Redis Cluster failover stalled during peak traffic'
                  : 'e.g. Provision staging Kubernetes ingress controller with TLS'
              }
              className="w-full px-3.5 py-2.5 text-[13px] rounded-lg input-3d"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Target Host / IP / Cluster ARN
              </label>
              <input
                type="text"
                value={targetAsset}
                onChange={(e) => setTargetAsset(e.target.value)}
                placeholder="e.g. 10.20.14.88 / prod-db-replica-01"
                className="w-full px-3.5 py-2.5 rounded-lg input-3d font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Cloud Region / Datacenter Facility
              </label>
              <select
                value={datacenterRegion}
                onChange={(e) => setDatacenterRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="AWS ap-south-1 (Mumbai)">AWS ap-south-1 (Mumbai)</option>
                <option value="Azure Central India (Pune)">Azure Central India (Pune)</option>
                <option value="GCP asia-south1 (Delhi)">GCP asia-south1 (Delhi)</option>
                <option value="Equinix Tier-3 Datacenter (Mumbai)">Equinix Tier-3 Datacenter (Mumbai)</option>
                <option value="Netmagic Datacenter (Bangalore)">Netmagic Datacenter (Bangalore)</option>
                <option value="Hybrid On-Premise Rack">Hybrid On-Premise Rack</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Infrastructure Domain
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                <option value="Network & Firewall">Network & Firewall</option>
                <option value="Security & Compliance">Security & Compliance</option>
                <option value="Hardware & Servers">Hardware & Servers</option>
                <option value="Software & DevOps">Software & DevOps</option>
                <option value="Datacenter & Storage">Datacenter & Storage</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Component Subcategory
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. BGP Routing, Docker Ingress, TLS Handshake"
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4ECE7] flex justify-end">
            <button
              type="button"
              disabled={!title.trim()}
              onClick={() => setStep(2)}
              className="px-5 py-2.5 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>Next: Diagnostic Scope</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Execution Environment
              </label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="Azure Cloud">Azure Cloud (Enterprise Tenant)</option>
                <option value="AWS Enterprise">AWS Enterprise (Multi-Account Org)</option>
                <option value="Google Cloud (GCP)">Google Cloud (GCP)</option>
                <option value="On-Premises Datacenter">On-Premises Datacenter</option>
                <option value="Hybrid Multi-Cloud">Hybrid Multi-Cloud</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Target Specialist Group
              </label>
              <select
                value={assignmentGroup}
                onChange={(e) => setAssignmentGroup(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="Cloud Operations">Cloud Operations & SRE</option>
                <option value="Network Infrastructure">Network Infrastructure & BGP</option>
                <option value="Cyber Security SOC">Cyber Security & Firewall Team</option>
                <option value="Datacenter Hardware">Datacenter Hardware & Field Tech</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111C17] mb-1.5">
              Concise Problem Statement <span className="text-[#059669]">*</span>
            </label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="e.g. Ingress gateway dropping 30% of incoming TCP packets on Port 443"
              className="w-full px-3.5 py-2.5 text-[13px] rounded-lg input-3d"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111C17] mb-1.5">
              Diagnostic Trace, Error Codes & Repro Steps
            </label>
            <textarea
              rows={5}
              value={detailedDescription}
              onChange={(e) => setDetailedDescription(e.target.value)}
              placeholder="Paste stack traces, syslog lines, traceroute snippets, or error outputs..."
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg input-3d"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#111C17]">
              Reference Diagnostic Artifacts (pcap, syslog, topology)
            </label>
            <div className="flex gap-2 text-xs">
              <input
                type="text"
                value={simulatedFile}
                onChange={(e) => setSimulatedFile(e.target.value)}
                placeholder="e.g. gateway_error.log, tcpdump.pcap"
                className="flex-1 px-3.5 py-2 rounded-lg input-3d"
              />
              <button
                type="button"
                onClick={handleAddAttachment}
                className="px-4 py-2 btn-3d-white font-semibold rounded-lg shrink-0 cursor-pointer text-xs"
              >
                Attach
              </button>
            </div>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att) => (
                  <div key={att.id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#ECFDF5] border border-[#C6EBD9] rounded-lg text-xs font-mono text-[#065F46]">
                    <FileText className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{att.name}</span>
                    <button type="button" onClick={() => handleRemoveAttachment(att.id)} className="text-[#52645B] hover:text-[#111C17] cursor-pointer">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E4ECE7] flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2.5 btn-3d-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              disabled={!shortDescription.trim()}
              onClick={() => setStep(3)}
              className="px-5 py-2.5 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>Next: SLA & Escrow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Business Impact
              </label>
              <select
                value={impact}
                onChange={(e) => setImpact(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="ENTERPRISE">ENTERPRISE — Core Revenue / Data At Risk</option>
                <option value="HIGH">HIGH — Critical Branch / Cluster Offline</option>
                <option value="MEDIUM">MEDIUM — Single Workload Impaired</option>
                <option value="LOW">LOW — Non-blocking Minor Glitch</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Urgency Level
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-lg input-3d"
              >
                <option value="EMERGENCY">EMERGENCY — Complete Production Halt</option>
                <option value="HIGH">HIGH — Immediate Resolution Required</option>
                <option value="MEDIUM">MEDIUM — Standard Business SLA</option>
                <option value="LOW">LOW — Scheduled Maintenance Window</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#DCE5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-mono text-[10px] text-[#7A8F84] uppercase tracking-wider block">
                Calculated Priority Guarantee
              </span>
              <div className="flex items-center gap-2.5 mt-1">
                <span className="font-display font-bold text-sm text-[#111C17]">
                  {ticketType === 'INC' ? 'Incident Severity' : 'Service Priority'}
                </span>
                <PriorityBadge priority={priority} />
              </div>
            </div>
            <div className="sm:text-right">
              <span className="font-semibold text-[#047857] block">{getSlaHours()}</span>
              <span className="text-[11px] text-[#52645B] font-mono">15m initial response lock</span>
            </div>
          </div>

          {/* 3D Emerald Escrow Vault Panel */}
          <div className="p-5 rounded-xl panel-3d-green text-white space-y-2 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-100 shrink-0" />
                <span className="font-display font-bold text-sm">Escrow Vault Hold Estimate</span>
              </div>
              <span className="font-mono text-xl font-semibold text-white tabular-nums">
                ₹{estimatedCost.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[11px] text-emerald-50/90 leading-relaxed">
              Funds remain protected inside the TechRescue Enterprise Escrow Vault and are disbursed only after you confirm resolution inside the ticket workspace.
            </p>
          </div>

          <label className="p-3.5 bg-[#F4F7F5] rounded-lg border border-[#DCE5DF] text-xs flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 rounded cursor-pointer accent-[#059669]"
            />
            <span className="text-[#52645B] leading-relaxed">
              I authorize initiating dispatch for <strong className="text-[#111C17]">{ticketType} — {title || 'Ticket'}</strong> under Enterprise SLA Terms and Escrow Protection.
            </span>
          </label>

          <div className="pt-4 border-t border-[#E4ECE7] flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2.5 btn-3d-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting || !termsAccepted}
              onClick={handleFinalSubmit}
              className="px-6 py-2.5 btn-3d-green rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Committing to Database...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Submit {ticketType} & Lock Escrow</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
