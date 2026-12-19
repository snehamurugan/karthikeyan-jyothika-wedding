import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  speed: number;
}

/** Sparse floating gold dust. Pauses when the tab is hidden; static when reduced-motion is on. */
function GoldDust() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(pointer: coarse)').matches) return; // no per-frame canvas on phones

    let w = 0;
    let h = 0;
    let raf = 0;
    let motes: Mote[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const make = (): Mote => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.5 + Math.random() * 1.5,
      vy: -(0.03 + Math.random() * 0.08),
      vx: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(30, Math.max(12, (w * h) / 40000)));
      motes = Array.from({ length: count }, make);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        if (!reduce) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(t / 2400 + m.phase) * 0.08;
          if (m.y < -4) {
            m.y = h + 4;
            m.x = Math.random() * w;
          }
        }
        const a = 0.1 + 0.26 * (0.5 + 0.5 * Math.sin(t / 1000 / m.speed + m.phase));
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
        g.addColorStop(0, `rgba(228,196,128,${a})`);
        g.addColorStop(1, 'rgba(228,196,128,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduce) {
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }
    const onVis = () => {
      if (reduce) return;
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible') raf = requestAnimationFrame(loop);
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reduce]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />;
}

/** Royal maroon stage: depth gradients, lattice, ornamental corners, ambient light, gold dust. */
export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 38%, #6a1b2d 0%, #4a101b 52%, #2e0810 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M24 4 L44 24 L24 44 L4 24Z M24 14 L34 24 L24 34 L14 24Z' fill='none' stroke='%23B08D57' stroke-width='1'/%3E%3C/svg%3E\")",
          backgroundSize: '48px 48px',
        }}
      />
      <div
        className="glow-breathe absolute left-1/2 top-[26%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(222,176,96,0.30) 0%, rgba(222,176,96,0) 65%)' }}
      />
      <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 160px 30px rgba(20,3,7,0.65)' }} />

      {/* supplied gold floral frame corners, one asset mirrored into all four corners */}
      <span className="floral-corner absolute left-[1.5vmin] top-[1.5vmin] w-[clamp(110px,30vmin,230px)] opacity-80" />
      <span className="floral-corner absolute right-[1.5vmin] top-[1.5vmin] w-[clamp(110px,30vmin,230px)] -scale-x-100 opacity-80" />
      <span className="floral-corner corner-b absolute bottom-[1.5vmin] left-[1.5vmin] w-[clamp(110px,30vmin,230px)] -scale-y-100 opacity-80" />
      <span className="floral-corner corner-b absolute bottom-[1.5vmin] right-[1.5vmin] w-[clamp(110px,30vmin,230px)] -scale-100 opacity-80" />

      <GoldDust />
    </div>
  );
}
