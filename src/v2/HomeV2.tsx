import { createContext, useContext, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import detect from '@/demos/vision/detect.json';
import { FRAME_H, FRAME_W } from '@/demos/vision/data';
import { pitchPath, type Mat3 } from '@/demos/vision/geometry';
import { PROJECTS } from '@/work/projects';
import { THEMES, type ThemeKey } from '@/work/themes';
import pongBooking from '../../images-webp/pongBaseball/gameLog.webp';
import pongLeaderboard from '../../images-webp/pongBaseball/lineupCard.webp';
import pongLive from '../../images-webp/pongBaseball/liveScore.webp';
import qardLanding from '../../images-webp/qard/landingPage.webp';
import sootheEvening from '../../images-webp/sootheZenGarden/eveningCheckIn.webp';
import sootheMood from '../../images-webp/sootheZenGarden/moodArc.webp';
import sootheMorning from '../../images-webp/sootheZenGarden/morningCheckIn.webp';
import { BoardScene, CentreMark, Halfway } from './board/BoardScene';
import { Mark } from './board/Emblem';
import { HOOKS } from './content';
import { Music } from './Music';
import { Prints } from './Prints';
import { SignOff } from './SignOff';
import { useReveal } from './useReveal';
import { useRunOnHover } from './board/useRunOnHover';
import './v2.css';
import './board/board.css';

interface Link {
  label: string;
  href: string;
  newTab?: boolean;
}

const CONTACT: Link[] = [
  { label: 'Resume', href: '/resume.pdf', newTab: true },
  { label: 'GitHub', href: 'https://github.com/parthivFarazi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parthiv-farazi-1aba8b223/' },
  { label: 'Email', href: 'mailto:parthivfarazi@icloud.com' },
];

const PITCH_LINES = pitchPath(detect.H as Mat3, FRAME_W, FRAME_H);
const BALL_X = (detect.ball.box[0] + detect.ball.box[2]) / 2;
const BALL_Y = (detect.ball.box[1] + detect.ball.box[3]) / 2;
const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)!;
const accentOf = (key: string) => (key in THEMES ? THEMES[key as ThemeKey].accent : '#b8432b');

function A({ link, className }: { link: Link; className?: string }) {
  const external = link.href.startsWith('http') || link.newTab;
  return (
    <a
      className={className}
      href={link.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      <span className="v2-link-text">
        {link.label}
        {external ? <span aria-hidden="true"> ↗</span> : null}
      </span>
    </a>
  );
}

/** Where a row's pictures lead: its project page. */
const PhonesLink = createContext({ href: '/', label: '' });

/**
 * Three screens of an app. Point at one and it steps forward and is named.
 * Click any of them and the project opens, as the other rows' pictures do.
 */
function Phones({ shots }: { shots: Array<{ src: string; alt: string }> }) {
  const [front, setFront] = useState(0);
  const to = useContext(PhonesLink);
  return (
    <div className="v2-phones bd-phones">
      {shots.map((shot, k) => (
        <a
          key={shot.src}
          href={to.href}
          className={k === front ? 'is-front' : undefined}
          aria-label={`${to.label}. ${shot.alt}`}
          onMouseEnter={() => setFront(k)}
          onFocus={() => setFront(k)}
        >
          <img src={shot.src} alt="" loading="lazy" decoding="async" />
        </a>
      ))}
      <p className="bd-phones-note" aria-live="polite">
        {shots[front].alt}
      </p>
    </div>
  );
}

function Shot({ src, alt, pixelated }: { src: string; alt: string; pixelated?: boolean }) {
  return <img className={pixelated ? 'v2-shot is-pixelated' : 'v2-shot'} src={src} alt={alt} loading="lazy" decoding="async" />;
}

/**
 * A real frame with the detector's boxes and the pitch fit drawn on it. Drag
 * across it: to the left of the handle is the video, to the right is what
 * Vision found in it.
 */
function VisionFrame() {
  const [split, setSplit] = useState(34);
  const frame = useRef<HTMLDivElement>(null);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    setSplit(Math.max(3, Math.min(97, ((event.clientX - box.left) / box.width) * 100)));
  };
  return (
    <div
      ref={frame}
      className="v2-vision bd-compare"
      style={{ ['--split' as string]: `${split}%` } as CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      }}
    >
      <img src={detect.img} alt="A match frame. Vision has boxed every player, ringed the ball and traced the pitch lines." loading="lazy" decoding="async" draggable={false} />
      <svg viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={PITCH_LINES} fill="none" stroke="rgba(0,0,0,.5)" strokeWidth="9" />
        <path d={PITCH_LINES} fill="none" stroke="#ffe14a" strokeWidth="4.5" />
        {detect.players.map((p, k) => (
          <rect key={k} x={p.box[0]} y={p.box[1]} width={p.box[2] - p.box[0]} height={p.box[3] - p.box[1]} fill="rgba(88,224,255,.12)" stroke="#58e0ff" strokeWidth="4" />
        ))}
        {/* The ball, found by the second model. It is only about 13 pixels wide, so it gets a ring. */}
        <circle cx={BALL_X} cy={BALL_Y} r="27" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="10" />
        <circle cx={BALL_X} cy={BALL_Y} r="27" fill="none" stroke="#ff5fc4" strokeWidth="5" />
      </svg>
      <span className="bd-compare-tag is-left" aria-hidden="true">
        The video
      </span>
      <span className="bd-compare-tag is-right" aria-hidden="true">
        What Vision found
      </span>
      <span className="bd-compare-handle" aria-hidden="true" />
      <input
        className="bd-compare-range"
        type="range"
        min={3}
        max={97}
        value={Math.round(split)}
        onChange={(event) => setSplit(Number(event.target.value))}
        aria-label="How much of the frame shows the plain video"
      />
    </div>
  );
}

interface Feature {
  key: string;
  name: string;
  meta: string;
  body: string;
  story: Link;
  link?: Link;
  media: ReactNode;
  /** The picture can be operated, so the frame around it is not one big link. */
  live?: boolean;
}

const fromProject = (slug: string, media: ReactNode, live = false): Feature => {
  const p = project(slug);
  return {
    key: slug,
    name: p.name,
    meta: `${p.role}, ${p.year}`,
    body: p.pitch,
    story: { label: 'Read how I built it', href: `/work/${slug}` },
    link: p.actions[0],
    media,
    live,
  };
};

const FEATURES: Feature[] = [
  {
    key: 'updt',
    name: 'UPDT',
    meta: 'Co-founder and CTO, 2026',
    body: 'A complete analytics package for football teams. ScoutPro prepares staff for a match or a signing. Vision analyses the match afterwards from ordinary video.',
    story: { label: 'Read how I built it', href: '/demo/scoutpro' },
    link: { label: 'Open the real app', href: '/scoutpro-app/', newTab: true },
    media: <VisionFrame />,
    live: true,
  },
  fromProject(
    'pong-baseball',
    <Phones
      shots={[
        { src: pongLive, alt: 'Live scoring: the diamond, the batter and the play buttons' },
        { src: pongLeaderboard, alt: 'The leaderboard, on an invented league' },
        { src: pongBooking, alt: 'Booking the table in two-hour blocks' },
      ]}
    />,
    true,
  ),
  fromProject('qard', <Shot src={qardLanding} alt="The Qard landing page, with the 3D card across the headline" />),
  {
    key: 'valuations',
    name: 'College football valuations',
    meta: 'Team project, published by The Athletic, 2025',
    body: "A valuation of every Power 4 football program. I built the datasets from each school's financial disclosures and the method that assigns shared money to football.",
    story: { label: 'Read how I built it', href: '/demo/valuations' },
    link: { label: 'The Athletic', href: 'https://www.nytimes.com/athletic/6507297/2025/07/22/how-much-college-football-programs-worth/' },
    media: (
      <div className="v2-formula">
        <p>football adjusted = football&apos;s own amount + share × the unassigned amount</p>
        <p>share = football&apos;s own revenue ÷ (total revenue − unassigned revenue)</p>
        <span>Applied to 53 line items for every school and every year.</span>
      </div>
    ),
  },
  fromProject(
    'quote-search',
    <dl className="v2-stats">
      <div>
        <dt>493,000</dt>
        <dd>quotes in the index</dd>
      </div>
      <div>
        <dt>768</dt>
        <dd>numbers describe each quote</dd>
      </div>
      <div>
        <dt>&lt; 100 ms</dt>
        <dd>to find the nearest quotes</dd>
      </div>
      <div>
        <dt>25 min</dt>
        <dd>to build the whole index</dd>
      </div>
    </dl>,
  ),
  fromProject('vini-run', <Shot src="/home/vini-play.png" alt="The game in play: a footballer dribbling past defenders towards the goal" pixelated />),
  fromProject(
    'soothe',
    <Phones
      shots={[
        { src: sootheMorning, alt: 'The morning check-in' },
        { src: sootheEvening, alt: 'Journal entries with mood labels' },
        { src: sootheMood, alt: 'Mood over time' },
      ]}
    />,
    true,
  ),
];

// The rest of the work, as a compact list. Each keeps its links, on the right.
interface Entry {
  key: string;
  name: string;
  meta: string;
  body: string;
  story: Link;
  link?: Link;
}

const entry = (slug: string): Entry => {
  const p = project(slug);
  return {
    key: slug,
    name: p.name,
    meta: `${p.role}, ${p.year}`,
    body: p.pitch,
    story: { label: 'Read how I built it', href: `/work/${slug}` },
    link: p.actions[0],
  };
};

const MORE: Entry[] = [
  entry('xgenius'),
  entry('receipt-reader'),
  entry('voice-tutor'),
  entry('robot'),
  entry('island'),
];

export function HomeV2() {
  useReveal();
  useRunOnHover();
  return (
    <main className="v2 is-board">
      <div className="v2-hero" id="top">
        <div className="bd-sky" aria-hidden="true" />
        <div className="v2-shell">
          <header className="v2-top">
            <span>
              <CentreMark />
              Parthiv Farazi
            </span>
            <nav aria-label="Contact">
              {CONTACT.map((link) => (
                <A key={link.label} link={link} />
              ))}
            </nav>
          </header>
          <div className="v2-intro">
            <h1>Parthiv Farazi</h1>
            <p>
              I am a software engineer and graduated from Georgia Tech in December 2026. I co-founded a soccer analytics
              startup and built its computer vision. I turned my friends&apos; house game into an app that more than 70
              people used. Most of what is below you can open and try.
            </p>
            <p className="bd-down">
              <a href="#v2-work">See the work</a>
            </p>
          </div>
        </div>
        <BoardScene />
      </div>

      <div className="v2-shell">
        <section aria-labelledby="v2-work">
          <h2 id="v2-work">Work</h2>
          {FEATURES.map((feature) => (
            <article key={feature.key} id={`row-${feature.key}`} className="v2-row" style={{ ['--row-accent' as string]: accentOf(feature.key) }}>
              {feature.live ? (
                <div className="v2-media v2-reveal">
                  <PhonesLink.Provider value={{ href: feature.story.href, label: `${feature.story.label}: ${feature.name}` }}>
                    {feature.media}
                  </PhonesLink.Provider>
                </div>
              ) : (
                <a className="v2-media v2-reveal" href={feature.story.href} aria-label={`${feature.story.label}: ${feature.name}`}>
                  {feature.media}
                </a>
              )}
              <div className="v2-text v2-reveal" style={{ ['--d' as string]: '80ms' }}>
                <div className="bd-title">
                  <Mark slug={feature.key} />
                  <div>
                    <h3>{feature.name}</h3>
                    <p className="v2-meta">{feature.meta}</p>
                  </div>
                </div>
                <p>{feature.body}</p>
                <p className="v2-hook">{HOOKS[feature.key]}</p>
                <p className="v2-links">
                  <A link={feature.story} className="v2-link-main" />
                  {feature.link ? <A link={feature.link} /> : null}
                </p>
              </div>
            </article>
          ))}
        </section>

        <Halfway />
        <section aria-labelledby="v2-more">
          <h2 id="v2-more">More work</h2>
          <ul className="v2-list">
            {MORE.map((item, k) => (
              <li
                key={item.key}
                id={`row-${item.key}`}
                className="v2-reveal"
                style={{ ['--row-accent' as string]: accentOf(item.key), ['--d' as string]: `${k * 50}ms` }}
              >
                <div className="bd-title">
                  <Mark slug={item.key} />
                  <div>
                    <h3>
                      <a href={item.story.href}>{item.name}</a>
                    </h3>
                    <p className="v2-meta">{item.meta}</p>
                  </div>
                </div>
                <p>{item.body}</p>
                <p className="v2-links">
                  <A link={item.story} className="v2-link-main" />
                  {item.link ? <A link={item.link} /> : null}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <Halfway />
        <section className="v2-about" aria-labelledby="v2-about">
          <h2 id="v2-about">About me</h2>
          <div className="v2-about-grid">
            <div className="v2-bio v2-reveal">
              <div className="v2-bio-top">
                <span className="v2-portrait">
                  <img src="/quick-view/self-portrait.webp" alt="Parthiv Farazi at Bobby Dodd Stadium" loading="lazy" decoding="async" />
                </span>
                <p className="v2-bio-lede">
                  I build in a feedback loop with the people using what I make, and I change it as I go.
                </p>
              </div>
              <dl className="v2-facts">
                <div>
                  <dt>Where I started</dt>
                  <dd>I wrote my first code at 15, for a robot that cleared litter from my school&apos;s field.</dd>
                </div>
                <div>
                  <dt>School</dt>
                  <dd>
                    Georgia Tech, computer science, graduated December 2026. My two threads, Georgia Tech's name
                    for focus areas, are Intelligence and Modeling &amp; Simulation.
                  </dd>
                </div>
                <div>
                  <dt>Outside work</dt>
                  <dd>
                    I play the guitar and love music. I also love soccer and college football, and sport inspires a
                    lot of what I build.
                  </dd>
                </div>
              </dl>
              <ol className="v2-route" aria-label="Where I have lived">
                <li>
                  <strong>Bangladesh</strong>
                  <span>Born here</span>
                </li>
                <li>
                  <strong>Malaysia</strong>
                  <span>Grew up here</span>
                </li>
                <li>
                  <strong>Atlanta</strong>
                  <span>Live here now</span>
                </li>
              </ol>
            </div>
            <Music />
          </div>

          <Prints />
        </section>
      </div>
      <SignOff />
    </main>
  );
}
