import { db, json, error, requireAuth, requireRole, email, isEmailError } from '@appdeploy/sdk';

const APP_URL = 'https://visapath-jobs-8rmasy.v2.appdeploy.ai/';
const HIGH_SALARY_THRESHOLD = 5000000;
const now = () => new Date().toISOString();

type SavedSearch = {
  id: string; userId: string; keyword?: string; country?: string; category?: string;
  jobType?: string; salaryMin?: number; visaOnly?: boolean; frequency: 'instant'|'daily'|'weekly';
  emailEnabled: boolean; whatsappEnabled: boolean; whatsappNumber?: string;
  whatsappOptInAt?: string; paused: boolean; createdAt: string;
};
type Subscription = { id: string; userId: string; status: string; plan: string; interval: string; createdAt: string; renewalAt?: string };

async function profileFor(userId: string) {
  const [p] = await db.get<any>('profiles', [userId]);
  return p || { id: userId, userId, membership: 'free' };
}
function isPremium(profile: any) {
  const active = !profile.premiumUntil || new Date(profile.premiumUntil).getTime() > Date.now();
  return active && (profile.membership === 'premium' || profile.membership === 'premium_trial');
}
function needsPremium(job: any) {
  return Boolean(job.visa) || Number(job.salaryValue || 0) >= HIGH_SALARY_THRESHOLD;
}
function matches(search: SavedSearch, job: any) {
  const haystack = [job.title, job.company, job.category, job.location, job.country].join(' ').toLowerCase();
  return (!search.keyword || haystack.includes(search.keyword.toLowerCase()))
    && (!search.country || search.country === 'All countries' || job.country === search.country)
    && (!search.category || search.category === 'All categories' || job.category === search.category)
    && (!search.jobType || search.jobType === 'All types' || job.type === search.jobType)
    && (!search.salaryMin || Number(job.salaryValue || 0) >= search.salaryMin)
    && (!search.visaOnly || Boolean(job.visa));
}

export const premiumAlertRoutes = {
  'GET /api/premium/status': [requireAuth(), async ctx => {
    const profile = await profileFor(ctx.user!.userId);
    const [subs, payments, apps] = await Promise.all([
      db.list<Subscription>('premium_subscriptions', { limit: 50 }),
      db.list<any>('premium_payments', { limit: 50 }),
      db.list<any>('applications', { limit: 100 })
    ]);
    const month = new Date().toISOString().slice(0,7);
    const used = apps.items.filter(a => a.userId === ctx.user!.userId && String(a.createdAt).slice(0,7) === month).length;
    const subscription = subs.items.find(s => s.userId === ctx.user!.userId && ['active','trialing','pending','cancel_at_period_end'].includes(s.status)) || null;
    return json({ premium: isPremium(profile), membership: profile.membership || 'free', applicationsUsed: used, applicationLimit: isPremium(profile) ? null : 10, subscription, paymentHistory: payments.items.filter(p => p.userId === ctx.user!.userId).slice(0,10), salaryThreshold: HIGH_SALARY_THRESHOLD });
  }],
  'GET /api/premium/job/:id': [requireAuth(), async ctx => {
    const [job] = await db.get<any>('jobs', [ctx.params.id]);
    if (!job || job.status !== 'approved') return error('Job not found',404);
    const profile = await profileFor(ctx.user!.userId);
    if (needsPremium(job) && !isPremium(profile)) return error('Premium membership is required to view these job details.',403);
    return json({ job });
  }],
  'POST /api/premium/checkout': [requireAuth(), async () => error('Use the secure Flutterwave checkout to purchase Premium.', 410)],
  'POST /api/premium/cancel': [requireAuth(), async ctx => {
    const page = await db.list<Subscription>('premium_subscriptions',{limit:100});
    const current = page.items.find(s=>s.userId===ctx.user!.userId && ['active','trialing'].includes(s.status));
    if (!current) return error('No active subscription was found.',404);
    await db.update('premium_subscriptions',[{id:current.id,record:{...current,status:'cancel_at_period_end',cancelRequestedAt:now(),cancelReason:String((ctx.body as any)?.reason||'').slice(0,500)}}]);
    return json({ok:true,status:'cancel_at_period_end'});
  }],
  'GET /api/alerts': [requireAuth(), async ctx => {
    const page = await db.list<SavedSearch>('saved_searches',{limit:100});
    return json({ searches:page.items.filter(s=>s.userId===ctx.user!.userId) });
  }],
  'POST /api/alerts': [requireAuth(), async ctx => {
    const body = ctx.body as Partial<SavedSearch>;
    const profile = await profileFor(ctx.user!.userId);
    const page = await db.list<SavedSearch>('saved_searches',{limit:100});
    const mine = page.items.filter(s=>s.userId===ctx.user!.userId);
    const limit = isPremium(profile) ? 10 : 1;
    if (mine.length >= limit) return error(isPremium(profile) ? 'You can save up to 10 searches.' : 'Free members can save one search. Upgrade to Premium for 10 saved searches.',403);
    if (body.whatsappEnabled && !isPremium(profile)) return error('WhatsApp alerts are a Premium feature.',403);
    if (!body.keyword && !body.country && !body.category && !body.visaOnly) return error('Add at least one matching condition.',400);
    const record: SavedSearch = {
      id:'alert-'+ctx.user!.userId+'-'+Date.now(), userId:ctx.user!.userId,
      keyword:String(body.keyword||'').slice(0,100), country:String(body.country||''),
      category:String(body.category||''), jobType:String(body.jobType||''),
      salaryMin:Number(body.salaryMin||0), visaOnly:Boolean(body.visaOnly),
      frequency:isPremium(profile) ? (body.frequency || 'instant') : 'weekly',
      emailEnabled:body.emailEnabled !== false, whatsappEnabled:Boolean(body.whatsappEnabled),
      whatsappNumber:String(body.whatsappNumber||'').slice(0,30),
      whatsappOptInAt:body.whatsappEnabled ? now() : undefined,
      paused:false, createdAt:now()
    };
    const [id] = await db.add('saved_searches',[record]);
    if (!id) return error('Could not save this alert.',500);
    await db.add('alert_consent_log',[{userId:ctx.user!.userId,alertId:id,action:'created',emailOptIn:record.emailEnabled,whatsappOptIn:record.whatsappEnabled,createdAt:now()}]);
    return json({search:record});
  }],
  'POST /api/alerts/:id/pause': [requireAuth(), async ctx => {
    const [s] = await db.get<SavedSearch>('saved_searches',[ctx.params.id]);
    if (!s || s.userId !== ctx.user!.userId) return error('Alert not found.',404);
    const updated={...s,paused:!s.paused};
    await db.update('saved_searches',[{id:s.id,record:updated}]);
    return json({search:updated});
  }],
  'DELETE /api/alerts/:id': [requireAuth(), async ctx => {
    const [s] = await db.get<SavedSearch>('saved_searches',[ctx.params.id]);
    if (!s || s.userId !== ctx.user!.userId) return error('Alert not found.',404);
    await db.delete('saved_searches',[s.id]);
    await db.add('alert_consent_log',[{userId:ctx.user!.userId,alertId:s.id,action:'deleted',createdAt:now()}]);
    return json({deleted:true});
  }],
  'GET /api/admin/alerts/metrics': [requireAuth(), requireRole('admin'), async () => {
    const [logs, searches, subs] = await Promise.all([
      db.list<any>('alert_delivery_logs',{limit:100}),
      db.list<SavedSearch>('saved_searches',{limit:100}),
      db.list<Subscription>('premium_subscriptions',{limit:100})
    ]);
    return json({sent:logs.items.filter(x=>x.status==='sent').length,opened:logs.items.filter(x=>x.opened).length,clicked:logs.items.filter(x=>x.clicked).length,bounced:logs.items.filter(x=>x.status==='bounced').length,activeSearches:searches.items.filter(x=>!x.paused).length,pendingSubscriptions:subs.items.filter(x=>x.status==='pending').length,lockedViews:logs.items.filter(x=>x.event==='locked_view').length});
  }],
  'POST /api/premium/locked-view': [async ctx => {
    const body=ctx.body as {jobId?:string};
    if (body.jobId) await db.add('premium_funnel_events',[{event:'locked_view',jobId:body.jobId,createdAt:now()}]);
    return json({recorded:true});
  }]
};

export async function dispatchJobAlerts(event: { type:'cron'; name:string }) {
  const jobs = await db.list<any>('jobs',{limit:100});
  const approved = jobs.items.filter(j=>j.status==='approved' && j.createdAt && Date.now()-new Date(j.createdAt).getTime()<10*60*1000);
  const searches = await db.list<SavedSearch>('saved_searches',{limit:100});
  const profiles = await db.list<any>('profiles',{limit:100});
  for (const job of approved) {
    for (const search of searches.items) {
      if (search.paused || !matches(search,job)) continue;
      const profile = profiles.items.find(p=>p.userId===search.userId);
      const premium = isPremium(profile || {});
      if (premium && search.frequency==='instant' && search.emailEnabled) {
        const logKey='alert-'+search.id+'-'+job.id;
        const [sent] = await db.get<any>('alert_delivery_logs',[logKey]);
        if (sent) continue;
        try {
          await email.sendToUser({userId:search.userId,subject:'A new job matches your VisaPath alert',heading:'A role worth a closer look',paragraphs:[job.title+' · '+job.company,job.location+', '+job.country,job.salary || 'Salary not disclosed'],button:{label:'View opportunity',url:APP_URL+'#/jobs'},idempotencyKey:logKey});
          await db.add('alert_delivery_logs',[{id:logKey,userId:search.userId,jobId:job.id,status:'sent',channel:'email',createdAt:now()}]);
        } catch (err) {
          console.warn('job alert email skipped',isEmailError(err)?err.code:err);
          await db.add('alert_delivery_logs',[{id:logKey,userId:search.userId,jobId:job.id,status:'failed',channel:'email',createdAt:now()}]);
        }
      }
    }
  }
  return {statusCode:200};
}
