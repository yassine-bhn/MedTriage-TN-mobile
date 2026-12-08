import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrototypeAnalysisStep } from '@/shared/config';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useChatTheme } from './chatTheme';
import { NotADiagnosis } from './ChatRedesignShared';

const DEFAULT_PROTO_CASE_ID = '00000000-0000-4000-8000-000000000001';

export function AnalysePage({
  caseId = DEFAULT_PROTO_CASE_ID,
  onViewReport,
  transcriptDone = true,
  imageReceived = true,
  reportWriting = false,
  failed = false,
  onRetry,
}: {
  caseId?: string;
  onViewReport?: () => void;
  transcriptDone?: boolean;
  imageReceived?: boolean;
  reportWriting?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  const [remoteSteps, setRemoteSteps] = useState<PrototypeAnalysisStep[] | null>(null);
  const [remoteFailed, setRemoteFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!auth?.session || !auth.apiClient?.getPrototypeAnalysisStatus) return;
    let active = true;
    auth.apiClient
      .getPrototypeAnalysisStatus(caseId)
      .then((dto) => {
        if (!active) return;
        setRemoteSteps(dto.steps);
        setRemoteFailed(dto.failed);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [auth, caseId]);

  const effectiveTranscriptDone = remoteSteps?.find((s) => s.key === 'transcription')?.done ?? transcriptDone;
  const effectiveImageReceived = remoteSteps?.find((s) => s.key === 'image')?.done ?? imageReceived;
  const effectiveReportWriting = remoteSteps?.find((s) => s.key === 'report')?.done ?? reportWriting;
  const effectiveFailed = failed || remoteFailed;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.root}>
      <Text style={[styles.h, { color: c.fg }]}>Analyse en cours…</Text>
      <Text style={[styles.sub, { color: c.muted }]}>
        Votre discussion et vos images sont préparées pour le rapport.
      </Text>
      <View style={styles.list}>
        <View style={[styles.item, { backgroundColor: c.surface }]}>
          <Text style={[styles.itemText, { color: effectiveTranscriptDone ? c.fg : c.muted }]}>
            {effectiveTranscriptDone ? '✓' : '…'} Transcription de la discussion
          </Text>
        </View>
        <View style={[styles.item, { backgroundColor: c.surface }]}>
          <Text style={[styles.itemText, { color: effectiveImageReceived ? c.fg : c.muted }]}>
            {effectiveImageReceived ? '✓' : '…'} Image reçue
          </Text>
        </View>
        <View style={[styles.item, { backgroundColor: c.surface }]}>
          <Text style={[styles.itemText, styles.bold, { color: effectiveReportWriting ? c.fg : c.muted }]}>
            {effectiveReportWriting ? '…' : '·'} Rédaction du rapport
          </Text>
        </View>
      </View>
      {/* partial results valid; FAILED keeps partial + safe retry; no silent drop */}
      {effectiveFailed ? (
        <View style={[styles.failed, { borderColor: c.dangerFg, backgroundColor: c.dangerBg }]}>
          <Text style={{ color: c.dangerFg, fontWeight: '700' }}>Analyse incomplète.</Text>
          <Text style={{ color: c.dangerFg2 }}>Les résultats partiels restent valides. Vous pouvez réessayer.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (auth?.session && auth.apiClient?.sendPrototypeCommand) {
                void auth.apiClient.sendPrototypeCommand('StartAnalysis', { retry: true }).catch(() => undefined);
              }
              onRetry?.();
            }}
            style={[styles.retry, { backgroundColor: c.surface }]}
          >
            <Text style={{ color: c.accentText, fontWeight: '700' }}>Réessayer</Text>
          </Pressable>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voir le rapport (démo)"
        onPress={() => onViewReport?.()}
        style={[styles.cta, { backgroundColor: c.accent }]}
      >
        <Text style={styles.ctaText}>Voir le rapport (démo)</Text>
      </Pressable>
      <NotADiagnosis />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 64, paddingHorizontal: 24, paddingBottom: 24, gap: 24 },
  h: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 13, lineHeight: 19 },
  list: { gap: 12 },
  item: { padding: 18, borderRadius: 18 },
  itemText: { fontSize: 15 },
  bold: { fontWeight: '700' },
  failed: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 10 },
  retry: { minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  cta: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
