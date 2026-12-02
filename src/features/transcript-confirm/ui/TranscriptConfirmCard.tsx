import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, RADII, StatusBadge, TouchButton, useAppTheme } from '@/shared/ui';

export interface TranscriptConfirmCardProps {
  initialTranscript: string;
  onConfirm: (confirmedText: string) => Promise<void>;
  confirming?: boolean;
}

/** Amena-styled mandatory transcript confirmation card (NEEDS_CONFIRMATION). */
export function TranscriptConfirmCard({
  initialTranscript,
  onConfirm,
  confirming = false,
}: TranscriptConfirmCardProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initialTranscript);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setError('Confirmed transcript text is required before triage continues.');
      return;
    }
    setError(null);
    await onConfirm(trimmed);
  };

  return (
    <AmenaCard tone="warning">
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.triage.confirmHeading}</Text>
        <StatusBadge label="NEEDS_CONFIRMATION" tone="warning" />
      </View>
      <Text style={[styles.instructions, { color: colors.textMuted }]}>
        {t.triage.confirmInstructions}
      </Text>

      <TextInput
        multiline
        value={draft}
        onChangeText={setDraft}
        accessibilityLabel={t.triage.confirmHeading}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.primary, backgroundColor: colors.surface },
        ]}
      />

      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}

      <TouchButton
        label={t.triage.confirmButton}
        loading={confirming}
        onPress={() => void handleConfirm()}
      />
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  instructions: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  input: {
    minHeight: 88,
    borderWidth: 1.5,
    borderRadius: RADII.input,
    padding: 14,
    fontSize: 15,
    lineHeight: 21,
    textAlignVertical: 'top',
  },
  error: {
    fontSize: 13,
    fontWeight: '600',
  },
});
