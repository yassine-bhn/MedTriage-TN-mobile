import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppLocale } from '@/shared/i18n';
import { AppProviders } from './AppProviders';
import { RootNavigator } from './RootNavigator';

export function App({ initialLocale = 'fr' }: { initialLocale?: AppLocale }) {
  return (
    <AppProviders initialLocale={initialLocale}>
      <StatusBar style="auto" />
      <RootNavigator />
    </AppProviders>
  );
}
