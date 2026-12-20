// The post-match report Vision was designed to produce. This part was planned,
// not built: the layout follows how clubs review a match (team, unit, individual)
// and uses only the events in Vision's v1 scope (passes, possession, zone
// entries). Every number below is an example to show the layout.

const HOME = 'Northgate United';
const AWAY = 'Kingsport SC';

const TEAM_ROWS: Array<{ label: string; home: number; away: number; unit?: string; of?: [number, number] }> = [
  { label: 'Possession', home: 54, away: 46, unit: '%' },
  { label: 'Passes completed', home: 412, away: 351, of: [489, 438] },
  { label: 'Progressive passes', home: 38, away: 27 },
  { label: 'Final-third entries', home: 41, away: 29 },
  { label: 'Penalty-box entries', home: 14, away: 8 },
];

/** Home possession share in each 15-minute phase. */
const PHASES = [58, 61, 49, 47, 52, 57];
const CHANNELS = [
  { label: 'Left', value: 12 },
  { label: 'Centre', value: 9 },
  { label: 'Right', value: 20 },
];
const CONFIDENCE = [
  { key: 'exact', label: 'Exact', minutes: 84 },
  { key: 'approx', label: 'Approximate', minutes: 5 },
  { key: 'limited', label: 'Clips only', minutes: 1 },
];

const PLAYERS = [
  { name: 'C. Mbeki', pos: 'CB', min: 90, passes: [58, 62], prog: 6, third: 3, box: 0 },
  { name: 'N. Castellan', pos: 'CB', min: 90, passes: [51, 57], prog: 4, third: 2, box: 0 },
  { name: 'Kofi Thackeray', pos: 'LWB', min: 90, passes: [39, 48], prog: 5, third: 6, box: 2 },
  { name: 'O. Rosales', pos: 'DM', min: 90, passes: [55, 61], prog: 7, third: 5, box: 1 },
  { name: 'R. Rosales', pos: 'CM', min: 90, passes: [44, 52], prog: 5, third: 4, box: 1 },
  { name: 'N. Okafor', pos: 'AM', min: 90, passes: [41, 53], prog: 9, third: 8, box: 4 },
  { name: 'Z. Vasquez', pos: 'RW', min: 78, passes: [22, 31], prog: 3, third: 5, box: 3 },
  { name: 'Niko Kovalenko', pos: 'ST', min: 90, passes: [17, 26], prog: 1, third: 2, box: 3 },
];

const UNITS = [
  { unit: 'Defence', text: 'C. Mbeki completed 58 of 62 passes, the cleanest on the pitch.' },
  { unit: 'Midfield', text: 'N. Okafor led the team in progressive passes and in entries to the final third.' },
  { unit: 'Attack', text: 'Z. Vasquez drove the right side, where most of the entries came from.' },
];

const best = (key: 'prog' | 'third' | 'box') => Math.max(...PLAYERS.map((p) => p[key]));

export function ReportDoc({ view }: { view: 'team' | 'players' }) {
  return (
    <div className="rp-doc">
      <div className="rp-head">
        <div>
          <h3>Post-match report</h3>
          <p>
            {HOME} 2, {AWAY} 1
          </p>
        </div>
        <span className="rp-badge">Example</span>
      </div>

      {view === 'team' ? (
        <>
          <ul className="rp-versus" aria-label={`Team comparison, ${HOME} against ${AWAY}`}>
            <li className="rp-versus-head" aria-hidden="true">
              <span>{HOME}</span>
              <span />
              <span>{AWAY}</span>
            </li>
            {TEAM_ROWS.map((r) => {
              const total = r.home + r.away;
              return (
                <li key={r.label}>
                  <strong>
                    {r.home}
                    {r.unit ?? ''}
                    {r.of ? <span> of {r.of[0]}</span> : null}
                  </strong>
                  <span className="rp-split">
                    <span className="rp-split-label">{r.label}</span>
                    <span className="rp-split-bar" aria-hidden="true">
                      <span style={{ width: `${(r.home / total) * 100}%` }} />
                    </span>
                  </span>
                  <strong>
                    {r.away}
                    {r.unit ?? ''}
                    {r.of ? <span> of {r.of[1]}</span> : null}
                  </strong>
                </li>
              );
            })}
          </ul>

          <div className="rp-grid">
            <section>
              <h4>Possession by 15-minute phase</h4>
              <div className="rp-phases" role="img" aria-label={`${HOME} possession share by phase: ${PHASES.join(', ')} percent`}>
                {PHASES.map((p, k) => (
                  <div key={k}>
                    <span className="rp-phase-bar">
                      <span style={{ height: `${p}%` }} />
                    </span>
                    <strong>{p}%</strong>
                    <span>{k * 15 + 15}&apos;</span>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h4>Final-third entries by channel</h4>
              <ul className="rp-channels">
                {CHANNELS.map((c) => (
                  <li key={c.label}>
                    <span>{c.label}</span>
                    <span className="rp-channel-bar" aria-hidden="true">
                      <span style={{ width: `${(c.value / 20) * 100}%` }} />
                    </span>
                    <strong>{c.value}</strong>
                  </li>
                ))}
              </ul>
              <h4 className="rp-gap">How much of the match was measured</h4>
              <div className="rp-confidence" aria-hidden="true">
                {CONFIDENCE.map((c) => (
                  <span key={c.key} className={`vr-outcome-${c.key}`} style={{ flexGrow: c.minutes }} />
                ))}
              </div>
              <p className="rp-caption">
                {CONFIDENCE.map((c) => `${c.minutes} min ${c.label.toLowerCase()}`).join(', ')}
              </p>
            </section>
          </div>
        </>
      ) : (
        <>
          <table className="rp-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Pos</th>
                <th scope="col" className="rp-num">Min</th>
                <th scope="col" className="rp-num">Passes</th>
                <th scope="col" className="rp-num">Progressive</th>
                <th scope="col" className="rp-num">Final third</th>
                <th scope="col" className="rp-num">Box</th>
              </tr>
            </thead>
            <tbody>
              {PLAYERS.map((p) => (
                <tr key={p.name}>
                  <th scope="row">{p.name}</th>
                  <td>{p.pos}</td>
                  <td className="rp-num">{p.min}</td>
                  <td className="rp-num">
                    {p.passes[0]} of {p.passes[1]}
                  </td>
                  <td className={`rp-num${p.prog === best('prog') ? ' is-best' : ''}`}>{p.prog}</td>
                  <td className={`rp-num${p.third === best('third') ? ' is-best' : ''}`}>{p.third}</td>
                  <td className={`rp-num${p.box === best('box') ? ' is-best' : ''}`}>{p.box}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="rp-units">
            {UNITS.map((u) => (
              <li key={u.unit}>
                <strong>{u.unit}</strong>
                <span>{u.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
