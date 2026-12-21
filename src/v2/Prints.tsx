import { useRef, type CSSProperties, type PointerEvent } from 'react';

interface Print {
  src: string;
  alt: string;
  note: string;
  wide?: boolean;
}

const PRINTS: Print[] = [
  {
    src: '/about/fxp-team.jpg',
    alt: 'A soccer team of fourteen in light blue shirts, in two rows on a pitch with a ball in front',
    note: 'FXP, my team in Malaysia',
    wide: true,
  },
  {
    src: '/about/club-world-cup.jpg',
    alt: "Inside Mercedes-Benz Stadium before Dortmund played Monterrey, with both clubs' crests laid out on the pitch",
    note: 'Club World Cup, 2025',
  },
  {
    src: '/about/bobby-dodd.jpg',
    alt: 'A Georgia Tech football game under low cloud, with the Atlanta skyline behind the scoreboard',
    note: 'Bobby Dodd Stadium',
  },
];

interface Hold {
  id: number;
  startX: number;
  startY: number;
  fromX: number;
  fromY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** How far a print may sit past each edge of the table. */
const SIDE = 36;
const ABOVE = 76;
const BELOW = 90;
/** The room kept between a print and the edge of the page. */
const GUTTER = 20;

/** The most a print can be pulled beyond that before it stops giving. */
const STRETCH = 120;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Past the edge a print still follows the hand, less and less, and goes back when let go. */
const pull = (over: number) => (over * 0.5 * STRETCH) / (STRETCH + 0.5 * Math.abs(over));
const give = (value: number, min: number, max: number) =>
  value < min ? min + pull(value - min) : value > max ? max + pull(value - max) : value;

function place(print: HTMLElement, x: number, y: number) {
  print.dataset.x = String(x);
  print.dataset.y = String(y);
  print.style.setProperty('--dx', `${x}px`);
  print.style.setProperty('--dy', `${y}px`);
}

/**
 * Three photo prints laid on the page like prints on a table. With a mouse you
 * can pick one up and move it. On a touch screen they stay put, so a finger
 * scrolling the page never drags a photo by accident.
 */
export function Prints() {
  const top = useRef(PRINTS.length);
  const hold = useRef<Hold | null>(null);

  function pickUp(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const print = event.currentTarget;
    const figure = print.parentElement;
    const table = figure?.parentElement;
    if (!figure || !table || getComputedStyle(figure).position !== 'absolute') return;

    // Measured from the figure, which never moves or turns, so the limits are
    // the same however the print happens to be tilted or lifted at this moment.
    const edge = table.getBoundingClientRect();
    const rest = figure.getBoundingClientRect();
    // Sideways, never past the edge of the page itself, or the page would
    // gain a sideways scroll.
    const page = table.closest<HTMLElement>('.v2');
    const pageLeft = (page?.getBoundingClientRect().left ?? 0) + GUTTER;
    const pageRight = (page?.getBoundingClientRect().left ?? 0) + (page?.clientWidth ?? window.innerWidth) - GUTTER;
    hold.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      fromX: Number(print.dataset.x ?? 0),
      fromY: Number(print.dataset.y ?? 0),
      minX: Math.min(0, Math.max(edge.left - SIDE, pageLeft) - rest.left),
      maxX: Math.max(0, Math.min(edge.right + SIDE, pageRight) - rest.right),
      minY: edge.top - ABOVE - rest.top,
      maxY: edge.bottom + BELOW - rest.bottom,
    };
    top.current += 1;
    figure.style.zIndex = String(top.current);
    print.setPointerCapture(event.pointerId);
    print.classList.remove('is-settling');
    print.classList.add('is-held');
    event.preventDefault();
  }

  function carry(event: PointerEvent<HTMLDivElement>) {
    const held = hold.current;
    if (!held || event.pointerId !== held.id) return;
    place(
      event.currentTarget,
      give(held.fromX + event.clientX - held.startX, held.minX, held.maxX),
      give(held.fromY + event.clientY - held.startY, held.minY, held.maxY),
    );
  }

  // Also runs if the browser takes the pointer away (the button was let go
  // outside the window, say), so a print is never left stuck to the cursor.
  function putDown(event: PointerEvent<HTMLDivElement>) {
    const held = hold.current;
    if (!held || event.pointerId !== held.id) return;
    hold.current = null;
    const print = event.currentTarget;
    const x = Number(print.dataset.x ?? 0);
    const y = Number(print.dataset.y ?? 0);
    const restX = clamp(x, held.minX, held.maxX);
    const restY = clamp(y, held.minY, held.maxY);
    if (restX !== x || restY !== y) {
      print.classList.add('is-settling');
      place(print, restX, restY);
    }
    print.classList.remove('is-held');
    if (print.hasPointerCapture(event.pointerId)) print.releasePointerCapture(event.pointerId);
  }

  return (
    <div className="v2-table">
      {PRINTS.map((print, k) => (
        <figure
          key={print.src}
          className={print.wide ? 'v2-reveal is-wide' : 'v2-reveal'}
          style={{ ['--d' as string]: `${k * 90}ms` } as CSSProperties}
        >
          <div
            className="v2-print"
            onPointerDown={pickUp}
            onPointerMove={carry}
            onPointerUp={putDown}
            onPointerCancel={putDown}
            onLostPointerCapture={putDown}
            onTransitionEnd={(event) => {
              if (event.propertyName === 'translate') event.currentTarget.classList.remove('is-settling');
            }}
          >
            <img src={print.src} alt={print.alt} loading="lazy" decoding="async" draggable={false} />
            <figcaption>{print.note}</figcaption>
          </div>
        </figure>
      ))}
      <p className="v2-table-hint">You can pick the photos up and move them.</p>
    </div>
  );
}
