import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { BrandMark } from '../common/BrandMark';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Activity,
  Users,
  Wrench,
  MessageSquare,
  CreditCard,
  UserCheck,
  Briefcase,
  TrendingUp,
  MapPin,
  ShieldCheck,
  FileText,
  Settings,
  Layers,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { role } = useAuth();
  const { tickets, messages } = useData();

  const openTicketsCount = tickets.filter(t => t.status === 'OPEN').length;
  const activeTicketsCount = tickets.filter(t => ['IN_PROGRESS', 'ON_SITE', 'TRAVELING', 'ASSIGNED'].includes(t.status)).length;

  const getNavLinks = () => {
    switch (role) {
      case 'CLIENT':
        return [
          { to: '/client/dashboard', label: 'Command Overview', icon: LayoutDashboard },
          { to: '/client/raise-query', label: 'Raise Query', icon: PlusCircle, highlight: true },
          { to: '/client/history', label: 'Query History', icon: History, count: tickets.length },
          { to: '/client/activity', label: 'Activity Feed', icon: Activity },
          { to: '/client/experts', label: 'Remote Experts', icon: Users },
          { to: '/client/engineers', label: 'Field Engineers', icon: Wrench },
          { to: '/client/messages', label: 'Messages', icon: MessageSquare, count: messages.length },
          { to: '/client/payments', label: 'Escrow & Billing', icon: CreditCard },
          { to: '/client/profile', label: 'Organization', icon: UserCheck }
        ];
      case 'EXPERT':
        return [
          { to: '/expert/dashboard', label: 'Expert Workbench', icon: LayoutDashboard },
          { to: '/expert/jobs', label: 'Incident Queue', icon: Briefcase, count: openTicketsCount },
          { to: '/expert/messages', label: 'Client Comms', icon: MessageSquare, count: messages.length },
          { to: '/expert/earnings', label: 'Earnings & Payouts', icon: TrendingUp },
          { to: '/expert/profile', label: 'Specialist Profile', icon: UserCheck }
        ];
      case 'ENGINEER':
        return [
          { to: '/engineer/dashboard', label: 'Dispatch Console', icon: LayoutDashboard },
          { to: '/engineer/jobs', label: 'Field Missions', icon: Wrench, count: activeTicketsCount },
          { to: '/engineer/map', label: 'Site Proximity', icon: MapPin },
          { to: '/engineer/messages', label: 'Direct Messages', icon: MessageSquare },
          { to: '/engineer/earnings', label: 'Disbursements', icon: TrendingUp },
          { to: '/engineer/profile', label: 'Field Profile', icon: UserCheck }
        ];
      case 'ADMIN':
        return [
          { to: '/admin/dashboard', label: 'Operations Center', icon: LayoutDashboard },
          { to: '/admin/users', label: 'User Directory', icon: Users },
          { to: '/admin/queries', label: 'All Incidents', icon: Layers, count: tickets.length },
          { to: '/admin/payments', label: 'Escrow Ledger', icon: CreditCard },
          { to: '/admin/reports', label: 'Analytics & SLA', icon: TrendingUp },
          { to: '/admin/audit', label: 'Audit Trail', icon: FileText },
          { to: '/admin/settings', label: 'System Settings', icon: Settings }
        ];
    }
  };

  const links = getNavLinks();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#111C17]/30 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Clean Sculpted White 3D Sidebar (No heavy black block) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white text-[#111C17] flex flex-col border-r border-[#DCE5DF] shadow-[4px_0_24px_-12px_rgba(17,28,23,0.08)] transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Lockup */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E7EFEA]">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandMark size="sm" variant="emerald" />
            <div className="leading-none">
              <span className="font-display font-bold text-[#111C17] tracking-tight text-[16px] block">
                Tech<span className="text-[#059669]">Rescue</span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52645B] block mt-1">
                {role.toLowerCase()} console
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-[#52645B] hover:text-[#111C17] rounded-md hover:bg-[#F4F7F5]"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Label */}
        <div className="px-5 pt-5 pb-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A8F84]">
            Workspace
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                    isActive
                      ? 'btn-3d-green text-white font-semibold'
                      : 'text-[#52645B] hover:text-[#047857] hover:bg-[#ECFDF5]/70'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-white'
                            : link.highlight
                            ? 'text-[#059669]'
                            : 'text-[#7A8F84] group-hover:text-[#059669]'
                        }`}
                      />
                      <span className="truncate">{link.label}</span>
                    </div>
                    {typeof link.count === 'number' && link.count > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-emerald-100' : 'text-[#7A8F84]'
                        }`}
                      >
                        {link.count}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Soft Mint 3D SLA Guarantee Card */}
        <div className="p-3.5 border-t border-[#E7EFEA]">
          <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#C6EBD9] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
            <div className="flex items-center gap-2 text-[#047857] text-xs font-semibold mb-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Enterprise SLA Active</span>
            </div>
            <p className="font-mono text-[10px] text-[#3B6B56] leading-relaxed">
              15m P1 Triage · Escrow Protected
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
