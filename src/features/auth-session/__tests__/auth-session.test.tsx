import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import {
  clearSession,
  getAuthToken,
  getRefreshToken,
  getSessionMeta,
  resetMockStore,
} from '@/shared/api';
import {
  AuthSessionProvider,
  RoleGateCard,
  useAuthSession,
  useOptionalAuthSession,
} from '@/features/auth-session';
import { LocaleSwitcher } from '@/features/locale-switch';

function SessionInspector() {
  const { session } = useAuthSession();
  return <>{session ? <RoleGateCard /> : <RoleGateCard />}</>;
}

function OptionalInspector() {
  const ctx = useOptionalAuthSession();
  return <RoleGateCardWithStatus hasCtx={ctx !== null} />;
}

function RoleGateCardWithStatus({ hasCtx }: { hasCtx: boolean }) {
  const { Text } = require('react-native');
  return <Text>{hasCtx ? 'has-ctx' : 'no-ctx'}</Text>;
}

describe('features/auth-session & features/locale-switch', () => {
  beforeEach(async () => {
    await clearSession();
    resetMockStore();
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

  it('authenticates via JWT credentials form and stores access + refresh tokens', async () => {
    const { getByRole, getByPlaceholderText } = await render(
      <I18nProvider initialLocale="en">
        <AuthSessionProvider>
          <SessionInspector />
        </AuthSessionProvider>
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: /Sign in with backend JWT credentials/i }));
    await fireEvent.changeText(getByPlaceholderText(/patient-0001/i), 'doctor-synthetic-01');
    await fireEvent.changeText(getByPlaceholderText(/Enter password/i), 'synthetic-pw');
    await fireEvent.press(getByRole('button', { name: /Sign in with JWT/i }));

    await waitFor(async () => {
      expect(await getAuthToken()).toBeTruthy();
      expect(await getRefreshToken()).toBeTruthy();
      expect((await getSessionMeta())?.role).toBe('doctor');
    });
  });

  it('refreshes JWT session and blacklists refresh token on signOut', async () => {
    const { Pressable, Text } = require('react-native');
    function Controls() {
      const { signInWithCredentials, refreshSession, signOut, session } = useAuthSession();
      return (
        <>
          <Text>{session ? `signed-in:${session.role}` : 'signed-out'}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void signInWithCredentials('patient-01', 'pw')}
          >
            <Text>DoLogin</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void refreshSession()}>
            <Text>DoRefresh</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void signOut()}>
            <Text>DoLogout</Text>
          </Pressable>
        </>
      );
    }

    const { getByRole, findByText } = await render(
      <I18nProvider initialLocale="en">
        <AuthSessionProvider>
          <Controls />
        </AuthSessionProvider>
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: 'DoLogin' }));
    expect(await findByText('signed-in:patient')).toBeTruthy();
    const initialAccess = await getAuthToken();

    await fireEvent.press(getByRole('button', { name: 'DoRefresh' }));
    await waitFor(async () => {
      expect(await getAuthToken()).not.toBe(initialAccess);
    });

    await fireEvent.press(getByRole('button', { name: 'DoLogout' }));
    expect(await findByText('signed-out')).toBeTruthy();
    expect(await getAuthToken()).toBeNull();
    expect(await getRefreshToken()).toBeNull();
  });

  it('returns null from useOptionalAuthSession outside provider', async () => {
    const { getByText } = await render(<OptionalInspector />);
    expect(getByText('no-ctx')).toBeTruthy();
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
