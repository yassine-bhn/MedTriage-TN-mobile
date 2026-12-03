import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Tracks the OS "reduce motion" accessibility setting.
 * Safe default `false`; re-reads on mount; subscribes to `reduceMotionChanged`;
 * removes listener + ignores late async resolution on unmount. Never throws.
 */
export function useReducedMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const enabled = await AccessibilityInfo.isReduceMotionEnabled();
        if (active) setReduceMotion(Boolean(enabled));
      } catch {
        // Keep safe default (no motion reduction) if the platform cannot report it.
      }
    })();

    // Reduced-motion event bus may be unavailable on some platforms; never crash.
    let subscription: { remove?: () => void } | undefined;
    try {
      subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled: boolean) => {
        if (active) setReduceMotion(Boolean(enabled));
      });
    } catch {
      subscription = undefined;
    }

    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  return reduceMotion;
}
