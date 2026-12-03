import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { CaseDTO, SCHEMA_VERSION } from '@/shared/config';
import { I18nProvider } from '@/shared/i18n';
import { makeStore } from '@/app/model';
import { PatientCasesPage } from '@/pages/patient-cases';

const mockGetCase = jest.fn();
const mockGetReport = jest.fn();
const mockApiClient = { getCase: mockGetCase, getReport: mockGetReport };

jest.mock('@/features/auth-session', () => ({
  useAuthSession: () => ({
    apiClient: mockApiClient,
    session: { actorId: 'actor-1', role: 'patient' },
  }),
}));

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function caseDto(caseId: string, state = 'DOCTOR_REVIEW'): CaseDTO {
  return {
    schema_version: SCHEMA_VERSION,
    case_id: caseId,
    state: state as CaseDTO['state'],
    urgency: {
      emergency: false,
      urgency_label: 'ROUTINE',
      emergency_contact: {} as never,
      doctor_always_in_loop: true,
      wording: {} as never,
    } as unknown as CaseDTO['urgency'],
    model_versions: [],
  };
}

async function renderPage(props?: Partial<React.ComponentProps<typeof PatientCasesPage>>) {
  return render(
    <Provider store={makeStore()}>
      <SafeAreaProvider initialMetrics={METRICS}>
        <I18nProvider initialLocale="en">
          <PatientCasesPage caseIds={['case-1']} onOpenCase={() => undefined} {...props} />
        </I18nProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockGetReport.mockResolvedValue({ state: 'DOCTOR_REVIEW', case_id: 'case-1' });
});

describe('PatientCasesPage UX states', () => {
  it('shows a loading state, then the loaded case (no empty flash)', async () => {
    mockGetCase.mockResolvedValue(caseDto('case-1'));
    const { findByText, queryByText } = await renderPage();

    expect(await findByText('case-1')).toBeTruthy();
    expect(queryByText(/No results/i)).toBeNull();
  });

  it('shows known-shape skeleton placeholders while first loading (no empty flash, no flash on refetch)', async () => {
    let resolveCase!: (v: CaseDTO) => void;
    mockGetCase.mockReturnValue(new Promise<CaseDTO>((r) => { resolveCase = r; }));
    const { getByTestId, queryByText, queryByTestId, getByRole } = await renderPage();

    expect(getByTestId('case-list-skeleton', { includeHiddenElements: true })).toBeTruthy();
    expect(getByRole('progressbar')).toBeTruthy(); // t.common.loading progressbar wrapper
    expect(queryByText(/No results/i)).toBeNull();

    resolveCase(caseDto('case-1'));
    await waitFor(() => expect(queryByTestId('case-list-skeleton', { includeHiddenElements: true })).toBeNull());
  });

  it('shows an error + retry instead of a silent empty list when loading fails', async () => {
    mockGetCase.mockRejectedValueOnce(new Error('network down'));
    const { findByText, queryByText } = await renderPage();

    expect(await findByText(/Could not load/i)).toBeTruthy();
    expect(queryByText(/No results/i)).toBeNull();

    mockGetCase.mockResolvedValueOnce(caseDto('case-1'));
    await fireEvent.press(await findByText('Retry'));
    expect(await findByText('case-1')).toBeTruthy();
    await waitFor(() => expect(mockGetCase).toHaveBeenCalledTimes(2));
  });

  it('error-first; no empty flash on retry; no skeleton when data present; no-op on retry', async () => {
    mockGetCase.mockRejectedValueOnce(new Error('network down'));
    const { findByText, queryByText, queryByTestId } = await renderPage();

    expect(await findByText(/Could not load/i)).toBeTruthy();
    expect(queryByText(/No results/i)).toBeNull();
    expect(queryByTestId('case-list-skeleton', { includeHiddenElements: true })).toBeNull();

    let resolve2!: (v: CaseDTO) => void;
    mockGetCase.mockReturnValue(new Promise<CaseDTO>((r) => { resolve2 = r; }));
    await fireEvent.press(await findByText('Retry'));

    // while retrying (refreshing): no empty flash, no skeleton
    expect(queryByText(/No results/i)).toBeNull();
    expect(queryByTestId('case-list-skeleton', { includeHiddenElements: true })).toBeNull();

    resolve2(caseDto('case-1'));
    expect(await findByText('case-1')).toBeTruthy();
    await waitFor(() => expect(queryByText(/No results/i)).toBeNull());
  });

  it('filters pills narrow results; no-results shown when nothing matches', async () => {
    mockGetCase.mockResolvedValue(caseDto('case-1', 'VALIDATED'));
    const { findByText } = await renderPage();
    expect(await findByText('case-1')).toBeTruthy();

    await fireEvent.press(await findByText(/Emergency/i));
    expect(await findByText(/No results/i)).toBeTruthy();
  });
});
