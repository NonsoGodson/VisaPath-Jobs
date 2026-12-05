import { db, json, error, requireAuth, requireRole } from '@appdeploy/sdk';

const DEFAULT_PRICING = {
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

export const pricingRoutes = {
  'GET /api/pricing': [async () => {
    const [saved] = await db.get<any>('site_settings', ['pricing_strategy']);
    return json({ config: saved?.config || DEFAULT_PRICING });
  }],
  'PUT /api/admin/pricing': [requireAuth(), requireRole('admin'), async ctx => {
    const body = ctx.body as { config?: any };
    const config = body?.config;
    if (!config?.seeker?.africa || !config?.seeker?.international || !Array.isArray(config?.employers) || !config?.coupon?.code) {
      return error('Complete the pricing settings before saving.', 400);
    }
    const bounded = {
      ...DEFAULT_PRICING,
      ...config,
      trialDays: Math.max(0, Math.min(30, Number(config.trialDays ?? 7))),
      coupon: {
        code: String(config.coupon.code).toUpperCase().slice(0, 24),
        percent: Math.max(0, Math.min(100, Number(config.coupon.percent ?? 40))),
        months: Math.max(1, Math.min(12, Number(config.coupon.months ?? 3))),
        maxUses: Math.max(1, Math.min(100000, Number(config.coupon.maxUses ?? 100)))
      }
    };
    const [existing] = await db.get<any>('site_settings', ['pricing_strategy']);
    const record = { id: 'pricing_strategy', key: 'pricing_strategy', config: bounded, updatedAt: new Date().toISOString(), updatedBy: ctx.user!.userId };
    if (existing) await db.update('site_settings', [{ id: 'pricing_strategy', record }]);
    else await db.add('site_settings', [record]);
    return json({ config: bounded, saved: true });
  }]
};
