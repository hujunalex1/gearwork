import { useEffect, useRef } from 'react';

/**
 * High-precision requestAnimationFrame loop with automatic pause when tab is hidden
 * and delta-time clamping (max 50ms) to keep physics/kinematics stable.
 */
export function useRafLoop(callback: (dt: number) => void, active = true) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      if (!document.hidden) {
        const dt = Math.min(Math.max(rawDt, 0), 0.05);
        callbackRef.current(dt);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active]);
}
