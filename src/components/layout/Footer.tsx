import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../common/BrandMark';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0C1017] text-slate-400 text-xs border-t border-[#1C2433]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand info */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <BrandMark size="sm" variant="cobalt" />
              <span className="font-display font-bold text-base tracking-tight">TechRescue</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-xs">
              Enterprise infrastructure support marketplace uniting senior remote architects with certified on-site field engineers under contractual SLAs.
            </p>
            <div className="flex items-center gap-2 text-slate-300 text-[11px] font-mono">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>ISO 27001 · SOC 2 Type II Aligned</span>
            </div>
          </div>

          {/* Platform capabilities */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[10px] text-slate-500 uppercase tracking-[0.16em] mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/features" className="hover:text-white transition-colors">Cloud & Kubernetes SRE</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Core Switching & SD-WAN</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Cybersecurity Incident Triage</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Datacenter Hardware Dispatch</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Escrow & SLA Governance</Link></li>
            </ul>
          </div>

          {/* Quick links */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] text-slate-500 uppercase tracking-[0.16em] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">Architecture</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Enterprise Pricing</Link></li>
              <li><Link to="/testimonials" className="hover:text-white transition-colors">Case Outcomes</Link></li>
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Console Sign In</Link></li>
              <li><Link to="/auth/signup" className="hover:text-white transition-colors">Join Network</Link></li>
            </ul>
          </div>

          {/* Global Operations */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[10px] text-slate-500 uppercase tracking-[0.16em] mb-4">
              Operations Center
            </h4>
            <div className="space-y-2.5 text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#60A5FA] shrink-0 mt-0.5" />
                <span>Cyber City HQ, Gurgaon & Mumbai DC Hub, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span className="font-mono tabular-nums">+91 11 4500 9000 (24×7 NOC)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span>support@techrescue.io</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1C2433] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} TechRescue Enterprise Marketplace Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Whitepaper</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
