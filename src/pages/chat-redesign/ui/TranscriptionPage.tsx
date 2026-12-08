import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useChatTheme } from './chatTheme';
import { NotADiagnosis } from './ChatRedesignShared';

const EXAMPLE_TRANSCRIPT = [
  { who: 'assistant', text: 'Bonjour, décrivez-moi vos symptômes.' },
  { who: 'patient', text: 'J’ai de la fièvre et une toux depuis deux jours.' },
  { who: 'assistant', text: 'Avez-vous une douleur dans la poitrine ou du mal à respirer ?' },
  { who: 'patient', text: 'Non, seulement de la fatigue.' },
  { who: 'assistant', text: 'Merci. Vous pouvez ajouter une radio ou une photo, ou lancer l’analyse.' },
] as const;

export function TranscriptionPage({ onBack, onAddImage, onAnalyze, onConfirm }: { onBack?: () => void; onAddImage?: () => void; onAnalyze?: () => void; onConfirm?: () => void }) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <Pressable accessibilityRole="button" onPress={() => onBack?.()} style={styles.back}>
        <Text style={[styles.backText, { color: c.accentText }]}>← Discussion</Text>
      </Pressable>

      <Text style={[styles.h, { color: c.fg }]}>Appel terminé</Text>
      <Text style={[styles.sub, { color: c.muted }]}>Transcription écrite · exemple synthétique</Text>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.msgs}>
        {EXAMPLE_TRANSCRIPT.map((m, i) =>
          m.who === 'patient' ? (
            <View key={i} style={[styles.bubble, { backgroundColor: c.bubble }]}>
              <Text style={{ color: c.fg }}>{m.text}</Text>
            </View>
          ) : (
            <Text key={i} style={[styles.line, { color: c.fg }]}>{m.text}</Text>
          )
        )}

        {/* transcript confirmation mandatory */}
        <Text style={[styles.confirm, { color: c.dangerFg }]}>
          Vérifiez et corrigez la transcription avant l’analyse. Aucune analyse sans confirmation.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (auth?.session && auth.apiClient) {
              void auth.apiClient
                .sendPrototypeCommand('RecordTranscription', { confirmed: true })
                .catch(() => undefined);
            }
            onConfirm?.();
          }}
          style={[styles.secondary, { backgroundColor: c.surface }]}
        >
          <Text style={[styles.secondaryText, { color: c.fg }]}>Confirmer la transcription</Text>
        </Pressable>
      </ScrollView>

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => onAddImage?.()} style={[styles.secondary, { backgroundColor: c.surface }]}>
          <Text style={[styles.secondaryText, { color: c.fg }]}>Ajouter une image</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (auth?.session && auth.apiClient) {
              void auth.apiClient.sendPrototypeCommand('StartAnalysis', {}).catch(() => undefined);
            }
            onAnalyze?.();
          }}
          style={[styles.primary, { backgroundColor: c.accent }]}
        >
          <Text style={styles.primaryText}>Analyser la discussion</Text>
        </Pressable>
      </View>

      <NotADiagnosis />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 20, gap: 18 },
  back: { minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 15 },
  h: { fontSize: 20 },
  sub: { fontSize: 12 },
  scroll: { flex: 1 },
  msgs: { gap: 18, paddingBottom: 12 },
  line: { fontSize: 15, lineHeight: 23 },
  bubble: { alignSelf: 'flex-end', maxWidth: '80%', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 20 },
  confirm: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  actions: { gap: 10 },
  secondary: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '600', fontSize: 15 },
  primary: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '600', fontSize: 15, color: '#FFFFFF' },
});
