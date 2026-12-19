import { useEffect, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { JasmineGarland } from './Ornaments';
import { AmbientPetals } from './PetalShower';
import { RoyalButton } from './RoyalButton';
import { usePhase } from './RoyalScroll';
import { SealImage } from './WaxSeal';


/** Final page of the invitation: the blessing, the names, and the couple's seal pressed beneath. */
export function FinalBlessing({ onRollUp, onEnter }: { onRollUp: () => void; onEnter?: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -25% 0px' });
  const fired = useRef(false);
  const closing = usePhase() === 'closing';

  useEffect(() => {
    if (inView && !fired.current) {
      fired.current = true;
      onEnter?.();
    }
  }, [inView, onEnter]);

  const seen = fired.current || inView;

  return (
    <section ref={ref} aria-label="Blessing" className="relative overflow-hidden px-6 pb-20 pt-6 text-center sm:px-10">
      <AmbientPetals active={inView} />

      <JasmineGarland seed={11} count={12} className="mx-auto mb-5 w-full max-w-[340px]" />

      {/* the couple's seal, pressed onto the parchment */}
      <motion.div
        className="mx-auto mt-2 h-[74px] w-[74px]"
        style={{ filter: 'drop-shadow(0 1px 1px rgba(40,20,6,.5)) drop-shadow(0 4px 5px rgba(40,20,6,.3))' }}
        initial={{ opacity: 0, scale: 1.25 }}
        animate={seen ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.9, delay: 2, ease: [0.3, 0, 0.2, 1] }}
      >
        <SealImage className="h-full w-full" />
      </motion.div>

      <motion.p
        className="mx-auto mt-8 max-w-[290px] [text-wrap:balance] font-serif text-[1.05rem] italic leading-snug text-brown"
        initial={{ opacity: 0, y: 8 }}
        animate={seen ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 2.6, duration: 1.2 }}
      >
        With hearts full of gratitude, we invite you to seal this invitation and carry our blessings with you.
      </motion.p>

      <motion.div
        className="mt-5 inline-block"
        initial={{ opacity: 0 }}
        animate={seen ? { opacity: 1 } : {}}
        transition={{ delay: 3.2, duration: 1 }}
      >
        <span className="relative inline-block">
          <span aria-hidden="true" className="close-pulse pointer-events-none absolute -inset-1 rounded-[3px] border border-gold-deep/70" />
          <RoyalButton tone="light" disabled={closing} onClick={onRollUp} icon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}>
            Close the Invitation
          </RoyalButton>
        </span>
      </motion.div>
    </section>
  );
}
