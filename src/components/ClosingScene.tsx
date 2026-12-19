import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw, Share2 } from 'lucide-react';
import { weddingConfig } from '../config';
import { formatDateParts } from '../lib/time';
import { getShareUrl, shareInvitation } from '../lib/share';
import borderUrl from '../assets/svg/circular-border.svg';
import { AmbientPetals } from './PetalShower';
import { SealImage } from './WaxSeal';

const EASE = [0.22, 0.8, 0.3, 1] as const;

type Status = 'idle' | 'shared' | 'copied' | 'failed';

/** The finale on the burgundy stage, once the scroll has closed. */
export function ClosingScene({ onAgain }: { onAgain: () => void }) {
  const [status, setStatus] = useState<Status>('idle');
  const [busy, setBusy] = useState(false);
  const [ripple, setRipple] = useState(0);
  const timer = useRef<number>();
  useEffect(() => {
    document.documentElement.dataset.finale = '1';
    return () => {
      delete document.documentElement.dataset.finale;
      window.clearTimeout(timer.current);
    };
  }, []);

  const d = formatDateParts(weddingConfig.weddingDate);
  const dateText = d ? `${d.day} ${d.month.charAt(0)}${d.month.slice(1).toLowerCase()} ${d.year}` : '';

  const onShare = async () => {
    if (busy) return;
    setBusy(true);
    const r = await shareInvitation();
    setBusy(false);
    window.clearTimeout(timer.current);
    if (r === 'shared' || r === 'copied') {
      setStatus(r);
      setRipple((n) => n + 1);
      timer.current = window.setTimeout(() => setStatus('idle'), 5000);
    } else setStatus(r === 'failed' ? 'failed' : 'idle');
  };

  const fade = (delay: number, y = 12) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.4, delay, ease: EASE },
  });

  return (
    <section
      aria-label="With love and blessings"
      className="relative flex -mb-12 min-h-[calc(100svh-7rem)] w-full flex-col items-center justify-center overflow-hidden px-2 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] pt-3 text-center"
    >
      <AmbientPetals active slow={1.8} />

      {/* the monogram, framed by the gold border */}
      <motion.div
        className="relative aspect-square w-[min(64vw,250px,31svh)]"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2, delay: 0.5, ease: EASE }}
      >
        <img src={borderUrl} alt="" width={211} height={211} draggable={false} className="absolute inset-0 h-full w-full select-none opacity-90" />
        <motion.div
          className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2"
          initial={{ opacity: 0, filter: 'brightness(1.9)' }}
          animate={{ opacity: 1, filter: 'brightness(1)' }}
          transition={{ duration: 2.6, delay: 1.1, ease: 'easeOut' }}
        >
          <SealImage className="aspect-square w-full" />
        </motion.div>
        {/* a single pass of gold light across the medallion */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
          <motion.div
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 mix-blend-screen"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,226,150,.75), transparent)' }}
            initial={{ x: '0%', opacity: 0 }}
            animate={{ x: '320%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, delay: 2.6, ease: 'easeInOut' }}
          />
        </div>
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(240,200,120,.5), transparent 68%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 2.6, delay: 2.3, ease: 'easeInOut' }}
        />
      </motion.div>

      <motion.p className="mt-5 font-serif text-[1.2rem] italic text-gold-light" {...fade(2.1)}>
        With love and blessings,
      </motion.p>
      <motion.h2
        className="gold-text-light mt-3 flex flex-col items-center font-script font-normal"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2.2, delay: 2.5, ease: EASE }}
      >
        <span className="whitespace-nowrap px-3 py-1 text-[clamp(2.3rem,11vw,3.1rem)] leading-[1.15]">{weddingConfig.groom}</span>
        <span className="my-0.5 flex items-center gap-3 font-script text-[1.5rem] font-normal normal-case leading-none tracking-normal text-gold-light/90">
          <span aria-hidden="true" className="h-px w-9 bg-gradient-to-r from-transparent to-gold/70" />
          &amp;
          <span aria-hidden="true" className="h-px w-9 bg-gradient-to-l from-transparent to-gold/70" />
        </span>
        <span className="whitespace-nowrap px-3 py-1 text-[clamp(2.3rem,11vw,3.1rem)] leading-[1.15]">{weddingConfig.bride}</span>
      </motion.h2>
      <motion.p className="mx-auto mt-6 max-w-[17.5rem] [text-wrap:balance] font-serif text-[1.12rem] italic leading-[1.7] text-ivory/90" {...fade(3.2)}>
        We look forward to celebrating this beautiful beginning with you.
      </motion.p>
      {dateText && (
        <motion.p className="mt-5 font-display text-[0.88rem] uppercase tracking-[0.28em] text-gold-light" {...fade(3.7, 8)}>
          {dateText}
        </motion.p>
      )}

      <motion.div className="mt-8 flex flex-col items-center gap-3" {...fade(4.3)}>
        <span className="relative inline-block">
          <button type="button" className="gold-btn" onClick={onShare} disabled={busy}>
            {status === 'shared' || status === 'copied' ? (
              <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{busy ? 'Sharing…' : status === 'copied' ? 'Link Copied' : status === 'shared' ? 'Shared' : 'Share the Invitation'}</span>
          </button>
          {ripple > 0 && (
            <motion.span
              key={ripple}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-[10px] border border-gold-light"
              initial={{ opacity: 0.9, scale: 1 }}
              animate={{ opacity: 0, scale: 1.12, scaleY: 1.5 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          )}
        </span>
        <button type="button" onClick={onAgain} className="gold-btn gold-btn-sm">
          <RotateCcw className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          <span>Experience Again</span>
        </button>
        <div aria-live="polite" className="min-h-[1.5rem]">
          <AnimatePresence mode="wait">
            {(status === 'shared' || status === 'copied') && (
              <motion.p key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="sr-only">
                {status === 'copied' ? 'The wedding invitation link has been copied' : 'The wedding invitation has been shared'}
              </motion.p>
            )}
            {status === 'failed' && (
              <motion.div key="fail" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className="font-serif text-[1rem] italic text-ivory/80">We couldn't share automatically. Please copy the link below.</p>
                <input
                  readOnly
                  value={getShareUrl()}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Invitation link"
                  className="mt-2 w-full max-w-[300px] border border-gold/60 bg-maroon/60 px-3 py-2 text-center font-serif text-[0.95rem] text-ivory"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
