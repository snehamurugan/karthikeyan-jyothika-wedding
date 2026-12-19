import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { weddingConfig } from './config';
import { Backdrop } from './components/Backdrop';
import { MusicToggle } from './components/MusicToggle';
import { PetalShower } from './components/PetalShower';
import { RoyalScroll, type Phase } from './components/RoyalScroll';
import { RoyalButton } from './components/RoyalButton';
import { Announcement } from './components/Announcement';
import { CouplePortrait } from './components/CouplePortrait';
import { DateReveal } from './components/DateReveal';
import { Countdown } from './components/Countdown';
import { CeremonyDetails } from './components/CeremonyDetails';
import { FinalBlessing } from './components/FinalBlessing';
import { ClosingScene } from './components/ClosingScene';
import { scrollToTop, startSmoothScroll } from './lib/smoothScroll';

// Development convenience only (stripped from production builds):
// open /?previewDate=2027-03-01 to preview the date + countdown sections.
if (import.meta.env.DEV) {
  const preview = new URLSearchParams(window.location.search).get('previewDate');
  if (preview) weddingConfig.weddingDate = preview;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('closed');
  const [unsealed, setUnsealed] = useState(false);
  const [finale, setFinale] = useState(false);
  const finaleAsked = useRef(false);
  const [burst, setBurst] = useState(0);
  const lastBurst = useRef(0);
  const [vh, setVh] = useState(() => window.innerHeight);

  useEffect(() => startSmoothScroll(), []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /** A shower of petals, at most once every few seconds. */
  const petals = useCallback(() => {
    const now = Date.now();
    if (now - lastBurst.current < 5000) return;
    lastBurst.current = now;
    setBurst((b) => b + 1);
  }, []);

  // The hero stays put while the seal presses and cracks; the page opens once it has broken.
  const closed = (phase === 'closed' || (phase === 'opening' && !unsealed)) && !finale;
  const open = () => setPhase((p) => (p === 'closed' ? 'opening' : p));
  const topSpace = Math.max(28, Math.round((vh - 360) / 2));

  const collapse = (visible: boolean) =>
    visible
      ? { height: 'auto', opacity: 1, visibility: 'visible' as const }
      : { height: 0, opacity: 0, transitionEnd: { visibility: 'hidden' as const } };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-svh overflow-x-clip">
        <Backdrop />
        <MusicToggle autoStart={phase === 'opening'} />
        <PetalShower burstKey={burst} />

        {/* a single warm bloom of light as the seal lifts away */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5]"
          style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 42%, rgba(240,200,120,.42), transparent 70%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: unsealed ? [0, 1, 0] : 0 }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />

        {/* reading progress, shown once the invitation is open */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[2px] origin-left bg-gradient-to-r from-gold/0 via-gold-light to-gold/0"
          style={{ scaleX: progress }}
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'open' ? 0.9 : 0 }}
          transition={{ duration: 0.8 }}
        />

        <main className="relative z-10 mx-auto flex w-full max-w-[640px] flex-col items-center px-4 pb-16">
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ height: closed ? topSpace : 36 }}
            transition={{ duration: 1.1, ease: [0.45, 0.05, 0.2, 1] }}
          />

          <motion.header
            className="w-full overflow-hidden text-center"
            initial={false}
            animate={collapse(closed)}
            transition={{ duration: 0.9, ease: [0.45, 0.05, 0.2, 1] }}
          >
            <div className="pb-9">
              <motion.p
                className="mb-3 font-serif text-[0.95rem] italic tracking-[0.12em] text-gold-light/85"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 1.4 }}
              >
                With the blessings of our families
              </motion.p>
              <motion.h1
                className="gold-text-light shimmer font-script text-[clamp(2.7rem,13vw,4.4rem)] font-normal leading-[1.25]"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.2, duration: 1.8, ease: [0.22, 0.8, 0.3, 1] }}
              >
                {weddingConfig.groom}
                <span className="my-0 block font-script text-[0.62em] font-normal normal-case tracking-normal text-gold-light/80">&amp;</span>
                {weddingConfig.bride}
              </motion.h1>
              <motion.p
                className="mx-auto mt-4 max-w-[300px] [text-wrap:balance] font-serif text-[1.08rem] italic leading-snug text-ivory/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1.6 }}
              >
                request the pleasure of your company at their wedding
              </motion.p>
            </div>
          </motion.header>

          <motion.div
            className="w-full"
            initial={false}
            animate={finale ? { opacity: 0, height: 0, transitionEnd: { visibility: 'hidden' as const } } : { opacity: 1, height: 'auto', visibility: 'visible' as const }}
            transition={{ duration: 1.2, ease: [0.45, 0.05, 0.2, 1] }}
          >
          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 0.8, 0.3, 1] }}
          >
          <RoyalScroll
            phase={phase}
            onPhaseChange={(p) => {
              if (p === 'closed') {
                setUnsealed(false);
                if (finaleAsked.current) setFinale(true);
              }
              setPhase(p);
            }}
            onUnsealed={() => setUnsealed(true)}
            finale={finale}
            onOpened={petals}
          >
            <Announcement />
            <CouplePortrait />
            <DateReveal />
            <Countdown onZero={petals} />
            <CeremonyDetails />
            <FinalBlessing onRollUp={() => {
                finaleAsked.current = true;
                setPhase('closing');
              }} onEnter={petals} />
          </RoyalScroll>
          </motion.div>
          </motion.div>

          {finale && (
            <ClosingScene
              onAgain={() => {
                finaleAsked.current = false;
                setFinale(false);
                scrollToTop(false);
              }}
            />
          )}

          <motion.div
            className="w-full overflow-hidden text-center"
            initial={false}
            animate={collapse(closed)}
            transition={{ duration: 0.7, ease: [0.45, 0.05, 0.2, 1] }}
          >
            <div className="flex flex-col items-center pt-14">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 1.2 }}
              >
                <RoyalButton size="lg" onClick={open}>
                  Open the Invitation
                </RoyalButton>
              </motion.div>
              <p className="mt-4 font-serif text-[0.9rem] italic text-gold-light/60">or tap the seal</p>
            </div>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
