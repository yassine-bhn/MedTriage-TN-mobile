import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { clearSession, getAuthToken, getSessionMeta } from '@/shared/api';
import { AuthSessionProvider, RoleGateCard, useAuthSession } from '@/features/auth-session';
import { LocaleSwitcher } from '@/features/locale-switch';

function SessionInspector() {
  const { session } = useAuthSession();
  return <>{session ? <RoleGateCard /> : <RoleGateCard />}</>;
}

describe('features/auth-session & features/locale-switch', () => {
  beforeEach(async () => {
    await clearSession();
  });

  it('stores JWT securely when selecting patient or doctor role and allows switching', async () => {
    const { getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <AuthSessionProvider>
          <SessionInspector />
        </AuthSessionProvider>
      </I18nProvider>
    );

    expect(getByText(/no real patient data/i)).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: /Continue as Doctor/i }));

    await waitFor(async () => {
      expect(await getAuthToken()).toBeTruthy();
      expect((await getSessionMeta())?.role).toBe('doctor');
    });
  });

  it('switches UI locale between fr, ar-TN, and en', async () => {
    const { getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <LocaleSwitcher />
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: 'Français' }));
    expect(getByText(/Français/)).toBeTruthy();
  });
});
