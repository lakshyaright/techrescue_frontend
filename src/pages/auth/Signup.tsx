import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { BrandMark } from '../../components/common/BrandMark';
import authDatacenterImg from '../../assets/images/auth_datacenter_corridor_1795885408525.jpg';
import {
  ArrowRight,
  Building2,
  Laptop,
  Wrench,
  AlertCircle,
  Loader2,
  Check
} from 'lucide-react';

export const Signup: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<UserRole>('CLIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await register({
        name,
        email,
        password,
        role: selectedRole,
        company
      });

      if (res.success && res.user) {
        if (selectedRole === 'CLIENT') navigate('/client/dashboard');
        else if (selectedRole === 'EXPERT') navigate('/expert/dashboard');
        else if (selectedRole === 'ENGINEER') navigate('/engineer/dashboard');
        else navigate('/admin/dashboard');
      } else {
        setErrorMessage(res.error || 'Failed to create account.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during account registration.');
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
          alt="Enterprise datacenter corridor with matte dark server enclosures"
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
              Enterprise Onboarding
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-balance">
              Provision your role inside the TechRescue dispatch network.
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
              Whether raising urgent infrastructure incidents, triaging cloud outages remotely, or executing datacenter hardware swaps, every account connects directly to live SLA orchestration.
            </p>
          </div>

          <div className="pt-5 border-t border-white/15 space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Instant workspace provisioning with PostgreSQL persistence</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Deterministic INC / SER ticket workflows and escrow vault</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Zero multi-year retainer lock-in</span>
            </div>
          </div>
        </div>

        <div className="relative font-mono text-[11px] text-slate-400">
          24×7 Enterprise NOC · Gurgaon & Mumbai Hubs
        </div>
      </div>

      {/* Right Registration Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <div className="lg:hidden mb-4">
              <BrandMark size="md" variant="cobalt" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Create account
            </h2>
            <p className="text-xs text-slate-500">
              Select your operational role and register your enterprise credentials
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-[#BE123C] text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#BE123C]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="bg-white p-6 sm:p-7 rounded-lg border border-[#E2E5EB] space-y-5">
            {/* Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('CLIENT')}
                  className={`p-3 rounded-md border text-center transition-colors cursor-pointer ${
                    selectedRole === 'CLIENT'
                      ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF] font-semibold'
                      : 'border-[#E2E5EB] text-slate-600 hover:border-slate-400'
                  }`}
                >
                  <Building2 className="w-4 h-4 mx-auto mb-1" />
                  <span className="text-[11px] block">Client</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('EXPERT')}
                  className={`p-3 rounded-md border text-center transition-colors cursor-pointer ${
                    selectedRole === 'EXPERT'
                      ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF] font-semibold'
                      : 'border-[#E2E5EB] text-slate-600 hover:border-slate-400'
                  }`}
                >
                  <Laptop className="w-4 h-4 mx-auto mb-1" />
                  <span className="text-[11px] block">Expert</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('ENGINEER')}
                  className={`p-3 rounded-md border text-center transition-colors cursor-pointer ${
                    selectedRole === 'ENGINEER'
                      ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF] font-semibold'
                      : 'border-[#E2E5EB] text-slate-600 hover:border-slate-400'
                  }`}
                >
                  <Wrench className="w-4 h-4 mx-auto mb-1" />
                  <span className="text-[11px] block">Field Tech</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] transition-colors"
                  placeholder="e.g. Diwakar Sharma"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Corporate Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] transition-colors"
                  placeholder="diwakar@enterprise.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Organization / Company
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] transition-colors"
                  placeholder="e.g. CloudTech Systems"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-[13px] px-3.5 py-2.5 rounded-md border border-[#D4D9E2] focus:outline-none focus:border-[#1E40AF] transition-colors"
                  placeholder="Create a strong password"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Provisioning Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account & Enter Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E2E5EB] text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/auth/login" className="text-[#1E40AF] font-semibold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
