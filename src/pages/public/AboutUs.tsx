import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import heroNocImg from '../../assets/images/hero_noc_operations_1795885407059.jpg';
import fieldEngineerImg from '../../assets/images/capability_field_engineer_1795885410233.jpg';
import {
  ABOUT_SEO,
  BRAND_IDENTITY,
  COMPANY_INFORMATION_FIELDS,
  FOUNDER_PROFILE,
  JOURNEY_MILESTONES
} from '../../data/aboutCompanyData';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Check,
  Compass,
  Cpu,
  Eye,
  ExternalLink,
  Globe,
  Handshake,
  HeartHandshake,
  Layers,
  Lightbulb,
  Mail,
  RefreshCw,
  Server,
  ShieldCheck,
  Target,
  User,
  Users,
  Wrench
} from 'lucide-react';

const SERVICES = [
  {
    id: 'enterprise-it-support',
    title: 'Enterprise IT Support',
    description:
      'Structured incident and service request management designed to help organizations address infrastructure, systems, and operational IT issues efficiently.',
    icon: Server,
    linkTo: '/features',
    linkLabel: 'Explore support capabilities'
  },
  {
    id: 'it-consulting',
    title: 'IT Consulting',
    description:
      'Access domain specialists for architecture guidance, troubleshooting reviews, and practical technology planning aligned with business priorities.',
    icon: Briefcase,
    linkTo: '/how-it-works',
    linkLabel: 'See engagement workflow'
  },
  {
    id: 'expert-marketplace',
    title: 'Expert Marketplace',
    description:
      'A dedicated digital marketplace connecting businesses with skilled remote IT professionals and on-site field engineers through one organized portal.',
    icon: Users,
    linkTo: '/features',
    linkLabel: 'View platform ecosystem'
  },
  {
    id: 'technical-solutions',
    title: 'Technical Solutions',
    description:
      'End-to-end technical assistance spanning cloud operations, networking, security triage, and hands-on hardware or workspace support.',
    icon: Wrench,
    linkTo: '/pricing',
    linkLabel: 'View engagement options'
  }
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Identify Technology Requirements',
    description:
      'Organizations submit their incident or service request through the portal with clear scope, priority, and technical context.'
  },
  {
    step: '02',
    title: 'Discover Relevant Services & Professionals',
    description:
      'Requirements are routed across the platform so suitable remote IT experts or on-site field engineers can review the technical scope.'
  },
  {
    step: '03',
    title: 'Connect With Suitable Experts',
    description:
      'Clients and assigned professionals collaborate directly inside the dedicated ticket workspace with real-time updates and work logs.'
  },
  {
    step: '04',
    title: 'Structured Execution & Resolution',
    description:
      'Each technical requirement is tracked transparently from initial triage through verified resolution and documented closure.'
  }
];

const CORE_VALUES = [
  {
    title: 'Trust & Transparency',
    description:
      'Clear communication, honest expectations, and accountable workflows across every client and specialist interaction.',
    icon: ShieldCheck
  },
  {
    title: 'Innovation',
    description:
      'Applying modern digital workflows to remove friction from how IT services are requested, coordinated, and delivered.',
    icon: Lightbulb
  },
  {
    title: 'Customer First',
    description:
      'Designing every process around practical business continuity, responsive support, and measurable operational clarity.',
    icon: HeartHandshake
  },
  {
    title: 'Professional Excellence',
    description:
      'Upholding disciplined engineering standards, structured documentation, and respectful collaboration on every engagement.',
    icon: Award
  },
  {
    title: 'Reliability',
    description:
      'Building dependable systems and consistent support pathways that teams can count on during routine tasks and urgent issues.',
    icon: Handshake
  },
  {
    title: 'Continuous Improvement',
    description:
      'Listening to feedback from businesses and technology professionals to steadily refine platform capabilities over time.',
    icon: RefreshCw
  }
];

const WHY_CHOOSE_POINTS = [
  {
    title: 'Technology-Driven Approach',
    description:
      'Built around structured digital ticket management, categorized request intake, and clear visibility from start to finish.'
  },
  {
    title: 'Access to Skilled Professionals',
    description:
      'Brings remote IT specialists and field engineers into one connected environment tailored for technical problem-solving.'
  },
  {
    title: 'Organized Service Experience',
    description:
      'Replaces scattered emails and manual follow-ups with centralized history, role-based workspaces, and transparent work logs.'
  },
  {
    title: 'Business-Focused IT Solutions',
    description:
      'Aligned with real operational priorities so organizations can resolve IT challenges without disrupting core business teams.'
  },
  {
    title: 'Customer-Oriented Support',
    description:
      'Focused on clarity, accessibility, and responsive coordination for both clients requesting support and experts delivering it.'
  },
  {
    title: 'Commitment to Continuous Improvement',
    description:
      'Actively evolving platform features and workflows in response to changing enterprise technology needs.'
  }
];

export const AboutUs: React.FC = () => {
  // SEO: Set page-specific title, meta description, Open Graph, Twitter, and canonical link
  useEffect(() => {
    const previousTitle = document.title;
    document.title = ABOUT_SEO.title;

    const updateMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let element = document.querySelector<HTMLMetaElement>(selector);
      let created = false;
      const previousContent = element?.getAttribute('content') ?? null;

      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
        created = true;
      }
      element.setAttribute('content', content);

      return () => {
        if (!element) return;
        if (created) {
          element.remove();
        } else if (previousContent !== null) {
          element.setAttribute('content', previousContent);
        }
      };
    };

    const currentUrl = `${window.location.origin}${ABOUT_SEO.canonicalPath}`;
    const cleanups = [
      updateMeta('meta[name="description"]', 'name', 'description', ABOUT_SEO.description),
      updateMeta('meta[property="og:title"]', 'property', 'og:title', ABOUT_SEO.title),
      updateMeta('meta[property="og:description"]', 'property', 'og:description', ABOUT_SEO.description),
      updateMeta('meta[property="og:url"]', 'property', 'og:url', currentUrl),
      updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', ABOUT_SEO.title),
      updateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', ABOUT_SEO.description)
    ];

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const createdCanonical = !canonical;
    const prevCanonicalHref = canonical?.getAttribute('href') ?? null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);

    return () => {
      document.title = previousTitle;
      cleanups.forEach((fn) => fn());
      if (canonical) {
        if (createdCanonical) {
          canonical.remove();
        } else if (prevCanonicalHref) {
          canonical.setAttribute('href', prevCanonicalHref);
        }
      }
    };
  }, []);

  const visibleCompanyFields = COMPANY_INFORMATION_FIELDS.filter(
    (field) => !(field.hideWhenEmpty && !field.value)
  );

  return (
    <article className="bg-[#F4F7F5] text-[#111C17]">
      {/* Section 1: Hero & Company Introduction – Who We Are */}
      <section
        id="who-we-are"
        aria-labelledby="about-hero-heading"
        className="relative bg-white border-b border-[#DCE5DF] bg-arch-grid overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3">
                <span className="w-6 h-[2px] bg-[#059669]" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#047857]">
                  About {BRAND_IDENTITY.name}
                </span>
              </div>

              <h1
                id="about-hero-heading"
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#111C17] leading-[1.08] text-balance"
              >
                Simplifying Technology. <span className="text-[#059669]">Connecting Expertise.</span>
              </h1>

              <p className="text-base sm:text-[17px] text-[#111C17] font-medium leading-relaxed max-w-2xl">
                TechRescue is a technology-driven platform designed to simplify IT support and connect businesses with skilled technology professionals. We aim to bridge the gap between technology requirements and professional expertise by creating an accessible, efficient, and reliable digital ecosystem.
              </p>

              <p className="text-[15px] text-[#52645B] leading-relaxed max-w-2xl">
                Built as an Enterprise IT Support &amp; Expert Marketplace, TechRescue helps organizations manage technical incidents, service requests, and specialist engagements without the delays and complexity of fragmented vendor processes. Whether serving growing businesses, enterprise IT teams, or independent technology professionals, our focus is making dependable technical support easier to discover, coordinate, and complete.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/auth/signup"
                  className="inline-flex items-center gap-2 px-5 py-3 text-[13px] font-semibold rounded-lg btn-3d-green whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#founder-leadership"
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-[13px] font-semibold rounded-lg btn-3d-white whitespace-nowrap"
                >
                  <span>Meet Leadership</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#059669]" />
                </a>
                <a
                  href="#company-info"
                  className="text-[13px] font-semibold text-[#52645B] hover:text-[#047857] transition-colors px-2 py-2 whitespace-nowrap"
                >
                  Company Information
                </a>
              </div>
            </div>

            {/* Right Framed Platform Identity Visual */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="rounded-xl frame-3d bg-white overflow-hidden flex flex-col h-full">
                <div className="relative aspect-[16/11] w-full bg-[#064E3B] overflow-hidden">
                  <img
                    src={heroNocImg}
                    alt="Enterprise IT operations workspace representing TechRescue digital support coordination"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-90"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/85 via-[#065F46]/30 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-100 block">
                      Platform Positioning
                    </span>
                    <p className="font-display text-lg font-bold leading-snug mt-0.5">
                      {BRAND_IDENTITY.positioning}
                    </p>
                  </div>
                </div>

                <div className="p-6 bg-white flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#111C17]">
                      Who We Serve
                    </h2>
                    <ul className="space-y-2.5 text-xs text-[#52645B]">
                      <li className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                        <span>Businesses and enterprises seeking structured, dependable IT support</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                        <span>Internal IT teams needing specialized remote or on-site technical assistance</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                        <span>Skilled technology professionals looking for meaningful enterprise engagements</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#E4ECE7] flex items-center justify-between text-xs">
                    <span className="text-[#52645B]">Official Web Presence</span>
                    <a
                      href={BRAND_IDENTITY.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[11px] font-semibold text-[#047857] hover:underline inline-flex items-center gap-1"
                    >
                      <span>techrescue.in</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Story */}
      <section
        id="our-story"
        aria-labelledby="our-story-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              Our Story
            </span>
            <h2
              id="our-story-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17] leading-tight text-balance"
            >
              Built to bring clarity and reliability to modern IT support.
            </h2>
            <p className="text-sm text-[#52645B] leading-relaxed">
              Every organization depends on stable technology, yet finding the right technical specialist at the moment an issue arises remains unnecessarily difficult.
            </p>
          </div>

          <div className="lg:col-span-7 card-3d-static rounded-xl p-6 sm:p-8 space-y-5">
            <div className="space-y-4 text-[15px] text-[#52645B] leading-relaxed">
              <p>
                TechRescue was conceptualized from a practical observation within the IT services landscape: businesses frequently face fragmented support channels, slow handoffs, and limited visibility when trying to resolve technical challenges, while capable IT professionals often lack a structured digital platform to connect directly with organizations that need their expertise.
              </p>
              <p>
                The inspiration behind TechRescue was straightforward — create a unified, technology-driven marketplace where technical requirements can be clearly documented, routed to suitable specialists, and resolved through an organized workflow. Rather than relying on ad-hoc calls or opaque escalation chains, the platform focuses on clear accountability for both clients and professionals.
              </p>
              <p>
                Our long-term aspiration is to cultivate a dependable digital ecosystem where organizations of every size can access professional IT support with confidence, and where skilled engineers and consultants can build sustainable, high-trust professional relationships.
              </p>
            </div>

            <div className="pt-5 border-t border-[#E4ECE7] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                  The Industry Gap
                </span>
                <p className="text-[#111C17] font-semibold mt-1">
                  Fragmented &amp; reactive IT support workflows
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                  Our Approach
                </span>
                <p className="text-[#111C17] font-semibold mt-1">
                  Structured, direct access to skilled IT experts
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A8F84] block">
                  Long-Term Purpose
                </span>
                <p className="text-[#111C17] font-semibold mt-1">
                  Trusted digital ecosystem for technology services
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Our Mission & Vision */}
      <section
        id="mission-vision"
        aria-labelledby="mission-vision-heading"
        className="bg-white border-y border-[#DCE5DF] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              Direction &amp; Purpose
            </span>
            <h2
              id="mission-vision-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
            >
              Our Mission &amp; Vision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Mission Card */}
            <div className="panel-3d-green rounded-xl p-7 sm:p-9 text-white flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-100 block">
                    01 · Our Mission
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white mt-1">
                    Simplifying Access to Expertise
                  </h3>
                </div>
                <p className="text-base text-emerald-50 leading-relaxed">
                  &ldquo;To simplify access to professional IT support and technology expertise through an accessible, efficient, and reliable digital platform.&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-white/20 text-xs text-emerald-100">
                Focused on clarity, responsiveness, and practical IT problem-solving.
              </div>
            </div>

            {/* Vision Card */}
            <div className="card-3d rounded-xl p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-lg bg-[#ECFDF5] border border-[#CBE7D9] flex items-center justify-center">
                  <Eye className="w-5 h-5 text-[#059669]" />
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#059669] block">
                    02 · Our Vision
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#111C17] mt-1">
                    A Trusted Technology Ecosystem
                  </h3>
                </div>
                <p className="text-base text-[#52645B] leading-relaxed">
                  &ldquo;To build a trusted technology ecosystem that connects businesses, customers, and skilled IT professionals.&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-[#E4ECE7] text-xs text-[#52645B]">
                Connecting organizations and technical talent on one dependable platform.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: What We Do */}
      <section
        id="what-we-do"
        aria-labelledby="what-we-do-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              What We Do
            </span>
            <h2
              id="what-we-do-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
            >
              Core platform capabilities built for real IT demands.
            </h2>
          </div>
          <Link
            to="/features"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#065F46] transition-colors whitespace-nowrap"
          >
            <span>Explore all capabilities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="card-3d rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-lg bg-[#ECFDF5] border border-[#CBE7D9] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#059669]" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111C17]">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#52645B] leading-relaxed mt-2">
                      {service.description}
                    </p>
                  </div>
                </div>
                <div className="pt-4 border-t border-[#E7EFEA]">
                  <Link
                    to={service.linkTo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:text-[#065F46] transition-colors"
                  >
                    <span>{service.linkLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 5: How TechRescue Works */}
      <section
        id="how-techrescue-works"
        aria-labelledby="how-it-works-heading"
        className="bg-white border-y border-[#DCE5DF] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              How TechRescue Works
            </span>
            <h2
              id="how-it-works-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
            >
              A clear, four-step path from requirement to resolution.
            </h2>
            <p className="text-sm text-[#52645B] leading-relaxed">
              Designed around transparent coordination between client teams, remote specialists, and field engineers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="card-3d rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#047857] bg-[#ECFDF5] border border-[#CBE7D9] px-2.5 py-1 rounded-md tabular-nums">
                      Step {item.step}
                    </span>
                    <Compass className="w-4 h-4 text-[#93B0A1]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111C17] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#52645B] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Founder & Leadership */}
      <section
        id="founder-leadership"
        aria-labelledby="founder-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="max-w-2xl mb-10 space-y-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
            Founder &amp; Leadership
          </span>
          <h2
            id="founder-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
          >
            Leadership driven by practical IT experience.
          </h2>
        </div>

        <div className="card-3d-static rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Founder Photograph / Clean Editable Portrait Placeholder */}
            <div className="lg:col-span-4 bg-[#ECFDF5] border-b lg:border-b-0 lg:border-r border-[#DCE5DF] p-8 flex flex-col items-center justify-center text-center">
              {FOUNDER_PROFILE.photoUrl ? (
                <div className="w-52 h-52 sm:w-56 sm:h-56 rounded-2xl overflow-hidden frame-3d bg-white">
                  <img
                    src={FOUNDER_PROFILE.photoUrl}
                    alt={`${FOUNDER_PROFILE.fullName}, ${FOUNDER_PROFILE.designation} of TechRescue`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className="w-52 h-52 sm:w-56 sm:h-56 rounded-2xl bg-white border border-[#CBE7D9] shadow-[0_8px_22px_-12px_rgba(5,150,105,0.25)] flex flex-col items-center justify-center p-6 space-y-3"
                  role="img"
                  aria-label={`Portrait placeholder for ${FOUNDER_PROFILE.fullName}, ${FOUNDER_PROFILE.designation}`}
                >
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#10B981] to-[#047857] text-white flex items-center justify-center font-display text-2xl font-bold shadow-[0_6px_14px_-4px_rgba(5,150,105,0.4)]">
                    {FOUNDER_PROFILE.initials}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-[#111C17] block">
                      {FOUNDER_PROFILE.fullName}
                    </span>
                    <span className="font-mono text-[10px] text-[#52645B] block">
                      Official portrait coming soon
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-1">
                <h3 className="font-display text-2xl font-bold text-[#111C17]">
                  {FOUNDER_PROFILE.fullName}
                </h3>
                <p className="text-sm font-semibold text-[#047857]">
                  {FOUNDER_PROFILE.designation}
                </p>
                <p className="text-xs text-[#52645B] pt-0.5">
                  {FOUNDER_PROFILE.background}
                </p>
              </div>

              {FOUNDER_PROFILE.linkedInUrl && (
                <a
                  href={FOUNDER_PROFILE.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg btn-3d-white"
                >
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#059669]" />
                </a>
              )}
            </div>

            {/* Founder Biography & Experience Background */}
            <div className="lg:col-span-8 p-7 sm:p-10 flex flex-col justify-between space-y-8 bg-white">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#7A8F84]">
                  <User className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Founder Biography</span>
                </div>
                <div className="space-y-4 text-[15px] text-[#52645B] leading-relaxed">
                  {FOUNDER_PROFILE.biography.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E4ECE7] space-y-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#047857] block">
                  Experience &amp; Background Focus
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FOUNDER_PROFILE.focusAreas.map((area) => (
                    <div
                      key={area}
                      className="flex items-center gap-2.5 text-sm text-[#111C17] py-1.5"
                    >
                      <span className="w-5 h-5 rounded-md bg-[#ECFDF5] border border-[#CBE7D9] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-[#059669]" />
                      </span>
                      <span className="font-medium">{area}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Our Core Values */}
      <section
        id="core-values"
        aria-labelledby="core-values-heading"
        className="bg-white border-y border-[#DCE5DF] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              Our Core Values
            </span>
            <h2
              id="core-values-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
            >
              Principles that guide how we build and serve.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="card-3d rounded-xl p-6 space-y-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#ECFDF5] border border-[#CBE7D9] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#059669]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111C17]">
                    {value.title}
                  </h3>
                  <p className="text-sm text-[#52645B] leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 8: Our Journey */}
      <section
        id="our-journey"
        aria-labelledby="our-journey-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="max-w-2xl mb-12 space-y-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
            Our Journey
          </span>
          <h2
            id="our-journey-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17]"
          >
            Key milestones shaping the TechRescue platform.
          </h2>
          <p className="text-sm text-[#52645B] leading-relaxed">
            A transparent view of our progression from initial concept to an evolving enterprise IT marketplace.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {JOURNEY_MILESTONES.map((milestone) => (
            <li
              key={milestone.id}
              className="card-3d rounded-xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#047857] tabular-nums">
                    Stage {milestone.stage}
                  </span>
                  <span className="text-[11px] text-[#7A8F84] font-medium">
                    {milestone.period}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#111C17]">
                  {milestone.title}
                </h3>
                <p className="text-sm text-[#52645B] leading-relaxed">
                  {milestone.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 9: Why Choose TechRescue? */}
      <section
        id="why-techrescue"
        aria-labelledby="why-choose-heading"
        className="bg-white border-y border-[#DCE5DF] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Media Anchor */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
                  Why Choose TechRescue
                </span>
                <h2
                  id="why-choose-heading"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C17] leading-tight text-balance"
                >
                  A structured approach designed for dependable IT outcomes.
                </h2>
                <p className="text-sm text-[#52645B] leading-relaxed">
                  We concentrate on practical execution — pairing clear platform workflows with skilled technical professionals who understand business-critical operations.
                </p>
              </div>

              <div className="rounded-xl frame-3d overflow-hidden bg-[#064E3B] aspect-[16/10] w-full">
                <img
                  src={fieldEngineerImg}
                  alt="Field engineer inspecting enterprise datacenter server rack infrastructure"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* Right 6 Value Pillars */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-center">
              {WHY_CHOOSE_POINTS.map((point, idx) => (
                <div
                  key={point.title}
                  className="card-3d rounded-xl p-5 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#047857] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <h3 className="font-display text-[15px] font-bold text-[#111C17]">
                      {point.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#52645B] leading-relaxed">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Company Information */}
      <section
        id="company-info"
        aria-labelledby="company-info-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#059669]">
              Company Information
            </span>
            <h2
              id="company-info-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#111C17]"
            >
              Official Business Profile
            </h2>
            <p className="text-sm text-[#52645B] leading-relaxed">
              Verified corporate details for customers, enterprise partners, technology professionals, and stakeholders. Additional registration details will be published as finalized.
            </p>
            <div className="pt-2 space-y-2 text-xs text-[#52645B]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span>Enterprise IT Support &amp; Expert Marketplace</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#059669] shrink-0" />
                <span>{BRAND_IDENTITY.websiteDisplay}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#059669] shrink-0" />
                <span>{BRAND_IDENTITY.verifiedBusinessEmail}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 card-3d-static rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E4ECE7] bg-[#F7FAF8] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#059669]" />
                <span className="font-display text-sm font-bold text-[#111C17]">
                  Organization Directory
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#52645B]">
                TechRescue Profile
              </span>
            </div>

            <dl className="divide-y divide-[#E7EFEA]">
              {visibleCompanyFields.map((field) => (
                <div
                  key={field.label}
                  className="px-6 py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center"
                >
                  <dt className="sm:col-span-5 text-xs font-semibold text-[#52645B]">
                    {field.label}
                  </dt>
                  <dd className="sm:col-span-7 text-sm font-medium text-[#111C17]">
                    {field.href ? (
                      <a
                        href={field.href}
                        target={field.isExternal ? '_blank' : undefined}
                        rel={field.isExternal ? 'noopener noreferrer' : undefined}
                        className="text-[#047857] hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>{field.value}</span>
                        {field.isExternal && <ExternalLink className="w-3.5 h-3.5" />}
                      </a>
                    ) : (
                      <span
                        className={
                          field.value === 'To be provided'
                            ? 'text-[#7A8F84] italic font-normal'
                            : 'text-[#111C17]'
                        }
                      >
                        {field.value}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Section 11: Final Call to Action */}
      <section
        aria-labelledby="about-cta-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
      >
        <div className="panel-3d-green rounded-2xl p-8 sm:p-12 lg:p-14 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-arch-grid-green opacity-40 pointer-events-none" aria-hidden="true" />
          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-emerald-100">
              <Cpu className="w-4 h-4" />
              <span>{BRAND_IDENTITY.tagline}</span>
            </div>

            <h2
              id="about-cta-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight text-balance"
            >
              Let&apos;s Build a Smarter Technology Future Together.
            </h2>

            <p className="text-base text-emerald-50 leading-relaxed max-w-2xl">
              Whether you&apos;re a business looking for reliable IT support or a technology professional seeking opportunities, TechRescue aims to bring the right expertise closer to you.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/auth/signup"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg btn-3d-white whitespace-nowrap"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 text-[#059669]" />
              </Link>

              <Link
                to="/features"
                className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold rounded-lg bg-white/12 hover:bg-white/20 text-white border border-white/25 transition-colors whitespace-nowrap"
              >
                <span>Explore Platform</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <a
                href={`mailto:${BRAND_IDENTITY.verifiedBusinessEmail}?subject=Inquiry%20from%20TechRescue%20About%20Us`}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-transparent hover:bg-white/10 text-white border border-white/25 transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span>Contact Us</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
};
