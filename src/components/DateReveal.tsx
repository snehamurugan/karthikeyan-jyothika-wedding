import { useMemo, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { weddingConfig } from '../config';
import { formatDateParts } from '../lib/time';
import { Divider } from './Ornaments';

const EASE = [0.22, 0.8, 0.3, 1] as const;

/** A handful of gold motes that rise once around the numeral, then stop. */
function GoldMotes({ active }: { active: boolean }) {
  const motes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        i,
        left: 12 + Math.random() * 76,
        top: 30 + Math.random() * 45,
        size: 2 + Math.random() * 2.5,
        delay: 2.4 + Math.random() * 1.6,
        dy: -(18 + Math.random() * 26),
      })),
    [],
  );
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {motes.map((m) => (
        <motion.span
          key={m.i}
          className="absolute rounded-full"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            background: 'radial-gradient(circle,#f4dd9d,#c79c4a 60%,transparent 72%)',
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 0.8, 0], y: m.dy }}
          transition={{ duration: 3.6, delay: m.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

/**
 * The royal declaration. A maroon proclamation panel unfurls from its centre line;
 * month, day and year then arrive one at a time, each with its own treatment.
 */
export function DateReveal() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -30% 0px' });
  const parts = formatDateParts(weddingConfig.weddingDate);
  const show = inView;

  return (
    <section ref={ref} aria-label="Save the date" className="relative overflow-hidden px-6 pb-14 pt-10 text-center sm:px-10">
      {/* the light of the declaration */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 72% 50% at 50% 60%, rgba(255,222,140,.5) 0%, rgba(255,222,140,.14) 50%, transparent 78%)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: show ? 1 : 0 }}
        transition={{ duration: 2.6, ease: 'easeOut' }}
      />

      <Divider className="mb-6" />

      <motion.h2
        className="gold-text font-display text-[clamp(1.4rem,6.6vw,2.2rem)] font-semibold uppercase"
        initial={{ opacity: 0, scale: 0.94, letterSpacing: '0.2em' }}
        animate={show ? { opacity: 1, scale: 1, letterSpacing: '0.2em' } : {}}
        transition={{ duration: 1.8, ease: EASE }}
      >
        Save the Date
      </motion.h2>

      <div className="relative mx-auto mt-8 w-full max-w-[330px]">
        {/* proclamation panel unfurls from the centre line */}
        <motion.div
          className="relative overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse at 50% 38%, #6a1b2d 0%, #4a101b 60%, #36090f 100%)',
            boxShadow: '0 2px 3px rgba(20,4,8,.4), 0 14px 26px -8px rgba(20,4,8,.55), 0 34px 50px -24px rgba(20,4,8,.55)',
          }}
          initial={{ clipPath: 'inset(50% 0% 50% 0%)' }}
          animate={{ clipPath: show ? 'inset(0% 0% 0% 0%)' : 'inset(50% 0% 50% 0%)' }}
          transition={{ duration: 1.5, delay: 0.5, ease: [0.5, 0, 0.2, 1] }}
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] border border-gold/70" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-[11px] border border-gold/25" />
          <span aria-hidden="true" className="floral-corner pointer-events-none absolute left-[12px] top-[12px] w-[54px] opacity-95" />
          <span aria-hidden="true" className="floral-corner pointer-events-none absolute right-[12px] top-[12px] w-[54px] -scale-x-100 opacity-95" />
          <span aria-hidden="true" className="floral-corner pointer-events-none absolute bottom-[12px] left-[12px] w-[54px] -scale-y-100 opacity-95" />
          <span aria-hidden="true" className="floral-corner pointer-events-none absolute bottom-[12px] right-[12px] w-[54px] -scale-100 opacity-95" />

          <div className="relative flex min-h-[360px] flex-col items-center justify-center px-8 py-12">
            {parts ? (
              <>
                {/* MONTH – spaced capitals */}
                <motion.p
                  className="font-display text-[clamp(1.05rem,5.4vw,1.5rem)] font-medium uppercase text-gold-light"
                  initial={{ opacity: 0, scale: 0.92, letterSpacing: '0.38em' }}
                  animate={show ? { opacity: 1, scale: 1, letterSpacing: '0.38em' } : {}}
                  transition={{ duration: 1.6, delay: 1.5, ease: EASE }}
                  style={{ paddingLeft: '0.38em' }}
                >
                  {parts.month}
                </motion.p>

                {/* DAY – the monumental numeral */}
                <motion.p
                  className="gold-text-light my-3 font-display text-[clamp(6rem,30vw,8.6rem)] font-semibold leading-[0.95]"
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={show ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 1.8, delay: 2.0, ease: EASE }}
                >
                  {parts.day}
                </motion.p>

                <motion.span
                  aria-hidden="true"
                  className="block h-px w-24 origin-center bg-gradient-to-r from-transparent via-gold to-transparent"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: show ? 1 : 0 }}
                  transition={{ duration: 1.2, delay: 3.0, ease: EASE }}
                />

                {/* YEAR – italic serif */}
                <motion.p
                  className="mt-3 font-serif text-[clamp(1.6rem,8vw,2.2rem)] font-medium italic tracking-[0.3em] text-ivory"
                  style={{ paddingLeft: '0.3em' }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={show ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 1.3, delay: 3.2, ease: EASE }}
                >
                  {parts.year}
                </motion.p>
                <motion.p
                  className="mt-2 font-display text-[0.66rem] uppercase tracking-[0.5em] text-gold/90"
                  style={{ paddingLeft: '0.5em' }}
                  initial={{ opacity: 0 }}
                  animate={show ? { opacity: 1 } : {}}
                  transition={{ duration: 1.2, delay: 3.7 }}
                >
                  {parts.weekday}
                </motion.p>
                <GoldMotes active={show} />
              </>
            ) : (
              <p className="font-serif text-[1.2rem] italic text-gold-light">Date to be announced</p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
