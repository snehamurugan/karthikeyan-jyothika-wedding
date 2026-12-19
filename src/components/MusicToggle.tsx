import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Music, Pause, Play, Square } from 'lucide-react';
import { weddingConfig } from '../config';
import { assetUrl } from '../lib/hooks';

type State = 'off' | 'playing' | 'paused';

const btn =
  'relative flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-maroon/90 text-gold-light shadow-[0_6px_18px_-6px_rgba(0,0,0,.7)]';

/** Ambience that starts once, when the guest opens the invitation; they can pause or stop it at any time. */
export function MusicToggle({ autoStart = false }: { autoStart?: boolean }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<State>('off');
  const [error, setError] = useState(false);
  const started = useRef(false);

  useEffect(
    () => () => {
      audio.current?.pause();
      audio.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!error) return;
    const t = window.setTimeout(() => setError(false), 4500);
    return () => window.clearTimeout(t);
  }, [error]);

  const play = async () => {
    try {
      if (!audio.current) {
        const a = new Audio(assetUrl(weddingConfig.audioSrc));
        a.loop = true;
        a.volume = 0.5;
        audio.current = a;
      }
      await audio.current.play();
      setState('playing');
    } catch {
      audio.current = null;
      setState('off');
      setError(true);
    }
  };

  // The invitation begins with the guest's own tap (seal or button), which is what lets the browser play audio.
  useEffect(() => {
    if (autoStart && !started.current) {
      started.current = true;
      void play();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const main = () => {
    if (state === 'playing') {
      audio.current?.pause();
      setState('paused');
    } else {
      void play();
    }
  };

  const stop = () => {
    if (audio.current) {
      audio.current.pause();
      audio.current.currentTime = 0;
    }
    setState('off');
  };

  const label = state === 'playing' ? 'Pause music' : state === 'paused' ? 'Resume music' : 'Play instrumental music';

  return (
    <div className="fixed right-3 top-3 z-[70] flex items-center gap-2 sm:right-5 sm:top-5">
      <AnimatePresence>
        {error && (
          <motion.p
            role="status"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-[190px] rounded-[2px] border border-gold/60 bg-maroon/95 px-3 py-2 font-serif text-[0.9rem] italic leading-tight text-ivory"
          >
            The music is unavailable right now. The invitation is complete without it.
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state !== 'off' && (
          <motion.button
            type="button"
            onClick={stop}
            aria-label="Stop music"
            title="Stop music"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileTap={{ scale: 0.92 }}
            className={`${btn} h-9 w-9`}
          >
            <Square strokeWidth={1.6} className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={main}
        aria-label={label}
        title={label}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className={btn}
      >
        {state === 'off' && <Music strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />}
        {state === 'playing' && <Pause strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />}
        {state === 'paused' && <Play strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />}
      </motion.button>
    </div>
  );
}
