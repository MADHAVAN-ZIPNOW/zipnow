import { Cta, Items, Stage } from '../ui';

const ELVARN_URL = 'https://elvarn-w8e0.onrender.com';

export function Ai() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Artificial intelligence</p>
          <h1>Models we build <span className="grad">ourselves.</span></h1>
          <p className="lead">Two products so far: a language model trained from scratch, and an assistant that works while you are busy.</p>
        </div>
        <Stage kind="neural" label="3D neural network with signals moving through it" />
      </section>

      <section className="block product" id="elvarn">
        <div className="reveal"><span className="tag live">Live prototype</span><h2>ELVARN</h2>
          <p className="big">A 24-million-parameter Transformer, written and trained from the ground up.</p>
          <p>Built from the ideas in the Transformer research paper <em>Attention Is All You Need</em>, with our own training pipeline. It is wrapped in retrieval so that answers come from real public records and carry their sources.</p>
          <p className="note">It is a small research model: its wording can be imperfect, so every answer links to the records behind it.</p>
          <a className="btn" href={ELVARN_URL} target="_blank" rel="noopener">Try the live demo</a>
          <p className="note">The demo may take up to a minute to wake.</p>
        </div>
        <div className="reveal"><Items className="features" items={[
          ['Cited answers', 'Source cards show where each statement comes from.'],
          ['Knows when to refuse', 'No matching record means no invented answer.'],
          ['Graph and vector search', 'Connects people, cases and passages before writing.'],
          ['Answer checking', 'Names and numbers are compared with the source text.'],
          ['Voice conversation', 'Ask aloud and hear the reply.'],
        ]} /></div>
      </section>

      <section className="block">
        <h2 className="reveal">How a question travels</h2>
        <Items className="flow" items={[
          ['Ask', 'You type or speak a question.'], ['Retrieve', 'Records and passages are searched together.'],
          ['Write', 'The model writes from what was found.'], ['Verify', 'The answer is checked and the sources are shown.'],
        ]} />
      </section>

      <section className="block product flip" id="jarvis">
        <div className="reveal"><span className="tag research">Prototype</span><h2>Jarvis</h2>
          <p className="big">A personal assistant that remembers, reminds and reports.</p>
          <p>Jarvis stores what you tell it, checks in every hour, reads your e-mail replies and prepares the update your team is waiting for.</p>
        </div>
        <div className="reveal"><Items className="features" items={[
          ['Hourly check-ins', 'A call or an e-mail that asks how the work is going.'],
          ['Memory', 'Type or speak; it organises and finds it later.'],
          ['Team updates', 'Turns your day into an e-mail for the team.'],
          ['Reminders', 'Open tasks are brought back before they are forgotten.'],
        ]} /></div>
      </section>

      <Cta title="Want something like this for your team?" text="We are early, curious and ready to build." />
    </>
  );
}
