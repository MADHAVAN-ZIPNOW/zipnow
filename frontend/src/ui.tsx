import { useEffect, useRef, type ReactNode } from 'react';
import type { SceneKind } from './scene';

export function Stage({ kind, label }: { kind: SceneKind; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined, gone = false;
    // the 3D library is large, so it loads only on pages that show a scene
    import('./scene').then(({ mount }) => { if (!gone && ref.current) stop = mount(ref.current, kind); });
    return () => { gone = true; stop?.(); };
  }, [kind]);
  return <div className="stage" ref={ref} role="img" aria-label={label}><img src="/assets/logo.png" alt="" /></div>;
}

export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead: string; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{lead}</p>{children}
    </section>
  );
}

export function Cta({ title, text }: { title: string; text: string }) {
  return (
    <section className="cta reveal"><h2>{title}</h2><p>{text}</p><a className="btn" href="/contact.html">Talk to us</a></section>
  );
}

export function Items({ className, items }: { className: string; items: [string, string][] }) {
  const List = className === 'features' ? 'ul' : 'ol';
  return (
    <List className={className}>
      {items.map(([name, text]) => <li key={name} className={className === 'features' ? undefined : 'reveal'}><b>{name}</b><span>{text}</span></li>)}
    </List>
  );
}
