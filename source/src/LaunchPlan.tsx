import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, Download, Flag, Target, TrendingUp, Users, Megaphone, ShieldAlert } from 'lucide-react';
import './LaunchPlan.css';
import { ContentCalendar } from './ContentCalendar';

type Task = { id: string; phase: number; label: string; detail: string };
const tasks: Task[] = [
  { id: 'p1-1', phase: 1, label: 'Complete build, mobile QA and critical bug fixes', detail: 'Test registration, job search, applications, employer onboarding, paywall and alerts.' },
  { id: 'p1-2', phase: 1, label: 'Publish 100+ genuinely verified jobs', detail: 'Mix local and international vacancies; attribute original sources and verify closing dates.' },
  { id: 'p1-3', phase: 1, label: 'Publish 20 original blog articles and legal pages', detail: 'Review About, Contact, Privacy, Terms and Cookie pages before public launch.' },
  { id: 'p1-4', phase: 1, label: 'Connect GA4 and Google Search Console', detail: 'Verify ownership, submit sitemap and check analytics consent configuration.' },
  { id: 'p1-5', phase: 1, label: 'Create Telegram, WhatsApp, X, LinkedIn and Facebook channels', detail: 'Use consistent branding, descriptions and links to the official website.' },
  { id: 'p2-1', phase: 2, label: 'Open public registration and invite 50–100 beta users', detail: 'Collect structured feedback and fix high-impact onboarding issues.' },
  { id: 'p2-2', phase: 2, label: 'Publish 5–10 verified jobs every day', detail: 'Prioritise fresh roles and clearly label visa sponsorship evidence.' },
  { id: 'p2-3', phase: 2, label: 'Distribute useful job roundups in relevant groups', detail: 'Respect group rules; avoid repetitive spam and misleading claims.' },
  { id: 'p2-4', phase: 2, label: 'Review feedback, bugs and conversion drop-offs', detail: 'Keep a weekly issue log and prioritise blockers.' },
  { id: 'p3-1', phase: 3, label: 'Publish three useful blog posts each week', detail: 'Focus on country guides, CV advice, interview preparation and scam awareness.' },
  { id: 'p3-2', phase: 3, label: 'Expand and quality-check programmatic SEO pages', detail: 'Only index pages with unique useful copy and live, relevant jobs.' },
  { id: 'p3-3', phase: 3, label: 'Launch weekly email digest and visa guide lead magnet', detail: 'Use explicit opt-in, clear unsubscribe and a useful downloadable guide.' },
  { id: 'p3-4', phase: 3, label: 'Publish short videos and employer outreach', detail: 'Create weekly job roundups and contact around 20 relevant employers per working day.' },
  { id: 'p3-5', phase: 3, label: 'Build partnerships with career and education communities', detail: 'Approach universities, NYSC/alumni groups, career coaches and trusted bloggers.' },
  { id: 'p4-1', phase: 4, label: 'Launch Premium trial and time-limited introductory offer', detail: 'Test pricing and clearly explain renewal, cancellation and refund terms.' },
  { id: 'p4-2', phase: 4, label: 'Promote employer paid listings and repeat-posting bundles', detail: 'Offer a free first post, then explain Standard and Featured benefits.' },
  { id: 'p4-3', phase: 4, label: 'Activate vetted affiliate partners and sponsored placements', detail: 'Label sponsored links and review partner legitimacy before publishing.' },
  { id: 'p4-4', phase: 4, label: 'Start retargeting only after 5,000 monthly visitors', detail: 'Begin with a controlled $5–10/day test and measure paid conversion.' },
  { id: 'p4-5', phase: 4, label: 'Launch referrals and review 90-day performance', detail: 'Reward genuine registrations and compare results with the planning assumptions.' }
];
const phases = [
  { id: 1, name: 'Pre-launch', days: 'Days 1–14', goal: 'Build trust and launch readiness', color: 'blue' },
  { id: 2, name: 'Soft launch', days: 'Days 15–30', goal: 'Validate demand and improve the experience', color: 'green' },
  { id: 3, name: 'Traffic build', days: 'Days 31–60', goal: 'Grow organic reach, community and email audience', color: 'amber' },
  { id: 4, name: 'Monetize & scale', days: 'Days 61–90', goal: 'Convert users and employers into sustainable revenue', color: 'violet' }
];
const targetRows = [
  { metric: 'Monthly visitors', d30: '2,000', d60: '10,000', d90: '30,000' },
  { metric: 'Registered users', d30: '200', d60: '1,000', d90: '3,500' },
  { metric: 'Email subscribers', d30: '150', d60: '800', d90: '3,000' },
  { metric: 'Premium subscribers', d30: '0', d60: '20', d90: '90' },
  { metric: 'Paying employers', d30: '2', d60: '8', d90: '20' },
  { metric: 'AdSense monthly revenue', d30: '$0*', d60: '$20–50*', d90: '$100–300*' },
  { metric: 'Total monthly revenue', d30: '~$50*', d60: '~$400–700*', d90: '~$1,500–2,500*' }
];
const channels = [
  ['SEO', 'Country/category landing pages, useful visa guides and job structured data', 'High', 'Free'],
  ['Telegram & WhatsApp', 'Share every newly approved, verified job with channel subscribers', 'High', 'Free'],
  ['Facebook groups/pages', 'Post relevant job roundups where promotion is permitted', 'High', 'Free'],
  ['TikTok / Reels / Shorts', '30-second weekly visa-job roundups with source links', 'High', 'Free'],
  ['Email', 'Weekly digest and free visa sponsorship country guide', 'High', 'Low'],
  ['LinkedIn', 'Employer outreach, recruiter relationships and selected job posts', 'Medium', 'Free'],
  ['Partnerships', 'Universities, NYSC/alumni groups, career coaches and bloggers', 'Medium', 'Free'],
  ['Paid retargeting', 'Meta/Google retargeting after 5,000 monthly visitors', 'Low', '$5–10/day']
];
const risks = [
  ['Scam listings', 'Manual approval, source attribution, reporting and fast removal'],
  ['AdSense rejection', 'Publish original useful content and complete legal/contact pages'],
  ['Low early traffic', 'Prioritise community distribution, referrals and long-tail SEO'],
  ['Weak Premium conversion', 'Test pricing, explain benefits and improve locked-content previews'],
  ['Privacy/compliance gaps', 'Use explicit consent, accessible policies and clear refund terms']
];
const initialKpis = { visitors: '', registrations: '', subscribers: '', premium: '', employers: '', revenue: '', visitorRate: '', applicationRate: '', conversionRate: '', churn: '' };

export function LaunchPlan({ onNotice }: { onNotice: (message: string) => void }) {
  const [done, setDone] = useState<string[]>([]);
  const [kpis, setKpis] = useState<Record<string, string>>(initialKpis);
  const [notes, setNotes] = useState('');
  const [active, setActive] = useState(1);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('visapath-90-day-plan-v1');
      if (saved) {
        const data = JSON.parse(saved);
        setDone(Array.isArray(data.done) ? data.done : []);
        setKpis({ ...initialKpis, ...(data.kpis || {}) });
        setNotes(data.notes || '');
      }
    } catch { /* Ignore malformed local progress and keep the default plan. */ }
  }, []);
  useEffect(() => {
    localStorage.setItem('visapath-90-day-plan-v1', JSON.stringify({ done, kpis, notes }));
  }, [done, kpis, notes]);
  const completed = done.length;
  const progress = Math.round(completed / tasks.length * 100);
  const phaseTasks = tasks.filter(t => t.phase === active);
  const phaseDone = phaseTasks.filter(t => done.includes(t.id)).length;
  const updateKpi = (key: string, value: string) => setKpis(old => ({ ...old, [key]: value }));
  const exportPlan = () => {
    const lines = ['VisaPath Jobs — 90-Day Launch Plan', '', ...phases.map(p => p.days + ' · ' + p.name), '', 'Tasks', ...tasks.map(t => (done.includes(t.id) ? '[x] ' : '[ ] ') + t.label + ' — ' + t.detail), '', 'Actual KPIs', ...Object.entries(kpis).map(([k,v]) => k + ': ' + (v || 'Not entered')), '', 'Notes', notes];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'visapath-90-day-launch-plan.txt'; a.click(); URL.revokeObjectURL(url);
    onNotice('Launch plan exported.');
  };
  return <main className="page-wrap launch-plan">
    <div className="lp-hero">
      <div><span className="lp-eyebrow">VISAPATH / GROWTH PLAYBOOK</span><h1>90-day launch command centre</h1><p>Turn the launch strategy into a trackable weekly operating plan. Targets are planning assumptions, not forecasts or guarantees.</p></div>
      <button className="lp-export" onClick={exportPlan}><Download size={16}/> Export plan</button>
    </div>
    <section className="lp-progress">
      <div className="lp-progress-top"><div><span>Overall execution</span><strong>{progress}%</strong></div><span>{completed} of {tasks.length} actions complete</span></div>
      <div className="lp-track"><span style={{ width: progress + '%' }}/></div>
      <div className="lp-phase-strip">{phases.map(p => <button key={p.id} className={active === p.id ? 'selected' : ''} onClick={() => setActive(p.id)}><small>{p.days}</small><b>{p.name}</b><span>{tasks.filter(t=>t.phase===p.id&&done.includes(t.id)).length}/{tasks.filter(t=>t.phase===p.id).length} done</span></button>)}</div>
    </section>
    <section className="lp-phase-head"><div><span className="lp-eyebrow">{phases[active-1].days}</span><h2>{phases[active-1].name}</h2><p>{phases[active-1].goal}</p></div><div className="lp-phase-count">{phaseDone}/{phaseTasks.length}<small>actions complete</small></div></section>
    <section className="lp-task-list">{phaseTasks.map(t=><label className={done.includes(t.id)?'lp-task completed':'lp-task'} key={t.id}><input type="checkbox" checked={done.includes(t.id)} onChange={e=>setDone(old=>e.target.checked?[...old,t.id]:old.filter(x=>x!==t.id))}/><span className="lp-check">{done.includes(t.id)?<CheckCircle2/>:<Circle/>}</span><span><b>{t.label}</b><small>{t.detail}</small></span></label>)}</section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">DISTRIBUTION MIX</span><h2>Traffic channels</h2></div><Megaphone/></div><div className="lp-table-wrap"><table className="lp-table"><thead><tr><th>Channel</th><th>Execution tactic</th><th>Priority</th><th>Cost</th></tr></thead><tbody>{channels.map(row=><tr key={row[0]}><td><b>{row[0]}</b></td><td>{row[1]}</td><td><span className={'lp-priority '+row[2].toLowerCase()}>{row[2]}</span></td><td>{row[3]}</td></tr>)}</tbody></table></div></section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">ASSUMPTIONS, NOT PROMISES</span><h2>90-day target scorecard</h2></div><Target/></div><div className="lp-table-wrap"><table className="lp-table"><thead><tr><th>Metric</th><th>Day 30</th><th>Day 60</th><th>Day 90</th></tr></thead><tbody>{targetRows.map(r=><tr key={r.metric}><td><b>{r.metric}</b></td><td>{r.d30}</td><td>{r.d60}</td><td>{r.d90}</td></tr>)}</tbody></table></div><p className="lp-footnote">*Illustrative estimates. AdSense revenue depends on approval, eligible traffic, geography and ad demand. Revenue figures are not guaranteed.</p></section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">WEEKLY REVIEW</span><h2>Actual performance tracker</h2></div><TrendingUp/></div><div className="lp-kpi-grid">{[['visitors','Monthly visitors'],['registrations','Registered users'],['subscribers','Email subscribers'],['premium','Premium subscribers'],['employers','Paying employers'],['revenue','Monthly revenue'],['visitorRate','Visitor → registration %'],['applicationRate','Registered → applied %'],['conversionRate','Free → Premium %'],['churn','Premium churn %']].map(([key,label])=><label key={key}>{label}<input value={kpis[key]} onChange={e=>updateKpi(key,e.target.value)} placeholder="Enter actual"/></label>)}</div><label className="lp-notes">Weekly review notes<textarea rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Wins, blockers, experiments, next week's priorities…"/></label></section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">OPERATING RHYTHM</span><h2>Weekly routine</h2></div><CalendarDays/></div><div className="lp-routine">{[['Daily','Verify and publish jobs; share social/Telegram updates; contact 20 employers or recruiters.'],['3× weekly','Publish an original, useful blog article.'],['Weekly','Send the email digest; review analytics, conversion funnel and job reports.'],['Weekly','Remove expired or suspicious listings and review employer verification status.']].map(x=><div key={x[0]}><b>{x[0]}</b><span>{x[1]}</span></div>)}</div></section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">EMPLOYER PIPELINE</span><h2>Acquisition playbook</h2></div><Users/></div><ol className="lp-steps"><li>Seed relevant jobs from company career pages with source attribution and confirm they are still open.</li><li>Contact the employer: explain the listing, invite them to claim their company page and offer three complimentary posts.</li><li>Offer a free first post, then demonstrate Standard and Featured listing value.</li><li>Prioritise recruitment agencies and relocation firms with recurring hiring needs.</li></ol></section>
    <section className="lp-section"><div className="lp-section-title"><div><span className="lp-eyebrow">GUARDRAILS</span><h2>Risks and mitigations</h2></div><ShieldAlert/></div><div className="lp-risks">{risks.map(r=><div key={r[0]}><b>{r[0]}</b><span>{r[1]}</span></div>)}</div></section>
    <ContentCalendar onNotice={onNotice} />
  </main>;
}
