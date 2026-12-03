import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from './theme';
import { TouchButton } from './TouchButton';
import { useTranslation } from '@/shared/i18n';
import { Spinner } from './Spinner';

export type StateViewKind = 'loading' | 'empty' | 'error' | 'offline';

export interface StateViewProps {
  state: StateViewKind;
  title: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** Uniform empty / error / offline / loading (amena-mobile v1 leaves these unmocked). No diagnosis. Safe retry. */
export function StateView({ state, title, message, onRetry, retryLabel }: StateViewProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const label = retryLabel ?? t.common.retry;
  const isError = state === 'error' || state === 'offline';
  return (
    <View style={styles.wrap} accessibilityRole={isError ? 'alert' : undefined}
      accessibilityState={{ busy: state === 'loading' }}
      accessibilityLiveRegion="polite">
      {state === 'loading' ? <Spinner color={colors.primary} /> : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}
      {onRetry && state !== 'loading' ? (
        <TouchButton label={label} variant="outline" onPress={onRetry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  message: { fontSize: 13, textAlign: 'center' },
});
