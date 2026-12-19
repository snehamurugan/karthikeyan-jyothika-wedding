import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** Inertial smooth scrolling for wheel/trackpad. Touch keeps its native momentum. */
export function startSmoothScroll(): () => void {
  // Touch devices keep fully native scrolling: it is the smoothest, and it never competes with our animations.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return () => undefined;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.4, smoothWheel: true });
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll to the top, smoothly or at once. Falls back to native scrolling. */
export function scrollToTop(smooth: boolean) {
  if (lenis) lenis.scrollTo(0, { immediate: !smooth, duration: 1 });
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
}

/** Freeze / release scrolling (used while the scroll is unrolling). */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
}
