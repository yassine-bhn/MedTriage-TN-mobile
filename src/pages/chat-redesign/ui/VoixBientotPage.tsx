import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useChatTheme } from './chatTheme';
import { NotADiagnosis } from './ChatRedesignShared';

const WAVE_PATH =
  'M10 70v20M34 55v50M58 30v100M82 60v40M106 15v130M130 45v70M154 65v30M178 25v110M202 50v60M226 10v140M250 55v50M274 35v90M298 65v30M322 72v16';

export function VoixBientotPage({ onBack }: { onBack?: () => void }) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!auth?.session || !auth.apiClient?.reserveVoiceAnalysis) return;
    void auth.apiClient.reserveVoiceAnalysis().catch(() => undefined);
  }, [auth]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Revenir au rapport"
        onPress={() => onBack?.()}
        style={styles.back}
      >
        <Text style={{ color: c.accentText, fontWeight: '600' }}>← Rapport</Text>
      </Pressable>

      <Text style={[styles.h, { color: c.fg }]}>Analyse de la voix</Text>
      <View style={[styles.badge, { backgroundColor: c.bubble }]}>
        <Text style={{ color: c.fg, fontSize: 13 }}>Bientôt · modèle non entraîné</Text>
      </View>

      <View
        style={styles.waveWrap}
        accessibilityRole="image"
        accessibilityLabel="Illustration d'une onde vocale"
      >
        <Svg width="100%" height={160} viewBox="0 0 342 160" preserveAspectRatio="xMidYMid meet">
          <Path d={WAVE_PATH} fill="none" stroke={c.wave} strokeWidth={6} strokeLinecap="round" />
        </Svg>
      </View>

      <Text style={[styles.body, { color: c.fg }]}>
        Lisez à voix haute : « Aujourd’hui, je décris comment je me sens. »
      </Text>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        onPress={() => setAccepted(!accepted)}
        style={styles.check}
        hitSlop={8}
      >
        <View
          style={[
            styles.box,
            { borderColor: accepted ? c.accent : c.border, backgroundColor: accepted ? c.accent : c.surface },
          ]}
        >
          {accepted ? <Text style={{ color: '#FFFFFF', fontSize: 13 }}>✓</Text> : null}
        </View>
        <Text style={[styles.checkText, { color: c.fg }]}>J’accepte l’enregistrement de ma voix.</Text>
      </Pressable>

      {/* disabled; no real voice-analysis model; no medical claims from voice; consent has no effect in this version */}
      <View
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        style={[styles.record, { backgroundColor: c.fg }]}
      >
        <Text style={{ color: c.bg, fontSize: 15, fontWeight: '600' }}>Enregistrer (démo)</Text>
      </View>

      <Text style={[styles.note, { color: c.muted }]}>
        Aucun résultat médical n’est tiré de la voix dans cette version.
      </Text>
      <NotADiagnosis />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 24, paddingHorizontal: 24, paddingBottom: 24, gap: 24 },
  back: { minHeight: 44, justifyContent: 'center' },
  h: { fontSize: 22, fontWeight: '800' },
  badge: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 14 },
  waveWrap: { height: 160, justifyContent: 'center' },
  body: { fontSize: 16, lineHeight: 24 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  box: { width: 22, height: 22, borderWidth: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontSize: 14, flex: 1 },
  record: { marginTop: 'auto', height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 13, lineHeight: 18 },
});
