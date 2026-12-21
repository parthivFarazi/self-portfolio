import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export type Stage = 'built' | 'prototype' | 'planned';

const STAGE_NAME: Record<Stage, string> = {
  built: 'Built',
  prototype: 'Prototype',
  planned: 'Designed, not built',
};

/** How far a piece of UPDT got. The same three words are used all the way down the page. */
export function Status({ stage }: { stage: Stage }) {
  return <span className={`ux-status is-${stage}`}>{STAGE_NAME[stage]}</span>;
}

export interface Beat {
  /** One or two sentences. This is all the reader is given at a time. */
  text: ReactNode;
  /** A figure or a source, in small type under the sentence. */
  note?: ReactNode;
}

type Mode = 'measuring' | 'pinned' | 'loose';

/**
 * One picture, held still on the screen, with the words about it arriving one
 * sentence at a time as the reader scrolls. The picture changes with the
 * sentence. Dots show how many sentences there are and which one this is.
 *
 * The picture and its sentence sit together in the middle of the screen, so
 * there is never a gap under the picture waiting for text to catch up.
 *
 * If the picture cannot fit on the screen (a tall app window on a phone, say)
 * the scene is laid out as an ordinary column instead: picture, then all of its
 * sentences.
 */
export function Scene({
  id,
  title,
  beats,
  children,
  above,
  controls,
  loose = [],
  tall = false,
}: {
  id: string;
  title: ReactNode;
  beats: Beat[];
  /** The picture, as it should look at a given sentence. Later sentences add to it. */
  children: (beat: number) => ReactNode;
  /** A strip that sits over the picture and follows the sentence, such as the stages of a process. */
  above?: (beat: number) => ReactNode;
  /** Buttons that belong to a sentence. They are only on the page while it is the current one. */
  controls?: (beat: number) => ReactNode;
  /** In the plain column layout: which sentences get their own copy of the picture. */
  loose?: number[];
  /** Its pictures are too tall to hold still on a phone, so there it is always a plain column. */
  tall?: boolean;
}) {
  const [beat, setBeat] = useState(0);
  const [mode, setMode] = useState<Mode>('measuring');
  // A picture a little too tall for the screen is shown slightly smaller, so it can still be held.
  const [fit, setFit] = useState(1);
  // The height of the tallest picture, so the others are given the same room and nothing jumps.
  const [hold, setHold] = useState(0);
  const box = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = beats.length;

  // Do the pictures fit on the screen? Every sentence's picture is laid out,
  // unseen, in the held layout and measured before the browser paints, so the
  // tallest one decides.
  useLayoutEffect(() => {
    if (mode !== 'measuring') return;
    const area = stage.current;
    const frame = pin.current;
    if (!area || !frame) return;
    const pictures = Array.from(area.querySelectorAll<HTMLElement>('.sc-measure > div > *'));
    if (pictures.length === 0) return;
    const tallest = Math.max(...pictures.map((p) => p.offsetHeight));
    const widest = Math.max(...pictures.map((p) => p.offsetWidth));
    // The room left for the picture once the name, the sentences and the dots have theirs.
    const style = getComputedStyle(frame);
    const rows = Array.from(frame.children) as HTMLElement[];
    const taken =
      parseFloat(style.paddingTop) +
      parseFloat(style.paddingBottom) +
      (parseFloat(style.rowGap) || 0) * (rows.length - 1) +
      rows.filter((row) => row !== area).reduce((sum, row) => sum + row.offsetHeight, 0);
    const room = frame.clientHeight - taken;
    const narrow = window.innerWidth < 700;
    const scale = Math.min(1, room / tallest, area.clientWidth / widest);
    // On a phone a picture is already as wide as the screen, so it may only shrink a little.
    const fits = !(tall && narrow) && room >= 150 && scale >= (narrow ? 0.74 : 0.6);
    setHold(fits ? Math.ceil(tallest * scale) : 0);
    setFit(fits ? scale : 1);
    setMode(fits ? 'pinned' : 'loose');
  }, [mode, tall]);

  // A different window size gets a fresh judgement.
  useEffect(() => {
    let last = `${window.innerWidth}x${window.innerHeight}`;
    const again = () => {
      const now = `${window.innerWidth}x${window.innerHeight}`;
      if (now === last) return;
      last = now;
      setFit(1);
      setMode('measuring');
    };
    window.addEventListener('resize', again, { passive: true });
    return () => window.removeEventListener('resize', again);
  }, []);

  // Which sentence the reader has scrolled to.
  useEffect(() => {
    if (mode !== 'pinned') return;
    const check = () => {
      const scene = box.current;
      const frame = pin.current;
      if (!scene || !frame) return;
      const travel = scene.offsetHeight - frame.offsetHeight;
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const gone = Math.max(0, Math.min(travel, top - scene.getBoundingClientRect().top));
      setBeat(travel > 0 ? Math.min(count - 1, Math.floor((gone / travel) * count)) : 0);
    };
    document.addEventListener('scroll', check, { capture: true, passive: true });
    check();
    return () => document.removeEventListener('scroll', check, true);
  }, [mode, count]);

  const goTo = (k: number) => {
    const scene = box.current;
    const frame = pin.current;
    const scroller = scene?.closest('.vr-page');
    if (!scene || !frame || !scroller) return;
    const travel = scene.offsetHeight - frame.offsetHeight;
    const top = parseFloat(getComputedStyle(frame).top) || 0;
    const target = scene.getBoundingClientRect().top - top + (travel * (k + 0.4)) / count;
    scroller.scrollBy({ top: target, behavior: 'smooth' });
  };

  if (mode === 'loose') {
    const first = loose.length === 0;
    return (
      <section ref={box} id={id} className="sc is-loose">
        <h2 className="sc-title">{title}</h2>
        {first && above ? <div className="sc-above">{above(count - 1)}</div> : null}
        {first ? <div className="sc-stage">{children(count - 1)}</div> : null}
        {beats.map((b, k) => (
          <div key={k} className="sc-loose-beat">
            {loose.includes(k) && above ? <div className="sc-above">{above(k)}</div> : null}
            {loose.includes(k) ? <div className="sc-stage">{children(k)}</div> : null}
            <p className="sc-say">{b.text}</p>
            {b.note ? <p className="sc-note">{b.note}</p> : null}
            {controls ? controls(k) : null}
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={box} id={id} className="sc is-pinned" style={{ ['--beats' as string]: count }}>
      <div ref={pin} className="sc-pin">
        <h2 className="sc-title">{title}</h2>
        {above ? <div className="sc-above">{above(beat)}</div> : null}
        <div
          ref={stage}
          className="sc-stage"
          style={{ ['--fit' as string]: fit, ['--hold' as string]: mode === 'measuring' ? '0px' : `${hold}px` }}
        >
          {children(beat)}
          {mode === 'measuring' ? (
            <div className="sc-measure" aria-hidden="true">
              {beats.map((_, k) => (
                <div key={k}>{children(k)}</div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="sc-words">
          <div className="sc-caps">
            {beats.map((b, k) => (
              <div key={k} className={`sc-cap${k === beat ? ' is-on' : ''}`}>
                <p className="sc-say">{b.text}</p>
                {b.note ? <p className="sc-note">{b.note}</p> : null}
              </div>
            ))}
          </div>
          {controls ? (
            <div className="sc-controls">
              {beats.map((_, k) => (
                <div key={k} className={`sc-control${k === beat ? ' is-on' : ''}`}>
                  {controls(k)}
                </div>
              ))}
            </div>
          ) : null}
          {count > 1 ? (
            <ol className="sc-dots">
              {beats.map((_, k) => (
                <li key={k}>
                  <button
                    type="button"
                    className={k === beat ? 'is-on' : k < beat ? 'is-done' : undefined}
                    aria-label={`Sentence ${k + 1} of ${count}`}
                    aria-current={k === beat ? 'step' : undefined}
                    onClick={() => goTo(k)}
                  />
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </section>
  );
}
