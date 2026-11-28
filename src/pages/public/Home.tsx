import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import heroNocImg from '../../assets/images/hero_noc_operations_1795885407059.jpg';
import fieldEngineerImg from '../../assets/images/capability_field_engineer_1795885410233.jpg';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cloud,
  Network,
  ShieldCheck
} from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { users, isAuthenticated, role } = useAuth();
  const { tickets } = useData();

  const liveExpertsCount = users.filter((u) => u.role === 'EXPERT').length;
  const liveEngineersCount = users.filter((u) => u.role === 'ENGINEER').length;
  const liveActiveTickets = tickets.filter((t) =>
    ['OPEN', 'ASSIGNED', 'TRAVELING', 'ON_SITE', 'IN_PROGRESS'].includes(t.status)
  );
  const latestTicket = liveActiveTickets[0] || tickets[0] || null;

  const handleLaunchClient = () => {
    navigate(isAuthenticated && role === 'CLIENT' ? '/client/raise-query' : '/auth/login');
  };

  const handleExploreExperts = () => {
    navigate(isAuthenticated ? '/client/experts' : '/auth/login');
  };

  return (
    <div className="bg-[#F4F7F5] text-[#111C17]">
      {/* Architectural Hero */}
      <section className="relative bg-white border-b border-[#DCE5DF] bg-arch-grid overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="flex items-center gap-3">
                <span className="w-6 h-[2px] bg-[#059669]" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#047857]">
                  Enterprise Infrastructure Dispatch
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#111C17] leading-[1.06] text-balance">
                Mission-critical IT, <span className="text-[#059669]">rescued</span> without Tier-1 delay.
              </h1>

              <p className="text-[15px] sm:text-base text-[#52645B] leading-relaxed max-w-xl">
                When cloud ingress flaps, BGP routes drop, or core switches fail inside a datacenter cage, TechRescue connects your team directly to vetted L3 architects and certified on-site field engineers under escrow-backed SLAs.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  onClick={handleLaunchClient}
                  className="inline-flex items-center gap-2 px-5 py-3 text-[13px] font-semibold rounded-lg btn-3d-green cursor-pointer"
                >
                  <span>Raise Incident Ticket</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleExploreExperts}
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-[13px] font-semibold rounded-lg btn-3d-white cursor-pointer"
                >
                  <span>Explore Specialist Roster</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#059669]" />
                </button>
              </div>

              <div className="pt-4 border-t border-[#E4ECE7] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#52645B]">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Escrow-protected billing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Live SLA governance</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Atomic ticket locking</span>
                </div>
              </div>
            </div>

            {/* Right Framed NOC Showcase (Strictly Live DB Telemetry) */}
            <div className="lg:col-span-6">
              <div className="rounded-xl frame-3d bg-white overflow-hidden">
                <div className="relative aspect-[16/10] w-full bg-[#064E3B] overflow-hidden">
                  <img
                    src={heroNocImg}
                    alt="Enterprise Network Operations Center overseeing global datacenter infrastructure"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-90"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/90 via-[#065F46]/35 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-white">
                    <span className="bg-[#064E3B]/80 backdrop-blur-xs border border-white/20 px-2.5 py-1 rounded-md uppercase tracking-wider">
                      NOC Live Dispatch
                    </span>
                    <span className="bg-[#064E3B]/80 backdrop-blur-xs border border-white/20 px-2.5 py-1 rounded-md text-emerald-100 tabular-nums">
                      {latestTicket ? latestTicket.ticketNumber : 'PostgreSQL Live'}
                    </span>
                  </div>
                </div>

                {/* Live Database Summary Readout */}
                <div className="p-5 sm:p-6 bg-white space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
                        {latestTicket ? 'Latest Live Incident' : 'Platform Dispatch Status'}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#111C17] mt-0.5">
                        {latestTicket ? latestTicket.title : 'Ready for Enterprise Incident Intake'}
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] px-2 py-0.5 rounded-xs shrink-0">
                      {latestTicket ? latestTicket.priority : 'LIVE DB'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#E4ECE7] border-y border-[#E4ECE7] py-3 text-xs">
                    <div className="pr-3">
                      <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">Active Tickets</span>
                      <span className="font-mono text-[#111C17] font-semibold block mt-0.5 tabular-nums">
                        {liveActiveTickets.length}
                      </span>
                    </div>
                    <div className="px-3">
                      <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">DB Experts</span>
                      <span className="font-mono text-[#111C17] font-semibold block mt-0.5 tabular-nums">
                        {liveExpertsCount}
                      </span>
                    </div>
                    <div className="pl-3">
                      <span className="font-mono text-[10px] uppercase text-[#7A8F84] block">DB Engineers</span>
                      <span className="font-mono text-[#047857] font-semibold block mt-0.5 tabular-nums">
                        {liveEngineersCount}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <span className="text-[#52645B] font-mono text-[11px]">
                      {latestTicket ? `Status: ${latestTicket.status}` : 'Connected to PostgreSQL ledger'}
                    </span>
                    <button
                      onClick={() => navigate(isAuthenticated ? '/expert/jobs' : '/auth/login')}
                      className="text-xs font-semibold text-[#059669] hover:text-[#047857] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Open Queue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tactile 3D Emerald Proof Strip (Replaces heavy black band) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="panel-3d-green bg-arch-grid-green rounded-xl text-white">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/15">
            <div className="p-6 sm:p-8 space-y-1">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                15 min
              </span>
              <p className="font-mono text-[11px] text-emerald-100 uppercase tracking-[0.12em]">
                Median P1 Initial Triage
              </p>
            </div>
            <div className="p-6 sm:p-8 space-y-1">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                1,240+
              </span>
              <p className="font-mono text-[11px] text-emerald-100 uppercase tracking-[0.12em]">
                Vetted Field Engineers
              </p>
            </div>
            <div className="p-6 sm:p-8 space-y-1">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                99.4%
              </span>
              <p className="font-mono text-[11px] text-emerald-100 uppercase tracking-[0.12em]">
                First-Contact Resolution
              </p>
            </div>
            <div className="p-6 sm:p-8 space-y-1">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums block">
                ₹25.4L+
              </span>
              <p className="font-mono text-[11px] text-emerald-100 uppercase tracking-[0.12em]">
                Escrow Disbursed Safely
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric 3D Bento Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#059669] font-semibold block">
              Infrastructure Domains
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111C17] tracking-tight text-balance">
              Remote cloud precision paired with physical rack execution.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#52645B] max-w-sm">
            Every engagement runs on verified specialist credentials, documented work logs, and milestone-locked escrow.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Documentary 3D Card (7 cols) */}
          <div className="lg:col-span-7 relative rounded-xl frame-3d bg-[#064E3B] overflow-hidden min-h-[380px] flex flex-col justify-end group">
            <img
              src={fieldEngineerImg}
              alt="Field network engineer calibrating fiber-optic cables inside an enterprise datacenter rack"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#064E3B] via-[#065F46]/65 to-transparent"
              aria-hidden="true"
            />
            <div className="relative p-6 sm:p-8 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-200">
                  01 · Field Engineering Dispatch
                </span>
                <span className="font-mono text-[11px] text-emerald-100 tabular-nums">
                  On-site ETA: 45–90 mins
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-tight">
                Datacenter Hardware & Fiber Dispatch
              </h3>
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed max-w-xl">
                Certified smart-hands technicians stationed across Mumbai, Gurgaon, Bangalore, and Hyderabad for physical OTDR fiber testing, SAN controller swaps, switch replacements, and structured cabling.
              </p>
            </div>
          </div>

          {/* Right Stacked Tactile 3D Cards (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex-1 p-6 sm:p-7 rounded-xl card-3d flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A8F84]">
                    02 · Cloud & SRE
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#C6EBD9] flex items-center justify-center text-[#059669]">
                    <Cloud className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-display text-xl font-bold text-[#111C17]">
                  Multi-Cloud & Kubernetes Recovery
                </h3>
                <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                  Azure ExpressRoute troubleshooting, AWS Direct Connect peering, EKS/AKS ingress failures, Terraform state repair, and emergency IAM containment.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E4ECE7] flex items-center justify-between text-xs">
                <span className="font-mono text-[#7A8F84]">Median response</span>
                <span className="font-mono font-semibold text-[#047857] tabular-nums">12 mins</span>
              </div>
            </div>

            <div className="flex-1 p-6 sm:p-7 rounded-xl card-3d flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A8F84]">
                    03 · Core Networking
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#C6EBD9] flex items-center justify-center text-[#059669]">
                    <Network className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-display text-xl font-bold text-[#111C17]">
                  Switching, BGP & Firewall Architecture
                </h3>
                <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                  Cisco Catalyst stack recovery, Fortinet SD-WAN failover diagnostics, Palo Alto policy audits, and zero-downtime route convergence.
                </p>
              </div>
              <div className="pt-3 border-t border-[#E4ECE7] flex items-center justify-between text-xs">
                <span className="font-mono text-[#7A8F84]">Median response</span>
                <span className="font-mono font-semibold text-[#047857] tabular-nums">14 mins</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-22">
        <div className="mb-8 space-y-2 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#059669] font-semibold block">
            Operational Comparison
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111C17] tracking-tight">
            Direct specialist dispatch versus legacy MSP queues.
          </h2>
        </div>

        <div className="card-3d-static rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-[13px]">
              <thead className="bg-[#F4F7F5] border-b border-[#DCE5DF] font-mono text-[11px] text-[#52645B] uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6 font-medium">Operational Capability</th>
                  <th className="py-4 px-6 font-medium text-[#7A8F84]">Traditional IT MSPs</th>
                  <th className="py-4 px-6 font-semibold text-[#047857] bg-[#ECFDF5]/70">TechRescue Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EFEA]">
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#111C17]">Senior Architect Access</td>
                  <td className="py-4 px-6 text-[#52645B]">Tier-1 script escalation (2–4 hr delay)</td>
                  <td className="py-4 px-6 font-medium text-[#111C17] bg-[#ECFDF5]/35">
                    Direct match with vetted L3, CCIE, and Cloud SREs
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#111C17]">On-Site Field Dispatch</td>
                  <td className="py-4 px-6 text-[#52645B]">Next-business-day or unverified third party</td>
                  <td className="py-4 px-6 font-medium text-[#111C17] bg-[#ECFDF5]/35">
                    Proximity-matched local engineer with status checkpoints
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#111C17]">Commercial & Escrow Model</td>
                  <td className="py-4 px-6 text-[#52645B]">Multi-year retainers and upfront lock-ins</td>
                  <td className="py-4 px-6 font-medium text-[#111C17] bg-[#ECFDF5]/35">
                    Pay-per-resolution escrow released only on client sign-off
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-[#111C17]">Concurrency & Governance</td>
                  <td className="py-4 px-6 text-[#52645B]">Fragmented email threads and duplicate work</td>
                  <td className="py-4 px-6 font-medium text-[#111C17] bg-[#ECFDF5]/35">
                    Atomic ticket locking with shared live work logs
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3-Step Precision Lifecycle */}
      <section className="bg-white border-y border-[#DCE5DF] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#059669] font-semibold block">
              Execution Protocol
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111C17] tracking-tight">
              Three controlled steps from outage to verified closure.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 sm:p-7 rounded-xl card-3d space-y-3">
              <span className="font-mono text-xs font-semibold text-[#059669] block">STEP 01</span>
              <h3 className="font-display text-lg font-bold text-[#111C17]">Structured INC / SER Intake</h3>
              <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                Classify break-fix incidents or service requests, attach diagnostic traces, calculate deterministic SLA deadlines, and hold funds securely in escrow.
              </p>
            </div>

            <div className="p-6 sm:p-7 rounded-xl card-3d space-y-3">
              <span className="font-mono text-xs font-semibold text-[#059669] block">STEP 02</span>
              <h3 className="font-display text-lg font-bold text-[#111C17]">Atomic Specialist Claim</h3>
              <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                A certified remote architect or regional field engineer claims the ticket with database-level locking—preventing collisions and establishing immediate ownership.
              </p>
            </div>

            <div className="p-6 sm:p-7 rounded-xl card-3d space-y-3">
              <span className="font-mono text-xs font-semibold text-[#059669] block">STEP 03</span>
              <h3 className="font-display text-lg font-bold text-[#111C17]">Verify & Release Escrow</h3>
              <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                Track real-time client and engineer work logs, validate production stability, and release escrow disbursement only after complete resolution sign-off.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tactile 3D Emerald Conversion Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-xl panel-3d-green bg-arch-grid-green text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>24×7 Enterprise Incident Desk</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Active outage or planned datacenter cutover?
            </h2>
            <p className="text-emerald-50/90 text-sm leading-relaxed">
              Submit an INC or SER ticket in under two minutes and engage vetted specialists across cloud tenants and metro datacenter hubs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={handleLaunchClient}
              className="px-6 py-3 btn-3d-white text-[#047857] text-[13px] font-semibold rounded-lg whitespace-nowrap text-center cursor-pointer"
            >
              Raise Incident as Client
            </button>
            <button
              onClick={() => navigate(isAuthenticated && role === 'EXPERT' ? '/expert/dashboard' : '/auth/login')}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap text-center cursor-pointer"
            >
              Enter Specialist Console
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
