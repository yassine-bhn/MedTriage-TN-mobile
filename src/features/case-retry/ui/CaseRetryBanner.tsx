import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIcon, TouchButton, useAppTheme } from '@/shared/ui';

export interface CaseRetryBannerProps {
  partial?: boolean;
  onRetry: () => Promise<void>;
}

/** Amena-styled FAILED manual retry card. */
export function CaseRetryBanner({ partial = false, onRetry }: CaseRetryBannerProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await onRetry();
    } catch {
      // Retry failures are surfaced by the caller; never emit an unhandled rejection.
    } finally {
      setRetrying(false);
    }
  };

  return (
    <AmenaCard tone="danger">
      <View accessibilityRole="alert" style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: colors.surface }]}>
          <AmenaIcon name="alert" size={18} color={colors.danger} />
        </View>
        <View style={styles.textCol}>
          <Text style={[styles.title, { color: colors.danger }]}>
            FAILED — Manual retry required
          </Text>
          {partial ? (
            <Text style={[styles.body, { color: colors.text }]}>{t.report.partialWarning}</Text>
          ) : null}
        </View>
      </View>
      <TouchButton
        label={t.report.retryButton}
        variant="danger"
        loading={retrying}
        onPress={() => void handleRetry()}
      />
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textCol: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    fontSize: 13,
    lineHeight: 18,
  },
});
