import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, MapPin } from 'lucide-react';
import { weddingConfig } from '../config';
import { formatTime12 } from '../lib/time';
import { Divider, Gopuram } from './Ornaments';
import { Reveal } from './Reveal';
import { RoyalButton } from './RoyalButton';

export function CeremonyDetails() {
  const { groom, bride, venueName, venueHall, venueAddress, mapsUrl, startTime, endTime } = weddingConfig;
  const [note, setNote] = useState(false);
  const label = (text: string, icon: React.ReactNode) => (
    <p className="flex items-center justify-center gap-2 font-display text-[0.72rem] uppercase tracking-[0.4em] text-gold-deep">
      {icon}
      {text}
    </p>
  );

  return (
    <section aria-label="Ceremony details" className="relative px-6 pb-12 pt-4 text-center sm:px-10">
      <Divider className="mb-7" />
      <Reveal>
        <Gopuram className="mx-auto mb-3 h-[44px] w-[56px]" />
        <h2 className="font-display text-[clamp(1.1rem,5.4vw,1.55rem)] font-semibold uppercase tracking-[0.22em] text-maroon">
          The Wedding Ceremony
        </h2>
        <p className="gold-text mt-3 font-display text-[clamp(0.95rem,4.6vw,1.3rem)] font-semibold uppercase tracking-[0.14em]">
          {groom} &amp; {bride}
        </p>
      </Reveal>

      <Reveal delay={0.15} className="mt-8">
        {label('Venue', <MapPin aria-hidden="true" strokeWidth={1.4} className="h-4 w-4" />)}
        <p className="mt-3 font-serif text-[clamp(1.5rem,7vw,2rem)] font-semibold leading-tight text-brown">{venueName}</p>
        <p className="font-serif text-[clamp(1.25rem,5.8vw,1.65rem)] italic leading-tight text-brown/90">{venueHall}</p>
        {venueAddress && <p className="mx-auto mt-2 max-w-[300px] font-serif text-[1.05rem] text-brown/80">{venueAddress}</p>}
      </Reveal>

      <Divider className="my-7" />

      <Reveal delay={0.1}>
        {label('Time', <Clock aria-hidden="true" strokeWidth={1.4} className="h-4 w-4" />)}
        <p className="mt-3 font-serif text-[clamp(1.5rem,7vw,2rem)] font-semibold text-brown">
          {formatTime12(startTime)} <span className="text-gold-deep">–</span> {formatTime12(endTime)}
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-9 flex flex-col items-center">
        {mapsUrl ? (
          <RoyalButton tone="light" href={mapsUrl} icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />}>
            Explore Venue
          </RoyalButton>
        ) : (
          <>
            <RoyalButton
              tone="light"
              onClick={() => setNote((v) => !v)}
              icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />}
              aria-describedby="map-note"
            >
              Explore Venue
            </RoyalButton>
            <div id="map-note" aria-live="polite" className="min-h-[1px]">
              <AnimatePresence>
                {note && (
                  <motion.p
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 max-w-[280px] overflow-hidden border border-dashed border-gold-deep/60 px-4 py-2.5 font-serif text-[1rem] italic leading-snug text-brown/85"
                  >
                    The venue map link will be shared very soon.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </Reveal>
    </section>
  );
}
