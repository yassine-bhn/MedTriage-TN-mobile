import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from './theme';
import { useReducedMotion } from './useReducedMotion';

export interface SkeletonProps {
  /** number or percentage string. Default '100%'. */
  width?: number | `${number}%`;
  /** Default 14. */
  height?: number;
  /** Default 8. */
  radius?: number;
  /** Shimmer sheen. Default true; FORCED OFF when OS reduce-motion is on. */
  animated?: boolean;
  testID?: string;
}

const SHIMMER_MS = 1200;

/** Animated sheen sweep overlay. Native-driver transform only. Cleans up on unmount. */
function Shimmer({ reduceMotion }: { reduceMotion: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.setValue(0);
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: SHIMMER_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [progress, reduceMotion]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-Math.max(trackWidth, 1), Math.max(trackWidth, 1)],
  });

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.55)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

/**
 * Decorative gray placeholder for known content shape.
 * Hidden from assistive tech; optional shimmer; reduce-motion aware; no clinical meaning.
 */
export const Skeleton = React.memo(function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  animated = true,
  testID,
}: SkeletonProps) {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();

  const style: ViewStyle = {
    width,
    height,
    borderRadius: radius,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  };

  return (
    <View
      testID={testID}
      style={style}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {animated && !reduceMotion ? <Shimmer reduceMotion={reduceMotion} /> : null}
    </View>
  );
});
