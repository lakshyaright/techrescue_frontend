import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import heroNocImg from '../../assets/images/hero_noc_operations_1795885407059.jpg';
import fieldEngineerImg from '../../assets/images/capability_field_engineer_1795885410233.jpg';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cloud,
  Network,
  Server,
  ShieldCheck
} from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { switchRole } = useAuth();

  const handleLaunchClient = () => {
    switchRole('CLIENT');
    navigate('/client/raise-query');
  };

  const handleExploreExperts = () => {
    switchRole('CLIENT');
    navigate('/client/experts');
  };

  return (
    <div className="bg-[#F5F6F8] text-[#0F172A]">
      {/* Architectural Editorial Hero */}
      <section className="relative bg-white border-b border-[#E2E5EB] bg-arch-grid overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="flex items-center gap-3">
                <span className="w-6 h-[2px] bg-[#1E40AF]" aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#1E40AF]">
                  Enterprise Infrastructure Dispatch
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#0F172A] leading-[1.06] text-balance">
                Mission-critical IT, resolved without Tier-1 delay.
              </h1>

              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                When cloud ingress flaps, BGP routes drop, or core switches fail inside a datacenter cage, TechRescue connects your team directly to vetted L3 architects and certified on-site field engineers under escrow-backed SLAs.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  onClick={handleLaunchClient}
                  className="inline-flex items-center gap-2 px-5 py-3 text-[13px] font-semibold text-white bg-[#1E40AF] rounded-md hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                >
                  <span>Raise Incident Ticket</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleExploreExperts}
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-[13px] font-semibold text-[#0F172A] bg-white border border-[#D4D9E2] rounded-md hover:border-[#0F172A] transition-colors cursor-pointer"
                >
                  <span>Explore Specialist Roster</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>

              {/* Clean unboxed operational assurances */}
              <div className="pt-4 border-t border-[#E2E5EB] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  <span>Escrow-protected billing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  <span>15m median P1 triage</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  <span>Atomic ticket locking</span>
                </div>
              </div>
            </div>

            {/* Right Framed NOC Showcase + Live Incident Telemetry Overlay */}
            <div className="lg:col-span-6">
              <div className="rounded-lg border border-[#D4D9E2] bg-[#0C1017] overflow-hidden shadow-lg">
                {/* Editorial Photograph Container */}
                <div className="relative aspect-[16/10] w-full bg-[#0C1017] overflow-hidden">
                  <img
                    src={heroNocImg}
                    alt="Enterprise Network Operations Center overseeing global datacenter infrastructure"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-90"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0C1017] via-[#0C1017]/40 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-slate-200">
                    <span className="bg-[#0C1017]/80 backdrop-blur-xs border border-white/10 px-2.5 py-1 rounded-xs uppercase tracking-wider">
                      NOC Live Dispatch
                    </span>
                    <span className="bg-[#0C1017]/80 backdrop-blur-xs border border-white/10 px-2.5 py-1 rounded-xs text-slate-300 tabular-nums">
                      INC-20261008-0001
                    </span>
                  </div>
                </div>

                {/* Crisp Dark Operational Readout */}
                <div className="p-5 sm:p-6 bg-[#0C1017] text-white space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
                        Active Incident
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-semibold text-white mt-0.5">
                        Azure ExpressRoute Peering Packet Drop
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-amber-400 shrink-0">
                      P1 · HIGH
                    </span>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#1C2433] border-y border-[#1C2433] py-3 text-xs">
                    <div className="pr-3">
                      <span className="font-mono text-[10px] uppercase text-slate-500 block">SLA Window</span>
                      <span className="font-mono text-slate-100 font-medium block mt-0.5 tabular-nums">
                        1h 45m left
                      </span>
                    </div>
                    <div className="px-3">
                      <span className="font-mono text-[10px] uppercase text-slate-500 block">Architect</span>
                      <span className="text-slate-100 font-medium block mt-0.5 truncate">
                        Rahul Sharma
                      </span>
                    </div>
                    <div className="pl-3">
                      <span className="font-mono text-[10px] uppercase text-slate-500 block">Escrow Vault</span>
                      <span className="font-mono text-emerald-400 font-medium block mt-0.5 tabular-nums">
                        ₹4,500.00
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <span className="text-slate-400 font-mono text-[11px]">
                      State: Remote BGP Diagnostics Active
                    </span>
                    <button
                      onClick={() => {
                        switchRole('EXPERT');
                        navigate('/expert/jobs');
                      }}
                      className="text-xs font-semibold text-[#93C5FD] hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Inspect Expert Queue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quantitative Proof Strip — Unified Obsidian Hairline Grid */}
      <section className="bg-[#0C1017] text-white border-b border-[#1C2433]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#1C2433]">
            <div className="py-8 sm:py-10 lg:pr-8 space-y-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                15 min
              </span>
              <p className="font-mono text-[11px] text-slate-400 uppercase tracking-[0.12em]">
                Median P1 Initial Triage
              </p>
            </div>
            <div className="py-8 sm:py-10 lg:px-8 space-y-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                1,240+
              </span>
              <p className="font-mono text-[11px] text-slate-400 uppercase tracking-[0.12em]">
                Vetted Field Engineers
              </p>
            </div>
            <div className="py-8 sm:py-10 lg:px-8 space-y-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                99.4%
              </span>
              <p className="font-mono text-[11px] text-slate-400 uppercase tracking-[0.12em]">
                First-Contact Resolution
              </p>
            </div>
            <div className="py-8 sm:py-10 lg:pl-8 space-y-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-emerald-400 tabular-nums block">
                ₹25.4L+
              </span>
              <p className="font-mono text-[11px] text-slate-400 uppercase tracking-[0.12em]">
                Escrow Disbursed Safely
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Capabilities Bento Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] font-medium block">
              Infrastructure Domains
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight text-balance">
              Remote cloud precision paired with physical rack execution.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-sm">
            Every engagement runs on verified specialist credentials, documented work logs, and milestone-locked escrow.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Visual Documentary Bento Card (7 cols) */}
          <div className="lg:col-span-7 relative rounded-lg border border-[#E2E5EB] bg-[#0C1017] overflow-hidden min-h-[380px] flex flex-col justify-end group">
            <img
              src={fieldEngineerImg}
              alt="Field network engineer calibrating fiber-optic cables inside an enterprise datacenter rack"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0C1017] via-[#0C1017]/65 to-transparent"
              aria-hidden="true"
            />
            <div className="relative p-6 sm:p-8 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#93C5FD]">
                  01 · Field Engineering Dispatch
                </span>
                <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                  On-site ETA: 45–90 mins
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-tight">
                Datacenter Hardware & Fiber Dispatch
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                Certified smart-hands technicians stationed across Mumbai, Gurgaon, Bangalore, and Hyderabad for physical OTDR fiber testing, SAN controller swaps, switch replacements, and structured cabling.
              </p>
            </div>
          </div>

          {/* Right Stacked Editorial Domain Cards (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex-1 p-6 sm:p-7 rounded-lg border border-[#E2E5EB] bg-white flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                    02 · Cloud & SRE
                  </span>
                  <Cloud className="w-4 h-4 text-[#1E40AF]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  Multi-Cloud & Kubernetes Recovery
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Azure ExpressRoute troubleshooting, AWS Direct Connect peering, EKS/AKS ingress failures, Terraform state repair, and emergency IAM containment.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E2E5EB] flex items-center justify-between text-xs">
                <span className="font-mono text-slate-500">Median response</span>
                <span className="font-mono font-semibold text-[#1E40AF] tabular-nums">12 mins</span>
              </div>
            </div>

            <div className="flex-1 p-6 sm:p-7 rounded-lg border border-[#E2E5EB] bg-white flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                    03 · Core Networking
                  </span>
                  <Network className="w-4 h-4 text-[#1E40AF]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  Switching, BGP & Firewall Architecture
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Cisco Catalyst stack recovery, Fortinet SD-WAN failover diagnostics, Palo Alto policy audits, and zero-downtime route convergence.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E2E5EB] flex items-center justify-between text-xs">
                <span className="font-mono text-slate-500">Median response</span>
                <span className="font-mono font-semibold text-[#1E40AF] tabular-nums">14 mins</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="mb-8 space-y-2 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] font-medium block">
            Operational Comparison
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Direct specialist dispatch versus legacy MSP queues.
          </h2>
        </div>

        <div className="border border-[#E2E5EB] rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-[13px]">
              <thead className="bg-[#F9FAFB] border-b border-[#E2E5EB] font-mono text-[11px] text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6 font-medium">Operational Capability</th>
                  <th className="py-4 px-6 font-medium text-slate-400">Traditional IT MSPs</th>
                  <th className="py-4 px-6 font-semibold text-[#1E40AF] bg-[#EFF6FF]/50">TechRescue Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5EB]">
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#0F172A]">Senior Architect Access</td>
                  <td className="py-4 px-6 text-slate-500">Tier-1 script escalation (2–4 hr delay)</td>
                  <td className="py-4 px-6 font-medium text-[#0F172A] bg-[#EFF6FF]/25">
                    Direct match with vetted L3, CCIE, and Cloud SREs
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#0F172A]">On-Site Field Dispatch</td>
                  <td className="py-4 px-6 text-slate-500">Next-business-day or unverified third party</td>
                  <td className="py-4 px-6 font-medium text-[#0F172A] bg-[#EFF6FF]/25">
                    Proximity-matched local engineer with status checkpoints
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#0F172A]">Commercial & Escrow Model</td>
                  <td className="py-4 px-6 text-slate-500">Multi-year retainers and upfront lock-ins</td>
                  <td className="py-4 px-6 font-medium text-[#0F172A] bg-[#EFF6FF]/25">
                    Pay-per-resolution escrow released only on client sign-off
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#0F172A]">Concurrency & Governance</td>
                  <td className="py-4 px-6 text-slate-500">Fragmented email threads and duplicate work</td>
                  <td className="py-4 px-6 font-medium text-[#0F172A] bg-[#EFF6FF]/25">
                    Atomic ticket locking with shared live work logs
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3-Step Precision Lifecycle */}
      <section className="bg-white border-y border-[#E2E5EB] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] font-medium block">
              Execution Protocol
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Three controlled steps from outage to verified closure.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E2E5EB] rounded-lg divide-y md:divide-y-0 md:divide-x divide-[#E2E5EB] bg-[#F9FAFB]/50">
            <div className="p-6 sm:p-8 space-y-3">
              <span className="font-mono text-xs font-semibold text-[#1E40AF] block">STEP 01</span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">Structured INC / SER Intake</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                Classify break-fix incidents or service requests, attach diagnostic traces, calculate deterministic SLA deadlines, and hold funds securely in escrow.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-3">
              <span className="font-mono text-xs font-semibold text-[#1E40AF] block">STEP 02</span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">Atomic Specialist Claim</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                A certified remote architect or regional field engineer claims the ticket with database-level locking—preventing collisions and establishing immediate ownership.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-3">
              <span className="font-mono text-xs font-semibold text-[#1E40AF] block">STEP 03</span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">Verify & Release Escrow</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                Track real-time client and engineer work logs, validate production stability, and release escrow disbursement only after complete resolution sign-off.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Restrained Obsidian Conversion Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-lg bg-[#0C1017] bg-arch-grid-dark border border-[#1C2433] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#93C5FD]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>24×7 Enterprise Incident Desk</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Active outage or planned datacenter cutover?
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Submit an INC or SER ticket in under two minutes and engage vetted specialists across cloud tenants and metro datacenter hubs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={handleLaunchClient}
              className="px-6 py-3 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap text-center cursor-pointer"
            >
              Raise Incident as Client
            </button>
            <button
              onClick={() => {
                switchRole('EXPERT');
                navigate('/expert/dashboard');
              }}
              className="px-6 py-3 bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/15 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap text-center cursor-pointer"
            >
              Enter Specialist Console
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
