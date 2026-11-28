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
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7F5]">
      {/* Left Deep-Emerald Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#064E3B] text-white flex-col justify-between p-10 overflow-hidden">
        <img
          src={authDatacenterImg}
          alt="Enterprise datacenter corridor with illuminated server racks"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35 mix-blend-luminosity"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#059669]/90 via-[#047857]/85 to-[#064E3B]/95"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-2.5">
          <BrandMark size="md" variant="light" />
          <span className="font-display font-bold text-xl tracking-tight text-white">TechRescue</span>
        </div>

        <div className="relative space-y-6 max-w-md">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-200 block">
              Unified Operations Access
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-balance">
              Direct access to senior infrastructure architects & regional field dispatch.
            </h1>
            <p className="text-xs sm:text-[13px] text-emerald-50/90 leading-relaxed">
              Manage active INC/SER tickets, coordinate live work logs, and govern escrow payouts from a single database-backed console.
            </p>
          </div>

          <div className="pt-5 border-t border-white/20 space-y-2.5 text-xs text-emerald-50">
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>Real-time PostgreSQL ticket & work-log synchronization</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>Atomic claim locking across remote & field portals</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>Role-isolated Client, Expert, Field, and Admin views</span>
            </div>
          </div>
        </div>

        <div className="relative font-mono text-[11px] text-emerald-200/80">
          ISO 27001 · SOC 2 Type II Aligned Infrastructure
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden mb-4">
              <BrandMark size="md" variant="emerald" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111C17]">
              Sign in to workspace
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-[#52645B]">
                Authenticate with your TechRescue credentials
              </p>
              <span className="font-mono text-[11px]">
                {backendStatus === 'checking' && (
                  <span className="text-[#7A8F84] inline-flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Checking DB
                  </span>
                )}
                {backendStatus === 'connected' && (
                  <span className="text-[#047857] font-semibold">DB Connected</span>
                )}
                {backendStatus === 'offline' && (
                  <span className="text-[#52645B] font-semibold">API Offline</span>
                )}
              </span>
            </div>
          </div>

          {stateReason === 'authentication_required' && (
            <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#059669]" />
              <span>Please sign in to access the requested workspace.</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-[#F4F7F5] border border-[#111C17]/25 text-[#111C17] text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#111C17]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="card-3d-static p-6 sm:p-7 rounded-xl space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111C17] mb-1.5">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7A8F84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-lg input-3d text-[#111C17] placeholder-[#7A8F84]"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#111C17]">
                    Password
                  </label>
                  <Link to="/auth/forgot-password" className="text-[11px] font-medium text-[#059669] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7A8F84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-[13px] pl-9 pr-3.5 py-2.5 rounded-lg input-3d text-[#111C17] placeholder-[#7A8F84]"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg btn-3d-green font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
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

            <div className="pt-4 border-t border-[#E4ECE7] text-center text-xs text-[#52645B]">
              Need an organization or specialist account?{' '}
              <Link to="/auth/signup" className="text-[#059669] font-semibold hover:underline">
                Create account
              </Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8F84] block">
              Quick Fill Seeded Accounts
            </span>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => { setEmail('admin@techrescue.io'); setPassword('password123'); }}
                className="p-2.5 card-3d rounded-lg text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#111C17] font-semibold">
                  <Shield className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Admin</span>
                </div>
                <span className="font-mono text-[10px] text-[#52645B] block truncate mt-0.5">admin@techrescue.io</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('sonu.patel@fintechglobal.com'); setPassword('password123'); }}
                className="p-2.5 card-3d rounded-lg text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#111C17] font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Client</span>
                </div>
                <span className="font-mono text-[10px] text-[#52645B] block truncate mt-0.5">sonu.patel@...</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('rahul.sharma@cloudarchitects.io'); setPassword('password123'); }}
                className="p-2.5 card-3d rounded-lg text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#111C17] font-semibold">
                  <Laptop className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Expert</span>
                </div>
                <span className="font-mono text-[10px] text-[#52645B] block truncate mt-0.5">rahul.sharma@...</span>
              </button>

              <button
                type="button"
                onClick={() => { setEmail('rajesh.k@fieldtechrescue.in'); setPassword('password123'); }}
                className="p-2.5 card-3d rounded-lg text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#111C17] font-semibold">
                  <Wrench className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Field Engineer</span>
                </div>
                <span className="font-mono text-[10px] text-[#52645B] block truncate mt-0.5">rajesh.k@...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
