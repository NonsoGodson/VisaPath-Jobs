import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import { BriefcaseBusiness, CheckCircle2, Copy, FileText, LoaderCircle, RefreshCw, Save, Sparkles } from 'lucide-react';
import './ContentStudio.css';

type Job = { id: string; title: string; company: string; location: string; country: string; category?: string; salary?: string; visa?: boolean; verified?: boolean; sponsorVerified?: boolean; description?: string };
type Draft = { id: string; title: string; format: string; topic: string; content: string; status: string; createdAt: string };
const formats = [
  { value: 'blog', label: 'SEO blog article', hint: 'Long-form article with meta title, meta description, headings, FAQ and internal-link suggestions.' },
  { value: 'video', label: 'Short video script', hint: '30–60 second vertical video with hook, voiceover, on-screen text and CTA.' },
  { value: 'social', label: 'Social media pack', hint: 'Facebook, X, Telegram and LinkedIn variants with channel-appropriate lengths.' },
  { value: 'email', label: 'Weekly email digest', hint: 'Subject line, preview text, job cards and a clear unsubscribe reminder.' }
];
export function ContentStudio({ onNotice }: { onNotice: (message: string) => void }) {
  const [format, setFormat] = useState('blog');
  const [topic, setTopic] = useState('Top 10 Countries Offering Visa Sponsorship Jobs');
  const [audience, setAudience] = useState('International job seekers, including applicants based in Nigeria');
  const [tone, setTone] = useState('Trustworthy, practical, encouraging and clear');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeDraft, setActiveDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const selectedFormat = useMemo(() => formats.find(item => item.value === format) || formats[0], [format]);
  const refresh = async () => {
    setLoading(true);
    try {
      const [jobResult, draftResult] = await Promise.all([api.get('/api/admin/content/jobs'), api.get('/api/admin/content/drafts')]);
      setJobs(jobResult.data.jobs || []);
      setDrafts(draftResult.data.drafts || []);
    } catch {
      onNotice('Could not load the content studio. Confirm your administrator access and try again.');
    } finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const toggleJob = (id: string) => setSelectedJobs(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id].slice(0, 10));
  const generate = async () => {
    if (!topic.trim()) { onNotice('Enter a topic before generating content.'); return; }
    setBusy(true);
    try {
      const result = await api.post('/api/admin/content/generate', { format, topic: topic.trim(), audience, tone, jobIds: selectedJobs });
      const draft = result.data.draft as Draft;
      setDrafts(old => [draft, ...old.filter(item => item.id !== draft.id)]);
      setActiveDraft(draft);
      onNotice('AI draft generated and saved. Review all facts before publishing.');
    } catch (err) {
      const message = err && typeof err === 'object' && 'response' in err
        ? String((err as { response?: { data?: { error?: string } } }).response?.data?.error || 'AI generation failed.')
        : 'AI generation failed. Please try again.';
      onNotice(message);
    } finally { setBusy(false); }
  };
  const saveDraft = async () => {
    if (!activeDraft) return;
    setBusy(true);
    try {
      const result = await api.put('/api/admin/content/drafts/' + encodeURIComponent(activeDraft.id), { title: activeDraft.title, content: activeDraft.content, status: activeDraft.status });
      const saved = result.data.draft as Draft;
      setActiveDraft(saved);
      setDrafts(old => old.map(item => item.id === saved.id ? saved : item));
      onNotice('Draft changes saved.');
    } catch { onNotice('Could not save this draft. Please try again.'); }
    finally { setBusy(false); }
  };
  const copyDraft = async () => {
    if (!activeDraft) return;
    try { await navigator.clipboard.writeText(activeDraft.content); onNotice('Draft copied to clipboard.'); }
    catch { onNotice('Clipboard access is unavailable in this browser. Select and copy the draft text.'); }
  };
  return <main className="page-wrap content-studio">
    <div className="cs-hero"><div><span className="cs-eyebrow">VISAPATH / AI CONTENT STUDIO</span><h1>Turn verified jobs into useful content.</h1><p>Generate editable SEO articles, short-video scripts, social campaigns and email digests. Every draft is saved for review before publishing.</p></div><div className="cs-hero-mark"><Sparkles size={28}/><span>AI assisted<br/>Editorial workflow</span></div></div>
    <div className="cs-trust-note"><CheckCircle2 size={17}/><span>Only approved job records can be selected as source material. AI drafts are not published automatically and must be fact-checked by an editor.</span></div>
    <div className="cs-grid">
      <section className="cs-panel cs-builder">
        <div className="cs-panel-heading"><div><span className="cs-eyebrow">CREATE A NEW ASSET</span><h2>Content brief</h2></div><Sparkles size={20}/></div>
        <label className="cs-field">Content format<select value={format} onChange={event => setFormat(event.target.value)}>{formats.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <p className="cs-hint">{selectedFormat.hint}</p>
        <label className="cs-field">Topic or campaign brief<input value={topic} onChange={event => setTopic(event.target.value)} maxLength={300} placeholder="e.g. Canada visa sponsorship jobs for nurses"/></label>
        <label className="cs-field">Target audience<input value={audience} onChange={event => setAudience(event.target.value)} maxLength={180}/></label>
        <label className="cs-field">Brand voice<input value={tone} onChange={event => setTone(event.target.value)} maxLength={160}/></label>
        <div className="cs-source-heading"><div><BriefcaseBusiness size={17}/><b>Use approved jobs as source material</b></div><span>{selectedJobs.length}/10 selected</span></div>
        <p className="cs-hint">Optional. Selected vacancies provide grounded details such as role, employer, location and published salary.</p>
        <div className="cs-job-list">
          {loading ? <div className="cs-loading"><LoaderCircle className="cs-spin"/> Loading approved jobs…</div> : jobs.length ? jobs.map(job => <label className="cs-job-option" key={job.id}><input type="checkbox" checked={selectedJobs.includes(job.id)} onChange={() => toggleJob(job.id)}/><span><b>{job.title}</b><small>{job.company} · {job.location}, {job.country}{job.visa ? ' · Visa role' : ''}</small></span>{job.verified && <CheckCircle2 size={15}/>}</label>) : <p className="cs-empty">No approved jobs are available yet. You can still create a general career-resource draft.</p>}
        </div>
        <button className="cs-primary" onClick={generate} disabled={busy || loading}><Sparkles size={16}/>{busy ? 'Generating…' : 'Generate content draft'}</button>
      </section>
      <section className="cs-panel cs-output">
        <div className="cs-panel-heading"><div><span className="cs-eyebrow">EDITOR & PREVIEW</span><h2>{activeDraft ? 'Review your draft' : 'Your content appears here'}</h2></div><FileText size={20}/></div>
        {activeDraft ? <>
          <div className="cs-draft-meta"><span>{formats.find(item => item.value === activeDraft.format)?.label || activeDraft.format}</span><span>Saved draft</span><span>{new Date(activeDraft.createdAt).toLocaleDateString()}</span></div>
          <label className="cs-field">Draft title<input value={activeDraft.title} onChange={event => setActiveDraft({ ...activeDraft, title: event.target.value })}/></label>
          <label className="cs-field">Content<textarea className="cs-editor" value={activeDraft.content} onChange={event => setActiveDraft({ ...activeDraft, content: event.target.value })} rows={23}/></label>
          <div className="cs-actions"><button className="cs-secondary" onClick={copyDraft}><Copy size={15}/> Copy text</button><button className="cs-primary" onClick={saveDraft} disabled={busy}><Save size={15}/> Save changes</button></div>
        </> : <div className="cs-empty-state"><div><Sparkles size={28}/></div><b>Ready when you are</b><p>Choose a format, describe the topic and optionally select approved jobs. Your generated draft will open here for editing.</p></div>}
      </section>
    </div>
    <section className="cs-panel cs-library"><div className="cs-panel-heading"><div><span className="cs-eyebrow">EDITORIAL LIBRARY</span><h2>Saved drafts</h2></div><button className="cs-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
      {loading ? <p className="cs-hint">Loading drafts…</p> : drafts.length ? <div className="cs-draft-list">{drafts.map(draft => <button key={draft.id} className={activeDraft?.id === draft.id ? 'cs-draft-row selected' : 'cs-draft-row'} onClick={() => setActiveDraft(draft)}><span className="cs-draft-icon"><FileText size={17}/></span><span><b>{draft.title}</b><small>{draft.format.toUpperCase()} · {new Date(draft.createdAt).toLocaleString()}</small></span><span className="cs-status">{draft.status}</span></button>)}</div> : <p className="cs-empty">No saved drafts yet. Generate your first asset above.</p>}
    </section>
    <p className="cs-footer-note">Editorial safety: never promise a visa, invent a hiring outcome, imply an employer is sponsoring unless the approved listing says so, or publish salary and eligibility claims without checking the original source and current official guidance.</p>
  </main>;
}
