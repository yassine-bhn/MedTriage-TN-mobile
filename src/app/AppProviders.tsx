import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AppLocale, I18nProvider } from '@/shared/i18n';
import { AuthSessionProvider } from '@/features/auth-session';
import { AppStore, makeStore } from './model';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function AppProviders({
  children,
  initialLocale = 'fr',
  store: storeProp,
}: {
  children: React.ReactNode;
  initialLocale?: AppLocale;
  /** Override the per-instance Redux Toolkit store (tests / storybook). */
  store?: AppStore;
}) {
  // One Redux Toolkit store per app instance; never a module singleton (test isolation).
  const [ownStore] = useState<AppStore>(() => makeStore());
  const store = storeProp ?? ownStore;

  return (
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
        <I18nProvider initialLocale={initialLocale}>
          <AuthSessionProvider>{children}</AuthSessionProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
