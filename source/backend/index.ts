import {
  router,
  json,
  ai,
  error,
  db,
  storage,
  roles,
  requireAuth,
  requireRole,
} from '@appdeploy/sdk';
import { employerAdminRoutes, dailyMaintenanceHandler } from './employer-admin';
import { premiumAlertRoutes, dispatchJobAlerts } from './premium-alerts';
import { seoMonetizationRoutes } from './seo-monetization';
import { pricingRoutes } from './pricing';
import { flutterwaveRoutes } from './flutterwave';
export { dailyMaintenanceHandler } from './employer-admin';
export { dispatchJobAlerts } from './premium-alerts';

type Job = {
  id?: string;
  title: string;
  company: string;
  location: string;
  country: string;
  type: string;
  workplace: string;
  category: string;
  salary: string;
  salaryValue?: number;
  level?: string;
  visa: boolean;
  visaType?: string;
  sponsorUrl?: string;
  relocation?: boolean;
  featured?: boolean;
  listingType?: 'standard' | 'sponsored' | 'visa';
  sponsoredPlacement?: boolean;
  visaSponsored?: boolean;
  promotionExpiresAt?: string;
  visaHubPlacement?: boolean;
  verified?: boolean;
  sponsorVerified?: boolean;
  postedAt: string;
  description: string;
  requirements: string[];
  closingDate?: string;
  applyUrl?: string;
  status: string;
  employerId?: string;
  source?: string;
  createdAt: string;
  expiresAt: string;
};
const seedJobs: Job[] = [
  {
    id: 'j01',
    title: 'Registered Nurse',
    company: 'NorthCare Health Group',
    location: 'Manchester',
    country: 'United Kingdom',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Healthcare',
    salary: '£32,000–£39,000',
    salaryValue: 32000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Skilled Worker',
    relocation: true,
    featured: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '2 hours ago',
    description:
      'Patient-first clinical team delivering safe, compassionate care. Confirm sponsorship and role eligibility directly with the employer.',
    requirements: [
      'Active nursing registration',
      'Relevant clinical experience',
      'Strong communication',
    ],
    status: 'approved',
    createdAt: '2026-12-01T08:00:00Z',
    expiresAt: '2026-12-31T08:00:00Z',
  },
  {
    id: 'j02',
    title: 'Warehouse Operative',
    company: 'SwiftLogistics Nigeria',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Logistics',
    salary: '₦2.4m–₦3.2m / year',
    salaryValue: 2400000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: 'Today',
    description:
      'Support daily warehouse operations, inventory accuracy and dispatch coordination.',
    requirements: [
      'Secondary school certificate',
      'Attention to detail',
      'Shift flexibility',
    ],
    status: 'approved',
    createdAt: '2026-12-01T07:00:00Z',
    expiresAt: '2026-12-31T07:00:00Z',
  },
  {
    id: 'j03',
    title: 'Software Engineer',
    company: 'MapleStack Technologies',
    location: 'Toronto',
    country: 'Canada',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Technology',
    salary: 'CA$95k–CA$125k',
    salaryValue: 95000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Employer-supported work permit',
    relocation: true,
    featured: true,
    verified: true,
    sponsorVerified: true,
    postedAt: 'Today',
    description:
      'Build reliable customer-facing products with a collaborative engineering team.',
    requirements: [
      '3+ years software development',
      'TypeScript or Java',
      'Cloud and API experience',
    ],
    status: 'approved',
    createdAt: '2026-12-01T06:00:00Z',
    expiresAt: '2026-12-31T06:00:00Z',
  },
  {
    id: 'j04',
    title: 'Care Assistant',
    company: 'OakBridge Living',
    location: 'Birmingham',
    country: 'United Kingdom',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Healthcare',
    salary: '£24,000–£27,000',
    salaryValue: 24000,
    level: 'Entry-level',
    visa: true,
    visaType: 'Skilled Worker',
    verified: true,
    sponsorVerified: true,
    postedAt: 'Yesterday',
    description: 'Provide respectful day-to-day support to residents.',
    requirements: [
      'Care experience preferred',
      'Compassionate approach',
      'English communication',
    ],
    status: 'approved',
    createdAt: '2026-11-30T08:00:00Z',
    expiresAt: '2026-12-30T08:00:00Z',
  },
  {
    id: 'j05',
    title: 'Business Analyst',
    company: 'Gulf Horizon Group',
    location: 'Dubai',
    country: 'United Arab Emirates',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Business',
    salary: 'AED 12k–16k / month',
    salaryValue: 144000,
    level: 'Mid-level',
    visa: true,
    visaType: 'UAE employment visa',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: 'Yesterday',
    description:
      'Translate business needs into clear requirements and measurable improvements.',
    requirements: [
      'Business degree',
      'Excel and reporting',
      'Stakeholder management',
    ],
    status: 'approved',
    createdAt: '2026-11-30T07:00:00Z',
    expiresAt: '2026-12-30T07:00:00Z',
  },
  {
    id: 'j06',
    title: 'Customer Support Specialist',
    company: 'BrightDesk',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Customer Service',
    salary: '₦3m–₦4.2m / year',
    salaryValue: 3000000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: '2 days ago',
    description:
      'Help customers resolve product questions through chat, email and phone.',
    requirements: [
      'Clear communication',
      'Customer service experience',
      'CRM tools',
    ],
    status: 'approved',
    createdAt: '2026-11-29T08:00:00Z',
    expiresAt: '2026-12-29T08:00:00Z',
  },
  {
    id: 'j07',
    title: 'Mechanical Engineer',
    company: 'RheinWorks GmbH',
    location: 'Berlin',
    country: 'Germany',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Engineering',
    salary: '€52k–€68k',
    salaryValue: 52000,
    level: 'Mid-level',
    visa: true,
    visaType: 'EU Blue Card',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '2 days ago',
    description:
      'Support design, testing and continuous improvement of industrial equipment.',
    requirements: [
      'Mechanical engineering degree',
      'CAD proficiency',
      'Professional English',
    ],
    status: 'approved',
    createdAt: '2026-11-29T07:00:00Z',
    expiresAt: '2026-12-29T07:00:00Z',
  },
  {
    id: 'j08',
    title: 'Graduate Trainee – Finance',
    company: 'Meridian Consumer Plc',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Finance',
    salary: '₦4.5m–₦5.5m / year',
    salaryValue: 4500000,
    level: 'Graduate',
    visa: false,
    verified: true,
    postedAt: '3 days ago',
    description:
      'Structured graduate programme with rotations across finance, audit and commercial teams.',
    requirements: [
      'Bachelor degree',
      'Analytical skills',
      '0–2 years experience',
    ],
    status: 'approved',
    createdAt: '2026-11-28T08:00:00Z',
    expiresAt: '2026-12-28T08:00:00Z',
  },
  {
    id: 'j09',
    title: 'Early Childhood Educator',
    company: 'Southern Cross Education',
    location: 'Melbourne',
    country: 'Australia',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Education',
    salary: 'A$68k–A$82k',
    salaryValue: 68000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Employer-sponsored pathway',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '3 days ago',
    description: 'Create safe, engaging learning experiences for children.',
    requirements: [
      'Early childhood qualification',
      'Local registration',
      'Child safety clearance',
    ],
    status: 'approved',
    createdAt: '2026-11-28T07:00:00Z',
    expiresAt: '2026-12-28T07:00:00Z',
  },
  {
    id: 'j10',
    title: 'Digital Marketing Executive',
    company: 'Coastline Retail',
    location: 'Abuja',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Marketing',
    salary: '₦3.6m–₦4.8m / year',
    salaryValue: 3600000,
    level: 'Mid-level',
    visa: false,
    verified: true,
    postedAt: '4 days ago',
    description:
      'Plan campaigns, grow digital channels and report acquisition performance.',
    requirements: [
      'Campaign management',
      'Analytics and content skills',
      'Portfolio',
    ],
    status: 'approved',
    createdAt: '2026-11-27T08:00:00Z',
    expiresAt: '2026-12-27T08:00:00Z',
  },
  {
    id: 'j11',
    title: 'Hotel Front Desk Associate',
    company: 'Desert Pearl Hospitality',
    location: 'Abu Dhabi',
    country: 'United Arab Emirates',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Hospitality',
    salary: 'AED 4k–5.5k / month',
    salaryValue: 48000,
    level: 'Entry-level',
    visa: true,
    visaType: 'UAE employment visa',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '5 days ago',
    description:
      'Welcome guests and coordinate smooth arrivals and departures.',
    requirements: [
      'Guest service experience',
      'Professional communication',
      'Flexible shifts',
    ],
    status: 'approved',
    createdAt: '2026-11-26T08:00:00Z',
    expiresAt: '2026-12-26T08:00:00Z',
  },
  {
    id: 'j12',
    title: 'Data Analyst',
    company: 'BluePeak Analytics',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'Remote',
    category: 'Technology',
    salary: '₦5m–₦7m / year',
    salaryValue: 5000000,
    level: 'Mid-level',
    visa: false,
    verified: true,
    postedAt: '5 days ago',
    description:
      'Turn operational data into clear dashboards, insights and recommendations.',
    requirements: [
      'SQL and spreadsheets',
      'Power BI or Tableau',
      'Analytical storytelling',
    ],
    status: 'approved',
    createdAt: '2026-11-26T07:00:00Z',
    expiresAt: '2026-12-26T07:00:00Z',
  },
  {
    id: 'j13',
    title: 'Civil Site Supervisor',
    company: 'PrairieBuild Inc.',
    location: 'Calgary',
    country: 'Canada',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Engineering',
    salary: 'CA$72k–CA$88k',
    salaryValue: 72000,
    level: 'Senior',
    visa: true,
    visaType: 'Employer-supported work permit',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '6 days ago',
    description:
      'Coordinate subcontractors, safety, quality and site schedules.',
    requirements: [
      'Construction experience',
      'Safety certification',
      'Driving licence',
    ],
    status: 'approved',
    createdAt: '2026-11-25T08:00:00Z',
    expiresAt: '2026-12-25T08:00:00Z',
  },
  {
    id: 'j14',
    title: 'Sales Associate',
    company: 'Everyday Market',
    location: 'Port Harcourt',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Sales',
    salary: '₦2.2m–₦3m / year',
    salaryValue: 2200000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: '1 week ago',
    description:
      'Support customers, maintain displays and meet store sales goals.',
    requirements: ['Customer-facing experience', 'Numeracy', 'Punctuality'],
    status: 'approved',
    createdAt: '2026-11-24T08:00:00Z',
    expiresAt: '2026-12-24T08:00:00Z',
  },
  {
    id: 'j15',
    title: 'Cybersecurity Analyst',
    company: 'Liberty Mutual Systems',
    location: 'Austin',
    country: 'United States',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Technology',
    salary: '$92k–$118k',
    salaryValue: 92000,
    level: 'Mid-level',
    visa: true,
    visaType: 'H-1B consideration',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '1 week ago',
    description:
      'Monitor security events, investigate incidents and strengthen cloud security controls.',
    requirements: [
      'Security operations',
      'SIEM familiarity',
      'Security+ or equivalent',
    ],
    status: 'approved',
    createdAt: '2026-11-24T07:00:00Z',
    expiresAt: '2026-12-24T07:00:00Z',
  },
  {
    id: 'j16',
    title: 'Account Officer',
    company: 'Northstar Foods',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Finance',
    salary: '₦3m–₦4m / year',
    salaryValue: 3000000,
    level: 'Mid-level',
    visa: false,
    verified: true,
    postedAt: '1 week ago',
    description:
      'Manage reconciliations, invoices and monthly financial reports.',
    requirements: ['Accounting qualification', 'Excel', 'Attention to detail'],
    status: 'approved',
    createdAt: '2026-11-24T06:00:00Z',
    expiresAt: '2026-12-24T06:00:00Z',
  },
  {
    id: 'j17',
    title: 'Chef de Partie',
    company: 'Alpine Table',
    location: 'Munich',
    country: 'Germany',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Hospitality',
    salary: '€34k–€42k',
    salaryValue: 34000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Skilled worker residence permit',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '8 days ago',
    description: 'Prepare high-quality dishes and support kitchen standards.',
    requirements: [
      'Professional kitchen experience',
      'Food safety',
      'Teamwork',
    ],
    status: 'approved',
    createdAt: '2026-11-23T08:00:00Z',
    expiresAt: '2026-12-23T08:00:00Z',
  },
  {
    id: 'j18',
    title: 'Project Coordinator',
    company: 'CedarPoint Projects',
    location: 'Enugu',
    country: 'Nigeria',
    type: 'Contract',
    workplace: 'Hybrid',
    category: 'Operations',
    salary: '₦350k–₦500k / month',
    salaryValue: 4200000,
    level: 'Mid-level',
    visa: false,
    verified: true,
    postedAt: '9 days ago',
    description:
      'Coordinate timelines, meetings and delivery reporting across projects.',
    requirements: ['Project coordination', 'Documentation', 'MS Office'],
    status: 'approved',
    createdAt: '2026-11-22T08:00:00Z',
    expiresAt: '2026-12-22T08:00:00Z',
  },
  {
    id: 'j19',
    title: 'Pharmacy Technician',
    company: 'CareFirst Pharmacy Network',
    location: 'London',
    country: 'United Kingdom',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Healthcare',
    salary: '£28k–£33k',
    salaryValue: 28000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Skilled Worker (role eligibility applies)',
    verified: true,
    sponsorVerified: true,
    postedAt: '10 days ago',
    description:
      'Support pharmacists with dispensing workflows and patient service.',
    requirements: [
      'Relevant qualification',
      'Registration where required',
      'Patient focus',
    ],
    status: 'approved',
    createdAt: '2026-11-21T08:00:00Z',
    expiresAt: '2026-12-21T08:00:00Z',
  },
  {
    id: 'j20',
    title: 'UX Designer',
    company: 'PixelHarbour',
    location: 'Remote',
    country: 'United States',
    type: 'Full-time',
    workplace: 'Remote',
    category: 'Design',
    salary: '$85k–$110k',
    salaryValue: 85000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Case-by-case sponsorship',
    verified: true,
    sponsorVerified: true,
    postedAt: '11 days ago',
    description:
      'Design clear, accessible product experiences for a distributed team.',
    requirements: ['Portfolio', 'Figma', 'Research and prototyping'],
    status: 'approved',
    createdAt: '2026-11-20T08:00:00Z',
    expiresAt: '2026-12-20T08:00:00Z',
  },
  {
    id: 'j21',
    title: 'Human Resources Assistant',
    company: 'PeopleSpring',
    location: 'Ibadan',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Human Resources',
    salary: '₦2.8m–₦3.5m / year',
    salaryValue: 2800000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: '12 days ago',
    description:
      'Support recruitment administration, employee records and onboarding.',
    requirements: [
      'HR or business qualification',
      'Confidentiality',
      'Organisation',
    ],
    status: 'approved',
    createdAt: '2026-11-19T08:00:00Z',
    expiresAt: '2026-12-19T08:00:00Z',
  },
  {
    id: 'j22',
    title: 'Electrician',
    company: 'Southern Grid Services',
    location: 'Perth',
    country: 'Australia',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Engineering',
    salary: 'A$78k–A$95k',
    salaryValue: 78000,
    level: 'Senior',
    visa: true,
    visaType: 'Employer-sponsored pathway',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '13 days ago',
    description:
      'Carry out maintenance and installation work across commercial sites.',
    requirements: [
      'Trade qualification',
      'Local licensing eligibility',
      'Safety mindset',
    ],
    status: 'approved',
    createdAt: '2026-11-18T08:00:00Z',
    expiresAt: '2026-12-18T08:00:00Z',
  },
  {
    id: 'j23',
    title: 'Procurement Officer',
    company: 'Apex Manufacturing',
    location: 'Kano',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Operations',
    salary: '₦3.8m–₦5m / year',
    salaryValue: 3800000,
    level: 'Mid-level',
    visa: false,
    verified: true,
    postedAt: '14 days ago',
    description:
      'Source suppliers, negotiate pricing and track purchase orders.',
    requirements: ['Procurement experience', 'Negotiation', 'ERP familiarity'],
    status: 'approved',
    createdAt: '2026-11-17T08:00:00Z',
    expiresAt: '2026-12-17T08:00:00Z',
  },
  {
    id: 'j24',
    title: 'Restaurant Manager',
    company: 'Crescent Dining',
    location: 'Dubai',
    country: 'United Arab Emirates',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Hospitality',
    salary: 'AED 9k–12k / month',
    salaryValue: 108000,
    level: 'Senior',
    visa: true,
    visaType: 'UAE employment visa',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '15 days ago',
    description:
      'Lead restaurant operations, service standards and team performance.',
    requirements: [
      'Hospitality leadership',
      'Budget ownership',
      'Guest experience',
    ],
    status: 'approved',
    createdAt: '2026-11-16T08:00:00Z',
    expiresAt: '2026-12-16T08:00:00Z',
  },
  {
    id: 'j25',
    title: 'Product Manager',
    company: 'HarbourLabs',
    location: 'Toronto',
    country: 'Canada',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Technology',
    salary: 'CA$115k–CA$145k',
    salaryValue: 115000,
    level: 'Senior',
    visa: true,
    visaType: 'Employer-supported work permit',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '16 days ago',
    description:
      'Set product direction, align stakeholders and ship customer-focused improvements.',
    requirements: [
      'Product management experience',
      'Data-informed decisions',
      'Cross-functional leadership',
    ],
    status: 'approved',
    createdAt: '2026-11-15T08:00:00Z',
    expiresAt: '2026-12-15T08:00:00Z',
  },
  {
    id: 'j26',
    title: 'Teaching Assistant',
    company: 'Greenfield Academy',
    location: 'Abuja',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Education',
    salary: '₦1.8m–₦2.4m / year',
    salaryValue: 1800000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: '18 days ago',
    description: 'Support classroom learning and student wellbeing.',
    requirements: ['Education qualification', 'Patience', 'Communication'],
    status: 'approved',
    createdAt: '2026-11-13T08:00:00Z',
    expiresAt: '2026-12-13T08:00:00Z',
  },
  {
    id: 'j27',
    title: 'Quality Assurance Engineer',
    company: 'RheinWorks GmbH',
    location: 'Berlin',
    country: 'Germany',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Technology',
    salary: '€48k–€62k',
    salaryValue: 48000,
    level: 'Mid-level',
    visa: true,
    visaType: 'EU Blue Card (eligibility applies)',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '20 days ago',
    description:
      'Build test strategies and improve software quality across product teams.',
    requirements: ['Test automation', 'API testing', 'Analytical mindset'],
    status: 'approved',
    createdAt: '2026-11-11T08:00:00Z',
    expiresAt: '2026-12-11T08:00:00Z',
  },
  {
    id: 'j28',
    title: 'Operations Associate',
    company: 'SwiftLogistics Nigeria',
    location: 'Lagos',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Operations',
    salary: '₦2.7m–₦3.4m / year',
    salaryValue: 2700000,
    level: 'Entry-level',
    visa: false,
    verified: true,
    postedAt: '22 days ago',
    description:
      'Coordinate dispatch, daily reporting and customer escalations.',
    requirements: ['Organisation', 'Computer literacy', 'Teamwork'],
    status: 'approved',
    createdAt: '2026-11-09T08:00:00Z',
    expiresAt: '2026-12-09T08:00:00Z',
  },
  {
    id: 'j29',
    title: 'Medical Laboratory Scientist',
    company: 'NorthCare Health Group',
    location: 'Manchester',
    country: 'United Kingdom',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Healthcare',
    salary: '£31k–£38k',
    salaryValue: 31000,
    level: 'Mid-level',
    visa: true,
    visaType: 'Skilled Worker (role eligibility applies)',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '24 days ago',
    description:
      'Perform laboratory testing and quality assurance in a regulated clinical environment.',
    requirements: [
      'Relevant degree',
      'Professional registration',
      'Laboratory experience',
    ],
    status: 'approved',
    createdAt: '2026-11-07T08:00:00Z',
    expiresAt: '2026-12-07T08:00:00Z',
  },
  {
    id: 'j30',
    title: 'Financial Controller',
    company: 'MapleStack Technologies',
    location: 'Toronto',
    country: 'Canada',
    type: 'Full-time',
    workplace: 'Hybrid',
    category: 'Finance',
    salary: 'CA$105k–CA$130k',
    salaryValue: 105000,
    level: 'Senior',
    visa: true,
    visaType: 'Employer-supported work permit',
    relocation: true,
    verified: true,
    sponsorVerified: true,
    postedAt: '27 days ago',
    description:
      'Own financial reporting, controls and planning for a scaling technology business.',
    requirements: [
      'Professional accounting qualification',
      'Leadership experience',
      'Financial modelling',
    ],
    status: 'approved',
    createdAt: '2026-11-04T08:00:00Z',
    expiresAt: '2026-12-04T08:00:00Z',
  },
];
const seedCompanies = [
  {
    id: 'c01',
    name: 'NorthCare Health Group',
    industry: 'Healthcare',
    verified: true,
    verificationNote:
      'Seed demonstration profile; real-world verification pending',
  },
  {
    id: 'c02',
    name: 'SwiftLogistics Nigeria',
    industry: 'Logistics',
    verified: true,
    verificationNote:
      'Seed demonstration profile; real-world verification pending',
  },
  {
    id: 'c03',
    name: 'MapleStack Technologies',
    industry: 'Technology',
    verified: true,
    verificationNote:
      'Seed demonstration profile; real-world verification pending',
  },
  {
    id: 'c04',
    name: 'RheinWorks GmbH',
    industry: 'Engineering',
    verified: true,
    verificationNote:
      'Seed demonstration profile; real-world verification pending',
  },
  {
    id: 'c05',
    name: 'Gulf Horizon Group',
    industry: 'Business services',
    verified: true,
    verificationNote:
      'Seed demonstration profile; real-world verification pending',
  },
];
const seedArticles = [
  {
    id: 'b1',
    title: 'How to build a CV that gets noticed by international employers',
    category: 'Career strategy',
    excerpt:
      'A practical guide to tailoring your experience, achievements and keywords for competitive global applications.',
    readTime: '7 min read',
  },
  {
    id: 'b2',
    title: 'Understanding employer visa sponsorship before you apply',
    category: 'Visa guidance',
    excerpt:
      'Learn what sponsorship can mean, what to verify and which questions to ask an employer.',
    readTime: '9 min read',
  },
  {
    id: 'b3',
    title: 'Seven ways to spot a suspicious job advert',
    category: 'Job search',
    excerpt:
      'Protect your personal information and recognise common recruitment scams before they cost you.',
    readTime: '6 min read',
  },
];
async function seed() {
  // Keep editorial sample content available, but never seed fictitious vacancies or employers into production listings.
  const [article] = await db.get('articles', ['b1']);
  if (!article) await db.tx.add('articles', seedArticles);
}
async function ownProfile(userId: string) {
  const [profile] = await db.get<any>('profiles', [userId]);
  if (!profile) return { id: userId, userId, accountType: 'seeker', membership: 'free' };
  const expired = profile.premiumUntil && new Date(profile.premiumUntil).getTime() <= Date.now();
  return expired ? { ...profile, membership: 'free' } : profile;
  }
}
export const handler = router({
  ...employerAdminRoutes,
  ...premiumAlertRoutes,
  ...seoMonetizationRoutes,
  ...pricingRoutes,
  ...flutterwaveRoutes,
  'GET /api/health': [async () => json({ ok: true, service: 'VisaPath Jobs' })],
  'GET /api/jobs': [
    async () => {
      await seed();
      const page = await db.list<Job>('jobs', { limit: 500 });
      const now = Date.now();
      const jobs = page.items.filter(
        j => j.status === 'approved' && !/^j[0-9]{2}$/.test(String(j.id || '')) && j.source !== 'Demo seed' && new Date(j.expiresAt || '2999-01-01').getTime() > now && (!j.closingDate || new Date(j.closingDate).getTime() >= now)
      ).map(j => {
        const locked = Boolean(j.visa) || Number(j.salaryValue || 0) >= 5000000;
        if (!locked) return j;
        return { ...j, description: undefined, requirements: [], applyUrl: undefined, visaType: undefined, sponsorUrl: undefined, employerContact: undefined };
      }).sort((a, b) => {
        const activePromotion = (job: Job) => Boolean(job.promotionExpiresAt && new Date(job.promotionExpiresAt).getTime() > now && (job.sponsoredPlacement || job.visaSponsored));
        return Number(activePromotion(b)) - Number(activePromotion(a)) || String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
      return json({ jobs, count: jobs.length });
    },
  ],
  'GET /api/jobs/:id': [
    async ({ params }) => {
      const [job] = await db.get<Job>('jobs', [params.id]);
      if (!job || job.status !== 'approved' || /^j[0-9]{2}$/.test(String(job.id || '')) || (job as any).source === 'Demo seed') return error('Job not found', 404);
      const locked = Boolean(job.visa) || Number(job.salaryValue || 0) >= 5000000;
      if (locked) return json({ job: { ...job, description: undefined, requirements: [], applyUrl: undefined, visaType: undefined, sponsorUrl: undefined } });
      return json({ job });
    },
  ],
  'GET /api/articles': [
    async () => {
      await seed();
      const page = await db.list('articles', { limit: 20 });
      return json({ articles: page.items });
    },
  ],
  'GET /api/account/access-check': [
    requireAuth(),
    async ctx => {
      const assignment = await roles.get();
      const role = assignment?.role || null;
      return json({
        email: ctx.user!.email || null,
        name: ctx.user!.name || null,
        role,
        roleSource: assignment?.source || null,
        hasAdminAccess: role === 'owner' || role === 'admin',
      });
    },
  ],
  'GET /api/profile': [
    requireAuth(),
    async ctx => json({ profile: await ownProfile(ctx.user!.userId) }),
  ],
  'POST /api/profile': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as {
        name?: string;
        accountType?: string;
        bio?: string;
        location?: string;
      };
      const prior = await ownProfile(ctx.user!.userId);
      const profile = {
        ...prior,
        email: ctx.user!.email || prior.email || null,
        name: String(body.name || '').slice(0, 120),
        accountType: body.accountType === 'employer' ? 'employer' : 'seeker',
        bio: String(body.bio || '').slice(0, 2000),
        location: String(body.location || '').slice(0, 120),
        updatedAt: new Date().toISOString(),
      };
      const [ok] = await db.tx.add('profiles', [
        { ...profile, id: ctx.user!.userId },
      ]);
      if (!ok)
        await db.update('profiles', [
          { id: ctx.user!.userId, record: profile },
        ]);
      return json({ profile });
    },
  ],
  'POST /api/profile/cv': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as {
        fileName: string;
        content: string;
        contentType: string;
      };
      if (
        !body.content ||
        body.content.length > 7_000_000 ||
        !body.fileName.toLowerCase().endsWith('.pdf')
      )
        return error('Upload a PDF under 5 MB', 400);
      const path = 'private-cv/' + ctx.user!.userId + '/' + Date.now() + '.pdf';
      const [ok] = await storage.write([
        { path, content: body.content, contentType: 'application/pdf' },
      ]);
      if (!ok) return error('CV upload failed', 500);
      const prior = await ownProfile(ctx.user!.userId);
      const profile = {
        ...prior,
        email: ctx.user!.email || prior.email || null,
        cvPath: path,
        cvFileName: body.fileName,
      };
      const [created] = await db.tx.add('profiles', [
        { ...profile, id: ctx.user!.userId },
      ]);
      if (!created)
        await db.update('profiles', [
          { id: ctx.user!.userId, record: profile },
        ]);
      return json({ uploaded: true, fileName: body.fileName });
    },
  ],
  'GET /api/applications': [
    requireAuth(),
    async ctx => {
      const page = await db.list<any>('applications', { limit: 100 });
      const items = page.items
        .filter(a => a.userId === ctx.user!.userId)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return json({ items, count: items.length });
    },
  ],
  'POST /api/applications': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as {
        jobId: string;
        jobTitle: string;
        company: string;
        coverLetter: string;
      };
      if (!body.jobId || !body.coverLetter?.trim())
        return error('Job and cover letter are required', 400);
      const [job] = await db.get<Job>('jobs', [body.jobId]);
      if (!job || job.status !== 'approved')
        return error('This job is not available', 404);
      const profile = await ownProfile(ctx.user!.userId);
      if ((job.visa || Number(job.salaryValue || 0) >= 5000000) && profile.membership !== 'premium' && profile.membership !== 'premium_trial')
        return error('Premium membership is required for this job application.',403);
      const prior = await db.list<any>('applications', { limit: 100 });
      const mine = prior.items.filter(a => a.userId === ctx.user!.userId);
      const currentMonth = new Date().toISOString().slice(0, 7);
      const monthly = mine.filter(
        a => String(a.createdAt).slice(0, 7) === currentMonth
      ).length;
      if (profile.membership !== 'premium' && monthly >= 10)
        return error('Free monthly application limit reached', 403);
      const [id] = await db.add('applications', [
        {
          userId: ctx.user!.userId,
          email: ctx.user!.email || profile.email || null,
          applicantName: profile.name || ctx.user!.name || 'Applicant',
          cvPath: profile.cvPath || null,
          cvFileName: profile.cvFileName || null,
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          employerId: job.employerId || null,
          coverLetter: String(body.coverLetter).slice(0, 5000),
          status: 'Submitted',
          createdAt: new Date().toISOString(),
        },
      ]);
      if (!id) return error('Could not save application', 500);
      return json({ id, status: 'Submitted' });
    },
  ],
  'POST /api/jobs': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as Partial<Job>;
      const profile = await ownProfile(ctx.user!.userId);
      if (profile.accountType !== 'employer')
        return error(
          'Choose Employer / recruiter in your profile before posting',
          403
        );
      if (
        !body.title ||
        !body.company ||
        !body.description ||
        !body.location ||
        !body.country
      )
        return error('Complete all required job fields', 400);
      const createdAt = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      const [id] = await db.add('jobs', [
        {
          ...body,
          postedAt: 'Pending review',
          requirements: Array.isArray(body.requirements)
            ? body.requirements
            : [],
          status: 'pending',
          verified: false,
          sponsorVerified: false,
          employerId: ctx.user!.userId,
          createdAt,
          expiresAt,
        },
      ]);
      if (!id) return error('Could not save job', 500);
      return json({ id, status: 'pending' });
    },
  ],
  'GET /api/employer/jobs': [
    requireAuth(),
    async ctx => {
      const page = await db.list<Job>('jobs', { limit: 100 });
      return json({
        jobs: page.items.filter(j => j.employerId === ctx.user!.userId),
      });
    },
  ],
  'POST /api/reports': [
    async ctx => {
      const body = ctx.body as { jobId: string; reason: string };
      if (!body.jobId || !body.reason)
        return error('Job and report reason required', 400);
      const [id] = await db.add('reports', [
        {
          jobId: body.jobId,
          reason: String(body.reason).slice(0, 1000),
          status: 'open',
          createdAt: new Date().toISOString(),
        },
      ]);
      return json({ id, received: true });
    },
  ],
  'GET /api/admin/jobs': [
    requireAuth(),
    requireRole('admin'),
    async () => {
      const page = await db.list<any>('portal_jobs', { limit: 1000 });
      return json({ jobs: page.items.filter(j => j.status === 'pending') });
    },
  ],
  'POST /api/admin/jobs/:id/approve': [
    requireAuth(),
    requireRole('admin'),
    async ({ params }) => {
      const [job] = await db.get<Job>('jobs', [params.id]);
      if (!job) return error('Job not found', 404);
      const next = {
        ...job,
        status: 'approved',
        verified: true,
        postedAt: 'Just approved',
      };
      await db.update('jobs', [{ id: params.id, record: next }]);
      try { await dispatchJobAlerts({ type: 'cron', name: 'alert-dispatch' }); } catch (e) { console.warn('alert dispatch queued for retry', e); }
      return json({ job: next });
    },
  ],
  'POST /api/admin/jobs/:id/reject': [
    requireAuth(),
    requireRole('admin'),
    async ({ params }) => {
      const [job] = await db.get<Job>('jobs', [params.id]);
      if (!job) return error('Job not found', 404);
      await db.update('jobs', [
        { id: params.id, record: { ...job, status: 'rejected' } },
      ]);
      return json({ ok: true });
    },
  ],
  'GET /api/admin/content/jobs': [
    requireAuth(),
    requireRole('admin'),
    async () => {
      const page = await db.list<Job>('jobs', { limit: 100 });
      const jobs = page.items.filter(job => job.status === 'approved').map(job => ({
        id: String(job.id || ''), title: job.title, company: job.company,
        location: job.location, country: job.country, category: job.category,
        salary: job.salary, visa: Boolean(job.visa), verified: Boolean(job.verified),
        sponsorVerified: Boolean(job.sponsorVerified), description: job.description,
      }));
      return json({ jobs });
    },
  ],
  'GET /api/admin/content/drafts': [
    requireAuth(),
    requireRole('admin'),
    async ctx => {
      const page = await db.list<any>('content_drafts', { limit: 100 });
      const drafts = page.items.filter(draft => draft.ownerId === ctx.user!.userId)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return json({ drafts });
    },
  ],
  'POST /api/admin/content/generate': [
    requireAuth(),
    requireRole('admin'),
    async ctx => {
      const body = ctx.body as { format?: string; topic?: string; audience?: string; tone?: string; jobIds?: string[] };
      const allowedFormats = ['blog', 'video', 'social', 'email'];
      const format = String(body.format || '');
      const topic = String(body.topic || '').trim().slice(0, 300);
      if (!allowedFormats.includes(format) || !topic) return error('Choose a valid format and provide a topic', 400);
      const ids = Array.isArray(body.jobIds) ? body.jobIds.map(String).slice(0, 10) : [];
      let sourceJobs: Job[] = [];
      if (ids.length) {
        const records = await db.get<Job>('jobs', ids);
        sourceJobs = records.filter((job): job is Job => Boolean(job && job.status === 'approved'));
      }
      const jobFacts = sourceJobs.map(job => ({
        title: job.title, company: job.company, location: job.location, country: job.country,
        category: job.category, salary: job.salary, visaSponsorshipListed: Boolean(job.visa),
        visaType: job.visaType || null, employerVerified: Boolean(job.verified),
        sponsorVerification: Boolean(job.sponsorVerified), description: job.description,
        requirements: job.requirements || [], closingDate: job.closingDate || null,
      }));
      const formatInstructions: Record<string, string> = {
        blog: 'Write a substantial SEO article of approximately 1,200–1,500 words. Include SEO title, meta description, primary keyword, three secondary keyword suggestions, a clear H1, useful H2/H3 sections, a factual job table only when source jobs are provided, 4–6 FAQs, three suggested internal links (jobs, relevant country/category page, pricing), a mid-article email signup CTA and a closing Premium CTA. Avoid keyword stuffing.',
        video: 'Write a 30–60 second vertical video script with a strong opening hook, timed voiceover, on-screen captions, suggested visual beats, a concise safety/fact-check note and a call to action. Also give a caption and relevant hashtags.',
        social: 'Create separate platform-ready versions for Facebook, X, Telegram and LinkedIn. Make each native to its platform, informative and concise. Include a clear link placeholder and no spammy claims.',
        email: 'Create a useful weekly email digest with 3 subject-line options, preview text, a short intro, job cards only for supplied source jobs, a career tip, a clear site CTA and a visible unsubscribe reminder placeholder.',
      };
      const prompt = [
        'Create an editable first-draft content asset for VisaPath Jobs, a job board focused on local opportunities and international roles, including vacancies that may list visa sponsorship.',
        'Format: ' + format + '. Topic: ' + topic + '.',
        'Target audience: ' + String(body.audience || 'job seekers').slice(0, 180) + '.',
        'Brand voice: ' + String(body.tone || 'trustworthy, practical and clear').slice(0, 160) + '.',
        formatInstructions[format],
        'Grounding and safety rules: Treat the supplied job records as the only source of vacancy-specific facts. Never invent a job, employer, salary, closing date, sponsor licence, visa route, eligibility, hiring result, testimonial, statistic or guarantee. Do not say a job guarantees a visa. Clearly distinguish a job marked as visa sponsorship from independently verified sponsor status. If a fact is missing, omit it or label it for editorial verification. For visa and immigration guidance, instruct editors to verify current rules against official government sources before publication. Do not imply that an article is legal or immigration advice.',
        'Return plain Markdown text only, starting with a useful draft title. Do not claim that anything has been published.',
        'Approved job source records (may be empty): ' + JSON.stringify(jobFacts),
      ].join('\\n\\n');
      try {
        const generated = await ai.generate({
          system: 'You are the careful editorial assistant for VisaPath Jobs. Produce accurate, original, useful drafts. Do not fabricate facts, sources, testimonials or outcomes. Preserve uncertainty and mark verification needs.',
          prompt, maxTokens: format === 'blog' ? 6500 : 3000, temperature: 0.55, thinkingMode: 'FAST',
        });
        const content = String(generated.text || '').trim();
        if (!content) return error('The AI service returned an empty draft. Please try again.', 502);
        const title = content.split('\\n').find(line => line.trim())?.replace(/^#\\s*/, '').slice(0, 180) || topic;
        const createdAt = new Date().toISOString();
        const record = { ownerId: ctx.user!.userId, title, format, topic, content, status: 'Draft', sourceJobIds: ids, createdAt, updatedAt: createdAt };
        const [id] = await db.add('content_drafts', [record]);
        if (!id) return error('The draft was generated but could not be saved. Please try again.', 500);
        return json({ draft: { ...record, id } });
      } catch (err) {
        console.error('AI content generation failed', err);
        return error('AI content generation is temporarily unavailable. Please try again later.', 503);
      }
    },
  ],
  'PUT /api/admin/content/drafts/:id': [
    requireAuth(),
    requireRole('admin'),
    async ctx => {
      const [draft] = await db.get<any>('content_drafts', [ctx.params.id]);
      if (!draft || draft.ownerId !== ctx.user!.userId) return error('Draft not found', 404);
      const body = ctx.body as { title?: string; content?: string; status?: string };
      const next = {
        ...draft,
        title: String(body.title || draft.title).trim().slice(0, 180),
        content: String(body.content ?? draft.content).slice(0, 100000),
        status: ['Draft', 'In review', 'Approved'].includes(String(body.status)) ? String(body.status) : draft.status,
        updatedAt: new Date().toISOString(),
      };
      const [ok] = await db.update('content_drafts', [{ id: ctx.params.id, record: next }]);
      if (!ok) return error('Could not save draft changes', 500);
      return json({ draft: { ...next, id: ctx.params.id } });
    },
  ],
  'GET /api/admin/reports': [
    requireAuth(),
    requireRole('admin'),
    async () => {
      const page = await db.list<any>('reports', { limit: 100 });
      return json({ reports: page.items.filter(r => r.status === 'open') });
    },
  ],
});
