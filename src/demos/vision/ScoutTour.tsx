import { useMemo, useState, type ReactNode } from 'react';
import scout from './scout.json';
import { Scrolly, type Step } from './Scrolly';
import { Segmented } from './VisionTour';
import './vision.css';

// Fictional players scored by ScoutPro's real analytics pipeline. The league is
// synthetic because the data the product ran on was licensed from a provider.
type Player = (typeof scout.players)[number];
type IndexName = keyof Player['indices'];

const INDEX_NAMES = scout.indexNames as IndexName[];
const SHORT: Record<string, string> = {
  'Shooting Score': 'Shooting',
  'Creative Index': 'Creative',
  'Defensive Index': 'Defensive',
  'Progression Index': 'Progression',
  'Duel Dominance': 'Duels',
  'Ball Security': 'Ball security',
  'Work Rate': 'Work rate',
};
const ROLES = ['All', ...scout.roles];
const BY_KEY = new Map(scout.players.map((p) => [p.key, p]));
const LISTED = scout.players.filter((p) => p.listed);
const FEATURED = BY_KEY.get(scout.featured) as Player;
const PROGRESSION = scout.progression;
const OPPONENT = scout.opponent;
const OPPONENT_AVERAGE = OPPONENT.average as Record<IndexName, number>;

const lower = (name: string) => SHORT[name].toLowerCase();

function ratingTone(value: number): string {
  return value >= 85 ? 'is-high' : value >= 65 ? 'is-mid' : 'is-low';
}

export function ScoutTour() {
  const [role, setRole] = useState('Striker');
  const [selectedKey, setSelectedKey] = useState(() => LISTED.find((p) => p.role === 'Striker')?.key ?? FEATURED.key);
  const [rivalKey, setRivalKey] = useState<string | null>(null);

  const selected = BY_KEY.get(selectedKey) ?? FEATURED;
  const rivals = selected.similar.map((s) => BY_KEY.get(s.key)).filter((p): p is Player => Boolean(p));
  const rival = rivals.find((p) => p.key === rivalKey) ?? rivals[0] ?? null;

  const results = useMemo(() => LISTED.filter((p) => role === 'All' || p.role === role).slice(0, 6), [role]);

  const sortedIndices = [...INDEX_NAMES].sort((a, b) => selected.indices[b] - selected.indices[a]);
  const strongest = sortedIndices[0];
  const weakest = sortedIndices[sortedIndices.length - 1];

  const pick = (key: string) => {
    setSelectedKey(key);
    setRivalKey(null);
  };

  const pickRole = (next: string) => {
    setRole(next);
    const top = LISTED.find((p) => next === 'All' || p.role === next);
    if (top) pick(top.key);
  };

  const leads = rival ? INDEX_NAMES.filter((n) => selected.indices[n] > rival.indices[n]) : [];
  const trails = rival ? INDEX_NAMES.filter((n) => selected.indices[n] < rival.indices[n]) : [];
  const danger = OPPONENT.danger[0];

  const steps: Step[] = [
    {
      id: 'ratings',
      stage: (
        <AppWindow active="Search">
          <div className="sp-head">
            <div>
              <h3>{FEATURED.name}</h3>
              <p>
                {FEATURED.team} · {FEATURED.position}
              </p>
            </div>
            <div className="sp-big">
              <span>Progression</span>
              <strong>{PROGRESSION.index.toFixed(0)}</strong>
            </div>
          </div>
          <FormulaTable />
        </AppWindow>
      ),
      side: (
        <>
          <h3>Raw stats become ratings</h3>
          <p>
            A data provider&apos;s export has over a hundred columns for every player. ScoutPro ranks each one against
            the rest of the league and blends them into seven ratings.
          </p>
          <p>
            This is one of the seven, for one player: five counts, each ranked against the league, each with its own
            weight.
          </p>
          <p className="vr-note">
            ScoutPro started on stats exported from Wyscout. The players shown here are fictional, and the scoring is
            the real model.
          </p>
        </>
      ),
    },
    {
      id: 'opponent',
      stage: (
        <AppWindow active="Shortlists">
          <div className="sp-head">
            <div>
              <h3>Next opponent: {OPPONENT.name}</h3>
              <p>Average of {OPPONENT.players} players, ranked against the league</p>
            </div>
          </div>
          <div className="sp-profile">
            <Radar values={OPPONENT_AVERAGE} label={`Radar chart of ${OPPONENT.name}'s team averages`} />
            <div className="sp-profile-side">
              <div className="sp-similar sp-first">
                <h4>Strengths</h4>
                <ul>
                  {OPPONENT.strengths.map((n) => (
                    <li key={n} className="sp-two">
                      <span>{SHORT[n]}</span>
                      <strong>{Math.round(OPPONENT_AVERAGE[n as IndexName])}th percentile</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sp-similar">
                <h4>Weakest areas</h4>
                <ul>
                  {OPPONENT.weaknesses.map((n) => (
                    <li key={n} className="sp-two">
                      <span>{SHORT[n]}</span>
                      <strong className="sp-warn">{Math.round(OPPONENT_AVERAGE[n as IndexName])}th percentile</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sp-similar">
                <h4>Players to plan for</h4>
                <ul>
                  {OPPONENT.danger.map((d) => (
                    <li key={d.key}>
                      <span>{d.name}</span>
                      <span className="sp-dim">
                        {d.role}, {lower(d.best)} {d.bestValue.toFixed(0)}
                      </span>
                      <strong>{d.overall.toFixed(0)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </AppWindow>
      ),
      side: (
        <>
          <h3>Mid-season, it is about the next opponent</h3>
          <p>
            With the transfer window closed, staff use ScoutPro to prepare for whoever they play next. It averages a
            whole squad and shows where it sits in the league.
          </p>
          <div className="vt-result">
            <strong>What staff take from this screen</strong>
            <p>
              {OPPONENT.name} are strongest in {lower(OPPONENT.strengths[0])} and {lower(OPPONENT.strengths[1])}, and
              weakest in {lower(OPPONENT.weaknesses[1])} and {lower(OPPONENT.weaknesses[0])}. {danger.name} is the
              player to plan for.
            </p>
          </div>
        </>
      ),
    },
    {
      id: 'recruit',
      stage: (
        <AppWindow active="Search">
          <div className="sp-head">
            <div>
              <h3>Player Search</h3>
              <p>
                {scout.league.scored} players scored across {scout.league.teams} teams
              </p>
            </div>
          </div>
          <div className="sp-chips" role="group" aria-label="Position">
            {ROLES.map((r) => (
              <button key={r} type="button" className={r === role ? 'is-on' : ''} aria-pressed={r === role} onClick={() => pickRole(r)}>
                {r}
              </button>
            ))}
          </div>
          <div className="sp-search">
            <table className="sp-table sp-results">
              <thead>
                <tr>
                  <th scope="col" className="sp-num">#</th>
                  <th scope="col">Player</th>
                  <th scope="col" className="sp-num">Age</th>
                  <th scope="col" className="sp-num">Rating</th>
                </tr>
              </thead>
              <tbody>
                {results.map((p, k) => (
                  <tr key={p.key} className={p.key === selected.key ? 'is-selected' : ''} onClick={() => pick(p.key)}>
                    <td className="sp-num sp-dim">{k + 1}</td>
                    <th scope="row">
                      <button type="button" onClick={() => pick(p.key)}>
                        {p.name}
                      </button>
                      <span className="sp-dim sp-sub">{p.team}</span>
                    </th>
                    <td className="sp-num">{p.age}</td>
                    <td className={`sp-num sp-rating ${ratingTone(p.overall)}`}>{p.overall.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="sp-preview">
              <h4>
                {selected.name} <span className="sp-dim">· {selected.position}</span>
              </h4>
              <Radar values={selected.indices} label={`Radar chart of ${selected.name}'s seven ratings`} />
            </div>
          </div>
        </AppWindow>
      ),
      side: (
        <>
          <h3>In the transfer window, it is about who to sign</h3>
          <p>The same ratings answer a different question. You can pick another position or player in the picture.</p>
          <div className="vt-result">
            <strong>
              {selected.name}, rated {selected.overall.toFixed(0)}
            </strong>
            <p>
              Strongest in {lower(strongest)} at {selected.indices[strongest].toFixed(0)}, weakest in {lower(weakest)}{' '}
              at {selected.indices[weakest].toFixed(0)}.
            </p>
          </div>
          <p>
            An early version of this scoring helped a USL Championship club identify a striker it went on to sign.
          </p>
        </>
      ),
    },
    {
      id: 'compare',
      stage: (
        <AppWindow active="Compare">
          {rival ? (
            <>
              <div className="sp-versus">
                <div>
                  <h3>{selected.name}</h3>
                  <p>
                    {selected.team} · age {selected.age}
                  </p>
                  <strong className={`sp-rating ${ratingTone(selected.overall)}`}>{selected.overall.toFixed(0)}</strong>
                </div>
                <div>
                  <h3>{rival.name}</h3>
                  <p>
                    {rival.team} · age {rival.age}
                  </p>
                  <strong className={`sp-rating ${ratingTone(rival.overall)}`}>{rival.overall.toFixed(0)}</strong>
                </div>
              </div>
              <ul className="sp-compare">
                {INDEX_NAMES.map((n) => {
                  const a = selected.indices[n];
                  const b = rival.indices[n];
                  return (
                    <li key={n}>
                      <strong className={a > b ? 'is-ahead' : ''}>{a.toFixed(0)}</strong>
                      <span className="sp-bar sp-bar-left" aria-hidden="true">
                        <span className={a > b ? 'is-ahead' : ''} style={{ width: `${a}%` }} />
                      </span>
                      <span className="sp-compare-name">{SHORT[n]}</span>
                      <span className="sp-bar" aria-hidden="true">
                        <span className={b > a ? 'is-ahead' : ''} style={{ width: `${b}%` }} />
                      </span>
                      <strong className={b > a ? 'is-ahead' : ''}>{b.toFixed(0)}</strong>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </AppWindow>
      ),
      side: (
        <>
          <h3>It comes down to two names</h3>
          {rival ? (
            <>
              <p>ScoutPro finds the players whose numbers look most alike. Here {selected.name} is next to one.</p>
              <Segmented
                label="Compare with"
                value={rival.key}
                options={rivals.map((p) => ({ value: p.key, label: p.name }))}
                onChange={setRivalKey}
              />
              <div className="vt-result is-exact">
                <strong>
                  {selected.name} leads in {leads.length} of {INDEX_NAMES.length} areas
                </strong>
                <p>
                  {trails.length > 0
                    ? `${rival.name} is ahead in ${trails.map(lower).join(', ')}.`
                    : `${rival.name} is not ahead in any of them.`}
                </p>
              </div>
            </>
          ) : null}
          <p>
            We were also in talks with player agents, who wanted the same evidence to back up contract negotiations.
          </p>
          <p className="vr-note">
            The players and clubs are fictional, because the real data was licensed. The scoring is ScoutPro&apos;s real
            model, run on them unchanged.
          </p>
          <div className="vt-actions">
            <a className="vr-btn" href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
              Open the real app <span aria-hidden="true">↗</span>
              <span className="vr-sr"> (opens in a new tab)</span>
            </a>
          </div>
        </>
      ),
    },
  ];

  return (
    <>
      <p className="up-premise">
        Before a match or a signing, staff need to know who is good at what. ScoutPro turns a league&apos;s raw stats
        into ratings they can act on. This is the short version, and you can also{' '}
        <a href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
          open the real app in a new tab
        </a>
        .
      </p>
      <Scrolly steps={steps} />
    </>
  );
}

/** How one rating is built: five counts, each ranked against the league and weighted. */
export function FormulaTable({ linkFirstRow = false }: { linkFirstRow?: boolean }) {
  return (
    <table className="sp-table sp-formula">
      <thead>
        <tr>
          <th scope="col">Counted per 90 minutes</th>
          <th scope="col" className="sp-num">Value</th>
          <th scope="col">Against the league</th>
          <th scope="col" className="sp-num">Weight</th>
        </tr>
      </thead>
      <tbody>
        {PROGRESSION.rows.map((r, k) => (
          <tr key={r.metric} className={linkFirstRow && k === 0 ? 'is-linked' : ''}>
            <th scope="row">
              {r.metric.replace(' per 90', '')}
              {linkFirstRow && k === 0 ? <span className="sp-pill">Marked by Vision</span> : null}
            </th>
            <td className="sp-num">{r.value.toFixed(2)}</td>
            <td>
              <span className="sp-bar" aria-hidden="true">
                <span style={{ width: `${r.percentile}%` }} />
              </span>
              <span className="sp-pct">better than {Math.round(r.percentile)}%</span>
            </td>
            <td className="sp-num">{Math.round(r.weight * 100)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A frame styled like the real ScoutPro app, so the screens read as the product. */
export function AppWindow({ active, children }: { active: string; children: ReactNode }) {
  return (
    <div className="sp-app">
      <div className="sp-nav" aria-hidden="true">
        <span className="sp-brand">ScoutPro</span>
        {['Dashboard', 'Search', 'Compare', 'Shortlists'].map((item) => (
          <span key={item} className={item === active ? 'is-on' : ''}>
            {item}
          </span>
        ))}
      </div>
      <div className="sp-body">{children}</div>
    </div>
  );
}

function Radar({ values, label }: { values: Record<IndexName, number>; label: string }) {
  const n = INDEX_NAMES.length;
  const point = (k: number, value: number) => {
    const angle = -Math.PI / 2 + (k * 2 * Math.PI) / n;
    const r = (value / 100) * 80;
    return [100 + r * Math.cos(angle), 100 + r * Math.sin(angle)] as const;
  };
  const ring = (value: number) => INDEX_NAMES.map((_, k) => point(k, value).join(',')).join(' ');
  const shape = INDEX_NAMES.map((name, k) => point(k, values[name]).join(',')).join(' ');
  return (
    <svg className="sp-radar" viewBox="-48 -12 296 224" role="img" aria-label={label}>
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} className="sp-radar-ring" points={ring(v)} />
      ))}
      {INDEX_NAMES.map((_, k) => {
        const [x, y] = point(k, 100);
        return <line key={k} className="sp-radar-ring" x1={100} y1={100} x2={x} y2={y} />;
      })}
      <polygon className="sp-radar-shape" points={shape} />
      {INDEX_NAMES.map((name, k) => {
        const [x, y] = point(k, 116);
        return (
          <text key={name} x={x} y={y} textAnchor={x < 95 ? 'end' : x > 105 ? 'start' : 'middle'} dominantBaseline="middle">
            {SHORT[name]}
          </text>
        );
      })}
    </svg>
  );
}
