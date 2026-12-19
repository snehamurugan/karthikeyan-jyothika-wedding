import { motion } from 'motion/react';
import { weddingConfig } from '../config';
import { usePhase } from './RoyalScroll';
import { Divider, Gopuram, JasmineGarland } from './Ornaments';
import { usePointerParallax } from '../lib/hooks';

/**
 * The proclamation. Delays are timed to the unrolling: the sheet starts opening
 * ~1.1s after the click, so each line appears as the parchment reaches it.
 */
export function Announcement() {
  const phase = usePhase();
  const show = phase !== 'closed';
  const { x, y } = usePointerParallax(6);

  const line = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: show ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    transition: { duration: 1, delay: show ? delay : 0, ease: [0.22, 0.8, 0.3, 1] as const },
  });

  const name = (delay: number) => ({
    initial: { opacity: 0, scale: 0.95 },
    animate: show
      ? { opacity: 1, scale: 1 }
      : { opacity: 0, scale: 0.95 },
    transition: { duration: 1.7, delay: show ? delay : 0, ease: [0.22, 0.8, 0.3, 1] as const },
  });

  return (
    <section
      aria-label="Wedding announcement"
      className="relative flex flex-col items-center justify-center overflow-hidden px-6 pb-14 pt-9 text-center sm:px-10"
      style={{ minHeight: 'var(--reveal)' }}
    >
      <JasmineGarland seed={3} count={12} className="absolute inset-x-3 top-[14px]" x={x} y={y} />

      <motion.div {...line(1.7)} className="mt-10">
        <Gopuram className="mx-auto h-[64px] w-[80px]" />
      </motion.div>

      <motion.p
        {...line(2.0)}
        className="mt-3 font-serif text-[1rem] italic leading-snug tracking-[0.02em] text-brown/90 sm:text-[1.12rem]"
      >
        With the blessings of our families
      </motion.p>

      <motion.h2
        {...name(2.6)}
        className="gold-text shimmer mt-7 px-4 py-2 font-script text-[clamp(2.7rem,13vw,4.6rem)] font-normal leading-[1.2]"
      >
        {weddingConfig.groom}
      </motion.h2>

      <motion.div {...line(3.3)} className="my-4 flex w-full items-center justify-center gap-3">
        <span className="h-px w-8 bg-gold-deep/60 sm:w-14" />
        <span className="font-display text-[0.8rem] tracking-[0.5em] text-gold-deep sm:text-[0.95rem]">WEDS</span>
        <span className="h-px w-8 bg-gold-deep/60 sm:w-14" />
      </motion.div>

      <motion.h2
        {...name(3.6)}
        className="gold-text shimmer px-4 py-2 font-script text-[clamp(2.7rem,13vw,4.6rem)] font-normal leading-[1.2]"
      >
        {weddingConfig.bride}
      </motion.h2>

      <motion.div {...line(4.4)} className="mt-10 w-full">
        <Divider delay={0} />
      </motion.div>

      <motion.div
        {...line(5)}
        className="absolute inset-x-0 bottom-5 flex flex-col items-center font-serif text-[0.8rem] uppercase tracking-[0.3em] text-gold-deep"
        aria-hidden="true"
      >
        <span className="block pl-[0.3em] text-center">Scroll</span>
        <span className="mx-auto mt-1 block h-4 w-px bg-gold-deep/70" />
      </motion.div>
    </section>
  );
}
