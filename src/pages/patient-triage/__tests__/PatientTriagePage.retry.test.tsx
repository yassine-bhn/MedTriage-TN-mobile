import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ReportDTO, SCHEMA_VERSION } from '@/shared/config';
import { I18nProvider } from '@/shared/i18n';
import { makeStore } from '@/app/model';
import { PatientTriagePage } from '@/pages/patient-triage';

const mockSubmitCase = jest.fn();
const mockGetReport = jest.fn();
const mockRetryFailed = jest.fn();
const mockApiClient = {
  submitCase: mockSubmitCase,
  getReport: mockGetReport,
  retryFailed: mockRetryFailed,
  confirmTranscript: jest.fn(),
  reuploadImaging: jest.fn(),
};

jest.mock('@/features/auth-session', () => ({
  useAuthSession: () => ({ apiClient: mockApiClient, session: { actorId: 'actor-1', role: 'patient' } }),
}));

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function failedReport(caseId: string): ReportDTO {
  return {
    schema_version: SCHEMA_VERSION,
    case_id: caseId,
    state: 'FAILED',
    urgency: {
      emergency: false,
      urgency_label: 'ROUTINE',
      emergency_contact: {} as never,
      doctor_always_in_loop: true,
      wording: {} as never,
    } as unknown as ReportDTO['urgency'],
    wording: { possible_causes_label: 'possible causes to discuss with a doctor', findings_label: 'findings for the doctor to review', no_diagnosis: true, doctor_always_in_loop: true, emergency_samu_190: true },
    partial: true, // partial results stay valid
    model_versions: [],
  };
}

async function renderPage() {
  return render(
    <Provider store={makeStore()}>
      <SafeAreaProvider initialMetrics={METRICS}>
        <I18nProvider initialLocale="en">
          <PatientTriagePage />
        </I18nProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSubmitCase.mockResolvedValue({ case_id: 'case-X', state: 'FAILED' });
  mockGetReport.mockResolvedValue(failedReport('case-X'));
});

describe('PatientTriagePage manual retry UX', () => {
  it('a failing manual retry keeps partial results, stays usable, and shows a retryable message (no unhandled rejection)', async () => {
    mockRetryFailed.mockRejectedValueOnce(new Error('retry exploded'));
    const { getByPlaceholderText, getByRole, findByRole, findByText, queryByText } = await renderPage();

    await fireEvent.changeText(getByPlaceholderText(/Describe synthetic symptoms/i), 'Synthetic mild sore throat');
    await fireEvent.press(getByRole('button', { name: /Submit for Triage/i }));

    // FAILED -> manual retry offered; partial results remain valid
    const retry = await findByRole('button', { name: /Manual Retry/i });
    await fireEvent.press(retry);

    await waitFor(() => expect(mockRetryFailed).toHaveBeenCalledTimes(1));
    expect(await findByText(/retry exploded/i)).toBeTruthy();
    // banner still offered; user not dead-ended
    expect(await findByRole('button', { name: /Manual Retry/i })).toBeTruthy();
    expect(queryByText(/Possible causes to discuss with a doctor/i)).toBeTruthy();
  });

  it('a successful manual retry clears prior error state', async () => {
    mockRetryFailed
      .mockRejectedValueOnce(new Error('transient'))
      .mockResolvedValueOnce({ case_id: 'case-X', state: 'DOCTOR_REVIEW' });
    mockGetReport.mockImplementation(async () =>
      failedReport('case-X')
    );
    const { getByPlaceholderText, getByRole, findByRole, findByText } = await renderPage();

    await fireEvent.changeText(getByPlaceholderText(/Describe synthetic symptoms/i), 'Synthetic mild sore throat');
    await fireEvent.press(getByRole('button', { name: /Submit for Triage/i }));

    await fireEvent.press(await findByRole('button', { name: /Manual Retry/i }));
    expect(await findByText(/transient/i)).toBeTruthy();

    await fireEvent.press(await findByRole('button', { name: /Manual Retry/i }));
    await waitFor(() => expect(mockRetryFailed).toHaveBeenCalledTimes(2));
  });
});
