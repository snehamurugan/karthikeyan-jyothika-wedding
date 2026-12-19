import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { WaxSeal } from './WaxSeal';
import { lockScroll, scrollToTop } from '../lib/smoothScroll';

export type Phase = 'closed' | 'opening' | 'open' | 'closing';

const PhaseContext = createContext<Phase>('closed');
/** Lets content inside the parchment time its reveal to the unrolling. */
export const usePhase = () => useContext(PhaseContext);

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const ROLL_H = 54;
const ROD_GOLD =
  'linear-gradient(180deg,#5b4220 0%,#b8975a 22%,#f1deaa 44%,#c3a15f 62%,#8a6a36 82%,#4f391b 100%)';

/** One end of the scroll: a rolled cylinder of paper on a carved gold rod with finials. */
function Roll({ side }: { side: 'top' | 'bottom' }) {
  const finial = (pos: 'left' | 'right') => (
    <span
      aria-hidden="true"
      className={`absolute top-1/2 h-[24px] w-[24px] -translate-y-1/2 rounded-full ${pos === 'left' ? '-left-[26px]' : '-right-[26px]'}`}
      style={{
        background:
          'radial-gradient(circle at 36% 30%, #fbefc6 0%, #d3b06c 34%, #9a773a 68%, #5b4220 100%)',
        boxShadow: '0 2px 5px rgba(0,0,0,.55), inset 0 0 0 2px rgba(86,60,24,.55), inset 0 0 0 4px rgba(240,220,160,.35)',
      }}
    >
      <span className="absolute inset-[7px] rounded-full" style={{ background: 'radial-gradient(circle at 40% 35%, #f6e4b0, #8f6c32)' }} />
    </span>
  );
  const cap = (pos: 'left' | 'right') => (
    <span
      aria-hidden="true"
      className={`absolute top-0 h-full w-[18px] rounded-[50%] ${pos === 'left' ? '-left-[8px]' : '-right-[8px]'}`}
      style={{
        background:
          'repeating-radial-gradient(circle at 50% 50%, #7c5d30 0 1.4px, #e6d3a2 1.4px 3.8px)',
        boxShadow: '0 0 6px rgba(60,35,10,.5)',
      }}
    />
  );
  return (
    <div
      className="relative z-10 shrink-0"
      style={{ height: ROLL_H, filter: `drop-shadow(0 ${side === 'top' ? 10 : -4}px 10px rgba(20,4,8,.5))` }}
    >
      <div
        aria-hidden="true"
        className="absolute -left-[16px] -right-[16px] top-1/2 h-[12px] -translate-y-1/2 rounded-full"
        style={{ background: ROD_GOLD, boxShadow: '0 1px 3px rgba(0,0,0,.5)' }}
      />
      {finial('left')}
      {finial('right')}
      <div className="roll relative h-full rounded-[8px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[8px]"
          style={{ background: 'linear-gradient(90deg, rgba(60,35,10,.35), transparent 7%, transparent 93%, rgba(60,35,10,.35))' }}
        />
      </div>
      {cap('left')}
      {cap('right')}
    </div>
  );
}

function SilkRibbon({ gold = false }: { gold?: boolean }) {
  const silk = gold
    ? 'linear-gradient(90deg,#6b4e22 0%,#b8975a 28%,#f1deaa 50%,#b8975a 72%,#6b4e22 100%)'
    : 'linear-gradient(90deg,#3c0a14 0%,#7c1a2d 30%,#9a2a3f 50%,#7c1a2d 70%,#3c0a14 100%)';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[-3px] z-20 flex justify-center">
    <motion.div
      className="relative"
      initial={gold ? { opacity: 0, scaleY: 0.15 } : false}
      animate={{ opacity: 1, scaleY: 1, transition: { duration: 0.8, ease: [0.3, 0.7, 0.3, 1] } }}
      exit={{ opacity: 0, scaleY: 0.2, transition: { duration: 0.45 } }}
      style={{ transformOrigin: '50% 0' }}
    >
      <div className="relative h-[114px] w-[34px]" style={{ background: silk, boxShadow: '0 3px 8px rgba(0,0,0,.55)' }}>
        <span className={`absolute inset-y-0 left-[3px] w-px ${gold ? 'bg-[#5b4220]/60' : 'bg-gold/70'}`} />
        <span className={`absolute inset-y-0 right-[3px] w-px ${gold ? 'bg-[#5b4220]/60' : 'bg-gold/70'}`} />
      </div>
      {[-1, 1].map((d) => (
        <motion.div
          key={d}
          className="absolute left-1/2 top-[108px] h-[44px] w-[22px] -ml-[11px]"
          style={{
            background: silk,
            clipPath: 'polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)',
            transformOrigin: '50% 0',
            rotate: d * 7,
            x: d * 8,
            boxShadow: '0 3px 6px rgba(0,0,0,.5)',
          }}
          initial={gold ? { y: -26, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.7, delay: 0.35, ease: 'easeOut' } }}
          exit={{ y: 40, opacity: 0, rotate: d * 28, transition: { duration: 0.8, ease: 'easeIn' } }}
        />
      ))}
    </motion.div>
    </div>
  );
}

interface Props {
  phase: Phase;
  onPhaseChange: (p: Phase) => void;
  onOpened?: () => void;
  /** Fired the moment the seal has broken – the page layout starts to open from here. */
  onUnsealed?: () => void;
  /** True while the closing screen is showing – the closed scroll wears its gold ribbon. */
  finale?: boolean;
  children: ReactNode;
}

/**
 * The signature piece. A parchment sheet is clipped between two rolls; the sheet's
 * height is a motion value, so the lower roll rides the sheet's bottom edge exactly
 * as it grows – the two always stay physically attached.
 *
 *   closed  → sheet height 0, rolls touch (reads as one fat scroll), ribbon + seal
 *   opening → seal turns → sheet springs open to a "reveal" height (announcement
 *             visible) → pauses → continues unrolling down to its full length
 *   open    → height: auto (stays correct on resize / font load)
 *   closing → scrolls to top, rolls the sheet back up and re-seals
 */
export function RoyalScroll({ phase, onPhaseChange, onOpened, onUnsealed, finale = false, children }: Props) {
  const reduce = useReducedMotion();
  const h = useMotionValue(0);
  const [auto, setAuto] = useState(false);
  const [seal, setSeal] = useState<'intact' | 'turning' | 'gone'>('intact');
  const [reveal, setReveal] = useState(520);
  const [ribbonOn, setRibbonOn] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const wh = useMotionValue<number | string>('auto');
  const outerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const cb = useRef({ onPhaseChange, onOpened, onUnsealed });
  cb.current = { onPhaseChange, onOpened, onUnsealed };

  useEffect(() => {
    const calc = () => setReveal(Math.round(Math.min(Math.max(window.innerHeight - 300, 470), 680)));
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  // Hidden from assistive tech and the tab order until it has been opened.
  useEffect(() => {
    const el = sheetRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = phase === 'closed' || phase === 'closing';
  }, [phase]);

  // ── Opening ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'opening') return;
    let cancelled = false;
    const controls: { stop: () => void }[] = [];
    const root = document.documentElement;

    const run = async () => {
      setAuto(false);
      setRibbonOn(false);
      setRevealing(false);
      h.set(0);
      root.style.overflow = 'hidden';
      lockScroll(true);
      scrollToTop(false);

      if (!reduce) {
        // the medallion turns edge-on and lifts away, revealing the ribbon beneath (see WaxSeal)
        setSeal('turning');
        await sleep(1500);
        if (cancelled) return;
      }
      setSeal('gone');
      cb.current.onUnsealed?.();

      if (reduce) {
        h.set(innerRef.current?.scrollHeight ?? 0);
      } else {
        await sleep(250);
        if (cancelled) return;
        // Stage 1 – the parchment springs open, upper rod lifts clear, lower rod follows.
        const c1 = animate(h, reveal, { type: 'spring', stiffness: 42, damping: 13, mass: 1 });
        controls.push(c1);
        await c1;
        if (cancelled) return;
        await sleep(250);
        if (cancelled) return;
        // Stage 2 – the rest of the scroll unrolls beneath.
        const full = innerRef.current?.scrollHeight ?? reveal;
        const c2 = animate(h, full, { duration: 1.1, ease: [0.45, 0.05, 0.2, 1] });
        controls.push(c2);
        await c2;
        if (cancelled) return;
      }
      setAuto(true);
      root.style.overflow = '';
      lockScroll(false);
      cb.current.onPhaseChange('open');
      cb.current.onOpened?.();
      sheetRef.current?.focus({ preventScroll: true });
    };
    void run();

    return () => {
      cancelled = true;
      controls.forEach((c) => c.stop());
      root.style.overflow = '';
      lockScroll(false);
    };
  }, [phase, reduce, reveal, h]);

  // ── Closing ───────────────────────────────────────────────────────────
  // fade the page → both rods roll inward to meet at the centre → gold ribbon ties
  // → the KJ medallion appears → the closed scroll glides up into the closing screen.
  useEffect(() => {
    if (phase !== 'closing') return;
    let cancelled = false;
    const controls: { stop: () => void }[] = [];
    const root = document.documentElement;
    let unfollow = () => {};

    const run = async () => {
      const H0 = outerRef.current?.offsetHeight ?? 0;
      // the two rods meet at the middle of a viewport-sized stage, not the middle of the long page
      const stage = Math.min(H0, Math.round(window.innerHeight * 0.6));
      wh.set(H0);
      h.set(sheetRef.current?.offsetHeight ?? 0);
      const follow = h.on('change', (v) => wh.set(Math.max(v + ROLL_H * 2, stage)));
      unfollow = follow;
      setAuto(false);
      scrollToTop(!reduce);
      await sleep(reduce ? 0 : 750);
      if (cancelled) return;
      root.style.overflow = 'hidden';
      lockScroll(true);

      const roll = animate(h, 0, { duration: reduce ? 0.01 : 1.25, ease: [0.62, 0, 0.25, 1] });
      controls.push(roll);
      if (!reduce) window.setTimeout(() => !cancelled && setRibbonOn(true), 800);
      else setRibbonOn(true);
      await roll;
      unfollow();
      if (cancelled) return;

      setRevealing(true);
      setSeal('intact');
      const glide = animate(wh, ROLL_H * 2, { duration: reduce ? 0.01 : 0.85, ease: [0.45, 0.05, 0.2, 1] });
      controls.push(glide);
      await glide;
      if (cancelled) return;
      wh.set('auto');
      root.style.overflow = '';
      lockScroll(false);
      cb.current.onPhaseChange('closed');
    };
    void run();

    return () => {
      cancelled = true;
      unfollow();
      controls.forEach((c) => c.stop());
      wh.set('auto');
      root.style.overflow = '';
      lockScroll(false);
    };
  }, [phase, reduce, h, wh]);

  const sealed = seal !== 'gone';
  const closing = phase === 'closing';
  const hideSeal = closing && seal !== 'intact';
  const goldRibbon = closing || finale;

  return (
    <PhaseContext.Provider value={phase}>
      <motion.div
        ref={outerRef}
        className="relative mx-auto flex w-[min(82vw,540px)] flex-col justify-center"
        style={{ '--reveal': `${reveal}px`, height: wh, perspective: 1100, pointerEvents: closing ? 'none' : undefined } as never}
      >
        <motion.div
          className="relative shrink-0"
          style={{ transformPerspective: 1100 }}
          initial={false}
          animate={closing ? { rotateX: [0, -7, 0], scale: [1, 0.965, 1] } : { rotateX: 0, scale: 1 }}
          transition={closing ? { duration: 1.5, delay: 0.7, times: [0, 0.5, 1], ease: 'easeInOut' } : { duration: 0 }}
        >
        <Roll side="top" />

        <motion.div
          ref={sheetRef}
          role="region"
          aria-label="Wedding invitation"
          aria-hidden={phase === 'closed'}
          tabIndex={-1}
          className="relative z-0 shrink-0 overflow-hidden outline-none"
          style={{
            height: auto ? 'auto' : h,
            boxShadow:
              '0 2px 3px rgba(20,4,8,.35), 0 12px 22px -8px rgba(20,4,8,.45), 0 34px 60px -22px rgba(20,4,8,.55)',
          }}
        >
          <div ref={innerRef} className="parchment relative text-brown">
            {/* ornamental gold border: gilded double rule with a pearl-dotted band and floral corners */}
            <div aria-hidden="true" className="scroll-frame pointer-events-none absolute inset-[8px]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-[12.5px] border border-dotted border-[#8f6f3c]/55" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-[17px] border border-[#8f6f3c]/45" />
            <motion.div
              initial={false}
              animate={{ opacity: closing ? 0 : 1 }}
              transition={{ duration: closing ? 0.65 : 0, ease: 'easeInOut' }}
            >
              {children}
            </motion.div>
          </div>
          {/* shadows cast by the rolls onto the sheet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[26px]"
            style={{ background: 'linear-gradient(180deg, rgba(40,22,8,.5), rgba(40,22,8,0))' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[18px]"
            style={{ background: 'linear-gradient(90deg, rgba(60,36,12,.32), rgba(60,36,12,0))' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[18px]"
            style={{ background: 'linear-gradient(270deg, rgba(60,36,12,.32), rgba(60,36,12,0))' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[26px]"
            style={{ background: 'linear-gradient(0deg, rgba(40,22,8,.5), rgba(40,22,8,0))' }}
          />
        </motion.div>

        <Roll side="bottom" />

        <AnimatePresence>
          {(sealed || ribbonOn) && <SilkRibbon key={goldRibbon ? 'gold' : 'silk'} gold={goldRibbon} />}
        </AnimatePresence>
        <motion.div
          className="pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
          style={{ top: ROLL_H }}
          initial={false}
          animate={hideSeal ? { opacity: 0 } : revealing ? { opacity: 1, filter: ['brightness(2.2)', 'brightness(1)'] } : { opacity: 1 }}
          transition={{ duration: hideSeal ? 0 : 1, ease: 'easeOut' }}
        >
          <div className="pointer-events-auto">
            <WaxSeal
              state={seal}
              disabled={phase !== 'closed'}
              onClick={() => cb.current.onPhaseChange('opening')}
            />
          </div>
        </motion.div>
        </motion.div>
      </motion.div>
    </PhaseContext.Provider>
  );
}
