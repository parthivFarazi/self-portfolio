import { useMemo, useState, type ReactNode } from 'react';
import scout from './scout.json';
import { Scene, Status } from './Scene';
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

/** One rating, as its parts: what is counted and how much each count weighs. Used where the scoring is explained. */
export const PROGRESSION_PARTS = {
  rating: PROGRESSION.index,
  counts: PROGRESSION.rows.map((r) => ({ name: r.metric.replace(' per 90', ''), weight: Math.round(r.weight * 100) })),
};

function ratingTone(value: number): string {
  return value >= 85 ? 'is-high' : value >= 65 ? 'is-mid' : 'is-low';
}

/**
 * ScoutPro, in the app's own clothes. The search can be operated at any time:
 * choose a position, choose a player, and see the seven ratings. One sentence
 * swaps it for the workings of a single rating.
 */
export function ScoutScene() {
  const [role, setRole] = useState('Striker');
  const [selectedKey, setSelectedKey] = useState(() => LISTED.find((p) => p.role === 'Striker')?.key ?? FEATURED.key);

  const selected = BY_KEY.get(selectedKey) ?? FEATURED;
  const results = useMemo(() => LISTED.filter((p) => role === 'All' || p.role === role).slice(0, 4), [role]);

  const pickRole = (next: string) => {
    setRole(next);
    const top = LISTED.find((p) => next === 'All' || p.role === next);
    if (top) setSelectedKey(top.key);
  };

  const search = (
    <AppWindow active="Search">
      <div className="sp-head">
        <div>
          <h3 className="sp-title">Player Search</h3>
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
              <tr key={p.key} className={p.key === selected.key ? 'is-selected' : ''} onClick={() => setSelectedKey(p.key)}>
                <td className="sp-num sp-dim">{k + 1}</td>
                <th scope="row">
                  <button type="button" onClick={() => setSelectedKey(p.key)}>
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
  );

  const formula = (
    <AppWindow active="Search">
      <div className="sp-head">
        <div>
          <h3 className="sp-title">{FEATURED.name}</h3>
          <p>{FEATURED.position}</p>
        </div>
        <div className="sp-big">
          <span>Progression</span>
          <strong>{PROGRESSION.index.toFixed(0)}</strong>
        </div>
      </div>
      <FormulaTable />
    </AppWindow>
  );

  return (
    <Scene
      id="scoutpro"
      title={
        <>
          ScoutPro, for before the match <Status stage="built" />
        </>
      }
      loose={[0, 1]}
      beats={[
        {
          text: <>ScoutPro ranks every player in a league on seven ratings. Pick a position or a player.</>,
          note: <>The players and clubs are invented, because the real data was licensed. The scoring is the real model.</>,
        },
        {
          text: (
            <>
              Each rating is a few counts, ranked against the league and weighted. My co-founder designed the scoring
              and I turned it into code.
            </>
          ),
        },
        {
          text: (
            <>
              It began as his own tool at one club, where it picked out a striker the club went on to sign. I rebuilt
              it as a web app for any club, in the first two to three months.
            </>
          ),
        },
      ]}
      controls={(beat) =>
        beat === 2 ? (
          <p className="ux-actions">
            <a className="vr-btn vr-btn-primary" href="/scoutpro-app/" target="_blank" rel="noopener noreferrer">
              Open the real app <span aria-hidden="true">↗</span>
              <span className="vr-sr"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null
      }
    >
      {(beat) => <div className="sc-app">{beat === 1 ? formula : search}</div>}
    </Scene>
  );
}

/** How one rating is built: five counts, each ranked against the league and weighted. */
function FormulaTable({ linkFirstRow = false }: { linkFirstRow?: boolean }) {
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
function AppWindow({ active, children }: { active: string; children: ReactNode }) {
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
