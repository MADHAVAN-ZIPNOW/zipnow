import { useEffect, useState, type FormEvent } from 'react';
import { PageHero } from '../ui';
import { API_URL, SITE, writeLink } from '../site';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

export function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });

  // the free server sleeps when unused: wake it while the visitor is still typing
  useEffect(() => { fetch(`${API_URL}/api/health`).catch(() => {}); }, []);

  const field = (key: keyof typeof form) => ({
    id: key, name: key, value: form[key],
    onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
  });

  async function send(e: FormEvent) {
    e.preventDefault();
    setStatus('sending');
    try {
      const r = await fetch(`${API_URL}/api/contact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form), signal: AbortSignal.timeout(90_000),
      });
      setStatus(r.ok ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    }
  }

  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(SITE.email).then(() => setCopied(true), () => setCopied(false));

  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let us <span className="grad">talk.</span></>} lead="Projects, partnerships, research or simply a question." />
      <section className="block split contact">
        {status === 'sent' ? (
          <div className="card ai" role="status"><h3>Message sent</h3><p>Thank you, {form.name}. We will reply to {form.email}.</p></div>
        ) : (
          <form onSubmit={send}>
            <label htmlFor="name">Your name</label>
            <input {...field('name')} required maxLength={80} autoComplete="name" />
            <label htmlFor="email">Your email</label>
            <input {...field('email')} type="email" required maxLength={120} autoComplete="email" />
            <label htmlFor="message">Message</label>
            <textarea {...field('message')} required minLength={10} maxLength={3000} rows={6} />
            <input {...field('website')} className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
            {status === 'failed' && <p className="error" role="alert">The message could not be sent. <a {...writeLink(`Message from ${form.name}`, form.message)}>Send it from your own email instead</a>.</p>}
          </form>
        )}
        <div className="cards">
          <div className="card ai"><h3>Email</h3><p className="wrap">{SITE.email}</p>
            <div className="card-actions">
              <a className="btn small" {...writeLink('Hello ZipNow')}>Write to us</a>
              <button type="button" className="btn ghost small" onClick={copy}>{copied ? 'Copied ✓' : 'Copy address'}</button>
            </div>
          </div>
          <a className="card space" href={SITE.linkedin} target="_blank" rel="noopener"><h3>LinkedIn</h3><p>Follow our work.</p><em>Open →</em></a>
          <a className="card quantum" href={SITE.instagram} target="_blank" rel="noopener"><h3>Instagram</h3><p>See what we are building.</p><em>Open →</em></a>
        </div>
      </section>
    </>
  );
}
