import { db, json, error, requireAuth, requireRole } from '@appdeploy/sdk';

const SITE_URL = 'https://visapath-jobs-8rmasy.v2.appdeploy.ai';
const stamp = () => new Date().toISOString();

const countries = ['United Kingdom','Canada','Germany','United Arab Emirates','United States'];
const categories = ['Healthcare','Technology','Engineering'];
const pageSeed = countries.flatMap(country => categories.map(category => ({
  id: 'seo-' + category.toLowerCase() + '-' + country.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
  type: 'category-country',
  country,
  category,
  slug: '/jobs/' + category.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '-jobs-in-' + country.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
  title: category + ' jobs in ' + country + ' | VisaPath Jobs',
  description: 'Explore verified ' + category.toLowerCase() + ' vacancies in ' + country + ', including employer-supported opportunities.',
  intro: 'Discover current ' + category.toLowerCase() + ' opportunities in ' + country + '. Review employer information, compare role requirements and apply through the stated recruitment channel.',
  faqs: [{q:'Are these jobs verified?',a:'VisaPath reviews employer and vacancy submissions before publication, but applicants should always confirm details with the hiring organisation.'},{q:'Do all roles offer visa sponsorship?',a:'No. Check each listing for its sponsorship status and confirm eligibility with the employer.'}],
  createdAt: stamp()
})));

const blogSeed = [
  ['Top 10 Countries Offering Visa Sponsorship Jobs','Visa guides','Compare popular destinations, hiring sectors and the checks to make before applying.'],
  ['How to Spot Fake Job Offers','Job search safety','Recognise payment requests, suspicious domains and pressure tactics before sharing personal data.'],
  ['How to Build an ATS-Friendly CV','CV tips','Use clear headings, relevant keywords and measurable achievements to help recruiters scan your CV.'],
  ['Writing a Cover Letter That Gets Read','CV tips','Connect your evidence to the role and keep your message specific and concise.'],
  ['Preparing for an International Job Interview','Interview tips','Research the employer, practise examples and prepare questions about relocation and work authorisation.'],
  ['Understanding the UK Skilled Worker Route','Visa guides','Learn what sponsorship means and where to verify official requirements before applying.'],
  ['Working in Canada: A Job Seeker Checklist','Country guides','Organise credentials, employer checks and application documents for a Canadian search.'],
  ['Finding Healthcare Jobs in Germany','Country guides','Explore language, recognition and employer requirements for healthcare careers.'],
  ['Remote Work: How to Check a Vacancy Is Genuine','Job search safety','Validate company websites, job descriptions and interview processes for remote vacancies.'],
  ['Salary Research Before You Relocate','Career strategy','Compare total compensation, living costs and benefits before accepting an overseas offer.']
].map((x,i)=>({id:'seo-blog-'+(i+1),title:x[0],category:x[1],excerpt:x[2],body:x[2]+' Start with primary employer information, check current official guidance and keep a record of the details you verify. VisaPath encourages candidates to avoid recruitment fees and never send money to secure a job.',author:'VisaPath Editorial Team',published:true,createdAt:stamp()}));

const legalSeed = [
  {id:'about',title:'About VisaPath Jobs',body:'VisaPath Jobs helps candidates discover local and international employment opportunities. Listings are reviewed before publication, but candidates should independently confirm offers and eligibility.'},
  {id:'contact',title:'Contact VisaPath Jobs',body:'For support, job reports or employer enquiries, use the contact form in your account or the support email configured by the site owner.'},
  {id:'privacy',title:'Privacy Policy',body:'VisaPath processes account, CV, application and preference information to provide recruitment services. Configure a privacy contact, retention periods, lawful bases and data-subject request process before public launch.'},
  {id:'terms',title:'Terms of Use',body:'Users must provide accurate information, use listings lawfully and report suspicious activity. VisaPath does not guarantee hiring outcomes or visa eligibility.'},
  {id:'cookies',title:'Cookie Policy',body:'Essential cookies support site operation. Analytics and advertising technologies should load only according to the visitor’s consent choices and applicable law.'}
];

async function seedSeo() {
  const [marker] = await db.get('seo_seed',['v1']);
  if (marker) return;
  await db.tx.add('seo_landing_pages', pageSeed);
  await db.tx.add('seo_blog_posts', blogSeed);
  await db.tx.add('seo_legal_pages', legalSeed);
  await db.tx.add('seo_settings',[{id:'global',publisherId:'',adsTxt:'',ga4Id:'',searchConsoleVerification:'',consentMode:'v2',updatedAt:stamp()}]);
  await db.tx.add('seo_affiliates',[
    {id:'aff-cv',title:'CV writing services',category:'CV writing',url:'https://example.com/cv-writing',label:'Sponsored',active:true},
    {id:'aff-immigration',title:'Immigration guidance',category:'Immigration consultants',url:'https://example.com/immigration',label:'Sponsored',active:true},
    {id:'aff-courses',title:'Career courses',category:'Online courses',url:'https://example.com/courses',label:'Sponsored',active:true},
    {id:'aff-relocation',title:'Relocation support',category:'Relocation services',url:'https://example.com/relocation',label:'Sponsored',active:true},
    {id:'aff-insurance',title:'International insurance',category:'Insurance',url:'https://example.com/insurance',label:'Sponsored',active:true}
  ]);
  await db.tx.add('seo_seed',[{id:'v1',createdAt:stamp()}]);
}

async function settings() {
  await seedSeo();
  const [row] = await db.get<any>('seo_settings',['global']);
  return row || {id:'global',publisherId:'',adsTxt:'',ga4Id:'',searchConsoleVerification:''};
}

function xmlResponse(body:string) {
  return {statusCode:200,headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=300'},body};
}
function textResponse(body:string) {
  return {statusCode:200,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=300'},body};
}

export const seoMonetizationRoutes = {
  'GET /api/seo/config': [async () => {
    const s=await settings();
    return json({publisherId:s.publisherId || '',ga4Id:s.ga4Id || '',consentMode:'v2'});
  }],
  'GET /api/seo/landing-pages': [async () => {
    await seedSeo();
    const p=await db.list<any>('seo_landing_pages',{limit:100});
    return json({pages:p.items});
  }],
  'GET /api/seo/blog': [async () => {
    await seedSeo();
    const p=await db.list<any>('seo_blog_posts',{limit:30});
    return json({posts:p.items.filter(x=>x.published)});
  }],
  'GET /api/seo/affiliates': [async () => {
    await seedSeo();
    const p=await db.list<any>('seo_affiliates',{limit:30});
    return json({widgets:p.items.filter(x=>x.active)});
  }],
  'POST /api/seo/affiliate/:id/click': [async ctx => {
    const [item]=await db.get<any>('seo_affiliates',[ctx.params.id]);
    if(!item || !item.active) return error('Affiliate item not found',404);
    await db.add('seo_affiliate_events',[{affiliateId:item.id,event:'click',createdAt:stamp()}]);
    return json({url:item.url});
  }],
  'POST /api/seo/consent': [async ctx => {
    const body=ctx.body as {analytics?:boolean;advertising?:boolean;necessary?:boolean};
    await db.add('seo_consent_logs',[{analytics:Boolean(body.analytics),advertising:Boolean(body.advertising),necessary:true,createdAt:stamp(),consentMode:'v2'}]);
    return json({saved:true});
  }],
  'POST /api/seo/ad-event': [async ctx => {
    const body=ctx.body as {slot?:string;event?:string};
    if(!['impression','click'].includes(String(body.event))) return error('Invalid event',400);
    await db.add('seo_ad_events',[{slot:String(body.slot||'unknown').slice(0,80),event:body.event,createdAt:stamp()}]);
    return json({recorded:true});
  }],
  'GET /ads.txt': [async () => {
    const s=await settings();
    return textResponse(String(s.adsTxt||''));
  }],
  'GET /robots.txt': [async () => textResponse('User-agent: *\nAllow: /\nDisallow: /#/dashboard\nDisallow: /#/admin\nSitemap: '+SITE_URL+'/sitemap.xml\n')],
  'GET /sitemap.xml': [async () => {
    await seedSeo();
    const [jobs,pages,posts]=await Promise.all([
      db.list<any>('jobs',{limit:100}),db.list<any>('seo_landing_pages',{limit:100}),db.list<any>('seo_blog_posts',{limit:30})
    ]);
    const urls=[SITE_URL+'/',...pages.items.map(p=>SITE_URL+p.slug),...posts.items.filter(p=>p.published).map(p=>SITE_URL+'/blog/'+p.id),...jobs.items.filter(j=>j.status==='approved').map(j=>SITE_URL+'/jobs/'+j.id)];
    const body='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u.replace(/&/g,'&amp;')+'</loc></url>').join('')+'</urlset>';
    return xmlResponse(body);
  }],
  'GET /api/seo/admin': [requireAuth(),requireRole('admin'),async () => {
    await seedSeo();
    const [s,ads,aff,land,posts]=await Promise.all([
      settings(),db.list<any>('seo_ad_events',{limit:100}),db.list<any>('seo_affiliate_events',{limit:100}),
      db.list<any>('seo_landing_pages',{limit:100}),db.list<any>('seo_blog_posts',{limit:30})
    ]);
    const slotStats=['header','sidebar','job-listings','job-detail','blog','footer'].map(slot=>({slot,impressions:ads.items.filter(x=>x.slot===slot&&x.event==='impression').length,clicks:ads.items.filter(x=>x.slot===slot&&x.event==='click').length}));
    return json({settings:s,slotStats,affiliateClicks:aff.items.length,landingPages:land.items,posts:posts.items});
  }],
  'PUT /api/seo/admin/settings': [requireAuth(),requireRole('admin'),async ctx => {
    const body=ctx.body as Record<string,string>;
    const prior=await settings();
    const next={...prior,publisherId:String(body.publisherId||'').slice(0,80),adsTxt:String(body.adsTxt||'').slice(0,20000),ga4Id:String(body.ga4Id||'').slice(0,40),searchConsoleVerification:String(body.searchConsoleVerification||'').slice(0,300),updatedAt:stamp()};
    await db.update('seo_settings',[{id:'global',record:next}]);
    return json({settings:next});
  }],
  'PUT /api/seo/admin/landing/:id': [requireAuth(),requireRole('admin'),async ctx => {
    await seedSeo();
    const [page]=await db.get<any>('seo_landing_pages',[ctx.params.id]);
    if(!page) return error('Landing page not found',404);
    const body=ctx.body as Record<string,any>;
    const next={...page,title:String(body.title||page.title).slice(0,180),description:String(body.description||page.description).slice(0,320),intro:String(body.intro||page.intro).slice(0,3000),updatedAt:stamp()};
    await db.update('seo_landing_pages',[{id:page.id,record:next}]);
    return json({page:next});
  }]
};
