import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppLocale, I18nProvider } from '@/shared/i18n';
import { AuthSessionProvider } from '@/features/auth-session';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function AppProviders({
  children,
  initialLocale = 'fr',
}: {
  children: React.ReactNode;
  initialLocale?: AppLocale;
}) {
  return (
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <I18nProvider initialLocale={initialLocale}>
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
