import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useReducedMotion } from '@/shared/ui';
import { useVoiceCall } from '../model/useVoiceCall';
import { VOICE_CALL_HINT, VOICE_CALL_HINT_NO_TN_VOICE } from '../model/voiceCallCopy';
import { useChatTheme } from './chatTheme';

const WAVE_BARS = 13;

export function AppelVocalPage({ onHangUp }: { onHangUp?: () => void; onToggleMic?: () => void; micOn?: boolean }) {
  const { c, isDark } = useChatTheme();
  const reduceMotion = useReducedMotion();
  const auth = useOptionalAuthSession();
  const call = useVoiceCall();
  const [hint, setHint] = React.useState(VOICE_CALL_HINT);

  const scale = useRef(new Animated.Value(1)).current;
  const ringA = useRef(new Animated.Value(0)).current;
  const ringB = useRef(new Animated.Value(0)).current;
  const bars = useRef(Array.from({ length: WAVE_BARS }, () => new Animated.Value(8))).current;

  useEffect(() => {
    let cancelled = false;
    void Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (cancelled) return;
        const hasTn = voices.some((v) => (v.language ?? '').replace('_', '-').toLowerCase() === 'ar-tn');
        setHint(call.lang === 'ar-TN' && !hasTn ? VOICE_CALL_HINT_NO_TN_VOICE : VOICE_CALL_HINT);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [call.lang]);

  useEffect(() => {
    if (reduceMotion || (call.muted && call.phase === 'listen')) {
      scale.setValue(1);
      return;
    }
    if (call.phase === 'think') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 0.88, duration: 550, useNativeDriver: false }),
          Animated.timing(scale, { toValue: 1, duration: 550, useNativeDriver: false }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }
    if (call.phase !== 'listen' && call.phase !== 'speak') return;
    let raf = 0;
    let lvl = 0;
    const tick = (now: number) => {
      const tt = now / 1000;
      const target =
        call.phase === 'speak'
          ? Math.max(0, Math.sin(tt * 7) * 0.45 + Math.sin(tt * 13.7) * 0.3 + 0.35)
          : 0.28 + Math.abs(Math.sin(tt * 2.2)) * 0.35;
      lvl += (target - lvl) * 0.25;
      scale.setValue(1 + lvl * 0.28);
      bars.forEach((bar, i) => {
        bar.setValue(8 + Math.abs(Math.sin(tt * 6 + i * 0.7)) * 42 * Math.min(1, lvl * 1.6 + 0.08));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bars, call.muted, call.phase, reduceMotion, scale]);

  useEffect(() => {
    const showRings = call.phase === 'listen' && !call.muted && !reduceMotion;
    if (!showRings) {
      ringA.setValue(0);
      ringB.setValue(0);
      return;
    }
    const loop = (value: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, { toValue: 1, duration: 2200, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      );
    const a = loop(ringA, 0);
    const b = loop(ringB, 1100);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [call.muted, call.phase, reduceMotion, ringA, ringB]);

  const close = () => {
    call.stopCall();
    if (auth?.session && auth.apiClient) {
      void auth.apiClient.sendPrototypeCommand('EndVoiceCall', {}).catch(() => undefined);
    }
    onHangUp?.();
  };

  const iconColor = isDark ? c.fg : c.fg;
  const mutedIcon = call.muted ? c.bg : iconColor;
  const ringStyle = (value: Animated.Value) => ({
    opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
    transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
  });

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]} accessibilityLabel="Conversation vocale">
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Réduire"
          onPress={close}
          style={[styles.ic, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : c.surface, borderColor: c.border }]}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M6 9l6 6 6-6" />
          </Svg>
        </Pressable>
        <Text style={[styles.title, { color: c.fg }]}>Appel vocal</Text>
        <Text style={[styles.clock, { color: c.muted }]}>{call.clock}</Text>
      </View>

      <View style={styles.stage}>
        <View pointerEvents="none" style={[styles.wash, { backgroundColor: c.glow }]} />
        {call.phase === 'listen' && !call.muted ? (
          <>
            <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: c.accentText }, ringStyle(ringA)]} />
            <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: c.accentText }, ringStyle(ringB)]} />
          </>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toucher pour interrompre"
          onPress={call.onOrbPress}
          style={call.muted ? styles.orbMuted : undefined}
        >
          <Animated.View style={{ transform: [{ scale }] }}>
            <LinearGradient
              colors={c.gradient}
              start={{ x: 0.35, y: 0.3 }}
              end={{ x: 1, y: 1 }}
              style={[styles.orb, { shadowColor: c.accent, opacity: call.muted ? 0.45 : 1 }]}
            />
          </Animated.View>
        </Pressable>
        <View pointerEvents="none" style={styles.wave}>
          {bars.map((bar, i) => (
            <Animated.View key={i} style={[styles.bar, { backgroundColor: '#FFFFFF', height: bar }]} />
          ))}
        </View>
      </View>

      <Text style={[styles.status, { color: c.muted }]}>{call.status}</Text>
      <Text
        style={[
          styles.cap,
          { color: call.captionMine ? c.muted : c.fg, fontSize: call.captionMine ? 16 : 19 },
          call.lang === 'ar-TN' ? styles.rtl : null,
        ]}
      >
        {call.caption}
      </Text>

      <View style={styles.ctrl}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Couper le micro"
          accessibilityState={{ selected: call.muted }}
          onPress={call.onToggleMute}
          style={[
            styles.ctrlBtn,
            {
              backgroundColor: call.muted ? c.fg : isDark ? 'rgba(255,255,255,0.10)' : c.surface,
              borderColor: c.border,
            },
          ]}
        >
          <MicIcon color={mutedIcon} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Raccrocher"
          onPress={close}
          style={[styles.ctrlBtn, { backgroundColor: c.dangerFg, borderColor: 'transparent' }]}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={isDark ? c.bg : '#FFFFFF'} strokeWidth={1.8} strokeLinecap="round">
            <Path d="M6 6l12 12M18 6L6 18" />
          </Svg>
        </Pressable>
      </View>

      <Text style={[styles.hint, { color: c.muted }]}>{hint}</Text>
    </View>
  );
}

function MicIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Rect x={9} y={3} width={6} height={12} rx={3} />
      <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 26 },
  top: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ic: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  clock: { width: 48, fontSize: 13, textAlign: 'right' },
  stage: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
  wash: { position: 'absolute', width: 280, height: 280, borderRadius: 140 },
  ring: { position: 'absolute', width: 198, height: 198, borderRadius: 99, borderWidth: 2 },
  orb: { width: 170, height: 170, borderRadius: 85, shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  orbMuted: { opacity: 0.55 },
  wave: { position: 'absolute', height: 60, flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: { width: 6, borderRadius: 3 },
  status: { fontSize: 15, height: 22, marginBottom: 10 },
  cap: { minHeight: 96, width: '100%', textAlign: 'center', lineHeight: 26, paddingHorizontal: 6 },
  rtl: { writingDirection: 'rtl' },
  ctrl: { flexDirection: 'row', gap: 28, marginTop: 18, alignItems: 'center' },
  ctrlBtn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  hint: { fontSize: 11.5, marginTop: 14, textAlign: 'center' },
});
