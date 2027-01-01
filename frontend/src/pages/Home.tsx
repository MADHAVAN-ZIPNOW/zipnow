import { Cta, Stage } from '../ui';

export function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">AI · Space · Quantum</p>
          <h1>Building what comes <span className="grad">next, now.</span></h1>
          <p className="lead">ZipNow is a young technology company. We train our own language models, build assistants that act on your behalf, study how satellites see the Earth, and prepare for the quantum era.</p>
          <div className="actions"><a className="btn" href="/ai.html">Explore our products</a><a className="btn ghost" href="/about.html">Our story</a></div>
        </div>
        <Stage kind="earth" label="3D view of a satellite orbiting the Earth" />
      </section>

      <section className="stats reveal">
        <div><b>24M</b><span>parameters in our own language model</span></div>
        <div><b>2</b><span>AI products built</span></div>
        <div><b>3</b><span>frontiers: AI, space, quantum</span></div>
        <div><b>2025</b><span>founded in November</span></div>
      </section>

      <section className="block">
        <p className="eyebrow reveal">What we do</p>
        <h2 className="reveal">Three frontiers, one company</h2>
        <div className="cards three">
          <a className="card ai reveal" href="/ai.html"><span className="tag live">Building now</span><h3>Artificial Intelligence</h3><p>Our own Transformer model, grounded answers with sources, and a personal assistant that keeps work moving.</p><em>See the products →</em></a>
          <a className="card space reveal" href="/space.html"><span className="tag research">Research</span><h3>Space</h3><p>How satellites reach orbit, how they capture the Earth, and what happens when their mission ends.</p><em>Explore the research →</em></a>
          <a className="card quantum reveal" href="/quantum.html"><span className="tag soon">Coming soon</span><h3>Quantum</h3><p>A long-term programme. We are learning the foundations today for the computers of tomorrow.</p><em>Look ahead →</em></a>
        </div>
      </section>

      <section className="block flagship">
        <div className="reveal">
          <p className="eyebrow">Flagship model</p>
          <h2>ELVARN answers from records, not from guesswork.</h2>
          <p>A language model we wrote and trained from scratch. It finds the matching records first, writes from them, and shows where each answer came from. When it has no record, it says so.</p>
          <a className="btn ghost" href="/ai.html#elvarn">How ELVARN works</a>
        </div>
      </section>

      <Cta title="Have an idea that needs AI?" text="Tell us what you are trying to do. We would like to hear about it." />
    </>
  );
}
