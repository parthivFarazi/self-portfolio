import { useState } from 'react';
import { Ending, NextNav } from '@/v2/PageEnd';
import { useReveal } from '@/v2/useReveal';
import { findProject } from '@/work/projects';
import '../vision/vision.css';
import './valuations.css';

const ARTICLE = 'https://www.nytimes.com/athletic/6507297/2025/07/22/how-much-college-football-programs-worth/';

type Method = 'tied' | 'total';

const money = (value: number) => `$${value.toFixed(1)}M`;

/**
 * My part of a team project that valued every Power 4 football program.
 * The numbers in the calculator are an example, not a real school.
 */
export function Valuations() {
  const [football, setFootball] = useState(90);
  const [otherSports, setOtherSports] = useState(40);
  const [unattributed, setUnattributed] = useState(70);
  const [method, setMethod] = useState<Method>('tied');

  const total = football + otherSports + unattributed;
  const tied = football + otherSports;
  const ratioTied = tied > 0 ? football / tied : 0;
  const ratioTotal = total > 0 ? football / total : 0;
  const ratio = method === 'tied' ? ratioTied : ratioTotal;
  const allocated = ratio * unattributed;
  const adjusted = football + allocated;
  const gap = (ratioTied - ratioTotal) * unattributed;
  const bar = (value: number) => `${total > 0 ? (value / total) * 100 : 0}%`;

  useReveal();
  // On the home page the valuations come just before the quote search.
  const next = findProject('quote-search');

  return (
    <main className="vr-page">
      <div className="vr-shell va-shell" id="top">
        <header className="vr-header">
          <a className="vr-back" href="/">
            <span aria-hidden="true">←</span> Back to portfolio
          </a>
          <h1>College football valuations</h1>
          <p className="vr-lede">
            I worked on a team, under Dr. Garner, that valued every Power 4 college football program. The Athletic
            published the valuations in July 2025.
          </p>
          <p className="vr-note">The article names Dr. Garner. The students on the team are not named in it.</p>
          <a className="vr-btn vr-btn-primary va-article" href={ARTICLE} target="_blank" rel="noopener noreferrer">
            Read the article in The Athletic <span aria-hidden="true">↗</span>
            <span className="vr-sr"> (opens in a new tab)</span>
          </a>
        </header>

        <section className="va-part">
          <h2>The data every model ran on</h2>
          <p>
            Each school files an NCAA financial disclosure as a PDF. I turned those PDFs into structured datasets for
            more than 60 schools. Every valuation model further down the line took those datasets as its input.
          </p>
        </section>

        <section className="va-part">
          <h2>How much of the money is football&apos;s</h2>
          <p>
            Athletic departments report a lot of money that is not tied to any one sport. I built the method that
            splits it between football and everything else. It runs on 53 line items, 23 for revenue and 30 for
            expenses, for every school and every year.
          </p>

          <div className="va-calc">
            <div className="va-controls">
              <Slider label="Football's own revenue" value={football} onChange={setFootball} />
              <Slider label="Other sports' own revenue" value={otherSports} onChange={setOtherSports} />
              <Slider label="Not tied to any sport" value={unattributed} onChange={setUnattributed} />

              <div className="vt-seg" role="group" aria-label="What football's share is divided by">
                <button type="button" className={method === 'tied' ? 'is-on' : ''} aria-pressed={method === 'tied'} onClick={() => setMethod('tied')}>
                  Divide by sport-tied revenue
                </button>
                <button type="button" className={method === 'total' ? 'is-on' : ''} aria-pressed={method === 'total'} onClick={() => setMethod('total')}>
                  Divide by total revenue
                </button>
              </div>
            </div>

            <div className="va-result">
              <div className="va-bar" role="img" aria-label={`Football ends with ${money(adjusted)} of ${money(total)}`}>
                <span className="va-bar-direct" style={{ width: bar(football) }} />
                <span className="va-bar-allocated" style={{ width: bar(allocated) }} />
              </div>
              <ul className="va-legend">
                <li>
                  <span className="va-swatch va-bar-direct" aria-hidden="true" />
                  Football&apos;s own revenue <strong>{money(football)}</strong>
                </li>
                <li>
                  <span className="va-swatch va-bar-allocated" aria-hidden="true" />
                  Share of the unassigned money <strong>{money(allocated)}</strong>
                </li>
              </ul>

              <dl className="va-figures">
                <div>
                  <dt>Football&apos;s share</dt>
                  <dd>{(ratio * 100).toFixed(1)}%</dd>
                </div>
                <div>
                  <dt>Football adjusted</dt>
                  <dd>{money(adjusted)}</dd>
                </div>
              </dl>

              <p className={`vt-result ${method === 'tied' ? 'is-exact' : 'is-held'}`}>
                {method === 'tied'
                  ? `Football earned ${money(football)} of the ${money(tied)} that is tied to a sport, so it takes the same share of the unassigned ${money(unattributed)}.`
                  : `Dividing by the total puts the unassigned ${money(unattributed)} into the denominator, the very pool being split. Football comes out ${money(gap)} short.`}
              </p>
            </div>
          </div>

          <p className="va-formula">
            Football adjusted = football&apos;s own amount + (share × the unassigned amount), where share = football&apos;s
            own revenue ÷ (total revenue − unassigned revenue).
          </p>
          <p className="vr-note">The numbers in the calculator are an example in millions of dollars, not a real school.</p>
        </section>

        <section className="va-part">
          <h2>What I learned</h2>
          <p>
            This project let me put what I had learned in class to work on a real question. It also taught me the
            business of college football, because I worked alongside students from other majors who knew parts of it
            that I did not.
          </p>
          <p>
            That made it practice in working across disciplines. I applied what I knew to the work of other majors and
            departments: the datasets I built were what the rest of the team&apos;s models ran on.
          </p>
        </section>

        {next ? <NextNav next={{ name: next.name, href: `/work/${next.slug}` }} /> : null}
      </div>
      <Ending />
    </main>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="va-slider">
      <span>
        {label} <strong>{money(value)}</strong>
      </span>
      <input type="range" min={0} max={200} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
