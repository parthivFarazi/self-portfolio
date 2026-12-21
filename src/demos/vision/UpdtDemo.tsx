import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Mark } from '@/v2/board/Emblem';
import { useRunOnHover } from '@/v2/board/useRunOnHover';
import { THEMES } from '@/work/themes';
import { LearnedScene } from './Learned';
import { Scene } from './Scene';
import { ScoutScene } from './ScoutTour';
import { BallScene, HeadingScene, ReviewScene, TrustScene, VisionScene } from './VisionTour';
import '@/v2/board/board.css';
import './vision.css';

type Part = 'problem' | 'built' | 'hard' | 'status' | 'learned';

const PARTS: Array<{ id: Part; name: string }> = [
  { id: 'problem', name: 'The problem' },
  { id: 'built', name: 'What we built' },
  { id: 'hard', name: 'The hard parts' },
  { id: 'status', name: 'Where it was heading' },
  { id: 'learned', name: 'What I learned' },
];

// Older links to this page named a product. Each still lands on the right place.
function placeFromPath(): string | null {
  const path = window.location.pathname;
  if (path.startsWith('/demo/vision')) return 'vision';
  if (path.startsWith('/demo/plan')) return 'status';
  return null;
}

const SKILLS = [
  'Computer vision',
  'Model training',
  'PyTorch',
  'YOLOv8',
  'OpenCV',
  'Next.js',
  'FastAPI',
  'Supabase',
  'Working with a domain expert',
];

/**
 * UPDT on one page. It opens like the other projects: a name, its diagram and
 * one sentence. After that it is a run of scenes. Each holds one picture still
 * and gives the reader one sentence at a time as they scroll, so the words
 * arrive slowly and there is always something to look at.
 */
export function UpdtDemo() {
  const [current, setCurrent] = useState<Part>('problem');
  const parts = useRef<Partial<Record<Part, HTMLElement | null>>>({});
  const bars = useRef<Partial<Record<Part, HTMLElement | null>>>({});
  useRunOnHover();

  useEffect(() => {
    const place = placeFromPath();
    if (place) document.getElementById(place)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);

  // Follow the reading position: mark the part being read and fill its bar.
  useEffect(() => {
    const check = () => {
      const mark = window.innerHeight * 0.4;
      let reading: Part = 'problem';
      PARTS.forEach(({ id }) => {
        const part = parts.current[id];
        if (!part) return;
        const box = part.getBoundingClientRect();
        if (box.top <= mark) reading = id;
        const done = Math.max(0, Math.min(1, (mark - box.top) / box.height));
        bars.current[id]?.style.setProperty('--done', done.toFixed(3));
      });
      setCurrent(reading);
    };
    document.addEventListener('scroll', check, { capture: true, passive: true });
    window.addEventListener('resize', check, { passive: true });
    check();
    return () => {
      document.removeEventListener('scroll', check, true);
      window.removeEventListener('resize', check);
    };
  }, []);

  const jump = (id: string) => (event: MouseEvent) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const part = (id: Part) => ({
    id,
    className: 'ux-part',
    ref: (box: HTMLElement | null) => {
      parts.current[id] = box;
    },
    'aria-label': PARTS.find((p) => p.id === id)?.name,
  });

  return (
    <main className="vr-page is-updt" style={{ ['--row-accent' as string]: THEMES.updt.accent } as CSSProperties}>
      <div className="vr-shell">
        <header className="ux-head">
          <a className="vr-back" href="/">
            <span aria-hidden="true">←</span> Back to portfolio
          </a>
          <div className="bd-head-row">
            <h1>UPDT</h1>
            <span className="bd-crest">
              <Mark slug="updt" />
            </span>
          </div>
          <p className="ux-meta">Co-founder and CTO, January to June 2026</p>
          <p className="vr-lede">
            A football analytics company I co-founded with a UEFA B-licensed analyst. I built its two tools: one to
            prepare for a match, and one to analyse it afterwards.
          </p>
          <p className="ux-actions">
            <a className="vr-btn vr-btn-primary" href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
              Open the real ScoutPro app <span aria-hidden="true">↗</span>
              <span className="vr-sr"> (opens in a new tab)</span>
            </a>
          </p>
        </header>

        <nav className="ux-rail" aria-label="Parts of this page">
          {PARTS.map((p) => (
            <a
              key={p.id}
              ref={(link) => {
                bars.current[p.id] = link;
              }}
              href={`#${p.id}`}
              className={p.id === current ? 'is-current' : undefined}
              aria-current={p.id === current ? 'true' : undefined}
              onClick={jump(p.id)}
            >
              {p.name}
            </a>
          ))}
        </nav>

        <div {...part('problem')}>
          <ProblemScene />
        </div>

        <div {...part('built')}>
          <ScoutScene />
          <VisionScene />
        </div>

        <div {...part('hard')}>
          <BallScene />
          <TrustScene />
          <ReviewScene />
        </div>

        <div {...part('status')}>
          <HeadingScene />
        </div>

        <section {...part('learned')}>
          <LearnedScene />
          <div className="ux-still">
            <ul className="ux-skills" aria-label="Skills">
              {SKILLS.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
            <p className="up-end">
              <a className="vr-btn vr-btn-primary" href="/">
                Back to portfolio
              </a>
              <a className="vr-btn" href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
                Open the real ScoutPro app <span aria-hidden="true">↗</span>
                <span className="vr-sr"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

// Where the hand-marked events fall along the 90 minutes. Fixed, so the drawing never changes.
const MARKS = [3, 7, 9, 14, 18, 21, 22, 27, 31, 36, 38, 44, 47, 52, 55, 58, 63, 64, 69, 73, 77, 79, 84, 88];

/** The two questions a club asks every week, and how each was answered before. */
function ProblemScene() {
  return (
    <Scene
      id="problem-scene"
      title="The problem: two questions a week, both answered by hand"
      beats={[
        {
          text: (
            <>
              Before a match, staff ask who they are facing and who to sign. The answer sat in a data export with over
              a hundred columns for every player.
            </>
          ),
        },
        {
          text: <>After it, they ask what happened. A video analyst watched all 90 minutes and marked every event by hand.</>,
        },
        { text: <>UPDT was one tool for each question.</> },
      ]}
    >
      {(beat) => (
        <div className="sc-frame wk">
          <div className={`wk-half${beat === 1 ? ' is-dim' : ''}`}>
            <strong>Before a match</strong>
            <div className="wk-sheet" aria-hidden="true" />
            <span>100+ columns for every player</span>
            <em className={beat >= 2 ? 'sc-layer is-on' : 'sc-layer'}>ScoutPro</em>
          </div>
          <div className={`wk-half${beat === 0 ? ' is-dim' : ''}`}>
            <strong>After the match</strong>
            <div className="wk-tape" aria-hidden="true">
              {MARKS.map((minute) => (
                <i key={minute} style={{ left: `${(minute / 90) * 100}%` }} />
              ))}
            </div>
            <span>90 minutes, every event marked by hand</span>
            <em className={beat >= 2 ? 'sc-layer is-on' : 'sc-layer'}>Vision</em>
          </div>
        </div>
      )}
    </Scene>
  );
}
