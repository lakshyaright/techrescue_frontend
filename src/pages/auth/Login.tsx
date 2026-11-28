import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { BrandMark } from '../../components/common/BrandMark';
import authDatacenterImg from '../../assets/images/auth_datacenter_corridor_1795885408525.jpg';
import {
  ArrowRight,
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  Shield,
  Building2,
  Laptop,
  Wrench,
  Check
} from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'offline'>('checking');

  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get('redirect');
  const stateReason = (location.state as any)?.reason;

  useEffect(() => {
    api.testConnection().then(res => {
      setBackendStatus(res.isConnected ? 'connected' : 'offline');
    });
  }, []);

  const routeByRole = (role: string) => {
    if (redirectTarget) {
      navigate(redirectTarget, { replace: true });
      return;
    }
    switch (role) {
      case 'CLIENT': navigate('/client/dashboard'); break;
      case 'EXPERT': navigate('/expert/dashboard'); break;
      case 'ENGINEER': navigate('/engineer/dashboard'); break;
      case 'ADMIN': navigate('/admin/dashboard'); break;
      default: navigate('/client/dashboard');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success && res.user) {
        routeByRole(res.user.role);
      } else {
        setErrorMessage(res.error || 'Authentication failed. Please verify your email and password.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-[#F5F6F8]">
      {/* Left Architectural Visual Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0C1017] text-white flex-col justify-between p-10 overflow-hidden">
        <img
          src={authDatacenterImg}
          alt="Enterprise datacenter corridor with illuminated server racks"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0C1017] via-[#0C1017]/65 to-[#0C1017]/50"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-2.5">
          <BrandMark size="md" variant="cobalt" />
          <span className="font-display font-bold text-lg tracking-tight text-white">TechRescue</span>
        </div>

        <div className="relative space-y-6 max-w-md">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#93C5FD] block">
              Unified Operations Access
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-balance">
              Direct access to senior infrastructure architects & regional field dispatch.
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
              Manage active INC/SER tickets, coordinate live work logs, and govern escrow payouts from a single database-backed console.
            </p>
          </div>

          <div className="pt-5 border-t border-white/15 space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Real-time PostgreSQL ticket & work-log synchronization</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Atomic claim locking across remote & field portals</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Role-isolated Client, Expert, Field, and Admin views</span>
            </div>
          </div>
        </div>

        <div className="relative font-mono text-[11px] text-slate-400">
          ISO 27001 · SOC 2 Type II Aligned Infrastructure
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden mb-4">
              <BrandMark size="md" variant="cobalt" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Sign in to workspace
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-slate-500">
                Authenticate with your TechRescue credentials
              </p>
              <span className="font-mono text-[11px]">
                {backendStatus === 'checking' && (
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Checking DB
                  </span>
                )}
                {backendStatus === 'connected' && (
                  <span className="text-[#047857] font-medium">DB Connected</span>
                )}
                {backendStatus === 'offline' && (
                  <span className="text-[#BE123C] font-medium">API Offline</span>
                )}
              </span>
            </div>
          </div>

          {stateReason === 'authentication_required' && (
            <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>Please sign in to access the requested workspace.</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-[#BE123C] text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#BE123C]" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Main Form Surface */}
          <div className="bg-white p-6 sm:p-7 rounded-lg border border-[#E2E5EB] space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-md border border-[#D4D9E2] bg-white text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#1E40AF] transition-colors"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Password
                  </label>
                  <Link to="/auth/forgot-password" className="text-[11px] font-medium text-[#1E40AF] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-md border border-[#D4D9E2] bg-white text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#1E40AF] transition-colors"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E2E5EB] text-center text-xs text-slate-500">
              Need an organization or specialist account?{' '}
              <Link to="/auth/signup" className="text-[#1E40AF] font-semibold hover:underline">
                Create account
              </Link>
            </div>
          </div>

          {/* Seeded Role Quick-Fill Selectors */}
          <div className="space-y-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 block">
              Quick Fill Seeded Accounts
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { setEmail('admin@techrescue.io'); setPassword('password123'); }}
                className="p-2.5 bg-white border border-[#E2E5EB] hover:border-[#1E40AF] rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                  <Shield className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                  <span>Admin</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 block truncate mt-0.5">admin@techrescue.io</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('sonu.patel@fintechglobal.com'); setPassword('password123'); }}
                className="p-2.5 bg-white border border-[#E2E5EB] hover:border-[#1E40AF] rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                  <span>Client</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 block truncate mt-0.5">sonu.patel@...</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('rahul.sharma@cloudarchitects.io'); setPassword('password123'); }}
                className="p-2.5 bg-white border border-[#E2E5EB] hover:border-[#1E40AF] rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                  <Laptop className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                  <span>Expert</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 block truncate mt-0.5">rahul.sharma@...</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('rajesh.k@fieldtechrescue.in'); setPassword('password123'); }}
                className="p-2.5 bg-white border border-[#E2E5EB] hover:border-[#1E40AF] rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                  <Wrench className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                  <span>Field Engineer</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 block truncate mt-0.5">rajesh.k@...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
