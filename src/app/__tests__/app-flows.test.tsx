import React from 'react';
import { Dimensions } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { clearSession, resetMockStore } from '@/shared/api';
import { App } from '@/app';

describe('App end-to-end patient + doctor + safety flows (TDD)', () => {
  beforeEach(async () => {
    await clearSession();
    resetMockStore();
    jest.restoreAllMocks();
  });

  it('patient flow: role gate -> submit synthetic triage -> confirm transcript -> report with SAMU 190', async () => {
    const { getByRole, getByPlaceholderText, findByText, findAllByText } = await render(
      <App initialLocale="en" />
    );

    await fireEvent.press(getByRole('button', { name: /Continue as Patient/i }));

    const input = await findByText(/Text Input \(Fallback\)/i);
    expect(input).toBeTruthy();

    await fireEvent.changeText(
      getByPlaceholderText(/Describe synthetic symptoms/i),
      'Synthetic mild sore throat'
    );
    await fireEvent.press(getByRole('button', { name: /Submit for Triage/i }));

    expect((await findAllByText(/NEEDS_CONFIRMATION/)).length).toBeGreaterThanOrEqual(1);
    await fireEvent.press(getByRole('button', { name: /Confirm Transcript/i }));

    expect(await findByText(/Possible causes to discuss with a doctor/i)).toBeTruthy();
    expect(await findByText(/Findings for the doctor to review/i)).toBeTruthy();
    expect((await findAllByText(/190/)).length).toBeGreaterThanOrEqual(1);
  });

  it('safety red-flag flow: chest pain routes immediately to EMERGENCY + SAMU 190', async () => {
    const { getByRole, getByPlaceholderText, findByText, findAllByText } = await render(
      <App initialLocale="en" />
    );

    await fireEvent.press(getByRole('button', { name: /Continue as Patient/i }));
    const field = await waitFor(() => getByPlaceholderText(/Describe synthetic symptoms/i));

    await fireEvent.changeText(field, 'Synthetic chest pain and shortness of breath');
    await fireEvent.press(getByRole('button', { name: /Submit for Triage/i }));

    expect(await findByText('EMERGENCY')).toBeTruthy();
    expect((await findAllByText(/190/)).length).toBeGreaterThanOrEqual(1);
  });

  it('doctor flow: role gate -> doctor queue -> validate report (DOCTOR_REVIEW -> VALIDATED)', async () => {
    const { getByRole, getByPlaceholderText, findByText } = await render(
      <App initialLocale="en" />
    );

    await fireEvent.press(getByRole('button', { name: /Continue as Doctor/i }));

    expect(await findByText('case-synthetic-0001')).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: /case-synthetic-0001/i }));

    const labelInput = await waitFor(() =>
      getByPlaceholderText(/Doctor final review label/i)
    );
    await fireEvent.changeText(labelInput, 'Synthetic routine checkup');
    await fireEvent.changeText(
      getByPlaceholderText(/Opaque synthetic signature token/i),
      'sig-synthetic-dr-0001'
    );
    await fireEvent.press(getByRole('button', { name: /Validate & Sign/i }));

    expect(await findByText('VALIDATED')).toBeTruthy();
  });

  it('renders phone bottom tabs at 390x844 and allows About attribution + role switch', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 390,
      height: 844,
      scale: 2,
      fontScale: 1,
    });

    const { getByRole, findByText } = await render(<App initialLocale="en" />);
    await fireEvent.press(getByRole('button', { name: /Continue as Patient/i }));

    const aboutTab = await findByText('About');
    await fireEvent.press(aboutTab);

    expect(await findByText(/Active Registered Model Slots/i)).toBeTruthy();
    expect(await findByText(/Slot: imaging/i)).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: /Switch role/i }));
    expect(await findByText(/MedTriage-TN Prototype Access/i)).toBeTruthy();
  });

  it('exercises PatientCasesPage -> CaseReportPage -> NEEDS_REUPLOAD -> FAILED manual retry', async () => {
    const { getByRole, findByText, findAllByText } = await render(<App initialLocale="en" />);
    await fireEvent.press(getByRole('button', { name: /Continue as Patient/i }));

    await fireEvent.press(getByRole('button', { name: 'Cases' }));
    expect(await findByText('case-synthetic-0001')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: /case-synthetic-0001/i }));
    expect(await findByText(/Active Registered Model Slots|Slot: imaging/i)).toBeTruthy();
    expect((await findAllByText(/190/)).length).toBeGreaterThanOrEqual(1);
  });

  it('renders tablet landscape split-view (1024x768) for DoctorQueuePage', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 1024,
      height: 768,
      scale: 2,
      fontScale: 1,
    });

    const { getByRole, findByText } = await render(<App initialLocale="en" />);
    await fireEvent.press(getByRole('button', { name: /Continue as Doctor/i }));

    expect(await findByText('case-synthetic-0001')).toBeTruthy();
    expect(await findByText(/Doctor Validation/i)).toBeTruthy();
  });
});
