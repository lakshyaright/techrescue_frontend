import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandMark } from '../common/BrandMark';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { role, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardLink = () => {
    switch (role) {
      case 'CLIENT': return '/client/dashboard';
      case 'EXPERT': return '/expert/dashboard';
      case 'ENGINEER': return '/engineer/dashboard';
      case 'ADMIN': return '/admin/dashboard';
    }
  };

  const navItems = [
    { to: '/', label: 'Overview' },
    { to: '/features', label: 'Capabilities' },
    { to: '/how-it-works', label: 'Architecture' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/testimonials', label: 'Enterprise Proof' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E5EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Crisp single-line brand lockup */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group">
          <BrandMark size="md" variant="cobalt" />
          <span className="font-display text-[19px] font-bold tracking-tight text-[#0F172A]">
            TechRescue
          </span>
        </Link>

        {/* Zone 2: 5 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-600">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap transition-colors py-1 ${
                  active
                    ? 'text-[#0F172A] font-semibold'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + quiet sign-in text link */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <Link
            to="/auth/login"
            className="text-[13px] font-medium text-slate-600 hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            Sign In
          </Link>
          <button
            onClick={() => navigate(isAuthenticated ? getDashboardLink() : '/auth/login')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#1E40AF] rounded-md hover:bg-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Launch Portal</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-600 hover:text-[#0F172A] rounded-md hover:bg-[#F5F6F8] cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile nav drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E2E5EB] bg-white px-5 py-4 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-slate-700 hover:text-[#1E40AF] py-1"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#E2E5EB] flex flex-col gap-2.5">
            <Link
              to="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-2 text-sm font-medium text-[#0F172A] border border-[#E2E5EB] rounded-md"
            >
              Sign In
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isAuthenticated ? getDashboardLink() : '/auth/login');
              }}
              className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] rounded-md cursor-pointer"
            >
              Launch Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
