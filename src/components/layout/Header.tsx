import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Menu, Bell, Search, CheckCheck, Clock, LogOut } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { currentUser, role, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getBreadcrumbs = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length === 0) return ['Home'];
    return parts.map(p =>
      p
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (role === 'CLIENT') {
      navigate(`/client/history?q=${encodeURIComponent(q)}`);
    } else if (role === 'EXPERT') {
      navigate(`/expert/jobs?q=${encodeURIComponent(q)}`);
    } else if (role === 'ENGINEER') {
      navigate(`/engineer/jobs?q=${encodeURIComponent(q)}`);
    } else {
      navigate(`/admin/queries?q=${encodeURIComponent(q)}`);
    }
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E5EB] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile menu & Architectural Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium truncate">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 hidden sm:inline">
            Console
          </span>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span
                className={
                  idx === breadcrumbs.length - 1
                    ? 'text-[#0F172A] font-semibold truncate'
                    : 'text-slate-500 hidden sm:inline'
                }
              >
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right Actions: Search, Notifications, Profile */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-56 lg:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Jump to ticket, INC, keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-[#F5F6F8] border border-[#E2E5EB] rounded-md pl-8 pr-3 py-2 text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#1E40AF] focus:bg-white transition-colors"
          />
        </form>

        {/* Notifications Trigger */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-600 hover:text-[#0F172A] rounded-md hover:bg-[#F5F6F8] transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#BE123C]" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-[#E2E5EB] overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 bg-[#F9FAFB] border-b border-[#E2E5EB]">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-semibold text-[#0F172A]">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="font-mono text-[11px] text-[#1E40AF] font-semibold tabular-nums">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] text-[#1E40AF] hover:text-[#1E3A8A] flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E5EB]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No recent notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markAsRead(n.id);
                        if (n.linkTo) {
                          navigate(n.linkTo);
                          setShowNotifications(false);
                        }
                      }}
                      className={`p-3.5 text-xs transition-colors cursor-pointer hover:bg-[#F5F6F8] ${
                        !n.read ? 'bg-[#EFF6FF]/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={!n.read ? 'text-[#0F172A] font-semibold' : 'text-slate-700 font-medium'}>
                          {n.title}
                        </p>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 font-mono">
                          <Clock className="w-2.5 h-2.5" />
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1 line-clamp-2 text-[11px] leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Identity & Logout */}
        {currentUser ? (
          <div className="flex items-center gap-2.5 pl-3 border-l border-[#E2E5EB]">
            <div className="w-8 h-8 rounded-md bg-[#0C1017] text-white font-display font-semibold text-xs flex items-center justify-center shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <span className="text-xs font-semibold text-[#0F172A] block truncate max-w-[130px]">
                {currentUser.name}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mt-0.5">
                {currentUser.role}
              </span>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/auth/login', { replace: true });
              }}
              title="Sign Out of TechRescue"
              aria-label="Sign out"
              className="p-1.5 ml-1 text-slate-400 hover:text-[#BE123C] rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/auth/login')}
            className="text-xs font-semibold text-[#1E40AF] hover:text-[#1E3A8A] px-3 py-1.5 rounded-md border border-[#E2E5EB] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
