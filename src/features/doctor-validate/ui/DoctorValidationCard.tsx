import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIconTile, RADII, TouchButton, useAppTheme } from '@/shared/ui';

export interface DoctorValidationCardProps {
  caseId: string;
  onValidate: (input: { finalLabel: string; signature: string }) => Promise<void>;
  onReject: (reason: string) => Promise<void>;
}

/** Amena-styled doctor validation & follow-up card (DOCTOR_REVIEW -> VALIDATED). */
export function DoctorValidationCard({
  caseId,
  onValidate,
  onReject,
}: DoctorValidationCardProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [finalLabel, setFinalLabel] = useState('');
  const [signature, setSignature] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleValidate = async () => {
    if (!finalLabel.trim() || !signature.trim()) {
      setError('Final review label and opaque signature token are required.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onValidate({ finalLabel: finalLabel.trim(), signature: signature.trim() });
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setError('A synthetic follow-up reason is required to return this case.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onReject(rejectReason.trim());
    } finally {
      setBusy(false);
    }
  };

  return (
    <AmenaCard>
      <View style={styles.headerRow}>
        <AmenaIconTile icon="stethoscope" tone="info" size={38} />
        <View style={styles.flexOne}>
          <Text style={[styles.title, { color: colors.text }]}>{t.doctor.validateHeading}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{`Case: ${caseId}`}</Text>
        </View>
      </View>

      <View style={[styles.infoStrip, { backgroundColor: colors.infoSurface }]}>
        <Text style={[styles.infoText, { color: colors.primaryDeep }]}>
          {t.doctor.l5ViewerNote}
        </Text>
      </View>

      <TextInput
        value={finalLabel}
        onChangeText={setFinalLabel}
        placeholder={t.doctor.finalLabelPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t.doctor.finalLabelPlaceholder}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
        ]}
      />

      <TextInput
        value={signature}
        onChangeText={setSignature}
        placeholder={t.doctor.signaturePlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t.doctor.signaturePlaceholder}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
        ]}
      />

      <TouchButton
        label={t.doctor.validateButton}
        loading={busy}
        onPress={() => void handleValidate()}
      />

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <TextInput
        value={rejectReason}
        onChangeText={setRejectReason}
        placeholder={t.doctor.rejectReasonPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t.doctor.rejectReasonPlaceholder}
        style={[
          styles.input,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
        ]}
      />

      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}

      <TouchButton
        label={t.doctor.rejectButton}
        variant="dangerOutline"
        loading={busy}
        onPress={() => void handleReject()}
      />
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flexOne: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  meta: {
    fontSize: 12,
  },
  infoStrip: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  error: {
    fontSize: 13,
    fontWeight: '600',
  },
});
