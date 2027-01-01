import { useEffect, useState, type ReactNode } from 'react';
import { SITE, writeLink } from './site';
import { useEffects } from './effects';

const NAV = [['ai', 'AI'], ['space', 'Space'], ['quantum', 'Quantum'], ['about', 'Company']];

const Brand = () => (
  <a className="brand" href="/"><img src="/assets/logo.png" alt="" width="34" height="34" /><img className="wordmark" src="/assets/wordmark.png" alt="ZipNow" width="128" height="16" /></a>
);

export function Layout({ current, children }: { current: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffects();
  useEffect(() => { document.body.classList.toggle('locked', open); }, [open]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <canvas id="stars" aria-hidden="true" />
      <header className="top">
        <Brand />
        <button className={open ? 'menu open' : 'menu'} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
        <nav className={open ? 'open' : ''}>
          {NAV.map(([page, label]) => <a key={page} href={`/${page}.html`} aria-current={current === page ? 'page' : undefined}>{label}</a>)}
          <a className="btn small" href="/contact.html">Contact us</a>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer>
        <div className="foot">
          <div className="about"><Brand /><p>Artificial intelligence, space and quantum. Founded 22 November 2025.</p></div>
          <div><h4>Products</h4><a href="/ai.html#elvarn">ELVARN</a><a href="/ai.html#jarvis">Jarvis</a></div>
          <div><h4>Research</h4><a href="/space.html">Space</a><a href="/quantum.html">Quantum</a></div>
          <div><h4>Company</h4><a href="/about.html">About</a><a href="/contact.html">Contact</a></div>
          <div><h4>Follow</h4>
            <a href={SITE.instagram} target="_blank" rel="noopener">Instagram</a>
            <a href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a>
            <a {...writeLink('Hello ZipNow')}>Email</a>
          </div>
        </div>
        <p className="legal">© {new Date().getFullYear()} ZipNow. All rights reserved.</p>
      </footer>
    </>
  );
}
