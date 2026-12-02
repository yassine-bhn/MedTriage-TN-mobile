import React, { createContext, useContext, useState } from 'react';
import { AppLocale, getTranslations, TranslationBundle } from './translations';

interface I18nContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  t: TranslationBundle;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'fr',
  setLocale: () => undefined,
  t: getTranslations('fr'),
});

export function I18nProvider({
  children,
  initialLocale = 'fr',
}: {
  children: React.ReactNode;
  initialLocale?: AppLocale;
}) {
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const t = getTranslations(locale);

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  return useContext(I18nContext);
}
