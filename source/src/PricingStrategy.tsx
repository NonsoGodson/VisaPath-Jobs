import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import { ArrowRight, BadgePercent, CheckCircle2, CircleDollarSign, Crown, LoaderCircle, Save, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import './PricingStrategy.css';

type PriceRow = { id: string; name: string; ngn: number; usd: number; duration: string; includes: string };
type PricingConfig = {
  seeker: { africa: { monthly: number; quarterly: number; yearly: number }; international: { monthly: number; quarterly: number; yearly: number }; higher: { monthly: number; quarterly: number; yearly: number } };
  employers: PriceRow[];
  addons: { cvNgn: number; cvUsd: number; fastNgn: number; fastUsd: number; databaseNgn: number; databaseUsd: number };
  coupon: { code: string; percent: number; months: number; maxUses: number };
  trialDays: number;
};
const defaults: PricingConfig = {
  seeker: {
    africa: { monthly: 3000, quarterly: 7500, yearly: 24000 },
    international: { monthly: 9, quarterly: 22, yearly: 69 },
    higher: { monthly: 14, quarterly: 35, yearly: 99 }
  },
  employers: [
    { id: 'standard', name: 'Standard post', ngn: 10000, usd: 29, duration: '30 days', includes: 'Listing and applicant dashboard' },
    { id: 'featured', name: 'Featured post', ngn: 25000, usd: 79, duration: '30 days', includes: 'Category priority, highlight and social/Telegram push' },
    { id: 'urgent', name: 'Urgent post', ngn: 15000, usd: 49, duration: '14 days', includes: 'Urgent tag and priority alert' },
    { id: 'visa', name: 'Visa-sponsored post', ngn: 30000, usd: 99, duration: '30 days', includes: 'Visa Hub placement and Premium alert push' },
    { id: 'bundle5', name: 'Bundle · 5 posts', ngn: 40000, usd: 115, duration: '90 days', includes: 'Any listing type · 20% bundle saving' },
    { id: 'bundle20', name: 'Bundle · 20 posts', ngn: 140000, usd: 400, duration: '12 months', includes: 'Any listing type · 30% bundle saving and priority support' },
    { id: 'sponsored', name: 'Sponsored placement', ngn: 50000, usd: 149, duration: '14 days', includes: 'Top-of-search placement' }
  ],
  addons: { cvNgn: 5000, cvUsd: 12, fastNgn: 1500, fastUsd: 4, databaseNgn: 20000, databaseUsd: 59 },
  coupon: { code: 'EARLY40', percent: 40, months: 3, maxUses: 100 },
  trialDays: 7
};
const money = (value: number, currency: string) => currency === 'NGN'
  ? '₦' + Number(value || 0).toLocaleString('en-NG')
  : '$' + Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const scenarioDefaults = [
  { name: 'Conservative', seekers: 50, price: 6, employers: 8, spend: 35 },
  { name: 'Moderate', seekers: 150, price: 7, employers: 20, spend: 45 },
  { name: 'Strong', seekers: 400, price: 8, employers: 50, spend: 55 }
];

export function PricingStrategy({ user, onSignIn, onNotice }: { user: any; onSignIn: () => void; onNotice: (message: string) => void }) {
  const [config, setConfig] = useState<PricingConfig>(defaults);
  const [currency, setCurrency] = useState('NGN');
  const [interval, setInterval] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [coupon, setCoupon] = useState('EARLY40');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scenarios, setScenarios] = useState(scenarioDefaults);
  const isAdmin = user?.role === 'admin';
  useEffect(() => {
    api.get('/api/pricing').then(r => {
      if (r.data?.config) setConfig({ ...defaults, ...r.data.config, seeker: { ...defaults.seeker, ...r.data.config.seeker }, addons: { ...defaults.addons, ...r.data.config.addons }, coupon: { ...defaults.coupon, ...r.data.config.coupon } });
    }).catch(() => onNotice('Showing suggested launch prices. Saved pricing settings could not be loaded.')).finally(() => setLoading(false));
  }, []);
  const seeker = currency === 'NGN' ? config.seeker.africa : config.seeker.international;
  const yearlySaving = seeker.monthly ? Math.round((1 - seeker.yearly / (seeker.monthly * 12)) * 100) : 0;
  const revenue = useMemo(() => scenarios.map(s => ({ ...s, total: s.seekers * s.price + s.employers * s.spend })), [scenarios]);
  const updateSeeker = (region: 'africa' | 'international' | 'higher', period: 'monthly' | 'quarterly' | 'yearly', value: number) => {
    setConfig(old => ({ ...old, seeker: { ...old.seeker, [region]: { ...old.seeker[region], [period]: value } } }));
  };
  const updateEmployer = (id: string, key: 'ngn' | 'usd', value: number) => setConfig(old => ({ ...old, employers: old.employers.map(p => p.id === id ? { ...p, [key]: value } : p) }));
  const save = async () => {
    setBusy(true);
    try {
      await api.put('/api/admin/pricing', { config });
      onNotice('Pricing strategy saved for VisaPath Jobs.');
    } catch (e: any) {
      onNotice(e?.response?.data?.error || 'Could not save pricing. Check administrator access and try again.');
    } finally { setBusy(false); }
  };
  const checkout = async () => {
    if (!user) { onSignIn(); return; }
    setBusy(true);
    try {
      const result = await api.post('/api/flutterwave/premium/checkout', { interval, coupon: coupon.trim(), currency });
      if (result.data?.checkoutUrl) { window.location.href = result.data.checkoutUrl; return; }
      onNotice('Flutterwave did not return a checkout link. Please try again.');
    } catch (e: any) { onNotice(e?.response?.data?.error || 'Unable to start checkout. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className="page-wrap ps-page">
    <section className="ps-hero"><div><span className="ps-kicker">CLEAR PRICING · BETTER CAREERS</span><h1>Invest in your next move.</h1><p>Start free. Upgrade when you need the extra reach, speed and global opportunity detail. Prices are launch tests and will be reviewed after 60 days of conversion data.</p></div><div className="ps-trust"><ShieldCheck/><span>Transparent plans<br/>Cancel anytime</span></div></section>
    <div className="ps-toolbar"><div><span>Choose your market</span><div className="ps-toggle"><button className={currency === 'NGN' ? 'active' : ''} onClick={() => setCurrency('NGN')}>Nigeria / Africa · NGN</button><button className={currency === 'USD' ? 'active' : ''} onClick={() => setCurrency('USD')}>International · USD</button></div></div><div><span>Billing period</span><div className="ps-toggle">{(['monthly','quarterly','yearly'] as const).map(p => <button key={p} className={interval === p ? 'active' : ''} onClick={() => setInterval(p)}>{p === 'yearly' ? 'Yearly · Best value' : p[0].toUpperCase() + p.slice(1)}</button>)}</div></div></div>
    <section className="ps-plans">
      <article className="ps-plan"><span className="ps-label">ESSENTIAL</span><h2>Free</h2><p>Explore opportunities and get started.</p><div className="ps-price">{money(0, currency)}<small>/ forever</small></div><button className="ps-secondary" onClick={() => user ? onNotice('You are already able to use the Free plan.') : onSignIn()}>Get started free</button><ul><li><CheckCircle2/> Browse and apply to local jobs</li><li><CheckCircle2/> 10 applications per month</li><li><CheckCircle2/> 1 weekly email alert and 1 saved search</li><li><CheckCircle2/> Save jobs and track applications</li><li className="muted"><CircleDollarSign/> Visa details and high-paying roles locked</li><li className="muted"><CircleDollarSign/> Ads supported</li></ul></article>
      <article className="ps-plan ps-featured"><span className="ps-best"><Sparkles size={13}/> BEST VALUE</span><span className="ps-label">GLOBAL ADVANTAGE</span><h2>Premium</h2><p>For job seekers ready to move faster.</p><div className="ps-price">{money(seeker[interval], currency)}<small>/ {interval === 'yearly' ? 'year' : interval === 'quarterly' ? 'quarter' : 'month'}</small></div><div className="ps-saving">{interval === 'yearly' ? 'Save ' + Math.max(0, yearlySaving) + '% compared with monthly billing' : interval === 'quarterly' ? 'Discounted 3-month billing' : 'Flexible monthly billing'} · {config.trialDays}-day free trial</div><label className="ps-coupon">Launch code<input value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} placeholder="Enter coupon code"/></label><label className="ps-provider">Payment provider<input value={'Flutterwave · '+currency} readOnly /></label><button className="ps-primary" disabled={busy} onClick={checkout}>{busy ? <LoaderCircle className="ps-spin"/> : null} Start {config.trialDays}-day trial <ArrowRight size={15}/></button><small className="ps-note">EARLY40: {config.coupon.percent}% off the first {config.coupon.months} months for the first {config.coupon.maxUses} subscribers, subject to eligibility. Payment activation requires configured Flutterwave credentials and a verified webhook.</small><ul><li><CheckCircle2/> Everything in Free</li><li><CheckCircle2/> Visa sponsorship details and apply links</li><li><CheckCircle2/> High-paying jobs and 24-hour early access</li><li><CheckCircle2/> Unlimited applications and 10 saved searches</li><li><CheckCircle2/> Instant email and WhatsApp alerts</li><li><CheckCircle2/> CV review and resume builder</li><li><CheckCircle2/> Priority employer profile</li><li><CheckCircle2/> No advertising</li></ul></article>
      {currency === 'USD' && <article className="ps-plan ps-regional"><span className="ps-label">OPTIONAL REGIONAL TIER</span><h2>Premium Plus</h2><p>Higher-touch pricing option for selected markets.</p><div className="ps-price">{money(config.seeker.higher[interval], 'USD')}<small>/ {interval === 'yearly' ? 'year' : interval === 'quarterly' ? 'quarter' : 'month'}</small></div><p>Same core Premium benefits. Test against the standard international price before rollout.</p></article>}
    </section>
    <section className="ps-section"><div className="ps-heading"><div><span className="ps-kicker">FOR RECRUITERS & EMPLOYERS</span><h2>Reach the right candidates.</h2></div><span>First employer post free, then paid</span></div><div className="ps-employer-grid">{config.employers.map(p => <article key={p.id}><div><b>{p.name}</b><small>{p.duration}</small></div><strong>{money(currency === 'NGN' ? p.ngn : p.usd, currency)}</strong><p>{p.includes}</p></article>)}</div></section>
    <section className="ps-section"><div className="ps-heading"><div><span className="ps-kicker">OPTIONAL EXTRAS</span><h2>Services and add-ons</h2></div></div><div className="ps-addon-grid"><article><b>CV review</b><strong>{money(currency === 'NGN' ? config.addons.cvNgn : config.addons.cvUsd, currency)}</strong><small>One-time · Free for Premium yearly members</small></article><article><b>Fast-track apply</b><strong>{money(currency === 'NGN' ? config.addons.fastNgn : config.addons.fastUsd, currency)}</strong><small>Per application · Optional</small></article><article><b>Employer applicant database</b><strong>{money(currency === 'NGN' ? config.addons.databaseNgn : config.addons.databaseUsd, currency)}</strong><small>Per month · Phase 2</small></article><article><b>Affiliate and AdSense</b><strong>Commission / variable</strong><small>Advertising shown to Free members only</small></article></div></section>
    <section className="ps-section"><div className="ps-heading"><div><span className="ps-kicker">REVENUE PLANNING</span><h2>Monthly revenue sensitivity</h2></div><TrendingUp/></div><p className="ps-muted">Change the assumptions to see how Premium and employer listings combine. Illustrative only; not a forecast or guarantee.</p><div className="ps-revenue-grid">{revenue.map((s,i)=><article key={s.name}><span>{s.name}</span><div className="ps-revenue-total">{money(s.total, 'USD')}<small>/ month</small></div><div className="ps-input-grid"><label>Premium subs<input type="number" min="0" value={s.seekers} onChange={e=>setScenarios(old=>old.map((x,n)=>n===i?{...x,seekers:Number(e.target.value)}:x))}/></label><label>Avg. monthly price ($)<input type="number" min="0" value={s.price} onChange={e=>setScenarios(old=>old.map((x,n)=>n===i?{...x,price:Number(e.target.value)}:x))}/></label><label>Paying employers<input type="number" min="0" value={s.employers} onChange={e=>setScenarios(old=>old.map((x,n)=>n===i?{...x,employers:Number(e.target.value)}:x))}/></label><label>Avg. employer spend ($)<input type="number" min="0" value={s.spend} onChange={e=>setScenarios(old=>old.map((x,n)=>n===i?{...x,spend:Number(e.target.value)}:x))}/></label></div></article>)}</div><p className="ps-formula">Formula: Premium subscribers × average monthly price + paying employers × average employer spend.</p></section>
    <section className="ps-section"><div className="ps-heading"><div><span className="ps-kicker">60-DAY REVIEW</span><h2>Pricing experiments</h2></div><BadgePercent/></div><div className="ps-tests"><div><b>Premium price</b><span>$7 vs $9 vs $12</span></div><div><b>Trial length</b><span>3 days vs 7 days</span></div><div><b>Paywall trigger</b><span>3rd vs 5th locked view</span></div><div><b>Yearly discount</b><span>30% vs 40%</span></div></div><div className="ps-rules"><b>Review the funnel weekly</b><p>Below 2% free-to-Premium conversion: test a lower price or improve the teaser. Above 5%: test a higher price. Keep Free useful for local jobs and ten monthly applications. Lock only the visa details and high-paying opportunities. Review retention, refunds and support tickets alongside conversion.</p></div></section>
    {isAdmin && <section className="ps-section ps-admin"><div className="ps-heading"><div><span className="ps-kicker">ADMIN · COMMERCIAL SETTINGS</span><h2>Manage launch pricing</h2></div><button className="ps-primary ps-save" disabled={busy} onClick={save}>{busy ? <LoaderCircle className="ps-spin"/> : <Save size={15}/>} Save settings</button></div><p className="ps-muted">These settings are stored centrally and drive the public price table and Premium checkout amount. Values remain starting points to test.</p><h3>Job seeker plans</h3><div className="ps-admin-prices">{(['africa','international','higher'] as const).map(region=><div key={region}><b>{region === 'africa' ? 'Nigeria / Africa (NGN)' : region === 'international' ? 'International (USD)' : 'Optional higher tier (USD)'}</b>{(['monthly','quarterly','yearly'] as const).map(period=><label key={period}>{period}<input type="number" min="0" value={config.seeker[region][period]} onChange={e=>updateSeeker(region,period,Number(e.target.value))}/></label>)}</div>)}</div><h3>Employer listing prices</h3><div className="ps-admin-employers">{config.employers.map(p=><div key={p.id}><b>{p.name}</b><label>NGN<input type="number" min="0" value={p.ngn} onChange={e=>updateEmployer(p.id,'ngn',Number(e.target.value))}/></label><label>USD<input type="number" min="0" value={p.usd} onChange={e=>updateEmployer(p.id,'usd',Number(e.target.value))}/></label></div>)}</div><h3>Launch offer and trial</h3><div className="ps-admin-prices"><div><label>Coupon code<input value={config.coupon.code} onChange={e=>setConfig(old=>({...old,coupon:{...old.coupon,code:e.target.value.toUpperCase()}}))}/></label><label>Discount %<input type="number" min="0" max="100" value={config.coupon.percent} onChange={e=>setConfig(old=>({...old,coupon:{...old.coupon,percent:Number(e.target.value)}}))}/></label><label>Discount months<input type="number" min="1" max="12" value={config.coupon.months} onChange={e=>setConfig(old=>({...old,coupon:{...old.coupon,months:Number(e.target.value)}}))}/></label><label>Usage cap<input type="number" min="1" value={config.coupon.maxUses} onChange={e=>setConfig(old=>({...old,coupon:{...old.coupon,maxUses:Number(e.target.value)}}))}/></label><label>Trial days<input type="number" min="0" max="30" value={config.trialDays} onChange={e=>setConfig(old=>({...old,trialDays:Number(e.target.value)}))}/></label></div></div></section>}
    {loading && <div className="ps-loading">Loading current pricing settings…</div>}
  </main>;
}
