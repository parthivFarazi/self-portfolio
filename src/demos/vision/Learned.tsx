import detect from './detect.json';
import { Scene } from './Scene';
import { PROGRESSION_PARTS } from './ScoutTour';
import { BatchBar, DRIFTED, FIX_LANDMARKS, Frame, Pitch, playerBoxes } from './VisionTour';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

// A few of the players, spread across the frame, get their confidence written
// over their box. All of them would be unreadable.
const LABELLED = detect.players.filter((_, k) => k % 3 === 0);

// What the ball detector did at each confidence threshold I tried.
const THRESHOLDS = [
  { at: '0.10', said: 'Too noisy' },
  { at: '0.25', said: 'More balls, some false' },
  { at: '0.35', said: 'Cleaner, but misses real balls' },
];
const MISTAKEN = ['White shoes', 'Socks', 'Field lines', 'Turf marks'];

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="ln-chips">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * What UPDT taught me, one idea at a time. The first five are the
 * fundamentals of computer vision, each shown on this project's own footage.
 * The last two are what I learned as a co-founder.
 */
export function LearnedScene() {
  return (
    <Scene
      id="learned-scene"
      tall
      loose={[0, 1, 2, 3, 4, 5, 6]}
      title="What I learned"
      above={(beat) => (
        <div className="vp">
          <ol className="vp-strip is-plain" aria-label="The two halves of what I learned">
            <li className={beat < 5 ? 'is-on' : 'is-done'}>Computer vision, from scratch</li>
            <li className={beat >= 5 ? 'is-on' : undefined}>Leading as a co-founder</li>
          </ol>
        </div>
      )}
      beats={[
        {
          text: (
            <>
              Object detection: a model draws a box around each thing it recognises and says how sure it is. I trained
              YOLOv8 to find the players.
            </>
          ),
          note: <>The number over a box is the model&apos;s confidence, from 0 to 1.</>,
        },
        {
          text: (
            <>
              Small objects need resolution. One model for players and ball never learned the ball, so the ball got a
              model of its own, trained at twice the image size.
            </>
          ),
        },
        {
          text: (
            <>
              A confidence threshold is a trade. Set low, the ball detector fired on white shoes and field lines. Set
              high, it missed real balls.
            </>
          ),
        },
        {
          text: (
            <>
              Homography: match a few known points on the pitch to where they appear in the picture, and one 3 by 3
              matrix turns any pixel into a position in metres.
            </>
          ),
          note: <>These six points refit the frame the analyst review step corrects.</>,
        },
        {
          text: (
            <>
              What you measure matters as much as the model. mAP scored the detector, reprojection error scored the
              pitch fit, and a coverage check caught the fits a low error was hiding.
            </>
          ),
        },
        {
          text: (
            <>
              As a co-founder, I learned to take what a coach wants, which can be very ambiguous, and break it down
              into analytics and an algorithm.
            </>
          ),
          note: <>The example is ScoutPro&apos;s real Progression rating. My co-founder designed it and I turned it into code.</>,
        },
        {
          text: (
            <>
              As CTO I owned the technical side end to end: computer vision, infrastructure and product. With two
              people and six months, that meant prioritising, alongside a co-founder from a different field.
            </>
          ),
        },
      ]}
    >
      {(beat) =>
        beat === 0 ? (
          <div className="sc-frame sc-swap" key="detect">
            <Frame img={detect.img} alt="A match frame with a box around every player and a confidence score over some of them">
              {playerBoxes}
              {LABELLED.map((p, k) => (
                <text key={k} className="ln-conf" x={(p.box[0] + p.box[2]) / 2} y={p.box[1] - 12}>
                  {p.conf.toFixed(2)}
                </text>
              ))}
            </Frame>
          </div>
        ) : beat === 1 ? (
          <div className="sc-frame sc-swap ln-two" key="ball">
            <figure className="ln-tile is-miss">
              <img src={detect.ballImg} alt="Close-up of the ball, which the first model did not find" width={192} height={144} />
              <figcaption>
                <strong>One model for players and ball</strong>
                <span>No ball found</span>
              </figcaption>
            </figure>
            <figure className="ln-tile is-hit">
              <div className="ln-found">
                <img src={detect.ballImg} alt="Close-up of the ball, found by the ball-only model" width={192} height={144} />
                <span aria-hidden="true" />
              </div>
              <figcaption>
                <strong>A ball-only model, twice the image size</strong>
                <span>Found, with confidence {detect.ball.conf.toFixed(2)}</span>
              </figcaption>
            </figure>
          </div>
        ) : beat === 2 ? (
          <div className="sc-frame sc-swap ln-card" key="threshold">
            <ol className="ln-axis">
              {THRESHOLDS.map((t) => (
                <li key={t.at}>
                  <strong>{t.at}</strong>
                  <span>{t.said}</span>
                </li>
              ))}
            </ol>
            <p className="ln-small">What it mistook for a ball</p>
            <Chips items={MISTAKEN} />
          </div>
        ) : beat === 3 ? (
          <div className="sc-frame sc-swap ln-pair" key="homography">
            <Frame img={DRIFTED.img} alt="A match frame with six numbered points marked on the pitch lines">
              {FIX_LANDMARKS.map((l, k) => (
                <g key={l.name}>
                  <circle className="ln-point" cx={l.x} cy={l.y} r={46} />
                  <text className="ln-point-no" x={l.x} y={l.y}>
                    {k + 1}
                  </text>
                </g>
              ))}
            </Frame>
            <span className="ln-arrow" aria-hidden="true" />
            <div className="vt-mapstage">
              <Pitch label="A pitch from above with the same six numbered points">
                {FIX_LANDMARKS.map((l, k) => (
                  <g key={l.name}>
                    <circle className="ln-point" cx={l.X} cy={l.Y} r={3.4} />
                    <text className="ln-point-no is-map" x={l.X} y={l.Y}>
                      {k + 1}
                    </text>
                  </g>
                ))}
              </Pitch>
            </div>
          </div>
        ) : beat === 4 ? (
          <div className="sc-frame sc-swap ln-card" key="measure">
            <dl className="ln-metrics">
              <div>
                <dt>0.42</dt>
                <dd>mAP50, for ball detection</dd>
              </div>
              <div>
                <dt>1.4 m</dt>
                <dd>average reprojection error of the pitch fit</dd>
              </div>
            </dl>
            <BatchBar />
          </div>
        ) : beat === 5 ? (
          <div className="sc-frame sc-swap ln-card" key="translate">
            <div className="ln-flow">
              <div className="ln-step">
                <span>What a coach asks</span>
                <strong>Who moves the ball forward best?</strong>
              </div>
              <span className="ln-arrow" aria-hidden="true" />
              <div className="ln-step">
                <span>What to count</span>
                <ul>
                  {PROGRESSION_PARTS.counts.map((c) => (
                    <li key={c.name}>
                      {c.name} <em>{c.weight}%</em>
                    </li>
                  ))}
                </ul>
              </div>
              <span className="ln-arrow" aria-hidden="true" />
              <div className="ln-step is-result">
                <span>The rating</span>
                <strong>{PROGRESSION_PARTS.rating.toFixed(0)}</strong>
              </div>
            </div>
            <Chips items={['Stakeholder communication', 'Requirements gathering', 'Turning ambiguity into a spec']} />
          </div>
        ) : (
          <div className="sc-frame sc-swap ln-card" key="own">
            <div className="ux-time-grid" role="img" aria-label="ScoutPro was rebuilt in the first two to three months. Vision was planned from January and built through to June.">
              {MONTHS.map((month) => (
                <span key={month} className="ux-time-month">
                  {month}
                </span>
              ))}
              <span className="ux-time-bar is-scout">
                <strong>ScoutPro rebuilt as a web app</strong>
                <span>the first two to three months</span>
              </span>
              <span className="ux-time-bar is-vision">
                <strong>Vision</strong>
                <span>planned from the start, built through to June</span>
              </span>
            </div>
            <Chips items={['Ownership', 'Prioritisation', 'Cross-functional collaboration', 'Decisions under ambiguity']} />
          </div>
        )
      }
    </Scene>
  );
}
