"""Builds the ZipNow website into public/.  Run:  python build.py

Edit SITE for your contact details and GALLERY for the pictures on the Space page.
"""
from html import escape
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "public"
ASSETS = OUT / "assets"

SITE = {
    "email": "madhavan.ai.research@gmail.com",      # e.g. "hello@yourdomain.com"
    "instagram": "https://www.instagram.com/zip_gen/",  # full page address
    "linkedin": "https://www.linkedin.com/company/144330169/",   # full page address
    "github": "",
    "url": "https://zipnow-website.onrender.com",        # the live address, once known
}

NAV = [("ai.html", "AI"), ("space.html", "Space"), ("quantum.html", "Quantum"), ("about.html", "Company")]


def logo() -> str:
    for name in ("logo.svg", "logo.png"):
        if (ASSETS / name).exists():
            return f'<img src="assets/{name}" alt="" width="34" height="34">'
    return ('<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#8B6CFF"/><stop offset="1" stop-color="#29D8F0"/></linearGradient></defs>'
            '<rect width="40" height="40" rx="11" fill="url(#lg)"/><path d="M12 12h16L12 28h16" fill="none" stroke="#fff" stroke-width="3.6" '
            'stroke-linecap="round" stroke-linejoin="round"/></svg>')


def favicon() -> str:
    for name, kind in (("logo.svg", "image/svg+xml"), ("logo.png", "image/png")):
        if (ASSETS / name).exists():
            return f'<link rel="icon" href="assets/{name}" type="{kind}">'
    return '<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">'


def socials() -> list[tuple[str, str]]:
    return [(label, SITE[key]) for key, label in (("instagram", "Instagram"), ("linkedin", "LinkedIn"), ("github", "GitHub")) if SITE[key]]


def page(file: str, title: str, desc: str, body: str) -> None:
    links = "".join(f'<a href="{h}"{" aria-current=page" if h == file else ""}>{t}</a>' for h, t in NAV)
    social = "".join(f'<a href="{escape(u)}" target="_blank" rel="noopener">{t}</a>' for t, u in socials())
    if SITE["email"]:
        social += f'<a href="mailto:{escape(SITE["email"])}">Email</a>'
    follow = f"<div><h4>Follow</h4>{social}</div>" if social else ""
    og_url = f'<meta property="og:url" content="{escape(SITE["url"])}/{file}">' if SITE["url"] else ""
    (OUT / file).write_text(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">{og_url}
<meta name="theme-color" content="#030824">
{favicon()}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&family=Geist+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="styles.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<canvas id="stars" aria-hidden="true"></canvas>
<header class="top">
  <a class="brand" href="index.html">{logo()}<span>ZipNow</span></a>
  <button class="menu" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  <nav>{links}<a class="btn small" href="contact.html">Contact us</a></nav>
</header>
<main id="main">
{body}
</main>
<footer>
  <div class="foot">
    <div class="about"><a class="brand" href="index.html">{logo()}<span>ZipNow</span></a>
      <p>Artificial intelligence, space and quantum. Founded 22 November 2025.</p></div>
    <div><h4>Products</h4><a href="ai.html#elvarn">ELVARN</a><a href="ai.html#jarvis">Jarvis</a></div>
    <div><h4>Research</h4><a href="space.html">Space</a><a href="quantum.html">Quantum</a></div>
    <div><h4>Company</h4><a href="about.html">About</a><a href="contact.html">Contact</a></div>
    {follow}
  </div>
  <p class="legal">&copy; <span data-year>2027</span> ZipNow. All rights reserved.</p>
</footer>
<script src="main.js" defer></script>
<script type="module" src="scene.js"></script>
</body>
</html>
""", encoding="utf-8")


def stage(kind: str, label: str) -> str:
    return (f'<div class="stage" data-scene="{kind}" role="img" aria-label="{label}">'
            '<img src="assets/logo.png" alt=""></div>')


EARTH = stage("earth", "3D view of a satellite orbiting the Earth")

def hero(eyebrow: str, h1: str, lead: str, extra: str = "") -> str:
    return f'<section class="page-hero"><p class="eyebrow">{eyebrow}</p><h1>{h1}</h1><p class="lead">{lead}</p>{extra}</section>'


def cta(title: str, text: str) -> str:
    return (f'<section class="cta reveal"><h2>{title}</h2><p>{text}</p>'
            '<a class="btn" href="contact.html">Talk to us</a></section>')


HOME = f"""
<section class="hero">
  <div class="hero-text">
    <p class="eyebrow">Artificial intelligence &middot; Space &middot; Quantum</p>
    <h1>Building what comes <span class="grad">next, now.</span></h1>
    <p class="lead">ZipNow is a young technology company. We train our own language models, build assistants that act on your behalf, study how satellites see the Earth, and prepare for the quantum era.</p>
    <div class="actions"><a class="btn" href="ai.html">Explore our products</a><a class="btn ghost" href="about.html">Our story</a></div>
  </div>
  {EARTH}
</section>

<section class="stats reveal">
  <div><b data-count="24" data-suffix="M">24M</b><span>parameters in our own language model</span></div>
  <div><b data-count="2">2</b><span>AI products built</span></div>
  <div><b data-count="3">3</b><span>frontiers: AI, space, quantum</span></div>
  <div><b>2025</b><span>founded in November</span></div>
</section>

<section class="block">
  <p class="eyebrow reveal">What we do</p>
  <h2 class="reveal">Three frontiers, one company</h2>
  <div class="cards three">
    <a class="card ai reveal" href="ai.html"><span class="tag live">Building now</span><h3>Artificial Intelligence</h3><p>Our own Transformer model, grounded answers with sources, and a personal assistant that keeps work moving.</p><em>See the products &rarr;</em></a>
    <a class="card space reveal" href="space.html"><span class="tag research">Research</span><h3>Space</h3><p>How satellites reach orbit, how they capture the Earth, and what happens when their mission ends.</p><em>Explore the research &rarr;</em></a>
    <a class="card quantum reveal" href="quantum.html"><span class="tag soon">Coming soon</span><h3>Quantum</h3><p>A long-term programme. We are learning the foundations today for the computers of tomorrow.</p><em>Look ahead &rarr;</em></a>
  </div>
</section>

<section class="block split">
  <div class="reveal">
    <p class="eyebrow">Flagship model</p>
    <h2>ELVARN answers from records, not from guesswork.</h2>
    <p>A language model we wrote and trained from scratch. It finds the matching records first, writes from them, and shows where each answer came from. When it has no record, it says so.</p>
    <a class="btn ghost" href="ai.html#elvarn">How ELVARN works</a>
  </div>
  <div class="term reveal" aria-label="Example of how ELVARN handles a question">
    <div class="term-bar"><i></i><i></i><i></i><span>elvarn &middot; illustration</span></div>
    <pre data-type>&gt; question received
  searching stored records ...
  matches found, ranking sources
  writing from the cited records
  checking names and numbers
&gt; answer ready, with sources [1] [2]</pre>
  </div>
</section>

{cta("Have an idea that needs AI?", "Tell us what you are trying to do. We would like to hear about it.")}
"""

AI = f"""
<section class="hero">
  <div><p class="eyebrow">Artificial intelligence</p><h1>Models we build <span class="grad">ourselves.</span></h1>
  <p class="lead">Two products so far: a language model trained from scratch, and an assistant that works while you are busy.</p></div>
  {stage("neural", "3D neural network with signals moving through it")}
</section>

<section class="block product" id="elvarn">
  <div class="reveal"><span class="tag live">Live prototype</span><h2>ELVARN</h2>
    <p class="big">A 24-million-parameter Transformer, written and trained from the ground up.</p>
    <p>Built from the ideas in the Transformer research paper <em>Attention Is All You Need</em>, with our own training pipeline. It is wrapped in retrieval so that answers come from real public records and carry their sources.</p>
    <p class="note">It is a small research model: its wording can be imperfect, so every answer links to the records behind it.</p>
    <a class="btn" href="https://elvarn.onrender.com" target="_blank" rel="noopener">Try the live demo</a>
    <p class="note">The demo may take up to a minute to wake.</p>
  </div>
  <ul class="features reveal">
    <li><b>Cited answers</b><span>Source cards show where each statement comes from.</span></li>
    <li><b>Knows when to refuse</b><span>No matching record means no invented answer.</span></li>
    <li><b>Graph and vector search</b><span>Connects people, cases and passages before writing.</span></li>
    <li><b>Answer checking</b><span>Names and numbers are compared with the source text.</span></li>
    <li><b>Voice conversation</b><span>Ask aloud and hear the reply.</span></li>
  </ul>
</section>

<section class="block">
  <h2 class="reveal">How a question travels</h2>
  <ol class="flow">
    <li class="reveal"><b>Ask</b><span>You type or speak a question.</span></li>
    <li class="reveal"><b>Retrieve</b><span>Records and passages are searched together.</span></li>
    <li class="reveal"><b>Write</b><span>The model writes from what was found.</span></li>
    <li class="reveal"><b>Verify</b><span>The answer is checked and the sources are shown.</span></li>
  </ol>
</section>

<section class="block product flip" id="jarvis">
  <div class="reveal"><span class="tag research">Prototype</span><h2>Jarvis</h2>
    <p class="big">A personal assistant that remembers, reminds and reports.</p>
    <p>Jarvis stores what you tell it, checks in every hour, reads your e-mail replies and prepares the update your team is waiting for.</p>
  </div>
  <ul class="features reveal">
    <li><b>Hourly check-ins</b><span>A call or an e-mail that asks how the work is going.</span></li>
    <li><b>Memory</b><span>Type or speak; it organises and finds it later.</span></li>
    <li><b>Team updates</b><span>Turns your day into an e-mail for the team.</span></li>
    <li><b>Reminders</b><span>Open tasks are brought back before they are forgotten.</span></li>
  </ul>
</section>

{cta("Want something like this for your team?", "We are early, curious and ready to build.")}
"""


# (file in assets/space, title) grouped by topic
GALLERY = [
    ("Getting to orbit", "cyan", [
        ("rocket-to-orbit", "From liftoff to satellite release"), ("rocket-cutaway", "Inside a rocket"),
        ("falcon9-timeline", "A Falcon 9 launch, step by step"), ("starship-booster-catch", "Booster return and catch")]),
    ("Rocket engines", "amber", [
        ("engine-how-it-works", "How a rocket engine works"), ("engine-propellant-flow", "Propellant flow, burning and steering")]),
    ("Inside a satellite", "violet", [
        ("parts-orbits-types", "Parts, orbits and types"), ("light-power-heat", "Light, power and heat"),
        ("power-system", "From sunlight to satellite power"), ("power-chain", "The power chain")]),
    ("Talking to Earth", "cyan", [
        ("command-and-data", "Command and data handling"), ("telecommand", "How Earth controls a satellite"),
        ("telemetry", "How a satellite reports its health"), ("payload-to-user", "Payload data, from space to user")]),
    ("Seeing and listening", "violet", [
        ("sar-radar", "Synthetic aperture radar"), ("ao7-satellite", "AO-7, a long-lived radio satellite")]),
]


def gallery() -> str:
    tabs, groups = [], []
    for i, (group, _, items) in enumerate(GALLERY):
        cards = "".join(
            f'<figure class="reveal"><button type="button" data-zoom="assets/space/{n}.webp" aria-label="Enlarge: {t}">'
            f'<img src="assets/space/{n}.webp" alt="{t}" loading="lazy"></button><figcaption>{t}</figcaption></figure>' for n, t in items)
        tabs.append(f'<a href="#topic{i}">{group}</a>')
        groups.append(f'<div class="topic" id="topic{i}"><h3>{group}</h3><div class="gallery">{cards}</div></div>')
    return (f'<section class="block"><p class="eyebrow reveal">Study illustrations</p><h2 class="reveal">What we have been learning</h2>'
            f'<p class="reveal">Select any picture to see it full size.</p><div class="chips reveal">{"".join(tabs)}</div>{"".join(groups)}'
            '<p class="note">These illustrations are for learning and are simplified. ZipNow is not affiliated with SpaceX or any other '
            'organisation named in them.</p></section>'
            '<dialog id="zoom" aria-label="Enlarged illustration"><button type="button" aria-label="Close">&times;</button><img alt=""></dialog>')


SPACE = f"""
{hero("Space research", 'Understanding the view <span class="grad">from orbit.</span>', "We are studying how satellites are launched, how they observe the Earth and how they leave orbit. This is learning and research: ZipNow does not operate satellites today.")}

<section class="block split">
  {EARTH}
  <div class="reveal">
    <h2>The life of a satellite</h2>
    <ol class="timeline">
      <li><b>Launch</b><span>A rocket carries it above the atmosphere and releases it at speed.</span></li>
      <li><b>Orbit</b><span>Gravity pulls it in while its speed carries it forward, so it keeps circling.</span></li>
      <li><b>Capture</b><span>Sensors record the ground in visible light, infrared or radar.</span></li>
      <li><b>Downlink</b><span>Data is sent to ground stations and processed into images.</span></li>
      <li><b>Removal</b><span>At end of life it is lowered to burn up, or moved to a graveyard orbit.</span></li>
    </ol>
  </div>
</section>

<section class="block">
  <h2 class="reveal">Where satellites fly</h2>
  <div class="cards three">
    <div class="card space reveal"><h3>Low Earth Orbit</h3><p class="figure">160 &ndash; 2,000 km</p><p>Close to the ground, so it sees fine detail. Most Earth observation happens here.</p></div>
    <div class="card space reveal"><h3>Medium Earth Orbit</h3><p class="figure">2,000 &ndash; 35,786 km</p><p>Home of navigation systems such as GPS.</p></div>
    <div class="card space reveal"><h3>Geostationary</h3><p class="figure">35,786 km</p><p>Matches the Earth's rotation, so it stays over one place. Used for weather and broadcasting.</p></div>
  </div>
</section>
{gallery()}
{cta("Interested in satellite data?", "We would like to learn from people working with it.")}
"""

QUANTUM = f"""
{hero("Quantum &middot; Coming soon", 'The next chapter is <span class="grad">being written.</span>', "Quantum computing works with probabilities rather than plain ones and zeros. Our programme is at the beginning, and we are building the foundations with patience.")}

<section class="block split">
  <div class="qubit reveal">{stage("qubit", "3D Bloch sphere showing the state of one qubit")}<p class="note">A qubit's state, drawn on the Bloch sphere. Drag to turn it.</p></div>
  <div class="reveal">
    <h2>Ideas we are exploring</h2>
    <ul class="features">
      <li><b>Superposition</b><span>A qubit can be a blend of 0 and 1 until it is measured.</span></li>
      <li><b>Entanglement</b><span>Qubits can share results that no separate description explains.</span></li>
      <li><b>Interference</b><span>Algorithms strengthen right answers and cancel wrong ones.</span></li>
    </ul>
  </div>
</section>

<section class="block">
  <h2 class="reveal">Our horizon</h2>
  <ol class="flow">
    <li class="reveal"><b>Learn</b><span>Foundations and simulators. We are here.</span></li>
    <li class="reveal"><b>Experiment</b><span>Small circuits on publicly available quantum systems.</span></li>
    <li class="reveal"><b>Apply</b><span>Look for problems where quantum meets AI.</span></li>
    <li class="reveal"><b>Build</b><span>Tools of our own, when the science is ready.</span></li>
  </ol>
</section>
{cta("Follow the journey", "Quantum updates will appear here first.")}
"""

ABOUT = f"""
{hero("Company", 'Small team. <span class="grad">Long horizon.</span>', "ZipNow was founded on 22 November 2025 to work on three fields that will shape the coming decades: artificial intelligence, space and quantum.")}

<section class="block brandmark reveal"><img src="assets/logo-full.webp" alt="ZipNow logo" width="420" height="420" loading="lazy"></section>

<section class="block">
  <h2 class="reveal">What we believe</h2>
  <div class="cards three">
    <div class="card ai reveal"><h3>Build from first principles</h3><p>Understanding comes from making the thing yourself, as we did with our model.</p></div>
    <div class="card space reveal"><h3>Say what is true</h3><p>We label prototypes as prototypes and research as research.</p></div>
    <div class="card quantum reveal"><h3>Learn every day</h3><p>Progress comes from steady work, one experiment at a time.</p></div>
  </div>
</section>

<section class="block">
  <h2 class="reveal">Our journey</h2>
  <ol class="timeline wide">
    <li class="reveal"><b>November 2025</b><span>ZipNow is founded.</span></li>
    <li class="reveal"><b>2026</b><span>ELVARN, our language model, is trained from scratch and put online. Jarvis, our assistant, takes shape.</span></li>
    <li class="reveal"><b>Now</b><span>Improving both products and deepening our space research.</span></li>
    <li class="reveal"><b>Next</b><span>Opening the quantum programme.</span></li>
  </ol>
</section>
{cta("Build with us", "Partners, mentors and curious people are welcome.")}
"""


def contact_body() -> str:
    cards = []
    if SITE["email"]:
        e = escape(SITE["email"])
        cards.append(f'<a class="card ai reveal" href="mailto:{e}"><h3>Email</h3><p>{e}</p><em>Write to us &rarr;</em></a>')
    for label, url in socials():
        cards.append(f'<a class="card space reveal" href="{escape(url)}" target="_blank" rel="noopener"><h3>{label}</h3><p>Follow our work.</p><em>Open &rarr;</em></a>')
    inner = f'<div class="cards three">{"".join(cards)}</div>' if cards else '<p class="lead">Our contact details will be published here shortly.</p>'
    return f"""{hero("Contact", 'Let us <span class="grad">talk.</span>', "Projects, partnerships, research or simply a question.")}
<section class="block">{inner}</section>"""


def main() -> None:
    OUT.mkdir(exist_ok=True)
    (ASSETS / "space").mkdir(parents=True, exist_ok=True)
    page("index.html", "ZipNow | AI, Space and Quantum", "ZipNow builds its own AI models and assistants, researches satellites and prepares for quantum computing.", HOME)
    page("ai.html", "Artificial Intelligence | ZipNow", "ELVARN, a language model trained from scratch, and Jarvis, a personal assistant.", AI)
    page("space.html", "Space Research | ZipNow", "How satellites are launched, how they capture the Earth and how they leave orbit.", SPACE)
    page("quantum.html", "Quantum, Coming Soon | ZipNow", "ZipNow's early quantum computing programme.", QUANTUM)
    page("about.html", "Company | ZipNow", "ZipNow was founded in November 2025 to work on AI, space and quantum.", ABOUT)
    page("contact.html", "Contact | ZipNow", "Get in touch with ZipNow.", contact_body())
    page("404.html", "Page not found | ZipNow", "This page does not exist.",
         hero("Error 404", 'Lost in <span class="grad">orbit.</span>', "This page does not exist.", '<a class="btn" href="index.html">Back to home</a>'))
    print("Built", len(list(OUT.glob("*.html"))), "pages in", OUT)


if __name__ == "__main__":
    main()
