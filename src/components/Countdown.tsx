import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { weddingConfig } from '../config';
import { useCountdown } from '../lib/useCountdown';
import { Divider } from './Ornaments';

const pad = (n: number) => String(n).padStart(2, '0');

/** One ornamental container. The number slides in as it changes and a soft gold shimmer sweeps across. */
function Unit({ value, label, i }: { value: number; label: string; i: number }) {
  const text = pad(value);
  return (
    <motion.div
      className="flex min-w-0 flex-1 flex-col items-center"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay: i * 0.12, ease: [0.22, 0.8, 0.3, 1] }}
    >
      <div
        className="relative w-full overflow-hidden rounded-[3px] border border-gold bg-maroon py-3 text-center sm:py-4"
        style={{
          backgroundImage: 'linear-gradient(180deg, #5a1626 0%, #4a101b 55%, #3a0b15 100%)',
          boxShadow: '0 8px 16px -8px rgba(40,10,10,.7), inset 0 0 0 3px #4a101b, inset 0 0 0 4px rgba(176,141,87,.55)',
        }}
      >
        <div className="relative h-[2.6rem] sm:h-[3.4rem]">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={text}
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center font-display text-[clamp(1.7rem,8.4vw,2.7rem)] font-semibold tabular-nums leading-none text-ivory"
              initial={{ y: '-70%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '70%', opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 0.8, 0.3, 1] }}
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </div>
        {/* shimmer on change */}
        <motion.span
          key={`s${text}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(228,196,128,.35), transparent)' }}
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '260%', opacity: [0, 1, 0] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[3px] h-[3px] w-[3px] -translate-x-1/2 rotate-45 bg-gold" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rotate-45 bg-gold" />
      </div>
      <span className="mt-2 font-display text-[0.58rem] uppercase tracking-[0.22em] text-brown sm:text-[0.68rem]">
        {label}
      </span>
    </motion.div>
  );
}

/** Live countdown to 9:30 AM IST on the wedding date. */
export function Countdown({ onZero }: { onZero?: () => void }) {
  const state = useCountdown(weddingConfig);
  const fired = useRef(false);

  useEffect(() => {
    if (state.status === 'done' && !fired.current) {
      fired.current = true;
      onZero?.();
    }
  }, [state.status, onZero]);

  // Screen readers get a calm, once-a-minute summary rather than a ticking second.
  const spoken =
    state.status === 'running'
      ? `${state.parts.days} days, ${state.parts.hours} hours and ${state.parts.minutes} minutes remaining`
      : '';

  return (
    <section aria-label="Wedding countdown" className="relative px-5 pb-12 pt-4 text-center sm:px-8">
      <Divider className="mb-6" />

      {state.status === 'done' ? (
        <motion.div
          className="relative py-6"
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 0.8, 0.3, 1] }}
        >
          <motion.div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-deep/50"
            animate={{ scale: [0.8, 1.7], opacity: [0.7, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }}
          />
          <h2 className="gold-text shimmer relative font-display text-[clamp(1.7rem,8vw,2.8rem)] font-semibold uppercase leading-tight tracking-[0.12em]">
            The Big Day
            <br />
            Is Here!
          </h2>
          <p className="relative mt-3 font-serif text-[1.15rem] italic text-brown">
            The celebration has begun — join us with your blessings.
          </p>
        </motion.div>
      ) : (
        <>
          <h2 className="font-display text-[0.8rem] font-semibold uppercase tracking-[0.26em] text-maroon sm:text-[0.95rem]">
            The Celebration
            <br />
            Begins In
          </h2>

          {state.status === 'running' ? (
            <>
              <div className="mt-6 flex items-start gap-2 sm:gap-3" role="timer" aria-label="Time until the ceremony">
                <Unit value={state.parts.days} label="Days" i={0} />
                <Unit value={state.parts.hours} label="Hours" i={1} />
                <Unit value={state.parts.minutes} label="Minutes" i={2} />
                <Unit value={state.parts.seconds} label="Seconds" i={3} />
              </div>
              <p className="sr-only" aria-live="polite" key={spoken}>
                {spoken}
              </p>
            </>
          ) : (
            <p className="mx-auto mt-6 max-w-[300px] border border-dashed border-gold-deep/60 px-4 py-3 font-serif text-[1rem] italic leading-snug text-brown/85">
              The countdown will begin once the wedding date is confirmed.
            </p>
          )}
        </>
      )}
    </section>
  );
}
