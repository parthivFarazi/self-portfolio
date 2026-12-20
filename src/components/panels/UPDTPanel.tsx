import type { ReactNode } from 'react';
import { Slot } from './_shared';
import { panelImages } from './panelImages';

export interface PanelProps {
  width?: number;
  height?: number;
}

const CYAN = '#6fd5e0';
const MINT = '#94e2c0';
const MAGENTA = '#e07ec3';
const GOLD = '#f5d97a';
const TEXT_DIM = 'rgba(205,243,226,.78)';
const TEXT_MED = 'rgba(205,243,226,.65)';

export function UPDTPanel({ width = 1280, height = 1380 }: PanelProps) {
  return (
    <div style={{
      width, height, position: 'relative', overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 0%, #14242e 0%, #050a10 100%)',
      fontFamily: 'var(--rw-sans)', color: '#cdf3e2',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Background grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(148,226,192,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,226,192,.05) 1px, transparent 1px)', backgroundSize: '24px 24px', pointerEvents: 'none' }}/>

      {/* ── Header: kicker + poetic quote + description + meta + badge ── */}
      <div style={{ position: 'relative', padding: '30px 32px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, flexShrink: 0 }}>
        <div style={{ flex: 1 }}>
          <div style={{ font: '12px "JetBrains Mono", monospace', letterSpacing: '.18em', textTransform: 'uppercase', color: TEXT_DIM }}>
            UPDT · Soccer Analytics Platform
          </div>
          {/* Poetic line: italic serif, the same family every other panel
              uses for its title, just held in a more compact size. */}
          <div style={{ font: 'italic 31px/1.15 var(--rw-serif)', color: '#fffaee', margin: '10px 0 6px' }}>
            Soccer analytics, enhanced.
          </div>
          <div style={{ font: '18px/1.5 var(--rw-sans)', color: TEXT_DIM, margin: '0 0 10px', maxWidth: '66ch' }}>
            A complete analytics package for football teams. ScoutPro prepares staff for a match or a signing. Vision analyses the match afterwards from ordinary video.
          </div>
          <div style={{ font: '13px "JetBrains Mono", monospace', color: TEXT_DIM, letterSpacing: '.04em' }}>
            Co-founder and CTO · January to June 2026 · Atlanta, GA
          </div>
        </div>
        <CreateXBadge />
      </div>

      {/* ── Body: two columns ──────────────────────────────────────────
          Laid side-by-side (not stacked) so the panel stays wide rather
          than tall — keeps the whole thing on screen and lets the
          detailed dashboard screenshots render large. */}
      <div style={{
        position: 'relative', flex: 1, minHeight: 0,
        display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 18,
        padding: '20px 32px 0', alignItems: 'start',
      }}>
        {/* LEFT — the two detail-heavy dashboards, shown large */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <HoloFrame>
            <div style={{ font: '13px "JetBrains Mono", monospace', letterSpacing: '.14em', color: CYAN, textTransform: 'uppercase' }}>scoutpro · player search</div>
            <Slot id="updt-scoutpro" w={700} h={410} placeholder="ScoutPro dashboard · screenshot" shape="rounded" radius={4} fit="contain" src={panelImages.updt.playerSearch}/>
          </HoloFrame>
          <div style={{ font: '16px/1.5 var(--rw-sans)', color: TEXT_DIM }}>
            Search players, filter by metric and build a scouting shortlist. The names shown here are invented.
          </div>
          <HoloFrame>
            <div style={{ font: '13px "JetBrains Mono", monospace', letterSpacing: '.14em', color: CYAN, textTransform: 'uppercase' }}>game prep + team analysis</div>
            <Slot id="updt-tactics" w={700} h={435} placeholder="tactics · screenshot" shape="rounded" radius={4} fit="contain" src={panelImages.updt.tacticalPattern}/>
          </HoloFrame>
          <div style={{ font: '16px/1.5 var(--rw-sans)', color: TEXT_DIM }}>
            Team reports for match prep: radar profiles, position coverage and role-fit summaries.
          </div>
        </div>

        {/* RIGHT — CV clip + the technical breadth quadrants + callout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <HoloFrame magenta>
            <div style={{ font: '13px "JetBrains Mono", monospace', letterSpacing: '.14em', color: MAGENTA, textTransform: 'uppercase' }}>CV · player + ball tracking</div>
            <Slot id="updt-cv" w={458} h={268} placeholder="CV tracking · clip frame" shape="rounded" radius={4} fit="cover" src={panelImages.updt.playerTracking}/>
          </HoloFrame>
          <Quadrant
            label="01 · CO-FOUNDER CONTEXT"
            accent={MINT}
            body={<>
              Co-founded with a <b>UEFA B-licensed analyst</b>, who designed the scoring model. I rebuilt <b>ScoutPro</b> as a web app and built <b>Vision</b>.
            </>}
          />
          <Quadrant
            label="02 · COMPUTER VISION"
            accent={MAGENTA}
            body={<>
              <b>YOLOv8</b> player and ball detection from <b>wide-angle match video</b>. One combined model found the players but not the ball, so I split it into a <b>two-model design</b>: one for players, and one trained only on the ball at a higher resolution (24 clips, 480 labelled frames, ball mAP50 0.42).
            </>}
          />
          <Quadrant
            label="03 · GEOMETRY + QC"
            accent={CYAN}
            body={<>
              <b>Keypoint detection and homography</b> map each frame onto the pitch. A <b>checking layer</b> grades every frame GOOD, MEDIUM, BAD or FAILED on three signals, so a person only reviews the doubtful ones. Of 3,096 frames, 683 graded GOOD and 1,991 MEDIUM, with a mean error of 1.4 m on the pitch.
            </>}
          />
          <Quadrant
            label="04 · INFRASTRUCTURE"
            accent={GOLD}
            body={<>
              Trained on <b>GT PACE-ICE</b> (Slurm · CUDA). Stack: <b>FastAPI · Supabase/Postgres · Cloudflare R2</b>.
            </>}
          />
          <div style={{
            padding: '12px 16px',
            background: `linear-gradient(90deg, ${CYAN}18, ${MINT}10)`,
            border: `1px solid ${CYAN}88`,
            boxShadow: `0 0 24px ${CYAN}33, inset 0 0 0 1px rgba(255,255,255,.04)`,
            display: 'flex', alignItems: 'flex-start', gap: 14,
          }}>
            <span style={{ font: '20px var(--rw-serif)', color: GOLD, flexShrink: 0 }}>🏆</span>
            <div style={{ font: '16px/1.5 var(--rw-sans)', color: '#fffaee' }}>
              <b style={{ color: CYAN, letterSpacing: '.08em', textTransform: 'uppercase', font: '700 12px "JetBrains Mono", monospace', display: 'block', marginBottom: 6 }}>In the field</b>
              An early version of the scoring helped a <b style={{ color: GOLD }}>USL Championship club</b> identify a striker it went on to sign.
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer: stat strip + walkthrough link ─────────────────── */}
      <div style={{
        position: 'relative',
        marginTop: 'auto',
        padding: '16px 32px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 16,
        borderTop: `1px solid ${CYAN}22`,
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', gap: 12, flexWrap: 'wrap',
          font: '700 15px "JetBrains Mono", monospace',
          letterSpacing: '.1em',
          textTransform: 'uppercase',
          color: TEXT_MED,
        }}>
          <Pill>Two-model CV</Pill>
          <Pill>PACE-ICE cluster</Pill>
          <Pill>CREATE-X</Pill>
          <Pill>UEFA B-licensed co-founder</Pill>
        </div>
        <a
          href="/demo/scoutpro"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            minHeight: 44, padding: '0 18px',
            background: `linear-gradient(180deg, ${MINT} 0%, ${CYAN} 100%)`,
            color: '#06141a',
            font: '700 13px var(--rw-sans)',
            letterSpacing: '.06em',
            textDecoration: 'none',
            border: `1px solid ${MINT}`,
            borderRadius: 4,
            boxShadow: `0 0 20px ${CYAN}66, 0 3px 0 #2a8a8a, inset 0 0 0 1px rgba(255,255,255,.4)`,
            transition: 'transform .12s ease, box-shadow .15s ease',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 0 30px ${CYAN}99, 0 5px 0 #2a8a8a, inset 0 0 0 1px rgba(255,255,255,.5)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = `0 0 20px ${CYAN}66, 0 3px 0 #2a8a8a, inset 0 0 0 1px rgba(255,255,255,.4)`;
          }}
        >
          <span>Try the walkthrough</span>
          <span style={{ font: '15px var(--rw-serif)' }}>→</span>
        </a>
      </div>
    </div>
  );
}

// ── Subcomponents ────────────────────────────────────────────────────

function CreateXBadge() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 13,
      padding: '12px 18px',
      background: 'rgba(245,217,122,.08)',
      border: `1px solid ${GOLD}88`,
      boxShadow: `0 0 16px ${GOLD}3a, inset 0 0 0 1px rgba(255,255,255,.04)`,
      flexShrink: 0,
      maxWidth: 280,
    }}>
      <img
        src={panelImages.updt.createX}
        alt="CREATE-X Georgia Tech logo"
        style={{ height: 50, width: 'auto', display: 'block', filter: 'drop-shadow(0 0 6px rgba(245,217,122,.3))' }}
      />
      <div>
        <div style={{ font: '700 13px "JetBrains Mono", monospace', letterSpacing: '.16em', color: GOLD, textTransform: 'uppercase' }}>CREATE-X</div>
        <div style={{ font: '11.5px "JetBrains Mono", monospace', letterSpacing: '.1em', color: TEXT_DIM, marginTop: 3 }}>Georgia Tech</div>
      </div>
    </div>
  );
}

function Quadrant({ label, accent, body }: { label: string; accent: string; body: ReactNode }) {
  return (
    <div style={{
      padding: '14px 16px',
      background: `linear-gradient(135deg, ${accent}12, transparent 70%)`,
      border: `1px solid ${accent}55`,
      boxShadow: `inset 0 0 0 1px rgba(255,255,255,.03), 0 0 16px ${accent}1a`,
      position: 'relative',
    }}>
      {/* Corner ticks */}
      <span style={{ position: 'absolute', top: -1, left: -1, width: 8, height: 8, borderTop: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` }}/>
      <span style={{ position: 'absolute', top: -1, right: -1, width: 8, height: 8, borderTop: `2px solid ${accent}`, borderRight: `2px solid ${accent}` }}/>
      <span style={{ position: 'absolute', bottom: -1, left: -1, width: 8, height: 8, borderBottom: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` }}/>
      <span style={{ position: 'absolute', bottom: -1, right: -1, width: 8, height: 8, borderBottom: `2px solid ${accent}`, borderRight: `2px solid ${accent}` }}/>

      <div style={{ font: '700 12px "JetBrains Mono", monospace', letterSpacing: '.16em', color: accent, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ font: '16px/1.5 var(--rw-sans)', color: '#fffaee', opacity: 0.92 }}>
        {body}
      </div>
    </div>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span style={{
      padding: '11px 18px',
      border: `1px solid ${MINT}88`,
      background: `linear-gradient(180deg, ${MINT}1f, ${MINT}0a)`,
      color: '#eafef5',
      borderRadius: 4,
      boxShadow: `0 0 16px ${MINT}2e, inset 0 0 0 1px rgba(255,255,255,.05)`,
    }}>
      {children}
    </span>
  );
}

function HoloFrame({ children, magenta }: { children: ReactNode; magenta?: boolean }) {
  const c = magenta ? MAGENTA : CYAN;
  return (
    <div style={{
      padding: 10,
      background: `linear-gradient(135deg, rgba(${magenta ? '224,126,195' : '111,213,224'},.06), transparent 70%)`,
      border: `1px solid ${c}66`,
      boxShadow: `0 0 20px ${c}22, inset 0 0 0 1px rgba(255,255,255,.04)`,
      display: 'flex', flexDirection: 'column', gap: 6,
      position: 'relative',
    }}>
      <span style={{ position: 'absolute', top: -1, left: -1, width: 10, height: 10, borderTop: `2px solid ${c}`, borderLeft: `2px solid ${c}` }}/>
      <span style={{ position: 'absolute', top: -1, right: -1, width: 10, height: 10, borderTop: `2px solid ${c}`, borderRight: `2px solid ${c}` }}/>
      <span style={{ position: 'absolute', bottom: -1, left: -1, width: 10, height: 10, borderBottom: `2px solid ${c}`, borderLeft: `2px solid ${c}` }}/>
      <span style={{ position: 'absolute', bottom: -1, right: -1, width: 10, height: 10, borderBottom: `2px solid ${c}`, borderRight: `2px solid ${c}` }}/>
      {children}
    </div>
  );
}
