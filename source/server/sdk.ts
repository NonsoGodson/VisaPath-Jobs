// Drop-in replacement for @appdeploy/sdk, backed by Supabase
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
const env = process.env;
const sb = createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const docs = () => sb.from('docs');
const must = <T extends { error: any }>(r: T) => { if (r.error) throw r.error; return r; };

export const json = (body: any, status = 200) => ({ status, body });
export const error = (message: string, status = 400) => json({ error: message }, status);

const add = async (col: string, records: any[]) => {
  const out: any[] = [];
  for (const rec of records) {
    const id = String(rec.id || randomUUID());
    const r = await docs().insert({ col, id, data: { ...rec, id } });
    if (r.error && r.error.code !== '23505') throw r.error;
    out.push(r.error ? false : id);
  }
  return out;
};
export const db = {
  add, tx: { add },
  async get<T = any>(col: string, ids: string[]): Promise<T[]> {
    const { data } = must(await docs().select('id,data').eq('col', col).in('id', ids.map(String)));
    return ids.map(i => data!.find(d => d.id === String(i))?.data ?? null);
  },
  // Limits of 100+ were whole-table scans, so return every record
  async list<T = any>(col: string, o: { limit?: number; appdeploy_system_id?: boolean } = {}) {
    const max = o.limit && o.limit < 100 ? o.limit : Infinity;
    const items: any[] = [];
    while (items.length < max) {
      const from = items.length;
      const { data } = must(await docs().select('id,data').eq('col', col).order('created_at').order('id')
        .range(from, from + Math.min(999, max - from - 1)));
      if (!data!.length) break;
      items.push(...data!.map(d => ({ ...d.data, id: d.id, __appdeploy_ddb_id: d.id })));
    }
    return { items: items as T[] };
  },
  async update(col: string, rows: { id: string; record: any }[]) {
    return Promise.all(rows.map(async ({ id, record }) => {
      const { __appdeploy_ddb_id, ...rest } = record;
      const { data } = must(await docs().update({ data: { ...rest, id } }).eq('col', col).eq('id', id).select('id'));
      return data!.length > 0;
    }));
  },
  async delete(col: string, ids: string[]) {
    must(await docs().delete().eq('col', col).in('id', ids));
    return ids.map(() => true);
  },
};

export const requireAuth = () => async (ctx: any) => {
  const token = String(ctx.event.headers.authorization || '').replace('Bearer ', '');
  const user = token ? (await sb.auth.getUser(token)).data.user : null;
  if (!user?.email) return error('Please sign in.', 401);
  ctx.user = { userId: user.id, email: user.email, name: user.user_metadata?.full_name };
  current = ctx.user;
};
let current: any = null;
const owners = () => String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim());
const roleOf = async (email: string) => {
  const e = email.toLowerCase();
  if (owners().includes(e)) return 'owner';
  return (await db.get('team_roles', [e]))[0]?.role ?? null;
};
export const requireRole = (role: string) => async (ctx: any) => {
  const denied = await requireAuth()(ctx);
  if (denied) return denied;
  const mine = await roleOf(ctx.user.email);
  if (mine !== 'owner' && mine !== role) return error('Access denied.', 403);
};
export const roles = {
  configure: async (_: any) => {},
  async get(_userId?: string) {
    const role = current && await roleOf(current.email);
    return role ? { role, source: 'team' } : null;
  },
  list: async () => ({ members: (await db.list('team_roles')).items, ladder: ['owner', 'admin', 'moderator', 'finance'] }),
  async invite({ email, role, joinPath }: any) {
    const id = email.toLowerCase();
    if (!(await add('team_roles', [{ id, email: id, role }]))[0]) await db.update('team_roles', [{ id, record: { email: id, role } }]);
    return { emailed: false, joinUrl: env.SITE_URL + '/' + joinPath };
  },
};
export const isRoleError = (_: any): _ is { code: string } => false;

export const storage = {
  write: (files: { path: string; content: string; contentType: string }[]) => Promise.all(files.map(async f =>
    !(await sb.storage.from('files').upload(f.path, Buffer.from(f.content, 'base64'), { contentType: f.contentType, upsert: true })).error)),
  url: (paths: string[]) => Promise.all(paths.map(async p =>
    (await sb.storage.from('files').createSignedUrl(p, 3600)).data?.signedUrl)),
};
export const secrets = {
  listSecretNames: async () => Object.keys(env).filter(k => env[k]),
  readSecret: async (k: string) => env[k] as string,
};
export const email = {
  async sendToUser({ userId, subject, heading, paragraphs = [] }: any) {
    const to = (await sb.auth.admin.getUserById(userId)).data.user?.email;
    if (!to || !env.RESEND_API_KEY) throw new Error('Email not configured');
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.EMAIL_FROM, to, subject, text: [heading, ...paragraphs, env.SITE_URL].join('\n\n') }),
    });
    if (!r.ok) throw new Error('Email failed');
  },
};
export const isEmailError = (_: any): _ is { code: string } => false;
export const ai = { generate: async (_: any): Promise<{ text: string }> => { throw new Error('AI is not configured'); } };
export const ws = { send: async (..._: any[]) => {} };

export const router = (routes: Record<string, Function[]>) => async (method: string, path: string, ctx: any) => {
  for (const [key, chain] of Object.entries(routes)) {
    const [m, pattern] = key.split(' ');
    const names: string[] = [];
    const match = m === method && path.match('^' + pattern.replace(/:(\w+)/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '$');
    if (!match) continue;
    ctx.params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(match[i + 1])]));
    current = null;
    for (const step of chain) { const res = await step(ctx); if (res) return res; }
  }
  return error('Not found', 404);
};
