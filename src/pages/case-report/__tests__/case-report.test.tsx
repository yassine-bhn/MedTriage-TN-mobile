import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider } from '@/shared/i18n';
import { clearSession, resetMockStore, saveSession } from '@/shared/api';
import { handleMockCommand } from '@/shared/api/mockTransport';
import { AuthSessionProvider } from '@/features/auth-session';
import { CaseReportPage } from '@/pages/case-report';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <I18nProvider initialLocale="en">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

describe('pages/case-report state-driven flows', () => {
  beforeEach(async () => {
    await clearSession();
    resetMockStore();
    await saveSession({
      token: 'synthetic-jwt-patient',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });
  });

  it('handles NEEDS_REUPLOAD -> ReuploadImaging and displays reason', async () => {
    handleMockCommand('ReuploadImaging', {
      case_id: 'case-synthetic-reup-1',
      idempotency_key: 'idem-1',
      reason: 'Motion blur on synthetic slice',
    });

    const { findAllByText, getByRole } = await render(
      <Wrapper>
        <CaseReportPage caseId="case-synthetic-reup-1" />
      </Wrapper>
    );

    expect((await findAllByText(/Motion blur on synthetic slice/i)).length).toBeGreaterThanOrEqual(1);
    await fireEvent.press(getByRole('button', { name: /Request Re-upload/i }));
    await waitFor(async () => {
      expect((await findAllByText('NEEDS_REUPLOAD')).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('handles RetryFailed -> CREATED and renders symptom resubmission inputs', async () => {
    handleMockCommand('RetryFailed', {
      case_id: 'case-synthetic-retry-1',
      idempotency_key: 'idem-2',
    });

    const { findByText } = await render(
      <Wrapper>
        <CaseReportPage caseId="case-synthetic-retry-1" />
      </Wrapper>
    );

    expect(await findByText('CREATED')).toBeTruthy();
    expect(await findByText(/Text Input \(Fallback\)/i)).toBeTruthy();
  });
});
