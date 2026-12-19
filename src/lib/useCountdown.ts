import { useEffect, useState } from 'react';
import { breakdown, getTargetMs, type Breakdown } from './time';
import type { WeddingConfig } from '../config';

export type CountdownState =
  | { status: 'unset' }
  | { status: 'running'; parts: Breakdown }
  | { status: 'done' };

function compute(target: number | null): CountdownState {
  if (target === null) return { status: 'unset' };
  const remaining = target - Date.now();
  if (remaining <= 0) return { status: 'done' };
  return { status: 'running', parts: breakdown(remaining) };
}

/**
 * Real countdown. Every tick is recomputed from Date.now(), so refreshes,
 * background-tab throttling and device sleep can never make it drift.
 */
export function useCountdown(cfg: WeddingConfig): CountdownState {
  const target = getTargetMs(cfg);
  const [state, setState] = useState<CountdownState>(() => compute(target));

  useEffect(() => {
    setState(compute(target));
    if (target === null) return;

    let timer: number | undefined;
    const tick = () => {
      const next = compute(target);
      setState(next);
      if (next.status === 'done') return;
      // Align to the next whole second to stay visually in step with the clock.
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        window.clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [target]);

  return state;
}
