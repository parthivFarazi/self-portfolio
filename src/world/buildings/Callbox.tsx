import { Billboard, Text } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGame } from '@/state/gameStore';
import { AdditiveBlending, CanvasTexture, DoubleSide, type Mesh } from 'three';
import type { BuildingDef } from '@/data/buildings';

// The Callbox — an oversized public telephone booth alone in the north field.
//
// Same idiom as the Cartridge: a real object, scaled up, "placed" on the grass
// rather than built into it. The project it stands for was a phone number you
// called, so the booth is the whole pitch — you walk up to a thing you can
// obviously pick up and talk into.
//
// The glass is deliberately near-transparent so the lit interior reads from
// outside: a handset off its hook and a small illuminated card cycling the
// three pattern pages, which is the agent's actual page graph running as an
// idle animation.

const RED = '#b8443c';        // warm vermillion, not fire-engine
const RED_DARK = '#8e3029';
const RED_HI = '#d1655c';
const STONE = '#9a9086';
const GLASS = '#cfe6ea';
const BRASS = '#c9a24a';
const GLOW = '#ffd9a0';

// Everything below is authored at a nominal ~7.6u tall and then scaled by
// SCALE as a whole, so the booth's proportions and its interior stay locked
// together — only this one number changes the size. Finished height is
// 7.6 × SCALE ≈ 5.3u, about 3× the player, which reads as a landmark you
// could step into without towering over the hill.
const SCALE = 0.7;

// Booth proportions, pre-scale. Body sits on the plinth; crown + roof cap
// on top.
const W = 3;                  // footprint width/depth
const PLINTH_H = 0.35;
const BODY_TOP = 6.1;
const CROWN_TOP = 6.95;
const ROOF_TOP = 7.3;
const POST = 0.26;            // corner post cross-section
const FACE_W = W - POST * 2;  // glazed span between posts
const FACE_Y0 = PLINTH_H + 0.1;
const FACE_Y1 = BODY_TOP - 0.25;
const FACE_H = FACE_Y1 - FACE_Y0;

// The three pages of the Dialogflow CX flow, cycled on the interior card.
const PAGES = ['STRATEGY', 'COMPOSITE', 'OBSERVER'] as const;
const PAGE_SECONDS = 3.2;

/** Soft radial falloff used as the fake ground light pool. */
function makePoolTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 217, 160, 0.95)');
  g.addColorStop(0.25, 'rgba(255, 205, 140, 0.5)');
  g.addColorStop(0.55, 'rgba(255, 190, 120, 0.16)');
  g.addColorStop(1, 'rgba(255, 180, 110, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

function makeCardTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 72;
  return { canvas: c, tex: new CanvasTexture(c) };
}

function drawCard(ctx: CanvasRenderingContext2D, t: number) {
  const page = PAGES[Math.floor(t / PAGE_SECONDS) % PAGES.length];
  // Warm card stock, lit from the booth lamp above
  ctx.fillStyle = '#fdf3dc';
  ctx.fillRect(0, 0, 128, 72);
  ctx.fillStyle = 'rgba(184,68,60,.10)';
  ctx.fillRect(0, 0, 128, 14);

  // "ON CALL" + blinking indicator
  ctx.fillStyle = '#8e3029';
  ctx.font = '700 8px ui-monospace, monospace';
  ctx.fillText('ON CALL', 20, 10);
  if (Math.sin(t * 4) > -0.3) {
    ctx.beginPath();
    ctx.arc(12, 7, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#c9483f';
    ctx.fill();
  }

  // Current page name — the thing that actually changes
  ctx.fillStyle = '#2e2118';
  ctx.font = '700 13px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(page, 64, 38);
  ctx.font = '8px ui-monospace, monospace';
  ctx.fillStyle = 'rgba(46,33,24,.55)';
  ctx.fillText('PATTERN PAGE', 64, 50);

  // Three page pips, current one filled — the flow graph in miniature
  const idx = PAGES.indexOf(page);
  for (let i = 0; i < 3; i++) {
    const x = 48 + i * 16;
    ctx.beginPath();
    ctx.arc(x, 62, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = i === idx ? '#b8443c' : 'rgba(46,33,24,.22)';
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

/** One glazed side: a near-transparent pane plus the glazing bars that make it
 *  read as a phone box rather than a vitrine. 3 columns x 5 rows. */
function GlazedFace({ z, rotY }: { z: number; rotY: number }) {
  const cy = (FACE_Y0 + FACE_Y1) / 2;
  const vBars = [-FACE_W / 6, FACE_W / 6];
  const hBars = [-2, -1, 0, 1, 2].map((i) => (i * FACE_H) / 5.6);
  return (
    <group rotation={[0, rotY, 0]}>
      <mesh position={[0, cy, z]}>
        <planeGeometry args={[FACE_W, FACE_H]} />
        <meshStandardMaterial
          color={GLASS}
          transparent
          opacity={0.16}
          roughness={0.08}
          metalness={0}
          depthWrite={false}
          // The two far panes present their back faces to the fixed isometric
          // camera; without this they cull away and the booth loses its depth.
          side={DoubleSide}
        />
      </mesh>
      {vBars.map((x) => (
        <mesh key={`v${x}`} position={[x, cy, z]}>
          <boxGeometry args={[0.07, FACE_H, 0.07]} />
          <meshStandardMaterial color={RED_DARK} roughness={0.55} />
        </mesh>
      ))}
      {hBars.map((y) => (
        <mesh key={`h${y}`} position={[0, cy + y, z]}>
          <boxGeometry args={[FACE_W, 0.06, 0.06]} />
          <meshStandardMaterial color={RED_DARK} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

export function Callbox({ def, liteWorld = false }: { def: BuildingDef; liteWorld?: boolean }) {
  const [px, , pz] = def.position;
  // Turned 32° so the door reads near-frontal under the fixed 45° isometric
  // yaw while still looking set down by hand rather than snapped to the grid.
  const turn = (32 * Math.PI) / 180;

  const card = useMemo(makeCardTexture, []);
  const pool = useMemo(makePoolTexture, []);
  const cardCtx = useMemo(() => card.canvas.getContext('2d'), [card]);
  const lampRef = useRef<Mesh>(null);
  const lastDraw = useRef(-1);

  useFrame(({ clock }) => {
    if (!cardCtx) return;
    const [px2, , pz2] = useGame.getState().playerPosition;
    const dist = Math.hypot(def.position[0] - px2, def.position[2] - pz2);
    // Nothing on the card is legible past ~45u, and the blink is the only
    // sub-second motion — 8fps is plenty and keeps the texture upload cheap.
    if (dist > 45) return;
    const t = clock.elapsedTime;
    if (t - lastDraw.current >= 0.125) {
      lastDraw.current = t;
      drawCard(cardCtx, t);
      card.tex.needsUpdate = true;
    }
    // Filament wobble on the ceiling lamp
    if (lampRef.current) {
      const mat = lampRef.current.material as { emissiveIntensity?: number };
      mat.emissiveIntensity = 0.6 + Math.sin(t * 2.3) * 0.06;
    }
  });

  return (
    <group position={[px, 0, pz]} rotation={[0, turn, 0]}>
      <group scale={SCALE}>
      {/* Contact shadow on the grass */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W + 1.4, W + 1.4]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Stone plinth — a step up into the booth */}
      <mesh castShadow receiveShadow position={[0, PLINTH_H / 2, 0]}>
        <boxGeometry args={[W + 0.4, PLINTH_H, W + 0.4]} />
        <meshStandardMaterial color={STONE} roughness={0.9} />
      </mesh>

      {/* Four corner posts */}
      {[
        [-1, -1], [1, -1], [-1, 1], [1, 1],
      ].map(([sx, sz]) => (
        <mesh
          key={`${sx}${sz}`}
          castShadow
          receiveShadow
          position={[(sx * (W - POST)) / 2, (PLINTH_H + BODY_TOP) / 2, (sz * (W - POST)) / 2]}
        >
          <boxGeometry args={[POST, BODY_TOP - PLINTH_H, POST]} />
          <meshStandardMaterial color={RED} roughness={0.5} />
        </mesh>
      ))}

      {/* Glazing on all four sides — the far panes read through the near ones,
          which is what sells it as a box you could step into. */}
      <GlazedFace z={W / 2 - 0.04} rotY={0} />
      <GlazedFace z={W / 2 - 0.04} rotY={Math.PI} />
      <GlazedFace z={W / 2 - 0.04} rotY={Math.PI / 2} />
      <GlazedFace z={W / 2 - 0.04} rotY={-Math.PI / 2} />

      {/* Door furniture on the +z face — brass handle and hinge stiles */}
      <mesh position={[FACE_W / 2 - 0.18, 3.0, W / 2 + 0.02]}>
        <boxGeometry args={[0.09, 0.44, 0.09]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[-FACE_W / 2 + 0.06, (FACE_Y0 + FACE_Y1) / 2, W / 2 + 0.01]}>
        <boxGeometry args={[0.05, FACE_H, 0.05]} />
        <meshStandardMaterial color={RED_HI} roughness={0.5} />
      </mesh>

      {/* ── Interior: phone unit, handset off the hook, lit card ─────────── */}
      <group position={[0, 0, -0.55]}>
        {/* Backboard */}
        <mesh position={[0, 3.5, 0]}>
          <boxGeometry args={[1.5, 1.9, 0.12]} />
          <meshStandardMaterial color="#3b2a22" roughness={0.75} />
        </mesh>
        {/* Coin box body */}
        <mesh position={[0, 3.05, 0.14]}>
          <boxGeometry args={[1.05, 0.85, 0.24]} />
          <meshStandardMaterial color="#22303a" roughness={0.55} metalness={0.25} />
        </mesh>
        {/* Dial face */}
        <mesh position={[0, 3.12, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 20]} />
          <meshStandardMaterial color={BRASS} roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Handset, hanging off the hook — the tell that a call is live */}
        <group position={[0.62, 2.72, 0.2]} rotation={[0, 0, 0.38]}>
          <mesh>
            <capsuleGeometry args={[0.1, 0.42, 4, 10]} />
            <meshStandardMaterial color="#1d1a1c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.15, 12, 10]} />
            <meshStandardMaterial color="#1d1a1c" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <sphereGeometry args={[0.15, 12, 10]} />
            <meshStandardMaterial color="#1d1a1c" roughness={0.6} />
          </mesh>
        </group>
        {/* Cord anchor */}
        <mesh position={[0.44, 2.9, 0.18]}>
          <boxGeometry args={[0.06, 0.06, 0.06]} />
          <meshStandardMaterial color="#1d1a1c" roughness={0.7} />
        </mesh>

        {/* The live card — cycles the three pattern pages */}
        <mesh position={[0, 4.05, 0.1]}>
          <planeGeometry args={[1.15, 0.65]} />
          <meshStandardMaterial
            map={card.tex}
            emissive="#fff4dd"
            emissiveMap={card.tex}
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Ceiling lamp — the warm spill that makes the booth read from far off */}
      <mesh ref={lampRef} position={[0, BODY_TOP - 0.32, 0]}>
        <boxGeometry args={[0.8, 0.09, 0.8]} />
        <meshStandardMaterial
          color="#fff2d4"
          emissive={GLOW}
          // Kept below the card's brightness: at 1.0+ the lamp clipped to flat
          // white through the glass and swallowed the handset and the card,
          // which are the two details worth seeing from outside.
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>
      {/* Ground light pool, faked with an additive radial decal rather than a
          real light. A pointLight here would be the 13th in the scene, and
          three.js compiles the light count into every lit material — so one
          more costs every fragment in the whole world an extra lighting
          iteration. This is one draw call, costs nothing to anything else, and
          gives direct art control over the pool's falloff. Same reasoning the
          Forge, Archive and Robot Workshop already follow. */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 8.5]} />
        <meshBasicMaterial
          map={pool}
          transparent
          opacity={0.26}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Warm bounce inside the booth — stands in for the wash the pointLight
          used to put on the interior surfaces. */}
      {liteWorld ? null : (
        <mesh position={[0, BODY_TOP - 0.34, 0]}>
          <boxGeometry args={[W - 0.5, 0.02, W - 0.5]} />
          <meshBasicMaterial color={GLOW} transparent opacity={0.14} depthWrite={false} toneMapped={false} />
        </mesh>
      )}

      {/* ── Crown band + TELEPHONE sign ──────────────────────────────────── */}
      <mesh castShadow position={[0, (BODY_TOP + CROWN_TOP) / 2, 0]}>
        <boxGeometry args={[W + 0.25, CROWN_TOP - BODY_TOP, W + 0.25]} />
        <meshStandardMaterial color={RED} roughness={0.5} />
      </mesh>
      {/* Lit sign inserts. Only the two camera-facing sides are ever visible
          under the fixed isometric yaw, so the other two are skipped. */}
      {[
        { rot: 0, z: (W + 0.25) / 2 + 0.01 },
        { rot: Math.PI / 2, z: (W + 0.25) / 2 + 0.01 },
      ].map(({ rot, z }) => (
        <group key={rot} rotation={[0, rot, 0]}>
          <mesh position={[0, (BODY_TOP + CROWN_TOP) / 2, z]}>
            <planeGeometry args={[W - 0.3, 0.5]} />
            <meshStandardMaterial
              color="#fff6e2"
              emissive="#fff0cf"
              emissiveIntensity={0.5}
              toneMapped={false}
            />
          </mesh>
          <Text
            position={[0, (BODY_TOP + CROWN_TOP) / 2, z + 0.012]}
            fontSize={0.3}
            color={RED_DARK}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.12}
            sdfGlyphSize={64}
          >
            TELEPHONE
          </Text>
        </group>
      ))}

      {/* Roof cap + finial */}
      <mesh castShadow position={[0, (CROWN_TOP + ROOF_TOP) / 2, 0]}>
        <boxGeometry args={[W + 0.1, ROOF_TOP - CROWN_TOP, W + 0.1]} />
        <meshStandardMaterial color={RED_DARK} roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, ROOF_TOP + 0.14, 0]}>
        <sphereGeometry args={[0.17, 14, 12]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.65} />
      </mesh>
      </group>

      {/* Floating label — outside the scaled group so its type size matches
          every other building's rather than shrinking with the model. */}
      <Billboard position={[0, 6.5, 0]}>
        <Text
          fontSize={0.95}
          color="#2a2520"
          sdfGlyphSize={128}
          outlineWidth={0.06}
          outlineColor="#fffaee"
          anchorX="center"
          anchorY="middle"
        >
          {def.shortLabel}
        </Text>
      </Billboard>
    </group>
  );
}
