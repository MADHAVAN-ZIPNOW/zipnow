import { useRef } from 'react';
import { Cta, Items, PageHero, Stage } from '../ui';

// [file in public/assets/space, title] grouped by topic
const GALLERY: [string, [string, string][]][] = [
  ['Getting to orbit', [['rocket-to-orbit', 'From liftoff to satellite release'], ['rocket-cutaway', 'Inside a rocket'], ['falcon9-timeline', 'A Falcon 9 launch, step by step'], ['starship-booster-catch', 'Booster return and catch']]],
  ['Rocket engines', [['engine-how-it-works', 'How a rocket engine works'], ['engine-propellant-flow', 'Propellant flow, burning and steering']]],
  ['Inside a satellite', [['parts-orbits-types', 'Parts, orbits and types'], ['light-power-heat', 'Light, power and heat'], ['power-system', 'From sunlight to satellite power'], ['power-chain', 'The power chain']]],
  ['Talking to Earth', [['command-and-data', 'Command and data handling'], ['telecommand', 'How Earth controls a satellite'], ['telemetry', 'How a satellite reports its health'], ['payload-to-user', 'Payload data, from space to user']]],
  ['Seeing and listening', [['sar-radar', 'Synthetic aperture radar'], ['ao7-satellite', 'AO-7, a long-lived radio satellite']]],
];

function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const open = (src: string, alt: string) => {
    image.current!.src = src;
    image.current!.alt = alt;
    dialog.current!.showModal();
  };
  return (
    <section className="block">
      <p className="eyebrow reveal">Study illustrations</p><h2 className="reveal">What we have been learning</h2>
      <p className="reveal">Select any picture to see it full size.</p>
      <div className="chips reveal">{GALLERY.map(([group], i) => <a key={group} href={`#topic${i}`}>{group}</a>)}</div>
      {GALLERY.map(([group, items], i) => (
        <div className="topic" id={`topic${i}`} key={group}><h3>{group}</h3>
          <div className="gallery">{items.map(([file, title]) => (
            <figure key={file}>
              <button type="button" aria-label={`Enlarge: ${title}`} onClick={() => open(`/assets/space/${file}.webp`, title)}>
                <img src={`/assets/space/${file}.webp`} alt={title} loading="lazy" />
              </button>
              <figcaption>{title}</figcaption>
            </figure>
          ))}</div>
        </div>
      ))}
      <p className="note">These illustrations are for learning and are simplified. ZipNow is not affiliated with SpaceX or any other organisation named in them.</p>
      <dialog ref={dialog} aria-label="Enlarged illustration" onClick={() => dialog.current!.close()}>
        <button type="button" aria-label="Close">×</button><div className="zoomed"><img ref={image} alt="" /></div>
      </dialog>
    </section>
  );
}

export function Space() {
  return (
    <>
      <PageHero eyebrow="Space research" title={<>Understanding the view <span className="grad">from orbit.</span></>}
        lead="We are studying how satellites are launched, how they observe the Earth and how they leave orbit. This is learning and research: ZipNow does not operate satellites today." />

      <section className="block split">
        <Stage kind="earth" label="3D view of a satellite orbiting the Earth" />
        <div className="reveal">
          <h2>The life of a satellite</h2>
          <Items className="timeline" items={[
            ['Launch', 'A rocket carries it above the atmosphere and releases it at speed.'],
            ['Orbit', 'Gravity pulls it in while its speed carries it forward, so it keeps circling.'],
            ['Capture', 'Sensors record the ground in visible light, infrared or radar.'],
            ['Downlink', 'Data is sent to ground stations and processed into images.'],
            ['Removal', 'At end of life it is lowered to burn up, or moved to a graveyard orbit.'],
          ]} />
        </div>
      </section>

      <section className="block">
        <h2 className="reveal">Where satellites fly</h2>
        <div className="cards three">
          <div className="card space reveal"><h3>Low Earth Orbit</h3><p className="figure">160 – 2,000 km</p><p>Close to the ground, so it sees fine detail. Most Earth observation happens here.</p></div>
          <div className="card space reveal"><h3>Medium Earth Orbit</h3><p className="figure">2,000 – 35,786 km</p><p>Home of navigation systems such as GPS.</p></div>
          <div className="card space reveal"><h3>Geostationary</h3><p className="figure">35,786 km</p><p>Matches the Earth's rotation, so it stays over one place. Used for weather and broadcasting.</p></div>
        </div>
      </section>

      <Gallery />
      <Cta title="Interested in satellite data?" text="We would like to learn from people working with it." />
    </>
  );
}
