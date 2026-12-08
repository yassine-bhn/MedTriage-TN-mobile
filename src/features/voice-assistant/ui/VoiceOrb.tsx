import React, { useEffect, useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { AmenaIcon, RADII, SPACING, useAppTheme } from '@/shared/ui';
import { VoicePhase } from '../model/voiceDialogue';
import {
  WAVE_BAR_HEIGHT,
  WAVE_BAR_WEIGHTS,
  WAVE_TRANSITION_MS,
  isPulseActive,
  pulseDurationMs,
  waveBarScale,
} from '../model/orbMotion';

export interface VoiceOrbProps {
  phase: VoicePhase;
  audioLevel: number;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
}

const PULSE_SCALE_EXTRA = 0.16;
const HALO_OPACITY_REST = 0.22;
const HALO_OPACITY_PULSE = 0.62;
const HALO_OPACITY_REDUCED_MOTION = 0.25;
const HALO_OPACITY_INITIAL = 0.32;
const SETTLE_MS = 160;

interface WaveBarProps {
  index: number;
  weight: number;
  phase: VoicePhase;
  level: SharedValue<number>;
  color: string;
}

/** One wave bar. scaleY is computed on the UI thread from the shared live level. */
const WaveBar = React.memo(function WaveBar({ index, weight, phase, level, color }: WaveBarProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scaleY: withTiming(waveBarScale(phase, weight, level.value), {
          duration: WAVE_TRANSITION_MS,
          easing: Easing.inOut(Easing.ease),
        }),
      },
    ],
  }));

  return (
    <Animated.View
      testID={`wave-bar-${index}`}
      style={[styles.waveBar, { backgroundColor: color }, animatedStyle]}
      accessible={false}
    />
  );
});

export const VoiceOrb = React.memo(function VoiceOrb({
  phase,
  audioLevel,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: VoiceOrbProps) {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();

  // Orb halo pulse progress 0..1; phases unchanged, nothing new invented.
  const pulse = useSharedValue(0);
  // Live audio level fed into the wave bars on the UI thread (no JS re-render per sample).
  const level = useSharedValue(audioLevel);

  const pulseActive = isPulseActive(phase);
  const pulseDuration = pulseDurationMs(phase);

  useEffect(() => {
    level.value = audioLevel;
  }, [audioLevel, level]);

  useEffect(() => {
    if (reduceMotion || !pulseActive) {
      cancelAnimation(pulse);
      pulse.value = withTiming(0, { duration: SETTLE_MS });
      return undefined;
    }
    pulse.value = withRepeat(
      withTiming(1, { duration: pulseDuration, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse, pulseActive, pulseDuration, reduceMotion]);

  const haloStyle = useAnimatedStyle(() => {
    const progress = reduceMotion ? 0 : pulse.value;
    const baseOpacity = reduceMotion ? HALO_OPACITY_REDUCED_MOTION : HALO_OPACITY_REST;
    return {
      opacity: baseOpacity + progress * (HALO_OPACITY_PULSE - HALO_OPACITY_REST),
      transform: [{ scale: 1 + progress * PULSE_SCALE_EXTRA }],
    };
  });

  const gradientColors: [string, string, string] =
    phase === 'emergency'
      ? ['#BA1A1A', '#93000A', '#7F1D1D']
      : phase === 'listening'
        ? ['#0EA5E9', '#0E7CC0', '#006B5F']
        : phase === 'thinking'
          ? ['#0A6399', '#0E7CC0', '#075E8F']
          : phase === 'speaking'
            ? ['#0EA5E9', '#006B5F', '#0A6399']
            : ['#0EA5E9', '#0E7CC0', '#0A6399'];

  const iconName =
    phase === 'emergency'
      ? 'phone'
      : phase === 'speaking'
        ? 'bell'
        : 'mic';

  const waveColor = useMemo(() => {
    if (phase === 'emergency') return colors.danger;
    if (phase === 'idle') return colors.border;
    return colors.primary;
  }, [colors.border, colors.danger, colors.primary, phase]);

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(
        phase === 'emergency'
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Medium
      );
    }
    onPress();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.waveRow} accessible={false}>
        {WAVE_BAR_WEIGHTS.map((weight, idx) => (
          <WaveBar
            key={`wave-${idx}`}
            index={idx}
            weight={weight}
            phase={phase}
            level={level}
            color={waveColor}
          />
        ))}
      </View>

      <View style={styles.orbContainer}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.halo,
            { backgroundColor: gradientColors[0] },
            haloStyle,
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          accessibilityState={{ busy: phase === 'thinking' }}
          onPress={handlePress}
          style={({ pressed }) => [
            styles.orbPressable,
            { opacity: pressed && Platform.OS === 'ios' ? 0.88 : 1 },
          ]}
        >
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.orbGradient}
          >
            <AmenaIcon name={iconName} size={28} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>
      </View>

      <Text
        style={[
          styles.caption,
          { color: phase === 'emergency' ? colors.danger : colors.primaryDeep },
        ]}
        numberOfLines={2}
      >
        {accessibilityLabel}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 34,
    gap: 6,
  },
  waveBar: {
    width: 5,
    height: WAVE_BAR_HEIGHT,
    borderRadius: RADII.pill,
  },
  orbContainer: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    opacity: HALO_OPACITY_INITIAL,
  },
  orbPressable: {
    width: 74,
    height: 74,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    shadowColor: '#0E7CC0',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 5,
  },
  orbGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
