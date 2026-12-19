import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const COLORS = ['#FFFBF0', '#FBF1DC', '#F6DDD3', '#FFF7E6', '#F1D3A0'];

interface Petal {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  spin: number;
  color: string;
}

function makePetals(seed: number, count: number): Petal[] {
  return Array.from({ length: count }, (_, i) => ({
    id: seed * 1000 + i,
    left: Math.random() * 100,
    size: 11 + Math.random() * 11,
    delay: Math.random() * 2.6,
    duration: 6.5 + Math.random() * 4,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 360),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }));
}

function PetalShape({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 20 28" aria-hidden="true">
      <path
        d="M10 1 C17 8 18 18 10 27 C2 18 3 8 10 1Z"
        fill={color}
        stroke="#B7A27B"
        strokeOpacity="0.55"
        strokeWidth="0.8"
      />
      <path d="M10 5 V22" stroke="#B7A27B" strokeOpacity="0.3" strokeWidth="0.6" />
    </svg>
  );
}

/**
 * A gentle fall of jasmine petals. Increase `burstKey` to trigger a shower.
 * Renders nothing for visitors who prefer reduced motion.
 */
export function PetalShower({ burstKey }: { burstKey: number }) {
  const reduce = useReducedMotion();
  const [batches, setBatches] = useState<{ key: number; petals: Petal[] }[]>([]);

  useEffect(() => {
    if (reduce || burstKey === 0) return;
    const count = window.innerWidth < 640 ? 11 : 16;
    setBatches((b) => [...b, { key: burstKey, petals: makePetals(burstKey, count) }]);
    const t = window.setTimeout(() => setBatches((b) => b.filter((x) => x.key !== burstKey)), 14000);
    return () => window.clearTimeout(t);
  }, [burstKey, reduce]);

  if (reduce) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {batches.flatMap((b) =>
        b.petals.map((p) => (
          <motion.div
            key={p.id}
            className="absolute top-0 drop-shadow-[0_2px_3px_rgba(40,10,10,0.35)]"
            style={{ left: `${p.left}%` }}
            initial={{ y: '-8vh', x: 0, rotate: 0, opacity: 0 }}
            animate={{
              y: '108vh',
              x: [0, p.drift * 0.6, p.drift],
              rotate: p.spin,
              opacity: [0, 1, 1, 0.9, 0],
            }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn', times: undefined }}
          >
            <PetalShape size={p.size} color={p.color} />
          </motion.div>
        )),
      )}
    </div>
  );
}

/** A few slow, looping petals for the finale. Mounted only while the section is visible. */
export function AmbientPetals({ active, slow = 1 }: { active: boolean; slow?: number }) {
  const reduce = useReducedMotion();
  const petals = useMemo(() => makePetals(777, 5), []);
  if (reduce || !active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p) => (
        <motion.div
          key={p.id}
          className="absolute top-0"
          style={{ left: `${p.left}%` }}
          initial={{ y: -30, opacity: 0 }}
          animate={{
            y: ['-5%', '105%'],
            x: [0, p.drift * 0.5, p.drift * 0.2],
            rotate: p.spin,
            opacity: [0, 0.95, 0.95, 0],
          }}
          transition={{
            duration: (p.duration + 5) * slow,
            delay: p.delay * 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <PetalShape size={p.size * 0.9} color={p.color} />
        </motion.div>
      ))}
    </div>
  );
}
