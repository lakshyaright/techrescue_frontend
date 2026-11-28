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
          className="fixed inset-0 bg-[#0C1017]/60 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0C1017] text-slate-300 flex flex-col border-r border-[#1C2433] transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Workspace Brand Lockup */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1C2433]">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandMark size="sm" variant="cobalt" />
            <div className="leading-none">
              <span className="font-display font-bold text-white tracking-tight text-[15px] block">
                TechRescue
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block mt-1">
                {role.toLowerCase()} portal
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-white/5"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Label */}
        <div className="px-5 pt-5 pb-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
            Navigation
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 pb-4 space-y-0.5 overflow-y-auto">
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
                  `group relative flex items-center justify-between px-3 py-2.5 rounded-md text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#172133] text-white'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-xs bg-[#3B82F6]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#60A5FA]'
                            : link.highlight
                            ? 'text-[#60A5FA]/80 group-hover:text-[#60A5FA]'
                            : 'text-slate-500 group-hover:text-slate-300'
                        }`}
                      />
                      <span className="truncate">{link.label}</span>
                    </div>
                    {typeof link.count === 'number' && link.count > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-[#93C5FD]' : 'text-slate-500'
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

        {/* Footer SLA Guarantee */}
        <div className="p-4 border-t border-[#1C2433] bg-[#0A0D13]">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium mb-1">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Enterprise SLA Active</span>
          </div>
          <p className="font-mono text-[10px] text-slate-500 leading-relaxed">
            15m P1 Triage · Escrow Protected
          </p>
        </div>
      </aside>
    </>
  );
};
