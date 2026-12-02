import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppLocale, getTranslations, SUPPORTED_LOCALES, useTranslation } from '@/shared/i18n';
import { TouchButton } from '@/shared/ui';

/** Amena pill-style locale selector (Français / تونسي Derja / English). */
export function LocaleSwitcher() {
  const { locale, setLocale } = useTranslation();

  return (
    <View style={styles.row}>
      {SUPPORTED_LOCALES.map((code: AppLocale) => {
        const label = getTranslations(code).localeLabel;
        const active = code === locale;
        return (
          <TouchButton
            key={code}
            label={label}
            variant={active ? 'primary' : 'outline'}
            compact
            onPress={() => setLocale(code)}
            style={styles.button}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flexGrow: 1,
    borderRadius: 999,
  },
});
