import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, Download, FileText, Film, Mail, Megaphone, RefreshCw } from 'lucide-react';
import './ContentCalendar.css';

type Asset = { id: string; day: number; channel: string; title: string; detail: string; status: 'planned' | 'drafting' | 'ready' | 'published' };
type DayState = { jobs: boolean; story: boolean; outreach: boolean };
const blogPlan = [
  ['Top 10 Countries Offering Visa Sponsorship Jobs', 'visa sponsorship jobs', 'Compare common routes, in-demand roles and sponsor checks across ten destinations.'],
  ['How to Spot Fake Job Offers (10 Red Flags)', 'fake job offers', 'Explain payment requests, fake domains, pressure tactics and employer checks.'],
  ['How to Write a CV That Passes ATS', 'ATS-friendly CV', 'Cover readable formatting, truthful keywords and achievement-led bullets.'],
  ['Visa Sponsorship Jobs in Canada (2026 Guide)', 'visa sponsorship jobs in Canada', 'Explain employer-supported routes and how to verify a genuine vacancy.'],
  ['UK Skilled Worker Visa: Eligible Jobs and Salary', 'UK Skilled Worker visa jobs', 'Cover licensed sponsors, role eligibility and salary checks; link official guidance.'],
  ['Best Entry-Level Jobs With Relocation Support', 'entry-level jobs with relocation', 'Set realistic expectations and show how to assess relocation terms.'],
  ['Germany Opportunity Card and Jobs for Foreigners', 'Germany jobs for foreigners', 'Explain the opportunity-card route and distinguish it from employer sponsorship.'],
  ['Highest-Paying Remote Jobs Hiring Globally', 'high-paying remote jobs', 'Compare role families and flag country/payroll restrictions.'],
  ['How to Write a Cover Letter for Visa Jobs', 'cover letter for visa sponsorship jobs', 'Show how to explain fit, relocation readiness and relevant evidence.'],
  ['Jobs in UAE and Gulf With Visa Provided', 'UAE jobs with visa provided', 'Explain employer-sponsored residence processes and safe offer checks.'],
  ['Top Interview Questions and Answers (with Scripts)', 'job interview questions and answers', 'Give adaptable answer frameworks and examples.'],
  ['Job Search Checklist: Apply Smarter, Not Harder', 'international job search checklist', 'Provide a practical weekly workflow for targeted applications.']
] as const;
const videoPlan = [
  '3 fake job scam signs', 'Countries hiring nurses', '1 CV mistake to fix today', 'Site demo: how to search visa jobs',
  'Canada job of the week', 'UK sponsor list explained', 'Interview question: Why do you want to relocate?', 'Premium vs Free: what you unlock',
  'Germany jobs in 30 seconds', 'Remote jobs paying $3k+ (verify salary and location)', 'Cover letter opener that works', 'Success story or testimonial (only with permission)',
  'UAE jobs this week', '3 interview answers', 'Job search checklist walkthrough', 'Month recap: jobs posted and people hired'
];
const linkedinPlan = ['Week 1: CV/ATS practical tip', 'Week 1: verified job roundup', 'Week 2: Canada/UK hiring insight', 'Week 2: employer spotlight', 'Week 3: Germany/remote work insight', 'Week 3: cover-letter tip', 'Week 4: UAE/Gulf opportunity roundup', 'Week 4: month-end hiring recap'];
const emailPlan = ['Welcome + top 10 jobs + free visa guide PDF', 'Weekly digest + Canada/UK jobs', 'Digest + Premium trial offer', 'Digest + employer spotlight + EARLY40 reminder'];
const dayLabel = (n: number) => new Date(Date.now() + (n - 1) * 86400000).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const makeAssets = (): Asset[] => {
  const assets: Asset[] = [];
  for (let week = 0; week < 4; week++) {
    const start = week * 7 + 1;
    for (let i = 0; i < 3; i++) assets.push({ id: 'blog-' + (week * 3 + i), day: start + [0, 2, 4][i], channel: 'Blog', title: blogPlan[week * 3 + i][0], detail: 'Primary keyword: ' + blogPlan[week * 3 + i][1] + '. ' + blogPlan[week * 3 + i][2], status: 'planned' });
    for (let i = 0; i < 4; i++) assets.push({ id: 'video-' + (week * 4 + i), day: start + [1, 3, 5, 6][i], channel: 'Short video', title: videoPlan[week * 4 + i], detail: '30–60 seconds; repurpose to TikTok, Reels, Shorts and Facebook.', status: 'planned' });
    assets.push({ id: 'email-' + week, day: start + 3, channel: 'Email', title: emailPlan[week], detail: 'Thursday digest; include useful job cards, consent-based links and unsubscribe.', status: 'planned' });
    for (let i = 0; i < 2; i++) assets.push({ id: 'linkedin-' + (week * 2 + i), day: start + [1, 4][i], channel: 'LinkedIn', title: linkedinPlan[week * 2 + i], detail: 'Tuesday / Friday; include one useful insight and a relevant site link.', status: 'planned' });
  }
  return assets;
};
const defaultDays = (): Record<number, DayState> => Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i + 1, { jobs: false, story: false, outreach: false }]));
export function ContentCalendar({ onNotice }: { onNotice: (message: string) => void }) {
  const initialAssets = useMemo(makeAssets, []);
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [days, setDays] = useState<Record<number, DayState>>(defaultDays);
  const [selectedDay, setSelectedDay] = useState(1);
  const [showGuide, setShowGuide] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('visapath-content-calendar-v1');
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.assets)) setAssets(data.assets);
        if (data.days) setDays({ ...defaultDays(), ...data.days });
      }
    } catch { /* Keep the default editorial plan if local data is malformed. */ }
  }, []);
  useEffect(() => {
    localStorage.setItem('visapath-content-calendar-v1', JSON.stringify({ assets, days }));
  }, [assets, days]);
  const setDayTask = (key: keyof DayState, checked: boolean) => setDays(old => ({ ...old, [selectedDay]: { ...old[selectedDay], [key]: checked } }));
  const updateStatus = (id: string, status: Asset['status']) => setAssets(old => old.map(a => a.id === id ? { ...a, status } : a));
  const dayAssets = assets.filter(a => a.day === selectedDay);
  const completed = assets.filter(a => a.status === 'published').length;
  const exportCalendar = () => {
    const lines = ['VisaPath Jobs — 30-Day Content Calendar', 'Daily baseline: publish 5–10 verified jobs, create one Job of the Day story/status card, contact 20 employers.', '', ...assets.sort((a,b) => a.day-b.day).map(a => dayLabel(a.day) + ' | ' + a.channel + ' | ' + a.status.toUpperCase() + ' | ' + a.title + ' — ' + a.detail)];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'visapath-30-day-content-calendar.txt'; link.click(); URL.revokeObjectURL(url);
    onNotice('30-day content calendar exported.');
  };
  return <section className="cc-wrap">
    <div className="cc-head"><div><span className="lp-eyebrow">EDITORIAL OPERATIONS</span><h2>30-day content calendar</h2><p>Plan the publishing rhythm, track daily distribution and mark each asset through draft to publication. Progress saves in this browser.</p></div><button className="lp-export" onClick={exportCalendar}><Download size={15}/> Export calendar</button></div>
    <div className="cc-summary"><div><strong>{assets.length}</strong><span>planned content assets</span></div><div><strong>{completed}/{assets.length}</strong><span>published</span></div><div><strong>5–10</strong><span>verified jobs daily</span></div><div><strong>20</strong><span>employer contacts daily</span></div></div>
    <div className="cc-layout">
      <div className="cc-calendar"><div className="cc-month"><CalendarDays size={17}/> 30-day publishing run <span>Day {selectedDay} of 30</span></div><div className="cc-days">{Array.from({length:30},(_,i)=>i+1).map(day=>{const count=assets.filter(a=>a.day===day).length;return <button key={day} className={selectedDay===day?'active':''} onClick={()=>setSelectedDay(day)}><small>DAY</small><b>{day}</b><span>{count ? count+' assets' : 'Daily'}</span></button>})}</div></div>
      <div className="cc-day-detail"><span className="lp-eyebrow">{dayLabel(selectedDay)}</span><h3>Daily operating checklist</h3>
        {([['jobs','Publish 5–10 verified jobs to Telegram, WhatsApp, Facebook and X'],['story','Create one Job of the Day story/status card'],['outreach','Contact 20 employers or recruiters']] as [keyof DayState,string][]).map(([key,label])=><label className="cc-check" key={key}><input type="checkbox" checked={days[selectedDay][key]} onChange={e=>setDayTask(key,e.target.checked)}/>{days[selectedDay][key]?<CheckCircle2 size={17}/>:<Circle size={17}/>}<span>{label}</span></label>)}
        <h3 className="cc-assets-title">Scheduled content</h3>{dayAssets.length ? dayAssets.map(asset=><article className="cc-asset" key={asset.id}><div className="cc-asset-top"><span className={'cc-channel '+asset.channel.toLowerCase().replace(' ','-')}>{asset.channel}</span><select aria-label={'Status for '+asset.title} value={asset.status} onChange={e=>updateStatus(asset.id,e.target.value as Asset['status'])}><option value="planned">Planned</option><option value="drafting">Drafting</option><option value="ready">Ready</option><option value="published">Published</option></select></div><b>{asset.title}</b><p>{asset.detail}</p></article>) : <p className="cc-empty">No scheduled editorial asset. Complete the daily distribution checklist.</p>}
      </div>
    </div>
    <div className="cc-section"><div className="lp-section-title"><div><span className="lp-eyebrow">REPEATABLE DISTRIBUTION</span><h3>Weekly publishing cadence</h3></div><RefreshCw/></div><div className="cc-cadence"><div><b>Monday / Wednesday / Friday</b><span>One 1,200+ word SEO blog article each day</span></div><div><b>Tuesday / Thursday / Saturday / Sunday</b><span>One 30–60 second short video each day</span></div><div><b>Thursday</b><span>One email digest</span></div><div><b>Tuesday / Friday</b><span>One LinkedIn post each day</span></div></div></div>
    <div className="cc-section"><button className="cc-guide-toggle" onClick={()=>setShowGuide(v=>!v)}><span><FileText size={17}/> SEO brief and evergreen reuse rules</span><span>{showGuide?'−':'+'}</span></button>{showGuide&&<div className="cc-guide"><ul><li>Choose one primary keyword and three secondary keywords for each article.</li><li>Use H2 sections, an FAQ block with suitable schema, and a useful table of relevant jobs.</li><li>Add three internal links: job listings, the matching country/category landing page and Pricing.</li><li>Place an email capture mid-article, a Premium call to action at the end, and ad slots after paragraphs 2 and 5 where consent and ad eligibility allow.</li><li>Repurpose each blog into three short clips, one LinkedIn post, one email block and one Telegram summary.</li><li>Republish each short video across TikTok, Instagram Reels, YouTube Shorts and Facebook.</li><li>Round up the top five jobs of the week for the digest, WhatsApp channel and an X thread.</li></ul><p>Only publish verified vacancies and clearly attribute third-party job sources. Check current visa rules against official government sources before publishing.</p></div>}</div>
    <div className="cc-section"><div className="lp-section-title"><div><span className="lp-eyebrow">CONTENT REUSE</span><h3>One asset, multiple channels</h3></div><Megaphone/></div><div className="cc-reuse"><div><b>Each blog</b><span>3 clips · 1 LinkedIn post · 1 email block · 1 Telegram summary</span></div><div><b>Each video</b><span>TikTok · Reels · Shorts · Facebook</span></div><div><b>Top 5 jobs weekly</b><span>Email digest · WhatsApp channel · X thread</span></div></div></div>
    <div className="cc-note"><Mail size={16}/><span>Publishing and social/email delivery are tracked as editorial tasks here; automatic posting or sending requires connected channel and email credentials.</span></div>
  </section>;
}
