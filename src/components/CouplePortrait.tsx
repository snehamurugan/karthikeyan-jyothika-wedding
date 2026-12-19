import { useState } from 'react';
import { motion } from 'motion/react';
import { weddingConfig } from '../config';
import { assetUrl } from '../lib/hooks';
import { CornerOrnament, Jasmine } from './Ornaments';

const ARCH_OUTER = '50% 50% 10px 10px / 17% 17% 10px 10px';
const ARCH_INNER = '50% 50% 4px 4px / 16.5% 16.5% 4px 4px';

/** Designed stand-in that lives in the same arch until a photograph is supplied. */
function PortraitPlaceholder() {
  return (
    <div
      role="img"
      aria-label="Portrait of the couple"
      className="parchment absolute inset-0 flex flex-col items-center justify-center"
      style={{ borderRadius: ARCH_INNER }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-[12px] border border-gold-deep/40"
        style={{ borderRadius: '50% 50% 2px 2px / 16% 16% 2px 2px' }}
      />
      <svg viewBox="-50 -50 100 100" className="h-[34%] w-[34%]" aria-hidden="true" fill="none" stroke="#7A5A2C" strokeWidth="0.8">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d="M0 -14 C6 -24 6 -36 0 -46 C-6 -36 -6 -24 0 -14Z" fill="#B08D57" fillOpacity={i % 2 ? 0.1 : 0.2} />
        ))}
        <circle r="11" />
        <circle r="8.5" strokeOpacity="0.5" />
      </svg>
      <p className="gold-text mt-3 px-3 py-1 font-script text-[clamp(2.2rem,10vw,3rem)] font-normal leading-[1.2]">K &amp; J</p>
    </div>
  );
}

/**
 * Arched temple-door portrait frame. The photograph, crop position and aspect ratio
 * are all set in src/config.ts. Reveal is a restrained fade-and-rise.
 */
export function CouplePortrait() {
  const { couplePhoto, couplePhotoPosition, couplePhotoAspect, groom, bride } = weddingConfig;
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasPhoto = Boolean(couplePhoto) && !failed;

  return (
    <section aria-label="The couple" className="relative px-6 pb-12 pt-4 text-center sm:px-10">
      <motion.p
        className="mb-6 font-display text-[0.72rem] uppercase tracking-[0.3em] text-gold-deep"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2 }}
      >
        Two hearts, one blessing
      </motion.p>

      <motion.div
        className="relative mx-auto w-full max-w-[320px]"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -18% 0px' }}
        transition={{ duration: 1.5, ease: [0.22, 0.8, 0.3, 1] }}
      >
        {/* gold frame with layered, natural shadows */}
        <div
          className="relative p-[9px]"
          style={{
            borderRadius: ARCH_OUTER,
            background: 'linear-gradient(150deg,#e4cd94 0%,#b8975a 24%,#8a6a36 48%,#cfb277 70%,#a8884a 100%)',
            boxShadow:
              '0 1px 1px rgba(40,18,6,.4), 0 6px 10px -2px rgba(40,18,6,.35), 0 22px 36px -12px rgba(40,18,6,.5), inset 0 0 0 1px rgba(255,238,196,.55), inset 0 0 0 3px rgba(96,66,26,.5)',
          }}
        >
          <div
            className="relative w-full overflow-hidden bg-[#2a0a10]"
            style={{
              aspectRatio: couplePhotoAspect,
              borderRadius: ARCH_INNER,
              boxShadow: 'inset 0 0 0 2px rgba(60,38,12,.75)',
            }}
          >
            {hasPhoto ? (
              <motion.img
                initial={{ scale: 1.06 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -18% 0px' }}
                transition={{ duration: 2.8, ease: [0.22, 0.8, 0.3, 1] }}
                src={assetUrl(couplePhoto)}
                alt={`${groom} and ${bride}`}
                width={576}
                height={768}
                decoding="async"
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-[1200ms] ease-out"
                style={{ objectPosition: couplePhotoPosition, opacity: loaded ? 1 : 0 }}
              />
            ) : (
              <PortraitPlaceholder />
            )}
            {/* soft inner vignette so the photograph sits inside the frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ borderRadius: ARCH_INNER, boxShadow: 'inset 0 0 26px rgba(20,4,8,.4), inset 0 2px 4px rgba(20,4,8,.35)' }}
            />
          </div>
          <CornerOrnament color="#3d2a10" className="pointer-events-none absolute bottom-[3px] left-[3px] h-7 w-7 -rotate-90 opacity-60" />
          <CornerOrnament color="#3d2a10" className="pointer-events-none absolute bottom-[3px] right-[3px] h-7 w-7 rotate-180 opacity-60" />
        </div>

        {/* two small clusters at the base – the photograph stays the focus */}
        <div className="pointer-events-none absolute -bottom-4 -left-3 z-10" aria-hidden="true">
          <Jasmine size={38} rotate={-14} />
          <Jasmine size={22} rotate={34} className="-mt-3 ml-7" />
        </div>
        <div className="pointer-events-none absolute -bottom-3 -right-3 z-10" aria-hidden="true">
          <Jasmine size={30} rotate={22} />
          <Jasmine size={20} rotate={-28} className="-mt-2 ml-auto mr-6" />
        </div>
      </motion.div>
    </section>
  );
}
