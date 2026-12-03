import React from 'react';
import { Dimensions } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { makeStore } from '@/app/model';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { I18nProvider } from '@/shared/i18n';
import { clearSession, resetMockStore, saveSession } from '@/shared/api';
import { AuthSessionProvider } from '@/features/auth-session';
import { PatientTriagePage } from '@/pages/patient-triage';
import { PatientCasesPage } from '@/pages/patient-cases';
import { DoctorQueuePage } from '@/pages/doctor-queue';
import { DoctorReviewPage } from '@/pages/doctor-review';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function TestShell({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={makeStore()}>
      <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
        <I18nProvider initialLocale="en">
          <AuthSessionProvider>{children}</AuthSessionProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

describe('Pages detailed interactions & tablet split-views', () => {
  beforeEach(async () => {
    await clearSession();
    resetMockStore();
    jest.restoreAllMocks();
    await saveSession({
      token: 'synthetic-jwt-token',
      actorId: 'actor-synthetic-doctor-0001',
      role: 'doctor',
    });
  });

  it('PatientTriagePage handles Siri-style voice permission and Imaging mode ReuploadImaging', async () => {
    const onCaseCreated = jest.fn();
    const { getByRole, findAllByText } = await render(
      <TestShell>
        <PatientTriagePage onCaseCreated={onCaseCreated} />
      </TestShell>
    );

    await fireEvent.press(getByRole('button', { name: /Tap to talk/i }));
    await waitFor(() => {
      expect(ExpoSpeechRecognitionModule.requestPermissionsAsync).toHaveBeenCalled();
    });

    await fireEvent.press(getByRole('button', { name: /^Imaging$/i }));
    await fireEvent.press(getByRole('button', { name: /Request Re-upload/i }));
    expect((await findAllByText('NEEDS_REUPLOAD')).length).toBeGreaterThanOrEqual(1);
    expect(onCaseCreated).toHaveBeenCalled();

    await fireEvent.press(getByRole('button', { name: 'Text' }));
    expect(getByRole('button', { name: /Submit for Triage/i })).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Imaging' }));
    expect(getByRole('button', { name: /Select Synthetic Image/i })).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Voice Talk' }));
  });

  it('PatientCasesPage tablet split-view displays master list and ReportView', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 1024,
      height: 768,
      scale: 2,
      fontScale: 1,
    });

    const { findByText, findAllByText, getByRole } = await render(
      <TestShell>
        <PatientCasesPage caseIds={['case-synthetic-0001']} onOpenCase={jest.fn()} />
      </TestShell>
    );

    expect(await findByText('case-synthetic-0001')).toBeTruthy();
    expect(await findByText(/Possible causes to discuss with a doctor/i)).toBeTruthy();
    expect((await findAllByText(/190/)).length).toBeGreaterThanOrEqual(1);

    await fireEvent.press(getByRole('button', { name: 'In review' }));
    expect(await findByText('case-synthetic-0001')).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Emergency' }));
    expect(await findByText(/No results/i)).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: /^All/ }));
    expect(await findByText('case-synthetic-0001')).toBeTruthy();
  });

  it('DoctorQueuePage tablet split-view supports ValidateReport and RejectReport', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 1024,
      height: 768,
      scale: 2,
      fontScale: 1,
    });

    const { getByPlaceholderText, getByRole, findByText } = await render(
      <TestShell>
        <DoctorQueuePage onSelectCase={jest.fn()} />
      </TestShell>
    );

    const reasonInput = await waitFor(() =>
      getByPlaceholderText(/Synthetic rejection reason/i)
    );
    await fireEvent.changeText(reasonInput, 'Synthetic follow-up needed');
    await fireEvent.press(getByRole('button', { name: /Return for Follow-up/i }));

    expect(await findByText(/Doctor follow-up requested: Synthetic follow-up needed/i)).toBeTruthy();

    await fireEvent.changeText(
      getByPlaceholderText(/Doctor final review label/i),
      'Synthetic cleared'
    );
    await fireEvent.changeText(
      getByPlaceholderText(/Opaque synthetic signature token/i),
      'sig-synthetic-001'
    );
    await fireEvent.press(getByRole('button', { name: /Validate & Sign/i }));

    expect(await findByText('VALIDATED')).toBeTruthy();
  });

  it('DoctorReviewPage supports RejectReport directly on phone view', async () => {
    const { getByPlaceholderText, getByRole, findByText } = await render(
      <TestShell>
        <DoctorReviewPage caseId="case-synthetic-0001" />
      </TestShell>
    );

    const reasonInput = await waitFor(() =>
      getByPlaceholderText(/Synthetic rejection reason/i)
    );
    await fireEvent.changeText(reasonInput, 'Synthetic imaging unclear');
    await fireEvent.press(getByRole('button', { name: /Return for Follow-up/i }));

    expect(await findByText(/Doctor follow-up requested: Synthetic imaging unclear/i)).toBeTruthy();
  });
});
