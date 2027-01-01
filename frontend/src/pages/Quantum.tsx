import { Cta, Items, PageHero, Stage } from '../ui';

export function Quantum() {
  return (
    <>
      <PageHero eyebrow="Quantum · Coming soon" title={<>The next chapter is <span className="grad">being written.</span></>}
        lead="Quantum computing works with probabilities rather than plain ones and zeros. Our programme is at the beginning, and we are building the foundations with patience." />

      <section className="block split">
        <div className="qubit">
          <Stage kind="qubit" label="3D Bloch sphere showing the state of one qubit" />
          <p className="note">A qubit's state, drawn on the Bloch sphere. Drag to turn it.</p>
        </div>
        <div className="reveal">
          <h2>Ideas we are exploring</h2>
          <Items className="features" items={[
            ['Superposition', 'A qubit can be a blend of 0 and 1 until it is measured.'],
            ['Entanglement', 'Qubits can share results that no separate description explains.'],
            ['Interference', 'Algorithms strengthen right answers and cancel wrong ones.'],
          ]} />
        </div>
      </section>

      <section className="block">
        <h2 className="reveal">Our horizon</h2>
        <Items className="flow" items={[
          ['Learn', 'Foundations and simulators. We are here.'], ['Experiment', 'Small circuits on publicly available quantum systems.'],
          ['Apply', 'Look for problems where quantum meets AI.'], ['Build', 'Tools of our own, when the science is ready.'],
        ]} />
      </section>
      <Cta title="Follow the journey" text="Quantum updates will appear here first." />
    </>
  );
}
