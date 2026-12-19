import { useEffect } from 'react';
import { useMotionValue, useSpring, useTransform } from 'motion/react';

/** Soft pointer-follow values (px) used by florals and the portrait depth effect. */
export function usePointerParallax(range = 8) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 55, damping: 18, mass: 0.7 });
  const sy = useSpring(py, { stiffness: 55, damping: 18, mass: 0.7 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth - 0.5) * 2);
      py.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [px, py]);

  const x = useTransform(sx, (v) => v * range);
  const y = useTransform(sy, (v) => v * range);
  return { x, y };
}

/** Resolves a config asset path against the deployed base URL. */
export function assetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  const base = import.meta.env.BASE_URL || './';
  return base + path.replace(/^\.?\//, '');
}
