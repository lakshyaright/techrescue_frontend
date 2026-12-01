import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  User as UserIcon,
  Globe,
  ShieldCheck,
  Check
} from 'lucide-react';

const INDUSTRIES = [
  'Information Technology & SaaS',
  'Banking, Finance & Insurance',
  'Healthcare & Life Sciences',
  'Manufacturing & Engineering',
  'Retail & E-Commerce',
  'Logistics & Supply Chain',
  'Education & EdTech',
  'Media & Telecommunications',
  'Professional Services',
  'Other'
];

const COMPANY_SIZES = [
  '1–10 employees',
  '11–50 employees',
  '51–200 employees',
  '201–500 employees',
  '501–1000 employees',
  '1000+ employees'
];

const TIMEZONES = [
  'IST (UTC+05:30) – India',
  'UTC (UTC+00:00)',
  'GMT (UTC+00:00) – London',
  'CET (UTC+01:00) – Central Europe',
  'GST (UTC+04:00) – Dubai',
  'SGT (UTC+08:00) – Singapore',
  'EST (UTC-05:00) – US Eastern',
  'PST (UTC-08:00) – US Pacific'
];

const ENVIRONMENTS = [
  'Hybrid Cloud',
  'Azure Cloud',
  'AWS',
  'Google Cloud Platform',
  'On-Premises Datacenter',
  'Corporate Office LAN'
];

export const ClientProfile: React.FC = () => {
  const { currentUser, updateCurrentUser } = useAuth();

  // Primary Contact
  const [name, setName] = useState(currentUser.name || '');
  const [title, setTitle] = useState(currentUser.title || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [phone, setPhone] = useState(currentUser.phone || '');

  // Organization Details
  const [company, setCompany] = useState(currentUser.company || '');
  const [industry, setIndustry] = useState(currentUser.industry || '');
  const [companySize, setCompanySize] = useState(currentUser.companySize || '');
  const [website, setWebsite] = useState(currentUser.website || '');
  const [gstin, setGstin] = useState(currentUser.gstin || '');

  // Location & IT Infrastructure
  const [location, setLocation] = useState(currentUser.location || '');
  const [timezone, setTimezone] = useState(currentUser.timezone || 'IST (UTC+05:30) – India');
  const [primaryEnvironment, setPrimaryEnvironment] = useState(currentUser.primaryEnvironment || '');
  const [escalationContact, setEscalationContact] = useState(currentUser.escalationContact || '');

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(currentUser.name || '');
    setTitle(currentUser.title || '');
    setEmail(currentUser.email || '');
    setPhone(currentUser.phone || '');
    setCompany(currentUser.company || '');
    setIndustry(currentUser.industry || '');
    setCompanySize(currentUser.companySize || '');
    setWebsite(currentUser.website || '');
    setGstin(currentUser.gstin || '');
    setLocation(currentUser.location || '');
    setTimezone(currentUser.timezone || 'IST (UTC+05:30) – India');
    setPrimaryEnvironment(currentUser.primaryEnvironment || '');
    setEscalationContact(currentUser.escalationContact || '');
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name: name.trim(),
      title: title.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company.trim(),
      industry,
      companySize,
      website: website.trim(),
      gstin: gstin.trim().toUpperCase(),
      location: location.trim(),
      timezone,
      primaryEnvironment,
      escalationContact: escalationContact.trim()
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto pb-12 space-y-6">
      <div className="pb-4 border-b border-[#DCE5DF]">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669] font-semibold block mb-1">
          Organization Settings
        </span>
        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111C17]">
          Organization & Profile
        </h1>
        <p className="text-xs text-[#52645B] mt-1">
          Manage your company details, primary contacts, billing identifiers, and IT infrastructure preferences
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Primary Contact */}
        <div className="bg-white border border-[#D7E3DC] rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FBF9] border-b border-[#E4ECE7] flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#059669]" />
            <h2 className="text-sm font-bold text-[#111C17]">Primary Technical Contact</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Authorized Technical Lead Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajesh Verma"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Designation / Job Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. IT Manager / CTO"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Corporate Email Address
              </label>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4ECE7] bg-[#F4F7F5] text-[#52645B] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                24x7 Emergency Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Organization Details */}
        <div className="bg-white border border-[#D7E3DC] rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FBF9] border-b border-[#E4ECE7] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#059669]" />
            <h2 className="text-sm font-bold text-[#111C17]">Organization Details</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Enterprise / Legal Company Name
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Technologies Pvt. Ltd."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Industry Sector
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Company Size
              </label>
              <select
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              >
                <option value="">Select employee count</option>
                {COMPANY_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Official Website
              </label>
              <div className="relative">
                <Globe className="w-3.5 h-3.5 text-[#6B7E74] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.company.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                GSTIN / Tax Registration ID
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="e.g. 27ABCDE1234F1Z5"
                maxLength={25}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] font-mono uppercase focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Location & IT Infrastructure */}
        <div className="bg-white border border-[#D7E3DC] rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FBF9] border-b border-[#E4ECE7] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#059669]" />
            <h2 className="text-sm font-bold text-[#111C17]">Location & IT Support Preferences</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Headquarters / Primary Office Address
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Cyber City, Sector 24, Gurugram, Haryana, India"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Support Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Primary IT Environment
              </label>
              <select
                value={primaryEnvironment}
                onChange={(e) => setPrimaryEnvironment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              >
                <option value="">Select primary environment</option>
                {ENVIRONMENTS.map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#111C17] mb-1.5">
                Secondary / Escalation Contact (Name & Phone or Email)
              </label>
              <input
                type="text"
                value={escalationContact}
                onChange={(e) => setEscalationContact(e.target.value)}
                placeholder="e.g. Priya Sharma (IT Ops) — +91 98111 22334 / ops@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7E3DC] bg-white text-[#111C17] focus:outline-none focus:border-[#059669]"
              />
            </div>
          </div>

          <div className="px-6 py-4 bg-[#F8FBF9] border-t border-[#E4ECE7] flex items-center justify-between gap-4">
            {saved ? (
              <span className="text-[#047857] font-semibold inline-flex items-center gap-1.5 text-xs">
                <Check className="w-4 h-4" />
                Organization profile saved to database!
              </span>
            ) : (
              <span className="text-xs text-[#6B7E74]">
                Changes sync directly to your organization account.
              </span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Save Organization Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
