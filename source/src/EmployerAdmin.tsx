import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import { BadgeCheck, Building2, BriefcaseBusiness, ChartNoAxesCombined, CheckCircle2, Clock3, FileCheck2, FileText, Flag, LayoutDashboard, LoaderCircle, LockKeyhole, Mail, Plus, ShieldAlert, ShieldCheck, Users, Wallet, XCircle } from 'lucide-react';
import './EmployerAdmin.css';
import { EmployerBilling } from './EmployerBilling';

type Props = { mode:'employer'|'admin'; user:{userId:string;email?:string;name?:string;role?:string}|null; onSignIn:()=>void; onNotice:(message:string)=>void };
const money = (n:number) => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
const safeMessage = (e:unknown) => (e as any)?.response?.data?.error || (e instanceof Error ? e.message : 'Something went wrong. Please try again.');

export function EmployerAdmin({mode,user,onSignIn,onNotice}:Props) {
  const [tab,setTab]=useState(mode==='admin'?'overview':'overview');
  const [busy,setBusy]=useState(false);
  const [errorText,setErrorText]=useState('');
  const [company,setCompany]=useState<any>(null);
  const [overview,setOverview]=useState<any>(null);
  const [employers,setEmployers]=useState<any[]>([]);
  const [jobs,setJobs]=useState<any[]>([]);
  const [jobRecords,setJobRecords]=useState<any[]>([]);
  const [jobRecordCounts,setJobRecordCounts]=useState({portal:0,public:0,portalHasMore:false,publicHasMore:false});
  const [credits,setCredits]=useState<any[]>([]);
  const [applicants,setApplicants]=useState<any[]>([]);
  const [remainingCredits,setRemainingCredits]=useState(0);
  const [payments,setPayments]=useState<any[]>([]);
  const [packages,setPackages]=useState<any[]>([]);
  const [currency,setCurrency]=useState('NGN');
  const [reports,setReports]=useState<any[]>([]);
  const [revenue,setRevenue]=useState<any>(null);
  const [team,setTeam]=useState<any[]>([]);
  const [inviteEmail,setInviteEmail]=useState('');
  const [inviteRole,setInviteRole]=useState('moderator');
  const [reason,setReason]=useState('');
  const [selectedId,setSelectedId]=useState('');
  const [form,setForm]=useState({companyName:'',companyEmail:user?.email||'',website:'',industry:'',size:'1-10',country:'Nigeria',about:'',linkedin:'',registrationNumber:'',sponsorLicence:'',sponsorRegistryUrl:'',phone:''});
  const [testProfile,setTestProfile]=useState(false);
  const [jobForm,setJobForm]=useState({title:'',category:'Healthcare',location:'',country:'Nigeria',type:'Full-time',workplace:'On-site',salary:'',description:'',requirements:'',visa:false,visaType:'',listingType:'standard'});
  const [document,setDocument]=useState<File|null>(null);
  const [decision,setDecision]=useState('approved');
  const [hideJob,setHideJob]=useState(true);
  const [companyStatus,setCompanyStatus]=useState('pending');

  const load = async () => {
    if (!user) return;
    setBusy(true); setErrorText('');
    try {
      await api.get('/api/portal/bootstrap');
      if (mode==='employer') {
        const [c,d,a]=await Promise.all([api.get('/api/employer/onboarding'),api.get('/api/employer/dashboard'),api.get('/api/employer/applicants')]);
        const record=c.data.company || d.data.company;
        setCompany(record);
        if (record) {
          setCompanyStatus(record.status);
          setForm((old:any)=>({...old,...record}));
        }
        setJobs(d.data.jobs||[]); setCredits(d.data.credits||[]); setRemainingCredits(Number(d.data.remainingCredits||0)); setApplicants(a.data.applicants||[]);
      } else {
        const [o,e,j,r,records]=await Promise.all([
          api.get('/api/admin/overview'),
          api.get('/api/admin/employers'),
          api.get('/api/admin/jobs'),
          api.get('/api/admin/reports'),
          api.get('/api/admin/job-records')
        ]);
        setOverview(o.data); setEmployers(e.data.employers||[]); setJobs(j.data.jobs||[]);
        setReports(r.data.reports||[]);
        setJobRecords(records.data.records||[]); setJobRecordCounts({portal:records.data.portalCount||0,public:records.data.publicCount||0,portalHasMore:Boolean(records.data.portalHasMore),publicHasMore:Boolean(records.data.publicHasMore)});
        try {
          const v=await api.get('/api/admin/revenue');
          setRevenue(v.data);
        } catch {
          // Revenue is an optional dashboard panel; it must not block employer verification.
          setRevenue(null);
        }
        if (['owner','admin'].includes(user.role||'')) { const t=await api.get('/api/admin/team'); setTeam(t.data.members||[]); }
      }
    } catch (e) { setErrorText(safeMessage(e)); }
    finally { setBusy(false); }
  };
  useEffect(()=>{ void load(); },[user?.userId,mode]);

  const updateForm=(key:string,value:any)=>setForm(old=>({...old,[key]:value}));
  const updateJob=(key:string,value:any)=>setJobForm(old=>({...old,[key]:value}));
  const submitCompany=async(e:React.FormEvent)=>{
    e.preventDefault(); setBusy(true); setErrorText('');
    try {
      const response=await api.post('/api/employer/onboarding',{...form,testProfile});
      setCompany(response.data.company); setCompanyStatus(response.data.status);
      if (document) {
        const data=await document.arrayBuffer();
        let binary=''; new Uint8Array(data).forEach(byte=>binary+=String.fromCharCode(byte));
        const content=btoa(binary);
        await api.post('/api/employer/document',{fileName:document.name,content,contentType:document.type});
      }
      onNotice('Company verification submitted. Your status is pending admin review.');
      await load();
    } catch(e) { setErrorText(safeMessage(e)); }
    finally { setBusy(false); }
  };
  const [editingJob,setEditingJob]=useState<string|null>(null);
  const editJob=(job:any)=>{setEditingJob(job.id);setJobForm({title:job.title||'',category:job.category||'',location:job.location||'',country:job.country||'Nigeria',type:job.type||'Full-time',workplace:job.workplace||'On-site',salary:job.salary||'',description:job.description||'',requirements:(job.requirements||[]).join('\n'),visa:Boolean(job.visa),visaType:job.visaType||'',listingType:job.listingType||'standard'});setTab('post');};
  const submitJob=async(e:React.FormEvent)=>{
    e.preventDefault(); setBusy(true); setErrorText('');
    try {
      const payload={...jobForm,listingType:editingJob?undefined:jobForm.listingType,requirements:jobForm.requirements.split('\n').map(x=>x.trim()).filter(Boolean)};
      if(editingJob) await api.put('/api/employer/jobs/'+editingJob,payload); else await api.post('/api/employer/jobs',payload);
      onNotice(editingJob?'Job updated and resubmitted for admin review.':'Job submitted to the approval queue.');
      setEditingJob(null);
      setJobForm({title:'',category:'Healthcare',location:'',country:'Nigeria',type:'Full-time',workplace:'On-site',salary:'',description:'',requirements:'',visa:false,visaType:'',listingType:'standard'});
      await load();
    } catch(e) { setErrorText(safeMessage(e)); }
    finally { setBusy(false); }
  };
  const updateApplicant=async(id:string,status:string)=>{ setBusy(true); try { await api.post('/api/employer/applicants/'+id+'/status',{status}); await load(); onNotice('Applicant status updated.'); } catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);} };
  const decideEmployer=async(id:string,status:string)=>{
    setBusy(true); try { await api.post('/api/admin/employers/'+id+'/decision',{decision:status,reason,visaSponsorVerified:status==='approved'}); setReason(''); await load(); }
    catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);}
  };
  const decideJob=async(id:string,status:string)=>{
    setBusy(true); try { await api.post('/api/admin/jobs/'+id+'/decision',{decision:status,reason}); setReason(''); await load(); }
    catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);}
  };
  const repairPublicListing=async(id:string)=>{
    setBusy(true); setErrorText('');
    try { await api.post('/api/admin/jobs/'+id+'/publish',{}); await load(); onNotice('Public job listing repaired. Check the seeker job board.'); }
    catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);}
  };
  const resolveReport=async(id:string)=>{
    setBusy(true); try { await api.post('/api/admin/reports/'+id+'/resolve',{hideJob}); await load(); }
    catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);}
  };
  const invite=async(e:React.FormEvent)=>{
    e.preventDefault(); setBusy(true); try { const result=await api.post('/api/admin/team/invite',{email:inviteEmail,role:inviteRole}); onNotice(result.data.emailed?'Invite email sent.':'Invite created; share the returned join link with the teammate.'); setInviteEmail(''); await load(); }
    catch(e){setErrorText(safeMessage(e));} finally{setBusy(false);}
  };

  const employerTabs=[['overview','Overview'],['company','Company profile'],['post','Post a job'],['jobs','My jobs'],['applicants','Applicants'],['billing','Billing']];
  const adminTabs=[['overview','Overview'],['employers','Verification queue'],['jobs','Job approvals'],['job-records','Job records'],['reports','Scam reports'],['revenue','Revenue'],['team','Team & audit']];
  const tabs=mode==='admin'?adminTabs:employerTabs;
  const statCards=mode==='admin' && overview ? [
    ['Registered users',overview.users],['Premium members',overview.premium],['Active jobs',overview.activeJobs],['Applications',overview.applications],['Employers pending',overview.pendingEmployers],['Jobs pending',overview.pendingJobs]
  ] : [];
  const chartMax=Math.max(1,...(overview?.traffic||[]).map((v:any)=>v.views));
  const title=mode==='admin'?'Admin command centre':'Employer workspace';

  if (!user) return <section className="portal-page"><div className="portal-empty"><LockKeyhole size={34}/><h1>Sign in required</h1><p>Sign in to access your {mode==='admin'?'administration':'employer'} workspace.</p><button className="portal-primary" onClick={onSignIn}>Sign in securely</button></div></section>;

  return <main className="portal-page">
    <div className="portal-heading"><div><div className="portal-kicker">VISAPATH JOBS / {mode==='admin'?'PLATFORM OPERATIONS':'EMPLOYER CENTRE'}</div><h1>{title}</h1><p>{mode==='admin'?'Review employers, moderate opportunities and monitor platform performance.':'Set up your company, publish opportunities and manage your candidate pipeline.'}</p></div><div className="portal-status"><ShieldCheck size={16}/> Secure workspace</div></div>
    {errorText && <div className="portal-error" role="alert"><ShieldAlert size={16}/>{errorText}</div>}
    {mode==='employer' && <div className={'portal-verification '+(companyStatus==='approved'?'is-approved':'')}><div><b>{companyStatus==='approved'?'Employer verified':companyStatus==='rejected'?'Verification needs attention':'Verification status: '+(companyStatus||'not submitted')}</b><span>{company?.reason || (companyStatus==='approved'?'Your company profile is approved.': 'Submit company details and registration evidence. Verified status is granted only after manual review.')}</span></div><span className="portal-pill">{companyStatus}</span></div>}
    <div className="portal-layout">
      <aside className="portal-sidebar">{tabs.map(([id,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}>{id==='overview'?<LayoutDashboard size={17}/>:id==='company'||id==='employers'?<Building2 size={17}/>:id==='post'||id==='jobs'?<BriefcaseBusiness size={17}/>:id==='reports'?<Flag size={17}/>:id==='revenue'||id==='billing'?<Wallet size={17}/>:<Users size={17}/>} {label}</button>)}</aside>
      <section className="portal-content">
        {busy && <div className="portal-loading"><LoaderCircle size={17}/> Updating workspace…</div>}
        {mode==='employer' && tab==='overview' && <><h2>Welcome, {company?.companyName || user.name || 'Employer'}</h2><div className="portal-stats"><div><small>My listings</small><b>{jobs.length}</b></div><div><small>Pending review</small><b>{jobs.filter(j=>j.status==='pending').length}</b></div><div><small>Active roles</small><b>{jobs.filter(j=>j.status==='approved').length}</b></div><div><small>Posting credits</small><b>{remainingCredits}</b></div></div><div className="portal-panel"><h3>Getting started</h3><ol><li>Complete your company profile and upload registration evidence.</li><li>Wait for manual verification before publishing roles.</li><li>Choose a listing package and submit a role for moderation.</li></ol><button className="portal-primary" onClick={()=>setTab(company?'post':'company')}>{company?'Create a job listing':'Complete company onboarding'}</button></div></>}
        {mode==='employer' && tab==='company' && <><h2>Company onboarding</h2><p className="portal-muted">Use your verified company email. Free email domains cannot receive the Verified Employer badge.</p><form className="portal-form" onSubmit={submitCompany}>
          <label>Company name<input required value={form.companyName} onChange={e=>updateForm('companyName',e.target.value)}/></label>
          <label>Company email<input required type="email" value={form.companyEmail} onChange={e=>updateForm('companyEmail',e.target.value)}/></label>
          {['owner','admin'].includes(user.role||'') && <div className="portal-panel"><label className="portal-check"><input type="checkbox" checked={testProfile} onChange={e=>setTestProfile(e.target.checked)}/> Create as admin test profile</label><p className="portal-muted">Testing only: this bypasses the company-email domain match, labels the profile as a test record and never grants a Verified Employer or visa-sponsor badge. Manual approval is still required.</p></div>}
          <label>Website<input required type="url" value={form.website} onChange={e=>updateForm('website',e.target.value)}/></label>
          <label>Industry<input required value={form.industry} onChange={e=>updateForm('industry',e.target.value)}/></label>
          <label>Company size<select value={form.size} onChange={e=>updateForm('size',e.target.value)}>{['1-10','11-50','51-200','201-500','501-1000','1000+'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Country<input required value={form.country} onChange={e=>updateForm('country',e.target.value)}/></label>
          <label>LinkedIn URL<input type="url" value={form.linkedin} onChange={e=>updateForm('linkedin',e.target.value)}/></label>
          <label>Registration number<input required value={form.registrationNumber} onChange={e=>updateForm('registrationNumber',e.target.value)}/></label>
          <label>Contact phone<input required value={form.phone} onChange={e=>updateForm('phone',e.target.value)}/></label>
          <label>Company certificate (PDF/JPG/PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>setDocument(e.target.files?.[0]||null)}/></label>
          <label>About the company<textarea rows={4} value={form.about} onChange={e=>updateForm('about',e.target.value)}/></label>
          <div className="portal-subhead">Visa sponsor verification (if applicable)</div>
          <label>Sponsor licence number<input value={form.sponsorLicence} onChange={e=>updateForm('sponsorLicence',e.target.value)}/></label>
          <label>Official sponsor registry link<input type="url" value={form.sponsorRegistryUrl} onChange={e=>updateForm('sponsorRegistryUrl',e.target.value)}/></label>
          <button className="portal-primary" disabled={busy}>Submit for verification <FileCheck2 size={16}/></button>
        </form></>}
        {mode==='employer' && tab==='post' && <><h2>{editingJob?'Edit job and resubmit for review':'Post a job'}</h2>{companyStatus!=='approved'?<div className="portal-panel"><ShieldAlert/><b>Verification required</b><p>Complete company verification and wait for approval before creating paid job listings.</p><button className="portal-primary" onClick={()=>setTab('company')}>Complete onboarding</button></div>:<form className="portal-form" onSubmit={submitJob}>
          <label>Job title<input required value={jobForm.title} onChange={e=>updateJob('title',e.target.value)}/></label><label>Category<input required value={jobForm.category} onChange={e=>updateJob('category',e.target.value)}/></label><label>City<input required value={jobForm.location} onChange={e=>updateJob('location',e.target.value)}/></label><label>Country<input required value={jobForm.country} onChange={e=>updateJob('country',e.target.value)}/></label><label>Employment type<select value={jobForm.type} onChange={e=>updateJob('type',e.target.value)}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Temporary</option></select></label><label>Workplace<select value={jobForm.workplace} onChange={e=>updateJob('workplace',e.target.value)}><option>On-site</option><option>Hybrid</option><option>Remote</option></select></label><label>Salary range<input value={jobForm.salary} onChange={e=>updateJob('salary',e.target.value)}/></label>{!editingJob&&<div className="portal-panel portal-listing-choice"><b>Choose listing visibility</b><p>Select the paid credit you want to use. Your selected credit is deducted only after the job is saved.</p><label>Listing type<select value={jobForm.listingType} onChange={e=>updateJob('listingType',e.target.value)}><option value="standard">Standard post · 30 days</option><option value="sponsored">Sponsored placement · Top of search · 14 days</option><option value="visa">Visa-sponsored post · Visa Hub · 30 days</option></select></label><div className="portal-credit-options"><span>Standard: {credits.filter(c=>['standard','bundle5','bundle20'].includes(c.packageId)&&Number(c.remainingCredits)>0).reduce((n,c)=>n+Number(c.remainingCredits),0)} available</span><span>Sponsored: {credits.filter(c=>['sponsored','bundle5','bundle20'].includes(c.packageId)&&Number(c.remainingCredits)>0).reduce((n,c)=>n+Number(c.remainingCredits),0)} available</span><span>Visa: {credits.filter(c=>['visa','bundle5','bundle20'].includes(c.packageId)&&Number(c.remainingCredits)>0).reduce((n,c)=>n+Number(c.remainingCredits),0)} available</span></div>{jobForm.listingType==='visa'&&<small>Requires an approved visa-sponsor employer profile, sponsor licence and official registry link, plus a role marked as offering visa sponsorship.</small>}</div>}<label>Role description<textarea required rows={5} value={jobForm.description} onChange={e=>updateJob('description',e.target.value)}/></label><label>Requirements (one per line)<textarea rows={4} value={jobForm.requirements} onChange={e=>updateJob('requirements',e.target.value)}/></label><label className="portal-check"><input type="checkbox" checked={jobForm.visa} onChange={e=>updateJob('visa',e.target.checked)}/> Offers visa sponsorship</label>{jobForm.visa && <label>Visa type<input required value={jobForm.visaType} onChange={e=>updateJob('visaType',e.target.value)}/></label>}<div className="portal-panel"><b>Listing packages</b><p>Standard · Featured · Urgent · 5 / 10 / 20 post bundles</p><small>All employer package payments are processed securely through Flutterwave.</small></div><button className="portal-primary" disabled={busy}>{editingJob?'Save changes & resubmit':'Preview & submit for admin review'} <Plus size={16}/></button>{editingJob&&<button type="button" className="portal-secondary" onClick={()=>{setEditingJob(null);setTab('jobs');}}>Cancel editing</button>}
        </form>}</>}
        {mode==='employer' && tab==='jobs' && <><h2>My jobs</h2>{jobs.length===0?<p className="portal-muted">Your approved and pending listings will appear here.</p>:jobs.map(job=><article className="portal-record" key={job.id}><div><b>{job.title}</b><small>{job.location}, {job.country} · Expires {new Date(job.expiresAt).toLocaleDateString()}</small></div><div className="portal-actions"><span className="portal-pill">{job.status}</span>{['pending','rejected','approved'].includes(job.status)&&<button className="portal-secondary" onClick={()=>editJob(job)}>Edit</button>}</div></article>)}</>}
        {mode==='employer' && tab==='applicants' && <><h2>Applicants</h2>{applicants.length===0?<p className="portal-muted">No applications have been received for your listings yet.</p>:applicants.map((a:any)=><article className="portal-record portal-record-stack" key={a.id}><div><b>{a.name||a.applicantName||'Applicant'}</b><small>{a.jobTitle||jobs.find(j=>j.id===a.jobId)?.title||'Job application'} · Applied {a.createdAt?new Date(a.createdAt).toLocaleDateString():'date unavailable'}</small><small>{a.email?<><Mail size={13}/> <a href={'mailto:'+a.email}>{a.email}</a></>:'Applicant email is not available for this application.'}</small><small>Current status: {a.status||'received'}</small><div className="portal-actions">{a.cvUrl?<a className="portal-primary" href={a.cvUrl} target="_blank" rel="noopener noreferrer"><FileText size={15}/> View / download CV{a.cvFileName?' · '+a.cvFileName:''}</a>:<span className="portal-muted">No CV was attached to this application.</span>}{a.email&&<a className="portal-secondary" href={'mailto:'+a.email}>Email applicant</a>}</div></div><select aria-label={'Update status for '+(a.name||'applicant')} value={a.status==='Submitted'?'received':(a.status||'received')} onChange={e=>updateApplicant(a.id,e.target.value)}><option value="received">Received</option><option value="reviewing">Reviewing</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="rejected">Rejected</option><option value="hired">Hired</option></select></article>)}</>}
        {mode==='employer' && tab==='billing' && <EmployerBilling user={user} credits={credits} remainingCredits={remainingCredits} onNotice={onNotice} onRefresh={load}/>}

        {mode==='admin' && tab==='overview' && <><h2>Platform overview</h2><div className="portal-stats">{statCards.map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div><div className="portal-panel"><h3>Traffic analytics</h3><p className="portal-muted">{overview?.trafficNote || 'Traffic analytics are not connected.'}</p></div><div className="portal-panel"><h3>Revenue summary</h3><div className="portal-revenue"><b>{money(overview?.revenue?.today||0)}<small>Today</small></b><b>{money(overview?.revenue?.week||0)}<small>This week</small></b><b>{money(overview?.revenue?.month||0)}<small>This month</small></b></div><small>Figures are calculated from verified successful payment records. USD is reported separately in Revenue & billing.</small></div></>}
        {mode==='admin' && tab==='employers' && <><h2>Employer verification queue</h2>{employers.map(item=><article className="portal-record portal-record-stack" key={item.id}><div><b>{item.companyName} {item.testProfile&&<span className="portal-pill">TEST PROFILE</span>}</b><small>{item.companyEmail} · {item.country} · {item.registrationNumber}</small><small>{item.website} · {item.linkedin}</small><small>{item.sponsorLicence?'Sponsor licence: '+item.sponsorLicence:'No sponsor licence supplied'} {item.certificatePath?'· Certificate uploaded':'· Certificate not uploaded'}</small><p>{item.about}</p></div><div className="portal-actions"><span className="portal-pill">{item.status}</span>{item.status==='pending'&&<><button className="portal-primary" onClick={()=>decideEmployer(item.id,'approved')}>Approve & verify</button><button className="portal-danger" onClick={()=>decideEmployer(item.id,'rejected')}>Reject</button></>}<button className="portal-danger" onClick={()=>decideEmployer(item.id,'blacklisted')}>Blacklist</button></div></article>)}</>}
        {mode==='admin' && tab==='jobs' && <><h2>Job approval queue</h2>{jobs.length===0?<p className="portal-muted">No pending jobs.</p>:jobs.map(item=><article className="portal-record portal-record-stack" key={item.id}><div><b>{item.title}</b><small>{item.company} · {item.location}, {item.country} · {item.category}</small><p>{item.description}</p><small>{item.visa?'Visa sponsorship: '+item.visaType:'No sponsorship stated'} · Source: {item.source||'Employer direct'}</small></div><div className="portal-actions"><button className="portal-primary" onClick={()=>decideJob(item.id,'approved')}>Approve</button><button className="portal-danger" onClick={()=>decideJob(item.id,'rejected')}>Reject</button></div></article>)}</>}
        {mode==='admin' && tab==='job-records' && <><h2>Job record diagnostics</h2><p className="portal-muted">Compare each employer submission with its public seeker listing. Search for Nurse or Ontario to inspect the test vacancy.</p><div className="portal-stats"><div><small>Portal records</small><b>{jobRecordCounts.portal}</b></div><div><small>Public records</small><b>{jobRecordCounts.public}</b></div></div>{jobRecordCounts.portalHasMore||jobRecordCounts.publicHasMore?<p className="portal-muted">Showing the first 500 records in each table.</p>:null}{jobRecords.length===0?<p className="portal-muted">No employer job records found.</p>:jobRecords.map(item=><article className="portal-record portal-record-stack" key={item.id}><div><b>{item.title||'Untitled job'}</b><small>{item.company} · {item.location}, {item.country} · {item.category}</small><small>Portal status: {item.status} · Public listing: {item.publicExists?'Present':'MISSING'}{item.publicStatus?' ('+item.publicStatus+')':''}</small><small>Created: {item.createdAt||'Unknown'} · Expires: {item.expiresAt||'Not set'}</small>{item.publicExists&&<small>Public location: {item.publicLocation}, {item.publicCountry} · Public expiry: {item.publicExpiry||'Not set'}</small>}</div>{item.status==='approved'&&!item.publicExists&&<button className="portal-primary" disabled={busy} onClick={()=>repairPublicListing(item.id)}>Publish / repair listing</button>}</article>)}</>}
        {mode==='admin' && tab==='reports' && <><h2>Scam & job reports</h2><label className="portal-check"><input type="checkbox" checked={hideJob} onChange={e=>setHideJob(e.target.checked)}/> Hide reported job when resolving</label>{reports.map(item=><article className="portal-record" key={item.id}><div><b>{item.reason}</b><small>Job ID: {item.jobId} · {item.status}</small></div>{item.status==='open'&&<button className="portal-primary" onClick={()=>resolveReport(item.id)}>Resolve report</button>}</article>)}</>}
        {mode==='admin' && tab==='revenue' && <><h2>Revenue & billing</h2><div className="portal-stats">{Object.entries(revenue?.totals?.NGN||{}).map(([k,v])=><div key={k}><small>{k} · NGN</small><b>{money(Number(v))}</b></div>)}</div><div className="portal-panel"><h3>Transactions</h3><p>Verified Premium and employer payments, with separate NGN and USD totals.</p><p className="portal-muted">{revenue?.note}</p>{(revenue?.payments||[]).slice(0,30).map((p:any)=><article className="portal-record" key={p.id}><div><b>{p.paymentType==='employer_listing'?'Employer package':'Premium subscription'}</b><small>{p.provider} · {p.reference} · {p.paidAt?new Date(p.paidAt).toLocaleString():'Payment date unavailable'}</small></div><span className="portal-pill">{p.currency||'NGN'} {Number(p.amount||0).toLocaleString()} · {p.status}</span></article>)}{(!revenue?.payments||revenue.payments.length===0)&&<p className="portal-muted">No payment records yet.</p>}</div></>}
        {mode==='admin' && tab==='team' && <><h2>Staff access & audit</h2><form className="portal-inline-form" onSubmit={invite}><input type="email" required placeholder="Moderator or finance email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)}/><select value={inviteRole} onChange={e=>setInviteRole(e.target.value)}><option value="moderator">Moderator</option><option value="finance">Finance</option><option value="admin">Admin</option></select><button className="portal-primary">Invite staff</button></form><div className="portal-panel"><h3>Current team</h3>{team.map((m:any)=><div className="portal-record" key={m.userId}><b>{m.name||m.email||m.userId}</b><span className="portal-pill">{m.role}</span></div>)}{team.length===0&&<p className="portal-muted">The app owner is assigned automatically when signing in with the AppDeploy account email.</p>}</div></>}
      </section>
    </div>
  </main>;
}
