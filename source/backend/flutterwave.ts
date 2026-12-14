import { db, json, error, requireAuth, secrets } from '@appdeploy/sdk';
import { timingSafeEqual } from 'node:crypto';
const now=()=>new Date().toISOString();
async function flw(path:string,method:string,payload?:unknown){
 const key=await secrets.readSecret('FLW_SECRET_KEY');
 const response=await fetch('https://api.flutterwave.com/v3'+path,{method,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},...(payload?{body:JSON.stringify(payload)}:{})});
 const result=await response.json();if(!response.ok||result?.status!=='success')throw new Error(result?.message||'Flutterwave request failed.');return result.data;
}
function equalSecret(a:unknown,b:unknown){if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
async function grantBenefit(payment:any,tx:any){
 if(tx.status!=='successful'||String(tx.tx_ref)!==String(payment.reference)||String(tx.currency)!==String(payment.currency)||Number(tx.amount)<Number(payment.amount))throw new Error('Verified Flutterwave transaction does not match the pending payment.');
 if(payment.paymentType==='employer_listing'){
  const creditMap:Record<string,number>={standard:1,featured:1,urgent:1,visa:1,bundle5:5,bundle20:20,sponsored:1};
  const credits=creditMap[String(payment.packageId)]||0;
  if(!credits)throw new Error('Unrecognised employer package.');
  const existing=await db.list<any>('employer_package_credits',{limit:1000});
  const creditExists=existing.items.some((c:any)=>c.paymentId===payment.id);
  if(!creditExists){
   const [company]=await db.get<any>('portal_companies',[payment.userId]);
   const [creditId]=await db.add('employer_package_credits',[{userId:payment.userId,paymentId:payment.id,packageId:payment.packageId,packageName:payment.packageName,credits,remainingCredits:credits,status:'active',createdAt:now(),companyName:company?.companyName||''}]);
   if(!creditId)throw new Error('Payment was verified, but the posting credit could not be saved. Please retry verification; you will not be charged again.');
  }
  if(payment.status!=='success'||payment.benefitStatus!=='activated'){
   const [updated]=await db.update('premium_payments',[{id:payment.id,record:{...payment,status:'success',provider:'flutterwave',paidAt:tx.created_at||now(),gatewayTransactionId:String(tx.id),benefitStatus:'activated'}}]);
   if(!updated)throw new Error('Posting credit is saved, but the payment record could not be updated. Please refresh billing and retry verification.');
  }
  return {activated:true,employerPayment:true,credits,alreadyCredited:creditExists};
 }
 if(payment.status==='success')return {alreadyProcessed:true};
 const all=await db.list<any>('premium_subscriptions',{limit:1000});const sub=all.items.find((s:any)=>s.id===payment.subscriptionId&&s.reference===payment.reference&&s.userId===payment.userId);if(!sub)throw new Error('Subscription record not found.');
 const months=sub.interval==='yearly'?12:sub.interval==='quarterly'?3:1;const start=new Date(),end=new Date(start);end.setMonth(end.getMonth()+months);
 await db.update('premium_payments',[{id:payment.id,record:{...payment,status:'success',provider:'flutterwave',paidAt:tx.created_at||now(),gatewayTransactionId:String(tx.id)}}]);
 await db.update('premium_subscriptions',[{id:sub.id,record:{...sub,provider:'flutterwave',status:'active',paidAt:tx.created_at||now(),startsAt:start.toISOString(),endsAt:end.toISOString()}}]);
 const [profile]=await db.get<any>('profiles',[payment.userId]);if(profile)await db.update('profiles',[{id:payment.userId,record:{...profile,membership:'premium',premiumUntil:end.toISOString(),updatedAt:now()}}]);
 return {activated:true,premium:true};
}
export const flutterwaveRoutes={
 'GET /api/flutterwave/status':[async()=>{
  const names=await secrets.listSecretNames();const configured=names.includes('FLW_SECRET_KEY')&&names.includes('FLW_SECRET_HASH');if(!configured)return json({provider:'flutterwave',configured:false,connectionValid:false,currencies:['NGN','USD']});
  try{await flw('/balances','GET');return json({provider:'flutterwave',configured:true,connectionValid:true,currencies:['NGN','USD'],mode:'test credential connection checked; no payment initiated'});}catch(e){return json({provider:'flutterwave',configured:true,connectionValid:false,message:e instanceof Error?e.message:'Flutterwave connection failed.'},502);}
 }],
 'POST /api/flutterwave/premium/checkout':[requireAuth(),async ctx=>{
  const body=ctx.body as any;const currency=String(body.currency||'NGN').toUpperCase();const interval=String(body.interval||'');if(!['monthly','quarterly','yearly'].includes(interval)||!['NGN','USD'].includes(currency))return error('Choose a valid billing period and currency.',400);
  const [saved]=await db.get<any>('site_settings',['pricing_strategy']);const cfg=saved?.config||{seeker:{africa:{monthly:3000,quarterly:7500,yearly:24000},international:{monthly:9,quarterly:22,yearly:69}},coupon:{code:'EARLY40',percent:40,months:3,maxUses:100}};
  const prices=currency==='NGN'?cfg.seeker?.africa:cfg.seeker?.international;const base=Number(prices?.[interval]||0);if(!Number.isFinite(base)||base<=0)return error('Premium price is not configured for this currency.',400);
  const coupon=String(body.coupon||'').trim().toUpperCase();let discount=0;if(coupon){const offer=cfg.coupon;if(!offer||coupon!==String(offer.code).toUpperCase())return error('Invalid coupon code.',400);const rows=await db.list<any>('premium_subscriptions',{limit:1000});if(rows.items.filter((s:any)=>s.coupon===coupon&&['pending','active','trialing'].includes(s.status)).length>=Number(offer.maxUses||100))return error('Coupon limit reached.',409);const months=interval==='yearly'?12:interval==='quarterly'?3:1;discount=Math.min(base,Math.round(Number(prices.monthly||base)*Math.min(Number(offer.months||3),months)*Number(offer.percent||0)/100));}
  const amount=Number((base-discount).toFixed(2));if(amount<=0)return error('Invalid payable amount.',400);const reference='vp_flw_premium_'+ctx.user!.userId.replace(/-/g,'').slice(0,12)+'_'+Date.now();
  const [subscriptionId]=await db.add('premium_subscriptions',[{userId:ctx.user!.userId,plan:'premium',interval,provider:'flutterwave',currency,baseAmount:base,discountAmount:discount,amount,coupon,status:'pending',reference,createdAt:now()}]);if(!subscriptionId)return error('Could not create subscription.',500);
  const [paymentId]=await db.add('premium_payments',[{userId:ctx.user!.userId,subscriptionId,provider:'flutterwave',reference,amount,currency,status:'pending',createdAt:now()}]);
  try{const checkout=await flw('/payments','POST',{tx_ref:reference,amount,currency,redirect_url:'https://visapath-jobs-8rmasy.v2.appdeploy.ai/?payment=flutterwave-return',customer:{email:ctx.user!.email,name:ctx.user!.name||'VisaPath Jobs customer'},customizations:{title:'VisaPath Jobs Premium',description:interval+' Premium membership'},meta:{paymentType:'premium_subscription',userId:ctx.user!.userId,subscriptionId,paymentId,interval}});return json({checkoutUrl:checkout.link,reference,amount,currency});}catch(e){return error(e instanceof Error?e.message:'Flutterwave checkout failed.',502);}
 }],
 'POST /api/flutterwave/employer/checkout':[requireAuth(),async ctx=>{
  const body=ctx.body as any;const currency=String(body.currency||'NGN').toUpperCase();if(!['NGN','USD'].includes(currency))return error('Unsupported currency.',400);const [profile]=await db.get<any>('profiles',[ctx.user!.userId]);const companyRows=await db.list<any>('portal_companies',{limit:1000});const company=companyRows.items.find((item:any)=>item.userId===ctx.user!.userId);const isEmployer=profile?.accountType==='employer'||company?.testProfile===true;if(!isEmployer)return error('Complete employer onboarding before purchasing a job-posting package.',403);
  const [saved]=await db.get<any>('site_settings',['pricing_strategy']);const configured=saved?.config?.employers;const defaultPlans=[{id:'standard',name:'Standard post',ngn:10000,usd:29,duration:'30 days',includes:'Listing and applicant dashboard'},{id:'featured',name:'Featured post',ngn:25000,usd:79,duration:'30 days',includes:'Category priority, highlight and social/Telegram push'},{id:'urgent',name:'Urgent post',ngn:15000,usd:49,duration:'14 days',includes:'Urgent tag and priority alert'},{id:'visa',name:'Visa-sponsored post',ngn:30000,usd:99,duration:'30 days',includes:'Visa Hub placement and Premium alert push'},{id:'bundle5',name:'Bundle · 5 posts',ngn:40000,usd:115,duration:'90 days',includes:'Any listing type · 20% bundle saving'},{id:'bundle20',name:'Bundle · 20 posts',ngn:140000,usd:400,duration:'12 months',includes:'Any listing type · 30% bundle saving and priority support'},{id:'sponsored',name:'Sponsored placement',ngn:50000,usd:149,duration:'14 days',includes:'Top-of-search placement'}];const plans=Array.isArray(configured)&&configured.length?configured:defaultPlans;const plan=plans.find((p:any)=>p.id===body.packageId);if(['featured','urgent'].includes(String(body.packageId)))return error('This package is coming soon.',400);const amount=Number(currency==='NGN'?plan?.ngn:plan?.usd);if(!plan||!Number.isFinite(amount)||amount<=0)return error('Choose a valid employer package. Refresh Billing and select a listed package.',400);
  const reference='vp_flw_employer_'+ctx.user!.userId.replace(/-/g,'').slice(0,12)+'_'+Date.now();const [paymentId]=await db.add('premium_payments',[{userId:ctx.user!.userId,provider:'flutterwave',reference,amount,currency,paymentType:'employer_listing',packageId:plan.id,packageName:plan.name,status:'pending',createdAt:now()}]);
  try{const checkout=await flw('/payments','POST',{tx_ref:reference,amount,currency,redirect_url:'https://visapath-jobs-8rmasy.v2.appdeploy.ai/?payment=flutterwave-return',customer:{email:ctx.user!.email,name:ctx.user!.name||'VisaPath Jobs employer'},customizations:{title:'VisaPath Jobs employer listing',description:plan.name},meta:{paymentType:'employer_listing',userId:ctx.user!.userId,paymentId,packageId:plan.id}});return json({checkoutUrl:checkout.link,reference,amount,currency});}catch(e){return error(e instanceof Error?e.message:'Flutterwave checkout failed.',502);}
 }],
 'GET /api/flutterwave/employer/payments':[requireAuth(),async ctx=>{
  const rows=await db.list<any>('premium_payments',{limit:1000});
  const payments=rows.items.filter((p:any)=>p.userId===ctx.user!.userId&&p.provider==='flutterwave'&&p.paymentType==='employer_listing').sort((a:any,b:any)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  return json({payments});
 }],
 'POST /api/flutterwave/employer/verify-reference':[requireAuth(),async ctx=>{
  const body=ctx.body as any;
  const reference=String(body?.reference||'').trim();
  const transactionId=String(body?.transactionId||'').trim();
  if(!reference||!/^\\d{6,24}$/.test(transactionId))return error('Enter the numeric Flutterwave transaction ID from your receipt.',400);
  const rows=await db.list<any>('premium_payments',{limit:1000});
  const payment=rows.items.find((p:any)=>p.reference===reference&&p.userId===ctx.user!.userId&&p.provider==='flutterwave'&&p.paymentType==='employer_listing');
  if(!payment)return error('Employer payment not found for this account.',404);
  const tx=await flw('/transactions/'+encodeURIComponent(transactionId)+'/verify','GET');
  try{return json({verified:true,...await grantBenefit(payment,tx)});}
  catch(e){return error(e instanceof Error?e.message:'Payment verification failed.',400);}
 }],
 'POST /api/flutterwave/webhook':[async ctx=>{
  const names=await secrets.listSecretNames();if(!names.includes('FLW_SECRET_KEY')||!names.includes('FLW_SECRET_HASH'))return error('Flutterwave webhook is not configured.',503);const hash=await secrets.readSecret('FLW_SECRET_HASH');const signature=ctx.event?.headers?.['verif-hash']||ctx.event?.headers?.['Verif-Hash'];if(!equalSecret(signature,hash))return error('Invalid Flutterwave webhook signature.',401);
  const id=(ctx.body as any)?.data?.id;if(!id)return json({received:true,ignored:true});const tx=await flw('/transactions/'+encodeURIComponent(String(id))+'/verify','GET');const reference=String(tx.tx_ref||'');const rows=await db.list<any>('premium_payments',{limit:1000});const payment=rows.items.find((p:any)=>p.reference===reference&&p.provider==='flutterwave');if(!payment)return json({received:true,unmatched:true});try{return json({received:true,...await grantBenefit(payment,tx)});}catch(e){return error(e instanceof Error?e.message:'Transaction verification failed.',400);}
 }],
 'POST /api/flutterwave/verify':[requireAuth(),async ctx=>{
  const body=ctx.body as any;if(!body.transactionId||!body.reference)return error('Transaction ID and reference required.',400);const rows=await db.list<any>('premium_payments',{limit:1000});const payment=rows.items.find((p:any)=>p.reference===String(body.reference)&&p.provider==='flutterwave'&&p.userId===ctx.user!.userId);if(!payment)return error('Payment not found for this account.',404);const tx=await flw('/transactions/'+encodeURIComponent(String(body.transactionId))+'/verify','GET');try{return json({verified:true,...await grantBenefit(payment,tx)});}catch(e){return error(e instanceof Error?e.message:'Verification failed.',400);}
 }]
};
