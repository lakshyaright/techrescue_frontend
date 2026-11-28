import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../common/BrandMark';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-[#52645B] text-xs border-t border-[#DCE5DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand info */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandMark size="sm" variant="emerald" />
              <span className="font-display font-bold text-lg tracking-tight text-[#111C17]">
                Tech<span className="text-[#059669]">Rescue</span>
              </span>
            </div>
            <p className="text-[#52645B] text-xs leading-relaxed max-w-xs">
              Enterprise infrastructure support marketplace uniting senior remote architects with certified on-site field engineers under escrow-protected SLAs.
            </p>
            <div className="flex items-center gap-2 text-[#047857] text-[11px] font-mono">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
              <span>ISO 27001 · SOC 2 Type II Aligned</span>
            </div>
          </div>

          {/* Platform capabilities */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[10px] text-[#7A8F84] uppercase tracking-[0.16em] mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/features" className="hover:text-[#047857] transition-colors">Cloud & Kubernetes SRE</Link></li>
              <li><Link to="/features" className="hover:text-[#047857] transition-colors">Core Switching & SD-WAN</Link></li>
              <li><Link to="/features" className="hover:text-[#047857] transition-colors">Cybersecurity Incident Triage</Link></li>
              <li><Link to="/features" className="hover:text-[#047857] transition-colors">Datacenter Hardware Dispatch</Link></li>
              <li><Link to="/features" className="hover:text-[#047857] transition-colors">Escrow & SLA Governance</Link></li>
            </ul>
          </div>

          {/* Platform links */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] text-[#7A8F84] uppercase tracking-[0.16em] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/about" className="hover:text-[#047857] transition-colors">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#047857] transition-colors">Architecture</Link></li>
              <li><Link to="/pricing" className="hover:text-[#047857] transition-colors">Enterprise Pricing</Link></li>
              <li><Link to="/testimonials" className="hover:text-[#047857] transition-colors">Case Outcomes</Link></li>
              <li><Link to="/auth/login" className="hover:text-[#047857] transition-colors">Console Sign In</Link></li>
              <li><Link to="/auth/signup" className="hover:text-[#047857] transition-colors">Join Network</Link></li>
            </ul>
          </div>

          {/* Operations Center */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[10px] text-[#7A8F84] uppercase tracking-[0.16em] mb-4">
              Operations Center
            </h4>
            <div className="space-y-2.5 text-[#52645B]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                <span>Cyber City HQ, Gurgaon & Mumbai DC Hub, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span className="font-mono tabular-nums">+91 11 4500 9000 (24×7 NOC)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span>support@techrescue.io</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E7EFEA] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#7A8F84]">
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
