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
    { to: '/testimonials', label: 'Enterprise Proof' },
    { to: '/about', label: 'About Us' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE5DF] shadow-[0_2px_12px_-6px_rgba(17,28,23,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Sculpted 3D Brand Lockup */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group">
          <BrandMark size="md" variant="emerald" />
          <span className="font-display text-[20px] font-bold tracking-tight text-[#111C17]">
            Tech<span className="text-[#059669]">Rescue</span>
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap transition-colors py-1 ${
                  active
                    ? 'text-[#047857] font-semibold'
                    : 'text-[#52645B] hover:text-[#111C17]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Quiet Sign-In + Single 3D Green CTA */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <Link
            to="/auth/login"
            className="text-[13px] font-medium text-[#52645B] hover:text-[#111C17] transition-colors whitespace-nowrap"
          >
            Sign In
          </Link>
          <button
            onClick={() => navigate(isAuthenticated ? getDashboardLink() : '/auth/login')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold rounded-lg btn-3d-green whitespace-nowrap cursor-pointer"
          >
            <span>Launch Portal</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile / Tablet menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-[#52645B] hover:text-[#111C17] rounded-lg hover:bg-[#F4F7F5] cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#DCE5DF] bg-white px-5 py-4 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-[#52645B] hover:text-[#059669] py-1"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#E7EFEA] flex flex-col gap-2.5">
            <Link
              to="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-2 text-sm font-semibold btn-3d-white rounded-lg"
            >
              Sign In
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(isAuthenticated ? getDashboardLink() : '/auth/login');
              }}
              className="w-full text-center px-4 py-2.5 text-sm font-semibold btn-3d-green rounded-lg cursor-pointer"
            >
              Launch Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
