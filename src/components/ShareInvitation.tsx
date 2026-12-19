import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Share2 } from 'lucide-react';
import { getShareUrl, shareInvitation } from '../lib/share';
import { Divider } from './Ornaments';
import { Reveal } from './Reveal';
import { RoyalButton } from './RoyalButton';

type Status = { kind: 'idle' } | { kind: 'ok'; text: string } | { kind: 'fail' };

function Sparkles() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const d = 62 + (i % 3) * 14;
        return (
          <motion.svg
            key={i}
            viewBox="-6 -6 12 12"
            className="absolute -ml-[6px] -mt-[6px] h-3 w-3"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7, opacity: [0, 1, 0], scale: [0.3, 1.1, 0.4], rotate: 90 }}
            transition={{ duration: 1.1, ease: 'easeOut', delay: (i % 4) * 0.04 }}
          >
            <path d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z" fill="#c79c4a" />
          </motion.svg>
        );
      })}
    </div>
  );
}

export function ShareInvitation() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [spark, setSpark] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onShare = async () => {
    if (busy) return;
    setBusy(true);
    const result = await shareInvitation();
    setBusy(false);
    window.clearTimeout(timer.current);
    if (result === 'shared' || result === 'copied') {
      setStatus({ kind: 'ok', text: result === 'copied' ? 'The wedding invitation link has been copied' : 'The wedding invitation has been shared' });
      setSpark((n) => n + 1);
      timer.current = window.setTimeout(() => setStatus({ kind: 'idle' }), 5000);
    } else if (result === 'failed') {
      setStatus({ kind: 'fail' });
    } else {
      setStatus({ kind: 'idle' }); // the guest dismissed the share sheet – nothing to report
    }
  };

  return (
    <section aria-label="Share the invitation" className="relative px-6 pb-12 pt-2 text-center sm:px-10">
      <Divider className="mb-7" />
      <Reveal>
        <p className="mx-auto mb-5 max-w-[300px] font-serif text-[1.15rem] italic leading-snug text-brown">
          Know someone who should be with us? Send them their own wedding invitation.
        </p>
        <div className="relative inline-block">
          <RoyalButton tone="light" onClick={onShare} disabled={busy} icon={<Share2 className="h-4 w-4" strokeWidth={1.5} />}>
            Share the Invitation
          </RoyalButton>
          {spark > 0 && <Sparkles key={spark} />}
        </div>

        <div aria-live="polite" className="mt-4 min-h-[2.5rem]">
          <AnimatePresence mode="wait">
            {status.kind === 'ok' && (
              <motion.p
                key="ok"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-2 border border-gold-deep/60 bg-ivory/50 px-4 py-2 font-serif text-[1.02rem] italic text-maroon"
              >
                <Check className="h-4 w-4 text-gold-deep" strokeWidth={2} aria-hidden="true" />
                {status.text}
              </motion.p>
            )}
            {status.kind === 'fail' && (
              <motion.div key="fail" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className="font-serif text-[1rem] italic text-maroon">
                  We couldn't share automatically. Please copy the link below.
                </p>
                <input
                  readOnly
                  value={getShareUrl()}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Invitation link"
                  className="mt-2 w-full max-w-[300px] border border-gold-deep/60 bg-ivory/70 px-3 py-2 text-center font-serif text-[0.95rem] text-brown"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
