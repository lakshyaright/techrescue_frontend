export interface JourneyMilestone {
  id: string;
  stage: string;
  title: string;
  period: string;
  summary: string;
}

export interface FounderProfile {
  fullName: string;
  initials: string;
  designation: string;
  background: string;
  photoUrl: string | null;
  linkedInUrl: string | null;
  biography: string[];
  focusAreas: string[];
}

export interface CompanyInfoField {
  label: string;
  value: string | null;
  href?: string;
  isExternal?: boolean;
  hideWhenEmpty?: boolean;
}

/**
 * Editable TechRescue Company & Founder Configuration.
 * Update placeholder values below once official records or photographs are ready.
 */
export const ABOUT_SEO = {
  title: 'About TechRescue | Enterprise IT Support & Expert Marketplace',
  description:
    'Learn about TechRescue, our mission, vision, leadership, and commitment to simplifying IT support and connecting businesses with technology professionals.',
  canonicalPath: '/about'
};

export const BRAND_IDENTITY = {
  name: 'TechRescue',
  tagline: 'Simplifying Technology. Connecting Expertise.',
  positioning: 'A Technology-Driven Enterprise IT Support & Expert Marketplace',
  websiteUrl: 'https://www.techrescue.in',
  websiteDisplay: 'https://www.techrescue.in',
  verifiedBusinessEmail: 'support@techrescue.io'
};

export const FOUNDER_PROFILE: FounderProfile = {
  fullName: 'Sonu Yadav',
  initials: 'SY',
  designation: 'Founder & CEO',
  background: 'IT Professional',
  // Replace null with an imported image or hosted path once an official founder photograph is available.
  photoUrl: null,
  // Replace null with a verified LinkedIn profile URL when available.
  linkedInUrl: null,
  biography: [
    'Sonu Yadav is an IT professional and the Founder & CEO of TechRescue. With a strong interest in technology and IT solutions, he founded TechRescue with a vision to simplify technology support and build a reliable platform connecting businesses with skilled technology professionals.',
    'His vision is to create an innovative, customer-focused technology ecosystem that makes professional IT services more accessible, efficient, and dependable.'
  ],
  focusAreas: [
    'Information Technology',
    'IT Solutions and Technology Services',
    'Enterprise IT Support Ecosystem',
    'Technology-driven Business Development'
  ]
};

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'idea',
    stage: '01',
    title: 'Idea and Concept',
    period: 'Milestone date to be updated',
    summary:
      'Identified recurring gaps between growing business IT demands and timely access to dependable technical specialists, shaping the core concept behind TechRescue.'
  },
  {
    id: 'foundation',
    stage: '02',
    title: 'Company Foundation',
    period: 'Milestone date to be updated',
    summary:
      'Established TechRescue under the leadership of Founder & CEO Sonu Yadav with a clear focus on transparent, technology-led IT service delivery.'
  },
  {
    id: 'development',
    stage: '03',
    title: 'Platform Development',
    period: 'Milestone date to be updated',
    summary:
      'Engineered a structured multi-role digital workspace connecting organizations, remote IT specialists, and on-site field engineers through unified ticket workflows.'
  },
  {
    id: 'launch',
    stage: '04',
    title: 'Official Launch',
    period: 'Milestone date to be updated',
    summary:
      'Introduced the TechRescue platform to simplify incident reporting, service request intake, and structured expert collaboration.'
  },
  {
    id: 'expansion',
    stage: '05',
    title: 'Business Expansion',
    period: 'Ongoing phase',
    summary:
      'Broadening service coverage across enterprise IT support, technical consulting, and specialist onboarding to serve diverse organizational needs.'
  },
  {
    id: 'future',
    stage: '06',
    title: 'Future Growth',
    period: 'Upcoming roadmap',
    summary:
      'Continuing to refine platform workflows, strengthen technical capabilities, and build a long-term trusted ecosystem for businesses and IT professionals.'
  }
];

export const COMPANY_INFORMATION_FIELDS: CompanyInfoField[] = [
  { label: 'Brand Name', value: 'TechRescue' },
  { label: 'Legal Company Name', value: 'To be provided' },
  { label: 'Founder & CEO', value: 'Sonu Yadav' },
  { label: 'Year Established', value: 'To be provided' },
  { label: 'Business Category', value: 'Enterprise IT Support & Expert Marketplace' },
  { label: 'Headquarters', value: 'To be provided' },
  { label: 'Registered Office', value: 'To be provided' },
  {
    label: 'Official Website',
    value: 'https://www.techrescue.in',
    href: 'https://www.techrescue.in',
    isExternal: true
  },
  {
    label: 'Official Business Email',
    value: 'support@techrescue.io',
    href: 'mailto:support@techrescue.io'
  },
  // Populate only once verified; hidden automatically while null.
  {
    label: 'LinkedIn Company Profile',
    value: null,
    hideWhenEmpty: true
  },
  {
    label: 'CIN / GSTIN',
    value: null,
    hideWhenEmpty: true
  }
];
