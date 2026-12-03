import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { useAppTheme } from './theme';
import { useReducedMotion } from './useReducedMotion';

export interface ProgressBarProps {
  /** 0..1; omitted / non-finite => indeterminate. Clamped to [0,1]. */
  progress?: number;
  accessibilityLabel?: string;
  testID?: string;
}

const SLIDE_MS = 1100;

/** Returns clamped 0..1, or NaN when not a finite number (=> indeterminate). */
export function clampProgress(value: number): number {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) return NaN;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/**
 * Long-running-operation progress. Determinate (`progress`) or indeterminate.
 * `accessibilityRole="progressbar"` + `accessibilityValue`. Native-driver transform only.
 * Reduced motion => static (no slide). Non-interactive. No clinical meaning. No swallowed errors.
 */
export const ProgressBar = React.memo(function ProgressBar({
  progress,
  accessibilityLabel,
  testID,
}: ProgressBarProps) {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();

  const normalized = progress === undefined ? NaN : clampProgress(progress);
  const determinate = !Number.isNaN(normalized);
  const indeterminate = !determinate;

  // determinate fill: native-driver scaleX (origin left), set directly (no JS-thread layout anim)
  const scaleX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    scaleX.setValue(determinate ? normalized : 0);
  }, [scaleX, determinate, normalized]);

  // indeterminate: native-driver translateX slide in clipped track; off under reduce-motion
  const slide = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!indeterminate || reduceMotion) return;
    slide.setValue(0);
    const animation = Animated.loop(
      Animated.timing(slide, { toValue: 1, duration: SLIDE_MS, easing: Easing.linear, useNativeDriver: true })
    );
    animation.start();
    return () => animation.stop();
  }, [slide, indeterminate, reduceMotion]);

  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: ['-100%', '100%'] });

  const track: ViewStyle = {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  };

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: indeterminate }}
      accessibilityValue={determinate ? { min: 0, max: 100, now: Math.round(normalized * 100) } : { min: 0, max: 100 }}
    >
      <View style={track}>
        {determinate ? (
          <Animated.View
            style={[styles.fill, { backgroundColor: colors.primary, transform: [{ scaleX }] }]}
          />
        ) : (
          <Animated.View
            style={[
              styles.fill,
              styles.indeterminateFill,
              { backgroundColor: colors.primary, transform: [{ translateX }] },
            ]}
          />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    // scaleX origin: left
    // RN scales around center; we translate to compensate is unnecessary for progress reading,
    // but visually origin-left is preferred. Keep transform-only.
    transformOrigin: 'left',
  },
  indeterminateFill: {
    width: '40%',
  },
});
