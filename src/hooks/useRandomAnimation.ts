import { useCallback, useEffect, useRef, useState } from 'react';

export type RandomAnimationPhase = 'idle' | 'animating' | 'result';

interface UseRandomAnimationOptions<T> {
  /** How long the "animating" phase lasts before the result is revealed, in ms. */
  duration?: number;
  /** Produces the random result. Called once the animation finishes. */
  generate: () => T;
  /** Fired the moment the animation starts (good place for sound/haptic). */
  onStart?: () => void;
  /** Fired once the result is available (good place for a result haptic/sound). */
  onResult?: (result: T) => void;
}

/**
 * Shared idle -> animating -> result state machine used by every randomizer
 * feature (dice, coin, and later wheel/globe). Keeps result computation
 * separate from whatever UI animation a feature chooses to render.
 */
export function useRandomAnimation<T>({ duration = 700, generate, onStart, onResult }: UseRandomAnimationOptions<T>) {
  const [phase, setPhase] = useState<RandomAnimationPhase>('idle');
  const [result, setResult] = useState<T | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const trigger = useCallback(() => {
    setPhase((current) => {
      if (current === 'animating') return current;
      return 'animating';
    });
  }, []);

  useEffect(() => {
    if (phase !== 'animating') return;
    onStart?.();
    timeoutRef.current = setTimeout(() => {
      const next = generate();
      setResult(next);
      setPhase('result');
      onResult?.(next);
    }, duration);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const reset = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setPhase('idle');
    setResult(null);
  }, []);

  return {
    phase,
    result,
    isAnimating: phase === 'animating',
    trigger,
    reset,
  };
}
