import { useEffect, useMemo, useState } from 'react';
import { auth, api } from '@appdeploy/client';
import { EmployerAdmin } from './EmployerAdmin';
import { PremiumAlerts } from './PremiumAlerts';
import { AdSeo } from './AdSeo';
import { LaunchPlan } from './LaunchPlan';
import { PricingStrategy } from './PricingStrategy';
import { ContentStudio } from './ContentStudio';
import {
  ArrowRight,
  Search,
  MapPin,
  BriefcaseBusiness,
  ShieldCheck,
  Globe2,
  Clock3,
  Bookmark,
  SlidersHorizontal,
  Menu,
  X,
  ChevronDown,
  CheckCircle2,
  LockKeyhole,
  Sparkles,
  FileText,
  Bell,
  LayoutDashboard,
  Building2,
  TrendingUp,
  Users,
  CircleDollarSign,
  ExternalLink,
  Share2,
  AlertTriangle,
  Moon,
  Sun,
  Plus,
  GraduationCap,
  Heart,
  Send,
  UploadCloud,
  BadgeCheck,
  ChevronRight,
  LogOut,
  Mail,
  Star,
  Zap,
  Filter,
  SearchCheck,
} from 'lucide-react';

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  country: string;
  type: string;
  workplace: string;
  category: string;
  salary: string;
  salaryValue: number;
  level: string;
  visa: boolean;
  visaType?: string;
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
  applyUrl?: string;
  status?: string;
};
type User = { userId: string; email?: string; name?: string; role?: string };
const isActivePromotion = (job: Job) => Boolean(
  job.promotionExpiresAt &&
  new Date(job.promotionExpiresAt).getTime() > Date.now() &&
  (job.sponsoredPlacement || job.visaSponsored)
);
const promotionRank = (job: Job) => isActivePromotion(job)
  ? (job.sponsoredPlacement ? 2 : 1)
  : 0;
const comparePromotions = (a: Job, b: Job) => promotionRank(b) - promotionRank(a);

type Profile = {
  name?: string;
  accountType?: string;
  membership?: string;
  cvPath?: string;
  bio?: string;
  location?: string;
};

const demoJobs: Job[] = [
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
      'Join a patient-first clinical team delivering safe, compassionate care across our Manchester hospitals. This role is listed as offering Skilled Worker sponsorship; candidates should confirm eligibility with the employer.',
    requirements: [
      'Active nursing registration',
      'Relevant clinical experience',
      'Strong communication and patient-care skills',
    ],
    applyUrl: 'https://example.com/jobs/nurse',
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
      'Support daily warehouse operations, inventory accuracy and dispatch coordination at a growing logistics business.',
    requirements: [
      'Secondary school certificate',
      'Attention to detail',
      'Able to work shifts',
    ],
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
      'Build reliable customer-facing products with a collaborative engineering team. International applicants may be considered for employer-supported work authorisation.',
    requirements: [
      '3+ years software development',
      'TypeScript or Java',
      'Cloud and API experience',
    ],
    applyUrl: 'https://example.com/jobs/software',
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
    relocation: false,
    verified: true,
    sponsorVerified: true,
    postedAt: 'Yesterday',
    description:
      'Provide respectful day-to-day support to residents in a supportive care environment.',
    requirements: [
      'Care experience preferred',
      'Compassionate approach',
      'English communication',
    ],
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
      'Translate business needs into clear requirements and measurable improvements across a regional operation.',
    requirements: [
      'Degree in business or related field',
      'Excel and reporting skills',
      'Stakeholder management',
    ],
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
      'Clear written communication',
      'Customer service experience',
      'Comfort with CRM tools',
    ],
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
      'Support design, testing and continuous improvement of industrial equipment. International candidates may be considered for relocation and work authorisation.',
    requirements: [
      'Mechanical engineering degree',
      'CAD proficiency',
      'Professional English; German helpful',
    ],
    applyUrl: 'https://example.com/jobs/mechanical',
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
      'A structured graduate programme with rotations across finance, audit and commercial teams.',
    requirements: [
      'Bachelor degree',
      'Strong analytical skills',
      '0–2 years experience',
    ],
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
    description:
      'Create safe, engaging learning experiences for children in a supportive education centre.',
    requirements: [
      'Relevant early childhood qualification',
      'Required local registration',
      'Child safety clearance',
    ],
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
      'Plan campaigns, grow digital channels and report on acquisition performance.',
    requirements: [
      'Campaign management',
      'Analytics and content skills',
      'Portfolio of work',
    ],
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
      'Welcome guests and coordinate smooth arrivals and departures at a premium hotel.',
    requirements: [
      'Guest service experience',
      'Professional communication',
      'Flexible shifts',
    ],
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
      'Coordinate subcontractors, safety, quality and site schedules on commercial projects.',
    requirements: [
      'Construction experience',
      'Safety certification',
      'Valid driving licence',
    ],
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
    requirements: [
      'Customer-facing experience',
      'Numeracy',
      'Reliable and punctual',
    ],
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
      'Security operations experience',
      'SIEM familiarity',
      'Security+ or equivalent',
    ],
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
    description:
      'Prepare high-quality dishes and support kitchen standards in a busy restaurant group.',
    requirements: [
      'Professional kitchen experience',
      'Food safety knowledge',
      'Teamwork',
    ],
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
    requirements: ['Project coordination', 'Documentation skills', 'MS Office'],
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
    relocation: false,
    verified: true,
    sponsorVerified: true,
    postedAt: '10 days ago',
    description:
      'Support pharmacists with dispensing workflows and patient service. Check role eligibility and registration requirements before applying.',
    requirements: [
      'Relevant pharmacy technician qualification',
      'Registration where required',
      'Accuracy and patient focus',
    ],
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
    relocation: false,
    verified: true,
    sponsorVerified: true,
    postedAt: '11 days ago',
    description:
      'Design clear, accessible product experiences for a distributed team.',
    requirements: ['Portfolio', 'Figma', 'Research and prototyping'],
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
      'Safety-first mindset',
    ],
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
    requirements: [
      'Education-related qualification',
      'Patience',
      'Communication',
    ],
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
  },
];

const blogPosts = [
  {
    id: 'b1',
    category: 'Career strategy',
    read: '7 min read',
    title: 'How to build a CV that gets noticed by international employers',
    excerpt:
      'A practical guide to tailoring your experience, achievements and keywords for competitive global applications.',
  },
  {
    id: 'b2',
    category: 'Visa guidance',
    read: '9 min read',
    title: 'Understanding employer visa sponsorship before you apply',
    excerpt:
      'Learn what sponsorship can mean, what to verify and which questions to ask an employer.',
  },
  {
    id: 'b3',
    category: 'Job search',
    read: '6 min read',
    title: 'Seven ways to spot a suspicious job advert',
    excerpt:
      'Protect your personal information and recognise common recruitment scams before they cost you.',
  },
];

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile>({});
  const [authReady, setAuthReady] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState('home');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState('');
  const [country, setCountry] = useState('All countries');
  const [workplace, setWorkplace] = useState('All work styles');
  const [category, setCategory] = useState('All categories');
  const [visaOnly, setVisaOnly] = useState(false);
  const [sort, setSort] = useState('Newest');
  const [saved, setSaved] = useState<string[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const [notice, setNotice] = useState('');
  const [applicationJob, setApplicationJob] = useState<Job | null>(null);
  const [cover, setCover] = useState('');
  const [emailCapture, setEmailCapture] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [accountType, setAccountType] = useState('seeker');
  const [cvBase64, setCvBase64] = useState('');
  const [applicationCount, setApplicationCount] = useState(0);
  const [applications, setApplications] = useState<any[]>([]);
  const [adminJobs, setAdminJobs] = useState<Job[]>([]);
  const [employerJobs, setEmployerJobs] = useState<Job[]>([]);
  const [reportReason, setReportReason] = useState('');
  const [accessCheck, setAccessCheck] = useState<{ email: string | null; name: string | null; role: string | null; roleSource: string | null; hasAdminAccess: boolean } | null>(null);
  const [accessCheckLoading, setAccessCheckLoading] = useState(false);
  const [accessCheckError, setAccessCheckError] = useState('');

  useEffect(() => {
    let active = true;
    auth
      .getUser()
      .then(async u => {
        if (!active) return;
        setUser(u as User | null);
        if (u) {
          try {
            const [p, a] = await Promise.all([
              api.get('/api/profile'),
              api.get('/api/applications'),
            ]);
            setProfile(p.data.profile || {});
            setApplications(a.data.items || []);
            setApplicationCount(a.data.count || 0);
          } catch {
            /* account can still browse if profile service is temporarily unavailable */
          }
        }
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (page !== 'jobs' && page !== 'home') return;
    let active = true;
    api.get('/api/jobs')
      .then(response => {
        if (active) setJobs(Array.isArray(response.data.jobs) ? response.data.jobs : []);
      })
      .catch(error => {
        if (active) setNotice((error as any)?.response?.data?.error || 'We could not refresh job listings. Please try opening Find Jobs again.');
      });
    return () => { active = false; };
  }, [page]);

  useEffect(() => {
    if (!user?.userId) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'flutterwave-return') return;
    const status = params.get('status') || '';
    const transactionId = params.get('transaction_id') || '';
    const reference = params.get('tx_ref') || '';
    if (status === 'cancelled' || status === 'canceled') {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      setPage('employer');
      setNotice('Flutterwave checkout was cancelled. No posting credits were added.');
      return;
    }
    if (!transactionId || !reference) {
      setPage('employer');
      setNotice('Checkout returned without complete transaction details. Open Billing and refresh your records.');
      return;
    }
    let active = true;
    api.post('/api/flutterwave/verify', { transactionId, reference })
      .then(response => {
        if (!active) return;
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
        const isPremiumPayment = String(reference).includes('_premium_');
        setPage(isPremiumPayment ? 'alerts' : 'employer');
        setNotice(response.data?.activated
          ? (isPremiumPayment ? 'Payment verified. Your Premium membership is now active.' : 'Payment verified. Your job-posting credits have been activated. Open Billing to see your updated balance.')
          : 'Payment was checked. Refresh your membership or billing page to confirm activation.');
      })
      .catch(error => {
        if (!active) return;
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
        setPage('employer');
        setNotice((error as any)?.response?.data?.error || 'We could not verify this payment yet. Open Billing and refresh, or contact support. Do not pay again.');
      });
    return () => { active = false; };
  }, [user?.userId]);

  const filteredJobs = useMemo(() => {
    let list = jobs.filter(j => {
      const text = (
        j.title +
        ' ' +
        j.company +
        ' ' +
        j.category +
        ' ' +
        j.location
      ).toLowerCase();
      return (
        (!query || text.includes(query.toLowerCase())) &&
        (!place ||
          (j.location + ' ' + j.country)
            .toLowerCase()
            .includes(place.toLowerCase())) &&
        (country === 'All countries' || j.country === country) &&
        (workplace === 'All work styles' || j.workplace === workplace) &&
        (category === 'All categories' || j.category === category) &&
        (!visaOnly || j.visa)
      );
    });
    list = [...list].sort((a, b) => {
      const placement = comparePromotions(a, b);
      if (placement !== 0) return placement;
      if (sort === 'Salary: high to low') return b.salaryValue - a.salaryValue;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
    return list;
  }, [jobs, query, place, country, workplace, category, visaOnly, sort]);

  const signIn = async () => {
    try {
      await auth.signInWithRedirect();
    } catch (e) {
      setNotice(
        e instanceof Error
          ? e.message
          : 'Sign-in could not start. Please try again.'
      );
    }
  };
  const checkAccountAccess = async () => {
    setAccessCheckLoading(true);
    setAccessCheckError('');
    try {
      const response = await api.get('/api/account/access-check');
      setAccessCheck(response.data);
    } catch {
      setAccessCheckError('We could not check your account right now. Please try again.');
    } finally {
      setAccessCheckLoading(false);
    }
  };
  const signOut = async () => {
    await auth.signOut();
    setUser(null);
    setProfile({});
    setPage('home');
  };
  const go = (next: string) => {
    setPage(next);
    setSelectedJob(null);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openJob = async (job: Job) => {
    const locked = Boolean(job.visa) || Number(job.salaryValue || 0) >= 5000000;
    if (locked && profile.membership !== 'premium' && profile.membership !== 'premium_trial') {
      try { await api.post('/api/premium/locked-view', { jobId: job.id }); } catch {}
      setNotice('This opportunity is a Premium listing. Unlock the visa or high-salary details to continue.');
      go('pricing');
      return;
    }
    if (user) {
      try {
        const response = await api.get('/api/premium/job/' + job.id);
        setSelectedJob(response.data.job);
      } catch (e) {
        setNotice((e as any)?.response?.data?.error || 'Sign in and upgrade to view this opportunity.');
        go('pricing');
        return;
      }
    } else if (locked) {
      setNotice('Sign in and upgrade to view Premium job details.');
      go('pricing');
      return;
    } else setSelectedJob(job);
    setPage('detail');
    window.scrollTo(0, 0);
  };
  const toggleSave = (id: string) => {
    if (!user) {
      setNotice('Sign in to save jobs to your dashboard.');
      return;
    }
    setSaved(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };
  const beginApply = (job: Job) => {
    if (!user) {
      setNotice('Sign in to apply and track your applications.');
      return;
    }
    if (job.visa && profile.membership !== 'premium') {
      setNotice(
        'Visa sponsorship job details and application links are a Premium benefit.'
      );
      go('pricing');
      return;
    }
    if (applicationCount >= 10 && profile.membership !== 'premium') {
      setNotice(
        'You have reached the 10 free applications this month. Upgrade to continue.'
      );
      go('pricing');
      return;
    }
    if (job.applyUrl) {
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    } else setApplicationJob(job);
  };
  const submitApplication = async () => {
    if (!applicationJob) return;
    try {
      await api.post('/api/applications', {
        jobId: applicationJob.id,
        jobTitle: applicationJob.title,
        company: applicationJob.company,
        coverLetter: cover,
      });
      setApplicationCount(c => c + 1);
      setApplications(a => [
        {
          jobTitle: applicationJob.title,
          company: applicationJob.company,
          status: 'Submitted',
          createdAt: new Date().toISOString(),
        },
        ...a,
      ]);
      setApplicationJob(null);
      setCover('');
      setNotice('Application submitted. You can track it in your dashboard.');
    } catch (e) {
      setNotice(
        'Could not submit this application. Please sign in again and retry.'
      );
    }
  };
  const saveProfile = async () => {
    try {
      await api.post('/api/profile', {
        name: profileName || user?.name || '',
        accountType,
        bio: profile.bio || '',
        location: profile.location || '',
      });
      setProfile({ ...profile, name: profileName, accountType });
      setNotice('Profile saved successfully.');
    } catch {
      setNotice('Could not save your profile. Please retry.');
    }
  };
  const submitJob = async (form: any) => {
    try {
      await api.post('/api/jobs', form);
      setNotice(
        'Your job has been submitted for admin review. It will not appear publicly until approved.'
      );
      go('employer');
    } catch {
      setNotice(
        'Job submission failed. Sign in with an employer profile and try again.'
      );
    }
  };
  const submitReport = async (job: Job) => {
    try {
      await api.post('/api/reports', {
        jobId: job.id,
        reason: reportReason || 'Potentially misleading listing',
      });
      setReportReason('');
      setNotice('Thank you. Our trust team will review this report.');
    } catch {
      setNotice('Could not send report. Please try again.');
    }
  };
  const handleCv = async (file?: File) => {
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = String(reader.result || '').split(',')[1] || '';
      try {
        await api.post('/api/profile/cv', {
          fileName: file.name,
          content: raw,
          contentType: file.type || 'application/pdf',
        });
        setProfile({ ...profile, cvPath: file.name });
        setNotice('CV uploaded securely.');
      } catch {
        setNotice('CV upload failed. Use a PDF under 5 MB and retry.');
      }
    };
    reader.readAsDataURL(file);
  };

  const countries = [
    'All countries',
    'Nigeria',
    'United Kingdom',
    'Canada',
    'Germany',
    'United Arab Emirates',
    'United States',
    'Australia',
  ];
  const categories = [
    'All categories',
    ...Array.from(new Set(jobs.map(j => j.category))),
  ];
  const featured = jobs.filter(j => j.featured || j.visa || isActivePromotion(j)).sort(comparePromotions).slice(0, 3);
  const jobCard = (job: Job) => (
    <article className="job-card" key={job.id}>
      <div className="company-mark">
        {job.company
          .split(' ')
          .map(s => s[0])
          .slice(0, 2)
          .join('')}
      </div>
      <div className="job-main">
        <div className="job-meta">
          <span>{job.category}</span>
          <span>·</span>
          <span>{job.postedAt}</span>
        </div>
        <button className="job-title" onClick={() => openJob(job)}>
          {job.title}
        </button>
        <div className="company-line">
          {job.company}{' '}
          {job.verified && (
            <span className="verified">
              <ShieldCheck size={13} /> Verified
            </span>
          )}
        </div>
        <div className="job-facts">
          <span>
            <MapPin size={14} />
            {job.location}, {job.country}
          </span>
          <span>
            <BriefcaseBusiness size={14} />
            {job.type}
          </span>
          <span>
            <Globe2 size={14} />
            {job.workplace}
          </span>
        </div>
        <div className="job-tags">
          <span>{job.level}</span>
          {isActivePromotion(job) && job.sponsoredPlacement && <span className="sponsored-tag">Sponsored</span>}
          {isActivePromotion(job) && job.visaSponsored && <span className="visa-sponsored-tag">Visa-sponsored</span>}
          {job.visa && (
            <span className="visa-tag">
              <Globe2 size={12} /> Visa sponsorship
            </span>
          )}
          {job.relocation && <span>Relocation support</span>}
        </div>
      </div>
      <div className="job-side">
        <strong>{job.salary}</strong>
        <button
          className="save-btn"
          aria-label="Save job"
          onClick={() => toggleSave(job.id)}
        >
          <Bookmark
            size={18}
            fill={saved.includes(job.id) ? 'currentColor' : 'none'}
          />
        </button>
        <button className="text-link" onClick={() => openJob(job)}>
          View job <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );

  const header = (
    <header className="topbar">
      <button className="brand" onClick={() => go('home')}>
        <span className="brand-icon">
          <Globe2 size={22} />
        </span>
        <span>
          VisaPath<span className="brand-light">Jobs</span>
          <small>WORK WITHOUT BORDERS</small>
        </span>
      </button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <button onClick={() => go('jobs')}>Find jobs</button>
        <button onClick={() => go('visa')}>Visa sponsorship</button>
        <button onClick={() => go('resources')}>Career resources</button>
        <button onClick={() => go('pricing')}>Pricing</button>
        <button onClick={() => go('alerts')}>Job alerts</button>
        {user?.role && <button onClick={() => go('seo-admin')}>Growth & SEO</button>}
        {user?.role && <button onClick={() => go('launch-plan')}>90-day Launch Plan</button>}
        {user?.role && <button onClick={() => go('content-studio')}>AI Content Studio</button>}
        {user?.role && <button onClick={() => go('pricing')}>Pricing Strategy</button>}</nav>
      <div className="header-actions">
        <button
          className="icon-btn"
          onClick={() => setDark(!dark)}
          aria-label="Toggle theme"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {user ? (
          <>
            <button className="dashboard-link" onClick={() => go('dashboard')}>
              Dashboard
            </button>
            {user.role && <button className="dashboard-link" onClick={() => go('admin')}>Admin</button>}
            <button className="avatar" onClick={() => go('dashboard')}>
              {(user.name || user.email || 'U').slice(0, 1).toUpperCase()}
            </button>
          </>
        ) : (
          <>
            <button className="login-btn" onClick={signIn}>
              Log in
            </button>
            <button className="primary small" onClick={signIn}>
              Get started <ArrowRight size={15} />
            </button>
          </>
        )}
        <button
          className="menu-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );

  const searchPanel = (
    <div className="search-panel">
      <label>
        <Search size={18} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Job title, skill or company"
        />
      </label>
      <label>
        <MapPin size={18} />
        <input
          value={place}
          onChange={e => setPlace(e.target.value)}
          placeholder="City or country"
        />
      </label>
      <button className="primary" onClick={() => go('jobs')}>
        Search jobs <ArrowRight size={16} />
      </button>
    </div>
  );

  const home = (
    <>
      <section className="hero">
        <div className="hero-grid"></div>
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot"></span> YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h1>
            Find work that
            <br />
            <em>moves you forward.</em>
          </h1>
          <p>
            Discover trusted opportunities at home and around the world. Find
            employers who value your skills — and explore visa-sponsored roles
            with confidence.
          </p>
          {searchPanel}
          <div className="hero-proof">
            <span>
              <ShieldCheck size={15} /> Employer checks
            </span>
            <span>
              <Globe2 size={15} /> 6 destination markets
            </span>
            <span>
              <Users size={15} /> Built for ambitious talent
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="globe-graphic">
            <div className="globe-lines"></div>
            <div className="globe-land"></div>
            <div className="globe-pin pin-one">
              <MapPin size={17} />
            </div>
            <div className="globe-pin pin-two">
              <BriefcaseBusiness size={16} />
            </div>
            <div className="globe-pin pin-three">
              <Sparkles size={16} />
            </div>
          </div>
          <div className="float-card float-top">
            <span className="float-icon green">
              <BadgeCheck size={17} />
            </span>
            <div>
              <b>Verified employers</b>
              <small>Trust before you apply</small>
            </div>
          </div>
          <div className="float-card float-bottom">
            <span className="float-icon blue">
              <Globe2 size={17} />
            </span>
            <div>
              <b>Global opportunities</b>
              <small>Across 6 countries</small>
            </div>
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div>
          <strong>30</strong>
          <span>Sample opportunities</span>
        </div>
        <div>
          <strong>6</strong>
          <span>Markets covered</span>
        </div>
        <div>
          <strong>5</strong>
          <span>Employer profiles</span>
        </div>
        <div>
          <strong>100%</strong>
          <span>Listings reviewed before publishing</span>
        </div>
      </section>
      <section className="section featured-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow muted">HANDPICKED OPPORTUNITIES</div>
            <h2>Jobs worth a closer look</h2>
            <p>
              Explore a selection of roles from local employers and
              international teams.
            </p>
          </div>
          <button className="outline-btn" onClick={() => go('jobs')}>
            Explore all jobs <ArrowRight size={15} />
          </button>
        </div>
        <div className="featured-grid">
          {featured.map(job => (
            <div className="featured-card" key={job.id}>
              <div className="featured-top">
                <span className="feature-label">
                  {isActivePromotion(job) && job.visaSponsored ? 'VISA-SPONSORED' : isActivePromotion(job) && job.sponsoredPlacement ? 'SPONSORED PLACEMENT' : job.visa ? 'VISA SPONSORSHIP' : 'FEATURED ROLE'}
                </span>
                <button onClick={() => toggleSave(job.id)}>
                  <Bookmark size={17} />
                </button>
              </div>
              <div className="company-mark large">
                {job.company
                  .split(' ')
                  .map(s => s[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <div className="featured-location">
                <MapPin size={14} />
                {job.location}, {job.country}
              </div>
              <div className="featured-bottom">
                <strong>{job.salary}</strong>
                <button onClick={() => openJob(job)}>
                  View role <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="visa-banner">
        <div className="visa-symbol">
          <Globe2 size={38} />
          <span></span>
        </div>
        <div>
          <div className="eyebrow light">YOUR GLOBAL CAREER, IN REACH</div>
          <h2>
            Ready to take your career
            <br />
            across borders?
          </h2>
          <p>
            Explore roles that mention visa support, relocation and
            international hiring pathways.
          </p>
          <button className="white-btn" onClick={() => go('visa')}>
            Explore visa-sponsored jobs <ArrowRight size={16} />
          </button>
        </div>
        <div className="banner-countries">
          <span>UK</span>
          <span>CA</span>
          <span>DE</span>
          <span>UAE</span>
          <span>US</span>
          <span>AU</span>
        </div>
      </section>
      <section className="section steps-section">
        <div className="section-heading centered">
          <div>
            <div className="eyebrow muted">A CLEARER WAY TO MOVE</div>
            <h2>Your next move, made simpler</h2>
            <p>
              From first search to confident application, keep your job journey
              organised.
            </p>
          </div>
        </div>
        <div className="steps-grid">
          <div>
            <span>01</span>
            <SearchCheck />
            <h3>Discover</h3>
            <p>
              Search opportunities by skill, location, work style and career
              level.
            </p>
          </div>
          <div>
            <span>02</span>
            <ShieldCheck />
            <h3>Check</h3>
            <p>
              Look for employer verification and review sponsorship evidence.
            </p>
          </div>
          <div>
            <span>03</span>
            <Send />
            <h3>Apply</h3>
            <p>Submit applications and keep your progress in one place.</p>
          </div>
          <div>
            <span>04</span>
            <TrendingUp />
            <h3>Move forward</h3>
            <p>Use career resources and alerts to keep momentum going.</p>
          </div>
        </div>
      </section>
      <section className="newsletter">
        <div>
          <div className="eyebrow light">THE RIGHT ROLE, RIGHT ON TIME</div>
          <h2>
            Make your next opportunity
            <br />
            the one you hear about first.
          </h2>
          <p>Get a thoughtful weekly selection of jobs and career guidance.</p>
        </div>
        <form
          onSubmit={e => {
            e.preventDefault();
            setNotice(
              'Thanks — newsletter sign-up has been recorded in this demo.'
            );
            setEmailCapture('');
          }}
        >
          <input
            type="email"
            required
            value={emailCapture}
            onChange={e => setEmailCapture(e.target.value)}
            placeholder="Your email address"
          />
          <button className="primary">
            Join the list <ArrowRight size={15} />
          </button>
          <small>No spam. Unsubscribe whenever you like.</small>
        </form>
      </section>
    </>
  );

  const listings = (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow muted">OPPORTUNITY STARTS WITH A SEARCH</div>
        <h1>Find your next role</h1>
        <p>
          Search opportunities from local teams and international employers.
        </p>
        {searchPanel}
      </div>
      <div className="listing-toolbar">
        <div>
          <strong>{filteredJobs.length} opportunities</strong>
          <span> · Updated regularly</span>
        </div>
        <div className="toolbar-actions">
          <button
            className="outline-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          <select value={sort} onChange={e => setSort(e.target.value)}>
            <option>Newest</option>
            <option>Salary: high to low</option>
          </select>
        </div>
      </div>
      <div className="listing-layout">
        <aside className={showFilters ? 'filter-panel show' : 'filter-panel'}>
          <div className="filter-title">
            Refine results{' '}
            <button
              onClick={() => {
                setCountry('All countries');
                setWorkplace('All work styles');
                setCategory('All categories');
                setVisaOnly(false);
                setPlace('');
              }}
            >
              Clear all
            </button>
          </div>
          <label>
            Country
            <select value={country} onChange={e => setCountry(e.target.value)}>
              {countries.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Work style
            <select
              value={workplace}
              onChange={e => setWorkplace(e.target.value)}
            >
              {['All work styles', 'On-site', 'Hybrid', 'Remote'].map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {categories.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="premium-filter">
            <div>
              <LockKeyhole size={15} /> Visa sponsorship
            </div>
            <p>
              Unlock full sponsorship details and application links with
              Premium.
            </p>
            <button
              onClick={() => {
                setVisaOnly(true);
                setNotice(
                  'Visa sponsorship titles are visible to everyone. Upgrade to unlock details and application links.'
                );
                go('pricing');
              }}
            >
              Unlock with Premium <ArrowRight size={13} />
            </button>
          </div>
          <label className="check-filter">
            <input
              type="checkbox"
              checked={visaOnly}
              onChange={e => setVisaOnly(e.target.checked)}
            />{' '}
            Show visa-related roles
          </label>
        </aside>
        <div className="job-list">
          {filteredJobs.map(job => jobCard(job))}
          {filteredJobs.length === 0 && (
            <div className="empty-state">
              <Search size={28} />
              <h3>No matching roles yet</h3>
              <p>Try broadening your search or clearing a filter.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );

  const detail = selectedJob && (
    <main className="page-wrap detail-wrap">
      <button className="back-link" onClick={() => go('jobs')}>
        ← Back to jobs
      </button>
      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-company">
            <div className="company-mark large">
              {selectedJob.company
                .split(' ')
                .map(s => s[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div>
              <h1>{selectedJob.title}</h1>
              <p>
                {selectedJob.company} · {selectedJob.location},{' '}
                {selectedJob.country}
              </p>
            </div>
          </div>
          <div className="detail-badges">
            {selectedJob.verified && (
              <span className="verified">
                <ShieldCheck size={14} /> Verified employer
              </span>
            )}
            {selectedJob.sponsorVerified && (
              <span className="visa-tag">
                <BadgeCheck size={14} /> Sponsor details marked verified
              </span>
            )}
          </div>
          <div className="warning-note">
            <AlertTriangle size={18} />
            <p>
              <strong>Stay safe while applying.</strong> Never pay an employer
              or recruiter to secure a job, interview or visa. Verify all
              sponsorship and immigration information with official government
              sources.
            </p>
          </div>
          <h2>About the role</h2>
          <p>{selectedJob.description}</p>
          <h2>What you'll bring</h2>
          <ul>
            {selectedJob.requirements.map(r => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <h2>Role overview</h2>
          <div className="overview-grid">
            <div>
              <small>Employment</small>
              <b>{selectedJob.type}</b>
            </div>
            <div>
              <small>Work style</small>
              <b>{selectedJob.workplace}</b>
            </div>
            <div>
              <small>Experience</small>
              <b>{selectedJob.level}</b>
            </div>
            <div>
              <small>Salary range</small>
              <b>{selectedJob.salary}</b>
            </div>
          </div>
          {selectedJob.visa && (
            <div className="sponsor-box">
              <h3>
                <Globe2 size={18} /> Visa & relocation information
              </h3>
              <p>
                This listing indicates potential visa support:{' '}
                <strong>{selectedJob.visaType}</strong>. Sponsorship is subject
                to employer confirmation, role eligibility and immigration
                rules. Always verify against the relevant official registry.
              </p>
              {profile.membership === 'premium' ? (
                <p className="premium-unlocked">
                  <CheckCircle2 size={15} /> Premium access enabled — review the
                  employer's application instructions before proceeding.
                </p>
              ) : (
                <button className="primary" onClick={() => go('pricing')}>
                  Unlock sponsorship details <LockKeyhole size={15} />
                </button>
              )}
            </div>
          )}
          <div className="report-line">
            <span>Concerned this listing may be misleading?</span>
            <button
              onClick={() => {
                const reason = window.prompt(
                  'What concerns you about this job?'
                );
                if (reason) {
                  setReportReason(reason);
                  api
                    .post('/api/reports', { jobId: selectedJob.id, reason })
                    .then(() => setNotice('Report submitted for review.'))
                    .catch(() => setNotice('Could not submit report.'));
                }
              }}
            >
              Report this job
            </button>
          </div>
        </div>
        <aside className="apply-card">
          <div className="eyebrow muted">THE OPPORTUNITY</div>
          <h2>{selectedJob.salary}</h2>
          <p>{selectedJob.title}</p>
          <button
            className="primary full"
            onClick={() => beginApply(selectedJob)}
          >
            Apply for this role <ArrowRight size={16} />
          </button>
          <button
            className="outline-btn full"
            onClick={() => toggleSave(selectedJob.id)}
          >
            <Bookmark size={15} /> Save job
          </button>
          <div className="apply-divider"></div>
          <div className="apply-fact">
            <MapPin size={15} />
            {selectedJob.location}, {selectedJob.country}
          </div>
          <div className="apply-fact">
            <Clock3 size={15} />
            Posted {selectedJob.postedAt}
          </div>
          <div className="apply-fact">
            <ShieldCheck size={15} />
            Employer review status:{' '}
            {selectedJob.verified ? 'Verified listing' : 'Not verified'}
          </div>
          <small>
            VisaPath Jobs is not an immigration adviser. Confirm all visa claims
            with official authorities.
          </small>
        </aside>
      </div>
    </main>
  );

  const visaHub = (
    <main className="page-wrap">
      <div className="page-intro visa-intro">
        <div className="eyebrow muted">
          MAKE YOUR INTERNATIONAL MOVE INFORMED
        </div>
        <h1>Visa sponsorship hub</h1>
        <p>
          Explore roles that indicate sponsorship or relocation support. Job
          titles remain visible to everyone; full details and apply links are a
          Premium feature.
        </p>
      </div>
      <div className="country-grid">
        {[
          {
            c: 'United Kingdom',
            code: 'UK',
            count: jobs.filter(j => j.country === 'United Kingdom').length,
            visa: 'Skilled Worker',
          },
          {
            c: 'Canada',
            code: 'CA',
            count: jobs.filter(j => j.country === 'Canada').length,
            visa: 'Employer-supported work permits',
          },
          {
            c: 'Germany',
            code: 'DE',
            count: jobs.filter(j => j.country === 'Germany').length,
            visa: 'EU Blue Card / skilled worker',
          },
          {
            c: 'United Arab Emirates',
            code: 'UAE',
            count: jobs.filter(j => j.country === 'United Arab Emirates')
              .length,
            visa: 'UAE employment visa',
          },
          {
            c: 'United States',
            code: 'US',
            count: jobs.filter(j => j.country === 'United States').length,
            visa: 'Employer-sponsored pathways',
          },
          {
            c: 'Australia',
            code: 'AU',
            count: jobs.filter(j => j.country === 'Australia').length,
            visa: 'Employer-sponsored pathways',
          },
        ].map(x => (
          <button
            className="country-card"
            key={x.code}
            onClick={() => {
              setCountry(x.c);
              setVisaOnly(true);
              go('jobs');
            }}
          >
            <span>{x.code}</span>
            <h3>{x.c}</h3>
            <p>{x.visa}</p>
            <b>
              {x.count} listed roles <ArrowRight size={14} />
            </b>
          </button>
        ))}
      </div>
      <div className="sponsor-list-head">
        <div>
          <div className="eyebrow muted">INTERNATIONAL OPPORTUNITIES</div>
          <h2>Visa-related job titles</h2>
        </div>
        <span className="locked-label">
          <LockKeyhole size={14} /> Details for Premium
        </span>
      </div>
      <div className="job-list visa-list">
        {jobs
          .filter(j => j.visa)
          .sort((a, b) => Number(isActivePromotion(b) && b.visaSponsored) - Number(isActivePromotion(a) && a.visaSponsored) || comparePromotions(a, b))
          .map(j => (
            <article className="job-card" key={j.id}>
              <div className="company-mark">
                {j.company
                  .split(' ')
                  .map(s => s[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="job-main">
                <div className="job-meta">
                  {isActivePromotion(j) && j.visaSponsored && <span className="visa-sponsored-tag">Visa-sponsored</span>}
                  {isActivePromotion(j) && j.sponsoredPlacement && <span className="sponsored-tag">Sponsored</span>}
                  <span>{j.country}</span>
                  <span>·</span>
                  <span>{j.postedAt}</span>
                </div>
                <button className="job-title" onClick={() => openJob(j)}>
                  {j.title}
                </button>
                <div className="company-line">
                  {j.company}{' '}
                  {j.verified && (
                    <span className="verified">
                      <ShieldCheck size={13} /> Verified
                    </span>
                  )}
                </div>
                <div className="job-facts">
                  <span>
                    <MapPin size={14} />
                    {j.location}
                  </span>
                  <span>
                    <BriefcaseBusiness size={14} />
                    {j.type}
                  </span>
                </div>
              </div>
              <div className="job-side">
                <span className="locked-label">
                  <LockKeyhole size={13} /> Premium details
                </span>
                <button className="text-link" onClick={() => go('pricing')}>
                  Unlock <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
      </div>
      <div className="disclaimer">
        <ShieldCheck size={18} />
        <p>
          <strong>Important:</strong> A job advert or badge is not a visa
          guarantee. Sponsorship status, occupation eligibility and immigration
          rules can change. Always check the official government register and
          obtain written confirmation from the employer.
        </p>
      </div>
    </main>
  );

  const pricing = (
    <main className="page-wrap">
      <div className="page-intro centered">
        <div className="eyebrow muted">INVEST IN YOUR NEXT MOVE</div>
        <h1>
          Choose the support that
          <br />
          moves you forward
        </h1>
        <p>
          Start free. Upgrade when you need more reach, speed and global
          opportunity detail.
        </p>
      </div>
      <div className="pricing-grid">
        <div className="price-card">
          <span className="plan-label">ESSENTIAL</span>
          <h2>Free</h2>
          <p>For exploring opportunities and getting started.</p>
          <div className="price-amount">
            ₦0 <small>/ forever</small>
          </div>
          <button
            className="outline-btn full"
            onClick={() => (user ? go('dashboard') : signIn())}
          >
            Get started free
          </button>
          <ul>
            <li>
              <CheckCircle2 />
              Browse and apply to local jobs
            </li>
            <li>
              <CheckCircle2 />
              10 applications per month
            </li>
            <li>
              <CheckCircle2 />
              Weekly job alerts
            </li>
            <li>
              <CheckCircle2 />
              Save jobs and track applications
            </li>
            <li className="muted-feature">
              <LockKeyhole />
              Visa sponsorship details locked
            </li>
            <li className="muted-feature">
              <LockKeyhole />
              High-paying roles locked
            </li>
            <li className="muted-feature">
              <LockKeyhole />
              CV review tools not included
            </li>
            <li>
              <CheckCircle2 />
              Advertising supported
            </li>
          </ul>
        </div>
        <div className="price-card premium-price">
          <span className="popular-label">MOST VALUE</span>
          <span className="plan-label">GLOBAL ADVANTAGE</span>
          <h2>Premium</h2>
          <p>For serious job seekers ready to move faster.</p>
          <div className="price-amount">
            ₦4,900 <small>/ month</small>
          </div>
          <div className="annual-note">or ₦49,000 yearly — save 2 months</div>
          <button
            className="primary full"
            onClick={() =>
              setNotice(
                'Premium payments are processed securely through Flutterwave. Visit Pricing to choose your plan.'
              )
            }
          >
            Start 7-day free trial <ArrowRight size={15} />
          </button>
          <ul>
            <li>
              <CheckCircle2 />
              Everything in Free
            </li>
            <li>
              <CheckCircle2 />
              Visa sponsorship details and apply links
            </li>
            <li>
              <CheckCircle2 />
              High-paying jobs and early access
            </li>
            <li>
              <CheckCircle2 />
              Unlimited applications
            </li>
            <li>
              <CheckCircle2 />
              Instant email / WhatsApp alerts
            </li>
            <li>
              <CheckCircle2 />
              CV review and resume builder
            </li>
            <li>
              <CheckCircle2 />
              Priority employer profile
            </li>
            <li>
              <CheckCircle2 />
              Ad-free experience
            </li>
          </ul>
        </div>
      </div>
      <p className="pricing-footnote">
        Prices shown are launch placeholders in Nigerian naira. Payment
        processing and recurring billing require merchant credentials and final
        commercial approval.
      </p>
    </main>
  );

  const dashboard = (
    <main className="page-wrap">
      <div className="dashboard-head">
        <div>
          <div className="eyebrow muted">YOUR CAREER SPACE</div>
          <h1>
            Welcome{user?.name ? ' back, ' + user.name.split(' ')[0] : ''}
          </h1>
          <p>Keep your profile sharp and your next application within reach.</p>
        </div>
        <span
          className={
            profile.membership === 'premium'
              ? 'member-pill premium-pill'
              : 'member-pill'
          }
        >
          {profile.membership === 'premium' ? (
            <Sparkles size={14} />
          ) : (
            <Star size={14} />
          )}{' '}
          {profile.membership === 'premium' ? 'Premium member' : 'Free member'}
        </span>
      </div>
      <div className="dashboard-grid">
        <aside className="dash-nav">
          <button className="active">
            <LayoutDashboard />
            Overview
          </button>
          <button onClick={() => go('jobs')}>
            <Search />
            Find jobs
          </button>
          <button onClick={() => go('employer')}>
            <Building2 />
            Employer portal
          </button>
          <button onClick={() => go('pricing')}>
            <Sparkles />
            Upgrade plan
          </button>
          <button onClick={() => go('alerts')}>
            <Bell />
            Job alerts
          </button>
          <button onClick={() => { go('access-check'); checkAccountAccess(); }}>
            <ShieldCheck />
            Account access check
          </button>
          <button onClick={signOut}>
            <LogOut />
            Sign out
          </button>
        </aside>
        <div className="dash-content">
          <div className="metric-grid">
            <div>
              <small>Applications</small>
              <strong>{applicationCount}</strong>
              <span>This month</span>
            </div>
            <div>
              <small>Saved jobs</small>
              <strong>{saved.length}</strong>
              <span>Your shortlist</span>
            </div>
            <div>
              <small>Profile status</small>
              <strong>{profile.name ? 'Ready' : 'Incomplete'}</strong>
              <span>Complete your profile</span>
            </div>
          </div>
          <div className="dash-panel">
            <div className="panel-heading">
              <div>
                <h2>Your profile</h2>
                <p>Help employers understand what you bring.</p>
              </div>
              <BadgeCheck size={20} />
            </div>
            <label>
              Full name
              <input
                value={profileName}
                onChange={e => setProfileName(e.target.value)}
                placeholder={user?.name || 'Your full name'}
              />
            </label>
            <label>
              Account type
              <select
                value={accountType}
                onChange={e => setAccountType(e.target.value)}
              >
                <option value="seeker">Job seeker</option>
                <option value="employer">Employer / recruiter</option>
              </select>
            </label>
            <label>
              Professional summary
              <textarea
                rows={3}
                value={profile.bio || ''}
                onChange={e => setProfile({ ...profile, bio: e.target.value })}
                placeholder="A short summary of your skills and experience"
              />
            </label>
            <button className="primary" onClick={saveProfile}>
              Save profile <ArrowRight size={15} />
            </button>
          </div>
          <div className="dash-panel">
            <div className="panel-heading">
              <div>
                <h2>Your CV</h2>
                <p>Upload a PDF CV (maximum 5 MB).</p>
              </div>
              <FileText size={20} />
            </div>
            <label className="upload-zone">
              <UploadCloud />
              <span>{profile.cvPath || 'Choose a CV file'}</span>
              <small>PDF recommended</small>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={e => handleCv(e.target.files?.[0])}
              />
            </label>
          </div>
          <div className="dash-panel">
            <div className="panel-heading">
              <div>
                <h2>Application tracker</h2>
                <p>Recent applications submitted through VisaPath.</p>
              </div>
              <button className="text-link" onClick={() => go('jobs')}>
                Find more <ArrowRight size={14} />
              </button>
            </div>
            {applications.length ? (
              applications.map((a, i) => (
                <div className="application-row" key={i}>
                  <div>
                    <b>{a.jobTitle}</b>
                    <small>
                      {a.company} · {new Date(a.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                  <span>{a.status || 'Submitted'}</span>
                </div>
              ))
            ) : (
              <div className="empty-inline">
                No applications yet. Your next opportunity could be one search
                away.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );

  const employer = (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow muted">FOR TEAMS THAT ARE GROWING</div>
        <h1>Find the people who move you forward.</h1>
        <p>
          Publish a clear opportunity, show candidates who you are and manage
          applications in one place.
        </p>
      </div>
      <div className="employer-layout">
        <div className="dash-panel">
          <h2>Post a job</h2>
          <p>Every listing is reviewed by our team before publication.</p>
          <JobForm onSubmit={submitJob} />
        </div>
        <aside className="employer-aside">
          <Building2 size={28} />
          <h3>Employer portal</h3>
          <p>Reach relevant candidates locally and internationally.</p>
          <div className="employer-tier">
            <b>Standard listing</b>
            <strong>₦15,000</strong>
            <small>30-day listing · Admin review</small>
          </div>
          <div className="employer-tier featured-tier">
            <b>Featured listing</b>
            <strong>₦35,000</strong>
            <small>Priority placement · 30 days</small>
          </div>
          <div className="employer-tier">
            <b>Urgent listing</b>
            <strong>₦25,000</strong>
            <small>Urgent label · 30 days</small>
          </div>
          <button
            className="primary full"
            onClick={() =>
              setNotice(
                'Employer listing checkout will activate once a payment provider is connected.'
              )
            }
          >
            Choose a listing package
          </button>
        </aside>
      </div>
      <div className="disclaimer">
        <ShieldCheck size={18} />
        <p>
          Employers must provide verifiable business details and agree not to
          request application, interview or recruitment fees from candidates.
          Listings remain pending until approved.
        </p>
      </div>
    </main>
  );

  const resources = (
    <main className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow muted">THE CAREER FIELD GUIDE</div>
        <h1>Make your next move a stronger one.</h1>
        <p>
          Practical guidance for job searching, applications and international
          career planning.
        </p>
      </div>
      <div className="blog-grid">
        {blogPosts.map((b, i) => (
          <article className="blog-card" key={b.id}>
            <div className={'blog-art art-' + i}>
              <span>
                {i === 0 ? (
                  <FileText />
                ) : i === 1 ? (
                  <Globe2 />
                ) : (
                  <ShieldCheck />
                )}
              </span>
              <small>{b.category}</small>
            </div>
            <div className="blog-copy">
              <div className="job-meta">{b.read}</div>
              <h2>{b.title}</h2>
              <p>{b.excerpt}</p>
              <button
                className="text-link"
                onClick={() =>
                  setNotice('This resource is being prepared for publication.')
                }
              >
                Read article <ArrowRight size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );

  return (
    <div className={dark ? 'app-shell dark' : 'app-shell'}>
      {header}
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}
      {page === 'home' && home}
      {page === 'jobs' && listings}
      {page === 'detail' && detail}
      {page === 'visa' && visaHub}
      {page === 'pricing' && <PricingStrategy user={user} onSignIn={signIn} onNotice={setNotice} />}
      {page === 'alerts' && <PremiumAlerts user={user} premium={profile.membership === 'premium' || profile.membership === 'premium_trial'} onSignIn={signIn} onNotice={setNotice} />}
      {page === 'seo-admin' && <AdSeo user={user} premium={profile.membership === 'premium' || profile.membership === 'premium_trial'} page={page} onNotice={setNotice} />}
      {page === 'launch-plan' && user?.role && <LaunchPlan onNotice={setNotice} />}
      {page === 'content-studio' && user?.role && <ContentStudio onNotice={setNotice} />}
      {page === 'dashboard' && dashboard}
      {page === 'access-check' && (
        <main className="page-wrap">
          <div className="dashboard-head">
            <div>
              <div className="eyebrow muted">ACCOUNT DIAGNOSTICS</div>
              <h1>Admin access check</h1>
              <p>Confirm which VisaPath Jobs account is signed in and whether it has an administrator role.</p>
            </div>
          </div>
          <section className="dash-panel" aria-live="polite">
            {accessCheckLoading && <p>Checking your signed-in account and role…</p>}
            {accessCheckError && <p role="alert">{accessCheckError}</p>}
            {accessCheck && (
              <>
                <div className="panel-heading">
                  <div>
                    <h2>Signed-in account</h2>
                    <p>{accessCheck.name || 'VisaPath Jobs user'}</p>
                  </div>
                  <BadgeCheck size={20} />
                </div>
                <p><strong>Email:</strong> {accessCheck.email || 'Not provided by sign-in'}</p>
                <p><strong>Assigned role:</strong> {accessCheck.role || 'No staff role assigned'}</p>
                <p><strong>Role source:</strong> {accessCheck.roleSource || 'None'}</p>
                <p><strong>Admin dashboard access:</strong> {accessCheck.hasAdminAccess ? 'Yes' : 'No'}</p>
                {accessCheck.hasAdminAccess && (
                  <button className="primary" onClick={() => go('admin')}>Open Admin Dashboard <ArrowRight size={15} /></button>
                )}
                {!accessCheck.hasAdminAccess && (
                  <p>Your account is signed in, but the platform has not assigned it the admin or owner role. This check does not change permissions. If this email is the verified AppDeploy app-owner email, the owner role may need to be reconciled by AppDeploy support.</p>
                )}
              </>
            )}
            {!accessCheckLoading && (
              <button className="primary" onClick={checkAccountAccess}>Run check again <ArrowRight size={15} /></button>
            )}
            <button className="text-link" onClick={() => go('dashboard')}>Back to dashboard</button>
          </section>
        </main>
      )}
      {page === 'employer' && <EmployerAdmin mode="employer" user={user} onSignIn={signIn} onNotice={setNotice} />}
      {page === 'admin' && <EmployerAdmin mode="admin" user={user} onSignIn={signIn} onNotice={setNotice} />}
      {page === 'resources' && resources}
      {page !== 'seo-admin' && <AdSeo user={user} premium={profile.membership === 'premium' || profile.membership === 'premium_trial'} page={page} onNotice={setNotice} />}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="brand">
              <span className="brand-icon">
                <Globe2 size={21} />
              </span>
              <span>
                VisaPath<span className="brand-light">Jobs</span>
                <small>WORK WITHOUT BORDERS</small>
              </span>
            </div>
            <p>Better opportunities. Clearer journeys. More confident moves.</p>
          </div>
          <div>
            <b>Explore</b>
            <button onClick={() => go('jobs')}>Find jobs</button>
            <button onClick={() => go('visa')}>Visa sponsorship</button>
            <button onClick={() => go('pricing')}>Membership</button>
            <button onClick={() => go('resources')}>Partner resources</button>
            <button onClick={() => setNotice('About VisaPath Jobs: a platform for discovering local and international job opportunities.')}>About</button>
            <button onClick={() => setNotice('Contact VisaPath Jobs through the support contact configured by the site owner.')}>Contact</button>
            <button onClick={() => setNotice('Privacy and cookie information is available in the Cookie Policy and privacy settings.')}>Privacy & cookies</button>
          </div>
          <div>
            <b>For employers</b>
            <button onClick={() => go('employer')}>Post a job</button>
            <button onClick={() => go('employer')}>Employer portal</button>
          </div>
          <div>
            <b>Resources</b>
            <button onClick={() => go('resources')}>Career guides</button>
            <button
              onClick={() =>
                setNotice(
                  'Privacy policy draft: VisaPath Jobs handles personal information for recruitment services and will publish its final NDPR/GDPR policy before launch.'
                )
              }
            >
              Privacy
            </button>
            <button
              onClick={() =>
                setNotice(
                  'Terms of service draft will be published before public launch.'
                )
              }
            >
              Terms & safety
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 VisaPath Jobs. All rights reserved.</span>
          <span>
            <ShieldCheck size={14} /> Safety first. Never pay to get a job.
          </span>
          <span>Made for ambitious careers everywhere.</span>
        </div>
      </footer>
      {applicationJob && (
        <div className="modal-backdrop">
          <div className="modal">
            <button
              className="modal-close"
              onClick={() => setApplicationJob(null)}
            >
              <X />
            </button>
            <div className="eyebrow muted">APPLICATION</div>
            <h2>{applicationJob.title}</h2>
            <p>
              {applicationJob.company} · {applicationJob.location}
            </p>
            <label>
              Cover letter
              <textarea
                rows={6}
                value={cover}
                onChange={e => setCover(e.target.value)}
                placeholder="Tell the employer why you're a strong fit..."
              />
            </label>
            <button
              className="primary full"
              onClick={submitApplication}
              disabled={!cover.trim()}
            >
              Submit application <Send size={15} />
            </button>
          </div>
        </div>
      )}
      <div className="cookie-note">
        <span>We use essential cookies to keep the service working.</span>
        <button onClick={() => setNotice('Cookie preferences saved.')}>
          Accept
        </button>
      </div>
    </div>
  );
}

function JobForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    country: 'Nigeria',
    type: 'Full-time',
    workplace: 'On-site',
    category: 'Technology',
    salary: '',
    description: '',
    requirements: '',
    visa: false,
    visaType: '',
    sponsorUrl: '',
    closingDate: '',
  });
  const update = (key: string, value: any) =>
    setForm(f => ({ ...f, [key]: value }));
  return (
    <form
      className="job-form"
      onSubmit={e => {
        e.preventDefault();
        onSubmit({
          ...form,
          requirements: form.requirements.split('\n').filter(Boolean),
        });
      }}
    >
      <label>
        Job title
        <input
          required
          value={form.title}
          onChange={e => update('title', e.target.value)}
          placeholder="e.g. Senior Software Engineer"
        />
      </label>
      <label>
        Company name
        <input
          required
          value={form.company}
          onChange={e => update('company', e.target.value)}
          placeholder="Registered business name"
        />
      </label>
      <div className="form-two">
        <label>
          City
          <input
            required
            value={form.location}
            onChange={e => update('location', e.target.value)}
          />
        </label>
        <label>
          Country
          <select
            value={form.country}
            onChange={e => update('country', e.target.value)}
          >
            {[
              'Nigeria',
              'United Kingdom',
              'Canada',
              'Germany',
              'United Arab Emirates',
              'United States',
              'Australia',
            ].map(x => (
              <option>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-two">
        <label>
          Employment type
          <select
            value={form.type}
            onChange={e => update('type', e.target.value)}
          >
            {[
              'Full-time',
              'Part-time',
              'Contract',
              'Temporary',
              'Internship',
            ].map(x => (
              <option>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Work style
          <select
            value={form.workplace}
            onChange={e => update('workplace', e.target.value)}
          >
            {['On-site', 'Hybrid', 'Remote'].map(x => (
              <option>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Category
        <input
          value={form.category}
          onChange={e => update('category', e.target.value)}
        />
      </label>
      <label>
        Salary range
        <input
          value={form.salary}
          onChange={e => update('salary', e.target.value)}
          placeholder="e.g. ₦4m–₦5m per year"
        />
      </label>
      <label>
        Job description
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={e => update('description', e.target.value)}
        />
      </label>
      <label>
        Requirements (one per line)
        <textarea
          rows={4}
          value={form.requirements}
          onChange={e => update('requirements', e.target.value)}
        />
      </label>
      <label className="check-filter">
        <input
          type="checkbox"
          checked={form.visa}
          onChange={e => update('visa', e.target.checked)}
        />{' '}
        This role may offer visa sponsorship
      </label>
      {form.visa && (
        <>
          <label>
            Visa type / route
            <input
              value={form.visaType}
              onChange={e => update('visaType', e.target.value)}
            />
          </label>
          <label>
            Official sponsor registry / evidence URL
            <input
              value={form.sponsorUrl}
              onChange={e => update('sponsorUrl', e.target.value)}
              placeholder="https://..."
            />
          </label>
        </>
      )}
      <label>
        Closing date
        <input
          type="date"
          value={form.closingDate}
          onChange={e => update('closingDate', e.target.value)}
        />
      </label>
      <button className="primary" type="submit">
        Submit for verification <ArrowRight size={15} />
      </button>
    </form>
  );
}

export default App;
