import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { AmenaIcon, RADII, SPACING, useAppTheme } from '@/shared/ui';
import { VoicePhase } from '../model/voiceDialogue';

export interface VoiceOrbProps {
  phase: VoicePhase;
  audioLevel: number;
  accessibilityLabel: string;
  accessibilityHint?: string;
  onPress: () => void;
}

const WAVE_BAR_WEIGHTS = [0.45, 0.72, 1.0, 0.85, 0.6];

export const VoiceOrb = React.memo(function VoiceOrb({
  phase,
  audioLevel,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: VoiceOrbProps) {
  const { colors } = useAppTheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const haloOpacity = useRef(new Animated.Value(0.32)).current;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(Boolean(enabled));
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      pulseAnim.setValue(1);
      haloOpacity.setValue(0.25);
      return;
    }

    if (phase === 'listening' || phase === 'speaking' || phase === 'emergency') {
      const duration = phase === 'emergency' ? 450 : phase === 'listening' ? 750 : 950;
      const loop = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.16,
              duration,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(haloOpacity, {
              toValue: 0.62,
              duration,
              useNativeDriver: true,
            }),
            Animated.timing(haloOpacity, {
              toValue: 0.22,
              duration,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      loop.start();
      return () => loop.stop();
    }

    pulseAnim.setValue(1);
    haloOpacity.setValue(0.22);
    return undefined;
  }, [haloOpacity, phase, pulseAnim, reduceMotion]);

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
        {WAVE_BAR_WEIGHTS.map((weight, idx) => {
          const activeFactor =
            phase === 'listening'
              ? Math.max(0.25, audioLevel * weight)
              : phase === 'speaking'
                ? 0.58 * weight
                : phase === 'thinking'
                  ? 0.35 * weight
                  : 0.16;
          const barHeight = Math.round(8 + activeFactor * 24);
          return (
            <View
              key={`wave-${idx}`}
              style={[
                styles.waveBar,
                {
                  height: barHeight,
                  backgroundColor:
                    phase === 'emergency'
                      ? colors.danger
                      : phase === 'idle'
                        ? colors.border
                        : colors.primary,
                },
              ]}
            />
          );
        })}
      </View>

      <View style={styles.orbContainer}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.halo,
            {
              backgroundColor: gradientColors[0],
              opacity: haloOpacity,
              transform: [{ scale: pulseAnim }],
            },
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
