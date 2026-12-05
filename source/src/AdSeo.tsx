import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import { BarChart3, BookOpen, Check, Cookie, ExternalLink, FileText, Globe2, MousePointerClick, Save, Search, ShieldCheck, Tags, TrendingUp } from 'lucide-react';
import './AdSeo.css';

type User = {userId:string;role?:string}|null;
type Props = {user:User;premium:boolean;page:string;onNotice:(message:string)=>void};
type Config = {publisherId:string;adsTxt:string;ga4Id:string;searchConsoleVerification:string};
type Landing = {id:string;title:string;description:string;intro:string;slug:string;country:string;category:string};

const initial:Config={publisherId:'',adsTxt:'',ga4Id:'',searchConsoleVerification:''};

function loadAdScript(publisherId:string) {
  if(!publisherId || document.querySelector('[data-visapath-ads]')) return;
  const script=document.createElement('script');
  script.async=true;
  script.crossOrigin='anonymous';
  script.dataset.visapathAds='true';
  script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(publisherId);
  document.head.appendChild(script);
}

export function AdSeo({user,premium,page,onNotice}:Props) {
  const [consent,setConsent]=useState<{analytics:boolean;advertising:boolean}|null>(null);
  const [config,setConfig]=useState<Config>(initial);
  const [admin,setAdmin]=useState<any>(null);
  const [publisherId,setPublisherId]=useState('');
  const [adsTxt,setAdsTxt]=useState('');
  const [ga4Id,setGa4Id]=useState('');
  const [verification,setVerification]=useState('');
  const [selected,setSelected]=useState<Landing|null>(null);
  const [affiliate,setAffiliate]=useState<any[]>([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [tab,setTab]=useState('monetization');
  const excluded=['login','checkout','dashboard','admin','alerts','employer'];
  const allowAds=!premium && !excluded.includes(page);
  const currentPath=window.location.pathname+window.location.hash;
  const canonical=useMemo(()=> 'https://visapath-jobs-8rmasy.v2.appdeploy.ai'+(page==='home'?'':'/#/'+page),[page]);

  useEffect(()=>{
    try { const saved=localStorage.getItem('vp-cookie-consent'); if(saved) setConsent(JSON.parse(saved)); } catch {}
    api.get('/api/seo/config').then(r=>setConfig(r.data)).catch(()=>{});
    api.get('/api/seo/affiliates').then(r=>setAffiliate(r.data.widgets||[])).catch(()=>{});
  },[]);
  useEffect(()=>{
    document.title=page==='home'?'VisaPath Jobs | Verified opportunities without borders':page==='jobs'?'Verified jobs | VisaPath Jobs':page==='visa'?'Visa sponsorship jobs | VisaPath Jobs':page+' | VisaPath Jobs';
    let link=document.querySelector('link[rel="canonical"]') as HTMLLinkElement|null;
    if(!link){link=document.createElement('link');link.rel='canonical';document.head.appendChild(link);}
    link.href=canonical;
    let meta=document.querySelector('meta[name="description"]') as HTMLMetaElement|null;
    if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta);}
    meta.content='Search verified local and international jobs, including visa sponsorship opportunities, with VisaPath Jobs.';
  },[page,canonical]);
  useEffect(()=>{
    if(consent?.advertising && allowAds) loadAdScript(config.publisherId);
    if(consent?.analytics && config.ga4Id && !document.querySelector('[data-visapath-ga]')) {
      const script=document.createElement('script');script.async=true;script.dataset.visapathGa='true';
      script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(config.ga4Id);
      document.head.appendChild(script);
    }
  },[consent,config,allowAds]);
  const saveConsent=async(next:{analytics:boolean;advertising:boolean})=>{
    setConsent(next);localStorage.setItem('vp-cookie-consent',JSON.stringify(next));
    try{await api.post('/api/seo/consent',{...next,necessary:true});}catch{}
  };
  const loadAdmin=async()=>{
    setBusy(true);setError('');
    try{
      const r=await api.get('/api/seo/admin');const a=r.data;setAdmin(a);
      setPublisherId(a.settings.publisherId||'');setAdsTxt(a.settings.adsTxt||'');setGa4Id(a.settings.ga4Id||'');setVerification(a.settings.searchConsoleVerification||'');
      setSelected(a.landingPages?.[0]||null);
    }catch(e){setError((e as any)?.response?.data?.error||'Admin access is required.');}
    finally{setBusy(false);}
  };
  useEffect(()=>{if(page==='seo-admin' && user) void loadAdmin();},[page,user?.userId]);
  const saveSettings=async()=>{
    setBusy(true);
    try{await api.put('/api/seo/admin/settings',{publisherId,adsTxt,ga4Id,searchConsoleVerification:verification});onNotice('Monetization and SEO settings saved.');await loadAdmin();}
    catch(e){setError((e as any)?.response?.data?.error||'Settings could not be saved.');}
    finally{setBusy(false);}
  };
  const saveLanding=async()=>{
    if(!selected)return;
    setBusy(true);
    try{await api.put('/api/seo/admin/landing/'+selected.id,selected);onNotice('Landing page metadata saved.');await loadAdmin();}
    catch(e){setError((e as any)?.response?.data?.error||'Landing page could not be saved.');}
    finally{setBusy(false);}
  };
  const affiliateClick=async(id:string)=>{
    try{const r=await api.post('/api/seo/affiliate/'+id+'/click',{});window.open(r.data.url,'_blank','noopener,noreferrer');}
    catch{onNotice('This sponsored resource is temporarily unavailable.');}
  };
  if(page==='seo-admin') return <main className="page-wrap ase-admin">
    <div className="ase-heading"><span className="eyebrow muted">VISAPATH / GROWTH CONTROL</span><h1>Monetization & SEO</h1><p>Manage advertising identity, affiliate partners, search metadata and landing-page content.</p></div>
    {error&&<div className="ase-error" role="alert">{error}</div>}
    <div className="ase-tabs">{[['monetization','Ad monetization'],['seo','SEO manager'],['traffic','Traffic insights']].map(([v,l])=><button key={v} className={tab===v?'active':''} onClick={()=>setTab(v)}>{l}</button>)}</div>
    {tab==='monetization'&&<section className="ase-card">
      <h2><Tags/> Google AdSense & analytics</h2><p>Publisher IDs are stored in site settings. Ads load only after advertising consent and are suppressed for Premium and account pages.</p>
      <label>AdSense Publisher ID<input value={publisherId} onChange={e=>setPublisherId(e.target.value)} placeholder="ca-pub-XXXXXXXXXXXXXXXX"/></label>
      <label>ads.txt contents<textarea rows={4} value={adsTxt} onChange={e=>setAdsTxt(e.target.value)} placeholder="google.com, pub-..., DIRECT, f08c47fec0942fa0"/></label>
      <label>Google Analytics 4 Measurement ID<input value={ga4Id} onChange={e=>setGa4Id(e.target.value)} placeholder="G-XXXXXXXXXX"/></label>
      <label>Search Console verification token<input value={verification} onChange={e=>setVerification(e.target.value)} placeholder="Verification token"/></label>
      <button className="primary" onClick={saveSettings} disabled={busy}><Save size={16}/> Save growth settings</button>
      <div className="ase-slot-grid">{['Header leaderboard','Sticky sidebar','Every 5th job','Job detail','Blog after paragraph 2 & 5','Footer'].map(x=><div key={x}><span>{x}</span><small>Consent-gated · Premium hidden</small></div>)}</div>
      <h3>Affiliate widgets</h3><div className="ase-aff-grid">{affiliate.map(x=><div key={x.id}><span className="ase-sponsored">Sponsored</span><b>{x.title}</b><small>{x.category}</small><button onClick={()=>affiliateClick(x.id)}>Preview tracked link <ExternalLink size={13}/></button></div>)}</div>
      <div className="ase-metrics"><div><strong>{admin?.slotStats?.reduce((n:number,x:any)=>n+x.impressions,0)||0}</strong><small>Ad impressions</small></div><div><strong>{admin?.slotStats?.reduce((n:number,x:any)=>n+x.clicks,0)||0}</strong><small>Ad clicks</small></div><div><strong>{admin?.affiliateClicks||0}</strong><small>Affiliate clicks</small></div></div>
    </section>}
    {tab==='seo'&&<section className="ase-card">
      <h2><Search/> Programmatic SEO pages</h2><p>15 country/category landing pages are seeded with unique introductory copy and FAQs. Edit title, description and intro text.</p>
      <label>Landing page<select value={selected?.id||''} onChange={e=>setSelected(admin?.landingPages?.find((x:Landing)=>x.id===e.target.value)||null)}>{admin?.landingPages?.map((x:Landing)=><option key={x.id} value={x.id}>{x.category} · {x.country}</option>)}</select></label>
      {selected&&<><label>SEO title<input value={selected.title} onChange={e=>setSelected({...selected,title:e.target.value})}/></label><label>Meta description<textarea rows={2} value={selected.description} onChange={e=>setSelected({...selected,description:e.target.value})}/></label><label>Intro text<textarea rows={5} value={selected.intro} onChange={e=>setSelected({...selected,intro:e.target.value})}/></label><div className="ase-url">{selected.slug}</div><button className="primary" onClick={saveLanding} disabled={busy}><Save size={16}/> Save landing page</button></>}
      <p className="ase-note">Sitemaps and robots.txt are served dynamically. Job detail pages can emit JobPosting structured data when complete job records are published.</p>
      <div className="ase-links"><a href="/sitemap.xml" target="_blank" rel="noreferrer">Open XML sitemap</a><a href="/robots.txt" target="_blank" rel="noreferrer">Open robots.txt</a><a href="/ads.txt" target="_blank" rel="noreferrer">Open ads.txt</a></div>
      <h3>Content inventory</h3><p>{admin?.posts?.length||0} seeded blog articles · 5 legal pages · 15 landing pages</p>
    </section>}
    {tab==='traffic'&&<section className="ase-card">
      <h2><TrendingUp/> Traffic & revenue signals</h2><p>Event counts from the app's own consent and affiliate tracking logs. Connect GA4 and Search Console above for sessions, country breakdown and organic share.</p>
      <div className="ase-metrics"><div><strong>{admin?.slotStats?.reduce((n:number,x:any)=>n+x.impressions,0)||0}</strong><small>Ad impressions</small></div><div><strong>{admin?.slotStats?.reduce((n:number,x:any)=>n+x.clicks,0)||0}</strong><small>Ad clicks</small></div><div><strong>{admin?.affiliateClicks||0}</strong><small>Affiliate clicks</small></div></div>
      <div className="ase-table">{admin?.slotStats?.map((x:any)=><div key={x.slot}><b>{x.slot}</b><span>{x.impressions} impressions</span><span>{x.clicks} clicks</span></div>)}</div>
    </section>}
  </main>;
  return <>
    {allowAds&&consent?.advertising&&config.publisherId&&<div className="ase-ad-wrap"><span>Advertisement</span><ins className="adsbygoogle" style={{display:'block',minHeight:90}} data-ad-client={config.publisherId} data-ad-slot="" data-ad-format="auto" data-full-width-responsive="true"/></div>}
    {consent===null&&<aside className="ase-cookie" role="dialog" aria-label="Cookie preferences"><Cookie/><div><b>Your privacy choices</b><p>Essential cookies are always on. Choose whether VisaPath may use analytics and advertising cookies under applicable GDPR/NDPR requirements.</p></div><button onClick={()=>void saveConsent({analytics:false,advertising:false})}>Reject optional</button><button onClick={()=>void saveConsent({analytics:true,advertising:true})}>Accept all</button></aside>}
    {affiliate.length>0&&page==='resources'&&<section className="page-wrap ase-aff-public"><h2>Partner resources</h2><p>Optional services from selected providers. Sponsored links are labelled clearly.</p><div className="ase-aff-grid">{affiliate.map(x=><div key={x.id}><span className="ase-sponsored">Sponsored</span><b>{x.title}</b><small>{x.category}</small><button onClick={()=>affiliateClick(x.id)}>Explore service <ExternalLink size={13}/></button></div>)}</div></section>}
  </>;
}
