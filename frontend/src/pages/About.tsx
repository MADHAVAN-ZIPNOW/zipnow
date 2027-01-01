import { Cta, Items, PageHero } from '../ui';

export function About() {
  return (
    <>
      <PageHero eyebrow="Company" title={<>Small team. <span className="grad">Long horizon.</span></>}
        lead="ZipNow was founded on 22 November 2025 to work on three fields that will shape the coming decades: artificial intelligence, space and quantum." />

      <section className="block brandmark reveal"><img src="/assets/logo-full.webp" alt="ZipNow logo" width="420" height="420" loading="lazy" /></section>

      <section className="block">
        <h2 className="reveal">What we believe</h2>
        <div className="cards three">
          <div className="card ai reveal"><h3>Build from first principles</h3><p>Understanding comes from making the thing yourself, as we did with our model.</p></div>
          <div className="card space reveal"><h3>Say what is true</h3><p>We label prototypes as prototypes and research as research.</p></div>
          <div className="card quantum reveal"><h3>Learn every day</h3><p>Progress comes from steady work, one experiment at a time.</p></div>
        </div>
      </section>

      <section className="block">
        <h2 className="reveal">Our journey</h2>
        <Items className="timeline wide" items={[
          ['November 2025', 'ZipNow is founded.'],
          ['2026', 'ELVARN, our language model, is trained from scratch and put online. Jarvis, our assistant, takes shape.'],
          ['Now', 'Improving both products and deepening our space research.'],
          ['Next', 'Opening the quantum programme.'],
        ]} />
      </section>
      <Cta title="Build with us" text="Partners, mentors and curious people are welcome." />
    </>
  );
}
