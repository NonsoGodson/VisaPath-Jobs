import { handler, dailyMaintenanceHandler } from '../backend/index';
import { dispatchJobAlerts } from '../backend/premium-alerts';

export default async function (req: any, res: any) {
  const url = new URL(req.url, 'http://x');
  const path = '/api/' + (url.searchParams.get('__path') ?? url.pathname.replace(/^\/api\//, ''));
  try {
    if (path.startsWith('/api/cron/')) {
      if (req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) return res.status(401).end();
      if (path.endsWith('daily')) await dailyMaintenanceHandler();
      await dispatchJobAlerts({ type: 'cron', name: path.endsWith('weekly') ? 'weekly-alert-digest' : 'alert-dispatch' });
      return res.status(200).json({ ok: true });
    }
    const out: any = await (handler as any)(req.method, path, {
      body: req.body || {}, query: Object.fromEntries(url.searchParams), params: {}, event: { headers: req.headers },
    });
    res.status(out.status).json(out.body);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}
