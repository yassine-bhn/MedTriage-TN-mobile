import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIconTile, RADII, TouchButton, useAppTheme } from '@/shared/ui';

const FOLLOW_UP_OPTIONS = ['Fever', 'Cough', 'Headache', 'Shortness of breath'] as const;

export interface TextTriageFormProps {
  onSubmit: (input: { transcript: string; followUps: string[] }) => Promise<void>;
  submitting?: boolean;
}

/** Amena-styled symptom text intake + pill follow-up chips. */
export function TextTriageForm({ onSubmit, submitting = false }: TextTriageFormProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [selectedFollowUps, setSelectedFollowUps] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleFollowUp = (item: string) => {
    setSelectedFollowUps((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setValidationError('Symptom description is required.');
      return;
    }
    setValidationError(null);
    const combined =
      selectedFollowUps.length > 0
        ? `${trimmed} [follow-ups: ${selectedFollowUps.join(', ')}]`
        : trimmed;
    await onSubmit({ transcript: combined, followUps: selectedFollowUps });
  };

  return (
    <AmenaCard>
      <View style={styles.headerRow}>
        <AmenaIconTile icon="fileText" tone="success" size={38} />
        <Text style={[styles.title, { color: colors.text }]}>{t.triage.textFallbackHeading}</Text>
      </View>

      <TextInput
        multiline
        numberOfLines={3}
        value={text}
        onChangeText={setText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={t.triage.textPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t.triage.textFallbackHeading}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: focused ? colors.primary : colors.border,
            backgroundColor: colors.background,
          },
        ]}
      />

      <Text style={[styles.subTitle, { color: colors.textMuted }]}>
        {t.triage.followUpHeading.toUpperCase()}
      </Text>
      <View style={styles.chipRow}>
        {FOLLOW_UP_OPTIONS.map((item) => {
          const active = selectedFollowUps.includes(item);
          return (
            <TouchButton
              key={item}
              label={item}
              variant={active ? 'primary' : 'outline'}
              compact
              onPress={() => toggleFollowUp(item)}
              style={styles.chip}
            />
          );
        })}
      </View>

      {validationError ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          {validationError}
        </Text>
      ) : null}

      <TouchButton
        label={t.triage.submitButton}
        loading={submitting}
        onPress={() => void handleSubmit()}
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
  title: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
  },
  subTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  input: {
    minHeight: 92,
    borderWidth: 1.5,
    borderRadius: RADII.input,
    padding: 14,
    fontSize: 15,
    lineHeight: 21,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
  },
  error: {
    fontSize: 13,
    fontWeight: '600',
  },
});
