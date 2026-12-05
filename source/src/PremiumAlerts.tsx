import { useEffect, useState } from 'react';
import { api } from '@appdeploy/client';
import { Bell, BellRing, BookmarkPlus, CheckCircle2, Crown, LockKeyhole, Pause, Play, Plus, Trash2, Zap } from 'lucide-react';
import './PremiumAlerts.css';

type Props = { user: {userId:string;email?:string;name?:string}|null; premium: boolean; onSignIn:()=>void; onNotice:(s:string)=>void };
type Search = { id:string; keyword?:string; country?:string; category?:string; jobType?:string; salaryMin?:number; visaOnly?:boolean; frequency:string; emailEnabled:boolean; whatsappEnabled:boolean; whatsappNumber?:string; paused:boolean };

export function PremiumAlerts({user,premium,onSignIn,onNotice}:Props) {
  const [items,setItems]=useState<Search[]>([]);
  const [loading,setLoading]=useState(false);
  const [form,setForm]=useState({keyword:'',country:'',category:'',jobType:'',salaryMin:'',visaOnly:false,frequency:'instant',emailEnabled:true,whatsappEnabled:false,whatsappNumber:''});
  const [billing,setBilling]=useState<'monthly'|'quarterly'|'yearly'>('monthly');
  const [prices,setPrices]=useState({monthly:3000,quarterly:7500,yearly:24000});
  const [coupon,setCoupon]=useState('');
  const [error,setError]=useState('');
  const load=async()=>{
    if(!user)return;
    setLoading(true);setError('');
    try{const [a,p]=await Promise.all([api.get('/api/alerts'),api.get('/api/pricing')]);setItems(a.data.searches||[]);if(p.data?.config?.seeker?.africa)setPrices(p.data.config.seeker.africa);}
    catch(e){setError((e as any)?.response?.data?.error||'Could not load your saved alerts.');}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[user?.userId]);
  const update=(k:string,v:any)=>setForm(old=>({...old,[k]:v}));
  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    try{await api.post('/api/alerts',{...form,salaryMin:Number(form.salaryMin||0)});onNotice('Your job alert has been saved.');setForm({...form,keyword:'',salaryMin:'',visaOnly:false});await load();}
    catch(e){setError((e as any)?.response?.data?.error||'Could not save this alert.');}
  };
  const toggle=async(id:string)=>{try{await api.post('/api/alerts/'+id+'/pause',{});await load();}catch{setError('Could not update alert.');}};
  const remove=async(id:string)=>{try{await api.delete('/api/alerts/'+id);await load();}catch{setError('Could not delete alert.');}};
  const checkout=async()=>{
    if(!user){onSignIn();return;}
    try{const r=await api.post('/api/flutterwave/premium/checkout',{interval:billing,currency:'NGN',coupon});if(r.data?.checkoutUrl){window.location.href=r.data.checkoutUrl;return;}onNotice(r.data.message||'Flutterwave did not return a checkout link.');}
    catch(e){setError((e as any)?.response?.data?.error||'Could not start checkout.');}
  };
  if(!user)return <main className="page-wrap pa-page"><section className="pa-hero"><Crown/><h1>Your next move, unlocked.</h1><p>Sign in to manage saved searches, alerts and Premium membership.</p><button className="primary" onClick={onSignIn}>Sign in to continue</button></section></main>;
  return <main className="page-wrap pa-page">
    <section className="pa-hero"><div className="eyebrow muted">VISAPATH / MEMBER TOOLS</div><h1>Find the right role before it finds someone else.</h1><p>Save searches and choose how VisaPath keeps you informed. Premium members get instant alerts and up to ten saved searches.</p><div className="pa-hero-stats"><span><BellRing/> {items.length} saved alerts</span><span><Zap/> {premium?'Instant matching':'Weekly digest'}</span><span><Crown/> {premium?'Premium active':'Free plan'}</span></div></section>
    {error&&<div className="pa-error" role="alert">{error}</div>}
    <div className="pa-layout">
      <section className="pa-panel"><div className="pa-panel-title"><div><span className="eyebrow muted">BUILD YOUR FILTER</span><h2>Create a job alert</h2><p>Choose the criteria that matter to your next move.</p></div><BookmarkPlus/></div>
        <form className="pa-form" onSubmit={save}>
          <label>Keyword<input value={form.keyword} onChange={e=>update('keyword',e.target.value)} placeholder="e.g. Registered Nurse"/></label>
          <label>Country<select value={form.country} onChange={e=>update('country',e.target.value)}><option value="">Any country</option>{['Nigeria','United Kingdom','Canada','Germany','United Arab Emirates','United States','Australia'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Category<input value={form.category} onChange={e=>update('category',e.target.value)} placeholder="Healthcare, Technology…"/></label>
          <label>Job type<select value={form.jobType} onChange={e=>update('jobType',e.target.value)}><option value="">Any type</option>{['Full-time','Part-time','Contract','Temporary'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Minimum salary<input type="number" min="0" value={form.salaryMin} onChange={e=>update('salaryMin',e.target.value)} placeholder="Optional"/></label>
          <label className="pa-check"><input type="checkbox" checked={form.visaOnly} onChange={e=>update('visaOnly',e.target.checked)}/> Visa sponsorship only</label>
          <label>Frequency<select value={form.frequency} onChange={e=>update('frequency',e.target.value)} disabled={!premium}><option value="instant">Instant (Premium)</option><option value="daily">Daily digest</option><option value="weekly">Weekly digest</option></select></label>
          <label className="pa-check"><input type="checkbox" checked={form.emailEnabled} onChange={e=>update('emailEnabled',e.target.checked)}/> Email alerts</label>
          <label className="pa-check"><input type="checkbox" checked={form.whatsappEnabled} onChange={e=>update('whatsappEnabled',e.target.checked)} disabled={!premium}/> WhatsApp (Premium)</label>
          {form.whatsappEnabled&&<label>WhatsApp number<input value={form.whatsappNumber} onChange={e=>update('whatsappNumber',e.target.value)} placeholder="+234…"/></label>}
          {form.whatsappEnabled&&<p className="pa-consent">By enabling WhatsApp, you opt in to job alert messages from VisaPath. You can pause or delete this alert at any time.</p>}
          <button className="primary" disabled={loading}><Plus size={16}/> Save alert</button>
        </form>
      </section>
      <section className="pa-panel"><div className="pa-panel-title"><div><span className="eyebrow muted">YOUR MATCHES</span><h2>Saved searches</h2><p>{premium?'Up to 10 saved searches':'One saved search on Free'}</p></div><Bell/></div>
        {loading?<p>Loading saved searches…</p>:items.length?items.map(item=><article className="pa-alert" key={item.id}><div className="pa-alert-icon"><BellRing/></div><div className="pa-alert-copy"><b>{item.keyword||item.category||item.country||'Custom job search'}</b><small>{[item.country,item.category,item.jobType,item.visaOnly?'Visa sponsored only':''].filter(Boolean).join(' · ')}</small><span>{item.frequency} · {item.paused?'Paused':'Active'}</span></div><button className="pa-icon-btn" onClick={()=>toggle(item.id)} aria-label={item.paused?'Resume alert':'Pause alert'}>{item.paused?<Play/>:<Pause/>}</button><button className="pa-icon-btn danger" onClick={()=>remove(item.id)} aria-label="Delete alert"><Trash2/></button></article>):<div className="pa-empty"><Bell/><p>Your saved searches will appear here.</p></div>}
        <div className="pa-note"><CheckCircle2/><span>Alerts go to your signed-in email. WhatsApp delivery requires a connected Meta/Twilio sender and an approved template.</span></div>
      </section>
    </div>
    <section className="pa-panel pa-premium"><div><span className="eyebrow light">GLOBAL ADVANTAGE</span><h2>Unlock the complete opportunity.</h2><p>Visa role details, high-paying jobs, instant alerts, WhatsApp delivery and an ad-free experience.</p><div className="pa-perks"><span><CheckCircle2/> 10 saved searches</span><span><CheckCircle2/> Unlimited applications</span><span><CheckCircle2/> 7-day trial offer</span></div></div>
      <div className="pa-checkout"><div className="pa-price">₦{prices[billing].toLocaleString('en-NG')} <small>/ {billing}</small></div><div className="pa-billing">{['monthly','quarterly','yearly'].map(x=><button type="button" key={x} className={billing===x?'selected':''} onClick={()=>setBilling(x as 'monthly'|'quarterly'|'yearly')}>{x}{x==='yearly'?' · Best value':''}</button>)}</div><label>Coupon code<input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Enter a coupon"/></label><button className="pa-upgrade" onClick={checkout}><Crown/> Continue to secure Flutterwave checkout</button><small>Premium activates only after VisaPath verifies your Flutterwave payment with the provider. Renewal and cancellation terms are shown before payment.</small></div>
    </section>
  </main>;
}
