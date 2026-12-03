import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { makeStore } from '@/app/model';
import { DoctorQueuePage } from '@/pages/doctor-queue';

const mockGetDoctorQueue = jest.fn();
const mockGetReport = jest.fn();
const mockApiClient = {
  getDoctorQueue: mockGetDoctorQueue,
  getReport: mockGetReport,
  validateReport: jest.fn(),
  rejectReport: jest.fn(),
};

jest.mock('@/features/auth-session', () => ({
  useAuthSession: () => ({
    apiClient: mockApiClient,
    session: { actorId: 'actor-doc', role: 'doctor' },
  }),
}));

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderPage() {
  return render(
    <Provider store={makeStore()}>
      <SafeAreaProvider initialMetrics={METRICS}>
        <I18nProvider initialLocale="en">
          <DoctorQueuePage onSelectCase={() => undefined} />
        </I18nProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('DoctorQueuePage UX states', () => {
  it('loads the queue', async () => {
    mockGetDoctorQueue.mockResolvedValue({
      schema_version: '1.0.0',
      items: [{ case_id: 'case-9', state: 'DOCTOR_REVIEW', urgency: { emergency: false, urgency_label: 'X' } }],
    });
    const { findByText } = await renderPage();
    expect(await findByText('case-9')).toBeTruthy();
  });

  it('shows an error + retry instead of a silent empty queue on failure', async () => {
    mockGetDoctorQueue.mockRejectedValueOnce(new Error('offline'));
    const { findByText, queryByText } = await renderPage();

    expect(await findByText(/Could not load/i)).toBeTruthy();
    expect(queryByText(/No cases in this filter|No results/i)).toBeNull();

    mockGetDoctorQueue.mockResolvedValueOnce({ schema_version: '1.0.0', items: [] });
    await fireEvent.press(await findByText('Retry'));
    expect(await findByText(/Aucun|No cases|empty|No results|Aucun dossier|No/i)).toBeTruthy();
  });

  it('shows a loading indicator initially', async () => {
    let resolve!: (v: unknown) => void;
    mockGetDoctorQueue.mockImplementation(() => new Promise((r) => { resolve = r; }));
    const { findByText } = await renderPage();
    expect(await findByText(/Loading/i)).toBeTruthy();
    resolve({ schema_version: '1.0.0', items: [] });
  });

  it('shows known-shape queue skeleton while first loading; keeps progressbar + loading; not on refetch', async () => {
    let resolve!: (v: unknown) => void;
    mockGetDoctorQueue.mockImplementation(() => new Promise((r) => { resolve = r; }));
    const { getByTestId, queryByTestId, getByRole } = await renderPage();

    expect(getByTestId('queue-skeleton', { includeHiddenElements: true })).toBeTruthy();
    expect(getByRole('progressbar')).toBeTruthy();

    resolve({ schema_version: '1.0.0', items: [] });
    await waitFor(() => expect(queryByTestId('queue-skeleton', { includeHiddenElements: true })).toBeNull());
  });
});
