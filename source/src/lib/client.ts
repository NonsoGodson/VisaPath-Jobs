// Drop-in replacement for @appdeploy/client
import { createClient } from '@supabase/supabase-js';
const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, { auth: { flowType: 'pkce' } });

async function call(method: string, url: string, body?: unknown) {
  const token = (await sb.auth.getSession()).data.session?.access_token;
  const r = await fetch(url, {
    method, body: body ? JSON.stringify(body) : undefined,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  });
  const data: any = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || r.statusText), { response: { status: r.status, data } });
  return { data };
}
export const api = {
  get: (u: string) => call('GET', u), post: (u: string, b?: unknown) => call('POST', u, b),
  put: (u: string, b?: unknown) => call('PUT', u, b), delete: (u: string) => call('DELETE', u),
};
export const auth = {
  async getUser() {
    const u = (await sb.auth.getSession()).data.session?.user;
    return u ? { userId: u.id, email: u.email, name: u.user_metadata?.full_name } : null;
  },
  async signInWithRedirect() {
    const email = window.prompt('Enter your email to receive a sign-in link');
    if (!email) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
    window.alert(error ? error.message : 'Check your email and open the link in this browser.');
  },
  async signOut() { await sb.auth.signOut(); },
};
