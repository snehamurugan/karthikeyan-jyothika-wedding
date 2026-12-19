import { useMemo, type ComponentType } from 'react';
import { motion, type MotionValue } from 'motion/react';

/** motion.path with loose typing – motion's SVG typings reject `pathLength` targets. */
export const MotionPath = motion.path as unknown as ComponentType<Record<string, unknown>>;
export const draw = (n: number) => ({ pathLength: n });

export const GOLD = '#B08D57';
export const GOLD_DEEP = '#7A5A2C';

/** Animated ornamental divider: lines draw outward from a central lotus-diamond. */
export function Divider({
  className = '',
  tone = 'parchment',
  delay = 0,
}: {
  className?: string;
  tone?: 'parchment' | 'maroon';
  delay?: number;
}) {
  const stroke = tone === 'parchment' ? GOLD_DEEP : GOLD;
  const line = (d: string, extra = 0) => (
    <MotionPath
      d={d}
      stroke={stroke}
      strokeWidth={1}
      fill="none"
      strokeLinecap="round"
      initial={draw(0)}
      whileInView={draw(1)}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.3, delay: delay + extra, ease: [0.4, 0, 0.2, 1] }}
    />
  );
  return (
    <svg
      viewBox="0 0 280 26"
      className={`mx-auto block h-[26px] w-full max-w-[280px] ${className}`}
      aria-hidden="true"
    >
      {line('M118 13 H6')}
      {line('M162 13 H274')}
      {line('M118 13 C104 13 100 6 88 6', 0.2)}
      {line('M162 13 C176 13 180 6 192 6', 0.2)}
      <motion.g
        initial={{ opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: delay + 0.3 }}
        style={{ transformOrigin: '140px 13px', transformBox: 'view-box' }}
      >
        <path d="M140 2 L150 13 L140 24 L130 13Z" fill="none" stroke={stroke} strokeWidth={1} />
        <path d="M140 7 L145 13 L140 19 L135 13Z" fill={stroke} opacity={0.85} />
        <circle cx="122" cy="13" r="1.8" fill={stroke} />
        <circle cx="158" cy="13" r="1.8" fill={stroke} />
      </motion.g>
    </svg>
  );
}

/** Corner flourish for the parchment border. Place with CSS rotation for each corner. */
export function CornerOrnament({ className = '', color = GOLD_DEEP }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 70 70" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.1">
      <path d="M2 68 V26 C2 12 12 2 26 2 H68" />
      <path d="M9 68 V30 C9 18 18 9 30 9 H68" opacity="0.6" />
      <path d="M16 16 C24 16 28 22 28 28 C28 34 22 36 19 33 C16 30 18 26 22 27" />
      <circle cx="16" cy="16" r="2.4" fill={color} stroke="none" />
      <circle cx="45" cy="5.5" r="1.4" fill={color} stroke="none" />
      <circle cx="5.5" cy="45" r="1.4" fill={color} stroke="none" />
      <circle cx="58" cy="5.5" r="1.1" fill={color} stroke="none" />
      <circle cx="5.5" cy="58" r="1.1" fill={color} stroke="none" />
    </svg>
  );
}

/** A single jasmine blossom. */
export function Jasmine({ size = 30, rotate = 0, className = '' }: { size?: number; rotate?: number; className?: string }) {
  return (
    <svg
      viewBox="-20 -20 40 40"
      width={size}
      height={size}
      className={className}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="jp" cx="50%" cy="80%" r="80%">
          <stop offset="0" stopColor="#FFFDF6" />
          <stop offset="1" stopColor="#F3E8CF" />
        </radialGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx="0"
          cy="-9.5"
          rx="4.8"
          ry="9.5"
          transform={`rotate(${i * 72})`}
          fill="url(#jp)"
          stroke="#B7A27B"
          strokeWidth="0.55"
        />
      ))}
      <circle r="2.6" fill="#D6B45E" />
      <circle r="1" fill="#A67C2E" />
    </svg>
  );
}

/** Small deterministic PRNG so each garland is irregular but never changes between renders. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEAF_COLORS = ['#5f6a40', '#6b7449', '#7a8452', '#566038'];

interface Bloom {
  x: number;
  y: number;
  scale: number;
  rot: number;
  bud: boolean;
}

/**
 * A hand-strung jasmine garland: blossoms vary in size, spacing and angle, with
 * unopened buds, uneven leaves and the odd blossom hanging below the thread.
 * `seed` gives each garland on the page its own arrangement.
 */
export function JasmineGarland({
  count = 11,
  className = '',
  seed = 1,
  x,
  y,
}: {
  count?: number;
  className?: string;
  seed?: number;
  x?: MotionValue<number>;
  y?: MotionValue<number>;
}) {
  const W = 400;
  const P0 = [0, 10];
  const P1 = [200, 58];
  const P2 = [400, 10];
  const pt = (t: number) => ({
    x: (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
    y: (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
  });

  const { leaves, blooms } = useMemo(() => {
    const r = rng(seed * 9973);
    const leaves = Array.from({ length: Math.round(count * 1.8) }, () => {
      const p = pt(0.01 + r() * 0.98);
      return {
        x: p.x,
        y: p.y + 2,
        rx: 2 + r() * 1.8,
        ry: 5 + r() * 5,
        rot: (r() > 0.5 ? 1 : -1) * (18 + r() * 50),
        fill: LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)],
        o: 0.7 + r() * 0.25,
      };
    });
    const blooms: Bloom[] = [];
    for (let i = 0; i < count; i++) {
      const t = Math.min(0.985, Math.max(0.015, (i + 0.5 + (r() - 0.5) * 0.85) / count));
      const p = pt(t);
      const bud = r() < 0.2;
      const big = r() < 0.28;
      blooms.push({
        x: p.x + (r() - 0.5) * 3,
        y: p.y + 2 + (r() - 0.35) * 7,
        scale: bud ? 0.3 + r() * 0.1 : big ? 0.58 + r() * 0.1 : 0.34 + r() * 0.16,
        rot: r() * 360,
        bud,
      });
      if (!bud && r() < 0.3) {
        blooms.push({
          x: p.x + (r() > 0.5 ? 1 : -1) * (6 + r() * 5),
          y: p.y + 6 + r() * 6,
          scale: 0.26 + r() * 0.1,
          rot: r() * 360,
          bud: r() < 0.4,
        });
      }
    }
    return { leaves, blooms };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, seed]);

  return (
    <motion.div className={className} style={{ x, y }} aria-hidden="true">
      <svg viewBox={`0 -6 ${W} 96`} className="block w-full overflow-visible">
        <path d={`M${P0} Q${P1} ${P2}`} stroke="#7d6a3f" strokeWidth="1.1" fill="none" />
        {/* a second, finer strand of gold beads makes the swag feel like a woven mala */}
        <path d={`M${P0} Q200 74 ${P2}`} stroke="#b08d57" strokeWidth="0.8" fill="none" strokeDasharray="0.1 5.2" strokeLinecap="round" />
        {/* hanging strands finished with a jasmine bud and a tiny gold bell */}
        {[
          { t: 0.2, len: 30 },
          { t: 0.34, len: 18 },
          { t: 0.66, len: 18 },
          { t: 0.8, len: 30 },
        ].map((d, i) => {
          const p = pt(d.t);
          return (
            <g key={`tassel${i}`} transform={`translate(${p.x.toFixed(1)} ${(p.y + 3).toFixed(1)})`}>
              <path d={`M0 0 V${d.len}`} stroke="#9a7c46" strokeWidth="0.7" />
              <circle cy={d.len * 0.45} r="1.5" fill="#D6B45E" />
              <ellipse cy={d.len + 5} rx="2.6" ry="6" fill="#FFFBF0" stroke="#B7A27B" strokeWidth="0.7" />
              <circle cy={d.len + 11.5} r="1.6" fill="#D6B45E" />
            </g>
          );
        })}
        {leaves.map((l, i) => (
          <ellipse
            key={`l${i}`}
            cx={l.x}
            cy={l.y}
            rx={l.rx}
            ry={l.ry}
            fill={l.fill}
            opacity={l.o}
            transform={`rotate(${l.rot} ${l.x} ${l.y})`}
          />
        ))}
        {blooms.map((f, idx) => (
          <motion.g
            key={idx}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 + idx * 0.05 }}
          >
            <g transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) scale(${f.scale.toFixed(2)}) rotate(${f.rot.toFixed(0)})`}>
              {f.bud ? (
                <>
                  <ellipse cx="0" cy="-8" rx="3.6" ry="10" fill="#F7EEDA" stroke="#B7A27B" strokeWidth="0.8" />
                  <path d="M0 -17 V-3" stroke="#B7A27B" strokeWidth="0.5" opacity="0.6" />
                  <circle cy="1" r="2" fill="#7d8452" />
                </>
              ) : (
                <>
                  {[0, 1, 2, 3, 4].map((k) => (
                    <ellipse
                      key={k}
                      cx="0"
                      cy="-9.5"
                      rx="4.8"
                      ry="9.5"
                      transform={`rotate(${k * 72})`}
                      fill="#FFFBF0"
                      stroke="#B7A27B"
                      strokeWidth="0.8"
                    />
                  ))}
                  <circle r="2.8" fill="#D6B45E" />
                </>
              )}
            </g>
          </motion.g>
        ))}
      </svg>
    </motion.div>
  );
}

/** Tiered South Indian gopuram: fine linework, shrinking storeys, a barrel-vault crown and kalasam finials. */
export function Gopuram({ className = '', color = GOLD_DEEP }: { className?: string; color?: string }) {
  const cx = 60;
  const tiers = Array.from({ length: 5 }, (_, i) => ({
    i,
    top: 73 - i * 12.5,
    bottom: 84 - i * 12.5,
    hw: 42 - i * 6.5,
  }));
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round">
      {/* plinth */}
      <path d="M8 91 H112" strokeWidth="1" />
      <path d="M12 91 V87 H108 V91 M15 87 V84.5 H105 V87" />
      {tiers.map((t) => (
        <g key={t.i}>
          <path d={`M${cx - t.hw} ${t.bottom} V${t.top} H${cx + t.hw} V${t.bottom}`} fill={color} fillOpacity="0.07" />
          {/* projecting roof ledge with a dentil edge */}
          <path d={`M${cx - t.hw - 3.5} ${t.top} H${cx + t.hw + 3.5}`} strokeWidth="1" />
          <path
            d={`M${cx - t.hw - 3.5} ${t.top} v1.6 M${cx + t.hw + 3.5} ${t.top} v1.6`}
            strokeWidth="0.9"
          />
          {/* pilasters */}
          <path d={`M${cx - t.hw + 3} ${t.top} V${t.bottom} M${cx + t.hw - 3} ${t.top} V${t.bottom}`} opacity="0.55" />
          {/* shrine niches */}
          {(t.i === 0 ? [-2, -1, 1, 2] : [-2, -1, 0, 1, 2]).map((k) => {
            const x = cx + k * (t.hw / 2.6);
            return <path key={k} d={`M${x - 2} ${t.bottom - 1.5} V${t.bottom - 5} C${x - 2} ${t.bottom - 8} ${x + 2} ${t.bottom - 8} ${x + 2} ${t.bottom - 5} V${t.bottom - 1.5}`} opacity="0.85" />;
          })}
          {/* corner kalasams on the ledge */}
          <ellipse cx={cx - t.hw - 3.5} cy={t.top - 1.6} rx="0.9" ry="1.5" fill={color} stroke="none" />
          <ellipse cx={cx + t.hw + 3.5} cy={t.top - 1.6} rx="0.9" ry="1.5" fill={color} stroke="none" />
        </g>
      ))}
      {/* entrance */}
      <path d={`M${cx - 5} 84.5 V77 C${cx - 5} 72 ${cx + 5} 72 ${cx + 5} 77 V84.5`} strokeWidth="0.9" />
      <path d={`M${cx - 2.6} 84.5 V78 C${cx - 2.6} 75.6 ${cx + 2.6} 75.6 ${cx + 2.6} 78 V84.5`} opacity="0.6" />
      {/* barrel-vault crown */}
      <path d={`M${cx - 15} 23 C${cx - 15} 11 ${cx + 15} 11 ${cx + 15} 23`} strokeWidth="0.9" />
      <path d={`M${cx - 10} 22.5 C${cx - 10} 14.5 ${cx + 10} 14.5 ${cx + 10} 22.5`} opacity="0.55" />
      <ellipse cx={cx - 15} cy="21.5" rx="1.1" ry="1.8" fill={color} stroke="none" />
      <ellipse cx={cx + 15} cy="21.5" rx="1.1" ry="1.8" fill={color} stroke="none" />
      {/* kalasam stack */}
      <path d={`M${cx} 14 V9`} />
      <ellipse cx={cx} cy="11.5" rx="2.2" ry="2.8" fill={color} stroke="none" />
      <ellipse cx={cx} cy="6.8" rx="1.4" ry="2" fill={color} stroke="none" />
      <path d={`M${cx} 4.8 V2.2`} strokeWidth="0.9" />
    </svg>
  );
}

/** Quarter fan of lotus petals – drawn in the corners of the maroon backdrop. */
export function CornerFan({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 9 }, (_, i) => 5 + i * 10);
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden="true" fill="none" stroke={GOLD} strokeWidth="1">
      {petals.map((a) => (
        <path
          key={a}
          transform={`rotate(${a} 0 0)`}
          d="M0 0 C10 40 12 85 0 150 C-12 85 -10 40 0 0Z"
          transform-origin="0 0"
          opacity={0.7}
        />
      ))}
      {[48, 74, 160, 176, 200].map((r, i) => (
        <path key={r} d={`M${r} 0 A${r} ${r} 0 0 1 0 ${r}`} opacity={i === 2 ? 0.8 : 0.55} strokeDasharray={r === 176 ? '1 5' : undefined} />
      ))}
      <circle cx="0" cy="0" r="6" fill={GOLD} opacity="0.7" />
    </svg>
  );
}
