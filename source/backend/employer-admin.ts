import { db, json, error, requireAuth, roles, storage, isRoleError } from '@appdeploy/sdk';

type PortalUser = { userId: string; email?: string; name?: string };
type Company = {
  id: string; userId: string; companyName: string; companyEmail: string; website: string;
  industry: string; size: string; country: string; about: string; linkedin: string;
  registrationNumber: string; certificatePath?: string; sponsorLicence?: string;
  sponsorRegistryUrl?: string; phone: string; status: string; reason?: string;
  verifiedEmployer?: boolean; visaSponsorVerified?: boolean; testProfile?: boolean; createdAt: string;
};
type PortalJob = {
  id: string; title: string; company: string; location: string; country: string;
  type: string; workplace: string; category: string; salary: string; description: string;
  requirements: string[]; visa: boolean; visaType?: string; status: string;
  employerId: string; createdAt: string; expiresAt: string; closingDate?: string;
  source?: string; featured?: boolean;
};

const freeDomains = new Set(['gmail.com','yahoo.com','yahoo.co.uk','outlook.com','hotmail.com','live.com','icloud.com','aol.com','proton.me','protonmail.com','yandex.com','mail.com']);
const nowIso = () => new Date().toISOString();
const demoEmployers: Company[] = [
  { id:'vp-employer-01', userId:'demo-employer-01', companyName:'Northstar Health Group', companyEmail:'talent@northstarhealth.example', website:'https://northstarhealth.example', industry:'Healthcare', size:'501-1000', country:'United Kingdom', about:'Demonstration employer profile for healthcare opportunities.', linkedin:'https://linkedin.com/company/northstar-health-demo', registrationNumber:'DEMO-UK-001', sponsorLicence:'DEMO-SL-001', sponsorRegistryUrl:'https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers', phone:'+44 20 0000 0001', status:'approved', verifiedEmployer:true, visaSponsorVerified:true, createdAt:nowIso() },
  { id:'vp-employer-02', userId:'demo-employer-02', companyName:'MapleWorks Technology', companyEmail:'careers@mapleworks.example', website:'https://mapleworks.example', industry:'Technology', size:'51-200', country:'Canada', about:'Demonstration technology employer.', linkedin:'https://linkedin.com/company/mapleworks-demo', registrationNumber:'DEMO-CA-002', sponsorLicence:'', sponsorRegistryUrl:'', phone:'+1 416 000 0002', status:'approved', verifiedEmployer:true, visaSponsorVerified:false, createdAt:nowIso() },
  { id:'vp-employer-03', userId:'demo-employer-03', companyName:'Harbour Logistics', companyEmail:'people@harbourlogistics.example', website:'https://harbourlogistics.example', industry:'Logistics', size:'201-500', country:'Nigeria', about:'Demonstration logistics employer.', linkedin:'https://linkedin.com/company/harbour-logistics-demo', registrationNumber:'DEMO-NG-003', phone:'+234 1 000 0003', status:'approved', verifiedEmployer:true, visaSponsorVerified:false, createdAt:nowIso() },
  { id:'vp-employer-04', userId:'demo-employer-04', companyName:'CedarBridge Care', companyEmail:'hr@cedarbridge.example', website:'https://cedarbridge.example', industry:'Healthcare', size:'51-200', country:'Australia', about:'Demo profile awaiting review.', linkedin:'https://linkedin.com/company/cedarbridge-demo', registrationNumber:'DEMO-AU-004', phone:'+61 2 0000 0004', status:'pending', createdAt:nowIso() },
  { id:'vp-employer-05', userId:'demo-employer-05', companyName:'DesertGate Services', companyEmail:'jobs@desertgate.example', website:'https://desertgate.example', industry:'Professional Services', size:'11-50', country:'United Arab Emirates', about:'Demo profile awaiting review.', linkedin:'https://linkedin.com/company/desertgate-demo', registrationNumber:'DEMO-AE-005', phone:'+971 4 000 0005', status:'pending', createdAt:nowIso() }
];
const demoPendingJobs: PortalJob[] = Array.from({length:10},(_,i)=>({
  id:'vp-pending-job-'+String(i+1).padStart(2,'0'),
  title:['Care Coordinator','Frontend Engineer','Warehouse Supervisor','Registered Nurse','Finance Analyst','Project Manager','Support Associate','Data Analyst','Electrical Technician','Operations Lead'][i],
  company:demoEmployers[i%5].companyName,
  location:['Lagos','Toronto','Abuja','Manchester','Dubai'][i%5],
  country:['Nigeria','Canada','Nigeria','United Kingdom','United Arab Emirates'][i%5],
  type:'Full-time', workplace:i%3===0?'Hybrid':'On-site', category:['Healthcare','Technology','Logistics','Business','Operations'][i%5],
  salary:'Competitive salary', description:'Demonstration listing seeded for the admin review queue. Verify all details before publication.',
  requirements:['Relevant experience','Clear communication','Role-specific qualifications'], visa:i%2===1, visaType:i%2===1?'Employer-supported work authorisation':undefined,
  status:'pending', employerId:demoEmployers[i%5].userId, createdAt:nowIso(), expiresAt:new Date(Date.now()+30*86400000).toISOString(), source:'Demo seed'
}));
const demoReports = [
  {id:'vp-report-01',jobId:'vp-pending-job-01',reason:'Employer requested an application processing payment.',status:'open',createdAt:nowIso()},
  {id:'vp-report-02',jobId:'vp-pending-job-04',reason:'Contact email appears unrelated to the company domain.',status:'open',createdAt:nowIso()},
  {id:'vp-report-03',jobId:'vp-pending-job-07',reason:'Possible duplicate vacancy with inconsistent salary.',status:'open',createdAt:nowIso()}
];

async function seedPortal() {
  try { await roles.configure({roles:['owner','admin','moderator','finance']}); } catch {}
  const [seeded] = await db.get('portal_seed',['v1']);
  if (seeded) return;
  // Mark portal bootstrap complete without inserting fictitious employers, vacancies or reports into production data.
  await db.tx.add('portal_seed',[{id:'v1',createdAt:nowIso()}]);
}
async function currentRole(userId:string) {
  try { return await roles.get(userId); } catch { return null; }
}
function roleGate(allowed:string[]) {
  return async (ctx:any) => {
    const assignment = await currentRole(ctx.user!.userId);
    if (!assignment || !allowed.includes(assignment.role)) return error('You do not have permission to access this section.',403);
  };
}
async function getCompany(userId:string):Promise<Company|null> {
  const [company] = await db.get<Company>('portal_companies',[userId]);
  if (company) return company;
  const page = await db.list<Company>('portal_companies',{limit:100});
  return page.items.find(item=>item.userId===userId) || null;
}

export const employerAdminRoutes = {
  'GET /api/portal/bootstrap': [requireAuth(), async () => { await seedPortal(); return json({ready:true}); }],
  'GET /api/employer/onboarding': [requireAuth(), async ctx => {
    await seedPortal();
    return json({company:await getCompany(ctx.user!.userId)});
  }],
  'POST /api/employer/onboarding': [requireAuth(), async ctx => {
    const body = ctx.body as Record<string,string>;
    const email = String(ctx.user!.email || '').toLowerCase();
    const accountDomain = email.split('@')[1] || '';
    const companyEmail = String(body.companyEmail || '').toLowerCase().trim();
    const domain = companyEmail.split('@')[1] || '';
    if (!companyEmail.includes('@') || !domain) return error('Enter a valid company email address.',400);
    const callerRole = await currentRole(ctx.user!.userId);
    const adminTestProfile = (body.testProfile === true || body.testProfile === 'true') && Boolean(callerRole && ['owner','admin'].includes(callerRole.role));
    if (!adminTestProfile) {
      if (freeDomains.has(domain)) return error('Use a company-domain email address. Free email providers cannot qualify for verified status.',400);
      if (accountDomain !== domain) return error('Sign in with the same verified company email domain you entered for the company profile.',400);
    }
    if (!body.companyName || !body.website || !body.industry || !body.country || !body.registrationNumber || !body.phone)
      return error('Complete the required company and verification fields.',400);
    const existing = await getCompany(ctx.user!.userId);
    const record: Company = {
      id:ctx.user!.userId, userId:ctx.user!.userId, companyName:String(body.companyName).slice(0,160),
      companyEmail, website:String(body.website).slice(0,240), industry:String(body.industry).slice(0,100),
      size:String(body.size || '1-10'), country:String(body.country).slice(0,100), about:String(body.about || '').slice(0,3000),
      linkedin:String(body.linkedin || '').slice(0,240), registrationNumber:String(body.registrationNumber).slice(0,120),
      sponsorLicence:String(body.sponsorLicence || '').slice(0,120), sponsorRegistryUrl:String(body.sponsorRegistryUrl || '').slice(0,500),
      // Any submitted profile change must be reviewed again; never retain verification after editable identity or sponsor details change.
      phone:String(body.phone).slice(0,50), status:'pending',
      verifiedEmployer:false,
      visaSponsorVerified:false,
      testProfile:adminTestProfile || existing?.testProfile || false,
      certificatePath:existing?.certificatePath, createdAt:existing?.createdAt || nowIso()
    };
    const [created] = await db.tx.add('portal_companies',[record]);
    if (!created) await db.update('portal_companies',[{id:ctx.user!.userId,record}]);
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:adminTestProfile?'admin_test_employer_profile_created':'employer_verification_submitted',targetId:ctx.user!.userId,createdAt:nowIso()}]);
    return json({company:record,status:record.status,emailVerified:!adminTestProfile,testProfile:adminTestProfile});
  }],
  'POST /api/employer/document': [requireAuth(), async ctx => {
    const body = ctx.body as {fileName:string;content:string;contentType:string};
    if (!body.content || body.content.length>8_000_000 || !['application/pdf','image/jpeg','image/png'].includes(body.contentType))
      return error('Upload a PDF, JPG or PNG verification certificate under 6 MB.',400);
    const path='employer-verification/'+ctx.user!.userId+'/'+Date.now()+'-'+String(body.fileName).replace(/[^a-zA-Z0-9._-]/g,'_');
    const [ok]=await storage.write([{path,content:body.content,contentType:body.contentType}]);
    if (!ok) return error('Certificate upload failed.',500);
    const company=await getCompany(ctx.user!.userId);
    if (company) await db.update('portal_companies',[{id:company.id,record:{...company,certificatePath:path}}]);
    return json({uploaded:true,fileName:body.fileName});
  }],
  'GET /api/employer/dashboard': [requireAuth(), async ctx => {
    await seedPortal();
    const company=await getCompany(ctx.user!.userId);
    const [jobs,applications,credits,payments]=await Promise.all([db.list<PortalJob>('portal_jobs',{limit:1000}),db.list<any>('applications',{limit:1000}),db.list<any>('employer_package_credits',{limit:1000}),db.list<any>('premium_payments',{limit:1000})]);
    const myCredits=credits.items.filter(c=>c.userId===ctx.user!.userId&&c.status==='active');
    return json({company,jobs:jobs.items.filter(j=>j.employerId===ctx.user!.userId),applications:applications.items.filter(a=>a.employerId===ctx.user!.userId),credits:myCredits,remainingCredits:myCredits.reduce((n,c)=>n+Math.max(0,Number(c.remainingCredits||0)),0),payments:payments.items.filter(p=>p.userId===ctx.user!.userId&&p.paymentType==='employer_listing')});
  }],
  'POST /api/employer/jobs': [requireAuth(), async ctx => {
    const company=await getCompany(ctx.user!.userId);
    if (!company || company.status!=='approved') return error('Employer verification must be approved before submitting a paid listing.',403);
    const body=ctx.body as Partial<PortalJob> & {listingType?:string};
    if (!body.title || !body.description || !body.location || !body.country || !body.category) return error('Complete the required job fields.',400);
    const listingType=String(body.listingType||'standard');
    if(!['standard','sponsored','visa'].includes(listingType)) return error('Choose a valid listing type.',400);
    if(listingType==='visa' && (!body.visa || !body.visaType)) return error('A Visa-sponsored listing must include a visa sponsorship type.',400);
    if(listingType==='visa' && (!company.visaSponsorVerified || !company.sponsorLicence || !company.sponsorRegistryUrl)) return error('Your company must have approved visa-sponsor verification, a sponsor licence and an official registry link before using a Visa-sponsored post.',403);
    if(body.visa && (!body.visaType || !company.sponsorLicence || !company.sponsorRegistryUrl)) return error('Add sponsor licence details and registry link before submitting a visa-sponsored role.',400);
    const eligiblePackageIds=listingType==='standard'?['standard','bundle5','bundle20']:listingType==='sponsored'?['sponsored','bundle5','bundle20']:['visa','bundle5','bundle20'];
    const creditsPage=await db.list<any>('employer_package_credits',{limit:1000});
    const credit=creditsPage.items.find(c=>c.userId===ctx.user!.userId&&c.status==='active'&&eligiblePackageIds.includes(String(c.packageId))&&Number(c.remainingCredits||0)>0);
    if(!credit) return error('You do not have a credit for this listing type. Open Billing to purchase the matching package or use an eligible post bundle.',402);
    const createdAt=nowIso();
    const promotionDays=listingType==='sponsored'?14:listingType==='visa'?30:0;
    const job={...body,id:'vp-job-'+Date.now(),company:company.companyName,employerId:ctx.user!.userId,status:'pending',listingType,promotionType:listingType==='standard'?null:listingType,promotionExpiresAt:promotionDays?new Date(Date.now()+promotionDays*86400000).toISOString():null,featured:listingType==='sponsored',sponsoredPlacement:listingType==='sponsored',visaSponsored:listingType==='visa',visaHubPlacement:listingType==='visa',createdAt,expiresAt:new Date(Date.now()+30*86400000).toISOString(),requirements:Array.isArray(body.requirements)?body.requirements:[],source:'Employer direct'} as PortalJob;
    const [id]=await db.tx.add('portal_jobs',[job]);
    if (!id) return error('Could not save job.',500);
    await db.update('employer_package_credits',[{id:credit.id,record:{...credit,remainingCredits:Math.max(0,Number(credit.remainingCredits||0)-1),updatedAt:nowIso()}}]);
    const salaryValue=Number(String(job.salary||'').replace(/[^0-9.]/g,''))||0;
    await db.add('jobs',[{...job,id,postedAt:'Pending review',salaryValue,verified:false,sponsorVerified:false,applyUrl:undefined}]);
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'job_submitted_'+listingType,targetId:id,createdAt}]);
    return json({job,status:'pending',creditPackage:credit.packageId,listingType});
  }],
  'PUT /api/employer/jobs/:id': [requireAuth(), async ctx => {
    const [job]=await db.get<PortalJob>('portal_jobs',[ctx.params.id]);
    if(!job || job.employerId!==ctx.user!.userId) return error('Job not found for this employer.',404);
    if(!['pending','rejected','approved'].includes(job.status)) return error('This job cannot be edited in its current state.',409);
    const company=await getCompany(ctx.user!.userId);
    if(!company || company.status!=='approved') return error('Approved employer verification is required.',403);
    const body=ctx.body as Partial<PortalJob>;
    if(!body.title || !body.description || !body.location || !body.country || !body.category) return error('Complete the required job fields.',400);
    if(body.visa && (!body.visaType || !company.sponsorLicence || !company.sponsorRegistryUrl)) return error('Sponsor evidence is required for visa-sponsored roles.',400);
    const updated={...job,title:String(body.title).slice(0,180),category:String(body.category).slice(0,100),location:String(body.location).slice(0,120),country:String(body.country).slice(0,100),type:String(body.type||job.type),workplace:String(body.workplace||job.workplace),salary:String(body.salary||''),description:String(body.description).slice(0,12000),requirements:Array.isArray(body.requirements)?body.requirements:job.requirements,visa:Boolean(body.visa),visaType:String(body.visaType||''),status:'pending',updatedAt:nowIso(),resubmittedForReview:true};
    await db.update('portal_jobs',[{id:job.id,record:updated}]);
    const [publicJob]=await db.get<any>('jobs',[job.id]);
    if(publicJob) await db.update('jobs',[{id:job.id,record:{...publicJob,...updated,verified:false,sponsorVerified:false,postedAt:'Pending review'}}]);
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'job_edited_resubmitted',targetId:job.id,createdAt:nowIso()}]);
    return json({job:updated,status:'pending'});
  }],
  'GET /api/employer/applicants': [requireAuth(), async ctx => {
    const [jobs, apps, profiles] = await Promise.all([
      db.list<PortalJob>('portal_jobs', { limit:1000 }),
      db.list<any>('applications', { limit:1000 }),
      db.list<any>('profiles', { limit:1000 })
    ]);
    const ownJobIds = new Set(jobs.items.filter(j => j.employerId === ctx.user!.userId).map(j => j.id));
    const ownApplications = apps.items.filter(a => ownJobIds.has(a.jobId) || a.employerId === ctx.user!.userId);
    const enriched = await Promise.all(ownApplications.map(async application => {
      const profile = profiles.items.find(p => p.id === application.userId || p.userId === application.userId);
      const cvPath = application.cvPath || profile?.cvPath || null;
      let cvUrl: string | null = null;
      if (cvPath) {
        try {
          const [signed] = await storage.url([cvPath]);
          cvUrl = signed?.url || null;
        } catch (err) {
          console.error('Could not create applicant CV link', err);
        }
      }
      return {
        ...application,
        name: application.applicantName || application.name || profile?.name || 'Applicant',
        email: application.email || profile?.email || null,
        cvFileName: application.cvFileName || profile?.cvFileName || null,
        cvUrl
      };
    }));
    return json({ applicants: enriched });
  }],
  'POST /api/employer/applicants/:id/status': [requireAuth(), async ctx => {
    const apps=await db.list<any>('applications',{limit:1000});
    const app=apps.items.find(a=>a.id===ctx.params.id);
    if(!app) return error('Application not found.',404);
    const jobs=await db.list<PortalJob>('portal_jobs',{limit:1000});
    if(app.employerId!==ctx.user!.userId&&!jobs.items.some(j=>j.id===app.jobId&&j.employerId===ctx.user!.userId)) return error('You cannot manage this applicant.',403);
    const status=String((ctx.body as any)?.status||'');
    if(!['received','reviewing','shortlisted','interview','rejected','hired'].includes(status)) return error('Invalid applicant status.',400);
    const updated={...app,status,employerUpdatedAt:nowIso()};
    await db.update('applications',[{id:app.id,record:updated}]);
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'applicant_status_'+status,targetId:app.id,createdAt:nowIso()}]);
    return json({application:updated});
  }],
  'GET /api/admin/overview': [requireAuth(), roleGate(['owner','admin','moderator','finance']), async () => {
    await seedPortal();
    const [users,jobs,apps,companies,reports,payments]=await Promise.all([
      db.list<any>('profiles',{limit:1000}),db.list<PortalJob>('portal_jobs',{limit:1000}),
      db.list<any>('applications',{limit:1000}),db.list<Company>('portal_companies',{limit:1000}),db.list<any>('portal_reports',{limit:1000}),db.list<any>('premium_payments',{limit:1000})
    ]);
    const activeJobs=jobs.items.filter(j=>j.status==='approved' && new Date(j.expiresAt).getTime()>Date.now()).length;
    const paid=payments.items.filter(p=>p.status==='success');
    const now=Date.now(),day=86400000;
    const sum=(since:number,currency='NGN')=>paid.filter(p=>String(p.currency||'NGN').toUpperCase()===currency && new Date(p.paidAt||p.createdAt||0).getTime()>=since).reduce((n,p)=>n+Number(p.amount||0),0);
    const revenue={today:sum(now-(now%day)),week:sum(now-7*day),month:sum(new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime()),total:sum(0),usd:{today:sum(now-(now%day),'USD'),week:sum(now-7*day,'USD'),month:sum(new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime(),'USD'),total:sum(0,'USD')}};
    return json({users:users.items.length,activeJobs,applications:apps.items.length,employers:companies.items.length,pendingEmployers:companies.items.filter(c=>c.status==='pending').length,pendingJobs:jobs.items.filter(j=>j.status==='pending').length,openReports:reports.items.filter(r=>r.status==='open').length,premium:users.items.filter(u=>u.membership==='premium').length,revenue,traffic:null,trafficNote:'Traffic analytics are not connected; no sample traffic is displayed.'});
  }],
  'GET /api/admin/employers': [requireAuth(), roleGate(['owner','admin','moderator']), async () => { await seedPortal(); const page=await db.list<Company>('portal_companies',{limit:100}); return json({employers:page.items.filter(item=>!String(item.userId||'').startsWith('demo-employer-') && !String(item.companyEmail||'').endsWith('.example'))}); }],
  'POST /api/admin/employers/:id/decision': [requireAuth(), roleGate(['owner','admin','moderator']), async ctx => {
    const body=ctx.body as {decision:string;reason?:string;visaSponsorVerified?:boolean};
    const page=await db.list<Company>('portal_companies',{limit:1000});
    const company=page.items.find(item=>item.id===ctx.params.id || item.userId===ctx.params.id);
    if (!company) return error('Employer profile not found. Refresh the verification queue and try again.',404);
    if (!['approved','rejected','blacklisted'].includes(body.decision)) return error('Invalid decision.',400);
    const updated={...company,status:body.decision,reason:String(body.reason||''),verifiedEmployer:body.decision==='approved' && !company.testProfile,visaSponsorVerified:body.decision==='approved' && !company.testProfile && Boolean(body.visaSponsorVerified)};
    await db.update('portal_companies',[{id:company.id,record:updated}]);
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'employer_'+body.decision,targetId:company.id,createdAt:nowIso(),reason:updated.reason}]);
    return json({company:updated});
  }],
  'GET /api/admin/team': [requireAuth(), roleGate(['owner','admin']), async () => {
    try { const result=await roles.list(); return json({members:result.members,ladder:result.ladder}); }
    catch (err) { if (isRoleError(err)) return error(err.code,403); throw err; }
  }],
  'POST /api/admin/team/invite': [requireAuth(), roleGate(['owner','admin']), async ctx => {
    const body=ctx.body as {email?:string;role?:string};
    const email=String(body.email||'').trim().toLowerCase();
    const role=String(body.role||'');
    if (!email.includes('@') || !['admin','moderator','finance'].includes(role)) return error('Enter a valid email and team role.',400);
    try {
      const invite=await roles.invite({email,role,joinPath:'#/join'});
      return json({emailed:invite.emailed,joinUrl:invite.emailed?null:invite.joinUrl});
    } catch (err) { if (isRoleError(err)) return error(err.code,403); throw err; }
  }],
  'GET /api/admin/revenue': [requireAuth(), roleGate(['owner','admin','finance']), async () => {
    const page=await db.list<any>('premium_payments',{limit:1000});
    const payments=page.items.filter(p=>p.status==='success').sort((a,b)=>String(b.paidAt||b.createdAt||'').localeCompare(String(a.paidAt||a.createdAt||'')));
    const now=Date.now(),day=86400000,monthStart=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();
    const totalsFor=(currency:string)=>{
      const rows=payments.filter(p=>String(p.currency||'NGN').toUpperCase()===currency);
      const sum=(since:number)=>rows.filter(p=>new Date(p.paidAt||p.createdAt||0).getTime()>=since).reduce((n,p)=>n+Number(p.amount||0),0);
      return {today:sum(now-day),week:sum(now-7*day),month:sum(monthStart),total:sum(0)};
    };
    return json({totals:{NGN:totalsFor('NGN'),USD:totalsFor('USD')},payments,note:'Only successful verified payment records are included.'});
  }],
  'GET /api/admin/jobs': [requireAuth(), roleGate(['owner','admin','moderator']), async () => { await seedPortal(); const page=await db.list<PortalJob>('portal_jobs',{limit:100}); return json({jobs:page.items.filter(j=>j.status==='pending' && j.source!=='Demo seed')}); }],
  'POST /api/admin/jobs/:id/publish': [requireAuth(), roleGate(['owner','admin','moderator']), async ctx => {
    const portalPage=await db.list<any>('portal_jobs',{limit:1000,appdeploy_system_id:true});
    const job=portalPage.items.find(item=>item.id===ctx.params.id || item.__appdeploy_ddb_id===ctx.params.id);
    if (!job) return error('Job not found in employer records.',404);
    if (job.status!=='approved') return error('Only approved jobs can be published.',409);
    const company=await getCompany(job.employerId);
    const publicFields={...job,id:job.id,status:'approved',verified:!company?.testProfile,sponsorVerified:!company?.testProfile && Boolean(company?.visaSponsorVerified),postedAt:'Just approved',salaryValue:Number(String(job.salary||'').replace(/[^0-9.]/g,''))||0,requirements:Array.isArray(job.requirements)?job.requirements:[],source:job.source||'Employer direct'};
    const publicPage=await db.list<any>('jobs',{limit:1000,appdeploy_system_id:true});
    const existing=publicPage.items.find(item=>item.id===job.id || item.__appdeploy_ddb_id===job.id);
    if (existing) {
      const [saved]=await db.update('jobs',[{id:existing.__appdeploy_ddb_id,record:{...existing,...publicFields}}]);
      if (!saved) return error('Could not repair the public listing. Please try again.',500);
    } else {
      const [created]=await db.tx.add('jobs',[publicFields]);
      if (!created) {
        const refreshed=await db.list<any>('jobs',{limit:1000,appdeploy_system_id:true});
        const raced=refreshed.items.find(item=>item.id===job.id || item.__appdeploy_ddb_id===job.id);
        if (!raced) return error('Could not create the public listing. Please try again.',500);
        const [saved]=await db.update('jobs',[{id:raced.__appdeploy_ddb_id,record:{...raced,...publicFields}}]);
        if (!saved) return error('Could not update the public listing. Please try again.',500);
      }
    }
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'job_public_listing_repaired',targetId:job.id,createdAt:nowIso()}]);
    return json({published:true,jobId:job.id});
  }],
  'GET /api/admin/job-records': [requireAuth(), roleGate(['owner','admin','moderator']), async () => {
    const [portal,publicPage]=await Promise.all([
      db.list<any>('portal_jobs',{limit:500,appdeploy_system_id:true}),
      db.list<any>('jobs',{limit:500,appdeploy_system_id:true})
    ]);
    const records=portal.items.map(job=>{
      const pub=publicPage.items.find(item=>item.id===job.id);
      return {id:job.id,title:job.title,company:job.company,location:job.location,country:job.country,category:job.category,status:job.status,createdAt:job.createdAt,expiresAt:job.expiresAt,closingDate:job.closingDate,publicExists:Boolean(pub),publicStatus:pub?.status||null,publicLocation:pub?.location||null,publicCountry:pub?.country||null,publicExpiry:pub?.expiresAt||null};
    }).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
    return json({records,portalCount:portal.items.length,publicCount:publicPage.items.length,portalHasMore:Boolean(portal.nextToken),publicHasMore:Boolean(publicPage.nextToken)});
  }],
  'POST /api/admin/jobs/:id/decision': [requireAuth(), roleGate(['owner','admin','moderator']), async ctx => {
    const body=ctx.body as {decision:string;reason?:string};
    const page=await db.list<PortalJob>('portal_jobs',{limit:1000,appdeploy_system_id:true});
    const match=page.items.find(item=>item.id===ctx.params.id || item.__appdeploy_ddb_id===ctx.params.id);
    if (!match) return error('Job not found. Refresh the job approval queue and try again.',404);
    const job=match as any as PortalJob;
    const storageId=(match as any).__appdeploy_ddb_id as string;
    if (!['approved','rejected','hidden'].includes(body.decision)) return error('Invalid decision.',400);
    const updated={...job,status:body.decision,moderationReason:String(body.reason||''),verified:body.decision==='approved'};
    const [saved]=await db.update('portal_jobs',[{id:storageId,record:updated}]);
    if (!saved) return error('Could not save the moderation decision. Please refresh and retry.',500);
    const publicPage=await db.list<any>('jobs',{limit:1000,appdeploy_system_id:true});
    const publicMatch=publicPage.items.find(item=>item.id===job.id || item.__appdeploy_ddb_id===job.id);
    const company=await getCompany(job.employerId);
    const publicFields={
      ...job,
      id:job.id,
      status:body.decision,
      verified:body.decision==='approved' && !company?.testProfile,
      sponsorVerified:body.decision==='approved' && !company?.testProfile && Boolean(company?.visaSponsorVerified),
      postedAt:body.decision==='approved'?'Just approved':'Pending review',
      salaryValue:Number(String(job.salary||'').replace(/[^0-9.]/g,''))||0,
      requirements:Array.isArray(job.requirements)?job.requirements:[],
      source:job.source||'Employer direct'
    };
    if (publicMatch) {
      const publicId=(publicMatch as any).__appdeploy_ddb_id as string;
      const publicJob=publicMatch as any;
      const [publicSaved]=await db.update('jobs',[{id:publicId,record:{...publicJob,...publicFields}}]);
      if (!publicSaved) return error('Moderation was saved, but the public listing could not be updated. Please retry.',500);
    } else if (body.decision==='approved') {
      // Use the application job ID as the public table key so later repairs and updates are deterministic.
      const [publicCreated]=await db.tx.add('jobs',[publicFields]);
      if (!publicCreated) {
        const refreshed=await db.list<any>('jobs',{limit:1000,appdeploy_system_id:true});
        const existing=refreshed.items.find(item=>item.id===job.id || item.__appdeploy_ddb_id===job.id);
        if (!existing) return error('Moderation was saved, but the public listing could not be created. Please retry from Job records.',500);
        const [publicSaved]=await db.update('jobs',[{id:existing.__appdeploy_ddb_id,record:{...existing,...publicFields}}]);
        if (!publicSaved) return error('Moderation was saved, but the public listing could not be updated. Please retry.',500);
      }
    }
    await db.add('portal_audit',[{actorId:ctx.user!.userId,action:'job_'+body.decision,targetId:ctx.params.id,createdAt:nowIso(),reason:updated.moderationReason}]);
    return json({job:updated});
  }],
  'GET /api/admin/reports': [requireAuth(), roleGate(['owner','admin','moderator']), async () => { await seedPortal(); const page=await db.list<any>('portal_reports',{limit:100}); return json({reports:page.items}); }],
  'POST /api/admin/reports/:id/resolve': [requireAuth(), roleGate(['owner','admin','moderator']), async ctx => {
    const [report]=await db.get<any>('portal_reports',[ctx.params.id]);
    if (String(ctx.params.id).startsWith('vp-report-')) return error('Demonstration reports cannot be actioned as live reports.',404);
    if (!report) return error('Report not found.',404);
    const updated={...report,status:'resolved',resolvedAt:nowIso(),resolvedBy:ctx.user!.userId};
    await db.update('portal_reports',[{id:report.id,record:updated}]);
    return json({report:updated});
  }]
};

// Daily maintenance: expire listings that have passed their expiry or closing date.
// The scheduled handler is deliberately idempotent so repeated runs are safe.
export async function dailyMaintenanceHandler(_event?: any) {
  const now = Date.now();
  const portalPage = await db.list<any>('portal_jobs',{limit:1000,appdeploy_system_id:true});
  const publicPage = await db.list<any>('jobs',{limit:1000,appdeploy_system_id:true});
  let expired = 0;
  for (const item of portalPage.items) {
    if (item.status !== 'approved') continue;
    const expiry = item.expiresAt ? new Date(item.expiresAt).getTime() : Infinity;
    const closing = item.closingDate ? new Date(item.closingDate).getTime() : Infinity;
    if (Math.min(expiry,closing) > now) continue;
    const id = item.__appdeploy_ddb_id || item.id;
    const next = {...item,status:'expired',expiredAt:nowIso()};
    const [saved] = await db.update('portal_jobs',[{id,record:next}]);
    if (!saved) continue;
    const publicMatch = publicPage.items.find((job:any)=>job.id===item.id || job.__appdeploy_ddb_id===item.id);
    if (publicMatch) {
      const publicId = publicMatch.__appdeploy_ddb_id || publicMatch.id;
      await db.update('jobs',[{id:publicId,record:{...publicMatch,status:'expired',expiredAt:nowIso()}}]);
    }
    expired++;
  }
  return {ok:true,expired,checked:portalPage.items.length,ranAt:nowIso()};
}