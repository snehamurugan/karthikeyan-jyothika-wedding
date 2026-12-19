import { useEffect, useState, type CSSProperties } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import sealUrl from '../assets/seal.webp';

const SEAL_VAR = { '--seal': `url(${sealUrl})` } as CSSProperties;
const SEAL_SHADOW =
  'drop-shadow(0 1px 1px rgba(20,6,2,.5)) drop-shadow(0 5px 6px rgba(20,6,2,.38)) drop-shadow(0 14px 14px rgba(20,6,2,.3))';

/** The supplied seal artwork with a slow gold glint passing across its surface. */
export function SealImage({ className = '' }: { className?: string }) {
  return (
    <div className={`relative ${className}`} style={SEAL_VAR}>
      <img src={sealUrl} alt="" width={360} height={358} draggable={false} className="block h-full w-full select-none object-contain" />
      <span aria-hidden="true" className="seal-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

const THICKNESS = 6; // px of metal between the two faces
const RIM_LAYERS = 7;

interface Props {
  state: 'intact' | 'turning' | 'gone';
  onClick?: () => void;
  disabled?: boolean;
}

/**
 * The KJ medallion. A tap turns it around its vertical axis until it is edge-on
 * (a thin gold rim of real thickness), then it lifts away and fades, leaving the
 * ribbon beneath for the scroll to release.
 */
export function WaxSeal({ state, onClick, disabled }: Props) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);

  const turn = useMotionValue(0); // degrees around Y
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const tiltX = useSpring(ty, { stiffness: 120, damping: 14 });
  const tiltY = useSpring(tx, { stiffness: 120, damping: 14 });

  // light moves across the faces as the medallion turns
  const faceLight = useTransform(turn, [0, 35, 90, 100], [1, 1.2, 0.62, 0.55]);
  const frontFilter = useTransform(faceLight, (v) => `brightness(${v})`);
  const fade = useTransform(turn, [0, 72, 100], [1, 1, 0]);
  const lift = useTransform(turn, [0, 60, 100], [0, 0, -26]);

  useEffect(() => {
    if (state === 'turning' && !reduce) {
      const c = animate(turn, 100, { duration: 1.5, ease: [0.45, 0, 0.2, 1] });
      return () => c.stop();
    }
    if (state === 'intact') turn.set(0);
    return undefined;
  }, [state, reduce, turn]);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set(((e.clientX - r.left) / r.width - 0.5) * 9);
    ty.set(-((e.clientY - r.top) / r.height - 0.5) * 9);
  };
  const rest = () => {
    setHover(false);
    setPressed(false);
    tx.set(0);
    ty.set(0);
  };

  const idle = state === 'intact' && !disabled;
  const body = idle && pressed ? { scale: 0.94, y: 1.5 } : idle && hover ? { scale: 1.045, y: -1.5 } : { scale: 1, y: 0 };
  const hidden = state === 'gone';

  return (
    <div className="relative h-[88px] w-[88px] sm:h-[96px] sm:w-[96px]" style={{ visibility: hidden ? 'hidden' : 'visible' }}>
      <motion.div
        className="absolute inset-0"
        animate={reduce && state === 'turning' ? { ...body, opacity: 0 } : { ...body, opacity: 1 }}
        transition={reduce ? { duration: 0.5 } : { type: 'spring', stiffness: 380, damping: 22 }}
        style={{ filter: SEAL_SHADOW }}
      >
        <div className="absolute inset-0" style={{ perspective: 520 }}>
          <motion.div
            className="absolute inset-0"
            style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ rotateY: turn, y: lift, opacity: fade, transformStyle: 'preserve-3d' }}
            >
              {/* metal rim: stacked discs give the medallion real thickness when edge-on */}
              {Array.from({ length: RIM_LAYERS }, (_, i) => {
                const z = -THICKNESS / 2 + (THICKNESS * (i + 1)) / (RIM_LAYERS + 1);
                return (
                  <img
                    key={i}
                    src={sealUrl}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none object-contain"
                    style={{ transform: `translateZ(${z}px)`, filter: 'brightness(0.72) saturate(1.15)' }}
                  />
                );
              })}
              {/* front face – the original artwork, unchanged */}
              <motion.div
                className="absolute inset-0"
                style={{ transform: `translateZ(${THICKNESS / 2}px)`, backfaceVisibility: 'hidden', filter: frontFilter }}
              >
                <SealImage className="h-full w-full" />
              </motion.div>
              {/* back face – plain struck gold */}
              <motion.div
                className="absolute inset-0"
                style={{ transform: `rotateY(180deg) translateZ(${THICKNESS / 2}px)`, backfaceVisibility: 'hidden', filter: frontFilter }}
              >
                <img src={sealUrl} alt="" aria-hidden="true" draggable={false} className="h-full w-full select-none object-contain" style={{ filter: 'brightness(0.8) saturate(0.9)' }} />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {state === 'intact' && (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label="Touch the seal to open your invitation"
          className="absolute inset-0 rounded-full focus-visible:outline-offset-6"
          style={{ touchAction: 'manipulation' }}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
          onPointerMove={onMove}
          onPointerLeave={rest}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={rest}
          onBlur={rest}
        />
      )}
    </div>
  );
}
